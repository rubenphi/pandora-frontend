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

  // Fondo blanco puro
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  // Marco rectangular negro continuo (clave para detección libre por contornos)
  const border = Math.max(3, Math.round(w * 0.012));
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = border;
  ctx.strokeRect(border / 2, border / 2, w - border, h - border);

  // Marca de orientación sólida en esquina superior izquierda (las otras 3 esquinas quedan blancas)
  const orientSize = Math.round(w * 0.06);
  ctx.fillStyle = "#000000";
  ctx.fillRect(border * 2, border * 2, orientSize, orientSize);

  // Encabezado institucional limpio (centrado, sin invadir esquinas de orientación)
  const headerPillW = w * 0.44;
  const headerPillH = h * 0.032;
  traceRoundedRect(ctx, (w - headerPillW) / 2, h * 0.022, headerPillW, headerPillH, headerPillH / 2);
  ctx.fillStyle = "#efeefc";
  ctx.fill();
  ctx.fillStyle = "#6a5ae0";
  ctx.textAlign = "center";
  ctx.font = `bold ${Math.round(w * 0.022)}px sans-serif`;
  ctx.fillText("TARJETÓN ELECTORAL", w / 2, h * 0.044);

  ctx.fillStyle = "#0c092a";
  ctx.font = `bold ${Math.round(w * 0.04)}px sans-serif`;
  ctx.fillText(
    (meta.institutionName || "GOBIERNO ESCOLAR").slice(0, 28),
    w / 2,
    h * 0.084
  );
  ctx.font = `600 ${Math.round(w * 0.025)}px sans-serif`;
  ctx.fillStyle = "#6f6e7d";
  ctx.fillText(
    meta.subtitle || `Jornada Electoral ${meta.year || new Date().getFullYear()}`,
    w / 2,
    h * 0.112
  );

  // Línea decorativa de acento
  ctx.strokeStyle = "#d8d4f8";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.128);
  ctx.lineTo(w * 0.94, h * 0.128);
  ctx.stroke();

  // Secciones (multi-cargo)
  for (const sec of layout.sections) {
    const secTop = sec.topY * h;
    const secPillH = Math.min(h * 0.038, 24);
    traceRoundedRect(ctx, w * 0.055, secTop + h * 0.008, w * 0.89, secPillH, 8);
    ctx.fillStyle = "#f2f0fc";
    ctx.fill();

    ctx.fillStyle = "#5a45d8";
    ctx.textAlign = "left";
    ctx.font = `bold ${Math.round(w * 0.029)}px sans-serif`;
    ctx.fillText((sec.title || "Cargo").slice(0, 34), w * 0.075, secTop + secPillH * 0.85);

    for (const opt of sec.options) {
      const bx = opt.bubbleX * w;
      const by = opt.bubbleY * h;
      const br = opt.bubbleRadiusRatio * Math.min(w, h);
      const cardX = opt.cardX * w;
      const cardY = opt.cardY * h;
      const cardW = opt.cardW * w;
      const cardH = opt.cardH * h;
      const accentColor = opt.isBlankVote ? "#858494" : (opt.partyColor || "#6a5ae0");

      // Tarjeta redondeada en grilla
      traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 10);
      ctx.fillStyle = opt.isBlankVote ? "#f9f9fc" : "#faf9ff";
      ctx.fill();
      ctx.strokeStyle = opt.isBlankVote ? "#d5d4e2" : "#dfdcf6";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Barra superior con color del partido
      const topBarH = Math.max(4, cardH * 0.055);
      traceRoundedRect(ctx, cardX, cardY, cardW, topBarH, 4);
      ctx.fillStyle = accentColor;
      ctx.fill();

      // Límite superior estricto del halo blanco de la burbuja OMR
      const bubbleHaloTop = by - br - 4;

      if (!opt.isBlankVote) {
        // 1) Banda superior: Foto (escala contain sin recortar, dejando espacio suficiente para nombre y burbuja)
        const pad = Math.max(5, cardW * 0.055);
        const photoX = cardX + pad;
        const photoY = cardY + topBarH + 3;
        const availableAboveBubble = Math.max(28, bubbleHaloTop - photoY);
        const photoW = cardW - pad * 2;
        const photoH = Math.max(16, availableAboveBubble * 0.54);

        const loadedImg = opt.photoUrl ? imageMap.get(opt.photoUrl) : null;
        if (loadedImg) {
          ctx.save();
          traceRoundedRect(ctx, photoX, photoY, photoW, photoH, 7);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.clip();
          // Escala contain para mostrar la foto completa sin recortarla
          const scale = Math.min(
            photoW / loadedImg.width,
            photoH / loadedImg.height
          );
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
          traceRoundedRect(ctx, photoX, photoY, photoW, photoH, 7);
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else {
          traceRoundedRect(ctx, photoX, photoY, photoW, photoH, 7);
          ctx.fillStyle = accentColor;
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.font = `bold ${Math.round(Math.min(photoW, photoH) * 0.45)}px sans-serif`;
          ctx.fillText(
            String(opt.ballotNumber || "").padStart(2, "0"),
            photoX + photoW / 2,
            photoY + photoH * 0.62
          );
        }

        // 2) Banda media: Nombre completo centrado estrictamente entre la foto y la burbuja OMR
        const textMaxW = cardW - pad * 2;
        const textCenterX = cardX + cardW / 2;
        const textBandTop = photoY + photoH + 3;
        const textBandBottom = bubbleHaloTop - 2;
        const textBandH = Math.max(10, textBandBottom - textBandTop);

        const numBadge = String(opt.ballotNumber || "").padStart(2, "0");
        const fullLabel = `${numBadge} • ${opt.label || ""}`;
        const words = fullLabel.split(/\s+/).filter(Boolean);

        const wrapWords = (fontSize) => {
          ctx.font = `bold ${fontSize}px sans-serif`;
          const wrapped = [];
          let currentLine = "";
          for (const word of words) {
            const candidateLine = currentLine ? `${currentLine} ${word}` : word;
            if (ctx.measureText(candidateLine).width <= textMaxW || !currentLine) {
              currentLine = candidateLine;
            } else {
              wrapped.push(currentLine);
              currentLine = word;
            }
          }
          if (currentLine) wrapped.push(currentLine);
          return wrapped;
        };

        let titleSize = Math.min(
          Math.round(w * 0.024),
          Math.max(7, Math.round(textBandH * 0.42))
        );
        let lines = wrapWords(titleSize);
        while (lines.length * (titleSize * 1.12) > textBandH && titleSize > 6.5) {
          titleSize = Math.max(6.5, titleSize - 0.5);
          lines = wrapWords(titleSize);
        }

        const lineHeight = titleSize * 1.12;
        const totalTextH = lines.length * lineHeight;
        // Centrar verticalmente dentro de la banda media para que no toque foto ni burbuja
        const firstBaselineY =
          textBandTop + Math.max(0, (textBandH - totalTextH) / 2) + titleSize * 0.85;

        ctx.fillStyle = "#0c092a";
        ctx.textAlign = "center";
        ctx.font = `bold ${titleSize}px sans-serif`;
        lines.forEach((line, lIdx) => {
          ctx.fillText(line, textCenterX, firstBaselineY + lIdx * lineHeight, textMaxW);
        });

        if (opt.slogan) {
          const sloganSize = Math.max(6.5, Math.round(titleSize * 0.78));
          const sloganY = firstBaselineY + (lines.length - 1) * lineHeight + sloganSize * 1.15;
          if (sloganY <= textBandBottom) {
            ctx.fillStyle = "#6f6e7d";
            ctx.font = `${sloganSize}px sans-serif`;
            ctx.fillText(opt.slogan, textCenterX, sloganY, textMaxW);
          }
        }
      } else {
        // Tarjeta de Voto en blanco (nombre centrado arriba de la burbuja)
        const titleSize = Math.min(Math.round(w * 0.026), Math.max(9, Math.round(cardH * 0.14)));
        ctx.fillStyle = "#0c092a";
        ctx.textAlign = "center";
        ctx.font = `bold ${titleSize}px sans-serif`;
        const blankLabelY = Math.min(cardY + cardH * 0.44, bubbleHaloTop - titleSize * 0.5);
        ctx.fillText("00 • Voto en blanco", cardX + cardW / 2, blankLabelY, cardW - 12);
      }

      // Zona blanca limpia + Burbuja OMR en la esquina inferior derecha
      ctx.beginPath();
      ctx.arc(bx, by, br + 4, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = Math.max(1.8, w * 0.0045);
      ctx.stroke();
    }
  }

  // Pie de página (sin invadir esquinas inferiores)
  ctx.fillStyle = "#858494";
  ctx.textAlign = "center";
  ctx.font = `600 ${Math.round(w * 0.021)}px sans-serif`;
  ctx.fillText("Rellene completamente un solo círculo por cargo", w / 2, h * 0.974);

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
