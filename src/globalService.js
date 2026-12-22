import { reactive } from "vue";

import axios from "axios";
import { Capacitor } from "@capacitor/core";

// 1. Estado reactivo para la configuración de la API
export const apiState = reactive({
  isBaseUrlInitialized: false,
  baseUrl: null,
  serverTime: null,
  timeOffset: 0,
});

// 2. Función para establecer y guardar la nueva IP

// 3. Función para inicializar la baseURL al arrancar la app
export function initializeBaseUrl(ip) {
  if (ip) {
    localStorage.setItem("backend_ip", ip);
    localStorage.setItem("appLinked", "true");
  }
  let url = null;

  if (Capacitor.isNativePlatform()) {
    // La app nativa en Android SIEMPRE se conecta directamente a su propio backend en localhost:3000
    url = "http://127.0.0.1:3000/";
    localStorage.setItem("backend_ip", "127.0.0.1:3000");
    localStorage.setItem("appLinked", "true");
  } else if (process.env.VUE_APP_API_URL) {
    // Despliegue web en la nube (ej. Cloudflare Pages -> Google Cloud Run)
    const configuredUrl = String(process.env.VUE_APP_API_URL).trim().replace(/\/+$/, "");
    url = `${configuredUrl}/`;
  } else {
    // Cuando otros dispositivos (estudiantes, PCs) ingresan a través del navegador web
    const host = window.location.hostname || "127.0.0.1";
    // Si se ejecuta en desarrollo web (ej. vue-cli en 8080/8100), el backend apunta al puerto 3000
    const port =
      window.location.port === "8080" || window.location.port === "8100"
        ? "3000"
        : window.location.port || "3000";
    url = `${window.location.protocol}//${host}:${port}/`;
  }

  if (url) {
    axios.defaults.baseURL = url;
    apiState.baseUrl = url;
  }
  apiState.isBaseUrlInitialized = true;
}
export function isStrictHttpIp(str) {
  const strictRegex =
    /^https?:\/\/(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d):(6553[0-5]|655[0-2]\d|65[0-4]\d{2}|6[0-4]\d{3}|[1-5]\d{4}|[1-9]\d{0,3})$/;

  return strictRegex.test(str);
}
// 4. Función restaurada para compatibilidad. Devuelve la URL actual.
export function basedeURL() {
  return apiState.baseUrl;
}

export async function fetchServerTime() {
  try {
    const response = await axios.get("/auth/server-time");
    apiState.serverTime = response.data;

    const serverDateOptions = new Date(
      apiState.serverTime.year,
      apiState.serverTime.month - 1,
      apiState.serverTime.day,
      apiState.serverTime.hour,
      apiState.serverTime.min,
      apiState.serverTime.second,
      apiState.serverTime.miliseconds,
    );
    apiState.timeOffset = serverDateOptions.getTime() - Date.now();

    if (localStorage.getItem("year") === null) {
      localStorage.setItem("year", JSON.stringify(apiState.serverTime.year));
    }
    return response.data;
  } catch (error) {
    console.error("Error fetching server time:", error);
    // Fallback if server is unreachable, but we should prioritize server time
    return null;
  }
}

// --- Se mantienen las otras funciones existentes ---

export function tokenHeader() {
  const token = localStorage.getItem("token");
  if (token) {
    axios.defaults.headers.common["Authorization"] = token;
  }
  const user = usuarioGet();
  const activeInstId = localStorage.getItem("superadmin_institute_id");
  if (user && normalizeRol(user.rol) === "superadmin" && activeInstId) {
    axios.defaults.headers.common["X-Institute-Id"] = activeInstId;
  } else {
    delete axios.defaults.headers.common["X-Institute-Id"];
  }
  return {
    Authorization: token,
    headers: {
      Authorization: token,
      ...(user && normalizeRol(user.rol) === "superadmin" && activeInstId
        ? { "X-Institute-Id": activeInstId }
        : {}),
    },
  };
}

