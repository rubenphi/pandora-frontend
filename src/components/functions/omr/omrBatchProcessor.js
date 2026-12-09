import * as pdfjsLib from "pdfjs-dist/build/pdf.js";
import {
  BALLOT_CANONICAL_H,
  BALLOT_CANONICAL_W,
} from "./electionBallotPdfGenerator.js";

if (typeof window !== "undefined") {
  try {
    delete window.pdfjsWorker;
  } catch (e) {
    /* ignore */
  }
  const baseUrl = (process.env.BASE_URL || "/").replace(/\/$/, "");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `${baseUrl}/pdf.worker.min.js`;
}

/**
 * Calcula umbral óptimo de Otsu sobre un arreglo de luminancia (0..255).
 */
/**
 * Binarización adaptativa local usando Integral Image (O(W*H)) para detectar
 * bordes de papeletas incluso con iluminación deficiente o sombras diagonales.
 */
function computeAdaptiveBinary(gray, w, h) {
  const integral = new Int32Array((w + 1) * (h + 1));
  const stride = w + 1;
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    const gOff = y * w;
    const iOff = (y + 1) * stride;
    const pOff = y * stride;
    for (let x = 0; x < w; x++) {
      rowSum += gray[gOff + x];
      integral[iOff + x + 1] = integral[pOff + x + 1] + rowSum;
    }
  }

  const bin = new Uint8Array(w * h);
  const r = 14;
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(h - 1, y + r);
    const rowTop = y0 * stride;
    const rowBot = (y1 + 1) * stride;
    const gOff = y * w;
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(w - 1, x + r);
      const count = (y1 - y0 + 1) * (x1 - x0 + 1);
      const sum =
        integral[rowBot + x1 + 1] -
        integral[rowTop + x1 + 1] -
        integral[rowBot + x0] +
        integral[rowTop + x0];
      const localMean = sum / count;
      const gVal = gray[gOff + x];
      bin[gOff + x] = gVal < localMean - 12 && gVal < 205 ? 1 : 0;
    }
  }
  return bin;
}

/**
 * Resuelve un sistema lineal 8x8 por eliminación gaussiana para obtener
 * la homografía que mapea (0,0),(W,0),(W,H),(0,H) -> [tl, tr, br, bl].
 */
function computeHomography(dstW, dstH, quad) {
  const dst = [
    { x: 0, y: 0 },
    { x: dstW, y: 0 },
    { x: dstW, y: dstH },
    { x: 0, y: dstH },
  ];

  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const sx = dst[i].x;
    const sy = dst[i].y;
    const dx = quad[i].x;
    const dy = quad[i].y;
    A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
    b.push(dx);
    A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
    b.push(dy);
  }

  // Eliminación gaussiana con pivoteo parcial
  const n = 8;
  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[maxRow][col])) maxRow = row;
    }
    [A[col], A[maxRow]] = [A[maxRow], A[col]];
    [b[col], b[maxRow]] = [b[maxRow], b[col]];

    const pivot = A[col][col] || 1e-12;
    for (let j = col; j < n; j++) A[col][j] /= pivot;
    b[col] /= pivot;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j < n; j++) A[row][j] -= factor * A[col][j];
      b[row] -= factor * b[col];
    }
  }

  return [b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], 1];
}

/**
 * Aplica transformación de perspectiva con interpolación bilineal usando Canvas 2D puro.
 */
