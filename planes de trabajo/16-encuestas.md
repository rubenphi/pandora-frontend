# Plan de trabajo — Encuestas

- **Origen:** ColegiosOnline `fe.php` (*“Elecciones y encuestas”*)
- **Estado:** Implementado (el módulo de encuestas ya está cubierto en Pandora; el módulo de elecciones y gobierno escolar se separa en el [Plan 28](28-gobierno-escolar-y-elecciones.md))
- **Prioridad:** Media
- **Destino sugerido en Pandora:** `src/views/EncuestasPage.vue`, `CrearEncuesta.vue`, `EncuestaView.vue`

## 1. Descripción

Creación y aplicación de encuestas y elecciones institucionales. El sistema original las agrupa
bajo **Formularios → Encuestas** y en el panel aparecen como *“Elecciones y encuestas”*.

## 2. Funcionalidades observadas

- Módulo **Encuestas** en el menú *Formularios*.
- En la landing del proveedor se mencionan encuestas y formularios como parte de la plataforma.
- No se exploraron campos internos en detalle durante la sesión (no se creó ninguna encuesta).

## 3. Similitudes con Pandora

Pandora ya tiene un subsistema de encuestas completo:

- `EncuestasPage.vue`, `CrearEncuesta.vue`, `EncuestaView.vue`.
- `SurveyTemplateManager.vue` y `/admin/plantillas-encuestas`.
- `OmrMenuPage.vue`, `OmrSurveyReader.vue`, `OmrSurveyResultsView.vue` para encuestas OMR impresas.
- `OmrParentSurveyLauncher.vue` y `OmrStudentSurveyLauncher.vue` para padres y estudiantes.
- `routes /encuestas`, `/encuestas/crear`, `/encuestas/editar/:id`, `/encuestas/:id`.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/EncuestasPage.vue` | Punto de entrada existente; no rehacer. |
| `src/views/SurveyTemplateManager.vue` | Plantillas reutilizables. |
| `src/views/OmrSurveyResultsView.vue` | Resultados y exportación. |
| `src/router/index.js` | Rutas ya definidas; solo agregar filtros por año/rol si faltan. |
| `src/globalService.js` | Roles para publicar/respond encuestas. |

## 5. Plan de trabajo

1. **Auditoría de brechas**
   1. Comparar `fe.php` con `EncuestasPage.vue` en un chat específico.
   2. Listar funciones missing (ej. elecciones con candidatos, control de votantes).
2. **Si hay brechas**
   1. Agregar tipo `eleccion` con candidatos y registro de votante único.
   2. Agregar fechas de apertura/cierre y ámbito (sede/curso/grupo).
   3. Resultados con gráficas y exportación.
3. **Si no hay brechas**
   1. Documentar que el módulo ya está cubierto y solo enlazarlo desde `PanelPage.vue`.
4. **Pruebas**
   1. Un votante no puede votar dos veces.
   2. Los resultados respetan el ámbito de la encuesta.

## 6. Criterios de aceptación

- Queda documentado si Pandora cubre o no el módulo original.
- Si se implementa elección, se garantiza unicidad de voto.

## 7. Decisiones pendientes para el chat específico

- ¿Se necesitan elecciones (personero/contralor) o solo encuestas?
- ¿Voto secreto o nominativo?
- ¿Se integra con los QR de estudiantes?

## 8. Fuera de alcance

- Rehacer el módulo de encuestas actual.
- Sistema de mensajería (plan 17).
