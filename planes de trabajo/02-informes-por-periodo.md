# Plan de trabajo — Informes académicos por periodo

- **Origen:** ColegiosOnline `informes.php`
- **Estado:** En cierre — solución funcional implementada; pendientes ajustes menores de interfaz y QA visual final. No se marca `Implementado` hasta cerrar ese QA.
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `src/views/InformesPeriodoPage.vue`, ruta `/admin/informes`
- **Dependencia clave:** Plan 22 (`22-alcances-codigos-autorizacion.md`) — alcance `grades_report_unlock`, ya implementado en local (sin commitear) en frontend y backend.
- **Relación con el plan 25:** el boletín usa la identidad institucional configurable (logo, color, marca de agua) y **no incluye QR**; ver `25-personalizacion-educativa.md`.
- **Relación con el plan 26:** el rediseño moderno del boletín ya está aplicado en código (ondas, dos columnas, badges, tabla sin enrejado, KPIs, escala horizontal y firmas); ver `26-rediseno-moderno-informe-notas.md`. Su estado documental se cerrará junto con el QA visual.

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
  - Escala de desempeño nacional, firma de rectoría/director de grado, sitio web y clave de acceso como texto plano. Sin QR (plan 25).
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
- El PDF del boletín no contiene QR ni la leyenda *“Scanee el Código para Más Información”*: se retira el bloque QR de `PeriodReportsService.buildPdf()` en `pandora-nest` (`QRCode.toDataURL`, `doc.addImage`, rectángulo y texto) y, si la dependencia `qrcode` queda sin uso, se retira de `package.json`.
- El boletín aplica la identidad institucional configurada en el plan 25 (logo, color, marca de agua y firmas); sin configuración, usa el nombre de la institución y la paleta actual.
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
   - Plantilla INFORME VALORATIVO, último PDF vigente, ruta interna, personalización del plan 25.
   - Retirar el bloque QR y la leyenda de `period-reports.service.ts` (y la dependencia `qrcode` si queda sin uso). Éste es el plan responsable de esa eliminación.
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

## 12. Anexo — Ajustes heredados del chat del plan 22 (entrega al agente del plan 02)

> **Este anexo es aditivo.** No reemplaza ni reescribe las secciones anteriores; solo deja registrado, para el agente que continúe el plan 02, lo que se acordó en el chat del plan 22 y el proceso que debe seguir. Si alguna línea anterior incorporada por otro agente coincide con este anexo, se mantiene; este anexo es la referencia para la entrega.

### 12.1 Contexto

- Los ajustes de identidad institucional y retirada de QR se trataron en el chat del plan 22, pero **pertenecen al plan 02** porque afectan directamente el boletín oficial generado por `PeriodReportsService`.
- El detalle técnico completo está en `25-personalizacion-educativa.md`. Aquí solo se condensa lo que el agente del plan 02 debe ejecutar/verificar.
- En este chat **no se modificó código de producción**: se creó el plan 25 y se alinearon documentos. El usuario indica que el proceso de creación del módulo de personalización ya se realizó; por eso el agente debe **verificar lo existente antes de rehacerlo**.

### 12.2 Ajustes acordados

