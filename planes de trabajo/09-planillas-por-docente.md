# Plan de trabajo — Planillas por docente

- **Origen:** ColegiosOnline `ip.php`
- **Estado:** Implementado (`pandora-nest/src/modules/period-reports` y `src/views/PlanillasPeriodoPage.vue`)
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `src/views/PlanillasDocentePage.vue`, ruta `/admin/planillas`

## 1. Descripción

Portal de entrada a las planillas de notas asignadas al docente: resume cuántas planillas,
grados y sedes tiene a cargo y abre cada periodo (`Periodo 1` … `Final`) en la planilla correspondiente.

## 2. Funcionalidades observadas

- Encabezado: **PLANILLAS DISPONIBLES** — *“Estas son las planillas de áreas/asignaturas que tienes asignadas. Abre la planilla de notas de cada periodo.”*
- Resumen: **9 planillas · 8 grados · 2 sedes** (valores de la sesión explorada).
- Leyenda: **Guardada** / **Pendiente** por planilla.
- Agrupación por **sede → grado → área/asignatura**, con un botón por periodo: **Periodo 1**, **Periodo 2**, **Periodo 3**, **Periodo 4**, **Final**.
- Botón superior **Exportar**.

## 3. Similitudes con Pandora

- `NotasPage.vue` ya es la planilla de notas real, con ruta `/admin/notas/:cursoId/:areaId/:year`.
- `CursosPage.vue` y `GestionAreasPage.vue` gestionan sede/curso/área.
- `PanelPage.vue` ya es el hub de módulos administrativos.
- `courseAccessService.js` controla acceso a cursos/actividades; puede inspirar el acceso por asignación.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/NotasPage.vue` | Destino de cada botón de periodo. |
| `src/views/CursosPage.vue` | Sedes y cursos asignados al docente. |
| `src/views/GestionAreasPage.vue` | Áreas por curso. |
| `src/courseAccessService.js` | Verificar que el docent tenga asignada el área. |
| `src/router/index.js` | Ruta `/admin/planillas` con guard `adminOprofesor()`. |
| `src/globalService.js` | Usuario y año activo (`selectedYear()`). |
| `xlsx-js-style` | Exportar resumen de planillas. |

## 5. Plan de trabajo

1. **Servicio de asignaciones**
   1. Obtener áreas/asignaturas del docente para el año activo.
   2. Agrupar por sede → curso → área.
   3. Calcular estado **Guardada/Pendiente** por periodo (según existencia de notas guardadas).
2. **Vista**
   1. Tarjetas de resumen: planillas, grados, sedes.
   2. Lista agrupada con botones de periodo.
   3. Navegación a `NotasPage.vue` con parámetros de curso/área/año/periodo.
   4. Botón **Exportar** del resumen.
3. **Permisos**
   1. Docente ve solo sus asignaciones.
   2. Coordinador/director puede ver todas (o las de su sede).
4. **Pruebas**
   1. Los contadores coinciden con el número de botones visibles.
   2. El estado *Pendiente* cambia a *Guardada* al guardar notas.
   3. No se muestran áreas no asignadas.

## 6. Criterios de aceptación

- Cada botón abre la planilla correcta con el periodo preseleccionado.
- El resumen respeta año y rol del usuario.
- La exportación coincide con la lista visible.

## 7. Decisiones pendientes para el chat específico

- ¿“Guardada” significa que existe al menos una nota o que se cerró el periodo?
- ¿El coordinador puede abrir planillas de otros docentes?
- ¿Se muestra el periodo `Final` aunque no esté habilitado?

## 8. Fuera de alcance

- Edición de notas (ya existe en `NotasPage.vue`).
- Diseño de juicios generales (plan 10).
