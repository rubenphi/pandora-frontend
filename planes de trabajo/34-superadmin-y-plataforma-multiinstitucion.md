# Plan de trabajo — SuperAdmin transversal y Plataforma Multi-Institución

- **Origen:** Diagnóstico interno de arquitectura multi-institución y permisos (`Role.SuperAdmin` bloqueado al editar su propia institución y capacidades limitadas en `/admin/plataforma`)
- **Estado:** Por implementar
- **Prioridad:** Alta
- **Destino sugerido en Pandora:**
  - Backend (`pandora-nest`):
    - `src/common/utils/tenant.util.ts` (helpers transversales de autorización multi-institución).
    - `src/modules/institutes/institutes.controller.ts`, `institutes.service.ts`, `institute-branding.service.ts`, `dto/update-institute.dto.ts`.
    - `src/modules/users/users.service.ts`.
    - Servicios con validaciones `Role.Admin` sin `Role.SuperAdmin` (`sedes`, `periods`, `areas`, `courses`, `groups`, `invitations`, `lessons`, `observations`, `period-reports`, `elections`, `polls`, `attendance`, `quizzes`, `questions`, `options`, `answers`, `activity-evidences`, `student-criterion-scores`).
  - Frontend (`pandora-frontend`):
    - `src/views/PlatformAdminPage.vue` (`/admin/plataforma`).
    - `src/router/index.js` (guarda de ruta para `/admin/plataforma`).
    - `src/views/PanelPage.vue` (`badgeLabel`, `puedeConfigurarPlaneador`).
    - `src/globalService.js` (restauración limpia de contexto `superadmin_institute_id`).

---

## 1. Diagnóstico del estado actual