export function clearSessionPreservingDeviceConfig({ preservePeriodoSelected = false } = {}) {
  const preservedKeys = [
    "backend_ip",
    "appLinked",
    "pandora_sync_mode",
    "pandora_lan_role",
    "pandora_lan_server_url",
    "pandora_cloud_server_url",
    "pandora_sync_media_scope",
    "pandora_last_sync_at",
    ...(preservePeriodoSelected ? ["periodoSelected"] : []),
  ];
  const preserved = {};
  for (const key of preservedKeys) {
    const val = localStorage.getItem(key);
    if (val !== null) {
      preserved[key] = val;
    }
  }
  localStorage.clear();
  for (const [key, val] of Object.entries(preserved)) {
    localStorage.setItem(key, val);
  }
  delete axios.defaults.headers.common["Authorization"];
  delete axios.defaults.headers.common["X-Institute-Id"];
}

export function usuarioGet() {
  if (localStorage.getItem("usuario") == undefined) {
    return false;
  } else {
    return JSON.parse(localStorage.getItem("usuario"));
  }
}

export function sortPeriods(periods) {
  if (!periods || !Array.isArray(periods)) return periods;

  const periodKeywords = {
    1: ["primero", "primera", "primer", "uno", "1º", "1ra", "first"],
    2: ["segundo", "segunda", "dos", "2º", "2da", "second"],
    3: ["tercero", "tercera", "tercer", "tres", "3º", "3ra", "third"],
    4: ["cuarto", "cuarta", "cuatro", "4º", "4ta", "fourth"],
    5: ["quinto", "quinta", "cinco", "5º", "5ta", "fifth"],
    6: ["sexto", "sexta", "seis", "6º", "6ta", "sixth"],
    7: [
      "septimo",
      "septima",
      "setimo",
      "setima",
      "siete",
      "7º",
      "7ma",
      "seventh",
    ],
    8: ["octavo", "octava", "ocho", "8º", "8va", "eighth"],
    9: ["noveno", "novena", "nueve", "9º", "9na", "ninth"],
    10: ["decimo", "decima", "diez", "10º", "10ma", "tenth"],
    11: ["undecimo", "undecima", "once", "11º", "11va", "eleventh"],
    12: ["duodecimo", "duodecima", "doce", "12º", "12va", "twelfth"],
  };

  const getPeriodValue = (name) => {
    if (!name) return Infinity;
    const lowerName = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    // 1. Prioritize digit extraction
    const digitMatch = lowerName.match(/\d+/);
    if (digitMatch) {
      return parseInt(digitMatch[0], 10);
    }

    // 2. Check written words (1 to 12)
    for (let i = 1; i <= 12; i++) {
      const keywords = periodKeywords[i];
      for (const keyword of keywords) {
        const normalizedKeyword = keyword
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        // Use regex for word boundaries or non-alphanumeric surrounds
        const regex = new RegExp(
          `(^|[^a-z0-9])${normalizedKeyword}([^a-z0-9]|$)`,
          "i",
        );
        if (regex.test(lowerName)) {
          return i;
        }
      }
    }

    return Infinity;
  };

  return [...periods].sort((a, b) => {
    const valA = getPeriodValue(a.name);
    const valB = getPeriodValue(b.name);

    if (valA !== valB) {
      return valA - valB;
    }
    return a.name.localeCompare(b.name);
  });
}

export function periodosGet() {
  const stored = localStorage.getItem("periodos");
  if (stored == undefined) {
    return false;
  } else {
    return sortPeriods(JSON.parse(stored));
  }
}

export function selectedYear() {
  if (localStorage.getItem("year") == undefined) {
    return currentServerYear();
  } else {
    return parseInt(JSON.parse(localStorage.getItem("year")), 10);
  }
}

export function currentServerDate() {
  return new Date(Date.now() + (apiState.timeOffset || 0));
}

export function currentServerYear() {
  return currentServerDate().getFullYear();
}

/**
 * Returns the effective academic configuration for a given academic year.
 * If historical snapshot exists in historyByYear[targetYear], it overrides active settings.
 *
 * @param {Object} academicConfig
 * @param {number|string} [targetYear]
 * @returns {Object|null}
 */
