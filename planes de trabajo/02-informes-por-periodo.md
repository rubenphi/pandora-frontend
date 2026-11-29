# Plan de trabajo — Informes académicos por periodo

- **Origen:** ColegiosOnline `informes.php`
- **Estado:** Por implementar
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `src/views/InformesPeriodoPage.vue`, ruta `/admin/informes`

## 1. Descripción

Generación, visualización, borrado y envío de informes de notas por periodo académico.
Incluye control de estado por estudiante y periodo, gestión del correo del acudiente y
descarga de un listado de estudiantes con informes faltantes.

## 2. Funcionalidades observadas

- Encabezado: **INFORMES ACADÉMICOS POR PERIODO** — *“Visualiza, corrige, y genera los informes académicos, opcionalmente puedes enviar por correo con los enlaces necesarios para el descargue de estos informes.”*
- Selectores: **Grado**, **Fecha de Visualización de Boletines** (campo `date`, ej. `2026-04-10`) y **Periodo** (`1P`, `2P`, `3P`, `4P`, `FINAL`).
- Tabla por estudiante con columnas:
  - **Número**, **Nombre**, **Estado**
  - **Informes Generados** (insignias por periodo)
  - **Visualizar 1P** (el encabezado cambia con el periodo elegido)
  - **Generar Informe / Generar PDF**
  - **Borrar Informe / Borrar PDF**
  - **Enviar Correo / Enviar Correos**
  - **Correo**
- Botones superiores: **Reporte Anual** y **Faltantes 1P** (el texto cambia a `Faltantes <periodo>`).
- `Faltantes <periodo>` descarga un PDF de estudiantes sin informe de ese periodo.
- Acción de pie: **Asignar Email de Acudientes** — *“Asignar el correo de los acudientes a los estudiantes que no tengan uno en su hoja de matrícula.”*
- Al visualizar, se obtiene un enlace al PDF mediante una API interna y se abre en pestaña nueva.
- Las acciones masivas usan casillas de selección “seleccionar todo” por columna.

### Contenido real del PDF generado (verificado con un ejemplo)

El usuario compartió un `INFORME VALORATIVO` generado desde este módulo: estudiante `ARENAS ARBELAEZ VALERY SOFIA`, grado `SEXTO 1`, sede `FRANCISCO JOSE DE CALDAS`, **Tercer Informe**, fecha `2026-09-12`. Contiene:

- **Cabecera:** institución, sede, estudiante, grado, código, documento, periodo y fecha.
- **Tabla por área/asignatura:** columnas `P1`, `P2`, `Fall` (fallas), `IHS` (aparentemente intensidad horaria semanal), `Nota` y `Desempeño` (`BAJO` / `BÁSICO` / `ALTO` / `SUPERIOR`), seguidas de juicios/descriptores cualitativos por área.
- **Pie:** `PUESTO DEL ALUMNO: 20 - PROMEDIO DEL ALUMNO: 3.92 - LLEGADAS TARDE: 0`.
- **OBSERVACIONES:** etiqueta presente, vacía en el ejemplo.
- **Escala de desempeño nacional**, firma de rectoría y director de grado.
- Sitio web con **clave de acceso** y leyenda *“Scanee el Código para Más Información”* (QR).

**Corrección al hallazgo anterior:** el informe sí incluye inasistencias por área (`Fall`) y llegadas tarde en el resumen; también calcula puesto y promedio. En el ejemplo no aparece texto de observaciones de convivencia, pero el campo `OBSERVACIONES` existe y podría diligenciarse.

## 3. Similitudes con Pandora

