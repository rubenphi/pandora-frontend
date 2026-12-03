import { jsPDF } from "jspdf";
import { dibujarMarcaDeAgua } from "../../utils/documentBranding";

const MARGEN = 14;
const ALTO_LIMITE = 190;

const COLUMNAS = [
  { clave: "nombre", etiqueta: "ESTUDIANTE", ancho: 50 },
  { clave: "curso", etiqueta: "CURSO", ancho: 24 },
  { clave: "promedio", etiqueta: "PROMEDIO", ancho: 20 },
  { clave: "puestoCurso", etiqueta: "PUESTO CURSO", ancho: 24 },
  { clave: "puestoGrado", etiqueta: "PUESTO GRADO", ancho: 24 },
  { clave: "puestoInstitucion", etiqueta: "PUESTO INST.", ancho: 24 },
  { clave: "inasistencias", etiqueta: "INASIST.", ancho: 22 },
  { clave: "aviso", etiqueta: "AVISO", ancho: 63 },
];

const ESCALA_FALLBACK = [
  { key: "bajo", label: "Bajo", shortLabel: "BAJO", color: "#EF4444", min: 1, max: 2.9 },
  { key: "basico", label: "Básico", shortLabel: "BÁSICO", color: "#F59E0B", min: 3, max: 3.9 },
  { key: "alto", label: "Alto", shortLabel: "ALTO", color: "#10B981", min: 4, max: 4.4 },
  { key: "superior", label: "Superior", shortLabel: "SUPERIOR", color: "#3B82F6", min: 4.5, max: 5 },
];

const textoSeguro = (valor) => String(valor ?? "").trim() || "—";

const hexARgb = (hex) => {
  const normalizado = String(hex || "").replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalizado)) return [79, 70, 229];
  return [0, 2, 4].map((i) => parseInt(normalizado.slice(i, i + 2), 16));
};

const aclararRgb = (rgb, factor) =>
  rgb.map((canal) => Math.round(canal + (255 - canal) * factor));

const rgbTexto = (rgb) =>
  0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] > 160 ? [30, 41, 59] : [255, 255, 255];

const formatearPromedio = (valor) =>
  valor === null || valor === undefined ? "—" : Number(valor).toFixed(2);

function dibujarBadge(doc, texto, x, y, ancho, fondo, colorTexto, altura = 7, tamano = 7) {
  doc.setFillColor(...fondo);
  doc.roundedRect(x, y, ancho, altura, altura / 2, altura / 2, "F");
  doc.setTextColor(...colorTexto);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(tamano);
  doc.text(textoSeguro(texto), x + ancho / 2, y + altura / 2 + tamano * 0.12, {
    align: "center",
    maxWidth: ancho - 3,
  });
}

function dibujarFirma(doc, firma, x, yLinea, opciones, centrada = false) {
  if (firma?.image) {
    try {
      const formato = firma.image.startsWith("data:image/png") ? "PNG" : "JPEG";
      doc.addImage(firma.image, formato, x - (centrada ? 13 : 0), yLinea - 8, 26, 9);
      return;
    } catch {
      // Si la imagen no es válida, se usa la firma textual.
    }
  }
  const texto = textoSeguro(firma?.text || "—");
  doc.text(texto, x, yLinea + 4.6, centrada ? { align: "center", maxWidth: 60 } : { maxWidth: 60 });
}