1. **Sin QR en documentos para acudientes.** El boletín no debe contener el bloque QR ni la leyenda *“Scanee el Código para Más Información”*. En `pandora-nest/src/modules/period-reports/period-reports.service.ts` están el `import QRCode from 'qrcode'`, `qrX`, el rectángulo, `QRCode.toDataURL`, `doc.addImage` y el `doc.text(...)`. Si `qrcode` no se usa en otro lugar del backend, se retira de `package.json`.
2. **QR interno sí se conserva.** `QrPreguntas.vue`, `PrintableStudentQr.vue`, el escáner de asistencia y OMR son herramientas de aula (plan 20); no se eliminan y nunca se incrustan en boletines.
3. **Personalización educativa (plan 25).** El boletín debe consumir la configuración institucional: logo, color institucional, marca de agua, firmas y textos de cabecera/pie (sitio web y clave como texto plano). Todo local/offline: sin CDN, fuentes remotas ni validación online. Sin configuración, se mantiene el fallback actual (nombre de institución + paleta `qz-`).
4. **Aislamiento por institución.** La identidad se resuelve desde la institución del curso del informe; un curso de la institución A nunca usa la identidad de la B.
5. **Auditoría.** Los cambios de identidad quedan registrados como `BRANDING_UPDATED` (actor, rol, institución, campos, fecha), con el patrón de `PeriodReportAudit`.
6. **Nota operativa verificada en este chat:** las inasistencias del informe se filtran por `lesson.periodId === periodId` del informe en `AttendanceService.getPeriodSummary()`. Si se toma asistencia en una lección del Periodo 4 y se genera el boletín del Periodo 1, `Fall` sale vacío y `LLEGADAS TARDE: -` con el aviso *“Sin sesiones de clase registradas en el periodo para este curso”*. No es un bug: al verificar, seleccionar el **periodo de la lección** antes de regenerar.

### 12.3 Proceso a seguir para el agente del plan 02

1. **Leer primero** `25-personalizacion-educativa.md` y este anexo. No volver a decidir lo que ya está cerrado aquí.
2. **Auditar el estado real del repositorio** antes de escribir código:
   - ¿Sigue presente el bloque QR en `PeriodReportsService.buildPdf()`?
   - ¿Existe ya `brandingConfig` en `Institute` / DTOs / migración?
   - ¿Existe ya `PersonalizacionPage.vue`, el helper de branding y los assets en `uploads/branding/{instituteId}/`?
   - Si el módulo de personalización ya fue creado en otro chat, **consumirlo**; no duplicarlo.
3. **Backend del boletín:**
   - Quitar el QR y su leyenda de `buildPdf()`; retirar `qrcode` si queda sin uso.
   - Resolver la institución desde `course.institute` y pasar la configuración de branding al constructor del PDF.
   - Aplicar logo/color/marca de agua/firmas/textos en cabecera, tabla, resumen y pie. Mantener `OBSERVACIONES` en blanco y respetar el fallback sin configuración.
   - Verificar que el PDF siga guardándose en `uploads/informes/...` y descargándose por el endpoint autenticado.
4. **Frontend:** confirmar que `/admin/informes` sigue generando/descargando el PDF correcto y que la vista de personalización (si ya existe) permite previsualizar el mismo resultado. No reintroducir QR ni enlaces de validación pública.
5. **Asistencia:** al probar `Fall` y `LLEGADAS TARDE`, generar el informe para el mismo periodo de la lección donde se tomó la asistencia (ver 12.2.6).
6. **QA obligatoria:**
   - Regenerar un boletín con inasistencia registrada y comprobar el conteo por área y por periodo.
   - Comprobar que no aparece QR ni la leyenda de escaneo.
   - Probar sin red (offline), en light/dark y a ~360 px.
   - Probar dos instituciones con identidades distintas y el fallback sin configuración.
   - Ejecutar `npm run build` en `pandora-nest` y `pandora-frontend`.
7. **Cierre:** cuando todo pase, marcar el estado del plan 02 como `Implementado` y dejar constancia de los archivos tocados. **No hacer commit ni push sin permiso explícito del usuario.**

## 13. Solución implementada hasta el momento

> Esta sección es la constancia del estado real del código. Las secciones 2, 5 y 10 siguen siendo el diseño original; donde difieran, prevalece lo descrito aquí. El módulo está funcionando, pero el plan no se marca `Implementado` hasta cerrar los detalles de interfaz y el QA visual final.

### 13.1 Arquitectura y archivos principales

Backend (`pandora-nest`):

