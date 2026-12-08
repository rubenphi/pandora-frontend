# Plan de trabajo — Estadística tabla (sábana de notas)

- **Origen:** ColegiosOnline `et.php`
- **Estado:** Implementado
- **Prioridad:** Alta
- **Destino sugerido en Pandora:**
  - Frontend: `src/views/SabanaNotasPage.vue`, ruta `/admin/sabana-notas`
  - Backend: extensión de `pandora-nest/src/modules/period-reports/` (nuevo endpoint consolidado de sábana, p. ej. `GET /period-reports/sabana`)

## 1. Descripción

Tabla consolidada de notas por curso/grado que permite identificar estudiantes que pierden materias o a los que les faltan calificaciones, comparar varios periodos (`1P`, `2P`, `3P`, `4P`, `F`) y cruzar con fallas de asistencia. Es la **sábana de notas**.

## 2. Contexto real ya implementado en Pandora (base obligatoria a reutilizar)

> **Nota importante para el agente que ejecute este plan:** toda la infraestructura de planillas, promedios, escalas de desempeño, estados de matrícula y ranking ya fue construida y depurada en `/admin/planillas` y `/admin/informes`. **No recalcular notas desde cero ni duplicar helpers.** Reutilizar exactamente:

1. **Fuente de notas consolidadas por periodo y anual:**
   - En backend (`pandora-nest/src/modules/period-reports/`):
     - `PeriodReportSheet` y `PeriodReportSheetStudent` guardan las planillas internas por curso/área/periodo/año (incluyendo `reportedAverage` / `remedialGrade` / `observation`).
     - `PeriodReportsService.getPeriodSummaryReport` y `PeriodReportsService.getAnnualReport` (junto con `annual-report.util.ts`: `round2`, cálculo de promedios finales y puestos con empates hasta 2 decimales) ya resuelven:
       - Qué cursos tienen planilla generada vs. cursos sin planilla o sin estudiantes matriculados (`coursesWithoutStudents` / cursos archivados).
       - Áreas por curso (`CourseArea` + `CourseAreaWeeklyHours` para IHS).
       - Desempeño por nota usando la escala institucional (`institute.academicConfig` -> `getPerformanceLevels` / `resolvePerformanceLevel` / `shortPerformanceLabel`).
2. **Estados de matrícula (ya implementados):**
   - `UserToCourse.enrollmentStatus` (`EnrollmentStatus`: `MATRICULADO`, `RETIRADO`, `DESERTOR`, `EGRESADO`).
   - En la sábana:
     - `Ret` corresponde a `RETIRADO`.
     - `Des` corresponde a `DESERTOR`.
     - Los estudiantes con estado `RETIRADO` o `DESERTOR` deben marcarse visualmente en la sábana y **excluirse** del cálculo de promedios institucionales/curso/grado y de conteos de áreas perdidas.
3. **Inasistencias (vista *Por Fallas*):**
   - El módulo `attendance` (`AttendanceService`) ya alimenta `inasistencias: { fallas, llegadasTarde, total }` en `period-reports.service.ts`. Reutilizar ese mismo cruce por curso/periodo/año.
4. **Convenciones de nombres, orden y formato:**
   - Usar `formatPersonName` (`src/utils/nameFormat.js`) y `syncNameOrder` para respetar el orden configurado (`Apellidos Nombres` o `Nombres Apellidos`).
   - Cuando se muestren varios cursos/grados: ordenar por grado, curso y orden alfabético.
   - Redondeo/visualización de notas con `round2` / `.toFixed(2)` (y empates exactos a 2 decimales cuando aplique).
5. **Seguridad y permisos (Plan 21):**
   - Usar `puede("informes", "ver")` en `src/router/index.js` y `PanelPage.vue` (en lugar de `adminOprofesor()` directo).
   - Un `coordinator` no dicta clases si no tiene asignación, pero sí consulta la sábana de la institución; un docente consulta sus cursos/áreas asignadas.
6. **Diseño obligatorio (`qz-`, light/dark, móvil, Excel/PDF):**
   - Seguir el sistema visual `qz-` (`src/theme/queezy-ui.css`), evitando scroll horizontal innecesario mediante columnas compactas ajustadas al contenido y saltos de línea por palabra en encabezados.
   - Reutilizar `xlsx-js-style` (patrón de `src/components/reports/reporteAnualExcel.js`) para exportar Excel con colores por desempeño (`SUPERIOR`, `ALTO`, `BÁSICO`, `BAJO`) y `resolveDocumentBranding` (`src/utils/documentBranding.js`) si se genera PDF institucional.

## 3. Funcionalidades requeridas

