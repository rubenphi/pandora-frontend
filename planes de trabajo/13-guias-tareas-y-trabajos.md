# Plan de trabajo — Guías, tareas y trabajos

- **Origen:** ColegiosOnline `gtt.php` (módulo **Tareas** en el panel: *“Envía tareas, guías, documentos y videos a tus alumnos.”*)
- **Estado:** Anulado (el flujo actual de actividades, lecciones y materiales de Pandora supera el de ColegiosOnline; no se replicará)
- **Prioridad:** Media
- **Destino sugerido en Pandora:** `src/views/TareasPage.vue`, ruta `/admin/tareas`

## 1. Descripción

Envío de tareas, guías, documentos y videos a estudiantes, con seguimiento de entrega e impacto
en las planillas diarias de notas.

> Nota: la exploración directa de `gtt.php` no se detalló campo por campo; este plan se basa en la descripción del módulo en el panel y en las funcionalidades ya existentes de Pandora. Si se necesita exactitud total, abrir un chat específico para volver a consultar el módulo original.

## 2. Funcionalidades observadas / referidas

- Descripción del panel: **Tareas** — *“Envía tareas, guías, documentos y videos a tus alumnos.”*
- En la landing pública del proveedor: *“Por qué recibir +500 correos con tareas o trabajos cuando puedes recibirlas de forma ordenada, enviando observaciones y notas que te quedan incluidas en las planillas diarias”*.
- En el sitio institucional existe un enlace público **Tareas**.

## 3. Similitudes con Pandora

Pandora ya tiene una implementación muy completa de este dominio:

- `CrearActividad.vue`, `ActividadView.vue` y `RevisarActividad.vue` para tareas y calificación.
- `CrearMaterial.vue`, `MaterialView.vue`, `CrearLeccion.vue` y `LeccionesAreaPage.vue` para guías y documentos.
- `EvaluarPares.vue` y `EvaluacionGrupal.vue` para trabajo colaborativo.
- `ConfiguracionPermisos.vue` para permisos por actividad.
- `NotasPage.vue` para el volcado de calificaciones.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/CrearActividad.vue` | Alta de tareas con fecha límite. |
| `src/views/RevisarActividad.vue` | Calificación y retroalimentación. |
| `src/views/CrearMaterial.vue` / `MaterialView.vue` | Guías, documentos y videos. |
| `src/views/NotasPage.vue` | Volcado de nota de la tarea a la planilla. |
| `src/views/ConfiguracionPermisos.vue` | Permisos por actividad/grupo. |
| `src/router/index.js` | Posible ruta unificada `/admin/tareas` como índice de actividades. |

## 5. Plan de trabajo

1. **Verificar brechas**
   1. Volver a consultar `gtt.php` en un chat específico para confirmar campos exactos.
   2. Comparar con `CrearActividad.vue` y listar lo que falta (ej. envío masivo por correo).
2. **Índice unificado**
   1. Pantalla que liste actividades, materiales y lecciones por curso/área/periodo.
   2. Filtros por tipo, estado y fecha.
3. **Integración**
   1. Enlace desde el panel a las pantallas existentes (evitar duplicar código).
   2. Volcado de nota a `NotasPage.vue` desde `RevisarActividad.vue`.
   3. Notificación al estudiante al publicar tarea (ver plan 17).
4. **Pruebas**
   1. No se crean actividades duplicadas al usar el índice.
   2. La nota volcada aparece en el periodo correcto.

## 6. Criterios de aceptación

- Existe un punto único para ver tareas, guías y materiales por curso.
- Las acciones abren los componentes ya existentes, sin reimplementarlos.
-El volcado de notas es consistente con `NotasPage.vue`.

## 7. Decisiones pendientes para el chat específico

- ¿Crear una nueva vista o solo un enlace en `PanelPage.vue`?
- ¿Notificar por correo, por mensajería interna o ambas?
- ¿Las tareas influyen automáticamente en la nota del periodo?

## 8. Fuera de alcance

- Rehacer `CrearActividad.vue` o `CrearMaterial.vue`.
- Sistema de correos completo (plan 17).
