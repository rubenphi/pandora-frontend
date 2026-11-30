# Plan de trabajo — Informe de convivencia

- **Origen:** Requerimiento interno; derivado del plan 03 (`03-reporte-anual-y-promedios.md`), donde se decidió excluir las observaciones de convivencia del informe anual académico.
- **Estado:** Por implementar
- **Prioridad:** Media-Alta
- **Destino sugerido en Pandora:** extensión de `src/views/ObservadorPage.vue` + `src/utils/informeConvivenciaPdf.js`

## 1. Descripción

Informe aparte para consolidar las observaciones de convivencia registradas en el observador del alumno
(plan 01), con su seguimiento, descargos, compromisos y resultado. No reemplaza al boletín ni al
reporte anual de notas: el plan 03 genera solo el consolidado académico y este plan cubre la
dimensión de convivencia como documento independiente.

El módulo del observador ya existe en el repositorio, así que este plan debe **consumir lo existente**
en lugar de recrear el registro de observaciones.

## 2. Decisiones cerradas (chat del plan 03)

- El informe anual académico **no incluye** observaciones de convivencia.
- La fuente de datos son las observaciones del plan 01: `fecha`, `tipo`, `texto`,
  `accionesPedagogicas`, `seguimiento`, `resultadoObtenido`, `estado`, autor, estudiante, curso y descargo.
- Documento independiente, con identidad institucional del plan 25 (logo, color, firma configurable).
- **Sin QR** ni enlaces de validación pública; 100 % offline.
- Salida en PDF y Excel con los mismos datos.
- Requisitos del índice: estilos `qz-`, light/dark y móvil ~360 px.

## 3. Similitudes con Pandora

- `ObservadorPage.vue` ya filtra observaciones por curso/estudiante/tipo/estado y tiene exportación PDF/XLSX.
- `observadorPdf.js` ya construye el PDF por estudiante y por grupo con `jspdf`.
- `documentBranding.js` resuelve la identidad institucional y la paleta de desempeño.
- `InformesPeriodoPage.vue` (plan 02) es el patrón de botones de generación/descarga y estados.
- `PersonalizacionPage.vue` permite previsualizar documentos con la misma identidad.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/ObservadorPage.vue` | Filtros, listado y acceso al nuevo informe. |
| `src/utils/observadorPdf.js` | Reutilizar/armar el documento PDF (campos y paginación). |
| `src/utils/documentBranding.js` | Logo, color, marca de agua y firmas del plan 25. |
| `pandora-nest/src/modules/observations/*` | Consulta de observaciones y descargos; entity `Observation` con `tipo`, `estado` y `resultadoObtenido`. |
| `src/globalService.js` | Permisos: docente/coordinación/rector según se defina. |
| `src/router/index.js` / `PanelPage.vue` | Ruta y acceso desde el panel si se separa de `/admin/observador`. |
| `xlsx-js-style` | Versión editable del informe. |

## 5. Plan de trabajo

1. **Definir alcance del informe**
   1. por estudiante, por curso/grupo o ambos;
   2. agrupación por año lectivo y, si aplica, por periodo;
   3. incluir solo `Convivencia` o también `Positiva`;
   4. cómo mostrar casos abiertos o en seguimiento.
2. **Consulta de datos**
   1. Reutilizar `GET /observations` con filtros de curso, estudiante, año, tipo y estado.
   2. Incluir descargo, compromisos, seguimiento y resultado según el alcance definido.
3. **Servicio de cálculo / resumen**
   1. Conteo por estudiante y curso: total, respondidos, pendientes y cerrados.
   2. Función pura reutilizable por PDF y Excel.
4. **Plantilla PDF y Excel**
   1. Cabecera institucional del plan 25, sin QR.
   2. Tabla/resumen por estudiante y detalle de observaciones con paginación.
   3. Firma configurable.
5. **Vista**
   1. Botón *Informe de convivencia* en `ObservadorPage.vue` con filtros ya existentes.
   2. Vista previa paginada antes de descargar.
   3. Descarga PDF y Excel.
6. **Pruebas**
   1. Permisos por rol y propiedad de observaciones.
   2. Casos sin descargo, con caso abierto y con observaciones positivas.
   3. QA light/dark, ~360 px y offline.

## 6. Criterios de aceptación

- El informe es un documento independiente del informe anual académico del plan 03.
- Los datos salen del observador real, sin duplicar registros ni lógica de propiedad.
- PDF y Excel contienen los mismos datos y respetan los filtros activos.
- Aplica la identidad institucional del plan 25; sin configuración usa el fallback `qz-`.
- No aparece QR ni leyenda de escaneo; funciona sin red.
- La vista pasa revisión visual en light, dark y móvil ~360 px.

## 7. Decisiones pendientes para el chat específico

- ¿El informe se genera por estudiante, por curso o ambos?
- ¿Se agrupa por periodo o solo por año lectivo?
- ¿Se incluyen las observaciones de tipo `Positiva`?
- ¿Se incluyen descargos y compromisos completos o solo un resumen?
- ¿Los casos abiertos/en seguimiento se marcan con aviso?
- ¿Quién puede generarlo: coordinación/rector, docente o ambos?

## 8. Fuera de alcance

- Registro/edición de observaciones (plan 01).
- Promedios, puestos e inasistencias del informe anual (plan 03).
- Envío de correos o notificaciones externas.
