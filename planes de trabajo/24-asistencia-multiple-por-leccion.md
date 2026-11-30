# Plan de trabajo — Múltiples sesiones de asistencia por lección

- **Origen:** Requerimiento interno derivado del Plan 02 (informes por periodo) y del módulo `/admin/asistencia`.
- **Estado:** Implementado
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `src/components/AttendanceTaker.vue`, `src/views/LeccionesAreaPage.vue`, `pandora-nest/src/modules/attendance/`, `pandora-nest/src/modules/period-reports/`.

## 1. Descripción

Una lección no equivale necesariamente a un solo encuentro en un solo día. Un tema puede trabajarse durante toda una semana o en varios bloques dentro del mismo día. Por eso el docente debe poder **tomar varias asistencias para una misma lección**, cada una asociada a una fecha (y, si aplica, a un bloque/hora), y el informe por periodo debe contar cada una de esas sesiones como una clase independiente.

Este plan es complementario al Plan 02. No cambia las notas ni reemplaza el snapshot por asignatura; define cómo la asistencia real por clase alimenta:

- la columna `Fall` por área, y
- el total de `LLEGADAS TARDE` del estudiante en el periodo.

## 2. Situación actual

### Backend

- `AttendanceSession` tiene `scope: 'general' | 'lesson'`, `date`, `closingTime`, `year`, `course`, `lesson?`, `institute`, `author`.
- `POST /attendance/sessions` hace **upsert** por clave natural:
  - `scope + course + lesson + date` para `scope='lesson'`;
  - `scope + course + date + lesson IS NULL` para `scope='general'`.
- Por lo tanto, **ya es posible guardar varias sesiones de una misma lección en fechas distintas**, siempre que se envíe la fecha correspondiente.
- No es posible guardar dos sesiones de la misma lección **el mismo día**, porque no existe un campo de bloque/hora que diferencie la clave.
- `GET /attendance/sessions` ya acepta `lessonId`, por lo que puede listar las sesiones de una lección.
- No hay endpoint de resumen/agregación por curso-periodo-estudiante-área.

### Frontend

- `LeccionesAreaPage.vue` abre el módulo de asistencia con:
  - `scope="lesson"`,
  - `lessonId`,
  - `initialDate = formatLessonDateIso(selectedAttendanceLesson.date)`.
- `AttendanceTaker.vue` inicializa `attendanceDate` desde `initialDate` y lo reutiliza al consultar/guardar, pero **no expone selector de fecha** dentro del componente.
- En la práctica, el docente solo toma asistencia para la fecha que ya tiene `Lesson.date`.
- No hay lista de sesiones existentes de la lección ni botón para “Nueva sesión” desde el contexto de la lección.

### Modelo de lección

- `Lesson` tiene un único campo `date` (`lesson.entity.ts`).
- Si un tema se desarrolla durante varios días, hoy no está claro si `Lesson.date` representa:
  - la fecha de inicio,
  - la fecha principal,
  - o un dato informativo.

## 3. Funcionalidades requeridas

1. El docente puede tomar asistencia de una lección en una fecha distinta de `Lesson.date`.
2. El docente puede ver las sesiones ya guardadas de esa lección.
3. El docente puede editar una sesión existente o crear una nueva para otra fecha.
4. Si la lección tiene varios bloques el mismo día, deben poder registrarse como sesiones separadas.
5. El informe por periodo cuenta una llegada tarde por sesión/registro, sin agrupar por día.
6. La UI funciona en light/dark y ~360 px, reutilizando estilos `qz-*`.

## 4. Conexión con módulos actuales de Pandora