export function getAcademicConfigForYear(academicConfig, targetYear) {
  if (!academicConfig) return null;
  const yearStr = String(targetYear || selectedYear());
  if (academicConfig.historyByYear && academicConfig.historyByYear[yearStr]) {
    return {
      ...academicConfig,
      ...academicConfig.historyByYear[yearStr],
    };
  }
  return academicConfig;
}

/**
 * Resolves the performance level (Bajo, Básico, Alto, Superior) for a numeric grade
 * based on institutional performanceLevels config or gradingScale.
 *
 * @param {number|string|null} grade
 * @param {Object} [academicConfig]
 * @param {number|string} [targetYear]
 * @returns {Object}
 */
export function getPerformanceLevel(grade, academicConfig, targetYear) {
  if (
    grade === null ||
    grade === undefined ||
    grade === "" ||
    isNaN(Number(grade)) ||
    Number(grade) === 0
  ) {
    return {
      key: "pending",
      label: "Sin calificar",
      color: "#94a3b8",
      className: "",
      qzClassName: "qz-grade--pending",
      l1Code: null,
      isPassing: false,
    };
  }

  const num = Number(grade);
  const config = getAcademicConfigForYear(academicConfig, targetYear);
  const levels = config?.performanceLevels;

  if (levels) {
    if (levels.superior && num >= Number(levels.superior.min)) {
      return {
        key: "superior",
        label: levels.superior.label || "Desempeño Superior",
        color: levels.superior.color || "#059669",
        className: "dark-green-grade",
        qzClassName: "qz-grade--excellent",
        l1Code: 91,
        isPassing: true,
      };
    }
    if (levels.alto && num >= Number(levels.alto.min)) {
      return {
        key: "alto",
        label: levels.alto.label || "Desempeño Alto",
        color: levels.alto.color || "#10b981",
        className: "light-green-grade",
        qzClassName: "qz-grade--success",
        l1Code: 92,
        isPassing: true,
      };
    }
    if (levels.basico && num >= Number(levels.basico.min)) {
      return {
        key: "basico",
        label: levels.basico.label || "Desempeño Básico",
        color: levels.basico.color || "#f59e0b",
        className: "orange-grade",
        qzClassName: "qz-grade--warning",
        l1Code: 93,
        isPassing: true,
      };
    }
    return {
      key: "bajo",
      label: levels.bajo?.label || "Desempeño Bajo",
      color: levels.bajo?.color || "#ef4444",
      className: "red-grade",
      qzClassName: "qz-grade--danger",
      l1Code: 95,
      isPassing: false,
    };
  }

  // Fallback según escala si no hay niveles configurados
  const max = Number(config?.gradingScale?.max ?? 5);
  const passing = Number(
    config?.gradingScale?.passingGrade ?? (max > 10 ? 60 : max > 5 ? 6 : 3)
  );

  if (num >= passing) {
    const range = max - passing;
    if (num >= passing + range * 0.75) {
      return {
        key: "superior",
        label: "Desempeño Superior",
        color: "#059669",
        className: "dark-green-grade",
        qzClassName: "qz-grade--excellent",
        l1Code: 91,
        isPassing: true,
      };
    }
    if (num >= passing + range * 0.4) {
      return {
        key: "alto",
        label: "Desempeño Alto",
        color: "#10b981",
        className: "light-green-grade",
        qzClassName: "qz-grade--success",
        l1Code: 92,
        isPassing: true,
      };
    }
    return {
      key: "basico",
      label: "Desempeño Básico",
      color: "#f59e0b",
      className: "orange-grade",
      qzClassName: "qz-grade--warning",
      l1Code: 93,
      isPassing: true,
    };
  }

  return {
    key: "bajo",
    label: "Desempeño Bajo",
    color: "#ef4444",
    className: "red-grade",
    qzClassName: "qz-grade--danger",
    l1Code: 95,
    isPassing: false,
  };
}

export function selectedPeriod() {
  localStorage.getItem("periodoSelected");
  if (localStorage.getItem("periodoSelected") == undefined) {
    return 1;
  } else {
    return parseInt(JSON.parse(localStorage.getItem("periodoSelected")), 10);
  }
}

