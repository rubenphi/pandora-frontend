# Plan de trabajo — Evaluaciones

- **Origen:** ColegiosOnline `evdocente.php`
- **Estado:** Anulado (el sistema actual de cuestionarios y evaluaciones de Pandora supera el flujo de ColegiosOnline; no se replicará)
- **Prioridad:** Media
- **Destino sugerido en Pandora:** ampliación de `CuestionariosPage.vue` / `CrearCuestionario.vue`

## 1. Descripción

Creación, programación y copia de evaluaciones por grado y área, con preguntas de cuatro opciones,
fechas de apertura/cierre y resultados de los estudiantes. En Pandora ya existe un submódulo muy
avanzado de cuestionarios; el plan es conectarlo con el flujo de notas.

## 2. Funcionalidades observadas

- Texto: *“Crea, programa y copia evaluaciones de tus áreas, edita sus preguntas y revisa los resultados.”*
- Árbol **Grados y Áreas** con contador de evaluaciones por área (ej. `QUINTO / Lengua Castellana / 0`).
- Botón **NUEVA EVALUACIÓN** y opción de copiar una evaluación propia.
- Campos: **Apertura**, **Cierre**, **Estado**, **Preguntas**, **Presentaron**.
- Preguntas con cuatro opciones (texto y/o imagen) y marca de respuesta correcta.
- Los estudiantes presentan entre la fecha de apertura y la de cierre.
- Tabla inferior de resultados por evaluación.

## 3. Similitudes con Pandora

- `CuestionariosPage.vue`, `CrearCuestionario.vue` y `CrearPregunta.vue` ya cubren creación de preguntas con imagen y cuatro opciones.
- `CuestionarioResult.vue`, `PreguntaResult.vue` y `VerRevision.vue` ya muestran resultados.
- `ConfiguracionEvaluacionPage.vue` gestiona parámetros de evaluación.
- `courseAccessGuard` controla acceso de estudiantes a cuestionarios.
- `NotasPage.vue` es el destino natural de las calificaciones resultantes.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/CuestionariosPage.vue` | Listado de evaluaciones por curso/área. |
| `src/views/CrearCuestionario.vue` | Alta y programación de fechas. |
| `src/views/CrearPregunta.vue` | Preguntas con texto/imagen y opción correcta. |
| `src/views/NotasPage.vue` | Volcar resultado a la planilla de notas. |
| `src/views/ConfiguracionEvaluacionPage.vue` | Reglas de calificación y recuperación. |
| `src/router/index.js` | Rutas existentes `:lessonId`; agregar filtro por periodo/año. |
| `courseAccessService.js` | Ventana de apertura/cierre ya implementada. |

## 5. Plan de trabajo

1. **Mapeo de conceptos**
   1. Evaluación de ColegiosOnline ↔ cuestionario/actividad de Pandora.
   2. Definir cómo se deriva la nota (aciertos, porcentaje, escala 1–5).
2. **Backend / API**
   1. Asociar cuestionario a curso/área/periodo/año.
   2. Copiar cuestionario existente con todas sus preguntas.
   3. Registrar presentación y resultado por estudiante.
   4. Endpoint de volcado a planilla (`NotasPage.vue`).
3. **Vista**
   1. Árbol grado → área con contadores.
   2. Tabla: Evaluación, Estado, Apertura, Cierre, Preguntas, Presentaron.
   3. Acciones: Nueva, Copiar, Editar, Ver resultados, Volcar notas.
4. **Pruebas**
   1. Fuera de la ventana de fechas el estudiante no puede presentar.
   2. Copiar evaluación duplica preguntas e imágenes, no solo el encabezado.
   3. El volcado a notas es idempotente (no duplica calificaciones).

## 6. Criterios de aceptación

- El docente ve solo las evaluaciones de sus áreas.
- Los resultados se pueden revisar y exportar a la planilla.
- La copia preserva preguntas, imágenes y respuesta correcta.

## 7. Decisiones pendientes para el chat específico

- ¿La nota se calcula automáticamente o el docente la ajusta antes de volcar?
- ¿Se permite recuperación/representación?
- ¿Qué pasa con preguntas sin imagen soportada en el evaluador?

## 8. Fuera de alcance

- Pruebas tipo Saber (plan 12).
- Diseño de nuevos tipos de pregunta (ya existe `CrearPregunta.vue`).