| Módulo | Uso en este plan |
|---|---|
| `src/components/AttendanceTaker.vue` | Agregar selector de fecha y, si aplica, bloque; recargar sesión según fecha/bloque elegida. |
| `src/views/LeccionesAreaPage.vue` | Mostrar sesiones de la lección y permitir “Nueva sesión”, no solo la fecha de `Lesson.date`. |
| `src/views/AsistenciaPage.vue` | Mantener el historial general; puede mostrar también las sesiones `lesson` creadas. |
| `pandora-nest/src/modules/attendance/attendance-session.entity.ts` | Agregar campo opcional de bloque/hora si se requieren varias sesiones por día. |
| `pandora-nest/src/modules/attendance/dto/attendance.dto.ts` | Aceptar `date` ya existente; agregar `block`/`startTime` si se decide. |
| `pandora-nest/src/modules/attendance/attendance.service.ts` | Ajustar clave de upsert; validar que la sesión pertenezca a la lección/curso/año/periodo correctos. |
| `pandora-nest/src/database/app-initializer.service.ts` | Reflejar cualquier columna nueva en la verificación/creación de tablas. |
| `pandora-nest/src/modules/period-reports/period-reports.service.ts` | Consumir sesiones por clase para `Fall` y `LLEGADAS TARDE`. |
| Plan 02 | Definir precedencia entre asistencia, snapshot y corrección manual. |

## 5. Plan de trabajo

### 1. Definir semántica de “sesión de clase”

1. Confirmar que cada `AttendanceSession` con `scope='lesson'` representa **una clase impartida**.
2. Definir si `Lesson.date` es:
   - fecha de inicio/referencia del tema, o
   - solo una fecha informativa.
3. Decidir si se permite rango `startDate`/`endDate` en `Lesson`, o si las fechas reales viven únicamente en `AttendanceSession`.

### 2. Backend

1. Mantener la clave actual `course + lesson + date` para sesiones en fechas distintas.
2. Si se requieren varias sesiones el mismo día, agregar campo opcional a `AttendanceSession`, por ejemplo:
   - `block?: string | null` (`1`, `2`, `A`, `B`), o
   - `startTime?: string | null` (`HH:mm`).
3. Incluir el nuevo campo en la clave de upsert:
   ```text
   scope + course + lesson + date + block
   ```
   Para `scope='general'`, la clave se mantiene sin cambios.
4. Extender `SaveAttendanceSessionDto` y `QueryAttendanceDto` con el campo nuevo.
5. Validar en backend:
   - `lessonId` obligatorio para `scope='lesson'`;
   - `lesson.courseId === courseId`;
   - `lesson.year === year`;
   - `lesson.periodId` válido para la institución;
   - `date` dentro del año/periodo si se define regla de rango.
6. Considerar unique constraint `(sessionId, studentId)` en `attendance_records` para evitar registros duplicados por estudiante.

### 3. Frontend

1. En `AttendanceTaker.vue`:
   - agregar selector de fecha para `scope='lesson'` usando `QzDatePicker` o el patrón ya usado en `AsistenciaPage.vue`;
   - permitir cambiar `attendanceDate` antes de cargar/guardar;
   - al cambiar de fecha, consultar de nuevo `GET /attendance/sessions?courseId&year&date&scope=lesson&lessonId`;
   - si existe sesión, cargarla para edición; si no, preparar una nueva.
2. En `LeccionesAreaPage.vue`:
   - mostrar las sesiones guardadas de la lección con fecha, bloque y conteos;
   - agregar botón **Nueva sesión**;
   - al abrir una sesión existente, pasar `initialDate` y `block` al componente.
3. Si se agrega bloque:
   - selector compacto en el modal;
   - mostrarlo en el encabezado de la sesión y en el historial.
4. Mantener la protección de cambios sin guardar al cambiar fecha, bloque o cerrar el modal.

### 4. Integración con informes

1. Crear una agregación backend por `courseId + periodId + year`:
   ```json
   {
     "studentId": 45,
     "fallByArea": { "12": 6 },
     "lateCount": 3
   }
   ```
2. Reglas de conteo:
   - `Fall` por área = registros `absent` en sesiones de clase del área/periodo.
   - `LLEGADAS TARDE` = registros `late`, **uno por sesión**, sin `COUNT(DISTINCT date)`.
   - `excused` no cuenta como falla ni como retardo, salvo regla institucional explícita.
3. El PDF del Plan 02 debe tomar:
   - `Fall` desde `fallByArea[areaId]`;
   - `LLEGADAS TARDE` desde `lateCount`.
