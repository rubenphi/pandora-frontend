# Plan de trabajo — Estandarización total de almacenamiento por institución, año y módulo

- **Origen:** Requerimiento interno de arquitectura (aislamiento multi-institución estricto, trazabilidad ante pérdida de URLs y compatibilidad con Plan 31 y Plan 32)
- **Estado:** Por implementar
- **Prioridad:** Alta
- **Destino sugerido en Pandora:**
  - Backend (`pandora-nest`):
    - `src/modules/files/files.controller.ts` y `src/modules/files/files.service.ts` (soporte *wildcard* para rutas anidadas y generación estructurada de rutas).
    - `src/modules/institutes/institute-branding.service.ts` (mover `branding` dentro de `inst_<instituteId>/branding/`).
    - `src/modules/surveys/` y `src/modules/quizzes/` (rutas de `surveys` y `quiz_scans` / `omr_templates` dentro de `inst_<instituteId>/`).
    - `src/modules/sync/entities/sync-file-manifest.entity.ts` y `src/modules/sync/sync.service.ts` (preservar subcarpetas en `uploadFile`/`downloadFile`/`indexLocalUploads` y enriquecer el manifiesto).
    - `src/common/services/cloud-storage.service.ts` (soporte de movimiento/copia y listado recursivo por prefijo).
    - Script / migración idempotente de estandarización con respaldo previo (SQLite, disco local, PostgreSQL Neon y GCS).
  - Frontend (`pandora-frontend`):
    - Verificación transversal de renderizado de URLs de archivos, imágenes, PDFs, OMR, encuestas y branding (sin enlaces `404`).

---

## 1. Reglas arquitectónicas obligatorias

Este plan establece las reglas definitivas de almacenamiento en Pandora **sin excepciones**:

1. **Aislamiento absoluto por institución (`inst_<instituteId>/`):**
   - **Todo** archivo subido o generado por una institución debe almacenarse dentro de `uploads/inst_<instituteId>/`.
   - **No** debe existir ninguna carpeta operativa compartida en la raíz de `uploads/` (`branding/`, `OMR/`, `surveys/`, `test/`, `informes/`), ni excepciones especiales para `instituteId === 1`.
   - Exportar, respaldar, auditar o eliminar una institución debe corresponder exactamente a una sola carpeta (`inst_<instituteId>/`).
2. **Separación por naturaleza del archivo (Reutilizables sin año vs. Registros anuales):**
   - **Recursos reutilizables / transversales (sin carpeta de año)** dentro de `uploads/inst_<instituteId>/`:
     - `branding/` (logos, sellos, marcas de agua, firmas).
     - `omr_templates/` (imágenes de fondo de plantillas OMR).
     - `users/` (fotos de perfil / directorio fotográfico, si se almacenan localmente).
     - `materials/` (guías, PDFs y material de apoyo reutilizado entre años, **con deduplicación `sha256`**).
     - `questions/` (fotos e imágenes embebidas en preguntas/opciones reutilizadas al duplicar cuestionarios, **con deduplicación `sha256`**).
   - **Registros anuales / no reutilizables (con carpeta `<año>/`):**
     - `uploads/inst_<instituteId>/<año>/evidences/` (entregas de estudiantes).
     - `uploads/inst_<instituteId>/<año>/quiz_scans/` (escaneos de hojas OMR de estudiantes).
     - `uploads/inst_<instituteId>/<año>/surveys/` (adjuntos/evidencias de encuestas de ese año).
   - **Sin carpeta `informes/`:** los informes/boletines ahora se generan bajo demanda, por lo que no se contempla una carpeta de caché `informes/` (y el caché heredado en `uploads/informes/` puede eliminarse en la migración).
3. **Nombres de archivo trazables (recuperación ante desastre):**
   - Los nombres de archivo y subcarpetas deben conservar identificadores semánticos del registro de origen (ej. `act178_stu87_<hash>.pdf`, `quiz12_stu87_<hash>.jpg`, `mat45_<hash>.pdf`, `srv9_<hash>.jpg`).
   - **Objetivo:** si en un escenario de desastre se perdieran o borraran columnas de URL en la base de datos, un script debe poder reconstruir la relación **archivo ↔ registro de BD** leyendo únicamente la ruta (`inst_<id>/<año>/<módulo>/`) y el nombre del archivo.
4. **Doble respaldo en `sync_file_manifest`:**
   - Además de la estructura física en carpetas, `sync_file_manifest` debe registrar `instituteId`, `year`, `moduleName`, `entityName`, `entitySyncUuid` y `sha256` para permitir reconstrucción rápida de URLs y manejo seguro de archivos compartidos (N:M).
5. **Garantía de continuidad y actualización de URLs:**
   - Ningún archivo existente puede quedar roto (`404`) tras la reforma.
   - Todas las URLs almacenadas actualmente en la base de datos central (y en la nube si aplica) deben actualizarse de forma atómica, **con respaldo previo** y **sin disparar eventos masivos en `sync_outbox`**.

---

## 2. Estructura objetivo definitiva

