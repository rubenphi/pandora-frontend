# Plan de trabajo — Alcances para códigos de autorización

- **Origen:** Modelo `Invitation` de Pandora (panel `/admin/autorizaciones/` y sus 8 consumos en frontend/backend).
- **Estado:** Implementado en local (sin commitear ni pushear; pendiente de autorización explícita)
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `pandora-nest/src/modules/invitations/`, los servicios backend que consumen códigos y `AutorizacionesPage.vue` + las vistas que solicitan el código.

## Implementación ya realizada (guía rápida para quien continúe el plan)

La solución descrita en este documento **está implementada en el código local de ambos repositorios**. Los cambios aún no están commiteados ni pusheados; la migración destructiva sí se ejecutó en `pandora-nest/pandora_storage/data/pandora.sqlite`.

### Backend (`pandora-nest`)

- `src/modules/invitations/invitation-scopes.ts`: enum `InvitationScope` con los 8 alcances y una matriz única de roles por alcance. El admin puede emitir los 8; los docentes pueden emitir `fixed_option_order`, `evidence_upload`, `evidence_delete`, `observation_appeal` y `group_join`; director/coordinador emiten los de registro, grupo y notas, y `institute_reassign` queda para admin/director.
- `invitation.entity.ts`: `Invitation` incorpora `scope`, `createdBy` (FK a `User`), `usedAt` y `targetId`. Se crearon `InvitationAudit` y `FixedOrderGrant`, registradas en `src/database/entities.ts`.
- DTOs: `scope` es obligatorio y se valida contra el enum; `createdBy` **nunca** se recibe en el body (se toma de `@User()`); `QueryInvitationDto` añade filtros por `scope` y por `userId`.
- Migración `1795968000000-AddInvitationScopes.ts`: borró las 56 filas antiguas, creó las columnas nuevas y las tablas de auditoría y permiso derivado. Se aplicó con `npm run migration:run`; no existe compatibilidad con códigos legados ni alcance comodín.
- `InvitationsService`: `consumeCode` / `consumeOrFail` comprueban `exist`, `valid`, `usedAt`, expiración contra la hora del servidor, instituto y coincidencia exacta de alcance, y en la misma transacción marcan `valid=false` + `usedAt` y escriben la auditoría. `checkCode` valida sin consumir. `reactivate` exige ser el creador o admin y renueva la vigencia (24 h por defecto; 2 h para `fixed_option_order` y `grades_report_unlock`). `validateFixedOrder` emite y verifica el `FixedOrderGrant`. `getAssignableUsers` devuelve solo director/coordinador/docente; `findAudit` queda restringido a admin/director/coordinador.
- Controlador: `POST /invitations/consume`, `POST /invitations/check`, `POST /invitations/fixed-order/validate`, `POST /invitations/:id/reactivate`, `GET /invitations/assignable-users` y `GET /invitations/audit`. `GET /invitations` sigue existiendo **solo como consulta del panel** y el servidor fuerza el filtro por creador; nunca se usa como validador público.
- Consumidores migrados: `users.service.ts` (3 flujos), `activity-evidences.service.ts` (2), `observations.service.ts` (1), además de los flujos frontend de orden fijo y desbloqueo de notas.

### Frontend (`pandora-frontend`)

- `src/utils/invitationScopes.js`: catálogo `INVITATION_SCOPES` y helpers `scopesForRole`, `expirationForScope` y `scopeLabel`. El admin ve los 8 alcances. `globalService.js` añade `esSuperAdmin()` (`rol === 'admin'`), porque `esAdmin()` también incluye al director.
- `AutorizacionesPage.vue`: selector de alcance y filtros de alcance/usuario con el mismo estilo que el selector de fecha de `GestionAcademica.vue` (`ion-select` + `qz-select-wrapper` + `qz-compact-select`). La lista de usuarios traduce los roles desde `ROLES_EN_ESPAÑOL` (`admin → Administrador`, `teacher → Docente`, `director → Director`, `coordinator → Coordinador`, `student → Estudiante`, `user → Usuario`, sin distinción de mayúsculas). El admin crea siempre sus códigos, aunque esté filtrando a otro usuario.
- `CuestionarioView.vue` / `PreguntaView.vue`: envían `fixed_option_order`; tras consumir el código se guarda solo un `grantId` en `localStorage` (nunca el código) y cada pregunta se valida contra `FixedOrderGrant`.
- `EvidenceUploader.vue`: `evidence_upload` y `evidence_delete`; `ObservadorPage.vue`: `observation_appeal`; `NotasPage.vue`: genera y consume `grades_report_unlock` con auditoría del desbloqueo.
- `GestionAcademica.vue`: corrección de acentos en textos existentes (sin cambios funcionales).