function dibujarOndas(doc, ancho, alto, primary, suave, { inferior = false, compacta = false } = {}) {
  if (inferior) {
    doc.setFillColor(...suave);
    doc.path([
      { op: "m", c: [0, alto] },
      { op: "l", c: [ancho, alto] },
      { op: "l", c: [ancho, alto - 9] },
      { op: "c", c: [ancho * 0.72, alto - 9, ancho * 0.56, alto - 16, ancho * 0.28, alto - 12] },
      { op: "c", c: [ancho * 0.1, alto - 9, ancho * 0.04, alto - 8, 0, alto - 10] },
      { op: "h", c: [] },
    ]).fill();
    doc.setFillColor(...primary);
    doc.path([
      { op: "m", c: [0, alto] },
      { op: "l", c: [ancho, alto] },
      { op: "l", c: [ancho, alto - 4] },
      { op: "c", c: [ancho * 0.7, alto - 4, ancho * 0.54, alto - 9, ancho * 0.26, alto - 6] },
      { op: "c", c: [ancho * 0.1, alto - 4, ancho * 0.04, alto - 4, 0, alto - 5] },
      { op: "h", c: [] },
    ]).fill();
    return;
  }

  const h = compacta ? 13 : 34;
  doc.setFillColor(...suave);
  doc.path([
    { op: "m", c: [ancho * 0.2, 0] },
    { op: "l", c: [ancho, 0] },
    { op: "l", c: [ancho, h * 0.72] },
    { op: "c", c: [ancho * 0.8, h * 0.72, ancho * 0.62, h * 0.55, ancho * 0.46, h * 0.3] },
    { op: "c", c: [ancho * 0.34, h * 0.12, ancho * 0.26, h * 0.04, ancho * 0.2, 0] },
    { op: "h", c: [] },
  ]).fill();
  doc.setFillColor(...primary);
  doc.path([
    { op: "m", c: [ancho * 0.26, 0] },
    { op: "l", c: [ancho, 0] },
    { op: "l", c: [ancho, h * 0.45] },
    { op: "c", c: [ancho * 0.82, h * 0.45, ancho * 0.66, h * 0.32, ancho * 0.52, h * 0.16] },
    { op: "c", c: [ancho * 0.4, h * 0.03, ancho * 0.3, 0, ancho * 0.26, 0] },
    { op: "h", c: [] },
  ]).fill();
}

/** Portada y tabla consolidada del reporte anual. */
function dibujarCabeceraResumen(doc, opciones, ancho, color) {
  let y = MARGEN + 4;
  const logo = opciones.branding?.logo || opciones.branding?.logoDataUrl;
  if (logo) {
    try {
      doc.addImage(logo, "PNG", MARGEN, y, 20, 20);
    } catch {
      // Un logo inválido no debe impedir generar el documento.
    }
  }

  const xTexto = logo ? MARGEN + 24 : MARGEN;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...color);
  doc.text(
    doc.splitTextToSize(
      textoSeguro(opciones.institucion || opciones.branding?.institutionName),
      ancho - (xTexto - MARGEN),
    ),
    xTexto,
    y + 4,
  );

  y += 13;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(70, 70, 80);
  doc.text(textoSeguro(opciones.branding?.municipality || opciones.sede), xTexto, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...color);
  doc.text("LISTADO ANUAL ACADÉMICO", MARGEN, y + 10);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(70, 70, 80);
  doc.text(
    `Año lectivo ${textoSeguro(opciones.anio)} · Emitido ${textoSeguro(opciones.fecha)}`,
    MARGEN,
    y + 16,
  );

  return y + 22;
}

function dibujarFilaResumen(doc, valores, y, alturaFila, color) {
  let x = MARGEN;
  COLUMNAS.forEach((columna, indice) => {
    const texto = doc.splitTextToSize(textoSeguro(valores[columna.clave]), columna.ancho - 3);
    doc.setFont("helvetica", indice === 0 ? "bold" : "normal");
    doc.setFontSize(indice === 0 ? 8 : 7.5);
    doc.setTextColor(40, 40, 45);
    doc.text(texto.slice(0, 3), x + 1.5, y + alturaFila / 2 + 1);
    if (indice === 0) {
      doc.setDrawColor(...color);
      doc.setLineWidth(1.2);
      doc.line(x, y + 1, x, y + alturaFila - 1);
    }
    x += columna.ancho;
  });
}

function dibujarPieResumen(doc, opciones, ancho, alturaPagina, color) {
  const y = alturaPagina - 20;
  doc.setDrawColor(...color);
  doc.setLineWidth(0.4);
  doc.line(MARGEN, y, MARGEN + ancho, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 90);
  const contacto = [opciones.branding?.website].filter(Boolean).join(" · ");
  if (contacto) doc.text(contacto, MARGEN, y + 5);

  doc.setDrawColor(150, 150, 160);
  doc.line(MARGEN, alturaPagina - 12, MARGEN + 70, alturaPagina - 12);
  doc.line(MARGEN + ancho - 70, alturaPagina - 12, MARGEN + ancho, alturaPagina - 12);
  dibujarFirma(
    doc,
    opciones.branding?.signatures?.rector || { text: "Firma Rectoría" },
    MARGEN,
    alturaPagina - 12,
    opciones,
  );
  dibujarFirma(
    doc,
    opciones.branding?.signatures?.director || { text: "Director de Grado" },
    MARGEN + ancho - 70,
    alturaPagina - 12,
    opciones,
  );
}

/**
 * Boletín anual por estudiante: misma estructura visual que el informe del plan 02,
 * con promedios, puestos, inasistencias y desempeño consolidados del año.
 */