export const numerosOrdinales = [
  "Primera pregunta",
  "Segunda Pregunta",
  "Tercera Pregunta",
  "Cuarta Pregunta",
  "Quinta Pregunta",
  "Sexta Pregunta",
  "Séptima Pregunta",
  "Octava Pregunta",
  "Novena Pregunta",
  "Décima Pregunta",
  "Undécima Pregunta",
  "Duodécima Pregunta",
  "Decimotercera Pregunta",
  "Decimocuarta Pregunta",
  "Decimoquinta Pregunta",
  "Decimosexta Pregunta",
  "Decimoséptima Pregunta",
  "Decimoctava Pregunta",
  "Decimonovena Pregunta",
  "Vigésima Pregunta",
  "Vigesimoprimera Pregunta",
  "Vigesimosegunda Pregunta",
  "Vigesimotercera Pregunta",
  "Vigesimocuarta Pregunta",
  "Vigesimoquinta Pregunta",
  "Vigesimosexta Pregunta",
  "Vigesimoseptima Pregunta",
  "Vigesimoctava Pregunta",
  "Vigesimonovena Pregunta",
  "Trigésima Pregunta",
  "Trigésimoprimera Pregunta",
  "Trigésimosegunda Pregunta",
  "Trigésimotercera Pregunta",
  "Trigésimocuarta Pregunta",
  "Trigésimoquinta Pregunta",
  "Trigésimosexta Pregunta",
  "Trigésimoseptima Pregunta",
  "Trigésimoctava Pregunta",
  "Trigésimonovena Pregunta",
  "Cuadragésima Pregunta",
  "Cuadragésimoprimera Pregunta",
  "Cuadragésimosegunda Pregunta",
  "Cuadragésimotercera Pregunta",
  "Cuadragésimocuarta Pregunta",
  "Cuadragésimoquinta Pregunta",
  "Cuadragésimosexta Pregunta",
  "Cuadragésimoseptima Pregunta",
  "Cuadragésimoctava Pregunta",
  "Cuadragésimonovena Pregunta",
  "Quincuagésima Pregunta",
  "Quincuagésimoprimera Pregunta",
  "Quincuagésimosegunda Pregunta",
  "Quincuagésimotercera Pregunta",
  "Quincuagésimocuarta Pregunta",
  "Quincuagésimoquinta Pregunta",
  "Quincuagésimosexta Pregunta",
  "Quincuagésimoseptima Pregunta",
  "Quincuagésimoctava Pregunta",
  "Quincuagésimonovena Pregunta",
  "Sexagésima Pregunta",
  "Sexagésimoprimera Pregunta",
  "Sexagésimosegunda Pregunta",
  "Sexagésimotercera Pregunta",
  "Sexagésimocuarta Pregunta",
  "Sexagésimoquinta Pregunta",
  "Sexagésimosexta Pregunta",
  "Sexagésimoseptima Pregunta",
  "Sexagésimoctava Pregunta",
  "Sexagésimonovena Pregunta",
  "Septuagésima Pregunta",
  "Septuagésimoprimera Pregunta",
  "Septuagésimosegunda Pregunta",
  "Septuagésimotercera Pregunta",
  "Septuagésimocuarta Pregunta",
  "Septuagésimoquinta Pregunta",
  "Septuagésimosexta Pregunta",
  "Septuagésimoseptima Pregunta",
  "Septuagésimoctava Pregunta",
  "Septuagésimonovena Pregunta",
  "Octogésima Pregunta",
  "Octogésimoprimera Pregunta",
  "Octogésimosegunda Pregunta",
  "Octogésimotercera Pregunta",
  "Octogésimocuarta Pregunta",
  "Octogésimoquinta Pregunta",
  "Octogésimosexta Pregunta",
  "Octogésimoseptima Pregunta",
  "Octogésimoctava Pregunta",
  "Octogésimonovena Pregunta",
  "Nonagésima Pregunta",
  "Nonagésimoprimera Pregunta",
  "Nonagésimosegunda Pregunta",
  "Nonagésimotercera Pregunta",
  "Nonagésimocuarta Pregunta",
  "Nonagésimoquinta Pregunta",
  "Nonagésimosexta Pregunta",
  "Nonagésimoseptima Pregunta",
  "Nonagésimoctava Pregunta",
  "Nonagésimonovena Pregunta",
  "Centésima Pregunta",
];