```text
pandora_storage/uploads/
└── inst_<instituteId>/
    ├── branding/                       ← Logos, sellos, marcas de agua (protegido)
    ├── omr_templates/                  ← Fondos de plantillas OMR (protegido)
    ├── users/                          ← Fotos de perfil (protegido)
    ├── materials/                      ← Material de apoyo reutilizable (deduplicado por sha256)
    ├── questions/                      ← Imágenes de preguntas reutilizables (deduplicado por sha256)
    └── <año>/                          ← Ej. 2024, 2025, 2026 (solo registros del año lectivo)
        ├── evidences/                  ← Evidencias de actividades (act<id>_stu<id>_<hash>.pdf)
        ├── quiz_scans/                 ← Escaneos de evaluaciones (antes uploads/test/<quizId>/)
        └── surveys/                    ← Adjuntos privados de encuestas (antes uploads/surveys/<id>/)
```

---

## 3. Fases de implementación

### Fase 1 — Soporte de rutas *wildcard* y guardado estructurado (`FilesModule` y módulos)
1. **Lectura *wildcard* en `FilesController` (`src/modules/files/files.controller.ts`):**
   - Habilitar endpoint `@Get('uploads/inst_:instituteId/*')` (usando parámetro *wildcard* de NestJS/Express) que resuelva cualquier profundidad dentro de `inst_<instituteId>/` (ej. `inst_1/2026/evidences/archivo.pdf`, `inst_1/branding/logo.png`, `inst_1/omr_templates/tpl.jpg`).
   - Integrar verificación local + `CloudStorageService.exists(relPath)` + descarga a demanda `ensureLocalFileOnDemand(relPath)`, manteniendo `Content-Type` y `Content-Disposition` correctos (`inline` para PDF/imágenes).
   - Mantener temporalmente *fallback* en rutas legacy (`uploads/:name`, `uploads/test/:quizId/:name`, `uploads/surveys/:id/:name`, `uploads/OMR/templates/:name`) redirigiendo internamente hacia `inst_<id>/...` durante la transición para evitar cualquier `404` residual.
2. **Guardado estructurado y deduplicado en `FilesService` (`src/modules/files/files.service.ts`):**
   - Actualizar `POST /files/upload` y `POST /files/upload-multiple` para aceptar un parámetro opcional `module` (`materials` | `questions` | `general`, por defecto `materials`), guardando en `inst_<id>/<module>/` con deduplicación por `sha256` para evitar duplicados entre años.
   - Actualizar `QuestionsController` (`photo`) y `questionImageService.js` para guardar en `inst_<id>/questions/` (con deduplicación `sha256`).
   - Actualizar `ActivityEvidencesService` para guardar en `inst_<id>/<año>/evidences/act<activityId>_stu<studentId>_<hash>.pdf`.
   - Migrar `saveTestScan` → `inst_<id>/<año>/quiz_scans/quiz<quizId>_stu<studentId>_<hash>.jpg`.
   - Migrar `saveSurveyFile` → `inst_<id>/<año>/surveys/srv<scopeId>_<hash>.ext`.
   - Migrar `saveOmrTemplateBackground` → `inst_<id>/omr_templates/tpl_<id>_<hash>.ext` (eliminando el espejo legacy en `process.cwd()/uploads/OMR/`).
   - Actualizar `InstituteBrandingService` (`src/modules/institutes/institute-branding.service.ts`) para guardar en `inst_<instituteId>/branding/`.
3. **Propagar metadatos desde controladores/servicios consumidores:**
   - Asegurar que `activity-evidences`, `materials`, `quizzes`, `questions`, `surveys` e `institutes` pasen `instituteId` y `year` (cuando corresponda) al guardar y al construir la URL.

### Fase 2 — Preservación de subcarpetas y manifiesto enriquecido (`SyncModule`)
1. **Enriquecer `SyncFileManifest` (`src/modules/sync/entities/sync-file-manifest.entity.ts`):**
   - Agregar columnas nullable (compatibles con SQLite y PostgreSQL):
     - `year?: number`
     - `moduleName?: string`
     - `entityName?: string`
     - `entitySyncUuid?: string`
2. **Preservar jerarquía en `SyncService` (`src/modules/sync/sync.service.ts`):**
   - En `uploadFile`: conservar la subruta relativa dentro de `inst_<instituteId>/` (ej. `2026/evidences/archivo.pdf` → guardar en `inst_<instituteId>/2026/evidences/archivo.pdf`) en lugar de colapsar el archivo a la raíz de `inst_<instituteId>/`.
   - En `downloadFile`: crear directorios intermedios (`mkdirSync(..., { recursive: true })`) al escribir el archivo descargado en su `relativePath` completo.
   - En `indexLocalUploads`: escanear **únicamente** `uploads/inst_<instituteId>/` (recursivo, excluyendo `informes/`), sin excepciones ni lectura de raíz global.
3. **Protección en Plan 32 (`cleanupFilesByYear` y `cleanupOrphanFiles`):**
   - Garantizar que las carpetas transversales `inst_<id>/branding/` e `inst_<id>/omr_templates/` queden siempre protegidas frente a limpiezas por año (y que huérfanos siga validando contra todas las columnas activas de BD antes de borrar).