### Cómo funciona en la práctica

1. En `/admin/autorizaciones/` se elige alcance y cantidad. El frontend envía `scope`, `instituteId`, `expirationDate`, `exist` y `valid`; el backend asigna automáticamente el dueño con `@User()` y verifica que el rol pueda emitir ese alcance.
2. Los usuarios no-admin ven únicamente sus códigos y no ven los controles de filtro por usuario. El admin puede filtrar por docente/director/coordinador para consultar, inutilizar o reactivar; no puede crear en nombre de otro usuario ni consultar códigos de otros admins.
3. Cada flujo consumidor valida con su alcance exacto. Un código de otro alcance, expirado, ya usado o de otro instituto se rechaza. El consumo es atómico y deja registrado `usedAt`; `check` solo da feedback previo sin consumir.
4. Para volver a usar un código, su creador (o el admin) llama a `/invitations/:id/reactivate`: se limpia `usedAt` y se recalcula la expiración según el alcance. Alta, consumo, consulta ajena, inutilización y reactivación quedan en `InvitationAudit`.
5. En el orden fijo el código se usa una sola vez y el permiso derivado `FixedOrderGrant` sostiene el recorrido de las preguntas; en notas, `grades_report_unlock` se genera y consume desde `NotasPage.vue`, dejando auditoría.

### Verificación y estado

- Backend: `npm run build` correcto; tests focalizados de `invitations`, `activity-evidences`, `users.service` y `observations.service`: **38/38 en verde**. La suite completa mantiene fallos previos y no relacionados por stubs de DI en otros módulos.
- Frontend: lint de `AutorizacionesPage.vue` e `invitationScopes.js` sin errores; `npm run build` correcto.
- Todo sigue **sin commitear en ambos repositorios**; se requiere autorización explícita antes de hacer commit o push.

## 1. Descripción

Antes de la implementación existía **un único modelo genérico `Invitation`** (`code`, `expirationDate`, `instituteId`, `valid`, `exist`) reutilizado para todas las autorizaciones. No había campo `type` ni `scope`: **el mismo código servía para cualquier flujo** y ningún consumidor comprobaba *para qué* fue emitido.

El objetivo era añadir una columna de **alcance (`scope`)** que identificara el propósito del código, incorporar un alcance nuevo para **desbloqueo de notas/reportes** y reorganizar la propiedad de los códigos. Como no hay clases en curso, los códigos actuales se eliminaron: no se necesita compatibilidad con datos legados ni un alcance comodín.

Se añadieron las siguientes reglas de negocio obligatorias:

- **Un solo uso:** al consumirse, el código se marca `valid=false` y se registra `usedAt`; deja de servir aunque no haya expirado. Para volver a usarlo, su **creador** debe reactivarlo, con nueva vigencia.
- **Propiedad individual:** cada autorización pertenece a quien la crea (`createdBy`). Todo usuario que no sea admin solo **ve y crea sus propias** autorizaciones y elige su alcance al crearla; desactivar, reactivar y borrar también son acciones exclusivas del creador.
- **Excepción de admin:** el admin puede ver, inutilizar y reactivar códigos de cualquier docente, director o coordinador. En el frontend solo el admin ve los controles de filtro por usuario y puede seleccionar a uno para consultar sus códigos; los demás usuarios ven únicamente los suyos y sin esos controles. El filtro **no incluye a otros admins**. El admin **crea siempre sus propios códigos**, incluso mientras esté filtrando a otro usuario; sobre los ajenos solo consulta y gestiona.
- **Estudiantes:** no tienen permiso para generar códigos de autorización (se deniega en backend y en la ruta del panel).

