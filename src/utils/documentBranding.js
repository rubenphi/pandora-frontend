// Helpers compartidos para la identidad institucional de los documentos.
// Todo se resuelve con datos locales: no se consultan fuentes ni servicios externos.

import { getAcademicConfigForYear } from "../globalService";

const HEX_COLOR = /^#([0-9a-f]{6})$/i;
const HEX_SHORT = /^#([0-9a-f]{3})$/i;

export const DOCUMENT_TYPES = [
  { key: "officialReports", label: "Boletines e informes de periodo" },
  { key: "annualReports", label: "Reportes anuales" },
  { key: "sheets", label: "Planillas" },
  { key: "lists", label: "Listados" },
  { key: "lessonPlans", label: "Planeadores de clase" },
  { key: "generatedReports", label: "Reportes generados (notas)" },
];

const DEFAULT_APPLY_TO = DOCUMENT_TYPES.reduce((acc, { key }) => {
  acc[key] = true;
  return acc;
}, {});

const texto = (valor) => String(valor ?? "").trim();
const nuloSiVacio = (valor) => texto(valor) || null;

export function normalizeHex(valor) {
  const limpio = texto(valor);
  const corto = limpio.match(HEX_SHORT);
  if (corto) {
    return `#${corto[1].split("").map((c) => c + c).join("")}`.toUpperCase();
  }
  const completo = limpio.match(HEX_COLOR);
  return completo ? `#${completo[1].toUpperCase()}` : null;
}

export function isHexColor(valor) {
  return normalizeHex(valor) !== null;
}

function rgb(hex) {
  const normalizado = normalizeHex(hex);
  if (!normalizado) return null;
  return [1, 3, 5].map((inicio) =>
    parseInt(normalizado.slice(inicio, inicio + 2), 16),
  );
}

