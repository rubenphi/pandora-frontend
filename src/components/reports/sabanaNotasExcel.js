import * as XLSX from "xlsx-js-style";
import { formatPersonName } from "../../utils/nameFormat";

const hexToXlsxRgb = (hex) => {
  const clean = String(hex || "")
    .trim()
    .replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(clean)) return clean.toUpperCase();
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return clean
      .split("")
      .map((c) => c + c)
      .join("")
      .toUpperCase();
  }
  return null;
};

const getContrastFontRgb = (hexRgb) => {
  if (!hexRgb) return "1E293B";
  const r = parseInt(hexRgb.slice(0, 2), 16);
  const g = parseInt(hexRgb.slice(2, 4), 16);
  const b = parseInt(hexRgb.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.55 ? "FFFFFF" : "0F172A";
};

const headerStyle = {
  font: { bold: true, color: { rgb: "FFFFFF" }, sz: 10 },
  fill: { fgColor: { rgb: "4C1D95" } },
  alignment: { horizontal: "center", vertical: "center", wrapText: true },
  border: {
    top: { style: "thin", color: { rgb: "CBD5E1" } },
    bottom: { style: "thin", color: { rgb: "CBD5E1" } },
    left: { style: "thin", color: { rgb: "CBD5E1" } },
    right: { style: "thin", color: { rgb: "CBD5E1" } },
  },
};

const baseCellBorder = {
  top: { style: "thin", color: { rgb: "E2E8F0" } },
  bottom: { style: "thin", color: { rgb: "E2E8F0" } },
  left: { style: "thin", color: { rgb: "E2E8F0" } },
  right: { style: "thin", color: { rgb: "E2E8F0" } },
};

/**
 * Construye y descarga el archivo Excel de la sábana de notas respetando los filtros visibles
 * y coloreando cada celda según la escala institucional de desempeño.
 */
export function descargarSabanaNotasExcel({
  sabana,
  students,
  columns,
  viewMode = "areas", // "areas" | "fallas"
  showHistory = false,
  fileName = "sabana-notas.xlsx",
}) {
  const wb = XLSX.utils.book_new();
  const periods = sabana?.periods || [];

  // Encabezados dinámicos
  const headers = ["#", "Estudiante", "Curso", "Ret", "Des"];
  const colMeta = [];

  for (const col of columns) {
    if (showHistory && periods.length > 0 && viewMode === "areas") {
      for (const p of periods) {
        headers.push(`${col.areaName}\n(${p.name})`);
        colMeta.push({ type: "history", areaId: col.areaId, periodId: p.id });
      }
      headers.push(`${col.areaName}\n(${sabana?.mode === "annual" ? "F" : sabana?.period?.name || "Act"})`);
      colMeta.push({ type: "area", areaId: col.areaId });
    } else {
      headers.push(col.areaName);
      colMeta.push({ type: "area", areaId: col.areaId });
    }
  }

  if (viewMode === "fallas") {
    headers.push("Total Fallas", "Tardanzas");
  } else {
    headers.push("Áreas Perdidas", "Notas Faltantes", "Promedio");
  }

  const wsData = [
    headers.map((h) => ({ v: h, t: "s", s: headerStyle })),
  ];

  students.forEach((student, idx) => {
    const rowBg = student.retirado
      ? "FEF2F2"
      : student.desertor
      ? "FFFBEB"
      : null;

    const makeTextCell = (val, align = "left", bold = false) => ({
      v: val ?? "—",
      t: typeof val === "number" ? "n" : "s",
      s: {
        font: { bold, color: { rgb: "0F172A" }, sz: 10 },
        fill: rowBg ? { fgColor: { rgb: rowBg } } : undefined,
        alignment: { horizontal: align, vertical: "center" },
        border: baseCellBorder,
      },
    });

    const row = [
      makeTextCell(idx + 1, "center"),
      makeTextCell(formatPersonName(student) || student.nombre || "—", "left", true),
      makeTextCell(student.curso || "—", "center"),
      makeTextCell(student.retirado ? "X" : "", "center", student.retirado),
      makeTextCell(student.desertor ? "X" : "", "center", student.desertor),
    ];

    for (const meta of colMeta) {
      const areaCell = student.areas?.[meta.areaId];
      if (!areaCell) {
        row.push(makeTextCell("—", "center"));
        continue;
      }

      if (viewMode === "fallas") {
        const fallas = areaCell.fallas;
        row.push(makeTextCell(fallas === null || fallas === undefined ? "—" : fallas, "center"));
        continue;
      }

      const target =
        meta.type === "history"
          ? areaCell.history?.[String(meta.periodId)]
          : areaCell;

      if (!target || target.grade === null || target.grade === undefined) {
        const label = target && !target.sheetGenerated ? "S/P" : "—";
        row.push({
          v: label,
          t: "s",
          s: {
            font: { italic: true, color: { rgb: "64748B" }, sz: 9 },
            fill: { fgColor: { rgb: target && !target.sheetGenerated ? "F1F5F9" : "FFF7ED" } },
            alignment: { horizontal: "center", vertical: "center" },
            border: baseCellBorder,
          },
        });
        continue;
      }

      const rgb = hexToXlsxRgb(target.desempeno?.color);
      row.push({
        v: Number(target.grade.toFixed(2)),
        t: "n",
        z: "0.00",
        s: {
          font: {
            bold: true,
            color: { rgb: getContrastFontRgb(rgb) },
            sz: 10,
          },
          fill: rgb ? { fgColor: { rgb } } : undefined,
          alignment: { horizontal: "center", vertical: "center" },
          border: baseCellBorder,
        },
      });
    }

    if (viewMode === "fallas") {
      row.push(
        makeTextCell(student.inasistencias?.fallas ?? "—", "center", true),
        makeTextCell(student.inasistencias?.llegadasTarde ?? "—", "center"),
      );
    } else {
      const prom = student.promedio ?? student.promedioParcial;
      const promRgb = hexToXlsxRgb(student.promedioDesempeno?.color);
      row.push(
        makeTextCell(student.excluido ? "—" : student.areasPerdidas ?? 0, "center", student.areasPerdidas > 0),
        makeTextCell(student.excluido ? "—" : student.notasFaltantes ?? 0, "center"),
        {
          v: prom === null || prom === undefined ? "—" : Number(prom.toFixed(2)),
          t: prom === null || prom === undefined ? "s" : "n",
          z: prom === null || prom === undefined ? undefined : "0.00",
          s: {
            font: {
              bold: true,
              color: { rgb: prom !== null && promRgb ? getContrastFontRgb(promRgb) : "0F172A" },
              sz: 10,
            },
            fill: prom !== null && promRgb ? { fgColor: { rgb: promRgb } } : undefined,
            alignment: { horizontal: "center", vertical: "center" },
            border: baseCellBorder,
          },
        },
      );
    }

    wsData.push(row);
  });

  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws["!cols"] = headers.map((h, i) => {
    if (i === 0) return { wch: 5 };
    if (i === 1) return { wch: 30 };
    if (i === 2) return { wch: 12 };
    if (i === 3 || i === 4) return { wch: 5 };
    return { wch: Math.min(18, Math.max(9, h.split("\n")[0].length + 2)) };
  });
  ws["!rows"] = [{ hpt: 32 }];

  XLSX.utils.book_append_sheet(wb, ws, "Sábana de notas");

  // Hoja de convenciones y resumen
  const summaryRows = [
    ["Institución", sabana?.instituteName || ""],
    ["Año lectivo", sabana?.year || ""],
    ["Periodo / Modo", sabana?.mode === "annual" ? "Final (F)" : sabana?.period?.name || ""],
    ["Total estudiantes", sabana?.summary?.totalStudents ?? students.length],
    ["Activos", sabana?.summary?.activeStudents ?? 0],
    ["Retirados (Ret)", sabana?.summary?.retiredCount ?? 0],
    ["Desertores (Des)", sabana?.summary?.dropoutCount ?? 0],
    ["Áreas perdidas (activos)", sabana?.summary?.totalAreasPerdidas ?? 0],
    ["Notas faltantes (activos)", sabana?.summary?.totalNotasFaltantes ?? 0],
    ["Promedio general", sabana?.summary?.promedioGeneral ?? "—"],
    [],
    ["Convenciones"],
    ["Ret", "Estudiante Retirado (excluido de promedios y conteos)"],
    ["Des", "Estudiante Desertor (excluido de promedios y conteos)"],
    ["S/P", "Sin planilla generada para esa área/periodo"],
    ["—", "Planilla generada pero estudiante sin nota registrada"],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary["!cols"] = [{ wch: 26 }, { wch: 48 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, "Resumen");

  XLSX.writeFile(wb, fileName);
}