- `NotasPage.vue` ya tiene selector de periodo, botón **Descargar Planilla** y menú **Reportes**: es el punto natural de entrada.
- `NotasPage.vue` ya trabaja con `cursoId`, `areaId`, `year` en la ruta `/admin/notas/:cursoId/:areaId/:year`.
- `PanelPage.vue` ya organiza accesos administrativos por tarjetas.
- `xlsx-js-style`, `jspdf` y `html2pdf.js` ya están instalados.
- `PrintableStudentList.vue`, `PrintableStudentSheet.vue` y `PrintableStudentQr.vue` muestran patrones de impresión existentes.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/NotasPage.vue` | Selector de periodo y enlace “Reportes” → nueva pantalla de informes. |
| `src/views/GruposPage.vue` | Fuente del listado de estudiantes del curso. |
| `src/views/gestionUsuarios.vue` / `UpdateUser.vue` | Correo del acudiente asociado al estudiante. |
| `src/views/PrintableStudentList.vue` | Patrón de plantilla PDF institucional. |
| `src/router/index.js` | Ruta `/admin/informes` con guard `adminOprofesor()` o `adminOdirectivo()`. |
| `src/globalService.js` | `adminOdirectivo()` para generar/enviar; docente solo consulta (a definir). |
| `jspdf` / `html2pdf.js` | Generación de informes PDF. |
| `xlsx-js-style` | Exportación del listado de estados. |

## 5. Plan de trabajo

1. **Modelo de datos**
   1. `informe`: estudianteId, periodo, año, estado, fechaGeneracion, urlPdf, generadoPor, fechaVisualizacion.
   2. `acudiente`: estudianteId, nombre, email, principal (boolean).
   3. Historial de generación/borrado/envío.
2. **Backend / API**
   1. Listado por curso/periodo con estado por estudiante.
   2. Generar PDF individual y masivo (cola de trabajos).
   3. Borrar informe/PDF con confirmación y auditoría.
   4. Obtener enlace de visualización.
   5. Envío por correo individual y masivo con registro de resultado (entregado/fallido).
   6. Asignación masiva de correos de acudientes.
   7. Listado de faltantes por periodo.
3. **Vista**
   1. Filtros grado / fecha de visualización / periodo.
   2. Tabla con insignias por periodo y selección múltiple por columna.
   3. Botones: Visualizar, Generar, Generar PDF, Borrar, Enviar.
   4. Modal de confirmación reutilizable antes de borrar o enviar masivamente.
4. **Plantilla PDF**
   1. Diseño configurable por institution (membrete, firma, QR de validación).
   2. Incluir notas por área, promedio del periodo, observaciones y juicios.
   3. Vista previa antes de generar.
5. **Pruebas**
   1. Cambiar de periodo actualiza columnas, encabezados y conteo de faltantes.
   2. Generar/borrar/enviar respeta permisos y deja auditoría.
   3. Estudiantes sin correo aparecen en la gestión de acudientes.

## 6. Criterios de aceptación

- Es posible visualizar, generar, borrar y enviar informes por periodo sin recargar la página.
- El listado de faltantes coincide con las insignias vacías de la tabla.
- Cada envío queda registrado con destinatario y estado.
- La fecha de visualización se respeta en el enlace entregado al acudiente.

## 7. Decisiones pendientes para el chat específico

- ¿Generar el PDF al guardar la nota o solo bajo demanda?
- ¿Un mismo informe puede regenerarse y conservar versiones anteriores?
- ¿El docente puede enviar correos o solo el coordinador?
- ¿Qué se muestra en el informe: solo notas o también inasistencias/observaciones? **Resuelto con el ejemplo real:** el `INFORME VALORATIVO` incluye notas `P1`/`P2`/`Nota`, **fallas por área (`Fall`)**, `LLEGADAS TARDE`, **puesto y promedio** en el pie, y un campo `OBSERVACIONES` (vacío en el ejemplo). No incluyó texto de observaciones de convivencia, pero el espacio existe. **Recomendación:** conservar esos bloques y hacer configurable el contenido de `OBSERVACIONES`, con acceso restringido a coordinación (plan 01).

## 8. Fuera de alcance

- Cálculo del promedio anual (ver plan `03-reporte-anual-y-promedios.md`).
- Diseño de un nuevo sistema de correos (ver plan `17-correo-y-mensajes.md`).
