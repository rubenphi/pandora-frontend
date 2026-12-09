import { jsPDF } from "jspdf";

/**
 * Dimensiones canónicas (en unidades lógicas) de un tarjetón compacto.
 * Se imprimen 4 tarjetones por hoja A4 (2 columnas x 2 filas).
 */
export const BALLOT_CANONICAL_W = 420;
export const BALLOT_CANONICAL_H = 580;

/**
 * Calcula las posiciones normalizadas (0..1) de cada burbuja dentro de un tarjetón
 * multi-cargo para que tanto el generador PDF como el procesador OMR compartan
 * exactamente la misma geometría.
 *
 * @param {Array<{ electionId: number, title: string, allowBlankVote?: boolean, candidates: Array<{ id: number, ballotNumber: number, displayName: string, isBlankVote?: boolean }> }>} sections
 */
export function buildBallotLayout(sections = []) {
  const headerRatio = 0.14;
  const footerRatio = 0.05;
  const usableHeight = 1 - headerRatio - footerRatio;
  const sectionCount = Math.max(1, sections.length);
  const sectionHeight = usableHeight / sectionCount;

  const layoutSections = sections.map((sec, sIdx) => {
    const topY = headerRatio + sIdx * sectionHeight;
    const options = (sec.candidates || [])
      .filter((c) => !c.isBlankVote)
      .map((c) => ({
        candidateId: c.id,
        ballotNumber: c.ballotNumber,
        label: c.displayName,
        slogan: c.slogan || null,
        photoUrl: c.photoUrl || null,
        partyColor: c.partyColor || null,
        partySymbol: c.partySymbol || null,
        isBlankVote: false,
      }));

    if (sec.allowBlankVote !== false) {
      options.push({
        candidateId: null,
        ballotNumber: 0,
        label: "Voto en blanco",
        isBlankVote: true,
      });
    }

    const cols = options.length <= 1 ? 1 : options.length > 8 ? 3 : 2;
    const rows = Math.max(1, Math.ceil(options.length / cols));

    const areaX = 0.055;
    const areaW = 0.89;
    const gapX = 0.03;
    const cellW = (areaW - gapX * (cols - 1)) / cols;

    const rowAreaTop = topY + Math.min(0.055, sectionHeight * 0.18);
    const rowAreaBottom = topY + sectionHeight - 0.015;
    const gapY = 0.018;
    const cellH = Math.max(
      0.08,
      (rowAreaBottom - rowAreaTop - gapY * (rows - 1)) / rows
    );

    const bubbleRadiusRatio = Math.min(0.026, cellW * 0.09, cellH * 0.165);

    const mappedOptions = options.map((opt, oIdx) => {
      const col = oIdx % cols;
      const row = Math.floor(oIdx / cols);
      const cardX = areaX + col * (cellW + gapX);
      const cardY = rowAreaTop + row * (cellH + gapY);

      return {
        ...opt,
        cardX,
        cardY,
        cardW: cellW,
        cardH: cellH,
        // Burbuja OMR centrada en la parte inferior de cada tarjeta
        bubbleX: cardX + cellW / 2,
        bubbleY: cardY + cellH - bubbleRadiusRatio * 1.3,
        bubbleRadiusRatio,
      };
    });

    return {
      electionId: sec.electionId,
      title: sec.title,
      topY,
      sectionHeight,
      options: mappedOptions,
    };
  });

  return {
    width: BALLOT_CANONICAL_W,
    height: BALLOT_CANONICAL_H,
    sections: layoutSections,
  };
}

/**
 * Precarga las imágenes (photoUrl) de los candidatos para dibujarlas sincrónicamente en Canvas.
 */
async function preloadCandidateImages(layout) {
  const imageMap = new Map();
  const urls = new Set();
  for (const sec of layout.sections || []) {
    for (const opt of sec.options || []) {
      if (opt.photoUrl) urls.add(opt.photoUrl);
    }
  }
  await Promise.all(
    Array.from(urls).map(
      (url) =>
        new Promise((resolve) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            imageMap.set(url, img);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = url;
        })
    )
  );
  return imageMap;
}

/**
 * Dibuja un rectángulo con esquinas redondeadas compatible con cualquier Canvas 2D.
 */
function traceRoundedRect(ctx, rx, ry, rw, rh, radius) {
  const r = Math.min(radius, rw / 2, rh / 2);
  ctx.beginPath();
  ctx.moveTo(rx + r, ry);
  ctx.lineTo(rx + rw - r, ry);
  ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
  ctx.lineTo(rx + rw, ry + rh - r);
  ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
  ctx.lineTo(rx + r, ry + rh);
  ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
  ctx.lineTo(rx, ry + r);
  ctx.quadraticCurveTo(rx, ry, rx + r, ry);
  ctx.closePath();
}