function dibujarBoletinAnual(doc, estudiante, opciones, registrarPagina) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const m = 10;
  const contentW = pageW - m * 2;
  const primary = hexARgb(opciones.branding?.primaryColor);
  const textoPrimario = rgbTexto(primary);
  const secundario = aclararRgb(primary, 0.42);
  const textoSecundario = rgbTexto(secundario);
  const suave = aclararRgb(primary, 0.72);
  const linea = [226, 232, 240];
  const superficie = [248, 250, 252];
  const apagado = [100, 116, 139];
  const escala = opciones.performanceScale?.length ? opciones.performanceScale : ESCALA_FALLBACK;

  dibujarOndas(doc, pageW, pageH, primary, suave);
  const logo = opciones.branding?.logo;
  let textoX = m + 2;
  if (logo) {
    try {
      const formato = logo.startsWith("data:image/png") ? "PNG" : "JPEG";
      doc.addImage(logo, formato, m + 1.5, 6.5, 17, 15);
      textoX = m + 24;
    } catch {
      // Logo opcional.
    }
  }
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.text(
    textoSeguro(opciones.institucion || opciones.branding?.institutionName).toUpperCase(),
    textoX,
    10,
    { maxWidth: contentW - 92 },
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(
    textoSeguro([opciones.branding?.municipality, estudiante.sede].filter(Boolean).join(" · ")),
    textoX,
    15.5,
    { maxWidth: contentW - 92 },
  );
  const badgeX = pageW - m - 61;
  dibujarBadge(doc, "INFORME ANUAL", badgeX, 7, 61, secundario, textoSecundario, 8.5, 7.2);
  dibujarBadge(doc, `AÑO ${textoSeguro(opciones.anio)}`, badgeX, 17, 61, aclararRgb(primary, 0.18), textoPrimario, 7, 6.5);

  let y = 35;
  const metaY = y;
  const leftW = contentW * 0.56;
  const rightX = m + leftW + 5;
  const rightW = contentW - leftW - 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...apagado);
  doc.text("ESTUDIANTE", m, metaY);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(textoSeguro(estudiante.nombre).toUpperCase(), m, metaY + 6, { maxWidth: leftW - 2 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(...apagado);
  doc.text(
    [estudiante.document ? `${textoSeguro(estudiante.documentType)} ${estudiante.document}` : "", estudiante.codigo ? `Cód: ${estudiante.codigo}` : ""]
      .filter(Boolean)
      .join("   ·   ") || "Documento: -",
    m,
    metaY + 11,
    { maxWidth: leftW - 2 },
  );
  dibujarBadge(doc, `Grado: ${textoSeguro(estudiante.curso)}`, m, metaY + 13, 42, superficie, [15, 23, 42], 6.5, 7);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...apagado);
  doc.text("DATOS DEL INFORME", rightX, metaY);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(`Sede: ${textoSeguro(estudiante.sede)}`, rightX, metaY + 6, { maxWidth: rightW });
  doc.text(`Periodo: Todo el año · Año: ${textoSeguro(opciones.anio)}`, rightX, metaY + 10.5, { maxWidth: rightW });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...apagado);
  doc.text(`Emisión: ${textoSeguro(opciones.fecha)}`, rightX, metaY + 15, { maxWidth: rightW });
  y = metaY + 20;

  const cols = [
    { label: "ÁREAS / ASIGNATURAS", w: contentW * 0.5, align: "left" },
    { label: "FALL", w: contentW * 0.09, align: "center" },
    { label: "IHS", w: contentW * 0.09, align: "center" },
    { label: "NOTA ANUAL", w: contentW * 0.14, align: "center" },
    { label: "DESEMPEÑO", w: contentW * 0.18, align: "center" },
  ];
  const dibujarCabeceraTabla = () => {
    doc.setFillColor(...primary);
    doc.roundedRect(m, y, contentW, 6.4, 2.2, 2.2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);
    doc.setTextColor(...textoPrimario);
    let x = m;
    for (const col of cols) {
      const tx = col.align === "left" ? x + 2.5 : x + col.w / 2;
      doc.text(col.label, tx, y + 4.3, { align: col.align, maxWidth: col.w - 3 });
      x += col.w;
    }
    y += 6.4;
  };
  const dibujarCabeceraCompacta = () => {
    dibujarOndas(doc, pageW, pageH, primary, suave, { compacta: true });
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(textoSeguro(opciones.institucion).toUpperCase(), m + 2, 8, { maxWidth: contentW * 0.62 });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...textoPrimario);
    doc.text("INFORME ANUAL", pageW - m - 55, 8, { align: "right", maxWidth: 55 });
    y = m + 17;
  };
  const ensureSpace = (altura) => {
    if (y + altura > pageH - 78) {
      doc.addPage();
      registrarPagina();
      dibujarCabeceraCompacta();
      dibujarCabeceraTabla();
    }
  };

  dibujarCabeceraTabla();
  const rowH = 6.6;
  for (const [indice, area] of (estudiante.areas || []).entries()) {
    ensureSpace(rowH);
    if (indice % 2 === 1) {
      doc.setFillColor(...superficie);
      doc.rect(m, y, contentW, rowH, "F");
    }
    doc.setDrawColor(...linea);
    doc.setLineWidth(0.1);
    doc.line(m, y + rowH, m + contentW, y + rowH);
    const docente = textoSeguro(area.teacherName);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(15, 23, 42);
    if (docente) {
      doc.text(textoSeguro(area.areaName), m + 2.5, y + 2.8, { maxWidth: cols[0].w - 4 });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.2);
      doc.setTextColor(...apagado);
      doc.text(`Doc.: ${docente}`, m + 2.5, y + 5.5, { maxWidth: cols[0].w - 4 });
    } else {
      doc.text(textoSeguro(area.areaName), m + 2.5, y + 4.1, { maxWidth: cols[0].w - 4 });
    }
    const valores = [
      area.fall == null ? "-" : String(area.fall),
      area.weeklyHours == null ? "-" : String(area.weeklyHours),
      formatearPromedio(area.finalGrade),
      textoSeguro(area.desempeno?.shortLabel),
    ];
    for (let i = 1; i < cols.length; i++) {
      const cx = m + cols.slice(0, i).reduce((suma, col) => suma + col.w, 0);
      const col = cols[i];
      const centro = cx + col.w / 2;
      if (i === 4 && area.desempeno?.color) {
        const fondo = hexARgb(area.desempeno.color);
        dibujarBadge(doc, valores[i - 1], cx + 1.2, y + 1.2, col.w - 2.4, fondo, rgbTexto(fondo), rowH - 2.4, 6.3);
        continue;
      }
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", i === 3 ? "bold" : "normal");
      doc.setFontSize(7.6);
      doc.text(valores[i - 1], centro, y + 4.1, { align: "center", maxWidth: col.w - 2 });
    }
    y += rowH;
  }

  ensureSpace(54);
  const metricaY = y + 2.5;
  doc.setFillColor(...superficie);
  doc.roundedRect(m, metricaY, contentW, 16, 2.5, 2.5, "F");
  const metricas = [
    { etiqueta: "PROMEDIO GENERAL", valor: formatearPromedio(estudiante.promedio) },
    { etiqueta: "PUESTO CURSO", valor: estudiante.puestoCurso ? `${estudiante.puestoCurso}°` : "-" },
    { etiqueta: "PUESTO GRADO", valor: estudiante.puestoGrado ? `${estudiante.puestoGrado}°` : "-" },
    { etiqueta: "PUESTO INSTITUCIÓN", valor: estudiante.puestoInstitucion ? `${estudiante.puestoInstitucion}°` : "-" },
    { etiqueta: "LLEGADAS TARDE", valor: estudiante.inasistencias?.llegadasTarde == null ? "-" : String(estudiante.inasistencias.llegadasTarde) },
  ];
  const metricaW = contentW / metricas.length;
  metricas.forEach((metrica, i) => {
    const cx = m + metricaW * (i + 0.5);
    if (i > 0) {
      doc.setDrawColor(...linea);
      doc.setLineWidth(0.15);
      doc.line(m + metricaW * i, metricaY + 3, m + metricaW * i, metricaY + 13);
    }
    doc.setTextColor(...apagado);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.4);
    doc.text(metrica.etiqueta, cx, metricaY + 5, { align: "center", maxWidth: metricaW - 4 });
    doc.setTextColor(...primary);
    doc.setFontSize(12);
    doc.text(metrica.valor, cx, metricaY + 12, { align: "center", maxWidth: metricaW - 4 });
  });
  y = metricaY + 16;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...apagado);
  doc.text("OBSERVACIONES", m, y + 3);
  y += 4.5;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.2);
  doc.roundedRect(m, y, contentW, 12, 2.5, 2.5, "S");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  const observacion = !estudiante.aviso || estudiante.aviso === "—"
    ? "Sin observaciones para el año lectivo."
    : estudiante.aviso;
  doc.text(textoSeguro(observacion), m + 3, y + 7, { maxWidth: contentW - 6 });
  y += 14;

  doc.setFillColor(...superficie);
  doc.roundedRect(m, y, contentW, 6.5, 3.2, 3.2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(5.8);
  doc.setTextColor(...apagado);
  doc.text("ESCALA MEN", m + 3, y + 4.2);
  const escalaX = m + 24;
  const escalaGap = 1.4;
  const escalaAncho = (m + contentW - 3 - escalaX - escalaGap * 3) / 4;
  escala.slice(0, 4).forEach((nivel, indice) => {
    const fondo = hexARgb(nivel.color);
    const rango = `${Number(nivel.min).toFixed(1)}-${Number(nivel.max).toFixed(1)}`;
    dibujarBadge(
      doc,
      `${textoSeguro(nivel.shortLabel)} ${rango}`,
      escalaX + indice * (escalaAncho + escalaGap),
      y + 1.4,
      escalaAncho,
      fondo,
      rgbTexto(fondo),
      3.8,
      5,
    );
  });

  const lineaFirmaY = pageH - 32;
  const anchoFirma = contentW * 0.36;
  const firmaIzqX = m + anchoFirma / 2;
  const firmaDerX = pageW - m - anchoFirma / 2;
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.2);
  doc.line(m, lineaFirmaY, m + anchoFirma, lineaFirmaY);
  doc.line(pageW - m - anchoFirma, lineaFirmaY, pageW - m, lineaFirmaY);
  dibujarFirma(doc, opciones.branding?.signatures?.rector, firmaIzqX, lineaFirmaY, opciones, true);
  dibujarFirma(doc, opciones.branding?.signatures?.director, firmaDerX, lineaFirmaY, opciones, true);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(15, 23, 42);
  doc.text("Firma Rectoría", firmaIzqX, lineaFirmaY + 4.6, { align: "center" });
  doc.text("Director de Grado", firmaDerX, lineaFirmaY + 4.6, { align: "center" });
  dibujarOndas(doc, pageW, pageH, primary, suave, { inferior: true });
}

