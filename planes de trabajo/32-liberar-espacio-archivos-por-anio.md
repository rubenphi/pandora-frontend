# Plan de trabajo — Liberar espacio de archivos por año (Local y Nube)

- **Origen:** Requerimiento de mantenimiento y gestión de almacenamiento en dispositivos locales y servidor en la nube
- **Estado:** Propuesto
- **Prioridad:** Media-Alta
- **Destino sugerido en Pandora:**
  - Backend (`pandora-nest`):
    - `src/modules/sync/sync.service.ts` (resolución de archivos asociados a registros por año, vista previa `dryRun`, borrado físico seguro sin afectar registros ni generar tombstones de sincronización).
    - `src/modules/sync/sync.controller.ts` (endpoints diferenciados para limpieza local y limpieza en la nube con `@Roles(Role.Admin, Role.SuperAdmin)`).
    - `src/modules/sync/entities/sync-file-manifest.entity.ts` (actualización/limpieza de entradas del manifiesto al eliminar archivos).
  - Frontend (`pandora-frontend`):
    - `src/services/syncService.js` (funciones `previewYearFilesCleanup`, `cleanupLocalYearFiles`, `previewCloudYearFilesCleanup`, `cleanupCloudYearFiles`).
    - `src/views/SyncSettingsPage.vue` (reemplazo del enlace discreto *"Liberar espacio de archivos sin uso"* por un flujo guiado e intuitivo en estilo Queezy `qz`).

---

## 1. Objetivo y reglas de negocio

Permitir liberar espacio eliminando **exclusivamente archivos binarios** (fotos, PDFs, documentos, evidencias, escaneos) asociados a registros de un año lectivo específico, sin eliminar los registros académicos ni las notas de la base de datos:

1. **Solo aplica a archivos:** Nunca se borran filas de tablas (`grades`, `activities`, `lessons`, `materials`, `activity_evidences`, `observations`, `period_reports`, etc.). Si un archivo se elimina localmente, el registro sigue existiendo y el archivo puede volver a descargarse desde la nube/LAN si se requiere en el futuro.
2. **Alcance Local (Este dispositivo):**
   - Disponible para **cualquier usuario**.
   - Elimina únicamente los archivos en el almacenamiento local del dispositivo (`getInstituteUploadsDir(instituteId)` / `getUploadsDir()`) vinculados a registros del año seleccionado.
   - **No** registra eventos en `sync_outbox` ni propaga el borrado a otros equipos ni a la nube.
3. **Alcance Nube (Servidor institucional):**
   - Disponible **únicamente** para usuarios con rol **`admin`** (`Role.Admin`) o **`superadmin`** (`Role.SuperAdmin`).
   - Validación doble: oculto/bloqueado en la UI para otros roles y protegido estrictamente en el backend con `JwtAuthGuard` + `RolesGuard` + `@Roles(Role.Admin, Role.SuperAdmin)`.
   - Requiere conexión activa con el servidor en la nube (`cloudReachable`).
   - Elimina los archivos asociados al año elegido en el servidor remoto (scoped por `instituteId` del usuario autenticado) tras confirmación explícita.

---

## 2. Análisis técnico del backend (`pandora-nest`)

### A. Cómo asociar archivos a un año específico
Actualmente `SyncService.cleanupOrphanFiles` (`src/modules/sync/sync.service.ts`) recorre `this.dataSource.entityMetadatas` buscando referencias de archivos en columnas de texto/JSON. Para filtrar por **año**, se debe extender este análisis con una resolución estructurada por entidad:

1. **Entidades con columna directa de año (`year`):**
   - `courses`, `groups`, `periods`, `lessons`, `lesson_plans`, `materials`, `activities`, `activity_evidences`, `quizzes`, `quiz_scans`, `observations`, `period_reports`, `elections`, `polls`, etc.
   - Consulta directa: `WHERE deletedAt IS NULL AND year = :year` (y `instituteId = :instituteId` cuando aplique).
2. **Entidades hijas sin columna `year` directa (relación por FK):**
   - Ejemplo: `lesson_items` → `lessons.year`, `questions`/`options`/`answers` → `quizzes.year` o `activities.year`, `observation_descargos` → `observations.year`, `period_report_sheets` → `period_reports.year`.
   - Resolver el año haciendo `JOIN` con su entidad padre o reutilizando el grafo de relaciones ya definido en `SyncService`.
3. **Protección de archivos compartidos o transversales (NO borrar por año):**
   - **Nunca** incluir en el borrado por año los archivos referenciados por:
     - `institutes` (logos, sellos, marcas de agua de `branding`).
     - `users` (fotos de perfil activas).
     - Registros de **otros años** distintos al seleccionado (si un mismo `sha256`/archivo es referenciado tanto en 2024 como en 2026, **se conserva** mientras exista al menos una referencia activa fuera del año elegido).