## 2. Inventario de usos actuales (auditoría previa)

| # | Uso | Quién lo genera hoy | Dónde se valida / consume | ¿Se consume hoy? | ¿Valida expiración? |
|---|---|---|---|---|---|
| 1 | Orden fijo de opciones en cuestionario (evitar mezcla aleatoria) | Docente | Solo frontend: `CuestionarioView.vue:604-682` y `PreguntaView.vue:358-410`, vía `GET /invitations?code=…&valid=true&exist=true` | No; borra `localStorage.ordenOpcionesKey` | Solo por el filtro `valid/exist` del frontend |
| 2 | Alta de estudiantes por invitación | Coordinador, administrador o director | `RegistroPage.vue:137,497-499,588-600` → `users.service.ts:119-165` | Sí (`valid=false`) | **No** |
| 3 | Subir evidencia ya calificada / nuevo intento | Docente (código genérico del panel) | `EvidenceUploader.vue:848-905,1214-1239` → `activity-evidences.service.ts:145-191` | **No** (reutilizable) | Sí |
| 4 | Borrar evidencia calificada | Docente | `EvidenceUploader.vue:1399-1405` → `activity-evidences.service.ts:511-609` (`DELETE /activity-evidences/:id`) | **No** (reutilizable) | Sí |
| 5 | Corregir descargo en observaciones | Docente desde `ObservadorPage.vue:1213-1246` (vigencia 24 h) | `observations.service.ts:89-125,338-364` | Sí | Sí, además compara instituto del código con el del curso/usuario |
| 6 | Unirse / cambiar de grupo | Cualquier usuario; exentos: admin y docente administrador del curso | `PerfilGrupoPage.vue:804-875,1036-1068` → `users.service.ts:430-471` | Sí | **No** |
| 7 | Reasignar instituto al actualizar usuario | Admin / directivo | `UpdateUser.vue:64-73,175-245` → `users.service.ts:313-345` | Sí | **No** |
| 8 | Panel central `/admin/autorizaciones/` | Admin, director, coordinador, docente (según controlador) | `AutorizacionesPage.vue:190-337`: listado sin filtro por creador, copiar, borrado lógico (`exist=false`), activar/desactivar (renueva 24 h), generación en lote (+1 día) | N/A (es el generador) | Generación +1 día |

**Regla aplicable a los 8 usos:** con el cambio, todos consumen el código (`valid=false` + `usedAt`), incluidos los usos 1, 3 y 4, que hoy no lo hacen. Solo el creador o el admin pueden reactivarlo.

**Datos actuales:** como no hay clases en curso, las filas existentes de `invitation` se eliminan en la migración; no se conserva ningún código legado ni se necesita un alcance comodín.

**No son códigos de autorización (quedan fuera):** el diseño no implementado de revisión por pares en `public/plan_peer_review.txt` (`type`, `InvitationTarget`, `redeem`, `PEER_REVIEW`, `DISABLE_RANDOM_OPTIONS` no existen en `src/`), los PIN de `DemoExpiredModal.vue`, los QR de grupos y la credencial `ADM001`.

## 3. Hallazgos que motivan el cambio