function warpPerspectiveCanvas(srcCanvas, quad, dstW, dstH) {
  const srcW = srcCanvas.width;
  const srcH = srcCanvas.height;
  const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
  const srcData = srcCtx.getImageData(0, 0, srcW, srcH).data;

  const dstCanvas = document.createElement("canvas");
  dstCanvas.width = dstW;
  dstCanvas.height = dstH;
  const dstCtx = dstCanvas.getContext("2d", { willReadFrequently: true });
  const dstImg = dstCtx.createImageData(dstW, dstH);
  const dstData = dstImg.data;

  const H = computeHomography(dstW, dstH, quad);
  const h0 = H[0], h1 = H[1], h2 = H[2];
  const h3 = H[3], h4 = H[4], h5 = H[5];
  const h6 = H[6], h7 = H[7];

  for (let y = 0; y < dstH; y++) {
    for (let x = 0; x < dstW; x++) {
      const denom = h6 * x + h7 * y + 1;
      const sx = (h0 * x + h1 * y + h2) / denom;
      const sy = (h3 * x + h4 * y + h5) / denom;

      const dstIdx = (y * dstW + x) * 4;
      if (sx < 0 || sy < 0 || sx >= srcW - 1 || sy >= srcH - 1) {
        dstData[dstIdx] = 255;
        dstData[dstIdx + 1] = 255;
        dstData[dstIdx + 2] = 255;
        dstData[dstIdx + 3] = 255;
        continue;
      }

      const x0 = sx | 0;
      const y0 = sy | 0;
      const fx = sx - x0;
      const fy = sy - y0;
      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const i00 = (y0 * srcW + x0) * 4;
      const i10 = i00 + 4;
      const i01 = i00 + srcW * 4;
      const i11 = i01 + 4;

      dstData[dstIdx] =
        srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11;
      dstData[dstIdx + 1] =
        srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11;
      dstData[dstIdx + 2] =
        srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11;
      dstData[dstIdx + 3] = 255;
    }
  }

  dstCtx.putImageData(dstImg, 0, 0);
  return dstCanvas;
}

/**
 * Ordena los 4 vértices en sentido horario alrededor de su centroide y los rota
 * para que p0->p1 sea siempre el lado corto (420) y p1->p2 el lado largo (580).
 * Retorna null si la proporción de lados no corresponde a un tarjetón.
 */
function normalizeBallotQuad(pts) {
  const cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
  const cy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;
  const ordered = [...pts].sort(
    (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)
  );
  const edge01 = Math.hypot(ordered[1].x - ordered[0].x, ordered[1].y - ordered[0].y);
  const edge12 = Math.hypot(ordered[2].x - ordered[1].x, ordered[2].y - ordered[1].y);
  const shortSide = Math.min(edge01, edge12);
  const longSide = Math.max(edge01, edge12);
  if (shortSide < 20) return null;
  const ratio = longSide / shortSide;
  if (ratio < 1.1 || ratio > 1.85) return null;

  return edge01 > edge12
    ? [ordered[1], ordered[2], ordered[3], ordered[0]]
    : ordered;
}

/**
 * Detecta en qué esquina está el cuadro negro sólido de orientación (TL)
 * verificando las 4 marcas fiduciales de esquina de forma relativa al brillo del papel.
 */
