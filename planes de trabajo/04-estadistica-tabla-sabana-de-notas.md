# Plan de trabajo — Estadística tabla (sábana de notas)

- **Origen:** ColegiosOnline `et.php`
- **Estado:** Por implementar
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `src/views/SabanaNotasPage.vue`, ruta `/admin/sabana-notas`

## 1. Descripción

Tabla consolidada de notas por curso que permite identificar estudiantes que pierden materias
o a los que les faltan calificaciones, y comparar varios periodos. Es la “sábana de notas”.

## 2. Funcionalidades observadas

- Encabezado: *“La sábana de notas te permite identificar los alumnos que pierden materias o le faltan notas, también puedes comparar varios periodos.”*
- Botones superiores: **Volver al Panel de Gráficos**, **Por Materias**, **Por Areas**, **Por Fallas**, **Excel**.
- Selector de grado (widget con `<` / `>`) y columna **PERIODO** con `1P`, `2P`, `3P`, `4P`, `F` y opción **Mostrar Historial**.
- Opciones de visualización: **(S) SUPERIOR**, **(A) ALTO**, **(B) BASICO**, **(P) BAJO**.
- Tabla con número, nombre, columnas `Ret` (retirado) y `Des` (desertor), y una columna por área/asignatura con el valor del periodo seleccionado.
- Filtros de búsqueda por encabezado de columna.
- Convenciones al pie: **Ret: Retirado**, **Des: Desertor**, accesos a **Observador** y **Estadística**.
- Botón **Excel** para descarga de la sábana.
- En la vista *Por Fallas* se muestra el cruce con inasistencias (la acción abrió una vista de impresión separada en el sistema original).

## 3. Similitudes con Pandora

- `NotasPage.vue` ya es la planilla de calificaciones por curso/área/año y tiene selector de periodo.
- `GruposPage.vue` entrega el listado de estudiantes numerado.
- `AsistenciaPage.vue` provee las fallas needed para la vista *Por Fallas*.
- `xlsx-js-style` permite replicar la exportación Excel con estilos y colores por nivel.
- `AsistenciaPage.vue` y `NotasPage.vue` ya usan el patrón de filtros + tabla + exportación.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/NotasPage.vue` | Fuente de datos de notas; botón “Reportes” puede enlazar a la sábana. |
| `src/views/GruposPage.vue` | Estudiantes del curso y numero de lista. |
| `src/views/AsistenciaPage.vue` | Inasistencias para la vista *Por Fallas*. |
| `src/views/ObservadorPage.vue` (nuevo) | Enlace desde cada fila al observador del estudiante. |
| `src/router/index.js` | Ruta `/admin/sabana-notas` con guard `adminOprofesor()`. |
| `xlsx-js-style` | Exportación con colores S/A/B/P. |
| `jspdf` / `html2pdf.js` | Vista de impresión por grado. |

## 5. Plan de trabajo

1. **Servicio de consolidado**
   1. Obtener notas por curso, año y periodo desde el repositorio usado por `NotasPage.vue`.
   2. Resolver área → columna, con soporte para áreas sin nota.
   3. Marcar `Ret` / `Des` desde el estado del estudiante.
2. **Vista**
   1. Selector de grado/año y pestañas **Por Materias / Por Áreas / Por Fallas**.
   2. Selector de periodo 1P–4P–Final + *Mostrar Historial*.
   3. Tabla con encabezados buscables y celdas coloreadas por nivel S/A/B/P.
   4. Totales: cantidad de estudiantes, áreas perdidas y notas faltantes.
3. **Exportación**
   1. Excel con mismos colores y columnas visibles.
   2. Vista de impresión PDF por grado.
4. **Navegación**
   1. Enlace desde cada estudiante al observador (plan 01).
   2. Enlace desde el panel de estadísticas (plan 05).
5. **Pruebas**
   1. Comparar valores contra `NotasPage.vue` para el mismo curso/periodo.
   2. Verificar que estudiantes retirados/desertores se marcan y no se cuentan como nota perdida.
   3. Excel conserva filtros y colores.

## 6. Criterios de aceptación

- La tabla muestra una fila por estudiante y una columna por área del grado seleccionado.
- Cambiar de periodo actualiza todas las celdas sin recargar.
- La exportación Excel reproduce exactamente lo visible en pantalla.
- La vista *Por Fallas* cruza notas con inasistencias del mismo periodo.

## 7. Decisiones pendientes para el chat específico

- ¿Qué umbral define “pierde materia” (3.0, 3.5 o configurable)?
- ¿El historial muestra todos los periodos en columnas agrupadas o en una pestaña?
- ¿Se excluye a desertores/retirados de los promedios?
- ¿La exportación Excel incluye una hoja por periodo?

## 8. Fuera de alcance

- Cálculo del ranking de puestos (plan 06).
- Gráficas (plan 05).