export function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function numeroOrdinal(index, ordinal) {
  const ordinalEncontradoIndex = numerosOrdinales.indexOf(ordinal);
  if (ordinalEncontradoIndex != -1) {
    return ordinalEncontradoIndex + 1;
  } else {
    return index + 1;
  }
}

export function booltoInt(data) {
  if (data == true) {
    return 1;
  } else {
    return 0;
  }
}

export function getAlphabeticalIdentifier(index) {
  return String.fromCharCode(65 + index); // 65 is ASCII for 'A'
}

export function normalizeRol(rol) {
  return String(rol || "")
    .trim()
    .toLowerCase();
}

export function adminOprofesor() {
  tokenHeader();
  const rol = normalizeRol(usuarioGet()?.rol);
  if (
    rol === "superadmin" ||
    rol === "admin" ||
    rol === "director" ||
    rol === "teacher" ||
    rol === "coordinator"
  ) {
    return true;
  } else if (rol === "student" || rol === "user") {
    return false;
  }
  return false;
}

export function adminOdirectivo() {
  tokenHeader();
  const rol = normalizeRol(usuarioGet()?.rol);
  if (
    rol === "superadmin" ||
    rol === "admin" ||
    rol === "director" ||
    rol === "coordinator"
  ) {
    return true;
  } else if (rol === "student" || rol === "user") {
    return false;
  } else if (rol === "teacher") {
    return false;
  }
  return false;
}

// `director` es el rector institucional: el mayor cargo por debajo de Admin.
export function esAdmin() {
  tokenHeader();
  const rol = normalizeRol(usuarioGet()?.rol);
  return rol === "superadmin" || rol === "admin" || rol === "director";
}

export function esRector() {
  tokenHeader();
  return normalizeRol(usuarioGet()?.rol) === "director";
}

// Solo el administrador global tiene los filtros de usuario del panel de autorizaciones.
// `esAdmin()` incluye también al rector, por eso se necesita esta función aparte.
export function esSuperAdmin() {
  tokenHeader();
  const rol = normalizeRol(usuarioGet()?.rol);
  return rol === "superadmin" || rol === "admin";
}

export function esPlataformaSuperAdmin() {
  tokenHeader();
  return normalizeRol(usuarioGet()?.rol) === "superadmin";
}

export function esCoordinador() {
  tokenHeader();
  return normalizeRol(usuarioGet()?.rol) === "coordinator";
}

export function esDocente() {
  tokenHeader();
  return normalizeRol(usuarioGet()?.rol) === "teacher";
}

export function esEstudiante() {
  tokenHeader();
  const rol = normalizeRol(usuarioGet()?.rol);
  return rol === "student" || rol === "user";
}

export function esAcudiente() {
  tokenHeader();
  return normalizeRol(usuarioGet()?.rol) === "guardian";
}

/**
 * Matriz centralizada de permisos (Plan 21).
 * Un `coordinator` no hereda docencia si no tiene curso/área asignada.
 * Un `guardian` (acudiente) solo consulta notas, observador e informes de sus vinculados.
 */
