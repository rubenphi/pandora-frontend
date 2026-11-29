# Plan de trabajo — Juicios generales

- **Origen:** ColegiosOnline `ijg.php`
- **Estado:** Por implementar
- **Prioridad:** Media
- **Destino sugerido en Pandora:** `src/views/JuiciosGeneralesPage.vue`, ruta `/admin/juicios`

## 1. Descripción

Catálogo institucional de juicios valorativos generales del año, identificado por códigos de hasta
4 dígitos. Se usa para completar informes/boletines con frases pedagógicas estandarizadas.

## 2. Funcionalidades observadas

- Texto: *“Juicios valorativos generales del año (códigos de hasta 4 dígitos). Escribe en el encabezado de cada columna para buscar.”*
- Resumen: **182 juicios** y paginación (*Registros: 1–50 de 182*, *Página 1 de 4*).
- Columnas **Cod** y **Juicio** con búsqueda por encabezado.
- Ejemplos de códigos: `1001 No alcanzó los logros por inasistencia`, `1002 No asistió a las actividades de nivelación`, `1004 Es responsable con sus actividades académicas`, `1026 Se observa progreso en sus estudios, felicitaciones`.
- Botón **Exportar**.

## 3. Similitudes con Pandora

- `GestionAreasPage.vue` y `ConfiguracionEvaluacionPage.vue` son catálogos configurables con tabla/búsqueda.
- `InformesPeriodoPage.vue` (plan 02) y su plantilla PDF necesitan estos juicios.
- `ilb.php` (plan 14) es el análogo por área; ambos pueden compartir componente de catálogo.
- `xlsx-js-style` ya permite exportar.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/InformesPeriodoPage.vue` (nuevo) | Consumir juicios al generar el boletín. |
| `src/views/CodigosPorAreaPage.vue` (nuevo, plan 14) | Compartir componente `CatalogoJuicios.vue`. |
| `src/views/GestionAreasPage.vue` | Patrón de alta/edición con validación. |
| `src/router/index.js` | Ruta `/admin/juicios` con guard `adminOdirectivo()`. |
| `xlsx-js-style` | Exportación del catálogo. |

## 5. Plan de trabajo

1. **Modelo de datos**
   1. `juicioGeneral`: codigo (único, 1–4 dígitos), texto (máx. longitud configurable), activo, año.
   2. Historial de cambios (quién y cuándo).
2. **Backend / API**
   1. CRUD con validación de código duplicado.
   2. Listado paginado con búsqueda por código/texto.
   3. Exportación XLSX.
3. **Vista**
   1. Tabla paginada con filtros en encabezado.
   2. Alta/edición/eliminación con confirmación.
   3. Botón **Exportar** y selector de año.
4. **Integración**
   1. Selector de juicios en la plantilla de informes (plan 02).
   2. Bloque de juicios en el PDF anual (plan 03).
5. **Pruebas**
   1. No se permiten códigos duplicados ni fuera de rango.
   2. Los juicios inactivos no aparecen en los informes.
   3. La exportación respeta la búsqueda activa.

## 6. Criterios de aceptación

- El catálogo es paginado y buscable por ambas columnas.
- Los juicios se pueden seleccionar desde el generador de informes.
- Los cambios quedan auditados.

## 7. Decisiones pendientes para el chat específico

- ¿Los juicios son por año lectivo o globales?
- ¿Se pueden editar códigos ya usados en informes generados?
- ¿Máximo de caracteres por juicio?

## 8. Fuera de alcance

- Descriptores por área (plan 14).
- Redacción automática de juicios con IA.
