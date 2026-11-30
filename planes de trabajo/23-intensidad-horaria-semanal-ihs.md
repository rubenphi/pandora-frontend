# Plan de trabajo — Intensidad Horaria Semanal (IHS) por asignatura y curso

- **Origen:** Requerimiento interno de Pandora; dato visible en boletines/informes tipo `INFORME VALORATIVO` (columna `IHS`).
- **Estado:** Implementado localmente (sin commit/push)
- **Prioridad:** Media-Alta
- **Destino sugerido en Pandora:** `GestionAcademica.vue` (asignación curso–asignatura), `pandora-nest/src/modules/courses/` (`CourseArea`, DTOs, service, controller), reportes/boletines que muestran `IHS`.

## 1. Descripción

Agregar la variable numérica **IHS (Intensidad Horaria Semanal)** a la relación entre un **curso** y una **asignatura/área**. El dato se captura cuando se vincula/asigna una asignatura a un curso, y debe quedar disponible para planillas, informes por periodo, reportes anuales y cualquier vista que muestre la carga horaria semanal.

`IHS` representa cuántas horas semanales se dicta esa asignatura en ese curso específico. No es una propiedad global del área, porque la misma área puede tener distinta intensidad en cursos diferentes.

## 2. Funcionalidades observadas / brecha detectada

- El PDF de informe valorativo ya contempla la columna `IHS`.
- `CourseArea` (`course_area`) solo guarda `course_id`, `area_id`, `start_date`, `end_date`, `active`.
- La UI de `GestionAcademica.vue` vincula asignaturas a cursos, pero no permite capturar intensidad horaria.
- Los reportes actuales no tienen una fuente persistente para `IHS`; hoy se renderiza vacío/fallback.

## 3. Similitudes con Pandora

- `GestionAcademica.vue` ya administra la relación curso–asignatura y curso–docente.
- `CourseArea` y `CourseAreaTeacher` ya modelan asignaciones por curso/año.
- Plan 02 (informes por periodo), Plan 03 (reporte anual) y Plan 09 (planillas) consumen datos académicos por curso/área/periodo.
- El generador PDF de informes ya tiene columna `IHS`; falta conectarlo a dato real.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `pandora-nest/src/modules/courses/course-area.entity.ts` | Agregar campo `weeklyHours`/`ihs` (entero nullable o pequeño entero, según convención). |
| `pandora-nest/src/modules/courses/dto/assign-area-to-course.dto.ts` | Aceptar `weeklyHours` opcional al vincular asignatura a curso. |
| `pandora-nest/src/modules/courses/dto/update-course-area.dto.ts` (nuevo si falta) / endpoint PATCH | Permitir editar IHS sin desvincular el área. |
| `pandora-nest/src/modules/courses/courses.service.ts` | Persistir/actualizar IHS en `addAreaToCourse`, exponerlo en consultas por curso/área. |
| `pandora-nest/src/modules/courses/courses.controller.ts` | Endpoint para actualizar IHS de una asignación curso-área; incluir campo en respuestas. |
| `pandora-nest/src/database/migrations/*AddWeeklyHoursToCourseArea.ts` | Migración TypeORM para agregar columna. |
| `pandora-frontend/src/views/GestionAcademica.vue` | UI para capturar/editar IHS al vincular o en la tarjeta/listado de asignatura del curso. |
| `pandora-nest/src/modules/period-reports/period-reports.service.ts` | Incluir `IHS` real en el PDF/DTO de informe por periodo. |
| Planes 03, 04, 09 | Reutilizar el mismo dato en reportes anuales, sábanas y planillas. |

## 5. Plan de trabajo

1. **Modelo de datos**
   1. Agregar `weeklyHours` (nombre técnico sugerido) a `CourseArea`, tipo entero pequeño, nullable, validado `>= 0` y con máximo razonable (ej. 1–40) configurable por regla de negocio.
   2. Mantener compatibilidad con registros existentes: `NULL` significa “no definido”.
   3. Evaluar si `IHS` debe ser histórico por año; hoy `CourseArea` no tiene `year`. Si la institución cambia IHS por año, definir estrategia: nueva fila por vigencia/año o mover el dato a una entidad por año. Decisión requerida antes de implementar si ya hay cursos multi-año.

