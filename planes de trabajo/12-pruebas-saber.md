# Plan de trabajo — Pruebas tipo Saber

- **Origen:** ColegiosOnline `pf.php`
- **Estado:** Por implementar
- **Prioridad:** Media
- **Destino sugerido en Pandora:** `src/views/PruebasSaberPage.vue`, ruta `/admin/pruebas-saber`

## 1. Descripción

Hasta cuatro simulacros de pruebas tipo Saber por año, con preguntas comunes de todas las áreas
activas. El sistema original mostró una restricción interesante: *“Coordinación no tiene habilitado
guardar preguntas en este momento: solo puedes consultarlas.”*

## 2. Funcionalidades observadas

- Texto: *“Crea las preguntas de la Prueba Saber del periodo para tus áreas.”*
- Árbol **Prueba 1: Niveles y Áreas** con grados y áreas (ej. `QUINTO / Lengua Castellana / 0`).
- Instrucción: elegir nivel y área, escribir cada pregunta con cuatro opciones (texto y/o imagen), marcar la correcta y **GUARDAR**.
- *“Los estudiantes presentan en una sola prueba las preguntas activas de todas las áreas.”*
- Bloque **Preguntas** y aviso de solo consulta para coordinación.

## 3. Similitudes con Pandora

- Reutiliza casi todo `CrearPregunta.vue` (texto, imagen, cuatro opciones, correcta).
- Reutiliza `CuestionarioView.vue`, `CuestionarioResult.vue` y `courseAccessGuard`.
- `OmrRead.vue` y las plantillas OMR permiten aplicar hojas de respuesta impresas.
- `ConfiguracionEvaluacionPage.vue` para parámetros de simulacro.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/CrearPregunta.vue` | Alta de preguntas de cada área. |
| `src/views/PrintableStudentSheet.vue` / OMR | Hoja de respuestas impresa y lectura. |
| `src/views/CuestionarioView.vue` | Presentación de la prueba. |
| `src/views/CuestionarioResult.vue` | Resultados globales y por área. |
| `src/globalService.js` | `adminOprofesor()` edita; `adminOdirectivo()` solo consulta (según regla original). |
| `src/router/index.js` | Ruta `/admin/pruebas-saber` con guard. |

## 5. Plan de trabajo

1. **Modelo de datos**
   1. `simulacro`: año, número (1–4), fecha, activo.
   2. `preguntaSimulacro`: simulacroId, gradoId, areaId, texto, imagen, opciones, correcta.
   3. `resultadoSimulacro`: estudianteId, simulacroId, puntaje por área.
2. **Backend / API**
   1. CRUD de simulacros y preguntas.
   2. Composición automática de la prueba del estudiante con preguntas activas de todas sus áreas.
   3. Cálculo de puntaje global y por área.
3. **Vista**
   1. Árbol grado/área con contadores.
   2. Editor de preguntas (reutilizar componente existente).
   3. Aviso de modo solo lectura para coordinador.
   4. Resultados y exportación XLSX.
4. **Pruebas**
   1. Un simulacro activo junta preguntas de varias áreas sin duplicar.
   2. Coordinador no puede guardar preguntas.
   3. Los resultados se pueden imprimir/exportar.

## 6. Criterios de aceptación

- Máximo cuatro simulacros por año.
- La prueba del estudiante contiene las preguntas activas de todas sus áreas.
- La restricción de rol es explícita y verificable.

## 7. Decisiones pendientes para el chat específico

- ¿Mantener la restricción de coordinador o permitirle editar?
- ¿Puntaje por área o solo global?
- ¿Se integra con OMR o solo con cuestionario digital?

## 8. Fuera de alcance

- Evaluaciones de clase (plan 11).
- Calibración/estadística psicométrica avanzada.
