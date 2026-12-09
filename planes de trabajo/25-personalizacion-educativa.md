# Plan de trabajo — Personalización educativa (identidad institucional en documentos)

- **Origen:** Requerimiento interno. Módulo de identidad institucional local para los documentos de Pandora. La eliminación del QR de los informes se gestiona en el plan 02, no en este plan.
- **Estado:** Implementado (`pandora-nest/src/modules/institutes` branding y `src/views/PersonalizacionPage.vue`)
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `pandora-nest/src/modules/institutes/`, `pandora-nest/src/modules/files/`, `pandora-nest/src/modules/period-reports/`, `pandora-frontend/src/views/PersonalizacionPage.vue` (nueva), `pandora-frontend/src/utils/documentBranding.js` (nuevo) y los generadores de PDF existentes.
- **Relación con otros planes:** plan 02 (informes por periodo; consume la identidad y gestiona la supresión del QR), plan 03 (reporte anual), plan 20 (QR interno, fuera de alcance), plan 21 (roles) y plan 22 (auditoría/autorizaciones).

## 1. Descripción

Pandora debe poder ejecutarse **en cualquier escuela, con o sin internet**. Los documentos que se entregan a estudiantes y acudientes (boletines, reportes anuales, planillas, listados, constancias) deben reflejar la identidad de la institución sin depender de servicios externos.

Hoy el boletín oficial se genera en backend con `jsPDF` y muestra el nombre de la institución como texto plano. El bloque QR y su leyenda *“Scanee el Código para Más Información”* se retiran como parte del plan 02 (informes académicos), que es el plan dueño del documento; este módulo se limita a proporcionar la identidad institucional que ese y otros generadores deben aplicar.

Este plan define una **sección de personalización institucional** por institución: logo, marca de agua, color institucional, textos de cabecera/pie, firmas y visibilidad por tipo de documento. Todo se guarda y se renderiza con recursos **locales**, sin CDN, sin fuentes remotas y sin validación online.

## 2. Decisiones cerradas

1. **El QR de documentos para familias se elimina en el plan 02.** Ese plan retira el bloque QR de `period-reports.service.ts` (`QRCode.toDataURL`, `doc.addImage`, rectángulo y leyenda) y decide qué hacer con la dependencia `qrcode`. Este plan no toca esa lógica; solo entrega la configuración de identidad para el boletín.
2. **Los QR internos quedan fuera de alcance.** `QrPreguntas.vue`, `PrintableStudentQr.vue`, el escáner de asistencia y la lectura OMR son herramientas de aula/docente (plan 20) y siguen funcionando sin cambios.
3. **Offline-first estricto:** logo, marca de agua y firmas se guardan en `uploads/branding/{instituteId}/` y se incrustan en el PDF como datos locales (base64/buffer). No se usan URLs públicas, `fetch` a internet, Google Fonts ni servicios de validación.
4. **Configuración por institución**, no global. Si una institución no tiene configuración, se aplican los valores por defecto del sistema (nombre de la institución, sin logo, sin marca de agua, color `qz` actual).
5. **El color institucional no reemplaza la paleta `qz-` de la interfaz.** La UI sigue usando `--qz-color-*` y respeta light/dark. El color de la institución se aplica a los **documentos** (banda de cabecera, líneas de tabla, pie) y, como acento opcional, a elementos permitidos del panel de personalización. Se valida contraste antes de guardarlo.
6. **Los PDF ya generados no se reescriben automáticamente** al cambiar la identidad. La personalización se aplica al generar/regenerar el documento. El “último vigente” del plan 02 se regenera con la configuración vigente en ese momento.
7. **Un solo punto de renderizado.** Se crea un servicio/helper compartido de branding para backend y otro para frontend; los generadores existentes dejan de dibujar su propia cabecera “ad hoc”.

## 3. Situación actual en el código

### Backend

