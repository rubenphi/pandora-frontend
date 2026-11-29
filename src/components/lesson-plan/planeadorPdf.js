const COLORS = {
  purple: [106, 90, 224],
  purpleDark: [78, 62, 190],
  purpleLight: [239, 238, 252],
  ink: [12, 9, 42],
  muted: [120, 118, 136],
  amber: [180, 83, 9],
  border: [226, 222, 245],
  rowAlt: [250, 249, 253],
  white: [255, 255, 255],
};

const PAGE_W = 297;
const PAGE_H = 210;
const MARGIN = 14;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BOTTOM_LIMIT = PAGE_H - 18;
const LINE_H = 4.3;
const PAD = 3;

const TABLE_COLS = [
  { key: "campo", width: 80 },
  { key: "respuesta", width: CONTENT_W - 80 },
];

const cleanLine = (value) =>
  String(value ?? "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const slug = (value) =>
  cleanLine(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);

const wrapText = (doc, value, width) => {
  const parts = String(value ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n");
  const lines = [];
  parts.forEach((part) => {
    if (!part.trim()) {
      lines.push("");
      return;
    }
    lines.push(...doc.splitTextToSize(part, width));
  });
  return lines.length ? lines : [""];
};

const setColor = (doc, color) => doc.setTextColor(color[0], color[1], color[2]);
const setFill = (doc, color) => doc.setFillColor(color[0], color[1], color[2]);
const setDraw = (doc, color) => doc.setDrawColor(color[0], color[1], color[2]);

const clippedLine = (doc, value, width) => {
  const lines = doc.splitTextToSize(cleanLine(value) || "Lección", width);
  return lines[0] || "Lección";
};

const drawMainHeader = (doc, ctx, compact = false) => {
  const height = compact ? 20 : 30;
  setFill(doc, COLORS.purple);
  doc.rect(0, 0, PAGE_W, height, "F");

  setFill(doc, COLORS.amber);
  doc.rect(0, 0, 2.2, height, "F");

  doc.setTextColor(...COLORS.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(compact ? 7.5 : 9);
  doc.text("PLANEADOR DE CLASE", MARGIN, compact ? 7 : 9);

  doc.setFontSize(compact ? 12 : 16);
  doc.text(
    clippedLine(doc, ctx.lessonTopic, CONTENT_W - 2),
    MARGIN,
    compact ? 15 : 19,
  );

  if (!compact) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(clippedLine(doc, ctx.contextLine, CONTENT_W - 2), MARGIN, 26);
  }

  return height + (compact ? 5 : 6);
};

const ensureSpace = (doc, y, needed, ctx) => {
  if (y + needed <= BOTTOM_LIMIT) return y;
  doc.addPage("a4", "landscape");
  return drawMainHeader(doc, ctx, true);
};

const drawInfoTable = (doc, ctx, y) => {
  const cells = [
    { label: "GRADO / CURSO", value: cleanLine(ctx.courseName) || "N/A" },
    { label: "ASIGNATURA", value: cleanLine(ctx.areaName) || "N/A" },
    { label: "VERSIÓN", value: ctx.version ? `v${ctx.version}` : "N/A" },
    { label: "AÑO", value: cleanLine(ctx.year) || "N/A" },
  ];

  const colW = CONTENT_W / cells.length;
  const lines = cells.map((cell) => wrapText(doc, cell.value, colW - PAD * 2));
  const rowH = Math.max(
    14,
    ...lines.map((cellLines) => cellLines.length * LINE_H + 9),
  );

  cells.forEach((cell, index) => {
    const x = MARGIN + index * colW;
    setFill(doc, COLORS.white);
    setDraw(doc, COLORS.border);
    doc.setLineWidth(0.3);
    doc.rect(x, y, colW, rowH, "FD");

    setColor(doc, COLORS.muted);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.2);
    doc.text(cell.label, x + PAD, y + 4.2);

    setColor(doc, COLORS.ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.text(lines[index], x + PAD, y + 9);
  });

  return y + rowH + 4;
};

const drawSectionGroup = (doc, section, y, ctx) => {
  const title = cleanLine(section.title) || "Sección";
  const titleLines = wrapText(doc, title, CONTENT_W - 12);
  const rowH = PAD * 2 + titleLines.length * 4.6;

  const top = ensureSpace(doc, y, rowH, ctx);

  setFill(doc, COLORS.purpleLight);
  doc.rect(MARGIN, top, CONTENT_W, rowH, "F");

  setFill(doc, COLORS.amber);
  doc.rect(MARGIN, top, 1.8, rowH, "F");

  setColor(doc, COLORS.purpleDark);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(titleLines, MARGIN + 5, top + PAD + 3.8);

  return top + rowH + 1;
};

const drawFieldRow = (doc, cellLines, y, alternate) => {
  const maxLines = Math.max(cellLines.campo.length, cellLines.respuesta.length);
  const rowH = Math.max(9, maxLines * LINE_H + PAD * 2);

  let x = MARGIN;
  TABLE_COLS.forEach((col, index) => {
    setFill(doc, alternate ? COLORS.rowAlt : COLORS.white);
    setDraw(doc, COLORS.border);
    doc.setLineWidth(0.25);
    doc.rect(x, y, col.width, rowH, "FD");

    if (index === 0) {
      setColor(doc, COLORS.ink);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
    } else {
      setColor(doc, COLORS.ink);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.2);
    }

    doc.text(cellLines[col.key], x + PAD, y + PAD + 3.1);
    x += col.width;
  });

  return y + rowH;
};

const drawField = (doc, field, value, y, ctx) => {
  const isEmpty =
    value === undefined || value === null || String(value).trim() === "";
  if (isEmpty) return y;

  const label = cleanLine(field.label) || "Campo";
  const rawValue = String(value);

  const labelLines = wrapText(doc, label, TABLE_COLS[0].width - PAD * 2);
  const valueLines = wrapText(doc, rawValue, TABLE_COLS[1].width - PAD * 2);

  let cursor = y;
  let firstChunk = true;
  let rowIndex = 0;

  while (valueLines.length) {
    cursor = ensureSpace(doc, cursor, 10, ctx);
    const availableLines = Math.max(
      1,
      Math.floor((BOTTOM_LIMIT - cursor - PAD * 2) / LINE_H),
    );
    const answerChunk = valueLines.splice(0, availableLines);

    const cellLines = {
      campo: firstChunk ? labelLines : [""],
      respuesta: answerChunk,
    };

    cursor = drawFieldRow(doc, cellLines, cursor, rowIndex % 2 === 1);
    rowIndex += 1;
    firstChunk = false;
  }

  return cursor;
};

const drawFooters = (doc, ctx) => {
  const total = doc.getNumberOfPages();
  const lineY = PAGE_H - 12;
  const textY = PAGE_H - 7;

  for (let page = 1; page <= total; page += 1) {
    doc.setPage(page);
    setDraw(doc, COLORS.border);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, lineY, PAGE_W - MARGIN, lineY);

    setColor(doc, COLORS.muted);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.text(
      clippedLine(doc, `Planeador de clase - ${ctx.lessonTopic}`, 140),
      MARGIN,
      textY,
    );
    doc.text(`Página ${page} de ${total}`, PAGE_W - MARGIN, textY, {
      align: "right",
    });
  }
};

