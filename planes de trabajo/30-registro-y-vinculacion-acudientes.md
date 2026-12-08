# Plan de trabajo — Registro y vinculación de usuarios acudiente

- **Origen:** Requerimiento interno (extensión del rol `guardian` creado en el Plan 21)
- **Estado:** Por implementar (análisis pendiente)
- **Prioridad:** Media-Alta
- **Destino sugerido en Pandora:**
  - Frontend: `RegistroPage.vue`, `RegistroWizardPage.vue`, `UserImportView.vue`, `UserImportWizardModal.vue`, `gestionUsuarios.vue`, `UpdateUser.vue`.
  - Backend: `pandora-nest/src/modules/users/` (`UserGuardian`, registro individual y masivo).

## 1. Descripción

Analizar y diseñar un flujo integral y ágil para **registrar usuarios acudientes y vincularlos con sus estudiantes** sin tener que hacer procesos manuales repetitivos uno por uno cuando hay cientos de familias.

## 2. Puntos por analizar y definir

1. **Registro e importación masiva (Excel / Asistente):**
   - Permitir columnas opcionales de acudiente en la importación de estudiantes (nombre, apellido, documento, teléfono, correo, parentesco) para crear/reutilizar automáticamente al acudiente y crear el vínculo `UserGuardian`.
   - Evitar duplicados cuando un mismo acudiente tiene varios hijos/estudiantes en el colegio (cruzar por documento dentro de la institución).
2. **Registro individual y edición:**
   - En `RegistroPage.vue` y `UpdateUser.vue`: flujo claro para crear un acudiente sin requerir asignación a curso (`UserToCourse`) y poder buscar/asociar sus estudiantes desde el mismo formulario o desde `gestionUsuarios.vue`.
3. **Gestión en `/admin/gestionar/usuarios`:**
   - Evaluar una pestaña o filtro dedicado para **Acudientes** (ver todos los acudientes registrados, cuántos estudiantes tienen vinculados y editar sus datos/vínculos).
4. **Activación / acceso del acudiente:**
   - Definir credenciales iniciales (ej. documento como clave inicial o invitación/código de acceso) y flujo de primer ingreso.

## 3. Criterios de aceptación

- Un administrador/directivo puede importar estudiantes con sus acudientes en un solo paso sin duplicar acudientes con varios hijos.
- Se pueden consultar, crear, editar y vincular/desvincular acudientes cómodamente tanto desde la ficha del estudiante como desde el listado de acudientes.