2. **Migración y backend**
   1. Crear migración TypeORM que agregue la columna en `course_area`.
   2. Actualizar entidad `CourseArea` y DTOs: `AssignAreaToCourseDto.weeklyHours?: number`.
   3. Agregar DTO/endpoint para actualizar IHS de una asignación existente, por ejemplo `PATCH /courses/:courseId/areas/:areaId` o `PATCH /course-areas/:id`, con permisos admin/director/coordinador.
   4. Incluir `weeklyHours` en respuestas de `GET /courses/:id/areas`, `GET /courses/:id/areas-teachers` o endpoint equivalente usado por frontend.
   5. Validar en backend: entero, rango permitido, no negativo; rechazar valores inválidos con mensaje claro.

3. **Frontend / UX**
   1. En `GestionAcademica.vue`, al vincular asignaturas, permitir capturar IHS por asignatura. Para móvil, usar campo numérico compacto dentro de la tarjeta/fila de asignatura.
   2. Permitir editar IHS de asignaturas ya vinculadas sin desvincularlas.
   3. Mostrar IHS en la lista de asignaturas del curso (ej. badge “4 h/sem” o columna IHS).
   4. Usar componentes/estilos `qz-*` existentes, variables de tema para light/dark, y diseño usable en ~360 px.
   5. Estados vacíos: si no hay IHS, mostrar “Sin definir” o celda vacía según contexto; no inventar valores.

4. **Integración con informes y planillas**
   1. Actualizar Plan 02 para que el PDF de informe por periodo tome `IHS` desde `CourseArea`.
   2. Actualizar Plan 03/04/09 donde corresponda para mostrar IHS en consolidado/planillas.
   3. Definir fuente única: `CourseArea.weeklyHours` por curso+área (+ vigencia/año si aplica).

5. **Pruebas**
   1. Backend: crear/vincular asignatura con IHS, actualizar IHS, rechazar valores negativos/no enteros/fuera de rango.
   2. Frontend: vincular, editar, visualizar en light/dark/móvil.
   3. Reportes: PDF/planilla muestra IHS correcto; si falta, no rompe layout.
   4. Regresión: vincular asignaturas sin IHS sigue funcionando.

## 6. Criterios de aceptación

- Se puede definir IHS al asignar una asignatura a un curso.
- Se puede editar IHS de una asignatura ya asignada al curso.
- El valor se persiste en BD y se expone por API.
- El informe por periodo muestra IHS real cuando existe.
- La UI funciona en light, dark y móvil ~360 px, usando estilos `qz-*`.

## 7. Decisiones tomadas

- Nombre técnico: `weeklyHours`.
- Alcance: curso + área + año lectivo (tabla `course_area_weekly_hours`, índice único `courseId + areaId + year`).
- Tipo: entero 1–40; `NULL`/ausencia de fila significa “sin definir”.
- Edición: solo admin/director/coordinador, tanto al vincular como desde el campo de la tarjeta.
- Visibilidad: solo gestión e informes internos; el endpoint de consulta también está restringido por rol.
- La IHS pertenece a `course_area`, **no** a `course_area_teacher`: expresa las horas semanales del curso para esa asignatura, independientemente de qué docente imparta las clases.

## 8. Fuera de alcance

- Cálculo automático de IHS desde horarios/clases.
- Validación contra malla curricular nacional.
- Cambios en asignación docente más allá de mostrar/convivir con IHS.

## 9. Notas de implementación local

- Backend: entidad `CourseAreaWeeklyHours`, migración `1795970000000-AddCourseAreaWeeklyHours`, DTOs, `PATCH /courses/:id/areas/:areaId/weekly-hours` y `GET /courses/:id/weekly-hours?year=`.
- Frontend: `/admin/gestion-academica` mantiene el selector de año en el cuerpo con su aviso y usa el mismo `ion-select`/popover (`qz-popover-year`) que `/admin/cuestionarios`. El campo de IHS se captura en el modal **Editar Curso**, junto a cada asignatura seleccionada, y se guarda para el año elegido al pulsar «Guardar Cambios».
- Informe por periodo: la columna `IHS` del PDF consume el valor guardado por curso/área/año; si no existe, queda vacía.