export async function downloadPlaneadorPdf({
  lessonTopic = "",
  courseName = "",
  areaName = "",
  year = "",
  version = null,
  schema = { sections: [] },
  data = {},
} = {}) {
  const ctx = {
    lessonTopic: cleanLine(lessonTopic) || "Lección",
    courseName: cleanLine(courseName),
    areaName: cleanLine(areaName),
    year: cleanLine(year),
    version,
  };
  ctx.contextLine =
    [ctx.courseName, ctx.areaName].filter(Boolean).join(" - ") ||
    "Datos de la lección";

  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    unit: "mm",
    format: "a4",
    orientation: "landscape",
    compress: true,
  });

  doc.setProperties({
    title: `Planeador de clase - ${ctx.lessonTopic}`,
    subject: "Planeador de clase generado desde Pandora",
    author: "Pandora",
  });

  doc.setFont("helvetica", "normal");
  let y = drawMainHeader(doc, ctx);
  y = drawInfoTable(doc, ctx, y);

  const sections = [...(schema?.sections || [])].sort(
    (a, b) => (a.order || 0) - (b.order || 0),
  );

  if (!sections.length) {
    const rowLines = {
      campo: [""],
      respuesta: ["No hay secciones definidas en el planeador."],
    };
    drawFieldRow(doc, rowLines, ensureSpace(doc, y, 10, ctx), false);
  } else {
    sections.forEach((section) => {
      const fields = [...(section.fields || [])].sort(
        (a, b) => (a.order || 0) - (b.order || 0),
      );
      const visibleFields = fields.filter((field) => {
        const value = data?.[field.id];
        return !(
          value === undefined ||
          value === null ||
          String(value).trim() === ""
        );
      });
      if (!visibleFields.length) return;

      y = drawSectionGroup(doc, section, y, ctx);
      visibleFields.forEach((field) => {
        y = drawField(doc, field, data?.[field.id], y, ctx);
      });
    });
  }

  drawFooters(doc, ctx);

  const baseName = [
    "Planeador",
    slug(ctx.lessonTopic),
    slug(ctx.courseName),
    slug(ctx.areaName),
  ]
    .filter(Boolean)
    .join("_")
    .slice(0, 110);
  const filename = `${baseName}.pdf`;

  const { Capacitor } = await import("@capacitor/core");
  if (Capacitor.isNativePlatform()) {
    const { FileSharer } = await import("@byteowls/capacitor-filesharer");
    const dataUri = doc.output("datauristring");
    const base64Data = dataUri.split(",")[1];
    if (!base64Data) throw new Error("El PDF generado está vacío.");
    await FileSharer.share({
      filename,
      contentType: "application/pdf",
      base64Data,
    });
  } else {
    doc.save(filename);
  }

  return filename;
}