### 1.1. Por qué `SuperAdmin` no puede modificar su institución ni operar libremente en backend
Aunque [JwtAuthGuard](file:///c:/Users/ruben/GitHub/pandora-nest/src/modules/auth/guards/jwt-auth.guard.ts) inyecta `X-Institute-Id` en `resolvedUser.institute.id` y [RolesGuard](file:///c:/Users/ruben/GitHub/pandora-nest/src/modules/auth/guards/roles.guard.ts) permite el paso de `Role.SuperAdmin`, varios servicios repiten validaciones manuales que excluyen a `Role.SuperAdmin`:

1. **`InstitutesService.updateInstitute`** (`src/modules/institutes/institutes.service.ts`):
   - Valida `user.rol !== Role.Admin && (user.rol !== Role.Director || user.institute?.id !== id)`.
   - Un `SuperAdmin` (`'superadmin'`) es rechazado con `403 Forbidden` incluso sobre su propia institución vinculada.
2. **`InstituteBrandingService.verificarAcceso`** (`src/modules/institutes/institute-branding.service.ts`):
   - Solo hace bypass para `user.rol === Role.Admin` y exige `Role.Director` para editar branding. Bloquea a `SuperAdmin`.
3. **`UsersService.updateUser`** (`src/modules/users/users.service.ts`):
   - `esDirectivo` excluye a `Role.SuperAdmin` (impidiendo cambiar roles a terceros) y `userDto.rol === Role.Admin && user.rol !== Role.Admin` impide que un `SuperAdmin` asigne el rol `admin`.
4. **Deuda transversal en ~20 servicios:**
   - Módulos como `sedes`, `periods`, `areas`, `courses`, `groups`, `invitations`, `lessons`, `observations`, `period-reports`, `elections`, `polls`, `attendance`, `quizzes`, `questions`, `options`, `answers`, `activity-evidences` y `student-criterion-scores` verifican `user.rol === Role.Admin` sin contemplar `Role.SuperAdmin`, o comparan `user.institute.id !== entity.institute.id` sin usar `resolveUserInstituteId()`.

### 1.2. Brechas en `/admin/plataforma` y frontend
1. **Ruta sin guarda:** `/admin/plataforma` en `src/router/index.js` no tiene `beforeEnter` restringido a `esPlataformaSuperAdmin()`.
2. **Restauración incompleta de contexto:** En `PlatformAdminPage.vue`, `selectInstituteContext(inst)` sobrescribe `localStorage.usuario.institute`, pero al restaurar la institución por defecto solo borra `superadmin_institute_id` sin restaurar el `usuario.institute` original.
3. **Funcionalidades faltantes en `/admin/plataforma`:** Actualmente solo lista instituciones (usuarios y MB), cambia contexto (`X-Institute-Id`) y crea una institución nueva. No permite editar datos de instituciones existentes, activar/suspender (`exist`), gestionar administradores/rectores por institución ni ejecutar acciones de mantenimiento de almacenamiento.
4. **Detalles en `PanelPage.vue`:** `puedeConfigurarPlaneador` excluye `superadmin` y `badgeLabel` muestra `"Admin"` en lugar de `"SuperAdmin"`.

---

## 2. Alcance y capacidades objetivo para `SuperAdmin`

1. **Operación sin bloqueos en su propia institución y en cualquier institución seleccionada (`X-Institute-Id`):**
   - Editar datos de la institución (`name`, `nameOrder`, `ownerId`, `exist`, `academicConfig`), branding, usuarios, sedes, periodos, áreas, cursos y demás módulos.
2. **Consola `/admin/plataforma` completa para gestión multi-institución:**
   - **CRUD / Ciclo de vida de instituciones:**
     - Editar nombre, `nameOrder`, rector/propietario (`ownerId`) y estado (`exist`: Activa / Suspendida).
     - Activar o suspender una institución con confirmación (sin borrado destructivo accidental).
   - **Gestión de administradores por institución:**
     - Ver los usuarios `admin` / `director` de cada institución.
     - Crear un nuevo `admin` o restablecer/cambiar rol y contraseña desde Plataforma.
   - **Observabilidad y mantenimiento por institución:**
     - Ver métricas extendidas por institución (usuarios totales/activos, cursos, almacenamiento en `uploads/inst_<id>/`).
     - Acceso directo a limpieza de archivos huérfanos o por año de la institución seleccionada (integración con los endpoints `sync/cloud/files/cleanup-*`).
   - **Cambio de contexto seguro:**
     - Guardar y restaurar el `usuario.institute` original (`superadmin_home_institute`) al entrar/salir de una institución.
     - Indicador claro del contexto activo en `/admin/plataforma`.

---

## 3. Fases de implementación

### Fase 1 — Unificación de permisos `SuperAdmin` en Backend (`pandora-nest`)
1. **Helpers centralizados en `src/common/utils/tenant.util.ts`:**
   - Crear `isSuperAdmin(user)` y `isPlatformOrInstituteAdmin(user, instituteId)` (acepta `Role.SuperAdmin`, `Role.Admin`, y opcionalmente `Role.Director` si pertenece a `instituteId`).
2. **Corrección inmediata en módulos críticos:**
   - `InstitutesService` (`updateInstitute`, `getLessonsByInstitute`, `getCoursesByInstitute`, `getInvitationsByInstitute`, `getUsersWhithoutCourse`, `getGroupsByInstitute`): permitir `Role.SuperAdmin` y respetar `resolveUserInstituteId`.
   - `InstituteBrandingService.verificarAcceso`: permitir `Role.SuperAdmin`.
   - `UsersService.updateUser`: incluir `Role.SuperAdmin` en `esDirectivo` y permitir que `Role.SuperAdmin` asigne `Role.Admin` (y gestione usuarios de cualquier institución cuando opere con `X-Institute-Id` o sin restricción de sede).
3. **Auditoría y normalización de los servicios restantes:**
   - Reemplazar validaciones `user.rol === Role.Admin` / `user.rol !== Role.Admin` por helpers que incluyan `Role.SuperAdmin` en: `sedes`, `periods`, `areas`, `courses`, `groups`, `invitations`, `lessons`, `observations`, `period-reports`, `elections`, `polls`, `attendance`, `quizzes`, `questions`, `options`, `answers`, `activity-evidences`, `student-criterion-scores`.

### Fase 2 — Endpoints de Plataforma Multi-Institución (`pandora-nest`)
1. **Ampliar `InstitutesController` / `InstitutesService` (bajo `@Roles(Role.SuperAdmin)`):**
   - `GET /institutes/platform/overview`: incluir `nameOrder`, `owner` básico (id, nombre), conteo de cursos activos además de `usersCount` y `storageMB`.
   - `PATCH /institutes/platform/:id`: actualizar `name`, `exist`, `nameOrder`, `ownerId` desde Plataforma.
   - `GET /institutes/platform/:id/admins`: listar usuarios con rol `admin` o `director` de esa institución.
   - `POST /institutes/platform/:id/admins`: crear o promover un administrador para una institución existente (validando unicidad de código/correo).

### Fase 3 — Consola `/admin/plataforma` y ajustes en Frontend (`pandora-frontend`)
1. **Guarda de ruta y navegación:**
   - Agregar `beforeEnter` con `esPlataformaSuperAdmin()` en `/admin/plataforma` (`src/router/index.js`).
   - En `PanelPage.vue`, mostrar `"SuperAdmin"` en `badgeLabel` e incluir `superadmin` en `puedeConfigurarPlaneador`.
2. **Contexto limpio (`globalService.js` y `PlatformAdminPage.vue`):**
   - Al entrar a otra institución, respaldar el `institute` original en `localStorage` (`superadmin_origin_institute`) si no existe respaldo previo, y restaurarlo fielmente al volver a la institución por defecto.
3. **UI de `PlatformAdminPage.vue` (respetando `qz-`, light/dark y móvil 360px):**
   - Tarjetas de institución con estado (`Activa` / `Suspendida`), métricas y acciones rápidas:
     - **Entrar / Activo** (contexto `X-Institute-Id`).
     - **Editar** (modal/panel inline para nombre, `nameOrder`, estado `exist`).
     - **Admins** (ver admins actuales y crear/asignar nuevo admin para esa institución).
   - Mantener sección de creación de nueva institución + admin inicial.

### Fase 4 — Pruebas y documentación
1. **Backend:** pruebas unitarias o e2e verificando que `Role.SuperAdmin` puede editar su propia institución y cualquier otra vía `X-Institute-Id` o `/institutes/platform/*`, y que roles inferiores (`teacher`, `student`, `director` de otra institución) siguen recibiendo `403 Forbidden`.
2. **Frontend:** verificación en **light**, **dark** y **móvil (360 px)** de `PlatformAdminPage.vue` y flujo completo de edición de institución vinculada.
3. **Cierre del plan:** actualizar este archivo con el resumen real de cambios ejecutados y cambiar su estado en `00-INDICE.md` y en el encabezado a `Implementado`.

---

## 4. Criterios de aceptación

- Un usuario `superadmin` puede modificar los datos y el branding de su propia institución vinculada y de cualquier institución en contexto (`X-Institute-Id`) sin errores `403`.
- Un `superadmin` puede asignar rol `admin` y gestionar usuarios directivos desde gestión de usuarios y desde `/admin/plataforma`.
- `/admin/plataforma` está protegida para `superadmin`, permite editar instituciones, suspender/reactivarlas, gestionar sus administradores y restaurar el contexto original sin dejar datos residuales en `localStorage`.
- La vista cumple las reglas transversales de diseño (`qz-*`, light/dark y móvil 360 px).

---

## 5. Registro de ejecución (completar al finalizar)

- *(Pendiente de ejecución — aquí se documentarán los archivos modificados, decisiones tomadas y pruebas realizadas una vez validada la solución.)*