- `Institute` (`src/modules/institutes/institute.entity.ts`) tiene `name`, `academicConfig` (`simple-json`), `exist`, `owner` y relaciones; **no tiene campos de identidad visual**.
- `UpdateInstituteDto` solo acepta `name`, `ownerId`, `exist` y `academicConfig`.
- `FilesService` usa `getUploadsDir()` y expone `GET /files/uploads/:name`; no hay carpeta ni endpoint dedicado a branding.
- `PeriodReportsService.buildPdf()` (`src/modules/period-reports/period-reports.service.ts`) dibuja el encabezado, la tabla de áreas, el resumen y observaciones; el bloque QR que hoy contiene se retira en el plan 02. Es el único generador backend y ya es `async`, por lo que puede cargar imágenes locales sin problema.
- `period_report_audit` ya registra `OFFICIAL_GENERATED`, `REPORT_DOWNLOADED`, `ATTENDANCE_SESSION_SAVED`, etc.; sirve de patrón para auditar cambios de identidad.

### Frontend

- `src/theme/variables.css` define `--ion-color-*`, `--qz-color-purple-*`, `--qz-color-text-*` y sus variantes para `body.dark`, `html.dark`, `.dark` y `prefers-color-scheme`.
- Generadores PDF/HTML que hoy dibujan su propia cabecera o pie:
  - `src/views/NotasPage.vue` (reportes de notas, `jsPDF`),
  - `src/utils/observadorPdf.js`,
  - `src/components/lesson-plan/planeadorPdf.js`,
  - `src/components/functions/omr/omrSheetGenerator.js` (hojas OMR, quedan fuera de la personalización), `surveyPdfGenerator.js`, `customSurveyPdfGenerator.js`,
  - `src/views/PrintableStudentList.vue`, `PrintableStudentSheet.vue`, `PrintableStudentQr.vue`, `PapeleriaPage.vue`,
  - `src/components/MaterialModal.vue`, `MaterialView.vue`, `CuestionarioGeneratorModal.vue`, `AnswerSheet.vue` (`html2canvas`).
- No existe vista de configuración institucional visual; `GestionAcademica.vue` concentra parámetros académicos pero no identidad.

### Planes existentes que se ajustan

- Plan 02: es el plan responsable de eliminar el QR del boletín y dejar sitio web/clave como texto plano; además consume la identidad de este plan.
- Plan 03: usa la firma configurable de este plan en el reporte anual.
- Plan 20: queda acotado a QR interno; la validación pública de boletines/certificados ya está descartada en el plan 02.

## 4. Funcionalidades requeridas

1. **Panel de personalización** en `/admin/personalizacion` (o sección nueva dentro del panel administrativo), con:
   - logo de la institución,
   - marca de agua (texto o imagen),
   - color institucional primario y secundario opcional,
   - municipio/departamento, sitio web y clave de acceso como **texto**,
   - firma del rector (texto o imagen); el campo heredado de dirección de grado no se muestra en el formulario,
   - interruptores por tipo de documento: boletines e informes de periodo, reportes anuales, planillas, listados, planeadores de clase y reportes generados (`/notas`); las hojas OMR no se incluyen,
   - vista previa del boletín con los valores guardados.
2. **Carga de assets local:** `POST /institutes/:id/branding/logo`, `/watermark`, `/signature` con validación de tipo (PNG/JPEG; SVG solo si se rasteriza antes), tamaño máximo 2 MB y nombre sanitizado. Sin subida a servicios externos.
3. **Marca de agua:** modo `none | text | image`, opacidad 5–20 %, rotación diagonal opcional, escala y repetición. Debe seguir legible el contenido del documento.
4. **Color institucional:** validación `#RRGGBB`, cálculo de color de contraste para texto sobre ese fondo y guardado de variante oscura/clara si hace falta. Aplicación homogénea en cabecera, tabla y pie de los PDF.
5. **Textos informativos:** sitio web, clave de acceso, municipio y firmas se guardan como texto/imagen local; este plan no genera ni elimina QR (ver plan 02).
6. **Aislamiento por institución:** un usuario de la institución A nunca ve ni usa la identidad de la B.
7. **Auditoría:** evento `BRANDING_UPDATED` con actor, rol, institución, campos cambiados y fecha; patrón similar a `PeriodReportAudit`.
8. **Compatibilidad:** los documentos siguen generándose si falta logo, marca de agua o color (fallback a texto/nombre y paleta actual).

## 5. Conexión con módulos actuales de Pandora

