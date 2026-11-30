/**
 * Tipos de documento de identidad.
 *
 * Los valores y etiquetas son exactamente los del select #iTDoc y deben
 * permanecer sincronizados con `pandora-nest/src/common/vars/document-types.ts`.
 */
export const DOCUMENT_TYPES = [
  { value: "0", label: "DI", description: "Documento de Identidad" },
  { value: "1", label: "RC", description: "Registro Civil" },
  { value: "2", label: "TI", description: "Tarjeta de Identidad" },
  { value: "3", label: "CC", description: "Cédula de Ciudadanía" },
  { value: "4", label: "CE", description: "Cédula de Extranjería" },
  { value: "5", label: "NIP", description: "Número de Identificación Personal" },
  { value: "6", label: "NUIP", description: "Número Único de Identificación Personal" },
  { value: "7", label: "PPT", description: "Permiso de Protección Temporal" },
  { value: "8", label: "NES", description: "Numero Establecido Secretaria Educación" },
];

export const DEFAULT_DOCUMENT_TYPE = "2"; // TI

export function normalizeDocumentType(value) {
  if (value === undefined || value === null || value === "") {
    return DEFAULT_DOCUMENT_TYPE;
  }
  const normalized = String(value).trim();
  return DOCUMENT_TYPES.some((type) => type.value === normalized)
    ? normalized
    : DEFAULT_DOCUMENT_TYPE;
}

export function documentTypeLabel(value) {
  const normalized = normalizeDocumentType(value);
  return DOCUMENT_TYPES.find((type) => type.value === normalized)?.label || "";
}

const sinAcentos = (value) =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();

/** Acepta el valor del select (0..8), la sigla (TI, CC...) o su descripción. */
export function parseDocumentType(value) {
  if (value === undefined || value === null) return "";
  const raw = String(value).trim();
  if (!raw) return "";
  if (DOCUMENT_TYPES.some((type) => type.value === raw)) return raw;

  const upper = sinAcentos(raw);
  const exact = DOCUMENT_TYPES.find(
    (type) =>
      upper === type.label ||
      upper === sinAcentos(type.description) ||
      upper === `T.${type.label}`,
  );
  if (exact) return exact.value;

  const contained = DOCUMENT_TYPES.find((type) => {
    const sigla = new RegExp(`\\b${type.label}\\b`).test(upper);
    const descripcion = upper.includes(sinAcentos(type.description));
    return sigla || descripcion;
  });
  return contained ? contained.value : DEFAULT_DOCUMENT_TYPE;
}