/**
 * Dibuja un tarjetón individual en un contexto Canvas 2D a alta resolución.
 * Mantiene intactos: marco negro continuo, cuadro negro de orientación en TL
 * y coordenadas exactas de burbujas OMR sobre fondo blanco.
 */
export function drawCompactBallotToCanvas(
  ctx,
  x,
  y,
  w,
  h,
  layout,
  meta = {},
  imageMap = new Map()
) {
  ctx.save();
  ctx.translate(x, y);

  // Fondo
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  // Marco exterior (clave para detección)
  const border = Math.max(3, Math.round(w * 0.012));
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = border;
  ctx.strokeRect(border / 2, border / 2, w - border, h - border);

  // 4 marcas fiduciales asimétricas en las esquinas para detección OMR a cualquier ángulo:
  // TL = cuadro negro sólido; TR, BR, BL = cuadros huecos (marco negro, centro blanco)
  const orientSize = Math.round(w * 0.055);
  const mPad = border * 2;
  const hollowStroke = Math.max(2, Math.round(orientSize * 0.25));

  // TL sólido
  ctx.fillStyle = "#111111";
  ctx.fillRect(mPad, mPad, orientSize, orientSize);

  // TR, BR, BL huecos
  const hollowCorners = [
    [w - mPad - orientSize, mPad],
    [w - mPad - orientSize, h - mPad - orientSize],
    [mPad, h - mPad - orientSize],
  ];
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = hollowStroke;
  for (const [hx, hy] of hollowCorners) {
    ctx.strokeRect(
      hx + hollowStroke / 2,
      hy + hollowStroke / 2,
      orientSize - hollowStroke,
      orientSize - hollowStroke
    );
  }

  // Encabezado editorial limpio (respeta la marca de orientación TL)
  const pillW = Math.round(w * 0.36);
  const pillH = Math.max(14, Math.round(h * 0.028));
  const pillX = (w - pillW) / 2;
  const pillY = Math.max(border * 2, Math.round(h * 0.022));
  traceRoundedRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fillStyle = "#ede9fe";
  ctx.fill();

  ctx.fillStyle = "#4f46e5";
  ctx.textAlign = "center";
  ctx.font = `800 ${Math.round(w * 0.021)}px Arial, sans-serif`;
  ctx.fillText("TARJETÓN ELECTORAL", w / 2, pillY + pillH * 0.68);

  const instName = (meta.institutionName || "GOBIERNO ESCOLAR").slice(0, 36);
  let instFont = Math.round(w * 0.041);
  ctx.font = `800 ${instFont}px Arial, sans-serif`;
  while (ctx.measureText(instName).width > w * 0.8 && instFont > 11) {
    instFont -= 1;
    ctx.font = `800 ${instFont}px Arial, sans-serif`;
  }
  ctx.fillStyle = "#0f172a";
  ctx.fillText(instName, w / 2, h * 0.088);

  ctx.fillStyle = "#64748b";
  ctx.font = `600 ${Math.round(w * 0.023)}px Arial, sans-serif`;
  ctx.fillText(
    meta.subtitle || `Jornada Electoral ${meta.year || new Date().getFullYear()}`,
    w / 2,
    h * 0.114
  );

  // Línea separadora con acento central
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = Math.max(1.2, w * 0.003);
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.13);
  ctx.lineTo(w * 0.94, h * 0.13);
  ctx.stroke();

  ctx.strokeStyle = "#5b4ce6";
  ctx.lineWidth = Math.max(2.2, w * 0.006);
  ctx.beginPath();
  ctx.moveTo(w * 0.38, h * 0.13);
  ctx.lineTo(w * 0.62, h * 0.13);
  ctx.stroke();

  // Secciones
  for (const sec of layout.sections) {
    const secTop = sec.topY * h;
    const secPillH = Math.min(h * 0.04, 24);
    const secBarX = w * 0.055;
    const secBarY = secTop + h * 0.005;
    const secBarW = w * 0.89;

    // Barra de sección con acento lateral
    traceRoundedRect(ctx, secBarX, secBarY, secBarW, secPillH, 6);
    ctx.fillStyle = "#f4f2ff";
    ctx.fill();

    traceRoundedRect(ctx, secBarX, secBarY, Math.max(4, w * 0.011), secPillH, 3);
    ctx.fillStyle = "#5b4ce6";
    ctx.fill();

    ctx.fillStyle = "#1e1b4b";
    ctx.textAlign = "left";
    ctx.font = `800 ${Math.round(w * 0.027)}px Arial, sans-serif`;
    ctx.fillText(
      (sec.title || "Cargo").slice(0, 32),
      secBarX + Math.max(10, w * 0.026),
      secBarY + secPillH * 0.68
    );

    ctx.fillStyle = "#6d28d9";
    ctx.textAlign = "right";
    ctx.font = `700 ${Math.round(w * 0.019)}px Arial, sans-serif`;
    ctx.fillText(
      "Elige 1 opción",
      secBarX + secBarW - Math.max(8, w * 0.02),
      secBarY + secPillH * 0.67
    );

    for (const opt of sec.options) {
      const bx = opt.bubbleX * w;
      const by = opt.bubbleY * h;
      const br = opt.bubbleRadiusRatio * Math.min(w, h);
      const cardX = opt.cardX * w;
      const cardY = opt.cardY * h;
      const cardW = opt.cardW * w;
      const cardH = opt.cardH * h;
      const accentColor = opt.isBlankVote ? "#64748b" : (opt.partyColor || "#5b4ce6");

      // Tarjeta redondeada
      traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 10);
      ctx.fillStyle = opt.isBlankVote ? "#f8fafc" : "#ffffff";
      ctx.fill();
      if (opt.isBlankVote) {
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = "#d8dcf0";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Banda superior con color del partido
      const topBarH = Math.max(4, cardH * 0.055);
      traceRoundedRect(ctx, cardX, cardY, cardW, topBarH, 4);
      ctx.fillStyle = accentColor;
      ctx.fill();

      const bubbleHaloTop = by - br - 5;
      const pad = Math.max(5, cardW * 0.055);

      if (!opt.isBlankVote) {
        const badge = String(opt.ballotNumber || "").padStart(2, "0");

        // Foto (escala contain sin recortar) con insignia numérica integrada
        const photoX = cardX + pad;
        const photoY = cardY + topBarH + 4;
        const photoW = cardW - pad * 2;
        const photoH = Math.max(18, (bubbleHaloTop - photoY) * 0.56);

        const loadedImg = opt.photoUrl ? imageMap.get(opt.photoUrl) : null;
        if (loadedImg) {
          ctx.save();
          traceRoundedRect(ctx, photoX, photoY, photoW, photoH, 7);
          ctx.fillStyle = "#f8fafc";
          ctx.fill();
          ctx.clip();
          const scale = Math.min(photoW / loadedImg.width, photoH / loadedImg.height);
          const drawW = loadedImg.width * scale;
          const drawH = loadedImg.height * scale;
          ctx.drawImage(
            loadedImg,
            photoX + (photoW - drawW) / 2,
            photoY + (photoH - drawH) / 2,
            drawW,
            drawH
          );
          ctx.restore();
          ctx.strokeStyle = "#e2e8f0";
          ctx.lineWidth = 1.1;
          traceRoundedRect(ctx, photoX, photoY, photoW, photoH, 7);
          ctx.stroke();

          // Insignia circular con número en esquina superior izquierda
          const badgeR = Math.max(7, Math.min(11, photoH * 0.22));
          ctx.beginPath();
          ctx.arc(photoX + badgeR + 3, photoY + badgeR + 3, badgeR, 0, Math.PI * 2);
          ctx.fillStyle = accentColor;
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.font = `800 ${Math.max(7, Math.round(badgeR * 0.95))}px Arial, sans-serif`;
          ctx.fillText(badge, photoX + badgeR + 3, photoY + badgeR + 3 + badgeR * 0.34);
        } else {
          traceRoundedRect(ctx, photoX, photoY, photoW, photoH, 7);
          ctx.fillStyle = "#f4f2ff";
          ctx.fill();
          ctx.strokeStyle = "#e4e0fa";
          ctx.lineWidth = 1;
          ctx.stroke();

          const avatarR = Math.max(9, Math.min(photoW, photoH) * 0.36);
          const avatarCx = photoX + photoW / 2;
          const avatarCy = photoY + photoH / 2;
          ctx.beginPath();
          ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
          ctx.fillStyle = accentColor;
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.font = `800 ${Math.max(8, Math.round(avatarR * 0.9))}px Arial, sans-serif`;
          ctx.fillText(badge, avatarCx, avatarCy + avatarR * 0.32);
        }

        // Nombre completo centrado en la banda media (usando el fontSize ajustado)
        const textBandTop = photoY + photoH + 4;
        const textBandBottom = bubbleHaloTop - 2;
        const textBandH = Math.max(12, textBandBottom - textBandTop);
        const maxW = cardW - pad * 2;
        const name = (opt.label || "").trim();
        const words = name.split(/\s+/).filter(Boolean);

        const wrapWords = (fontSize) => {
          ctx.font = `800 ${fontSize}px Arial, sans-serif`;
          const lines = [];
          let line = "";
          for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width <= maxW || !line) line = test;
            else { lines.push(line); line = word; }
          }
          if (line) lines.push(line);
          return lines;
        };

        let fontSize = Math.min(Math.round(w * 0.026), Math.max(7.5, Math.round(textBandH * 0.4)));
        let lines = wrapWords(fontSize);
        while (lines.length * (fontSize * 1.14) > textBandH && fontSize > 6.5) {
          fontSize = Math.max(6.5, fontSize - 0.5);
          lines = wrapWords(fontSize);
        }
        const lineH = fontSize * 1.14;
        const totalHText = lines.length * lineH;
        const startY = textBandTop + Math.max(0, (textBandH - totalHText) / 2) + fontSize * 0.88;
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.font = `800 ${fontSize}px Arial, sans-serif`;
        lines.forEach((line, idx) => {
          ctx.fillText(line, cardX + cardW / 2, startY + idx * lineH, maxW);
        });
      } else {
        const blankBadgeR = Math.max(8, Math.min(13, cardH * 0.14));
        const blankCx = cardX + cardW / 2;
        const blankCy = Math.min(cardY + topBarH + blankBadgeR + 6, bubbleHaloTop - blankBadgeR * 1.9);
        ctx.beginPath();
        ctx.arc(blankCx, blankCy, blankBadgeR, 0, Math.PI * 2);
        ctx.fillStyle = "#e2e8f0";
        ctx.fill();
        ctx.fillStyle = "#475569";
        ctx.textAlign = "center";
        ctx.font = `800 ${Math.max(8, Math.round(blankBadgeR * 0.9))}px Arial, sans-serif`;
        ctx.fillText("00", blankCx, blankCy + blankBadgeR * 0.34);

        const blankSize = Math.min(Math.round(w * 0.026), Math.max(8, Math.round(cardH * 0.13)));
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.font = `800 ${blankSize}px Arial, sans-serif`;
        const blankLabelY = Math.min(blankCy + blankBadgeR + blankSize * 1.2, bubbleHaloTop - 4);
        ctx.fillText("VOTO EN BLANCO", blankCx, blankLabelY, cardW - pad * 2);
      }

      // burbuja OMR (posición exacta, no cambiar)
      ctx.beginPath();
      ctx.arc(bx, by, br + 4, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = Math.max(1.8, w * 0.0045);
      ctx.stroke();
    }
  }

  // Pie
  ctx.fillStyle = "#374151";
  ctx.textAlign = "center";
  ctx.font = `700 ${Math.round(w * 0.022)}px Arial, sans-serif`;
  ctx.fillText("Marque solo UNA opción por cargo", w / 2, h * 0.965);
  ctx.fillStyle = "#6b7280";
  ctx.font = `500 ${Math.round(w * 0.018)}px Arial, sans-serif`;
  ctx.fillText("Rellene completamente el círculo", w / 2, h * 0.985);

  ctx.restore();
}