| Módulo | Uso en este plan |
|---|---|
| `pandora-nest/src/modules/institutes/institute.entity.ts` | Nuevo campo `brandingConfig` (`simple-json`) o entidad `InstituteBranding` si se prefiere normalizar. |
| `pandora-nest/src/modules/institutes/dto/*` | DTO de lectura/escritura de personalización con validadores `class-validator`. |
| `pandora-nest/src/modules/files/files.service.ts` | Salvatado local en `uploads/branding/{instituteId}/`; reutiliza `getUploadsDir()`. |
| `pandora-nest/src/modules/period-reports/period-reports.service.ts` | Primer consumidor: aplicar logo/color/marca de agua al boletín (la supresión del QR es del plan 02). |
| `pandora-nest/src/modules/period-reports/period-reports.module.ts` | Registrar el servicio de branding y la auditoría si se agrega tabla nueva. |
| `pandora-frontend/src/views/PersonalizacionPage.vue` | Alta/edición de identidad y vista previa (nueva). |
| `pandora-frontend/src/router/index.js` | Ruta `/admin/personalizacion` con guard `adminOdirectivo()` o el que se decida en el plan 21. |
| `pandora-frontend/src/globalService.js` | `tokenHeader()`, `usuarioGet()` y roles para aislar por institución. |
| `pandora-frontend/src/utils/documentBranding.js` | Helper compartido: resolver configuración, color de contraste, data URL del logo y opciones de marca de agua. |
| `src/theme/variables.css` | No se redefinen las variables base; solo se documenta que el color institucional es para documentos. |
| Planes 02/03/20/21 | Ajustes documentales indicados arriba. |

## 6. Modelo de datos propuesto

> Se recomienda ampliar `Institute` con `brandingConfig` (`simple-json`), siguiendo el patrón ya usado por `academicConfig`, para evitar una tabla nueva y una migración adicional. Si se decide normalizar, crear `InstituteBranding` con relación `OneToOne` a `Institute`.

```ts
interface BrandingConfig {
  logoPath?: string | null;          // uploads/branding/{instituteId}/logo.png
  watermark?: {
    mode: 'none' | 'text' | 'image';
    text?: string | null;
    path?: string | null;
    opacity?: number;                 // 0.05 - 0.20
    rotation?: number;                // grados
    scale?: number;                   // 0.5 - 1
    repeat?: boolean;
  };
  primaryColor?: string | null;       // '#RRGGBB'
  secondaryColor?: string | null;
  municipality?: string | null;
  website?: string | null;            // texto plano, sin QR ni enlace automático
  accessKey?: string | null;          // texto plano opcional
  signatures?: {
    rector?: string | null;           // texto o uploads/branding/{id}/firma-rector.png
    director?: string | null;
  };
  applyTo?: {
    officialReports?: boolean;
    annualReports?: boolean;
    sheets?: boolean;
    lists?: boolean;
    lessonPlans?: boolean;
    generatedReports?: boolean;
  };
}
```

- Migración nueva sugerida: `1795980000000-AddInstituteBranding.ts` → `ALTER TABLE "institute" ADD COLUMN "brandingConfig" text` (nullable). Registrar en `src/database/entities.ts` / `app-initializer.service.ts` si el esquema se crea desde cero.
- La normalización `user_to_course.rol = director → directorCurso` se ejecuta desde `app-initializer.service.ts`; `user.rol = director` no se toca porque identifica al rector.
- Los archivos se guardan con ruta relativa; el backend los lee desde disco al construir el PDF. La vista previa del frontend usa el mismo helper para no divergir del resultado final.

## 7. Flujo funcional

1. El administrador o el rector (`director`) entra a `/admin/personalizacion`, selecciona la institución y ajusta su identidad, incluidas las firmas. El marcador de director de curso (`UserToCourse.rol = directorCurso`) no otorga permisos de personalización.
2. El panel muestra una vista previa del boletín con esos valores; el guardado valida hex, tamaños y contraste.
3. Al guardar se escribe `brandingConfig` y se registra `BRANDING_UPDATED`.
4. Coordinación genera el informe oficial desde `/admin/informes` (plan 02). `PeriodReportsService` obtiene la institución del curso, resuelve su branding y construye el PDF: cabecera con logo/color, tabla con el color institucional, marca de agua configurable, firmas y pie con texto plano. Este plan solo aporta la identidad; la supresión del QR se gestiona en el plan 02.
5. El PDF se guarda en `uploads/informes/...` y se descarga por el endpoint autenticado existente.
6. Si cambia la identidad, los PDFs antiguos quedan intactos; se aplica la nueva configuración al regenerar.