- Un código de registro de estudiantes puede usarse hoy para desbloquear evidencias, descargos, grupos o notas: **no hay aislamiento entre propósitos**.
- `GET /invitations` solo tiene `@Auth()` (`invitations.controller.ts:35-39`): cualquier usuario autenticado puede consultar códigos por filtro, y ese endpoint es la "validación" usada por el frontend.
- `expirationDate` es `string` y en la BD de desarrollo conviven formatos `YYYY-MM-DD` e ISO con `Z` (datos que se eliminan); se compara contra reloj del servidor solo en 3 de los 8 usos.
- Los códigos de evidencia (usos 3 y 4) no se consumen: sirven repetidamente hasta que expiran o se desactivan.
- En el uso 1 el código queda en claro en `localStorage` del navegador y se revalida en cada pregunta (`PreguntaView.vue:358-410`), por lo que no basta con invalidarlo: hace falta un permiso derivado para seguir respondiendo.
- El panel genera códigos "en lote" sin propósito declarado, por lo que un mismo lote alimenta todos los flujos.
- No existe `createdBy`: `GET /invitations` y el panel pueden mostrar códigos de otros usuarios, y `PATCH /invitations/:id` solo valida el instituto (`invitations.service.ts:136-143`), así que cualquier usuario con rol podría desactivar o reactivar un código ajeno.
- Los usos 1, 3 y 4 no consumen el código; para cumplir la regla de un solo uso hay que añadir consumo atómico también en la validación que hoy es solo de lectura.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `pandora-nest/src/modules/invitations/invitation.entity.ts` | Nuevas columnas `scope`, `createdBy` (FK a `User`, dueño de la autorización), `usedAt` (fecha de consumo) y `targetId` (nullable: quiz/actividad/grupo/observación). |
| `dto/create-invitation.dto.ts`, `update-invitation.dto.ts`, `query-invitation.dto.ts` | `scope` obligatorio con validación de enum; `createdBy` nunca se recibe del cliente (se toma del usuario autenticado); filtro por usuario para admin. |
| `invitations.service.ts` / `invitations.controller.ts` | Consumo centralizado por alcance, filtro por creador salvo admin, guard de propiedad con excepción de admin en `PATCH`/`DELETE` y endpoint de reactivación. |
| `users.service.ts` (altas, actualización, grupos) | Sustituir las 3 validaciones inline por la validación con alcance. |
| `activity-evidences.service.ts` | Sustituir las 2 validaciones inline (subida y borrado). |
| `observations.service.ts` | Sustituir `validarCodigoAutorizacion` conservando la comprobación de instituto. |
| `CuestionarioView.vue`, `PreguntaView.vue` | Enviar/validar `scope=fixed_option_order`. |
| `EvidenceUploader.vue`, `ObservadorPage.vue` | Enviar/validar `scope=evidence_*` y `scope=observation_appeal`. |
| `RegistroPage.vue`, `UpdateUser.vue`, `PerfilGrupoPage.vue` | Enviar `scope=student_registration`, `institute_reassign`, `group_join`. |
| `AutorizacionesPage.vue` | Selector de alcance, columna y filtro; los no-admin ven solo sus códigos sin filtros de usuario; el admin ve el selector de docente/director/coordinador y las acciones sobre el usuario elegido. |
| `NotasPage.vue` / vistas de informes | Nuevo desbloqueo `grades_report_unlock` (punto de entrada por definir). |
| Módulo nuevo `pandora-nest/src/modules/fixed-order-grants/` | Tabla `FixedOrderGrant` (usuario + cuestionario + vigencia) consultada por `PreguntaView.vue` en cada pregunta; `localStorage` solo guarda el `grantId`. |
| `globalService.js` | `esAdmin()` incluye a director, así que se agrega `esSuperAdmin()` (`rol === 'admin'`) para mostrar los filtros; matriz de roles por alcance en coordinación con el plan 21. |

## 5. Plan de trabajo

1. **Contrato de datos y migración (sin datos legados)**
   1. Agregar a `Invitation`: `scope` (string/enum, obligatorio), `createdBy` (FK a `User`, dueño de la autorización, obligatorio), `usedAt` (fecha de consumo, nullable) y `targetId` (nullable; identifica quiz/actividad/grupo/observación).
   2. **Limpieza previa:** eliminar todas las filas actuales de `invitation` (~56), ya que no hay clases en curso; así no hacen falta backfill ni alcances genéricos. Revisar `ormconfig.ts` antes de apoyarse en `synchronize`.
   3. DTOs: `scope` obligatorio en alta con `IsIn` del catálogo; `createdBy` **nunca** se recibe en el body (se toma de `@User()`); `targetId` opcional en alta; filtro `scope` en `QueryInvitationDto` y filtro por creador según el usuario (admin puede filtrar por otro usuario).
   4. Cada código nace con alcance y dueño explícitos; no hay código sin alcance ni comodín de transición.