### B. Flujo de eliminación segura (`dryRun` + ejecución)
1. **Paso 1 — Vista previa (`dryRun: true`):**
   - Calcula la lista exacta de archivos candidatos (presentes en `uploads`, exclusivos del año elegido y sin referencias en otros años ni en tablas base).
   - Devuelve `{ year, scope, fileCount, totalBytes, totalMB }`.
2. **Paso 2 — Ejecución (`dryRun: false`):**
   - Elimina físicamente los archivos del disco (`unlinkSync` con tolerancia a archivo ya inexistente).
   - Elimina o marca las filas correspondientes en `sync_file_manifest` (`relativePath` / `sha256` del instituto) para mantener consistente el manifiesto local/remoto.
   - **No** escribe en `sync_outbox` ni modifica `updatedAt` de las entidades académicas.
   - Devuelve `{ year, scope, deletedCount, freedBytes, freedMB }`.

### C. Nuevos endpoints en `SyncController` (`src/modules/sync/sync.controller.ts`)
1. `POST /api/sync/files/cleanup-by-year`
   - Guards: `@UseGuards(JwtAuthGuard)` (para limpieza **local** en el backend embebido/local del dispositivo).
   - Body DTO: `{ year: number, dryRun?: boolean }`.
   - Ejecuta `this.syncService.cleanupFilesByYear({ year, dryRun, instituteId })`.
2. `POST /api/sync/cloud/files/cleanup-by-year` (o ejecutado directo contra `cloudServerUrl` desde el cliente usando el `remoteAuthToken`)
   - Guards: `@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles(Role.Admin, Role.SuperAdmin)`.
   - Body DTO: `{ year: number, dryRun?: boolean }`.
   - Nota de arquitectura: si el usuario opera en modo cliente offline-first (`127.0.0.1:3000`), la petición hacia la nube debe enviarse al `cloudServerUrl` con el token remoto (igual que `testRemoteSyncServer` o los pasos de `runClientSyncJob`), donde el servidor nube valida `RolesGuard` (`Role.Admin` / `Role.SuperAdmin`) y el `instituteId` del usuario.
3. **Archivos huérfanos (`POST /api/sync/files/cleanup-orphans` y nube):**
   - Mantener `POST /api/sync/files/cleanup-orphans` (que ya soporta `dryRun`) para limpieza local de archivos sin referencia en ninguna tabla.
   - Si se habilita limpieza de huérfanos en la nube para `Admin` / `SuperAdmin`, proteger el endpoint remoto con `@Roles(Role.Admin, Role.SuperAdmin)` (o un endpoint dedicado `POST /api/sync/cloud/files/cleanup-orphans` con `RolesGuard`).

---

## 3. Diseño de interfaz intuitiva (`pandora-frontend`, estilo Queezy `qz`)

### Ubicación y punto de entrada
En `src/views/SyncSettingsPage.vue` (Paso 1, reemplazando el enlace simple `.qz-link-btn` de mantenimiento por un botón/tarjeta clara de acceso):
- Una acción clara **"Administrar almacenamiento"** (icono `folderOpenOutline` / `trashBinOutline` en estilo `qz-choice-card` compacto o botón `qz-btn qz-btn--ghost qz-btn--sm qz-btn--pill` junto a la última sincronización) que abre una **hoja modal Queezy** (`ion-modal` con `.qz-modal-sheet`) dedicada a liberar espacio.
- Ventaja: mantiene el wizard de sincronización limpio y enfocado, y le da al usuario un espacio sin prisas y sin errores accidentales para revisar antes de borrar.

### Estructura del modal **"Liberar espacio"** (`.qz-modal-sheet`)

1. **Cabecera (`.qz-modal-top-bar`):**
   - Título: **Liberar espacio**
   - Subtítulo: *Elimina solo archivos descargados (fotos y documentos). Tus notas y registros no se borrarán.*
2. **Selector de alcance (`.qz-two-cols` con `.qz-target-option` tipo radio, igual al Paso 2):**
   - **Este dispositivo (Local):** siempre visible y habilitado. Subtítulo: *Libera memoria solo en este equipo.*
   - **Servidor en la nube:** visible **solo si** el usuario es `admin` o `superadmin`. Si no hay conexión con la nube (`!cloudReachable`), aparece deshabilitado con estado *Sin conexión*.
   - Al seleccionar **Servidor en la nube**, mostrar una alerta visual suave (`.qz-warning-banner`) indicando: *"Esta acción eliminará los archivos de ese año en la nube para toda la institución."*