## 8. Reglas de negocio y permisos

| Acción | Docente | Coordinador | Rector (`director`) | Admin |
|---|---|---|---|---|
| Ver vista previa de la institución propia | No | Sí | Sí | Sí |
| Seleccionar institución | No | No | Sí | Sí |
| Editar identidad de la institución | No | No | Sí | Sí |
| Subir/quitar firmas | No | No | Sí | Sí |
| Descargar documentos personalizados | Sí (según alcance) | Sí | Sí | Sí |
| Regenerar documento ya publicado | No | Sí | Sí | Sí |

- `Role.Director` es el rector institucional: el mayor cargo del sistema por debajo de `Role.Admin`.
- El director de curso se registra como `UserToCourse.rol = directorCurso`; es solo una etiqueta de asignación y **no concede permisos globales ni permite subir firmas**.
- El selector de instituciones, la edición y la carga de firmas son exclusivos de `Admin` y del rector (`Role.Director`).
- Todo endpoint de branding valida `user.institute.id` salvo `Role.Admin`.
- El logo y la marca de agua se sirven por endpoints autenticados; no por `/files/uploads/:name` público.

## 9. Criterios de aceptación

- El módulo entrega a los generadores una configuración completa (logo, color, marca de agua, firmas y textos) y respeta `applyTo` por tipo de documento; la eliminación del QR del boletín se verifica en el plan 02.
- Con la institución configurada, el PDF muestra logo, color institucional, marca de agua, firmas y textos en los lugares definidos.
- Sin configuración, el PDF se genera igual que hoy (nombre de institución, sin QR), sin errores.
- La generación funciona con el navegador/servidor **sin acceso a internet**; no hay peticiones externas ni fuentes remotas.
- El panel de personalización respeta `qz-`, light/dark y ~360 px; la vista previa coincide con el PDF descargado.
- Dos instituciones distintas producen documentos con identidades distintas.
- Cambiar la identidad no modifica PDFs ya generados; regenerar sí aplica la nueva identidad.
- Queda registrada la auditoría `BRANDING_UPDATED`.

## 10. Plan de implementación

1. **Fase 0 — Cierre documental (este archivo).** Ajustar planes 02, 03 y 20 y el índice; la eliminación efectiva del QR queda registrada como tarea del plan 02.
2. **Fase 1 — Backend de identidad.** `brandingConfig` en `Institute`, DTOs, migración, servicio `InstituteBrandingService`, endpoints de guardado/assets y auditoría.
3. **Fase 2 — Renderizado backend.** Helpers `resolveBranding`, `loadBrandingImage`, `contrastColor`; integrar en `PeriodReportsService.buildPdf()` para aplicar la identidad. La eliminación del QR se hace en el plan 02. Verificar que `npm run build` pase.
4. **Fase 3 — Panel frontend.** `PersonalizacionPage.vue`, ruta, formulario `qz-*`, subida local, vista previa y validación de color/contraste.
5. **Fase 4 — Helper frontend y migración de generadores.** Extraer `documentBranding.js` y aplicarlo a `NotasPage.vue` (reportes generados), `observadorPdf.js`, `planeadorPdf.js` (planeadores de clase), `PrintableStudentList.vue` y `PrintableStudentSheet.vue`. Las hojas OMR no entran en la personalización; los QR internos (`PrintableStudentQr.vue`) y la lógica de QR del boletín (plan 02) se dejan intactos.
6. **Fase 5 — QA.** Pruebas offline (sin red), light/dark, 360 px, multi-institución, fallback sin assets, auditoría y comparación vista previa vs PDF.

## 11. Fuera de alcance