2. **Catálogo de alcances y reglas por alcance**

   | Alcance | Propósito | Generación permitida (backend) | Consumo |
   |---|---|---|---|
   | `fixed_option_order` | Orden fijo de opciones en cuestionario | Admin, docente | Un solo uso; necesita permiso derivado para seguir respondiendo |
   | `student_registration` | Registro de estudiantes | Admin, director, coordinador | Un solo uso |
   | `evidence_upload` / `evidence_delete` | Subir/borrar intento o evidencia calificada | Admin, docente | Un solo uso (uno por operación) |
   | `observation_appeal` | Corregir descargo de observación | Admin, docente | Un solo uso; 24 h; validar instituto |
   | `group_join` | Unirse/cambiar de grupo | Admin, director, coordinador, docente | Un solo uso |
   | `institute_reassign` | Reasignar instituto al editar usuario | Admin, director | Un solo uso |
   | `grades_report_unlock` **(nuevo)** | Desbloquear notas/reportes | Admin, director, coordinador | Un solo uso; vigencia corta configurable; auditoría de cada desbloqueo |

   Regla común: al consumir, `valid=false` y `usedAt=fecha`; solo el creador o el admin pueden reactivar con nueva expiración. La expiración se comprueba en **los 8 alcances desde el primer día**. `targetId` se usa desde ahora en `fixed_option_order` (quiz) y `grades_report_unlock` (reporte), y queda nullable en los demás. Estudiantes y acudientes no figuran como generadores permitidos.

3. **Validación centralizada y consumo**
   1. Crear un único método (por ejemplo `InvitationsService.consumeCode({ code, scope, instituteId?, targetId? })`) que compruebe `exist`, `valid`, `usedAt`, `expirationDate` contra hora del servidor, instituto y coincidencia de alcance, y en la misma transacción marque `valid=false` + `usedAt`. Una consulta simple nunca consume.
   2. No hay alcance comodín: el código debe coincidir exactamente con el alcance del flujo que lo usa.
   3. Reemplazar las validaciones duplicadas: 3 en `users.service.ts`, 2 en `activity-evidences.service.ts`, 1 en `observations.service.ts` y las 4 llamadas frontend a `GET /invitations`, ahora por el endpoint que consume.
   4. Nuevo endpoint `POST /invitations/consume` (o `validate` con `consume=true`) con `@Auth()` y control de roles por alcance, que devuelva solo `{ valid, scope, expiresAt, grantId? }` sin exponer listados de códigos.
   5. Para el orden fijo: tras consumir el código se emite un **permiso derivado** con la tabla `FixedOrderGrant` (usuario + cuestionario + vigencia); `PreguntaView.vue` verifica cada pregunta contra esa tabla en lugar del código original y `localStorage` guarda solo el `grantId`. La vigencia es configurable por alcance (24 h por defecto).
   6. Mantener `GET /invitations` solo como consulta del panel: filtra por creador salvo para admin, que puede filtrar por el usuario elegido; nunca como validador público.

4. **Generación con alcance y propiedad**
   1. `POST /invitations` exige `scope`; el backend asigna siempre `createdBy = usuario autenticado` (aunque el admin esté filtrando a otro usuario), verifica que su rol pueda emitir ese alcance (admin, director, coordinador, docente) y que el instituto sea el propio. Estudiantes y acudientes reciben 403.
   2. `AutorizacionesPage.vue`: selector **Alcance** obligatorio con descripción por alcance, columna y filtro en la tabla, y generación en lote del alcance elegido.
   3. Los no-admin ven solo sus autorizaciones y **no ven los controles de filtro por usuario**; copiar, desactivar, reactivar y borrar se limitan a sus propios registros.
   4. El admin ve un filtro de **docente / director / coordinador** (con `esSuperAdmin()`, porque `esAdmin()` también incluye a director), selecciona un usuario y consulta/gestiona sus códigos. La generación siempre crea códigos a nombre del admin, nunca del usuario filtrado.
   5. Los flujos que generan código dentro de una vista (`ObservadorPage.vue`, futuro desbloqueo de notas) envían su alcance explícitamente y quedan asociados a su creador.
   6. `grades_report_unlock`: nueva acción en la vista de notas/informes que genera el código con vigencia corta, lo consume en el desbloqueo y solo puede ser reactivada por quien lo generó o por el admin.