export const PERMISOS_POR_MODULO = {
  panel: {
    ver: ["admin", "director", "coordinator", "teacher", "guardian"],
  },
  usuarios: {
    ver: ["admin", "director", "coordinator", "teacher"],
    crear: ["admin", "director", "coordinator"],
    editar: ["admin", "director", "coordinator"],
    borrar: ["admin", "director"],
  },
  gestion_academica: {
    ver: ["admin", "director", "coordinator"],
    editar: ["admin", "director", "coordinator"],
  },
  personalizacion: {
    ver: ["admin", "director", "coordinator"],
    editar: ["admin", "director"],
  },
  evaluacion_config: {
    ver: ["admin", "director", "coordinator"],
    editar: ["admin", "director", "coordinator"],
  },
  planillas: {
    ver: ["admin", "director", "coordinator", "teacher"],
    editar: ["admin", "director", "coordinator", "teacher"],
    generar: ["admin", "director", "coordinator"],
  },
  informes: {
    ver: ["admin", "director", "coordinator", "teacher"],
    generar: ["admin", "director", "coordinator"],
    desbloquear: ["admin", "director", "coordinator"],
    exportar: ["admin", "director", "coordinator", "teacher"],
    descargar_vinculados: ["guardian", "student", "user"],
  },
  asistencia: {
    ver: ["admin", "director", "coordinator", "teacher"],
    crear: ["admin", "director", "coordinator", "teacher"],
    editar: ["admin", "director", "coordinator", "teacher"],
  },
  observador: {
    ver: ["admin", "director", "coordinator", "teacher", "student", "user", "guardian"],
    crear: ["admin", "director", "coordinator", "teacher"],
    editar_propio: ["admin", "director", "coordinator", "teacher"],
    editar_todos: ["admin", "director", "coordinator"],
    cerrar: ["admin", "director", "coordinator"],
    descargo: ["student", "user"],
  },
  notas: {
    ver: ["admin", "director", "coordinator", "teacher"],
    editar: ["admin", "director", "coordinator", "teacher"],
  },
  autorizaciones: {
    ver: ["admin", "director", "coordinator"],
    crear: ["admin", "director", "coordinator"],
  },
  configuraciones: {
    ver: ["admin", "director", "coordinator", "teacher"],
  },
  cuestionarios: {
    ver: ["admin", "director", "coordinator", "teacher"],
    crear: ["admin", "director", "coordinator", "teacher"],
    editar: ["admin", "director", "coordinator", "teacher"],
  },
  encuestas: {
    ver: ["admin", "director", "coordinator", "teacher"],
    crear: ["admin", "director", "coordinator", "teacher"],
  },
  planeador: {
    ver: ["admin", "director", "coordinator", "teacher"],
    editar: ["admin", "director", "coordinator"],
  },
  papeleria: {
    ver: ["admin", "director", "coordinator", "teacher"],
  },
  herramientas: {
    ver: ["admin", "director", "coordinator", "teacher"],
  },
  acudiente_portal: {
    ver: ["guardian"],
  },
  clases: {
    ver: ["admin", "director", "coordinator", "teacher"],
    crear: ["admin", "director", "coordinator", "teacher"],
    editar: ["admin", "director", "coordinator", "teacher"],
  },
  elecciones: {
    ver: ["admin", "director", "coordinator", "teacher"],
    crear: ["admin", "director", "coordinator"],
    votar: ["student", "user"],
  },
};

export function puede(modulo, accion = "ver") {
  tokenHeader();
  const rol = normalizeRol(usuarioGet()?.rol);
  if (!rol) return false;
  if (rol === "superadmin" && modulo !== "acudiente_portal") return true;
  const moduloPermisos = PERMISOS_POR_MODULO[modulo];
  if (!moduloPermisos) return false;
  const permitidos = moduloPermisos[accion];
  return Array.isArray(permitidos) && permitidos.includes(rol);
}