- Eliminar el QR del boletín y de certificados, y decidir sobre la dependencia `qrcode` (plan 02).
- Eliminar los QR internos de aula/asistencia/preguntas/OMR (plan 20).
- Firma digital criptográfica o validación pública de documentos; la “firma” de este plan es texto/imagen institucional configurable.
- Envío de documentos por correo (plan 17).
- Cambiar el cálculo de notas, inasistencias o promociones.
- Reescribir PDFs históricos al cambiar la personalización.

## 12. Estado de implementación

**Implementado.** La fase 0 documental está cerrada: el plan 02 es el responsable de eliminar el QR del boletín y el plan 25 queda limitado al módulo de personalización institucional. La implementación de las fases 1–5 se realizó en los repositorios `pandora-nest` y `pandora-frontend`, con ESLint y builds de backend/frontend en verde.

## 13. Respuesta a la revisión y solución implementada

### 13.1 Roles: rector vs. director de curso

La ambigüedad se resolvió sin introducir un rol `rector` nuevo:

- `User.rol = director` identifica al **rector/directivo institucional**, el cargo más alto por debajo de `admin`.
- `UserToCourse.rol = directorCurso` identifica al **director de curso/grado** dentro de una curso; es solo una etiqueta de asignación y no otorga permisos globales.
- `RolesGuard` mantiene comparación exacta de roles; no hay herencia de permisos.
- `POST /courses/:id/users` acepta `student`, `teacher`, `coordinator`, `directorCurso` y `admin`; ya no acepta `director` como rol de curso.
- `app-initializer.service.ts` normaliza las filas antiguas `user_to_course.rol = director` a `directorCurso`, sin modificar `user.rol = director`.
- La edición de identidad institucional y la carga de firmas son exclusivas de `admin` y del rector (`director`). El coordinador solo consulta; el marcador `directorCurso` no habilita edición.

### 13.2 Marca de agua

El fallo era que al subir una imagen se guardaba la ruta pero el modo seguía en `none`:

- `InstituteBrandingService.uploadAsset()` fuerza `watermark.mode = "image"`.
- `deleteAsset()` devuelve el modo a `none` cuando se quita la imagen.
- `PersonalizacionPage.vue` muestra imagen o texto según `mode`, aplicando opacidad, rotación y escala.
- `PeriodReportsService.aplicarMarcaDeAgua()` ya soporta modo `text` e `image` en el PDF.

### 13.3 Firma del rector

El formulario se simplificó:

- La sección se llama **Firma del rector**.
- Se eliminaron el texto, el nombre/cargo, la imagen, el botón **Cargar** y el botón **Quitar** de “Dirección de grado”.
- La vista previa muestra únicamente la firma de Rectoría.
- `signatures.director` se conserva en el contrato del backend como dato heredado, pero la UI ya no lo expone ni lo edita.

### 13.4 Selects del formulario

Los `<select>` nativos se sustituyeron por `ion-select` con `interface="popover"` y `:interface-options="{ cssClass: 'qz-popover-filter' }"`:

- No hay contenedor adicional tipo `qz-select-wrapper`; el control es directo, como en otras vistas.
- El control tiene el mismo estilo que los demás inputs (`qz-form-input`): `background: var(--qz-color-purple-light)` (`rgb(225, 222, 249)` en claro), borde `1.5px` con `var(--qz-color-border)`, radio 14 px y 44 px de altura. El fondo se aplica como propiedad CSS directa porque `ion-select` no consume la variable `--background`.
- La lista desplegable conserva el estilo global `qz-popover-filter`, incluida la variante dark.
- Se aplicó al selector de institución y al modo de marca de agua.

### 13.5 Funcionamiento general

1. `admin` o rector entra a `/admin/personalizacion` y elige la institución.
2. `GET /institutes/:id/branding` devuelve `{ config, assets }`.
3. Se editan logo, colores, marca de agua, textos, firma del rector y visibilidad por tipo de documento; las hojas OMR no aparecen.
4. Los assets se guardan en disco local bajo `uploads/branding/{instituteId}/` y se devuelven como data URLs autenticadas.
5. `PUT /institutes/:id/branding` guarda `brandingConfig` y registra `BRANDING_UPDATED`.
6. Los generadores de documentos, en especial `PeriodReportsService.buildPdf()`, aplican la identidad institucional al PDF.
7. El QR del boletín no se tocó; su retirada sigue siendo responsabilidad del plan 02.