- `src/modules/period-reports/period-reports.controller.ts`: endpoints REST autenticados.
- `src/modules/period-reports/period-reports.service.ts`: reglas de negocio, snapshots, bloqueo, autorización, generación/regeneración y construcción del PDF con `jsPDF`.
- Entidades en `src/modules/period-reports/entities/`:
  - `PeriodDeadline`: fecha límite única por `institute + period + year`.
  - `PeriodReportSheet`: snapshot por `course + period + year + area`, con estados `SUBMITTED`, `LOCKED_BY_OFFICIAL` y `REOPENED_BY_AUTH`.
  - `PeriodReportSheetStudent`: `reportedAverage`, `sourceAverage`, `editedByCoordinator`, `coordinatorEditedBy`, `coordinatorEditedAt`.
  - `PeriodOfficialReport`: último PDF vigente por `student + course + period + year`, con `filePath`, `fileName`, `generatedAt` y `sourceSheet`.
  - `PeriodReportUnlockGrant`: desbloqueo temporal por usuario con `targetId` exacto y `expiresAt`.
  - `PeriodReportAudit`: auditoría de todas las acciones del ciclo.
- `src/database/migrations/1795990000000-NormalizePeriodReportSheetArea.ts`: corrige snapshots legacy con `areaId = NULL`; `PeriodReportSheet.area` quedó no nullable.
- `src/modules/grades/grades.service.ts`: llama a `PeriodReportsService.assertCanEditGrades()` antes de crear/actualizar notas.
- `src/modules/attendance/attendance.service.ts`: también respeta el bloqueo del informe oficial.
- `src/modules/institutes/academic-config.util.ts`: resuelve `academicConfig` vigente por año y la paleta de desempeño configurada en `/admin/evaluacion`.

Frontend (`pandora-frontend`):

- `src/views/NotasPage.vue`: fecha límite, bloqueo de envío, discrepancias y flujo `grades_report_unlock`.
- `src/views/InformesPeriodoPage.vue`: consulta, generación, finalización, corrección de snapshots y descarga.
- `src/views/PersonalizacionPage.vue`: identidad institucional y vista previa del boletín.
- `src/utils/documentBranding.js`: helper de branding, marca de agua y paleta de desempeño.
- `src/router/index.js`: ruta `/admin/informes`.
- `src/views/PanelPage.vue`: acceso desde el panel.

### 13.2 Endpoints implementados

| Método | Ruta | Propósito |
|---|---|---|
| `GET` | `/period-reports/deadlines?instituteId=&year=` | Consultar fechas límite. |
| `POST` | `/period-reports/deadlines` | Configurar fecha límite (`Admin`, `Director`, `Coordinator`). |
| `GET` | `/period-reports/status?courseId=&periodId=&year=&areaId=` | Estado completo: deadline, oficial, permisos, snapshots faltantes, unlock, discrepancias y asistencia. **No genera PDFs**. |
| `POST` | `/period-reports/sheet/submit` | Enviar/reenviar planilla de promedios por área. |
| `PATCH` | `/period-reports/sheet/:sheetId/student/:studentId` | Corregir snapshot (`Admin`, `Director`, `Coordinator`). |
| `POST` | `/period-reports/generate` | Generar/regenerar informes oficiales (`Admin`, `Director`, `Coordinator`). |
| `POST` | `/period-reports/finalize` | Cierre idempotente de periodo vencido (`Admin`, `Director`, `Coordinator`). |
| `POST` | `/period-reports/unlock` | Consumir código `grades_report_unlock` y crear grant temporal. |
| `GET` | `/period-reports/:id/view` | Visualizar PDF autenticado. |
| `GET` | `/period-reports/:id/download` | Descargar PDF autenticado. |

La ruta de archivos es interna: `uploads/informes/{year}/{courseName-courseId}/{periodName-periodId}/{studentName-studentId}.pdf`. No hay acceso público directo; el servicio valida institución del usuario antes de servir el archivo y audita `REPORT_DOWNLOADED`.

### 13.3 Cómo funciona el ciclo

