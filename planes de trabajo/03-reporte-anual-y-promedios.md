# Plan de trabajo — Reporte anual con promedios anuales

- **Origen:** ColegiosOnline `informes.php` → botón **Reporte Anual** → `consultas/generarinformes/descargarreporte.php?ano=2026`
- **Estado:** Por implementar
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** extensión de `InformesPeriodoPage.vue` + `src/components/reports/ReporteAnualPdf.js`

## 1. Descripción

El botón *Reporte Anual* del sistema actual descarga un PDF (`listado_alumnos_con_informes_2026.pdf`)
que funciona principalmente como **listado de estudiantes con informes generados durante el año**.
El informe por periodo individual ya incluye promedio y puesto, así que la oportunidad de mejora
en Pandora es **consolidarlos en un informe anual académico completo** con promedios por área,
promedio general, puesto, inasistencias y observaciones.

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
| `src/views/InformesPeriodoPage.vue` (nuevo) | Botón *Reporte Anual* y consistencia de estados. |
| `src/views/AsistenciaPage.vue` | Inasistencias del año para el bloque resumen. |
| `src/views/ListaPuestosPage.vue` (nuevo) | Reutilizar cálculo de promedio y puesto (plan 06). |
| `src/globalService.js` | `selectedYear()` para el año del reporte. |
| `jspdf` / `html2pdf.js` | Armado del PDF anual. |
| `xlsx-js-style` | Versión editable del reporte anual. |

## 5. Plan de trabajo

1. **Definir regla de promedio anual**
   1. ¿Media aritmética de los 4 periodos, promedio ponderado o informe final?
   2. ¿Cómo tratar periodos sin nota, retirados y desertores?
   3. ¿Redondeo a 1 o 2 decimales y escala de calificación (1.0–5.0)?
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
   2. Tabla por estudiante: promedio general, promedio por área, puesto, inasistencias, observaciones.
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
- Se puede descargar en PDF y Excel con los mismos datos.
- El año seleccionado en Pandora se refleja en el archivo y en el encabezado.

## 7. Decisiones pendientes para el chat específico

- ¿Ponderación por intensidad horaria de cada área?
- ¿El puesto se calcula por curso o por sede completa?
- ¿Se incluyen observaciones de convivencia en el informe anual?
- ~~¿Se requiere firma digital o basta el QR de validación?~~ Resuelto: sin QR; firma textual/imagen configurable en el plan 25.

## 8. Fuera de alcance

- Generación de informes por periodo (plan 02).
- Diseño de la sábana de notas (plan 04).
