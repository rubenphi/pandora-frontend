# Plan de trabajo — Lista de puestos (ranking de estudiantes)

- **Origen:** No existe como módulo independiente, pero el **PDF del informe por periodo** ya muestra `PUESTO DEL ALUMNO` y `PROMEDIO DEL ALUMNO` en el pie. Antecedentes: *Mejores Grados por Sede* (`estadisticapuestosgrados.php`) y el propio informe valorativo.
- **Estado:** Implementado (`GET /period-reports/rankings`, pestaña **Puestos** en `src/views/SabanaNotasPage.vue` y redirección desde `/admin/puestos`)
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `src/views/ListaPuestosPage.vue`, ruta `/admin/puestos`

## 1. Descripción

Listado ordenado de estudiantes por mejor promedio (periodo o año), con manejo de empates,
filtros por curso/sede/área y exportación. La plataforma actual **ya calcula puesto y promedio
dentro de cada boletín**, pero no ofrece una vista consolidada ni una lista filtrable/exportable.
La mejora es llevar ese cálculo a un módulo consultable por coordinación.

## 2. Funcionalidades observadas / brecha detectada

- El sistema actual ofrece:
  - *Mejores Grados por Sede*: ranking de **grados** por rendimiento, con filtros de periodo y sede.
  - *Rendimiento por Alumno*: gráfica de seguimiento individual, sin lista ordenada.
  - *Sábana de notas*: tabla de notas por área, con columna de número de lista, sin puesto calculado.
  - **Informe valorativo por periodo (verificado en el PDF de ejemplo):** pie con `PUESTO DEL ALUMNO: 20 - PROMEDIO DEL ALUMNO: 3.92 - LLEGADAS TARDE: 0`.
- No se encontró una **vista/módulo** de ranking individual: el puesto existe solo dentro del PDF de cada estudiante.
- En `ela.php` existe una columna `PROM`, pero funciona como selector de periodos (1P/2P/3P) para el listado, no como promedio calculado.

## 3. Similitudes con Pandora

- `NotasPage.vue` contiene las calificaciones por periodo que alimentarían el promedio.
- `SabanaNotasPage.vue` (plan 04) ya produce el consolidado por estudiante y área.
- `ReporteAnualPdf.js` (plan 03) compartirá la función de cálculo de promedio anual.
- `PrintableStudentList.vue` y `xlsx-js-style` permiten entregar la lista impresa/exportada.
- `globalService.js` ya distingue `adminOdirectivo()` para vistas institucionales.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/NotasPage.vue` | Fuente de notas por periodo y área. |
| `src/views/SabanaNotasPage.vue` (nuevo) | Reutilizar consolidado y regla de “nota perdida”. |
| `src/views/ReporteAnualPdf.js` (nuevo) | Servicio `calcularPromedioAnual` compartido. |
| `src/views/EstadisticasPage.vue` (nuevo) | Tarjeta *Lista de puestos* dentro del panel. |
| `src/globalService.js` | `selectedYear()` y permisos de coordinador. |
| `xlsx-js-style` / `jspdf` | Exportación XLSX y PDF de la lista. |

## 5. Plan de trabajo

1. **Definir regla de ranking**
   1. Periodo específico, promedio anual o informe final.
   2. Empates: mismo puesto y salto (`1, 2, 2, 4`) o puesto secuencial (`1, 2, 3, 4`).
   3. Exclusión de retirados/desertores y de estudiantes con notas incompletas.
   4. Ámbito: por curso, por sede o institucional.
2. **Servicio compartido de cálculo**
   1. Extraer `calcularPromedio()` a `src/utils/promedios.js`.
   2. Usar la misma función en sábana, reporte anual y ranking.
3. **Backend / API**
   1. Endpoint `GET /rankings?year=&periodo=&cursoId=&sedeId=&areaId=`.
   2. Devuelve puesto, estudiante, promedio, notas por área y estado.
4. **Vista**
   1. Filtros: año, periodo, sede, curso, área.
   2. Tabla: **Puesto**, Número, Nombre, Promedio, Áreas, Estado; ordenación por columna.
   3. Botón **Ver detalle** → `NotasPage.vue` del estudiante/curso.
   4. Botón **Imprimir** y **Exportar Excel**.
   5. Top 10 / Top 20 y vista completa.
5. **Pruebas**
   1. Empates y exclusiones se calculan según la regla acordada.
   2. El promedio coincide con el reporte anual y la sábana.
   3. Cambiar de curso/sede recalcula sin recargar.

## 6. Criterios de aceptación

- La lista se ordena de mayor a menor promedio y muestra el puesto correcto.
- Los empates se manejan de forma consistente y documentada.
- La exportación incluye exactamente los filtros aplicados.
- El cálculo es reutilizado por los planes 03 y 04 (sin lógica duplicada).

## 7. Decisiones pendientes para el chat específico

- ¿Ranking por promedio general o por cada área por separado?
- ¿Cómo tratar a un estudiante con una sola nota registrada?
- ¿Se publica el ranking a los_padres/estudiantes o es solo uso interno?
- ¿Cuántos decimales se muestran y cómo se redondea?

## 8. Fuera de alcance

- Gráficas de rendimiento (plan 05).
- Generación de boletines individuales (plan 02).