1. Coordinación configura la fecha límite por institución/periodo/año. `/notas` la muestra a todos los docentes.
2. El docente califica normalmente. `/notas` sigue siendo la fuente de verdad; no se generan boletines al guardar notas.
3. El docente envía desde `/notas` una planilla por **área/asignatura** con el promedio final de cada estudiante. El backend guarda:
   - `reportedAverage`: valor reportado en la planilla.
   - `sourceAverage`: nota final enviada desde `/notas` en el momento del envío. El `AVG` crudo solo se usa como fallback.
4. Si hay informe oficial o la fecha venció, el envío docente queda bloqueado (`envioPlanillaBloqueado`). Solo lo puede hacer staff, o un docente con `grades_report_unlock` vigente.
5. Coordinación genera los oficiales desde `/admin/informes`. Si faltan snapshots de asignaturas, el sistema lista asignatura y docente; con confirmación se autocrean desde las notas actuales y se auditan (`SHEET_AUTO_CREATED_BY_OFFICIAL_GENERATION`).
6. La generación crea/reemplaza el último PDF por estudiante y marca las planillas como `LOCKED_BY_OFFICIAL`. Eso bloquea la edición de notas y asistencia, salvo que haya rol staff o unlock vigente.
7. Para corregir después del cierre:
   - Camino preferido: corregir la nota en `/notas`, reenviar con staff/unlock y regenerar (`SHEET_RESENT`).
   - Alternativa: coordinación edita el snapshot (`SNAPSHOT_EDITED`).
   - Ambos caminos regeneran el PDF vigente; no se borra el informe oficial.
8. `GET /status` calcula `pendingOfficialGeneration = deadlinePassed && !hasOfficial && missingSubjectSnapshots.length === 0`. El botón **Finalizar periodo** llama a `/finalize`, que es idempotente y solo genera si aún no hay oficial.
9. Las discrepancias se muestran inline en `/notas`: el backend compara `reportedAverage` contra `sourceAverage` (tolerancia `0.01`) y el frontend compara en vivo contra la nota final mostrada (tolerancia `0.05`).

### 13.4 Desbloqueo `grades_report_unlock`

- Se reutiliza el Plan 22; no hay mecanismo paralelo.
- `targetId` exacto: `report-lock:{instituteId}:{courseId}:{periodId}:{year}`.
- El código es de un solo uso; al consumirse crea un `PeriodReportUnlockGrant` con vigencia de **2 horas** y `active = true`.
- Los permisos se validan en backend (`assertCanEditGrades` / `assertCanEditReportData`) y en el frontend (`reportUnlockTargetId`, `expirationForScope`).
- Auditoría: `UNLOCK_BY_AUTH` con `targetId`, `grant.id`, actor, rol e institución.

### 13.5 Asistencia y promedios

- `AttendanceService.getPeriodSummary()` filtra por `lesson.periodId === periodId` del informe.
- `Fall` = `COUNT(*)` de registros `late` por área/sesión; `excused` no cuenta.
- `IHS` sale de `CourseAreaWeeklyHours`.
- Si el periodo del informe no coincide con el de la lección: `Fall` vacío y `LLEGADAS TARDE: -`, con el aviso *“Sin sesiones de clase registradas en el periodo para este curso”*. No es un bug.
- `PUESTO DEL ALUMNO` se calcula en `generateReports()` con promedio simple de snapshots por área y se pasa `place` / `totalStudents` al PDF.

### 13.6 PDF / boletín (Plan 26)