const MESES_ES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function formatearFechaCertificado(fechaIso, anioFallback) {
  const match = String(fechaIso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return { dia: new Date().getDate(), mes: MESES_ES[new Date().getMonth()], anio: anioFallback || new Date().getFullYear() };
  }
  const mesIdx = Math.max(0, Math.min(11, parseInt(match[2], 10) - 1));
  return { dia: parseInt(match[3], 10), mes: MESES_ES[mesIdx], anio: match[1] };
}

function resolverSiguienteGrado(estudiante, gradeLevels) {
  if (!Array.isArray(gradeLevels) || !gradeLevels.length) return "";
  const idx = gradeLevels.findIndex(
    (g) =>
      (estudiante.gradeLevelOrder !== null &&
        estudiante.gradeLevelOrder !== undefined &&
        g.order === estudiante.gradeLevelOrder) ||
      (estudiante.gradeLevelName &&
        String(g.name || "").toLowerCase() === String(estudiante.gradeLevelName).toLowerCase()),
  );
  if (idx >= 0 && idx + 1 < gradeLevels.length) {
    return String(gradeLevels[idx + 1].name || "");
  }
  return "";
}

/**
 * Certificado oficial ("C E R T I F I C A :" / "REGISTRO FINAL DE VALORACIÓN")
 * emitido por cada estudiante junto con su informe anual.
 */