function detectOrientationRotations(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const data = ctx.getImageData(0, 0, w, h).data;

  // Buscar el bloque sólido 16x16 más oscuro dentro de cada ROI de esquina [2..69]:
  // un cuadro sólido 24x24 cubre 100% del bloque 16x16, mientras que un cuadro hueco
  // con centro blanco 18x18 o el borde exterior de 4px dejan al menos ~40% de blanco.
  const roi0 = Math.max(2, Math.round(w * 0.005));
  const roi1 = Math.max(roi0 + 36, Math.round(w * 0.165));
  const roiSpan = roi1 - roi0;
  const win = Math.max(10, Math.round(w * 0.038));
  const winArea = win * win;

  const corners = [
    { rot: 0, rx: roi0, ry: roi0 },
    { rot: 3, rx: w - roi1, ry: roi0 },
    { rot: 2, rx: w - roi1, ry: h - roi1 },
    { rot: 1, rx: roi0, ry: h - roi1 },
  ];

  const stats = corners.map((c) => {
    const lumPatch = new Float32Array(roiSpan * roiSpan);
    const lpSamples = [];
    let minLum = 255;

    for (let dy = 0; dy < roiSpan; dy++) {
      const y = c.ry + dy;
      for (let dx = 0; dx < roiSpan; dx++) {
        const x = c.rx + dx;
        const idx = (y * w + x) * 4;
        const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        lumPatch[dy * roiSpan + dx] = lum;
        if (lum < minLum) minLum = lum;
        if ((dy & 1) === 0 && (dx & 1) === 0) lpSamples.push(lum);
      }
    }

    lpSamples.sort((a, b) => a - b);
    const localPaper =
      lpSamples.length > 0 ? lpSamples[Math.floor(lpSamples.length * 0.82)] : 220;

    // Integral image sobre el ROI para hallar el bloque win x win más oscuro en O(1) por posición
    const stride = roiSpan + 1;
    const integral = new Float64Array(stride * stride);
    for (let dy = 0; dy < roiSpan; dy++) {
      let rowSum = 0;
      for (let dx = 0; dx < roiSpan; dx++) {
        rowSum += lumPatch[dy * roiSpan + dx];
        integral[(dy + 1) * stride + (dx + 1)] = integral[dy * stride + (dx + 1)] + rowSum;
      }
    }

    let darkestBlock = 255;
    for (let dy = win; dy <= roiSpan; dy++) {
      for (let dx = win; dx <= roiSpan; dx++) {
        const sum =
          integral[dy * stride + dx] -
          integral[(dy - win) * stride + dx] -
          integral[dy * stride + (dx - win)] +
          integral[(dy - win) * stride + (dx - win)];
        const mean = sum / winArea;
        if (mean < darkestBlock) darkestBlock = mean;
      }
    }

    return {
      rot: c.rot,
      relCenterDarkness: localPaper - darkestBlock,
      minLum,
      localPaper,
    };
  });

  // Al menos 3 de las 4 esquinas deben tener presencia de tinta fiducial oscura respecto a su papel local
  const fiducialsPresent = stats.filter((s) => s.minLum <= s.localPaper - 10).length;
  if (fiducialsPresent < 3) {
    return { valid: false, rot: 0 };
  }

  // Comparar oscuridad relativa al papel local (inmune a sombras parciales y baja luz)
  const byRel = [...stats].sort((a, b) => b.relCenterDarkness - a.relCenterDarkness);
  const solidCorner = byRel[0];
  const secondCorner = byRel[1];
  const margin = solidCorner.relCenterDarkness - secondCorner.relCenterDarkness;
  const ratioOk =
    secondCorner.relCenterDarkness <= 0 ||
    solidCorner.relCenterDarkness >= secondCorner.relCenterDarkness * 1.35;

  const valid =
    solidCorner.relCenterDarkness >= 12 &&
    (margin >= 10 || (margin >= 6 && ratioOk));

  return { valid, rot: solidCorner.rot };
}

/**
 * Rota un canvas `times` veces 90° en sentido horario.
 */
function rotateCanvas90(canvas, times) {
  if (!times) return canvas;
  const out = document.createElement("canvas");
  if (times % 2 === 1) {
    out.width = canvas.height;
    out.height = canvas.width;
  } else {
    out.width = canvas.width;
    out.height = canvas.height;
  }
  const ctx = out.getContext("2d", { willReadFrequently: true });
  ctx.save();
  ctx.translate(out.width / 2, out.height / 2);
  ctx.rotate((times * Math.PI) / 2);
  ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
  ctx.restore();
  return out;
}

/**
 * Evalúa las burbujas de un tarjetón ya corregido en perspectiva y orientado.
 */
/**
 * Descarta recortes uniformes (no son papeletas): una papeleta real tiene
 * borde/texto/burbujas, así que presenta varianza y píxeles oscuros.
 */
function hasBallotContent(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const data = ctx.getImageData(0, 0, w, h).data;
  let sum = 0;
  let sum2 = 0;
  let dark = 0;
  let count = 0;
  // muestreo cada 4px para velocidad
  for (let i = 0; i < data.length; i += 16) {
    const g = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    sum += g;
    sum2 += g * g;
    if (g < 90) dark++;
    count++;
  }
  if (count === 0) return false;
  const mean = sum / count;
  const std = Math.sqrt(Math.max(0, sum2 / count - mean * mean));
  const darkRatio = dark / count;
  // Contraste real de tinta sin exigir brillo absoluto (soporta iluminación deficiente y cámara)
  return std >= 9 && darkRatio >= 0.001;
}