/**
 * Genera y descarga un PDF A4 con 4 tarjetones compactos por hoja (listos para recortar).
 */
export async function generateCompactBallotsPDF(sections, meta = {}) {
  const layout = buildBallotLayout(sections);
  const imageMap = await preloadCandidateImages(layout);
  const pageCanvas = document.createElement("canvas");
  // A4 ~150dpi
  pageCanvas.width = 1240;
  pageCanvas.height = 1754;
  const ctx = pageCanvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

  const marginX = 50;
  const marginY = 60;
  const gapX = 40;
  const gapY = 46;
  const cellW = Math.floor((pageCanvas.width - marginX * 2 - gapX) / 2);
  const cellH = Math.floor((pageCanvas.height - marginY * 2 - gapY) / 2);

  // Líneas punteadas de recorte
  ctx.save();
  ctx.strokeStyle = "#d7d7e2";
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pageCanvas.width / 2, 20);
  ctx.lineTo(pageCanvas.width / 2, pageCanvas.height - 20);
  ctx.moveTo(20, pageCanvas.height / 2);
  ctx.lineTo(pageCanvas.width - 20, pageCanvas.height / 2);
  ctx.stroke();
  ctx.restore();

  const slots = [
    [marginX, marginY],
    [marginX + cellW + gapX, marginY],
    [marginX, marginY + cellH + gapY],
    [marginX + cellW + gapX, marginY + cellH + gapY],
  ];

  for (const [sx, sy] of slots) {
    drawCompactBallotToCanvas(ctx, sx, sy, cellW, cellH, layout, meta, imageMap);
  }

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const imgData = pageCanvas.toDataURL("image/png");
  doc.addImage(imgData, "PNG", 0, 0, 210, 297);
  const safeName = (meta.fileName || "tarjetones-eleccion").replace(/[^a-zA-Z0-9_-]/g, "_");
  doc.save(`${safeName}.pdf`);
}