export function defaultFile(name) {
  var retorno = "";
  switch (name) {
    case "thumbnail":
      retorno =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAALEwAACxMBAJqcGAAAIABJREFUeJzt3XuUXGWZ7/Hneao6FxIgCTcvDFcZbpKFzAAqSIueaJTurr2ru1BHNOMtqMh4B5XRJowgIt51FEbPEccZcTpDVXfgTBzOOMMcvI6zTkBl6Qw6juIVQRKBkK5d73v+ICiJ5NJJdT+76v1+spyLVbs+oYKvX9dVXtvEQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABA/1DvgG4ZGxt7YlEUj4sx7iMiFe8eAED/UNUoIptjjD+bnJy8S0Sid9Pe6tkBMDw8fEi1Wn2RiDxPRJ4mIvs6JwEA0vCbGOPXVfWmarV6/cTExM+9g/ZEzw2Aer1+TAjhnar6IhGpevcAAJJWiMj1RVGsWbdu3Z3eMTPRMwNgcHCwunTp0nfFGC82s3nePQAAPCKEMG1m77n33nvffcsttxTePbujJwZAnucHhxBuMLMzvFsAANiREMKXzazebDZ/6d2yK6UfALVa7Q/M7Esi8iTvFgAAdsOdIYRnTU5O/tg7ZGfMO2Bnsiw7QET+UTj4AwB6x5PM7OZzzjlnqXfIzpR5AGiM8XNmdpx3CAAAM3TswMDA56TEr7SX9nz5LMteY2av9+4AAGBPqOoxxx133M+/+93vftO75bGUcpmcc845S+fNm/cDEVni3QIAwF74dQjhqMnJyfu8Q7ZXyrcABgYG/kw4+AMAet9SVf0z74jHUrpXABqNRmV6evouM3ucdwsAAHsrhPCzefPm/cHExETHu+XRSvcKQKfTOZuDPwCgX5jZ4zudzlneHdsr3QCIMa7wbgAAoJtijM/xbtheGQfAqd4NAAB0U4zxdO+G7ZVxABzj3QAAQDepaukuaFe6ASAiB3gHAADQTSGEg7wbtle6AWBmC70bAADoJjNb4N2wvdINAAAAMPsYAAAAJIgBAABAghgAAAAkiAEAAECCGAAAACSIAQAAQIIYAAAAJIgBAABAghgAAAAkiAEAAECCGAAAACSIAQAAQIIYAAAAJIgBAABAghgAAAAkiAEAAECCGAAAACSIAQAAQIIYAAAAJIgBAABAgqreAb0qxvhe7wYASI2qni8iS7w7+gEDYA+1Wq23eTcAQGryPB8TBkBX8BYAAAAJYgAAAJAgBgAAAAliAAAAkCAGAAAACWIAAACQIAYAAAAJYgAAAJAgBgAAAAliAAAAkCAGAAAACWIAAACQIAYAAAAJYgAAAJAgBgAAAAliAAAAkCAGAAAACWIAAACQIAYAAAAJYgAAAJAgBgAAAAliAAAAkKCqdwBKT/M8f5yIHC8iR4nIESJysIgcICL7i8i8EMKAmRUhhGkze1BE7okx/kpVfxRC+C9V/d7AwMD3JyYmOm5/CgDANhgA2MbKlSvnL1y48IwY45mqeoaInCIiB+7s/2Nm2/yviIiqbvPPpqenN+d5/i0R+aqI3Bpj/OdWq3XPbPwZAAC7xgCAnHPOOUvnzZuXiUguIs8SkUWPHMC7xcwWishpW3+9XlVjnuffEJGpoij+bt26dXd29QEBADvFAEhUo9GoFEWxQkReFUIYFpGBOU5QETldRE6vVquX12q1fzOzT2/evPnz69ev3zTHLQCQHAZAYhqNxuKiKF5eFMUbRORIkW1fuvdiZqeKyKnz58+/Os/zT4cQPjQ5OflD7y4A6FcMgESsWLFi0eLFi183PT19kZkt8+7ZETNbLCKvF5HXZVn22RjjZQwBAOg+B...";
      break;
  }
  return retorno;
}

export const LessonType = {
  STANDARD: "standard",
  REINFORCEMENT: "reinforcement",
  REMEDIAL: "remedial",
};

export async function QuizSinNotas(cursoId, usuario, onlyGroupQuizzes = false) {
  try {
    tokenHeader();
    const response = await axios.get(`/quizzes/pending-grading`, {
      params: {
        courseId: cursoId,
        periodId: selectedPeriod(),
        year: selectedYear(),
        category: "regular",
        instituteId: usuario.value.institute.id,
      },
    });
    const quizzes = response.data || [];

    // Filter only group quizzes if requested
    if (onlyGroupQuizzes) {
      return quizzes.filter((quiz) => quiz.quizType === "group");
    }

    return quizzes;
  } catch (error) {
    console.error("Error fetching pending quizzes:", error);
    return [];
  }
}
