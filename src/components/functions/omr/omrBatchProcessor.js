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
function computeOtsuThreshold(gray) {
  const hist = new Int32Array(256);
  const total = gray.length;
  for (let i = 0; i < total; i++) {
    hist[gray[i]]++;
  }

  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];

  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let threshold = 128;

  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;

    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const betweenVar = wB * wF * (mB - mF) * (mB - mF);
    if (betweenVar > maxVar) {
      maxVar = betweenVar;
      threshold = t;
    }
  }

  // Cap para no absorber grises claros (líneas de recorte, sombras suaves)
  // que pueden conectar bordes de papeletas adyacentes.
  return Math.max(60, Math.min(140, threshold));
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
 * Detecta en qué esquina está el cuadro negro de orientación y devuelve
 * cuántas rotaciones de 90° en sentido horario hacen falta para llevarlo a TL.
 */
function detectOrientationRotations(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const data = ctx.getImageData(0, 0, w, h).data;

  const sampleW = Math.max(8, Math.round(w * 0.08));
  const sampleH = Math.max(8, Math.round(h * 0.08));
  const padX = Math.round(w * 0.02);
  const padY = Math.round(h * 0.02);

  const corners = [
    { rot: 0, x: padX, y: padY },
    { rot: 3, x: w - padX - sampleW, y: padY },
    { rot: 2, x: w - padX - sampleW, y: h - padY - sampleH },
    { rot: 1, x: padX, y: h - padY - sampleH },
  ];

  let darkest = { rot: 0, mean: 255 };
  for (const c of corners) {
    let sum = 0;
    let count = 0;
    for (let y = c.y; y < c.y + sampleH; y++) {
      for (let x = c.x; x < c.x + sampleW; x++) {
        const idx = (y * w + x) * 4;
        sum += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        count++;
      }
    }
    const mean = count > 0 ? sum / count : 255;
    if (mean < darkest.mean) {
      darkest = { rot: c.rot, mean };
    }
  }

  return darkest.rot;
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
  const ctx = out.getContext("2d");
  ctx.translate(out.width / 2, out.height / 2);
  ctx.rotate((times * Math.PI) / 2);
  ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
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
  return std >= 18 && darkRatio >= 0.003;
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
      const cx = Math.round(opt.bubbleX * w);
      const cy = Math.round(opt.bubbleY * h);
      const r = Math.max(4, Math.round(opt.bubbleRadiusRatio * Math.min(w, h) * 0.72));
      const r2 = r * r;

      const x0 = Math.max(0, cx - r);
      const y0 = Math.max(0, cy - r);
      const x1 = Math.min(w - 1, cx + r);
      const y1 = Math.min(h - 1, cy + r);

      let sum = 0;
      let count = 0;
      for (let y = y0; y <= y1; y++) {
        const dy = y - cy;
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          if (dx * dx + dy * dy <= r2) {
            const idx = (y * w + x) * 4;
            sum += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
            count++;
          }
        }
      }

      const meanIntensity = count > 0 ? sum / count : 255;
      const darkness = 255 - meanIntensity;
      return { opt, darkness, cx, cy, r };
    });

    const MARKED_DARKNESS = 85;
    const DOUBTFUL_DARKNESS = 52;

    const marked = scores.filter((s) => s.darkness >= MARKED_DARKNESS);
    const doubtful = scores.filter(
      (s) => s.darkness >= DOUBTFUL_DARKNESS && s.darkness < MARKED_DARKNESS
    );

    let status = "BLANK";
    let selectedOption = null;

    if (marked.length === 1 && doubtful.length === 0) {
      status = marked[0].opt.isBlankVote ? "BLANK" : "VALID";
      selectedOption = marked[0].opt;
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
      ctx.arc(s.cx, s.cy, s.r + 3, 0, Math.PI * 2);
      if (marked.includes(s)) {
        ctx.strokeStyle = status === "NULL" ? "#ff5656" : "#22c55e";
        ctx.lineWidth = 3;
      } else if (doubtful.includes(s)) {
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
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
      selectedLabel: selectedOption?.label || (status === "BLANK" ? "Voto en blanco" : null),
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

export async function detectBallotsInCanvas(sourceCanvas, layout, sourceLabel = "Hoja") {
  const maxDetectW = 480;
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

  const thresh = computeOtsuThreshold(gray);
  const bin = new Uint8Array(totalPixels);
  for (let i = 0; i < totalPixels; i++) {
    bin[i] = gray[i] <= thresh ? 1 : 0;
  }
  // Elimina líneas de recorte largas (horizontales/verticales) que atraviesan
  // la hoja y pueden conectar bordes de papeletas adyacentes en cámara.
  const cleanBin = removeLongGridLines(bin, dw, dh);

  const visited = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  const imgArea = dw * dh;
  const minArea = imgArea * 0.04;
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
    let minSum = Infinity, maxSum = -Infinity;
    let minDiff = Infinity, maxDiff = -Infinity;
    let tlX = 0, tlY = 0, brX = 0, brY = 0, trX = 0, trY = 0, blX = 0, blY = 0;

    while (head < tail) {
      const idx = queue[head++];
      const y = (idx / dw) | 0;
      const x = idx - y * dw;

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const sum = x + y;
      const diff = x - y;
      if (sum < minSum) { minSum = sum; tlX = x; tlY = y; }
      if (sum > maxSum) { maxSum = sum; brX = x; brY = y; }
      if (diff > maxDiff) { maxDiff = diff; trX = x; trY = y; }
      if (diff < minDiff) { minDiff = diff; blX = x; blY = y; }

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
      const pts = [
        { x: tlX * invScale, y: tlY * invScale },
        { x: trX * invScale, y: trY * invScale },
        { x: brX * invScale, y: brY * invScale },
        { x: blX * invScale, y: blY * invScale },
      ];
      pushQuad(pts, bboxArea);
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

    const quad = cappedQuads[idx].pts;
    const quadW = Math.hypot(quad[1].x - quad[0].x, quad[1].y - quad[0].y);
    const quadH = Math.hypot(quad[3].x - quad[0].x, quad[3].y - quad[0].y);
    const isLandscape = quadW > quadH * 1.15;

    const warpW = isLandscape ? BALLOT_CANONICAL_H : BALLOT_CANONICAL_W;
    const warpH = isLandscape ? BALLOT_CANONICAL_W : BALLOT_CANONICAL_H;

    const warpedCanvas = warpPerspectiveCanvas(sourceCanvas, quad, warpW, warpH);
    const rots = detectOrientationRotations(warpedCanvas);
    const orientedCanvas = rotateCanvas90(warpedCanvas, rots);

    if (!hasBallotContent(orientedCanvas)) {
      continue;
    }

    const evaluation = evaluateBallotCanvas(orientedCanvas, layout);
    ballots.push({
      id: `${sourceLabel}-${idx + 1}-${Date.now().toString(36)}`,
      sourceLabel: `${sourceLabel} #${idx + 1}`,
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
