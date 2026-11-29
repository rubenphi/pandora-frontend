# Plan de trabajo — Informes académicos por periodo

- **Origen:** ColegiosOnline `informes.php`
- **Estado:** Por implementar
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `src/views/InformesPeriodoPage.vue`, ruta `/admin/informes`
- **Dependencia clave:** Plan 22 (`22-alcances-codigos-autorizacion.md`) — alcance `grades_report_unlock`, ya implementado en local (sin commitear) en frontend y backend.

## 1. Descripción

Gestión de informes académicos por periodo en Pandora, con dos artefactos diferenciados:

1. **Planilla interna / reporte de promedios** (docente, desde `/notas`): snapshot bajo demanda con la **nota general/promedio por estudiante**. Es la fuente para generar boletines individuales tomando promedios de todas las asignaturas. Alternativa interna al Excel para plataforma externa. **No es el boletín oficial**.
2. **Informe oficial / boletín por periodo** (coordinación): PDF oficial por estudiante, generado bajo demanda o automáticamente por regla de cierre. Es el artefacto que bloquea la edición de notas en `/notas`.

No hay generación en tiempo real al registrar notas. No hay versionado: siempre cuenta el **último** informe/planilla generado. No se borra el informe oficial: siempre debe existir uno actual.

## 2. Decisiones cerradas

- **Generación PDF:** bajo demanda. No se genera al guardar notas.
- **Versionado:** no; solo el **último** informe generado por estudiante/periodo.
- **Correos:** **fuera de alcance en esta fase**. No UI, no API, no envío, no criterios de aceptación de correo.
- **Contenido del boletín:** basado en el `INFORME VALORATIVO` real verificado:
  - Cabecera: institución, sede, estudiante, grado, código, documento, periodo y fecha.
  - Tabla por área/asignatura: `P1`, `P2`, `Fall` (fallas), `IHS`, `Nota`, `Desempeño` (`BAJO/BÁSICO/ALTO/SUPERIOR`) y juicios/descriptores cualitativos por área.
  - Pie: `PUESTO DEL ALUMNO`, `PROMEDIO DEL ALUMNO`, `LLEGADAS TARDE`.
  - `OBSERVACIONES`: **se deja en blanco** para anotación física/manual ante error humano; no se edita digitalmente en este módulo.
  - Escala de desempeño nacional, firma de rectoría/director de grado, sitio web con clave de acceso y QR.
- **Reporte interno docente:** desde `/notas`, el docente puede generar/guardar una planilla interna con promedio general por estudiante. Puede corregir y reenviar las veces que necesite **antes de la fecha de cierre** o **antes de que coordinación haya generado los informes oficiales**.
- **Fecha límite:** definida por **institución y periodo**. Cada periodo tiene su fecha límite de entrega de planilla. **Todos los docentes la pueden ver en `/notas`**. Si ya venció, **no se pueden enviar planillas de promedios**.
- **Bloqueo de `/notas`:** lo dispara la **generación/publicación del informe oficial del periodo** por coordinación/admin/rector. No lo dispara la planilla interna del docente.
- **Excepción al bloqueo:** solo coordinador puede modificar directamente, o alguien con autorización creada por admin/coordinador mediante código `grades_report_unlock` (patrón Plan 22, un solo uso, vigencia corta configurable, auditoría). Con código válido el docente puede: modificar nota, enviar planilla de promedios de nuevo; se actualiza automáticamente el snapshot y se generan los PDF.
- **Edición de snapshot por coordinación:** el coordinador puede editar el **snapshot/promedio del reporte**; el docente lleva el registro de la nota aparte. Si no coinciden, el docente debe ver una **advertencia no tipo `alert`** (inline/banner/indicador visual) para que docente y coordinador se pongan de acuerdo.
- **Regeneración tras cierre:** pueden intervenir **coordinador, director/rector o administrador**. No se borra el informe. Flujo ideal: docente corrige la nota en `/notas` y envía nuevamente el reporte de promedios con compañía/permiso del coordinador. El coordinador puede editar el promedio errado del reporte, pero el camino preferido es corregir la fuente en `/notas` y regenerar.
- **Consulta/descarga:** el docente puede consultar y descargar el boletín generado, pero **no regenerar uno existente**.
- **Auto-generación por cierre:** si el sistema detecta que ya llegó la fecha de cierre y no hay PDFs generados, los genera automáticamente en `uploads/informes/{{year}}/{{coursename-id}}/{{periodoName-id}}`. Ruta no accesible directamente por usuarios; solo se accede por la sección de informes. Agregar link en `/panel/`.