/** Mezcla dos colores hexadecimales; útil para derivar tonos claros del color institucional. */
export function mezclarColor(hexA, hexB, factor = 0.5) {
  const a = rgb(hexA);
  const b = rgb(hexB);
  if (!a || !b) return null;
  const proporcion = Math.max(0, Math.min(1, Number(factor) || 0));
  const canales = a.map((canal, indice) =>
    Math.round(canal * (1 - proporcion) + b[indice] * proporcion),
  );
  return `#${canales
    .map((canal) => canal.toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase();
}

function canalLineal(valor) {
  const canal = valor / 255;
  return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
}

export function luminancia(hex) {
  const canales = rgb(hex);
  if (!canales) return null;
  const [rojo, verde, azul] = canales.map(canalLineal);
  return 0.2126 * rojo + 0.7152 * verde + 0.0722 * azul;
}

export function contraste(hexA, hexB) {
  const a = luminancia(hexA);
  const b = luminancia(hexB);
  if (a === null || b === null) return null;
  const clara = Math.max(a, b);
  const oscura = Math.min(a, b);
  return (clara + 0.05) / (oscura + 0.05);
}

/**
 * Color de texto legible sobre un fondo institucional.
 * El color institucional manda: se elige automáticamente entre blanco y oscuro
 * el que dé mayor contraste, sin rechazar el color elegido por el directivo.
 */
export function colorTextoContraste(fondo) {
  const luminanciaFondo = luminancia(fondo);
  if (luminanciaFondo === null) return null;
  const blanco = "#FFFFFF";
  const oscuro = "#000000";
  const contrasteBlanco = contraste(fondo, blanco) ?? 0;
  const contrasteOscuro = contraste(fondo, oscuro) ?? 0;
  return contrasteBlanco >= contrasteOscuro ? blanco : oscuro;
}

export const PERFORMANCE_LEVEL_KEYS = ["bajo", "basico", "alto", "superior"];

const DEFAULT_PERFORMANCE_LEVELS = {
  bajo: { min: 1.0, max: 2.9, label: "Desempeño Bajo", color: "#ef4444" },
  basico: { min: 3.0, max: 3.9, label: "Desempeño Básico", color: "#f59e0b" },
  alto: { min: 4.0, max: 4.5, label: "Desempeño Alto", color: "#10b981" },
  superior: { min: 4.6, max: 5.0, label: "Desempeño Superior", color: "#059669" },
};

function etiquetaCortaDesempeno(nivel, clave) {
  const etiqueta = texto(nivel?.label);
  const ultima = etiqueta.split(/\s+/).pop() || clave;
  return ultima.toUpperCase();
}

/** Paleta vigente de desempeño, exactamente la configurada en /admin/evaluacion. */
export function resolvePerformancePalette(academicConfig, year) {
  const configurados =
    getAcademicConfigForYear(academicConfig, year)?.performanceLevels || {};
  return PERFORMANCE_LEVEL_KEYS.map((clave) => {
    const nivel = {
      ...DEFAULT_PERFORMANCE_LEVELS[clave],
      ...(configurados[clave] || {}),
    };
    const color = normalizeHex(nivel.color) || DEFAULT_PERFORMANCE_LEVELS[clave].color;
    return {
      clave,
      ...nivel,
      color,
      shortLabel: etiquetaCortaDesempeno(nivel, clave),
      textColor: colorTextoContraste(color) || "#FFFFFF",
    };
  });
}

function formatoLimite(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero.toFixed(1) : "-";
}

export function formatPerformancePalette(palette) {
  return palette
    .map(
      (nivel) =>
        `${nivel.shortLabel}: ${formatoLimite(nivel.min)}-${formatoLimite(nivel.max)}`,
    )
    .join(" · ");
}

export function validarBranding(config = {}) {
  const errores = {};
  const primario = texto(config.primaryColor);
  const secundario = texto(config.secondaryColor);

  if (primario && !isHexColor(primario)) {
    errores.primaryColor = "Use un color hexadecimal válido (#RRGGBB).";
  }
  if (secundario && !isHexColor(secundario)) {
    errores.secondaryColor = "Use un color hexadecimal válido (#RRGGBB).";
  }

  const marca = config.watermark || {};
  if (marca.mode === "text" && !texto(marca.text)) {
    errores.watermarkText = "Escriba el texto de la marca de agua.";
  }
  if (marca.mode === "image" && !texto(marca.path) && !config.assets?.watermark) {
    errores.watermarkImage = "Cargue la imagen de la marca de agua.";
  }
  if (marca.opacity !== undefined && (marca.opacity < 0.05 || marca.opacity > 0.2)) {
    errores.watermarkOpacity = "La opacidad debe estar entre 5 % y 20 %.";
  }
  if (marca.rotation !== undefined && (marca.rotation < -90 || marca.rotation > 90)) {
    errores.watermarkRotation = "La rotación debe estar entre -90° y 90°.";
  }
  if (marca.scale !== undefined && (marca.scale < 0.5 || marca.scale > 1)) {
    errores.watermarkScale = "La escala debe estar entre 0.5 y 1.";
  }

  return errores;
}

/**
 * Resuelve la configuración efectiva de un documento.
 * Acepta la respuesta del backend ({ config, assets }) o un objeto de configuración directo.
 */
export function resolveDocumentBranding(payload, { instituteName = "", type = null } = {}) {
  const respuesta = payload && typeof payload === "object" ? payload : {};
  const config =
    respuesta.config && typeof respuesta.config === "object" ? respuesta.config : respuesta;
  const assets = respuesta.assets && typeof respuesta.assets === "object" ? respuesta.assets : {};
  const marca = config.watermark && typeof config.watermark === "object" ? config.watermark : {};
  const firmas = config.signatures && typeof config.signatures === "object" ? config.signatures : {};
  const applyTo = { ...DEFAULT_APPLY_TO, ...(config.applyTo || {}) };
  const primaryColor = normalizeHex(config.primaryColor);
  const secondaryColor = normalizeHex(config.secondaryColor);

  return {
    enabled: type ? applyTo[type] !== false : true,
    instituteName: texto(config.instituteName) || texto(instituteName),
    primaryColor,
    secondaryColor,
    textColor: primaryColor ? colorTextoContraste(primaryColor) : null,
    logo: assets.logo || null,
    logoPath: nuloSiVacio(config.logoPath),
    watermark: {
      mode: ["none", "text", "image"].includes(marca.mode) ? marca.mode : "none",
      text: nuloSiVacio(marca.text),
      image: assets.watermark || null,
      path: nuloSiVacio(marca.path),
      opacity: Number.isFinite(marca.opacity) ? marca.opacity : 0.12,
      rotation: Number.isFinite(marca.rotation) ? marca.rotation : -35,
      scale: Number.isFinite(marca.scale) ? marca.scale : 0.8,
      repeat: marca.repeat !== false,
    },
    municipality: nuloSiVacio(config.municipality),
    website: nuloSiVacio(config.website),
    daneCode: nuloSiVacio(config.daneCode),
    nit: nuloSiVacio(config.nit),
    icfesCode: nuloSiVacio(config.icfesCode),
    resolutionText: nuloSiVacio(config.resolutionText),
    jornada: nuloSiVacio(config.jornada),
    address: nuloSiVacio(config.address),
    phone: nuloSiVacio(config.phone),
    rectorName: nuloSiVacio(config.rectorName),
    rectorDocument: nuloSiVacio(config.rectorDocument),
    rectorTitle: nuloSiVacio(config.rectorTitle),
    secretaryName: nuloSiVacio(config.secretaryName),
    secretaryDocument: nuloSiVacio(config.secretaryDocument),
    secretaryTitle: nuloSiVacio(config.secretaryTitle),
    signatures: {
      rector: {
        text: nuloSiVacio(firmas.rector),
        image: assets.signatureRector || null,
      },
      director: {
        text: nuloSiVacio(firmas.director),
        image: assets.signatureDirector || null,
      },
    },
    applyTo,
  };
}

export function opcionesMarcaDeAgua(branding) {
  const marca = branding?.watermark || {};
  if (marca.mode === "none") return null;
  return {
    mode: marca.mode,
    text: marca.text || null,
    image: marca.image || null,
    opacity: Number(marca.opacity ?? 0.12),
    rotation: Number(marca.rotation ?? -35),
    scale: Number(marca.scale ?? 0.8),
    repeat: marca.repeat !== false,
  };
}

function dimensionesImagenMarcaDeAgua(doc, data, altoPagina, escala, rotacion) {
  let propiedades = null;
  try {
    propiedades = doc.getImageProperties?.(data) || null;
  } catch {
    propiedades = null;
  }
  const anchoPx = Number(propiedades?.width);
  const altoPx = Number(propiedades?.height);
  const proporcion =
    Number.isFinite(anchoPx) && Number.isFinite(altoPx) && anchoPx > 0 && altoPx > 0
      ? anchoPx / altoPx
      : 1;
  const rad = (rotacion * Math.PI) / 180;
  // La escala es el alto visual sobre la página: 1 = todo el alto.
  const factorAltura = Math.abs(Math.sin(rad)) * proporcion + Math.abs(Math.cos(rad)) || 1;
  const altoImagen = (altoPagina * escala) / factorAltura;
  return { anchoImagen: altoImagen * proporcion, altoImagen };
}

function posicionImagenMarcaDeAgua(
  anchoImagen,
  altoImagen,
  rotacion,
  anchoPagina,
  altoPagina,
) {
  const rad = (rotacion * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const bboxAncho = Math.abs(c) * anchoImagen + Math.abs(s) * altoImagen;
  const bboxAlto = Math.abs(s) * anchoImagen + Math.abs(c) * altoImagen;
  const limitar = (valor, min, max) =>
    max < min ? (min + max) / 2 : Math.max(min, Math.min(max, valor));
  const centroX = limitar(anchoPagina / 2, bboxAncho / 2, anchoPagina - bboxAncho / 2);
  const centroY = limitar(altoPagina / 2, bboxAlto / 2, altoPagina - bboxAlto / 2);
  return {
    x: centroX - (c * anchoImagen - s * altoImagen) / 2,
    y: centroY - altoImagen + (s * anchoImagen + c * altoImagen) / 2,
  };
}

/** Dibuja la marca de agua configurada en todas las páginas de un documento jsPDF. */
export function dibujarMarcaDeAgua(doc, branding, { width, height } = {}) {
  const opciones = opcionesMarcaDeAgua(branding);
  if (!opciones) return;

  const anchoFijo = width || null;
  const altoFijo = height || null;
  const paginas = Array.from({ length: doc.internal.getNumberOfPages() }, (_, i) => i + 1);
  const datosImagen = opciones.mode === "image" ? opciones.image : null;
  const formato = datosImagen?.startsWith("data:image/png") ? "PNG" : "JPEG";

  const GState = doc.GState;
  const estadoMarca = GState ? new GState({ opacity: opciones.opacity }) : null;

  paginas.forEach((pagina) => {
    doc.setPage(pagina);
    // Cada página puede tener orientación distinta (listado apaisado, boletines verticales).
    const ancho = anchoFijo || doc.internal.pageSize.getWidth();
    const alto = altoFijo || doc.internal.pageSize.getHeight();
    const dimensiones = datosImagen
      ? dimensionesImagenMarcaDeAgua(doc, datosImagen, alto, opciones.scale, opciones.rotation)
      : null;
    const posicion = dimensiones
      ? posicionImagenMarcaDeAgua(
          dimensiones.anchoImagen,
          dimensiones.altoImagen,
          opciones.rotation,
          ancho,
          alto,
        )
      : null;
    if (estadoMarca) doc.setGState(estadoMarca);
    doc.setTextColor(120, 120, 120);

    if (opciones.mode === "text" && opciones.text) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(Math.max(24, Math.round(52 * opciones.scale)));
      doc.text(opciones.text, ancho / 2, alto / 2, {
        align: "center",
        angle: opciones.rotation,
      });
    } else if (datosImagen && dimensiones && posicion) {
      doc.addImage(
        datosImagen,
        formato,
        posicion.x,
        posicion.y,
        dimensiones.anchoImagen,
        dimensiones.altoImagen,
        undefined,
        "FAST",
        opciones.rotation,
      );
    }

    if (estadoMarca) doc.setGState(new GState({ opacity: 1 }));
  });
}
