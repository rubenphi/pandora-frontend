import * as XLSX from "xlsx-js-style";
import { formatPersonName } from "../../utils/nameFormat";

const cabeceras = (esPeriodo) => [
  ["numero", "N°"],
  ["nombre", "ESTUDIANTE"],
  ["codigo", "CÓDIGO"],
  ["curso", "CURSO"],
  ["sede", "SEDE"],
  ["promedio", esPeriodo ? "PROMEDIO PERIODO" : "PROMEDIO ANUAL"],
  ["puestoCurso", "PUESTO CURSO"],
  ["puestoGrado", "PUESTO GRADO"],
  ["puestoInstitucion", "PUESTO INSTITUCIÓN"],
  ["fallas", "FALLAS"],
  ["llegadasTarde", "LLEGADAS TARDE"],
  ["estado", "ESTADO MATRÍCULA"],
  ["aviso", "AVISO"],
];

const formatear = (valor) => (valor === null || valor === undefined ? "—" : valor);

export function construirLibroReporteAnual(datos) {
  const libro = XLSX.utils.book_new();
  const esPeriodo = !!datos.period && !datos.periods;
  const CABECERAS = cabeceras(esPeriodo);

  const registros = (datos.students || []).map((estudiante, indice) => {
    const fila = {
      numero: indice + 1,
      nombre: formatPersonName(estudiante),
      codigo: estudiante.codigo,
      curso: estudiante.curso,
      sede: estudiante.sede,
      promedio: estudiante.promedio,
      puestoCurso: estudiante.puestoCurso,
      puestoGrado: estudiante.puestoGrado,
      puestoInstitucion: estudiante.puestoInstitucion,
      fallas: estudiante.inasistencias?.fallas,
      llegadasTarde: estudiante.inasistencias?.llegadasTarde,
      estado: estudiante.enrollmentStatus,
      aviso: estudiante.aviso,
    };
    return Object.fromEntries(
      Object.keys(fila).map((clave) => [clave, formatear(fila[clave])]),
    );
  });

  const hoja = XLSX.utils.json_to_sheet(registros, {
    header: CABECERAS.map(([clave]) => clave),
  });
  CABECERAS.forEach(([, etiqueta], indice) => {
    const celda = hoja[XLSX.utils.encode_cell({ r: 0, c: indice })];
    if (celda) {
      celda.v = etiqueta;
      celda.s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "6A5AE0" } },
        alignment: { horizontal: "center", vertical: "center" },
      };
    }
  });
  hoja["!cols"] = [
    { wch: 5 }, { wch: 30 }, { wch: 16 }, { wch: 14 }, { wch: 18 },
    { wch: 15 }, { wch: 14 }, { wch: 14 }, { wch: 18 }, { wch: 9 }, { wch: 16 },
    { wch: 18 }, { wch: 28 },
  ];
  XLSX.utils.book_append_sheet(libro, hoja, esPeriodo ? "Reporte Periodo" : "Reporte Anual");

  const areas = [];
  for (const estudiante of datos.students || []) {
    for (const area of estudiante.areas || []) {
      areas.push({
        estudiante: formatPersonName(estudiante),
        curso: estudiante.curso,
        area: area.areaName || `Área ${area.areaId}`,
        notaFinal: formatear(area.finalGrade),
      });
    }
  }
  const hojaAreas = XLSX.utils.json_to_sheet(areas, {
    header: ["estudiante", "curso", "area", "notaFinal"],
  });
  hojaAreas["!cols"] = [{ wch: 30 }, { wch: 14 }, { wch: 24 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(libro, hojaAreas, "Notas por área");

  if ((datos.missingGrades || []).length) {
    const hojaFaltantes = XLSX.utils.json_to_sheet(
      datos.missingGrades.map((m) => ({
        estudiante: formatPersonName(m) || m.studentName,
        curso: m.courseName,
        asignatura: m.areaName,
        periodo: m.periodName,
      })),
      { header: ["estudiante", "curso", "asignatura", "periodo"] },
    );
    XLSX.utils.book_append_sheet(libro, hojaFaltantes, "Notas faltantes");
  }

  return libro;
}

export function descargarReporteAnualExcel(datos, nombreArchivo) {
  XLSX.writeFile(
    construirLibroReporteAnual(datos),
    nombreArchivo || `Reporte_Anual_${datos.year || "year"}.xlsx`,
  );
}
