# Plan de trabajo — Reporte anual con promedios anuales

- **Origen:** ColegiosOnline `informes.php` → botón **Reporte Anual** → `consultas/generarinformes/descargarreporte.php?ano=2026`
- **Estado:** En curso — reglas funcionales y de cálculo cerradas en chat; pendiente implementación y QA.
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** extensión de `InformesPeriodoPage.vue` + `src/components/reports/ReporteAnualPdf.js`

## 1. Descripción

El botón *Reporte Anual* del sistema actual descarga un PDF (`listado_alumnos_con_informes_2026.pdf`)
que funciona principalmente como **listado de estudiantes con informes generados durante el año**.
El informe por periodo individual ya incluye promedio y puesto, así que la oportunidad de mejora
en Pandora es **consolidarlos en un informe anual académico completo** con promedios por área,
promedio general, puesto en curso e institución, e inasistencias. Las observaciones de convivencia
quedan fuera de este informe y se atienden en el plan 27.

> Este plan es complementario a `02-informes-por-periodo.md`; se separa para poder trabajarlo en un chat propio.

## 2. Funcionalidades observadas

- Botón superior **Reporte Anual** con icono PDF en la pantalla de informes.
- Al pulsarlo, se abre una pestaña nueva con el PDF del año en curso.
- El nombre del archivo es `listado_alumnos_con_informes_<año>.pdf`.
- No ofrece filtros previos de sede, curso o área en la pantalla observada.
- No se visualizó un cálculo explícito de promedios anuales dentro de este reporte.
- El **informe valorativo por periodo** (PDF de ejemplo compartido) sí muestra en el pie `PROMEDIO DEL ALUMNO: 3.92` y `PUESTO DEL ALUMNO: 20`, además de `LLEGADAS TARDE: 0` y fallas por área. Lo que sigue sin verificarse es el contenido interno del PDF *Reporte Anual*.

## 3. Similitudes con Pandora

- `NotasPage.vue` ya cuenta con notas por **periodo** y ruta con `year`.
- `GruposPage.vue` y `CursosPage.vue` permiten resolver sede/curso/año.
- `AsistenciaPage.vue` tiene el historial de asistencia necesario para el bloque de inasistencias.
- Ya hay librerías para PDF (`jspdf`, `html2pdf.js`) y Excel (`xlsx-js-style`).

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/NotasPage.vue` | Fuente de calificaciones por periodo y área. |
| `src/views/InformesPeriodoPage.vue` (plan 02) | Botón *Reporte Anual* y consistencia de estados. |
| `src/views/AsistenciaPage.vue` | Inasistencias del año para el bloque resumen. |
| `src/views/ListaPuestosPage.vue` (nuevo) | Reutilizar cálculo de promedio y puesto (plan 06). |
| `src/globalService.js` | `selectedYear()` para el año del reporte. |
| `jspdf` / `html2pdf.js` | Armado del PDF anual. |
| `xlsx-js-style` | Versión editable del reporte anual. |

## 5. Plan de trabajo

1. **Regla de promedio anual (cerrada)**
   1. Por cada asignatura se promedian sus 4 periodos; ese valor es la nota final de la asignatura.
   2. El promedio general es la suma de las notas finales de todas las asignaturas dividida por el total de asignaturas. Todas valen lo mismo: **sin ponderación por IHS**.
   3. Escala 1.0–5.0, con **2 decimales**.
   4. Sin nota en un periodo: alerta modal con estudiantes y periodos faltantes para corregir en el snapshot (plan 02); no se inventa nota.
   5. Retirados: sin reporte anual. Desertores: se incluyen con aviso visible.
2. **Servicio de cálculo**
   1. Función pura `calcularPromedioAnual(notas, configuracion)` reutilizable por ranking e informes.
   2. Promedio por área y promedio general por estudiante.
   3. Conteo de áreas perdidas y notas faltantes.
3. **Backend / API**
   1. Endpoint de consolidado anual por curso/año.
   2. Endpoint de generación de PDF anual con opciones (sede, curso, incluir inasistencias, incluir puesto).
   3. Registro de auditoría de quién generó el reporte y cuándo.
4. **Plantilla PDF**
   1. Portada con institución, año y fecha.
   2. Tabla por estudiante: promedio general, promedio por área, puesto en el curso, puesto en la institución e inasistencias; avisos de deserción cuando aplique.
   3. Firma institucional configurable (texto o imagen) según el plan 25; sin QR.
5. **Vista**
   1. Botón *Reporte Anual* con selector opcional de sede/curso.
   2. Vista previa paginada antes de descargar.
   3. Descarga PDF y Excel.
6. **Pruebas**
   1. Comparar promedios calculados con la sábana de notas del plan 04.
   2. Casos límite: estudiante nuevo, retirado, notas incompletas.

## 6. Criterios de aceptación

- El PDF anual incluye promedios anuales reales, no solo un listado de informes.
- El cálculo coincide con la regla acordada y es reutilizable por la lista de puestos.
- Nota final por asignatura = media de sus 4 periodos; promedio general = suma de notas finales / número de asignaturas, sin IHS, en escala 1.0–5.0 a 2 decimales.
- Si faltan notas en algún periodo, el modal lista estudiantes y periodos faltantes y el reporte queda observado hasta la corrección del snapshot.
- Los retirados no aparecen en el reporte anual; los desertores aparecen con aviso.
- Se muestran por separado el puesto en el curso y el puesto en la institución.
- Se puede descargar en PDF y Excel con los mismos datos.
- El año seleccionado en Pandora se refleja en el archivo y en el encabezado.

## 7. Decisiones del chat del plan 03

### Cerradas

- **Promedio anual:** se promedian los 4 periodos de cada asignatura y ese valor es la nota final de la asignatura.
- **Promedio general:** se suman las notas finales de todas las asignaturas y se divide por el número total de asignaturas. Todas valen lo mismo; **no se pondera por IHS**.
- **Escala y redondeo:** 1.0–5.0 con **2 decimales**.
- **Periodos sin nota:** no se inventa nota. Se muestra un **modal de alerta** con la lista de estudiantes y los periodos faltantes, para que coordinación/rector corrija la nota en el **snapshot** (plan 02). El reporte queda observado hasta completar la corrección.
- **Retirados:** no se les genera reporte anual.
- **Desertores:** se incluyen en el reporte anual con aviso visible.
- **Puesto:** se calcula en ambos alcances — **puesto en el curso** y **puesto en la institución** — y ambos se muestran en PDF y Excel.
- **Observaciones de convivencia:** no se incluyen en el informe anual; se atienden en el **plan 27** (`27-informe-de-convivencia.md`).
- **Firma:** sin QR; firma textual/imagen configurable según el plan 25 (decisión previa).

## 8. Fuera de alcance

- Generación de informes por periodo (plan 02).
- Diseño de la sábana de notas (plan 04).
- Observaciones de convivencia (plan 27).