- Layout heredado: `Primer Informe`, 5 columnas `ÁREAS / ASIGNATURAS`, `Fall`, `IHS`, `Nota`, `Desempeño`; sin `P1/P2`; `Página: 1 de 1`.
- Diseño moderno: ondas vectoriales superiores e inferiores, dos columnas (estudiante vs. datos del informe), badges, tabla sin enrejado, KPIs, escala MEN horizontal y firmas.
- `Sede` usa `course.sede?.name` con fallback a `branding.config.municipality`.
- `Documento` queda vacío en la práctica: `User` solo declara `code`, no `document`/`documento`.
- `OBSERVACIONES` se deja en blanco; descriptores cualitativos quedan como placeholder, sin inventar texto.
- Marca de agua: una sola instancia centrada; `scale` = alto visual sobre la página (`1` = todo el alto); conserva proporción, rotación y opacidad; `repeat` se conserva en config/DTO pero no se renderiza.
- Colores de desempeño: se leen de `institute.academicConfig.performanceLevels.<nivel>.color`, respetando `historyByYear` y el año; el PDF y la vista previa usan los mismos hex. El texto se elige automáticamente entre blanco y negro por contraste.
- Color institucional: se conserva siempre; si tiene poco contraste, se cambia el color del texto, no el color elegido.
- Sin QR ni leyenda de escaneo. La dependencia `qrcode` se retiró de `package.json`.

### 13.7 Vista previa de personalización

- Usa datos de ejemplo, no reales: **Pedro Perez Perez**, **TI 1011011011 · Cód: 1011011011**.
- Carga `GET /institutes/:id` para tomar `academicConfig` real, además del branding.
- Ondas superiores ajustadas a la escala del PDF: `32px` / `20px` de alto en una página de `420px`, con recorte que empieza en `30%` / `36%` del ancho para dejar el logo sobre blanco.
- Píldoras centradas con `inline-flex`, `align-items: center`, `justify-content: center` y `line-height: 1`.
- Light/dark real vía `:root[data-theme="dark"]`; estilos `qz-*`; sin colores literales en los componentes nuevos.

### 13.8 Auditoría registrada

`DEADLINE_SET`, `UNLOCK_BY_AUTH`, `SHEET_SUBMITTED`, `SNAPSHOT_EDITED`, `SHEET_AUTO_CREATED_BY_OFFICIAL_GENERATION`, `OFFICIAL_GENERATED`, `OFFICIAL_REGENERATED`, `OFFICIAL_AUTO_GENERATED`, `REPORT_DOWNLOADED` y `ATTENDANCE_SESSION_SAVED`. Cada evento guarda actor, rol, institución/curso/periodo/año, `targetId` y detalle cuando aplica.

### 13.9 QA ya ejecutado y pendiente

Ejecutado sin builds completos (el usuario tiene `-watch` activo):

- `npx tsc --noEmit` limpio en `pandora-nest`.
- Suite Jest `src/modules/grades`: 2 suites / 10 pruebas en verde. La suite general sigue rota de antes.
- 22 PDF oficiales regenerados de prueba sin errores.
- Revisión del contenido del PDF: una página, `Sede`, `PUESTO EN EL GRADO`, `LLEGADAS TARDE`, `ESCALA MEN`, `Página: 1 de 1`, 5 columnas, `OBSERVACIONES` vacío y ausencia de `P1`/`P2`/QR/leyenda de escaneo en el texto mostrado.
- Colores exactos de desempeño verificados en PDF (`#ef4444`, `#f59e0b`, `#10b981`, `#059669`) y en la vista previa.
- DOM de la vista previa: una sola marca de agua, píldoras centradas, datos de ejemplo, sin errores de consola.

Pendiente para marcar `Implementado`:

- Ajustes menores de interfaz que el usuario está revisando.
- QA visual light/dark real, ~360 px, offline, fallback de branding y consola del navegador.
- Verificación con dos instituciones con identidades distintas si aparece un segundo registro en `GET /institutes`.
- Confirmar la jerarquía de refuerzo/nivelación: hoy gana la mayor nota entre `maxReinforcementGrade` / `maxRemedialGrade`.
- Cerrar descriptores (¿`colspan="5"` o vacíos?) y decidir el contenido final de `Documento`.
- Actualizar el estado de `26-rediseno-moderno-informe-notas.md` tras el QA visual.

**No se hicieron commit ni push.**