function evaluateBallotCanvas(ballotCanvas, layout) {
  const w = ballotCanvas.width;
  const h = ballotCanvas.height;
  const ctx = ballotCanvas.getContext("2d", { willReadFrequently: true });
  const data = ctx.getImageData(0, 0, w, h).data;

  const sectionResults = [];
  let needsReview = false;

  for (const sec of layout.sections) {
    const scores = sec.options.map((opt) => {
      const baseCx = Math.round(opt.bubbleX * w);
      const baseCy = Math.round(opt.bubbleY * h);
      const rOuter = Math.max(4, Math.round(opt.bubbleRadiusRatio * Math.min(w, h)));
      const rCore = Math.max(3, Math.round(rOuter * 0.58));
      const rCore2 = rCore * rCore;
      const haloInner2 = (rOuter + 2) * (rOuter + 2);
      const haloOuter = rOuter + 6;
      const haloOuter2 = haloOuter * haloOuter;

      const sampleAt = (cx, cy) => {
        let bgSum = 0;
        let bgCount = 0;
        for (let y = Math.max(0, cy - haloOuter); y <= Math.min(h - 1, cy + haloOuter); y++) {
          const dy = y - cy;
          for (let x = Math.max(0, cx - haloOuter); x <= Math.min(w - 1, cx + haloOuter); x++) {
            const dx = x - cx;
            const d2 = dx * dx + dy * dy;
            if (d2 >= haloInner2 && d2 <= haloOuter2) {
              const idx = (y * w + x) * 4;
              bgSum += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
              bgCount++;
            }
          }
        }
        const bgMean = bgCount > 0 ? bgSum / bgCount : 245;

        const x0 = Math.max(0, cx - rCore);
        const y0 = Math.max(0, cy - rCore);
        const x1 = Math.min(w - 1, cx + rCore);
        const y1 = Math.min(h - 1, cy + rCore);

        let sum = 0;
        let count = 0;
        let darkPixels = 0;
        const darkThreshold = Math.min(155, bgMean - 55);

        for (let y = y0; y <= y1; y++) {
          const dy = y - cy;
          for (let x = x0; x <= x1; x++) {
            const dx = x - cx;
            if (dx * dx + dy * dy <= rCore2) {
              const idx = (y * w + x) * 4;
              const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
              sum += lum;
              count++;
              if (lum <= darkThreshold) darkPixels++;
            }
          }
        }

        const coreMean = count > 0 ? sum / count : 255;
        const relDarkness = Math.max(0, bgMean - coreMean);
        const fillRatio = count > 0 ? darkPixels / count : 0;
        return { relDarkness, fillRatio, coreMean, cx, cy };
      };

      // Refinar centro ±6px (paso 2px) para compensar pequeños desfases de recorte/perspectiva
      let best = sampleAt(baseCx, baseCy);
      for (let oy = -6; oy <= 6; oy += 2) {
        for (let ox = -6; ox <= 6; ox += 2) {
          if (ox === 0 && oy === 0) continue;
          const cand = sampleAt(baseCx + ox, baseCy + oy);
          if (cand.relDarkness > best.relDarkness) best = cand;
        }
      }

      return { opt, ...best, r: rOuter };
    });

    const marked = scores.filter(
      (s) => s.relDarkness >= 58 && s.fillRatio >= 0.4 && s.coreMean <= 165
    );
    const doubtful = scores.filter(
      (s) =>
        !marked.includes(s) &&
        s.relDarkness >= 38 &&
        s.fillRatio >= 0.22 &&
        s.coreMean <= 190
    );

    let status = "BLANK";
    let selectedOption = null;

    if (marked.length === 1 && doubtful.length === 0) {
      status = marked[0].opt.isBlankVote ? "BLANK" : "VALID";
      selectedOption = marked[0].opt;
    } else if (marked.length === 1 && doubtful.length > 0) {
      const sortedDoubt = [...doubtful].sort((a, b) => b.relDarkness - a.relDarkness);
      if (marked[0].relDarkness - sortedDoubt[0].relDarkness >= 35) {
        status = marked[0].opt.isBlankVote ? "BLANK" : "VALID";
        selectedOption = marked[0].opt;
      } else {
        status = "AMBIGUOUS";
        needsReview = true;
      }
    } else if (marked.length >= 2) {
      status = "NULL";
      needsReview = true;
    } else if (doubtful.length > 0) {
      status = "AMBIGUOUS";
      needsReview = true;
    }

    for (const s of scores) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(s.cx, s.cy, s.r + 5, 0, Math.PI * 2);
      if (marked.includes(s)) {
        ctx.strokeStyle = status === "NULL" ? "#ff5656" : "#16a34a";
        ctx.lineWidth = 5;
      } else if (doubtful.includes(s)) {
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 4;
      } else {
        ctx.strokeStyle = "rgba(106, 90, 224, 0.35)";
        ctx.lineWidth = 1.5;
      }
      ctx.stroke();
      ctx.restore();
    }

    sectionResults.push({
      electionId: sec.electionId,
      title: sec.title,
      status,
      selectedCandidateId: selectedOption?.candidateId || null,
      selectedLabel:
        selectedOption?.label ||
        (status === "BLANK"
          ? marked.length === 0
            ? "Sin marca (en blanco)"
            : "Voto en blanco"
          : null),
      isBlankVote: status === "BLANK",
      isNullVote: status === "NULL",
    });
  }

  return {
    needsReview,
    sections: sectionResults,
    previewDataUrl: ballotCanvas.toDataURL("image/png"),
  };
}

