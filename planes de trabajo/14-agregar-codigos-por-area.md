# Plan de trabajo — Agregar códigos/descriptores por área

- **Origen:** ColegiosOnline `ilb.php`
- **Estado:** Implementado (`code-banks` y `personal-codes` en `period-reports` y `src/views/PlanillasPeriodoPage.vue`)
- **Prioridad:** Media
- **Destino sugerido en Pandora:** `src/views/CodigosPorAreaPage.vue`, ruta `/admin/codigos-area`

## 1. Descripción

Administración de descriptores (juicios cortos) asociados a un **grado y área**. Permite completar
las planillas diarias usando códigos en lugar de texto libre.

## 2. Funcionalidades observadas

- Encabezado: **AGREGAR CÓDIGOS POR GRADO Y ÁREA**.
- Texto: *“Aquí podrás agregar Descriptores para el grado y área que tengas seleccionado. Solo se pueden editar o borrar los que todavía no se han usado en ninguna nota.”*
- Árbol de grados/áreas del docente (QUINTO, SEXTO, SÉPTIMO, OCTAVO, DÉCIMO, ONCE).
- Botones: **Exportar Juicios**, **COPIAR DESDE…**, **COMPLETAR CÓDIGOS**, **AGREGAR DESCRIPTORES**.
- Reglas: códigos entre **101 y 999**; códigos repetidos, fuera de rango o ya existentes se marcan en rojo y no se guardan; cada juicio admite hasta **2500 caracteres**.
- Afectan a todos los docentes que tengan el mismo grado-área.
- Tabla editable de 10 filas con columnas **Cod** y **Juicio**.

## 3. Similitudes con Pandora

- `GestionAreasPage.vue` y `ConfiguracionEvaluacionPage.vue` ya gestionan catálogos por área.
- `NotasPage.vue` puede consumir los descriptores al registrar calificaciones/juicios.
- El plan `10-juicios-generales.md` define un catálogo hermano (juicios globales del año).
- `xlsx-js-style` para **Exportar Juicios**.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/NotasPage.vue` | Selector de descriptores al diligenciar notas. |
| `src/views/JuiciosGeneralesPage.vue` (nuevo) | Compartir componente `CatalogoJuicios.vue`. |
| `src/views/GestionAreasPage.vue` | Resolver grado/área del usuario. |
| `src/router/index.js` | Ruta `/admin/codigos-area` con guard `adminOprofesor()`. |
| `xlsx-js-style` | Exportación de descriptores. |

## 5. Plan de trabajo

1. **Modelo de datos**
   1. `descriptor`: cursoId, areaId, codigo, texto, activo, usadoEnNota (calculado).
   2. Restricción única por curso+área+código.
2. **Backend / API**
   1. CRUD con validación de rango 101–999 y longitud 2500.
   2. Bloqueo de edición/borrado si ya fue usado en una nota.
   3. Copiar descriptores desde otro curso/área.
   4. Completar códigos automáticamente (secuencia).
   5. Exportación XLSX.
3. **Vista**
   1. Árbol grado/área con contadores.
   2. Tabla editable de 10 filas con validación visual en rojo.
   3. Botones **COPIAR DESDE…**, **COMPLETAR CÓDIGOS**, **AGREGAR DESCRIPTORES**, **Exportar Juicios**.
4. **Integración**
   1. Selector de descriptores en `NotasPage.vue`.
   2. Registro del código usado en cada nota para bloquear cambios posteriores.
5. **Pruebas**
   1. Códigos inválidos se marcan y no se guardan.
   2. Un descriptor usado no se puede editar ni borrar.
   3. Copiar desde otra área respeta el rango y evita duplicados.

## 6. Criterios de aceptación

- Las reglas de validación son visibles en pantalla y se aplican en backend.
- Los descriptores aparecen al registrar notas en el mismo grado/área.
- La exportación incluye solo los descriptores activos.

## 7. Decisiones pendientes para el chat específico

- ¿Los códigos los define cada docente o son globales por grado-área (como en el original)?
- ¿Se permite desactivar en vez de borrar?
- ¿Copiar desde otra sede o solo dentro de la misma?

## 8. Fuera de alcance

- Juicios generales anuales (plan 10).
- Redacción de juicios con IA.
