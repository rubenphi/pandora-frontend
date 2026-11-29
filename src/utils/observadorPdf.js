import { jsPDF } from "jspdf";

const MARGEN = 18;
const ANCHO_CONTENIDO = 178;
const ALTO_LIMITE = 258;

const CAMPOS = [
  ["Fecha", "fecha"],
  ["Tipo", "tipo"],
  ["Observación", "texto"],
  ["Acciones Pedagógicas", "accionesPedagogicas"],
  ["Seguimiento", "seguimiento"],
  ["Descargos del Estudiante", "descargos"],
  ["Compromisos del Estudiante", "compromisos"],
  ["Resultado Obtenido", "resultadoObtenido"],
  ["Registrada por", "autor"],
  ["Estado del caso", "estado"],
];

const valorOGuion = (valor) => {
  const texto = String(valor ?? "").trim();
  return texto || "—";
};

export function construirPdfObservador({
  titulo = "Observador del alumno",
  subtitulo = "",
  filas = [],
}) {
  const doc = new jsPDF({ unit: "mm", format: "letter", orientation: "portrait" });

  filas.forEach((fila, indice) => {
    if (indice > 0) {
      doc.addPage();
    }

    let y = MARGEN;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(titulo, MARGEN, y);
    y += 7;

    if (subtitulo) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(doc.splitTextToSize(subtitulo, ANCHO_CONTENIDO), MARGEN, y);
      y += 6;
    }

    doc.setDrawColor(106, 90, 224);
    doc.setLineWidth(0.5);
    doc.line(MARGEN, y, MARGEN + ANCHO_CONTENIDO, y);
    y += 6;

    CAMPOS.forEach(([etiqueta, clave]) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(`${etiqueta}:`, MARGEN, y);

      doc.setFont("helvetica", "normal");
      const lineas = doc.splitTextToSize(
        valorOGuion(fila[clave]),
        ANCHO_CONTENIDO - 2,
      );
      doc.text(lineas, MARGEN, y + 4.5);
      y += 5 + lineas.length * 4.2 + 2;

      if (y > ALTO_LIMITE) {
        doc.addPage();
        y = MARGEN;
      }
    });
  });

  return doc;
}

export function descargarPdfObservador(opciones) {
  construirPdfObservador(opciones).save(
    opciones.nombreArchivo || "observador-del-alumno.pdf",
  );
}