/**
 * Detecta libremente múltiples papeletas rectangulares en un canvas usando
 * análisis de componentes conectados en Canvas 2D puro (sin OpenCV/WASM).
 */
function removeLongGridLines(bin, w, h) {
  const out = new Uint8Array(bin);
  const xLimit = Math.round(w * 0.55);
  const yLimit = Math.round(h * 0.55);
  const yBandMin = Math.round(h * 0.25);
  const yBandMax = Math.round(h * 0.75);
  const xBandMin = Math.round(w * 0.25);
  const xBandMax = Math.round(w * 0.75);

  // quitar corridas horizontales muy largas (líneas de recorte) cerca del centro
  for (let y = yBandMin; y < yBandMax; y++) {
    let x = 0;
    while (x < w) {
      if (out[y * w + x] !== 1) {
        x++;
        continue;
      }
      const start = x;
      while (x < w && out[y * w + x] === 1) x++;
      const run = x - start;
      if (run >= xLimit) {
        for (let k = start; k < x; k++) out[y * w + k] = 0;
      }
    }
  }

  // quitar corridas verticales muy largas cerca del centro
  for (let x = xBandMin; x < xBandMax; x++) {
    let y = 0;
    while (y < h) {
      if (out[y * w + x] !== 1) {
        y++;
        continue;
      }
      const start = y;
      while (y < h && out[y * w + x] === 1) y++;
      const run = y - start;
      if (run >= yLimit) {
        for (let k = start; k < y; k++) out[k * w + x] = 0;
      }
    }
  }

  return out;
}

function extractObbQuad(queue, tail, dw, invScale) {
  // Recolectar solo los extremos izquierdo/derecho por cada fila (borde exterior)
  const rowMinMax = new Map();
  for (let i = 0; i < tail; i++) {
    const idx = queue[i];
    const y = (idx / dw) | 0;
    const x = idx - y * dw;
    const entry = rowMinMax.get(y);
    if (!entry) {
      rowMinMax.set(y, [x, x]);
    } else {
      if (x < entry[0]) entry[0] = x;
      if (x > entry[1]) entry[1] = x;
    }
  }

  const pts = [];
  for (const [y, [lx, rx]] of rowMinMax.entries()) {
    pts.push({ x: lx, y });
    if (rx !== lx) pts.push({ x: rx, y });
  }
  pts.sort((a, b) => a.x - b.x || a.y - b.y);

  // Andrew's Monotone Chain Convex Hull
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  if (hull.length < 3) {
    const p0 = pts[0] || { x: 0, y: 0 };
    return [p0, p0, p0, p0];
  }

  // Rectángulo de área mínima probando las aristas del convex hull
  let bestArea = Infinity;
  let bestCos = 1;
  let bestSin = 0;
  let bestU0 = 0;
  let bestU1 = 0;
  let bestV0 = 0;
  let bestV1 = 0;

  for (let i = 0; i < hull.length; i++) {
    const p1 = hull[i];
    const p2 = hull[(i + 1) % hull.length];
    const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const cosT = Math.cos(ang);
    const sinT = Math.sin(ang);

    let u0 = Infinity;
    let u1 = -Infinity;
    let v0 = Infinity;
    let v1 = -Infinity;
    for (let j = 0; j < hull.length; j++) {
      const hp = hull[j];
      const u = hp.x * cosT + hp.y * sinT;
      const v = -hp.x * sinT + hp.y * cosT;
      if (u < u0) u0 = u;
      if (u > u1) u1 = u;
      if (v < v0) v0 = v;
      if (v > v1) v1 = v;
    }
    const area = (u1 - u0) * (v1 - v0);
    if (area < bestArea) {
      bestArea = area;
      bestCos = cosT;
      bestSin = sinT;
      bestU0 = u0;
      bestU1 = u1;
      bestV0 = v0;
      bestV1 = v1;
    }
  }

  const inset = 0.5;
  bestU0 += inset;
  bestU1 -= inset;
  bestV0 += inset;
  bestV1 -= inset;

  const toWorld = (u, v) => ({
    x: (u * bestCos - v * bestSin) * invScale,
    y: (u * bestSin + v * bestCos) * invScale,
  });

  return [
    toWorld(bestU0, bestV0),
    toWorld(bestU1, bestV0),
    toWorld(bestU1, bestV1),
    toWorld(bestU0, bestV1),
  ];
}