## 3. Flujo funcional

1. **Configuración de cierre**: coordinación/admin/rector define fecha límite por institución y periodo. Visible para docentes en `/notas`.
2. **Captura de notas**: docente registra/califica en `/notas` normalmente mientras no haya bloqueo.
3. **Planilla interna**: docente genera/guarda reporte de promedios (snapshot por estudiante) bajo demanda. Puede reenviar antes de fecha límite y antes de generación oficial.
4. **Generación oficial**: coordinación genera/publica informe oficial del periodo. Se crean PDFs por estudiante (último vigente). Esta acción bloquea edición en `/notas`.
5. **Consulta**: docente/roles autorizados consultan y descargan boletines desde la sección de informes; no acceso directo a filesystem.
6. **Cierre vencido sin PDFs**: sistema detecta fecha vencida y ausencia de PDFs; genera automáticamente los faltantes en la ruta interna.
7. **Corrección post-cierre**: con rol coordinador/admin/rector o código `grades_report_unlock`, se corrige nota/snapshot; se reenvía planilla de promedios; se actualiza snapshot y se regeneran PDFs. No se borra el informe anterior, se reemplaza por el último.
8. **Inconsistencia**: si promedio en `/notas` difiere del snapshot/reportado, mostrar advertencia visual no intrusiva.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/NotasPage.vue` | Entrada docente: ver fecha límite, generar/enviar planilla interna, advertencia de inconsistencia, bloqueo de edición, flujo de autorización `grades_report_unlock`. Ya tiene acciones de reporte/planilla; debe alinearse con el nuevo modelo. |
| `src/views/PanelPage.vue` | Agregar acceso a sección de informes. |
| `src/router/index.js` | Ruta `/admin/informes` con guard apropiado; mantener coherencia con guards existentes. |
| `src/globalService.js` | Roles: `adminOprofesor()`, `adminOdirectivo()`, `esAdmin()`, `esSuperAdmin()` (Plan 22). Definir matriz de acceso para consulta/generación/corrección. |
| `src/utils/invitationScopes.js` | Ya contiene `grades_report_unlock`; reutilizar, no duplicar. |
| `src/views/AutorizacionesPage.vue` / Plan 22 | Patrón y backend de códigos de autorización ya implementado en local; reutilizar alcance `grades_report_unlock`. |
| `src/components/GeneradorPlanilla.vue` | Actualmente orientado a planilla externa/plataforma. Evaluar si se reutiliza/adapta para planilla interna de promedios o se separa. |
| `PrintableStudentList.vue`, `PrintableStudentSheet.vue`, `PrintableStudentQr.vue` | Patrones de impresión/PDF institucional. |
| `pandora-nest/src/modules/grades/*` | Fuente de notas; hoy no bloquea por cierre de informe. Requiere regla de bloqueo y validación por autorización/rol. |
| `pandora-nest/src/modules/periods/*` | Periodos por institución; candidato natural para fecha límite por institución-periodo (o entidad asociada). |
| `pandora-nest/src/modules/invitations/*` | Ya implementa `consumeCode`, `checkCode`, `InvitationAudit`, `FixedOrderGrant`, scope `grades_report_unlock`. Reutilizar. |
| `pandora-nest/src/modules/files/*` | Storage en `uploads` persistente; hoy sirve `/files/uploads/:name`. Para informes se requiere acceso autenticado/no público directo. |
| `jspdf` / `html2pdf.js` / `xlsx-js-style` | Capacidades existentes en frontend; decidir generación backend vs frontend+almacenamiento seguro según arquitectura de Fase 2. |

## 5. Modelo de datos propuesto (Fase 2, a validar)

> Borrador técnico para implementación; ajustar tras descubrimiento.

1. **Configuración de fecha límite por periodo**
   - Alcance: institución + periodo (+ año escolar si aplica).
   - Campos: `instituteId`, `periodId`, `year`, `deadlineAt`, `createdBy`, `updatedAt`.
   - Visible a todos los docentes; editable por coordinación/admin/rector.

2. **Snapshot / planilla interna de promedios**
   - Identifica: institución, curso, periodo, año, docente/generador, fecha envío/generación.
   - Detalle por estudiante: promedio general reportado, origen/datos de cálculo, estado.
   - Es la fuente para generar boletines. Reenviable antes de cierre/vencimiento; tras cierre solo con autorización/regla.

3. **Informe oficial por estudiante-periodo (último vigente)**
   - Identifica: estudiante, curso, periodo, año, estado, fecha generación, generado por, ruta/archivo PDF, hash/tamaño opcional.
   - No versiones; regenerar reemplaza archivo/metadata del último.
   - Sin borrado.

4. **Auditoría**
   - Eventos: configurar fecha límite, enviar planilla interna, generar oficial, auto-generar por cierre, descargar/visualizar, corregir snapshot, consumir autorización, regenerar PDF.
   - Registrar actor, rol, fecha, entidad destino, resultado.

5. **Autorización de desbloqueo**
   - Reutilizar `Invitation` + `InvitationAudit` Plan 22 con scope `grades_report_unlock`.
   - Definir `targetId`/metadata de alcance (curso/periodo/área/docente) en Fase 2 para evitar desbloqueos demasiado amplios.

## 6. Reglas de negocio y permisos

| Acción | Docente | Coordinador | Director/Rector | Admin |
|---|---|---|---|---|
| Ver fecha límite en `/notas` | Sí | Sí | Sí | Sí |
| Configurar fecha límite (inst/periodo) | No | Sí | Sí | Sí |
| Generar/enviar planilla interna antes de vencimiento/cierre | Sí | Sí | Sí | Sí |
| Enviar planilla interna tras vencimiento | No | No, salvo flujo definido | No, salvo flujo definido | No, salvo flujo definido |
| Generar/publicar informe oficial del periodo | A definir (propuesto: coordinación/admin/rector) | Sí | Sí | Sí |
| Consultar/descargar boletín generado | Sí (según alcance) | Sí | Sí | Sí |
| Regenerar boletín existente manualmente | No | Sí | Sí | Sí |
| Editar notas en `/notas` con periodo bloqueado | No, salvo `grades_report_unlock` | Sí | Sí | Sí |
| Editar snapshot/promedio del reporte | No | Sí | Sí | Sí |
| Borrar informe oficial | No | No | No | No |

> La matriz fina por alcance (institución/curso/área) se cierra en Fase 1/2 con el código real.

## 7. Criterios de aceptación

- El docente puede generar/guardar planilla interna de promedios bajo demanda desde `/notas`; no genera boletín oficial.
- La fecha límite por institución-periodo es visible para todos los docentes en `/notas`.
- Si la fecha límite venció, no se puede enviar planilla de promedios.
- La generación/publicación del informe oficial bloquea la edición de notas en `/notas`; la planilla interna no bloquea.
- El docente puede consultar y descargar boletines generados; no puede regenerar uno existente.
- No existe borrado de informe oficial; la regeneración reemplaza el último PDF/metadata.
- Si llega la fecha de cierre y no hay PDFs generados, el sistema los genera automáticamente en `uploads/informes/{{year}}/{{coursename-id}}/{{periodoName-id}}`.
- Los PDFs no son accesibles por ruta pública directa; solo por sección de informes autorizada. `/panel/` incluye el enlace.
- Con código `grades_report_unlock` válido, el docente puede modificar nota y reenviar planilla de promedios; se actualiza snapshot y se regeneran PDFs; la acción queda auditada.
- El coordinador/director/rector/admin puede intervenir tras cierre según reglas definidas.
- Si el promedio del snapshot/reporte no coincide con el promedio en `/notas`, se muestra advertencia visual no tipo `alert`.
- `OBSERVACIONES` del boletín sale en blanco.
- No se implementa envío de correos.
- La vista cumple requisitos del índice: estilos `qz-`, light/dark y móvil ~360 px.

## 8. Plan de implementación

1. **Fase 0 — Alineación documental** *(este archivo)*
   - Actualizar plan con decisiones cerradas y dependencias.
2. **Fase 1 — Descubrimiento técnico**
   - Confirmar estado real Plan 22 en local (no pisar cambios sin commitear).
   - Mapear guardado de notas, periodos, files/uploads, PDF, rutas, panel y permisos.
3. **Fase 2 — Diseño técnico**
   - Definir esquema DB, DTOs, endpoints, permisos, storage seguro, idempotencia de auto-generación.
4. **Fase 3 — Backend**
   - Fecha límite, snapshot, informe oficial, bloqueo grades, autorización `grades_report_unlock`, descarga segura, auto-generación.
5. **Fase 4 — Frontend `/notas`**
   - Fecha límite, estado bloqueado, advertencia de inconsistencia, envío planilla interna, flujo autorización.
6. **Fase 5 — Frontend informes/panel**
   - Vista `/admin/informes`, consulta/descarga, estados/faltantes, link en panel.
7. **Fase 6 — PDF/storage**
   - Plantilla INFORME VALORATIVO, último PDF vigente, ruta interna, QR/clave si aplica.
8. **Fase 7 — QA**
   - Permisos, bloqueo, vencimiento, autorización, regeneración, auto-generación, discrepancia, light/dark/móvil.

## 9. Hallazgos iniciales de Fase 1 (descubrimiento rápido)

> Inspección inicial de repos locales; confirmar antes de codificar.

- **Cambios locales existentes**: ambos repos tienen trabajo sin commitear relacionado con Plan 22 (`grades_report_unlock`, invitations, `NotasPage.vue`, `PanelPage.vue`, etc.). No sobrescribir.
- **Plan 22 ya presente en código local**:
  - Backend: `InvitationScope.GradesReportUnlock`, `consumeCode/consumeOrFail/checkCode`, `InvitationAudit`, `FixedOrderGrant`, DTO `consume-invitation.dto.ts`, migración `1795968000000-AddInvitationScopes.ts`.
  - Frontend: `src/utils/invitationScopes.js`, `NotasPage.vue` ya tiene botones/handlers para generar y consumir código `grades_report_unlock`; actualmente `reportesDesbloqueados` es solo estado local y no hay bloqueo backend de notas.
- **Grades**: `GradesService.create/update` no valida cierre por informe oficial ni autorización. `Grade` entity no tiene relación con informe/snapshot.
- **Periods**: `Period` entity solo tiene `id`, `name`, `exist`, `institute`, timestamps; sin fecha límite. DTOs/service/controller tampoco la exponen.
- **Router/Panel**: no existe `/admin/informes`; `PanelPage.vue` no tiene tarjeta de informes.
- **Files/storage**: `FilesService` usa `getUploadsDir()` (`pandora_storage/uploads` en persistente) y expone `/files/uploads/:name`. Sirve archivos por nombre; para informes se necesita ruta autenticada y no pública/directa por convención de URL.
- **PDF actual**: `NotasPage.vue` ya genera reportes PDF en cliente (jsPDF + zip). `GeneradorPlanilla.vue` genera planilla para plataforma externa. Hay que separar claramente planilla interna, informe oficial y paquete/reportes existentes.

## 10. Pendientes técnicos a resolver en Fase 2

- Definir el trigger exacto de “generación/publicación del informe oficial del periodo” y su alcance (curso/periodo/institución/área).
- Definir dónde persiste la fecha límite (extender `Period`, tabla `period_deadlines`, o config por año/instituto-periodo).
- Definir formato seguro de carpeta: `{{year}}/{{coursename-id}}/{{periodoName-id}}` debe sanitizarse para Windows/Linux.
- Definir mecanismo de auto-generación idempotente al vencer cierre (job/cron, hook en consulta, o ambos).
- Definir estrategia PDF: generación en backend para guardar en `uploads/informes/...` o frontend genera y backend almacena; debe quedar archivo servidor-side.
- Definir endpoint seguro de descarga/visualización con autorización por rol y alcance.
- Definir cómo representar “snapshot editable por coordinador” sin romper la fuente de verdad de `/notas`, y cómo auditar discrepancias.
- Definir alcance del código `grades_report_unlock` con `targetId`/metadata (curso+periodo+año) para evitar desbloqueo global.

## 11. Fuera de alcance

- Envío de correos / sistema de correos (plan 17).
- Cálculo del reporte anual/promedios anuales (plan 03), salvo referencias.
- Borrado de informes oficiales.
- Edición digital del campo `OBSERVACIONES` del boletín en esta fase.
- Cambiar el modelo general de roles/permisos más allá de lo necesario para Plan 02 (Plan 21/22 ya cubren base).