- Encabezado y controles superiores:
  - Selector de **Año**, **Grado / Curso** (incluyendo opción de navegar entre grados/cursos), y **Periodo** (`1P`, `2P`, `3P`, `4P`, `F` + opción **Mostrar Historial** para comparar periodos lado a lado).
  - Modos de vista: **Por Áreas** (y **Por Materias** si aplica separación), **Por Fallas** (cruce con inasistencias).
  - Filtros rápidos por nivel de desempeño: **(S) SUPERIOR**, **(A) ALTO**, **(B) BÁSICO**, **(P) BAJO**, más selector de campo de búsqueda/filtro (estudiante, curso, estado) sin filtros ambiguos.
  - Botones de exportación: **Excel** (`xlsx-js-style`) y **Vista de impresión / PDF**.
- Tabla consolidada:
  - Columnas: `#`, `Estudiante`, `Ret`, `Des`, una columna por cada área/asignatura del curso/grado con la nota del periodo (coloreada según la escala institucional `academicConfig`) y resumen de `Áreas perdidas` / `Notas faltantes` / `Promedio`.
  - Distinguir claramente cuando una celda no tiene nota porque **la planilla aún no se ha generado** vs **el estudiante no tiene nota registrada**.
  - Acceso rápido desde cada fila al **Observador** del estudiante (`/admin/observador` con filtro de estudiante).
- Convenciones al pie: `Ret: Retirado`, `Des: Desertor`, resumen de totales (estudiantes, áreas perdidas, notas faltantes).

## 4. Conexión con archivos reales de Pandora

| Archivo Pandora | Uso en este plan |
|---|---|
| `pandora-nest/src/modules/period-reports/period-reports.service.ts` | Reutilizar lógica de `getPeriodSummaryReport`, `getAnnualReport`, `getPerformanceLevels` y `AttendanceService`. |
| `pandora-nest/src/modules/period-reports/annual-report.util.ts` | Reutilizar `round2` y utilidades de consolidación. |
| `pandora-nest/src/modules/users/userToCourse.entity.ts` | `EnrollmentStatus` (`MATRICULADO`, `RETIRADO`, `DESERTOR`, `EGRESADO`). |
| `src/views/InformesPeriodoPage.vue` / `PlanillasPeriodoPage.vue` | Referencia de UX, filtros, ordenamiento y manejo de escalas. |
| `src/components/reports/reporteAnualExcel.js` | Patrón de exportación Excel con `xlsx-js-style`. |
| `src/utils/documentBranding.js` | Branding offline para PDF institucional si se exporta vista de impresión. |
| `src/globalService.js` | `puede("informes", "ver")` y `selectedYear()`. |
| `src/router/index.js` | Ruta `/admin/sabana-notas` con guarda `puede("informes", "ver")`. |

## 5. Plan de trabajo

1. **Backend (`GET /period-reports/sabana`):**
   1. Recibir `year`, `courseId` (o `gradeLevelId`), `periodId` (o `mode=annual`/`history`), `instituteId`.
   2. Reutilizar las planillas `PeriodReportSheet` / `PeriodReportSheetStudent`, escala `academicConfig`, `EnrollmentStatus` e inasistencias de `AttendanceService`.
   3. Devolver filas de estudiantes, lista de áreas/columnas, indicadores `retirado`/`desertor`, estado de planilla por área (`generated` vs `missing`), conteo de áreas perdidas y faltantes.
2. **Frontend (`SabanaNotasPage.vue`):**
   1. Filtros de año, grado/curso, periodo (`1P–4P`, `F`, historial), vista (`Por Áreas` / `Por Fallas`) y filtros por desempeño (`S/A/B/P`).
   2. Tabla `qz-` compacta con encabezados en varias líneas para evitar scroll horizontal excesivo, celdas coloreadas por desempeño, marcas `Ret`/`Des` y enlaces al observador.
   3. Exportación Excel con `xlsx-js-style` respetando filtros y colores visibles, e impresión/PDF.
3. **Pruebas:**
   1. Comparar notas contra `/admin/planillas` y `/admin/informes` para el mismo curso y periodo.
   2. Verificar que `RETIRADO` y `DESERTOR` se marcan en `Ret`/`Des` y no alteran promedios ni conteos de perdidas.
   3. Verificar vista móvil (~360 px), tema light y tema dark.

## 6. Criterios de aceptación

- Reutiliza los datos consolidados de `period-reports` y `attendance` sin duplicar cálculos.
- Muestra una fila por estudiante y una columna por área del curso/grado, con actualización instantánea al cambiar de periodo o vista.
- La exportación Excel reproduce los colores de la escala institucional y los filtros activos.
- Cumple diseño `qz-`, light/dark y móvil-first.

## 7. Fuera de alcance

- Cálculo oficial de ranking/puestos (ya cubierto en el Plan 06 dentro de `/admin/informes`).
- Gráficas estadísticas (Plan 05).
