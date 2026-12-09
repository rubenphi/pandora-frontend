# Plan de trabajo — Panel de estadísticas gráficas

- **Origen:** ColegiosOnline `eg.php` y subvistas `estadisticarendimientoareas.php`, `estadisticapie.php`, `estadisticapuestosgrados.php`, `estadisticaxgradonota.php`, `estadisticaxestudiantenota.php`
- **Estado:** Implementado (`src/views/EstadisticasPage.vue`, ruta `/admin/estadisticas`, reutilizando `/period-reports/sabana`)
- **Prioridad:** Media-Alta
- **Destino sugerido en Pandora:** `src/views/EstadisticasPage.vue` + componentes en `src/components/estadisticas/`

## 1. Descripción

Panel de tarjetas que abre estadísticas visuales con filtros por periodo, sede, grado, grupo, área
y docente. Incluye rendimiento por áreas, comparativas entre grados/sedes y seguimiento por alumno.

## 2. Funcionalidades observadas

Tarjetas del panel:

1. **Rendimiento por Áreas** — compara porcentualmente qué área tiene mejor o peor desempeño a nivel institución.
2. **Estadística Global** — *“Personaliza tu gráfica… filtra por periodo, sede, grado, grupo, área ó docente.”* En la sesión explorada esta tarjeta redirigió a la página pública de marketing (posible módulo caído o restringido).
3. **Mejores Grados por Sede** — compara el rendimiento de cada grado por sede y periodo.
4. **Áreas por Grado** — correlación entre áreas; muestra alumnos o áreas de bajo desempeño. Botones **Mostrar Todas / Ocultar Todas**.
5. **Rendimiento por Alumno** — seguimiento por área y periodo de cada estudiante; selector de **Grado** y **Estudiante**.
6. **Consolidado por Grado** — enlaza a la sábana de notas (`et.php`).

Controles comunes: **Volver al Panel de Gráficos**, **Limpiar**, **Reiniciar Zoom**, **Imprimir Gráfica**,
lista seleccionable de periodos (`TODOS`, Primer/ Segundo/ Tercer/ Cuarto Informe, INFORME FINAL),
sedes y grados; etiqueta **FILTROS APLICADOS** con las selecciones vigentes.

Nota: las gráficas se renderizan en canvas, por lo que su contenido no es accesible como texto.

## 3. Similitudes con Pandora

- `PanelPage.vue` ya es un panel de tarjetas con `navigateTo(...)`: patrón ideal para el panel de estadísticas.
- `AsistenciaPage.vue` y `NotasPage.vue` ya tienen filtros con `ion-select` y `selectedYear`.
- `CuestionarioResult.vue`, `OmrSurveyResultsView.vue` y `PreguntaResult.vue` contienen gráficas/resultados que pueden servir de base visual.
- `dom-to-image` + `jspdf` permiten exportar cada gráfica a PDF/PNG.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/PanelPage.vue` | Reutilizar Patrón de tarjetas y `navigateTo`. |
| `src/views/SabanaNotasPage.vue` (nuevo) | Destino de *Consolidado por Grado*. |
| `src/views/ListaPuestosPage.vue` (nuevo) | Compartir cálculo de promedios para *Mejores Grados*. |
| `src/views/AsistenciaPage.vue` | Datos de inasistencias para cruces de rendimiento. |
| `src/globalService.js` | `selectedYear()` y roles (`adminOdirectivo()` para vistas globales). |
| `src/router/index.js` | Rutas `/admin/estadisticas` y `/admin/estadisticas/:tipo`. |
| `dom-to-image`, `jspdf` | **Imprimir Gráfica** y descarga PNG/PDF. |
| `xlsx-js-style` | Descarga de los datos usados por la gráfica. |

## 5. Plan de trabajo

1. **Panel**
   1. Seis tarjetas con título, descripción e icono,Similar al original.
   2. Acceso restringido según rol (coordinador ve global; docente ve solo sus áreas).
2. **Motor de filtros**
   1. Componente reutilizable `FiltrosEstadistica.vue`: periodo, sede, grado, grupo, área, docente.
   2. Estado persistente en query params para poder compartir una gráfica por URL.
   3. Botón **Limpiar** y resumen **FILTROS APLICADOS**.
3. **Gráficas**
   1. Rendimiento por áreas (barras apiladas / porcentajes).
   2. Estadística global personalizable (selección múltiple de series).
   3. Mejores grados por sede (barras ordenadas).
   4. Áreas por grado (radar o matriz, con mostrar/ocultar series).
   5. Rendimiento por alumno (líneas por periodo/área).
   6. Consolidado por grado → enlace a la sábana.
4. **Exportación y accesibilidad**
   1. **Imprimir Gráfica** → PDF con título, filtros y tabla de datos.
   2. Descarga XLSX del dataset.
   3. Tabla accesible alternatives debajo de cada canvas (`aria-label`, texto alternativo).
5. **Pruebas**
   1. Los filtros cambian todas las gráficas consistentemente.
   2. Exportación coincide con los filtros activos.
   3. La tarjeta *Estadística Global* no queda vacía ni redirige fuera de Pandora.

## 6. Criterios de aceptación

- El panel muestra las seis tarjetas y cada una abre su vista con los filtros vigentes.
- Ninguna gráfica depende de una redirección externa.
- Cada gráfica permite imprimir y descargar datos tabulares.
- Los permisos por rol se respetan en las vistas globales.

## 7. Decisiones pendientes para el chat específico

- ¿Librería de gráficas a usar (Chart.js, ECharts o componentes Ionic/CSS)?
- ¿Cuántas sedes/grados se muestran por defecto para evitar gráficas ilegibles?
- ¿Se permite al docente ver datos de otras áreas?
- ¿Persistir filtros por usuario o solo por URL?

## 8. Fuera de alcance

- Reimplementar el panel de marketing de ColegiosOnline.
- Lista de puestos individual (plan 06).