5. **Consumo, reactivación, auditoría y concurrencia**
   1. Toda operación que use un código lo consume en la misma transacción (evitar doble uso por peticiones simultáneas) y registra `usedAt`.
   2. Reactivación: endpoint `POST /invitations/:id/reactivate` (o `PATCH` con guard) que exige `createdBy === usuario actual || rol === Role.Admin`, renueva `expirationDate` según vigencia configurable por alcance (24 h por defecto; corta para `grades_report_unlock` y `fixed_option_order`), limpia `usedAt` y deja `valid=true`, `exist=true`.
   3. Desactivar, inutilizar, borrar y copiar siguen la misma regla: creador o admin. `GET /invitations` filtra por creador salvo para admin, que puede filtrar por usuario; un no-admin no puede evadir el filtro manipulando query params.
   4. Registrar para cada alta/consumo/reactivación: fecha, creador, usuario que consume o sobre el que actúa el admin, roles, alcance, instituto, entidad destino (`targetId`) y resultado.
   5. La bitácora del plan 21 **no existe hoy**, así que se crea `InvitationAudit` dentro del módulo de invitaciones (acción, fecha, creador, actor, roles, alcance, instituto, `targetId` y resultado), con consulta restringida a admin/director/coordinador. Registra explícitamente cuando un admin consulta, inutiliza o reactiva un código ajeno.

6. **Despliegue**
   1. Fase A: borrar los códigos actuales, migrar `createdBy`/`usedAt`/`scope`, panel con filtro por creador (y filtro de usuario solo para admin) y clientes enviando el alcance obligatorio.
   2. Fase B: consumo obligatorio en los 8 flujos + permiso derivado para el orden fijo; reactivación restringida al creador o al admin.
   3. Fase C: cerrar `GET /invitations` como validador; queda únicamente como consulta del panel con filtro por dueño.
   4. No hay rollback de datos: los códigos antiguos se eliminan, por eso el despliegue se hace en un punto sin clases activas.

7. **Pruebas**
   1. Código válido de otro alcance es rechazado; no existe alcance comodín.
   2. Código expirado rechazado en **los 8 flujos** (incluye registro, grupos y reasignación de instituto, que hoy no lo comprueban).
   3. **Todo** código se inutiliza tras el primer uso: se rechaza el segundo intento en los 8 flujos; el orden fijo sigue funcionando en preguntas posteriores gracias al permiso derivado.
   4. Un no-admin ve solo sus autorizaciones y no ve los controles de filtro; `GET`/`PATCH`/`DELETE`/reactivación de un código ajeno devuelve 403/404 aunque manipule query params.
   5. El admin filtra por docente/director/coordinador, ve sus códigos y puede inutilizarlos o reactivarlos; un docente, director o coordinador **no** puede hacerlo sobre códigos ajenos.
   6. Tras reactivar (por creador o admin) el código vuelve a funcionar con nueva expiración y `usedAt` limpio.
   7. Estudiantes y acudientes no pueden crear códigos: `POST /invitations` y la ruta del panel devuelven 403.
   8. Código de otro instituto rechazado; roles no autorizados no pueden emitir el alcance.
   9. Panel muestra, filtra y copia el alcance; la generación en lote usa el alcance seleccionado.
   10. Revisión visual en **light, dark y móvil ~360 px** según los requisitos obligatorios del índice.

8. **Coordinación con otros planes**
   1. Plan 21: centralizar la matriz `puede(modulo, accion)` y los roles por alcance.
   2. Plan 11 y planes 02–05: conectar `grades_report_unlock` con evaluaciones, informes y sabana de notas.
   3. `public/plan_peer_review.txt`: solo como referencia de diseño; su implementación queda para otro plan.