export async function detectBallotsInCanvas(sourceCanvas, layout, sourceLabel = "Hoja") {
  const maxDetectW = 768;
  const detectScale =
    sourceCanvas.width > maxDetectW ? maxDetectW / sourceCanvas.width : 1;
  const dw = Math.max(1, Math.round(sourceCanvas.width * detectScale));
  const dh = Math.max(1, Math.round(sourceCanvas.height * detectScale));

  const detectCanvas = document.createElement("canvas");
  detectCanvas.width = dw;
  detectCanvas.height = dh;
  const dCtx = detectCanvas.getContext("2d", { willReadFrequently: true });
  dCtx.drawImage(sourceCanvas, 0, 0, dw, dh);

  const rgba = dCtx.getImageData(0, 0, dw, dh).data;
  const totalPixels = dw * dh;
  const gray = new Uint8Array(totalPixels);
  for (let i = 0; i < totalPixels; i++) {
    const p = i * 4;
    gray[i] = (0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]) | 0;
  }

  const bin = computeAdaptiveBinary(gray, dw, dh);
  // Cierra micro-cortes de 1px en el marco negro causados por reflejo/compresión de cámara
  const bridgedBin = new Uint8Array(bin);
  for (let y = 1; y < dh - 1; y++) {
    const row = y * dw;
    for (let x = 1; x < dw - 1; x++) {
      const i = row + x;
      if (bin[i] === 1) continue;
      if (
        (bin[i - 1] && bin[i + 1]) ||
        (bin[i - dw] && bin[i + dw]) ||
        (bin[i - dw - 1] && bin[i + dw + 1]) ||
        (bin[i - dw + 1] && bin[i + dw - 1])
      ) {
        bridgedBin[i] = 1;
      }
    }
  }
  // Elimina líneas de recorte largas (horizontales/verticales) que atraviesan
  // la hoja y pueden conectar bordes de papeletas adyacentes en cámara.
  const cleanBin = removeLongGridLines(bridgedBin, dw, dh);

  const visited = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  const imgArea = dw * dh;
  const minArea = imgArea * 0.025;
  const maxArea = imgArea * 0.92;
  const invScale = 1 / detectScale;

  const detectedQuads = [];

  for (let start = 0; start < totalPixels; start++) {
    if (cleanBin[start] === 0 || visited[start] === 1) continue;

    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    visited[start] = 1;

    let minX = dw, maxX = -1, minY = dh, maxY = -1;

    while (head < tail) {
      const idx = queue[head++];
      const y = (idx / dw) | 0;
      const x = idx - y * dw;

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      // 8-vecinos para no romper bordes ligeramente inclinados
      for (let ny = y - 1; ny <= y + 1; ny++) {
        if (ny < 0 || ny >= dh) continue;
        const rowOff = ny * dw;
        for (let nx = x - 1; nx <= x + 1; nx++) {
          if (nx < 0 || nx >= dw) continue;
          const nIdx = rowOff + nx;
          if (cleanBin[nIdx] === 1 && visited[nIdx] === 0) {
            visited[nIdx] = 1;
            queue[tail++] = nIdx;
          }
        }
      }
    }

    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const bboxArea = bw * bh;
    if (bboxArea < minArea || bboxArea > maxArea) continue;

    const aspect = Math.max(bw / bh, bh / bw);
    if (aspect > 2.2) continue;

    // Un marco rectangular de papeleta tiene densidad de píxeles negros entre 1.5% y 55%
    const density = tail / bboxArea;
    if (density < 0.015 || density > 0.55) continue;

    const pushQuad = (pts, area) => {
      const isDuplicate = detectedQuads.some(
        (q) =>
          Math.hypot(q.pts[0].x - pts[0].x, q.pts[0].y - pts[0].y) <
          sourceCanvas.width * 0.04
      );
      if (!isDuplicate) {
        detectedQuads.push({ area, pts });
      }
    };

    const makeBoxQuad = (x0, y0, x1, y1) => [
      { x: x0 * invScale, y: y0 * invScale },
      { x: x1 * invScale, y: y0 * invScale },
      { x: x1 * invScale, y: y1 * invScale },
      { x: x0 * invScale, y: y1 * invScale },
    ];

    // Papeleta retrato sola: bw/bh ~0.69 (nunca más ancha que alta).
    // Fusión horizontal (2 retratos lado a lado): bw/bh ~1.44.
    // Fusión vertical (2 retratos apilados): bh/bw ~2.89.
    const isWideMerge = bw > bh * 1.1 && bw > dw * 0.35;
    const isTallMerge = bh > bw * 2.0 && bh > dh * 0.35;

    const emitBox = (x0, y0, x1, y1, depth) => {
      const bw2 = x1 - x0 + 1;
      const bh2 = y1 - y0 + 1;
      if (bw2 < 10 || bh2 < 10) return;
      const area2 = bw2 * bh2;
      const wide = bw2 > bh2 * 1.1 && bw2 > dw * 0.2;
      const tall = bh2 > bw2 * 2.0 && bh2 > dh * 0.2;
      const big = area2 > imgArea * 0.12;

      const findBestX = () => {
        const sx0 = Math.round(x0 + bw2 * 0.2);
        const sx1 = Math.round(x1 - bw2 * 0.2);
        let bestX = Math.round((x0 + x1) / 2);
        let bestScore = Infinity;
        for (let x = sx0; x <= sx1; x++) {
          let dark = 0;
          for (let y = y0; y <= y1; y++) if (cleanBin[y * dw + x] === 1) dark++;
          const score = dark + Math.abs(x - (x0 + x1) / 2) * 0.01;
          if (score < bestScore) { bestScore = score; bestX = x; }
        }
        return { bestX, bestScore };
      };
      const findBestY = () => {
        const sy0 = Math.round(y0 + bh2 * 0.2);
        const sy1 = Math.round(y1 - bh2 * 0.2);
        let bestY = Math.round((y0 + y1) / 2);
        let bestScore = Infinity;
        for (let y = sy0; y <= sy1; y++) {
          let dark = 0;
          for (let x = x0; x <= x1; x++) if (cleanBin[y * dw + x] === 1) dark++;
          const score = dark + Math.abs(y - (y0 + y1) / 2) * 0.01;
          if (score < bestScore) { bestScore = score; bestY = y; }
        }
        return { bestY, bestScore };
      };

      if (depth < 3 && (wide || (big && !tall && bw2 >= bh2))) {
        const { bestX } = findBestX();
        const gap = Math.max(2, Math.round(bw2 * 0.015));
        emitBox(x0, y0, bestX - gap, y1, depth + 1);
        emitBox(bestX + gap, y0, x1, y1, depth + 1);
        return;
      }
      if (depth < 3 && (tall || (big && bh2 > bw2))) {
        const { bestY } = findBestY();
        const gap = Math.max(2, Math.round(bh2 * 0.015));
        emitBox(x0, y0, x1, bestY - gap, depth + 1);
        emitBox(x0, bestY + gap, x1, y1, depth + 1);
        return;
      }
      // blob grande casi cuadrado: partir por el valle más fuerte
      if (depth < 3 && big) {
        const vx = findBestX();
        const vy = findBestY();
        const gapX = Math.max(2, Math.round(bw2 * 0.015));
        const gapY = Math.max(2, Math.round(bh2 * 0.015));
        if (vx.bestScore <= vy.bestScore) {
          emitBox(x0, y0, vx.bestX - gapX, y1, depth + 1);
          emitBox(vx.bestX + gapX, y0, x1, y1, depth + 1);
        } else {
          emitBox(x0, y0, x1, vy.bestY - gapY, depth + 1);
          emitBox(x0, vy.bestY + gapY, x1, y1, depth + 1);
        }
        return;
      }
      pushQuad(makeBoxQuad(x0, y0, x1, y1), area2);
    };

    if (isWideMerge || isTallMerge) {
      emitBox(minX, minY, maxX, maxY, 0);
    } else {
      pushQuad(extractObbQuad(queue, tail, dw, invScale), bboxArea);
    }
  }

  if (detectedQuads.length === 0) {
    return [];
  }

  detectedQuads.sort((a, b) => a.pts[0].y - b.pts[0].y || a.pts[0].x - b.pts[0].x);
  const cappedQuads = detectedQuads.slice(0, 12);

  const ballots = [];
  for (let idx = 0; idx < cappedQuads.length; idx++) {
    await new Promise((r) => setTimeout(r, 0));

    const quad = normalizeBallotQuad(cappedQuads[idx].pts);
    if (!quad) {
      continue;
    }

    const warpedCanvas = warpPerspectiveCanvas(
      sourceCanvas,
      quad,
      BALLOT_CANONICAL_W,
      BALLOT_CANONICAL_H
    );
    const orientation = detectOrientationRotations(warpedCanvas);
    if (!orientation.valid) {
      continue;
    }
    const orientedCanvas = rotateCanvas90(warpedCanvas, orientation.rot);

    if (!hasBallotContent(orientedCanvas)) {
      continue;
    }

    const evaluation = evaluateBallotCanvas(orientedCanvas, layout);
    ballots.push({
      id: `${sourceLabel}-${ballots.length + 1}-${Date.now().toString(36)}`,
      sourceLabel: `${sourceLabel} #${ballots.length + 1}`,
      ...evaluation,
    });
  }

  return ballots;
}

