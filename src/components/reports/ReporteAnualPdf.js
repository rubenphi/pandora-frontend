import { jsPDF } from "jspdf";
import { dibujarMarcaDeAgua } from "../../utils/documentBranding";

const MARGEN = 14;
const ALTO_LIMITE = 190;

const COLUMNAS = [
  { clave: "numero", etiqueta: "N°", ancho: 10 },
  { clave: "nombre", etiqueta: "ESTUDIANTE", ancho: 52 },
  { clave: "curso", etiqueta: "CURSO", ancho: 22 },
  { clave: "promedio", etiqueta: "PROMEDIO", ancho: 21 },
  { clave: "puestoCurso", etiqueta: "PUESTO CURSO", ancho: 24 },
  { clave: "puestoInstitucion", etiqueta: "PUESTO INST.", ancho: 24 },
  { clave: "inasistencias", etiqueta: "INASISTENCIAS", ancho: 24 },
  { clave: "aviso", etiqueta: "AVISO", ancho: 30 },
];

const textoSeguro = (valor) => {
  const texto = String(valor ?? "").trim();
  return texto || "—";
};

const hexARgb = (hex) => {
  const normalizado = String(hex || "").replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalizado)) return [79, 70, 229];
  return [0, 2, 4].map((i) => parseInt(normalizado.slice(i, i + 2), 16));
};

const formatearPromedio = (valor) =>
  valor === null || valor === undefined ? "—" : Number(valor).toFixed(2);

const areasResumen = (areas = []) =>
  areas
    .map((area) => `${area.areaName || `Área ${area.areaId}`}: ${formatearPromedio(area.finalGrade)}`)
    .join(" · ");

function dibujarCabecera(doc, opciones, ancho, color) {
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
  doc.text(
    textoSeguro(opciones.branding?.municipality || opciones.sede),
    xTexto,
    y,
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...color);
  doc.text("INFORME ANUAL ACADÉMICO", MARGEN, y + 10);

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

function dibujarFila(doc, valores, y, alturaFila, color) {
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

function dibujarPie(doc, opciones, ancho, alturaPagina, color) {
  const y = alturaPagina - 20;
  doc.setDrawColor(...color);
  doc.setLineWidth(0.4);
  doc.line(MARGEN, y, MARGEN + ancho, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 90);
  const contacto = [
    opciones.branding?.website,
    opciones.branding?.accessKey ? `Clave: ${opciones.branding.accessKey}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  if (contacto) doc.text(contacto, MARGEN, y + 5);

  doc.setDrawColor(150, 150, 160);
  doc.line(MARGEN, alturaPagina - 12, MARGEN + 70, alturaPagina - 12);
  doc.line(MARGEN + ancho - 70, alturaPagina - 12, MARGEN + ancho, alturaPagina - 12);
  const dibujarFirma = (firma, x, textoPorDefecto) => {
    if (firma?.image) {
      try {
        doc.addImage(firma.image, "PNG", x, alturaPagina - 17, 26, 9);
        return;
      } catch {
        // Si la imagen no es válida, cae a la firma textual.
      }
    }
    doc.text(textoSeguro(firma?.text || textoPorDefecto), x, alturaPagina - 8);
  };
  dibujarFirma(opciones.branding?.signatures?.rector, MARGEN, "Firma Rectoría");
  dibujarFirma(
    opciones.branding?.signatures?.director,
    MARGEN + ancho - 70,
    "Director de Grado",
  );
}

/**
 * Construye el PDF del reporte anual académico (plan 03).
 * `estudiantes` viene del consolidado del backend; este generador solo renderiza.
 */
export function construirPdfReporteAnual(opciones) {
  const doc = new jsPDF({ unit: "mm", format: "letter", orientation: "landscape" });
  const ancho = doc.internal.pageSize.getWidth() - MARGEN * 2;
  const alturaPagina = doc.internal.pageSize.getHeight();
  const color = hexARgb(opciones.branding?.primaryColor);

  let y = dibujarCabecera(doc, opciones, ancho, color);
  const alturaFila = 8;
  const alturaEncabezado = 10;

  const dibujarEncabezadoTabla = () => {
    doc.setFillColor(...color);
    let x = MARGEN;
    COLUMNAS.forEach((columna) => {
      doc.rect(x, y, columna.ancho, alturaEncabezado, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(255, 255, 255);
      doc.text(columna.etiqueta, x + 1.5, y + 6);
      x += columna.ancho;
    });
    y += alturaEncabezado;
  };

  dibujarEncabezadoTabla();

  (opciones.estudiantes || []).forEach((estudiante, indice) => {
    if (y + alturaFila > ALTO_LIMITE) {
      dibujarPie(doc, opciones, ancho, alturaPagina, color);
      doc.addPage();
      y = MARGEN;
      dibujarEncabezadoTabla();
    }

    if (indice % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(MARGEN, y, ancho, alturaFila, "F");
    }

    dibujarFila(
      doc,
      {
        numero: indice + 1,
        nombre: estudiante.nombre,
        curso: estudiante.curso,
        promedio: formatearPromedio(estudiante.promedio),
        puestoCurso: estudiante.puestoCurso ? `${estudiante.puestoCurso}°` : "—",
        puestoInstitucion: estudiante.puestoInstitucion ? `${estudiante.puestoInstitucion}°` : "—",
        inasistencias: estudiante.inasistencias ?? "—",
        aviso: [estudiante.aviso, estudiante.desertor ? "Desertor" : null].filter(Boolean).join(" · ") || "—",
      },
      y,
      alturaFila,
      color,
    );

    y += alturaFila;
  });

  y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...color);
  doc.text("DETALLE POR ÁREA", MARGEN, y);

  (opciones.estudiantes || []).forEach((estudiante) => {
    const detalle = `${textoSeguro(estudiante.nombre)} — ${areasResumen(estudiante.areas)}`;
    const lineas = doc.splitTextToSize(detalle, ancho);
    if (y + lineas.length * 4 > ALTO_LIMITE) {
      dibujarPie(doc, opciones, ancho, alturaPagina, color);
      doc.addPage();
      y = MARGEN;
    }
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(60, 60, 65);
    doc.text(lineas, MARGEN, y);
    y += lineas.length * 4;
  });

  if (opciones.branding) {
    try {
      dibujarMarcaDeAgua(doc, opciones.branding);
    } catch {
      // La marca de agua es opcional; su fallo no invalida el reporte.
    }
  }

  const paginas = doc.getNumberOfPages();
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    doc.setPage(pagina);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(120, 120, 130);
    doc.text(`Página ${pagina} de ${paginas}`, MARGEN + ancho, alturaPagina - 4, { align: "right" });
  }

  dibujarPie(doc, opciones, ancho, alturaPagina, color);

  return doc;
}

export function descargarPdfReporteAnual(opciones) {
  construirPdfReporteAnual(opciones).save(
    opciones.nombreArchivo || `reporte-anual-${opciones.anio || "year"}.pdf`,
  );
}
