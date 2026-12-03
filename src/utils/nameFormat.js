import { ref } from "vue";

import { usuarioGet } from "../globalService";

/** Valores aceptados por el campo `institute.nameOrder`. */
export const NAME_ORDER = {
  lastNameFirst: "lastName-first",
  nameFirst: "name-first",
};

const STORAGE_KEY = "nameOrder";

/** Estado reactivo: cualquier vista que lo lea se vuelve a dibujar al cambiarlo. */
export const nameOrder = ref(NAME_ORDER.lastNameFirst);

const normalize = (value) =>
  value === NAME_ORDER.nameFirst ? NAME_ORDER.nameFirst : NAME_ORDER.lastNameFirst;

const readStoredValue = () => {
  try {
    const usuario = usuarioGet();
    if (usuario?.institute?.nameOrder) return normalize(usuario.institute.nameOrder);
    const local = localStorage.getItem(STORAGE_KEY);
    return local ? normalize(local) : NAME_ORDER.lastNameFirst;
  } catch {
    return NAME_ORDER.lastNameFirst;
  }
};

/** Sincroniza el estado con el usuario logueado (o con la preferencia local). */
export function syncNameOrder(value) {
  nameOrder.value =
    value === undefined ? readStoredValue() : normalize(value);
  return nameOrder.value;
}

/** Persiste el orden elegido y actualiza el espejo del usuario en localStorage. */
export function setNameOrder(value) {
  const orden = normalize(value);
  nameOrder.value = orden;
  try {
    localStorage.setItem(STORAGE_KEY, orden);
    const stored = JSON.parse(localStorage.getItem("usuario") || "null");
    if (stored?.institute) {
      stored.institute.nameOrder = orden;
      localStorage.setItem("usuario", JSON.stringify(stored));
    }
  } catch {
    // Sin localStorage (modo privado) el valor reactivo sigue vigente.
  }
  return orden;
}

const firstNonEmpty = (obj, keys) => {
  for (const key of keys) {
    const value = obj?.[key];
    if (value !== undefined && value !== null && String(value).trim()) {
      return String(value).trim();
    }
  }
  return "";
};

/** Acepta `name`/`lastName`, `nombre`/`apellido` o un string ya formateado. */
const parsePerson = (person) => {
  if (person === undefined || person === null) return { name: "", lastName: "", raw: "" };
  if (typeof person === "string") {
    const raw = person.trim();
    const words = raw.split(/\s+/);
    return {
      name: words[0] || "",
      lastName: words.length > 1 ? words[words.length - 1] : "",
      raw,
    };
  }
  return {
    name: firstNonEmpty(person, ["name", "nombre", "firstName"]),
    lastName: firstNonEmpty(person, [
      "lastName",
      "lastname",
      "apellido",
      "surname",
    ]),
    raw: "",
  };
};

const joinParts = (name, lastName, separator) => {
  const parts =
    nameOrder.value === NAME_ORDER.nameFirst ? [name, lastName] : [lastName, name];
  return parts.filter(Boolean).join(separator);
};

/** Compone nombre y apellido en el orden configurado para el instituto. */
export function formatPersonName(person, options = {}) {
  const { separator = " ", fallback = "" } = options;
  const data = parsePerson(person);
  // Un string ya viene formateado; no intentamos adivinar qué parte es el apellido.
  if (data.raw) return data.raw || fallback;
  return joinParts(data.name, data.lastName, separator) || fallback;
}

/** Variante para cuando nombre y apellido vienen en variables separadas. */
export function formatNames(name, lastName, options = {}) {
  const { separator = " ", fallback = "" } = options;
  return joinParts(
    String(name ?? "").trim(),
    String(lastName ?? "").trim(),
    separator,
  ) || fallback;
}

/** Iniciales en el mismo orden que el nombre completo configurado. */
export function getInitials(person, fallback = "") {
  const data = parsePerson(person);
  const initials = joinParts(
    data.name ? data.name[0] : "",
    data.lastName ? data.lastName[0] : "",
    "",
  );
  return initials.toUpperCase() || fallback;
}

syncNameOrder();