## 6. Criterios de aceptación

- No queda ningún código antiguo: cada autorización nace con un alcance explícito y un creador.
- Un código emitido para un alcance no desbloquea ningún otro flujo.
- Un código deja de servir inmediatamente después de usarse, en los 8 flujos, y solo su creador o el admin pueden reactivarlo con nueva vigencia.
- Cada usuario no-admin ve y administra únicamente sus autorizaciones, sin controles de filtro de usuario; el admin puede filtrar por docente/director/coordinador, ver sus códigos, inutilizarlos y reactivarlos, pero no los de otros admins. El backend lo garantiza aunque se manipulen los parámetros de la API.
- El admin crea siempre códigos a su propio nombre, incluso cuando está filtrando a otro usuario.
- Estudiantes y acudientes no pueden generar autorizaciones.
- Existe una única validación backend usada por los 8 consumidores, con expiración, instituto y alcance comprobados de forma uniforme.
- La expiración se aplica a los 8 alcances desde el primer día, incluidos registro de estudiantes, cambio de grupo y reasignación de instituto.
- `targetId` se persiste cuando aplica y la bitácora registra cada desbloqueo de notas/reportes.
- La reactivación usa la vigencia configurable por alcance (24 h por defecto) y el orden fijo se sostiene con la tabla `FixedOrderGrant`.
- El panel permite ver y filtrar por alcance y genera códigos de notas/reportes sin alterar los flujos existentes.
- Las pruebas por rol, propiedad, expiración y un solo uso pasan, además de la revisión light/dark/móvil.

## 7. Decisiones

**Cerradas durante la revisión del plan:**

- El admin crea siempre sus propios códigos; sobre los códigos de docentes/directores/coordinadores solo consulta y gestiona (inutilizar/reactivar), nunca crea en su nombre. El admin puede emitir los 8 alcances, incluidos los que operativamente usa el docente; backend y generador comparten esa matriz de roles.
- El filtro de usuario incluye solo docentes, directores y coordinadores; no incluye a otros admins.
- El helper de frontend para el filtro se llama `esSuperAdmin()` (`rol === 'admin'`), porque `esAdmin()` también incluye a director.

**Cerradas al iniciar la implementación (chat del plan 22):**

- El alcance nuevo se llama y se envía como `grades_report_unlock`; desbloquea notas e informes (NotasPage y planes 02–05).
- La vigencia de la reactivación es configurable por alcance, con 24 h por defecto y vigencia corta para `grades_report_unlock` y `fixed_option_order`.
- El permiso derivado del orden fijo es la tabla `FixedOrderGrant` (usuario + cuestionario + vigencia); `localStorage` guarda solo el `grantId`.
- La expiración se aplica en los 8 alcances desde el primer día, incluidos registro de estudiantes, cambio de grupo y reasignación de instituto.
- `targetId` se agrega ya como columna nullable y se usa en `fixed_option_order` y `grades_report_unlock` (auditoría por entidad destino).
- `grades_report_unlock` lo generan admin, director y coordinador, y cada desbloqueo queda registrado en la bitácora.
- Se mantiene `GET /invitations` para el panel: el servidor fuerza el filtro por creador y el admin puede filtrar por usuario (nunca otros admins).
- No hay bitácora persistida del plan 21: se implementa `InvitationAudit` en el módulo de invitaciones y su consulta queda para admin/director/coordinador.
- El esquema no se migra al arrancar la app: se agrega una migración TypeORM que borra las 56 filas actuales y crea `scope`, `createdBy`, `usedAt` y `targetId`; se ejecuta con `npm run migration:run` antes de desplegar.

## 8. Fuera de alcance

- Rehacer el modelo de usuarios, el sistema de autenticación o la matriz general de roles (plan 21).
- Implementar revisión por pares o los PIN de demo; ninguno usa `Invitation`.
- Cambiar el diseño visual actual más allá de los controles necesarios para elegir y mostrar el alcance.