function dibujarCertificadoAnual(doc, estudiante, opciones, registrarPagina) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const m = 14;
  const contentW = pageW - m * 2;
  const b = opciones.branding || {};
  const instName = textoSeguro(opciones.institucion || b.institutionName).toUpperCase();
  const municipality = String(b.municipality || "").trim();
  const sede = textoSeguro(estudiante.sede || opciones.sede || "Principal");

  const dibujarCabeceraCertificado = () => {
    if (b.logo) {
      try {
        const formato = b.logo.startsWith("data:image/png") ? "PNG" : "JPEG";
        doc.addImage(b.logo, formato, m, 11, 21, 21);
      } catch {
        // Logo opcional.
      }
    }
    const cx = pageW / 2;
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text("REPÚBLICA DE COLOMBIA", cx, 14, { align: "center" });
    doc.setFontSize(9);
    doc.text("MINISTERIO DE EDUCACIÓN NACIONAL", cx, 18.5, { align: "center" });
    doc.setFontSize(11);
    doc.text(instName, cx, 24, { align: "center", maxWidth: contentW - 46 });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    if (municipality) {
      doc.text(municipality.toUpperCase(), cx, 29, { align: "center" });
    }
    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.35);
    doc.line(m, 34, pageW - m, 34);
  };

  dibujarCabeceraCertificado();
  let y = 38.5;
  const cx = pageW / 2;

  const partesLegales = [
    `SEDE: ${sede}`,
    `Código DANE ${textoSeguro(b.daneCode)}`,
    `NIT. ${textoSeguro(b.nit)}`,
    `Código ICFES ${textoSeguro(b.icfesCode)}`,
  ];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text(partesLegales.join("  -  "), cx, y, { align: "center", maxWidth: contentW });
  y += 5.5;

  const rectorTitulo = String(b.rectorTitle || "EL RECTOR").trim();
  const resolucion = String(b.resolutionText || "—").trim();
  const lineaResolucion = `${rectorTitulo.toUpperCase()} DE LA ${instName}${municipality ? ` de ${municipality}` : ""}, con Resolución de Aprobación ${resolucion}`;
  const lineasRes = doc.splitTextToSize(lineaResolucion, contentW - 8);
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(lineasRes, cx, y, { align: "center" });
  y += lineasRes.length * 3.8 + 5;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("C E R T I F I C A :", cx, y, { align: "center" });
  y += 8;

  const areas = estudiante.areas || [];
  const failedCount = areas.filter((a) => {
    if (a.desempeno?.key) return a.desempeno.key === "bajo";
    return a.finalGrade !== null && a.finalGrade !== undefined && Number(a.finalGrade) < 3;
  }).length;
  const nextGrade = resolverSiguienteGrado(estudiante, opciones.gradeLevels);
  let resultadoTexto = "PROMOVIDO";
  if (failedCount === 0) {
    resultadoTexto = nextGrade ? `PROMOVIDO AL GRADO ${nextGrade.toUpperCase()}` : "PROMOVIDO";
  } else if (failedCount >= 3) {
    resultadoTexto = "REPROBADO";
  } else {
    resultadoTexto = `PENDIENTE (${failedCount} área(s) con desempeño bajo)`;
  }

  const docTipo = String(estudiante.documentType || "TI").trim();
  const docNum = textoSeguro(estudiante.document);
  const gradoTxt = textoSeguro(estudiante.gradeLevelName || estudiante.curso);
  const jornadaTxt = textoSeguro(b.jornada || "ÚNICA");
  const cuerpo = `Que, ${textoSeguro(estudiante.nombre).toUpperCase()}, identificado(a) con ${docTipo}. ${docNum}, cursó en esta institución el grado ${gradoTxt}, durante el año lectivo ${textoSeguro(opciones.anio)} en la jornada ${jornadaTxt} de conformidad con el Plan de Estudios del PROYECTO EDUCATIVO INSTITUCIONAL, Perdió (${failedCount}) áreas, ${resultadoTexto}.`;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  const lineasCuerpo = doc.splitTextToSize(cuerpo, contentW);
  doc.text(lineasCuerpo, cx, y, { align: "center" });
  y += lineasCuerpo.length * 4.2 + 5;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("REGISTRO FINAL DE VALORACIÓN", cx, y, { align: "center" });
  y += 4;

  const cols = [
    { label: "ÁREAS / ASIGNATURAS", w: contentW * 0.44, align: "left" },
    { label: "Fallas", w: contentW * 0.08, align: "center" },
    { label: "IHS", w: contentW * 0.08, align: "center" },
    { label: "Nota", w: contentW * 0.1, align: "center" },
    { label: "%", w: contentW * 0.08, align: "center" },
    { label: "DEF", w: contentW * 0.1, align: "center" },
    { label: "Desempeño", w: contentW * 0.12, align: "center" },
  ];

  const dibujarCabeceraTabla = () => {
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.2);
    let x = m;
    for (const col of cols) {
      doc.rect(x, y, col.w, 6.5, "FD");
      x += col.w;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    x = m;
    for (const col of cols) {
      const tx = col.align === "left" ? x + 2 : x + col.w / 2;
      doc.text(col.label, tx, y + 4.4, { align: col.align, maxWidth: col.w - 2 });
      x += col.w;
    }
    y += 6.5;
  };

  dibujarCabeceraTabla();
  const rowH = 6;
  const maxTablaY = pageH - 56;

  for (const area of areas) {
    if (y + rowH > maxTablaY) {
      doc.addPage([215.9, 279.4], "portrait");
      registrarPagina();
      dibujarCabeceraCertificado();
      y = 40;
      dibujarCabeceraTabla();
    }
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.18);
    let x = m;
    for (const col of cols) {
      doc.rect(x, y, col.w, rowH, "D");
      x += col.w;
    }
    const notaFmt = formatearPromedio(area.finalGrade);
    const desLabel = textoSeguro(area.desempeno?.label || area.desempeno?.shortLabel || "—");
    const valores = [
      textoSeguro(area.areaName),
      String(area.fallas ?? 0),
      area.weeklyHours !== null && area.weeklyHours !== undefined ? String(area.weeklyHours) : "—",
      notaFmt,
      "100%",
      notaFmt,
      desLabel,
    ];
    x = m;
    cols.forEach((col, i) => {
      doc.setFont("helvetica", i === 0 || i === 5 ? "bold" : "normal");
      doc.setFontSize(7.3);
      doc.setTextColor(15, 23, 42);
      const tx = col.align === "left" ? x + 2 : x + col.w / 2;
      doc.text(valores[i], tx, y + 4, { align: col.align, maxWidth: col.w - 2.5 });
      x += col.w;
    });
    y += rowH;
  }

  y += 6;
  const { dia, mes, anio } = formatearFechaCertificado(opciones.fecha, opciones.anio);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Expedido en ${municipality || "—"}, a los ${dia} días del mes de ${mes} de ${anio}.`,
    m,
    y,
    { maxWidth: contentW },
  );

  const lineaFirmaY = Math.max(y + 20, pageH - 42);
  const anchoFirma = contentW * 0.38;
  const firmaIzqX = m + anchoFirma / 2;
  const firmaDerX = pageW - m - anchoFirma / 2;
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.25);
  doc.line(m, lineaFirmaY, m + anchoFirma, lineaFirmaY);
  doc.line(pageW - m - anchoFirma, lineaFirmaY, pageW - m, lineaFirmaY);
  if (b.signatures?.rector?.image) {
    dibujarFirma(doc, b.signatures.rector, firmaIzqX, lineaFirmaY, opciones, true);
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text(textoSeguro(b.rectorName || b.signatures?.rector?.text || "Rectoría"), firmaIzqX, lineaFirmaY + 4, { align: "center", maxWidth: anchoFirma });
  doc.text(textoSeguro(b.secretaryName || "Secretaría Académica"), firmaDerX, lineaFirmaY + 4, { align: "center", maxWidth: anchoFirma });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  if (b.rectorDocument) {
    doc.text(`C.C. ${b.rectorDocument}`, firmaIzqX, lineaFirmaY + 7.6, { align: "center", maxWidth: anchoFirma });
  }
  if (b.secretaryDocument) {
    doc.text(`C.C. ${b.secretaryDocument}`, firmaDerX, lineaFirmaY + 7.6, { align: "center", maxWidth: anchoFirma });
  }
  doc.text(textoSeguro(b.rectorTitle || "Rector(a)"), firmaIzqX, lineaFirmaY + (b.rectorDocument ? 11.2 : 7.8), { align: "center", maxWidth: anchoFirma });
  doc.text(textoSeguro(b.secretaryTitle || "Secretario(a) Académico(a)"), firmaDerX, lineaFirmaY + (b.secretaryDocument ? 11.2 : 7.8), { align: "center", maxWidth: anchoFirma });

  const contacto = [b.address, b.phone, municipality].filter(Boolean).join(" · ");
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  if (contacto) {
    doc.text(contacto, cx, pageH - 14, { align: "center", maxWidth: contentW });
  }
  doc.text(
    "NOTA: No necesita autenticación en notaría, Decreto 1024 del 15 de abril de 1982. Ni sellos, Decreto 2150 del 5 de diciembre de 1995.",
    cx,
    pageH - 10,
    { align: "center", maxWidth: contentW },
  );
}

/**
 * Construye el PDF del reporte anual (plan 03): listado consolidado y,
 * a continuación, un boletín anual por estudiante con el estilo del plan 02.
 */
function finalizarDocumentoAnual(doc, tiposPagina, branding) {
  if (branding) {
    try {
      dibujarMarcaDeAgua(doc, branding);
    } catch {
      // La marca de agua es opcional; su fallo no invalida el reporte.
    }
  }

  const totalPaginas = doc.getNumberOfPages();
  for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
    doc.setPage(pagina);
    const anchoPagina = doc.internal.pageSize.getWidth();
    const altoPagina = doc.internal.pageSize.getHeight();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...(tiposPagina[pagina - 1] === "boletin" ? [255, 255, 255] : [120, 120, 130]));
    doc.text(`Página ${pagina} de ${totalPaginas}`, anchoPagina - MARGEN, altoPagina - 4, { align: "right" });
  }

  return doc;
}

export function construirPdfReporteAnual(opciones) {
  const doc = new jsPDF({ unit: "mm", format: "letter", orientation: "landscape" });
  const ancho = doc.internal.pageSize.getWidth() - MARGEN * 2;
  const alturaPagina = doc.internal.pageSize.getHeight();
  const color = hexARgb(opciones.branding?.primaryColor);
  const tiposPagina = ["resumen"];

  let y = dibujarCabeceraResumen(doc, opciones, ancho, color);
  const alturaFila = 8;
  const alturaEncabezado = 10;

  const dibujarEncabezadoTabla = () => {
    // En PDF, setTextColor y setFillColor comparten el operador de color no trazo:
    // dibujar primero todos los fondos evita que el texto blanco pinte las cajas siguientes.
    doc.setFillColor(...color);
    let x = MARGEN;
    COLUMNAS.forEach((columna) => {
      doc.rect(x, y, columna.ancho, alturaEncabezado, "F");
      x += columna.ancho;
    });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(255, 255, 255);
    x = MARGEN;
    COLUMNAS.forEach((columna) => {
      doc.text(columna.etiqueta, x + 1.5, y + 6);
      x += columna.ancho;
    });
    y += alturaEncabezado;
  };

  dibujarEncabezadoTabla();

  (opciones.estudiantes || []).forEach((estudiante, indice) => {
    if (y + alturaFila > ALTO_LIMITE) {
      dibujarPieResumen(doc, opciones, ancho, alturaPagina, color);
      doc.addPage();
      tiposPagina.push("resumen");
      y = MARGEN;
      dibujarEncabezadoTabla();
    }

    if (indice % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(MARGEN, y, ancho, alturaFila, "F");
    }

    dibujarFilaResumen(
      doc,
      {
        nombre: estudiante.nombre,
        curso: estudiante.curso,
        promedio: formatearPromedio(estudiante.promedio),
        puestoCurso: estudiante.puestoCurso ? `${estudiante.puestoCurso}°` : "—",
        puestoGrado: estudiante.puestoGrado ? `${estudiante.puestoGrado}°` : "—",
        puestoInstitucion: estudiante.puestoInstitucion ? `${estudiante.puestoInstitucion}°` : "—",
        inasistencias: estudiante.inasistencias?.total ?? "—",
        aviso: [estudiante.aviso, estudiante.desertor ? "Desertor" : null].filter(Boolean).join(" · ") || "—",
      },
      y,
      alturaFila,
      color,
    );

    y += alturaFila;
  });

  dibujarPieResumen(doc, opciones, ancho, alturaPagina, color);

  (opciones.estudiantes || []).forEach((estudiante) => {
    doc.addPage([215.9, 279.4], "portrait");
    tiposPagina.push("certificado");
    dibujarCertificadoAnual(doc, estudiante, opciones, () => tiposPagina.push("certificado"));
    doc.addPage([215.9, 279.4], "portrait");
    tiposPagina.push("boletin");
    dibujarBoletinAnual(doc, estudiante, opciones, () => tiposPagina.push("boletin"));
  });

  return finalizarDocumentoAnual(doc, tiposPagina, opciones.branding);
}

export function construirPdfEstudianteAnual(opciones) {
  const doc = new jsPDF({ unit: "mm", format: "letter", orientation: "portrait" });
  const tiposPagina = ["certificado"];
  dibujarCertificadoAnual(doc, opciones.estudiante, opciones, () => tiposPagina.push("certificado"));
  doc.addPage([215.9, 279.4], "portrait");
  tiposPagina.push("boletin");
  dibujarBoletinAnual(doc, opciones.estudiante, opciones, () => tiposPagina.push("boletin"));
  return finalizarDocumentoAnual(doc, tiposPagina, opciones.branding);
}

export function descargarPdfReporteAnual(opciones) {
  construirPdfReporteAnual(opciones).save(
    opciones.nombreArchivo || `reporte-anual-${opciones.anio || "year"}.pdf`,
  );
}

export function descargarPdfEstudianteAnual(opciones) {
  construirPdfEstudianteAnual(opciones).save(
    opciones.nombreArchivo || `informe-anual-${opciones.anio || "year"}.pdf`,
  );
}