/**
 * Procesa un lote de archivos (múltiples imágenes y/o PDFs multipágina).
 */
export async function processOmrBatchFiles(files, layout, onProgress) {
  const allBallots = [];
  const fileList = Array.from(files || []);

  if (typeof window !== "undefined" && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
    const baseUrl = (process.env.BASE_URL || "/").replace(/\/$/, "");
    pdfjsLib.GlobalWorkerOptions.workerSrc = `${baseUrl}/pdf.worker.min.js`;
  }

  for (let fIdx = 0; fIdx < fileList.length; fIdx++) {
    const file = fileList[fIdx];
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
        disableFontFace: true,
        useSystemFonts: false,
        isEvalSupported: false,
      });

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Tiempo de espera agotado al abrir el PDF")),
          8000
        )
      );

      const pdfDoc = await Promise.race([loadingTask.promise, timeoutPromise]);

      try {
        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
          const page = await pdfDoc.getPage(pageNum);
          const unscaled = page.getViewport({ scale: 1.0 });
          const scale = 1400 / unscaled.width;
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement("canvas");
          canvas.width = Math.round(viewport.width);
          canvas.height = Math.round(viewport.height);
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;

          const pageBallots = await detectBallotsInCanvas(
            canvas,
            layout,
            `${file.name} (p.${pageNum})`
          );
          allBallots.push(...pageBallots);
          if (onProgress) {
            onProgress({
              fileIndex: fIdx + 1,
              totalFiles: fileList.length,
              pageNum,
              totalPages: pdfDoc.numPages,
              detectedCount: allBallots.length,
            });
          }
          await new Promise((r) => setTimeout(r, 15));
        }
      } finally {
        try {
          await pdfDoc.destroy();
        } catch (e) {
          /* ignore */
        }
      }
    } else {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = dataUrl;
      });
      const canvas = document.createElement("canvas");
      const maxW = 1600;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

      const imgBallots = await detectBallotsInCanvas(canvas, layout, file.name);
      allBallots.push(...imgBallots);
      if (onProgress) {
        onProgress({
          fileIndex: fIdx + 1,
          totalFiles: fileList.length,
          detectedCount: allBallots.length,
        });
      }
    }
  }

  return allBallots;
}