### Fase 3 — Respaldo obligatorio y migración de datos existentes (Central + Nube)
> **Regla crítica:** No ejecutar ningún movimiento ni actualización sin completar antes el **Paso 3.1 (Respaldos)**.

1. **Paso 3.1 — Respaldos previos:**
   - **SQLite local:** ejecutar `PRAGMA wal_checkpoint(TRUNCATE)` y copiar `pandora_storage/data/pandora.sqlite` con marca de tiempo (`pandora.sqlite.bak-YYYYMMDD-HHMM`).
   - **Disco local:** respaldar o inventariar `pandora_storage/uploads/` (`branding/`, `OMR/`, `surveys/`, `test/`, `inst_1/`).
   - **Nube (si aplica):** respaldo/snapshot de Neon PostgreSQL y listado previo de objetos en el bucket GCS.
2. **Paso 3.2 — Migración física en disco (y GCS):**
   - Mover `uploads/branding/<id>/*` → `uploads/inst_<id>/branding/*`.
   - Mover `uploads/OMR/templates/*` → `uploads/inst_1/omr_templates/*`.
   - Mover `uploads/surveys/<scopeId>/*` → `uploads/inst_1/<año>/surveys/*` (resolviendo `<año>` desde `survey_sessions` / `createdAt`).
   - Mover `uploads/test/<quizId>/*` → `uploads/inst_1/<año>/quiz_scans/*` (resolviendo `<año>` desde `quiz` → `lesson.year`).
   - Clasificar los archivos actuales en `uploads/inst_1/<archivo>` hacia su carpeta definitiva según el módulo en BD:
     - `Question` → `inst_1/questions/`
     - `Material` → `inst_1/materials/`
     - `ActivityEvidence` → `inst_1/<año>/evidences/`
     - (y `branding/` / `omr_templates/` / `users/` para entidades transversales).
   - Eliminar la carpeta obsoleta `uploads/informes/` (caché heredado de boletines que ya se generan bajo demanda).
3. **Paso 3.3 — Actualización integral de URLs en la base de datos:**
   - Ejecutar actualización en **transacción SQL directa** (sin pasar por `SyncSubscriber` para no generar `sync_outbox` masivo) actualizando todas las URLs antiguas a sus nuevas rutas exactas (`files/uploads/inst_<id>/<año>/<módulo>/...` o `files/uploads/inst_<id>/branding/...`, `omr_templates/...`) en:
     - `institutes` (logos/sellos/branding)
     - `users` (fotos si hubiera)
     - `question` (texto/imágenes/HTML embebido)
     - `materials`
     - `activity_evidences`
     - `quiz_scans` y `quizzes` (plantillas OMR)
     - `survey_templates` y `survey_responses`
     - Cualquier otra tabla detectada por escaneo dinámico de columnas de texto/JSON.
   - Actualizar `sync_file_manifest` (`relativePath`, `instituteId`, `year`, `moduleName`, `entityName`, `entitySyncUuid`).
   - Verificar en BD que **0** registros activos apunten a rutas legacy rotas y que cada URL resuelva a un archivo existente en disco/GCS.

### Fase 4 — Verificación integral (Backend, Frontend y Dispositivo de pruebas)
1. **Verificación de endpoints y archivos:**
   - Probar lectura de evidencias, materiales, imágenes de preguntas, escaneos de exámenes, plantillas OMR, encuestas y logos/sellos de branding desde el frontend (`pandora-frontend`), confirmando **0 errores `404`**.
2. **Pruebas de subida nueva:**
   - Subir un archivo nuevo en cada módulo (evidencia, material, pregunta, encuesta, OMR, branding) y confirmar que se guarda en `inst_<id>/<año>/<módulo>/...` (o `branding/` / `omr_templates/`) con nombre trazable y registro completo en `sync_file_manifest`.
3. **Pruebas de sincronización y Plan 32:**
   - Sincronizar hacia LAN y Nube comprobando que se conservan las subcarpetas.
   - Probar vista previa y limpieza de Plan 32 comprobando que limpia el año elegido sin tocar `branding/`, `omr_templates/` ni archivos compartidos.
4. **Dispositivo de pruebas:**
   - Borrar la BD local del dispositivo de pruebas y ejecutar restauración inicial desde cero para validar que descarga datos y archivos ya 100% estandarizados.

---

## 4. Criterios de aceptación

- No existe ninguna carpeta operativa fuera de `uploads/inst_<instituteId>/`.
- Todas las URLs en la base de datos central (y nube) están actualizadas y responden `200 OK` desde el frontend.
- Cada archivo nuevo se almacena en `inst_<id>/<año>/<módulo>/` (o `branding/` / `omr_templates/`) con nombre trazable y metadatos en `sync_file_manifest`.
- `sync_outbox` no contiene actualizaciones masivas artificiales producto de la migración.
- Las pruebas automatizadas de backend (`jest`, `nest build`) y frontend (`eslint`) pasan sin errores.
