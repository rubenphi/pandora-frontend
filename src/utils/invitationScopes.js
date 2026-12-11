// Catálogo de alcances de códigos de autorización (plan 22).
// Debe mantenerse sincronizado con `invitation-scopes.ts` del backend.
const STAFF = ["superadmin", "admin", "director", "coordinator"];
// El administrador puede emitir los 8 alcances, incluidos los operativos del docente.
const DOCENTE_Y_ADMIN = ["superadmin", "admin", "teacher"];

export const INVITATION_SCOPES = [
  {
    value: "fixed_option_order",
    label: "Orden fijo de opciones",
    description: "Responder un cuestionario sin mezclar aleatoriamente las opciones.",
    hours: 2,
    roles: DOCENTE_Y_ADMIN,
  },
  {
    value: "student_registration",
    label: "Registro de estudiantes",
    description: "Dar de alta estudiantes en la institución.",
    hours: 24,
    roles: STAFF,
  },
  {
    value: "evidence_upload",
    label: "Subir evidencia calificada",
    description: "Subir un nuevo intento o evidencia ya calificada.",
    hours: 24,
    roles: DOCENTE_Y_ADMIN,
  },
  {
    value: "evidence_delete",
    label: "Borrar evidencia calificada",
    description: "Eliminar una evidencia ya calificada.",
    hours: 24,
    roles: DOCENTE_Y_ADMIN,
  },
  {
    value: "observation_appeal",
    label: "Descargo de observación",
    description: "Corregir el descargo de una observación.",
    hours: 24,
    roles: DOCENTE_Y_ADMIN,
  },
  {
    value: "group_join",
    label: "Unirse o cambiar de grupo",
    description: "Unirse a un grupo o cambiar de equipo.",
    hours: 24,
    roles: [...STAFF, "teacher"],
  },
  {
    value: "institute_reassign",
    label: "Reasignar instituto",
    description: "Cambiar la institución de un usuario al editarlo.",
    hours: 24,
    roles: ["superadmin", "admin", "director"],
  },
  {
    value: "grades_report_unlock",
    label: "Desbloqueo de notas y reportes",
    description: "Consultar y generar notas e informes.",
    hours: 2,
    roles: STAFF,
  },
];

export function scopesForRole(rol) {
  const normalizado = String(rol || "").trim().toLowerCase();
  return INVITATION_SCOPES.filter((item) => item.roles.includes(normalizado));
}

export function scopeLabel(scope) {
  return INVITATION_SCOPES.find((item) => item.value === scope)?.label || scope || "—";
}

export function scopeHours(scope) {
  return INVITATION_SCOPES.find((item) => item.value === scope)?.hours || 24;
}

export function expirationForScope(scope, now = new Date()) {
  const expiration = new Date(now);
  expiration.setHours(expiration.getHours() + scopeHours(scope));
  return expiration.toISOString();
}