3. **Modo de limpieza (Selector tipo píldora / segmento):**
   - **Archivos de un año:** muestra `<ion-select>` con `.qz-select-simple` y `qz-popover-filter` (`Año a limpiar: 2024`, etc., poblando con `availableYears`).
   - **Archivos huérfanos (sin uso):** detecta y elimina archivos que ya no están referenciados por ningún registro activo (reutiliza `cleanupOrphanFiles` con `dryRun: true` para previsualizar).
   - Cada vez que cambie el alcance (Local/Nube), el modo (Por año/Huérfanos) o el año, se dispara automáticamente la vista previa (`dryRun: true`).
4. **Tarjeta de vista previa (`.qz-result-box` adaptada a previsualización):**
   - Muestra en dos bloques métricos:
     - **Archivos encontrados:** `X`
     - **Espacio a liberar:** `Y MB`
   - Si `X === 0`: mensaje amigable *"No hay archivos ocupando espacio para esta selección."* y botón principal deshabilitado.
5. **Confirmación y acción destructiva:**
   - Botón principal: `qz-btn qz-btn--danger qz-btn--md qz-btn--block qz-btn--pill` con texto dinámico:
     - Por año (Local): *"Borrar archivos locales de 2024 (42 MB)"*
     - Por año (Nube): *"Borrar archivos en la nube de 2024 (42 MB)"*
     - Huérfanos: *"Eliminar archivos huérfanos (12 MB)"*
   - Para **Nube**, exigir confirmación mediante `alertController` (`ion-alert`) antes de ejecutar el borrado real (`dryRun: false`).
   - Al completar, actualizar la vista previa a `0` y mostrar toast de éxito con el espacio liberado.

---

## 4. Plan de implementación por fases

### Fase 1 — Backend (`pandora-nest`)
1. Crear método `resolveFileReferencesByYear(year: number, instituteId?: number)` en `src/modules/sync/sync.service.ts`:
   - Mapear entidades con `year` directo y entidades hijas con FK a padre con `year`.
   - Construir dos conjuntos de nombres de archivo/rutas: `yearFiles` (referenciados en `year`) y `protectedFiles` (referenciados en otros años o en `institutes`/`users`).
   - Calcular `deletableFiles = yearFiles - protectedFiles` que existan físicamente en `targetDir`.
2. Implementar `cleanupFilesByYear({ year, dryRun, instituteId })` en `SyncService`:
   - Soportar `dryRun` (solo conteo y cálculo de bytes) y borrado físico + limpieza de `sync_file_manifest`.
3. Exponer endpoints en `src/modules/sync/sync.controller.ts`:
   - `POST /api/sync/files/cleanup-by-year` (`@UseGuards(JwtAuthGuard)`).
   - `POST /api/sync/cloud/files/cleanup-by-year` (`@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles(Role.Admin, Role.SuperAdmin)`).
4. Agregar pruebas unitarias en `pandora-nest` validando:
   - Que un archivo compartido entre el año objetivo y otro año **no** se elimine.
   - Que un archivo de `branding`/logo **no** se elimine.
   - Que un usuario `docente` o `estudiante` reciba `403 Forbidden` al intentar el endpoint de nube.
   - Que `sync_outbox` permanezca sin cambios tras el borrado.

### Fase 2 — Servicio de sincronización (`pandora-frontend/src/services/syncService.js`)
1. Añadir `cleanupLocalFilesByYear(year, dryRun = false)` llamando al backend local (`POST /api/sync/files/cleanup-by-year`).
2. Añadir `cleanupCloudFilesByYear(year, dryRun = false)` llamando al `cloudServerUrl` configurado (`POST /api/sync/cloud/files/cleanup-by-year` o `/api/sync/files/cleanup-by-year` autenticado en la nube).
3. Manejar errores de red, permisos (`403`) y actualización de estado reactivo.

### Fase 3 — Interfaz de usuario (`pandora-frontend/src/views/SyncSettingsPage.vue`)
1. Detectar rol del usuario autenticado (`admin` / `superadmin`) desde el estado de sesión/token usado en la app.
2. Reemplazar el enlace discreto actual por el acceso al modal **Liberar espacio** (`.qz-modal-sheet`).
3. Implementar las tarjetas de alcance (`Este dispositivo` vs `Servidor en la nube`), selector de año, vista previa automática (`dryRun`), confirmación reforzada para nube y estilos `qz` en modo claro y oscuro.

### Fase 4 — Verificación integral
1. Probar en dispositivo/emulador local: borrar archivos de un año pasado, verificar que el espacio en `uploads` disminuye y que las notas/registros siguen visibles; comprobar que al sincronizar después **no** se borran archivos en la nube.
2. Probar con cuenta `docente`: confirmar que la opción **Servidor en la nube** no aparece/no es accesible y que el backend responde `403` ante llamadas directas.
3. Probar con cuenta `admin` y `superadmin`: confirmar vista previa, diálogo de confirmación, borrado en la nube por año y verificación de archivos compartidos intactos.
