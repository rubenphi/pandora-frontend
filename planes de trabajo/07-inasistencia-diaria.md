# Plan de trabajo — Inasistencia diaria

- **Origen:** ColegiosOnline `fallas.php`
- **Estado:** Implementado (`GET /attendance/monthly-sheet` y pestaña Planilla Mensual en `src/views/AsistenciaPage.vue`)
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** ampliación de `src/views/AsistenciaPage.vue` + nueva vista coordinador `src/views/InasistenciasPage.vue`

## 1. Descripción

Planilla mensual de inasistencias por **mes, grado y área**, con una celda por estudiante y día.
En Pandora ya existe control de asistencia general; este plan agrega la dimensión **por área**
y la vista de coordinación transversal.

## 2. Funcionalidades observadas

- Texto: *“Solo aparecen los grados y áreas que estén en el horario, puedes editarlo en el botón IR A HORARIO DE CLASE.”*
- Selectores: **MES** (enero–diciembre), **GRADO**, **AREA** (las áreas dependen del horario del grado).
- Botón **Ver Calendario Completo**.
- Leyenda: **FALLA SIN GUARDAR**, **FALLA GUARDADA**, **SIN FALLA**; fines de semana marcados visualmente.
- Tabla con fila por estudiante y columnas 1…30; cada celda lleva datos internos (`data-dia`, `data-numero`, `data-valor`, `data-bloque`).
- Botón de impresión por alumno en la primera columna.
- Botón **Ir a Horario de Clase** para configurar en qué áreas se toma la asistencia.
- El **informe valorativo por periodo** refleja estas fallas en una columna `Fall` por área y un total de `LLEGADAS TARDE` en el pie, por lo que este módulo alimenta directamente el informe (plan 02).

## 3. Similitudes con Pandora

- `AsistenciaPage.vue` ya registras asistencia general con filtros de **año, fecha, curso** y pestañas *Tomar Asistencia / Historial*.
- `AsistenciaPage.vue` usa `QzDatePicker` e `ion-select`, componentes reutilizables.
- `ConfiguracionEvaluacionPage.vue` y `GestionAcademica.vue` son referencia para pantallas de configuración.
- `PrintableStudentSheet.vue` ya genera hojas imprimibles por estudiante.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/AsistenciaPage.vue` | Extender con modo “Por área”; reutilizar filtros y guardado. |
| `src/views/GestionAcademica.vue` | Catálogo de áreas y horarios por curso. |
| `src/views/ConfiguracionEvaluacionPage.vue` | Patrón de configuración por grado/área. |
| `src/views/PrintableStudentSheet.vue` | Impresión del reporte por alumno. |
| `src/views/SabanaNotasPage.vue` (nuevo) | Vista *Por Fallas* cruza inasistencia con notas. |
| `src/router/index.js` | Ruta `/admin/inasistencias` con guard `adminOprofesor()`. |
| `jspdf` / `xlsx-js-style` | PDF mensual y Excel de fallas. |

## 5. Plan de trabajo

1. **Modelo de datos**
   1. `falta`: estudianteId, cursoId, areaId, fecha, tipo (`falta`, `llegadaTarde`, `justificada`), autorId, estado (`sinGuardar`, `guardada`).
   2. `horarioArea`: cursoId, areaId, dia, bloque, activo.
2. **Backend / API**
   1. GET de planilla mensual por curso/área.
   2. POST/PATCH de celdas (permite guardar varias a la vez).
   3. GET de horario para poblar el selector de áreas.
   4. Reporte PDF por estudiante y por curso.
3. **Vista**
   1. Selectores mes / grado / área con dependencia entre ellos.
   2. Cuadrícula estudiante × día con estados visuales y fines de semana.
   3. Guardado individual y masivo con indicador *sin guardar / guardada*.
   4. Botón **Ver calendario completo** (vista mensual tradicional).
   5. Botón **Ir a horario de clase** → configuración.
4. **Vista coordinador**
   1. Consulta transversal por grado/área sin poder editar (o con permiso explícito).
   2. Alertas por número de fallas y exportación.
5. **Pruebas**
   1. Solo aparecen áreas configuradas en el horario.
   2. Cambiar de mes recalcula los días y el fin de semana.
   3. El estado *sin guardar* se pierde al salir; el *guardada* persiste.

## 6. Criterios de aceptación

- La planilla muestra una celda por día hábil del mes seleccionado.
- Los cambios guardados son visibles al recargar y en el historial de `AsistenciaPage.vue`.
- La impresión por alumno y el Excel respetan los filtros.
- La vista coordinador no permite edición accidental.

## 7. Decisiones pendientes para el chat específico

- ¿Se unifica este modelo con el de `AsistenciaPage.vue` o se mantiene separado por área?
- ¿Las llegadas tarde se registran aquí o en el módulo de eventos (plan 08)?
- ¿Quién configura el horario: docente, coordinador o administrador?
- ¿Se notifica al acudiente al guardar una falla?

## 8. Fuera de alcance

- Eventos de entrada/salida/comedor (plan 08).
- Cálculo de nota por inasistencia (depende de regla académica, plan 03/04).