4. Definir precedencia:
   - propuesta: la asistencia es la fuente base;
   - el snapshot del docente/coordinador puede ajustar, con auditoría;
   - si no hay sesiones de clase, mostrar aviso y no inventar datos.

### 5. Permisos y auditoría

1. Docentes: crear/editar sesiones de sus lecciones antes del cierre del periodo.
2. Coordinación/dirección: corregir con registro de auditoría.
3. Después de generar el informe oficial, alinearse con el bloqueo del Plan 02 y con los códigos de autorización del Plan 22 si se requiere intervención.

### 6. Pruebas

1. Guardar asistencia de una lección en dos fechas distintas; verificar que sean dos sesiones.
2. Guardar dos bloques el mismo día; verificar que no se sobrescriban si se implementa `block`.
3. Reabrir cada sesión y confirmar que se cargan sus propios registros.
4. Verificar que un retardo en cada sesión sume tantas llegadas tarde como sesiones, aunque sean el mismo día.
5. Verificar que una inasistencia en dos sesiones de la misma área sume dos fallas.
6. Regresión: asistencia general de `/admin/asistencia` sigue funcionando igual.
7. Revisión visual en light, dark y ~360 px.

## 6. Criterios de aceptación

- El docente puede elegir la fecha de la sesión de asistencia de una lección.
- Una lección puede tener varias sesiones guardadas en fechas distintas.
- Con `startTime`, una lección puede tener varias sesiones el mismo día sin sobrescribirse.
- El historial muestra claramente fecha, lección, curso y hora de inicio cuando aplica.
- El informe por periodo cuenta retardos por sesión/clase, no por día.
- No se duplica ni se pierde asistencia al recargar o editar.

## 7. Decisiones tomadas

- **Campo de bloque:** `startTime` opcional (`HH:mm`) en `AttendanceSession`. La clave de upsert para `scope='lesson'` es `course + lesson + date + startTime`; `scope='general'` conserva su clave original.
- **Fecha:** se permite cualquier fecha del curso/año/periodo. `Lesson.date` queda como referencia informativa; no se agregan `startDate`/`endDate` a `Lesson`. El backend valida `lesson.courseId === courseId`, `lesson.year === year` y que el periodo de la lección pertenezca a la institución.
- **Conteo en informes:** solo cuentan las sesiones `scope='lesson'`. Las sesiones `general` no aportan `Fall` ni `LLEGADAS TARDE`, para no duplicar lo ya ocurrido en el mismo día.
- **Retardo justificado:** se registra como asistencia normal (`present`) con la nota `Retardo justificado`; nunca como `late`.
- **Corrección tras informe oficial:** coordinación/dirección/admin siempre pueden corregir; los docentes requieren un código de autorización vigente (mismo flujo de unlock de los Planes 02 y 22).

## 8. Fuera de alcance

- Cambiar el cálculo de promedios de `/notas`.
- Generar automáticamente sesiones de asistencia desde el horario.
- Notificar acudientes por cada retardo o falla.
- Modificar el diseño del PDF más allá de consumir los conteos descritos.

## 9. Implementación

- Backend: `startTime` en entidad/DTOs/initializer, upsert por `startTime`, validaciones de lección/curso/año/periodo, `GET /attendance/summary`, bloqueo post-informe y auditoría `ATTENDANCE_SESSION_SAVED` vía `PeriodReportsService`.
- Informes: `Fall` por área y `LLEGADAS TARDE` desde `AttendanceRecord` de sesiones `lesson`; sin sesiones se muestra aviso y se dejan los valores vacíos.
- Frontend: selector de fecha y `QzTimePicker` reutilizable en `AttendanceTaker.vue`, historial y “Nueva sesión” en `LeccionesAreaPage.vue`, y `startTime` en el historial de `AsistenciaPage.vue`. Protección de cambios sin guardar al cambiar de sesión. La hora de inicio debe ser estrictamente anterior a la de finalización; Confirmar cierra el modal y, si la hora es inválida, no se aplica y muestra el aviso bajo el campo.
- Verificación: `npm run build` correcto en `pandora-nest` y `pandora-frontend`. La suite Jest global tiene fallos preexistentes de configuración de mocks (sin specs de asistencia).
