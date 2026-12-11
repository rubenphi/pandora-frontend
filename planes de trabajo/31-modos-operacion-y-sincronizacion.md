# Plan de trabajo — Modos de operación (Local, LAN y Nube) y motor de sincronización offline-first

- **Origen:** Requerimiento interno de arquitectura (operación en 1 dispositivo, red local compartida con servidor LAN, y servidor en la nube con trabajo offline)
- **Estado:** En curso
- **Prioridad:** Alta
- **Destino sugerido en Pandora:**
  - Backend (`pandora-nest`):
    - Nuevo módulo `src/modules/sync/` (`SyncModule`, `SyncController`, `SyncService`, entidades `sync_outbox`, `sync_state`, `sync_file_manifest`).
    - Descubrimiento y rol de nodo: `src/common/services/network-discovery.service.ts` (integrar `multicast-dns` que ya está en `package.json`) y variables de entorno en `src/config/`.
    - Base de datos y entidades: `src/database/entities.ts`, migración aditiva para `syncUuid`, `updatedAt`, `deletedAt` y `originDeviceId` en entidades sincronizables.
    - Archivos: integración con `src/modules/files/files.service.ts` y `src/modules/activity-evidences/`.
  - Frontend (`pandora-frontend`):
    - Configuración de conexión y rol: `src/globalService.js` (mantener operación en `127.0.0.1:3000` y gestionar el *Sync Target* LAN o Nube).
    - UI de configuración y estado de sincronización: nueva vista o sección en `src/views/PanelPage.vue` / `SyncSettingsPage.vue`, barra/indicador de estado de red y cola de pendientes.

---

## 1. Análisis previo del backend (`pandora-nest`)

A partir de la revisión de los módulos actuales en `pandora-nest/src`:

### A. Infraestructura base ya existente (aprovechable)
1. **Motor dual SQLite / PostgreSQL (`src/app.module.ts`, `src/database/`):**
   - Ya soporta `DB_TYPE=sqlite` (usado en dispositivo local / Android embebido con `@capawesome/capacitor-nodejs`) y `DB_TYPE=postgres` (ideal para el servidor en la nube).
2. **Servidor web y red (`src/main.ts`, `src/common/services/network-discovery.service.ts`):**
   - `main.ts` ya escucha en `0.0.0.0:3000` con CORS habilitado (`origin: '*'`) y sirve el frontend compilado (`www/index.html`) para otros dispositivos en la red.
   - `NetworkDiscoveryService` ya detecta las IPs IPv4 locales (priorizando Wi-Fi / Hotspot), pero actualmente **no está conectado** a ningún controlador ni usa aún `multicast-dns` (aunque `multicast-dns` ya está instalado en `package.json`).

### B. Hallazgo crítico en las entidades (Claves primarias)
- Todas las entidades revisadas en `src/modules/**/*.entity.ts` usan `@PrimaryGeneratedColumn('increment')` (`id: number`).
- **Implicación:** Si dos dispositivos trabajan offline y crean registros en sus SQLite propios, ambos generarán `id = 1, 2, 3...`, causando colisiones al sincronizar.
- **Estrategia recomendada:** No cambiar los `id` numéricos actuales (evita romper rutas, FKs y lógica existente del frontend). En su lugar, agregar columnas de sincronización (`syncUuid` tipo `uuid` único, `updatedAt`, `deletedAt` para *soft delete* y `originDeviceId`) y resolver el mapeo `syncUuid <-> id` local dentro del `SyncService`.

### C. Clasificación de módulos del backend para sincronización

1. **Núcleo de identidad, acceso y estructura institucional (Prioridad de subida/bajada controlada — autoridad en servidor):**
   - `auth` + `invitations`: autenticación JWT local (offline) y códigos de autorización (`Invitation`, `FixedOrderGrant`).
   - `institutes` + `sedes` + `education-levels` + `periods`: configuración de la institución, sedes, niveles y periodos académicos.
   - `users`: usuarios (`User`, `UserGuardian`, `UserToCourse`, `UserToGroup`). En modo compartido/nube, el servidor debe ser autoridad para altas/permisos y evitar duplicados por documento/correo.
   - `courses` + `groups` + `areas`: cursos, grupos, áreas, `CourseArea`, `CourseAreaTeacher`, `CourseAreaWeeklyHours`.

2. **Módulos académicos y operativos de alta escritura offline (Bidireccionales por `syncUuid`):**
   - **Calificaciones y criterios:** `grades`, `criteria`, `student-criterion-scores`, `reinforcement`.
   - **Asistencia:** `attendance` (`AttendanceSession`, `AttendanceRecord`).
   - **Convivencia y seguimiento:** `observations` (`Observation`, `ObservationDescargo`).
   - **Planeación y clases:** `lessons`, `lesson-items`, `lesson-plans`, `materials`.
   - **Actividades y evaluaciones:** `activities`, `quizzes`, `questions`, `options`, `answers`.
   - **Informes de periodo:** `period-reports` (`PeriodReportSheet`, `PeriodReportSheetStudent`, `PeriodOfficialReport`, `PeriodDeadline`, `PeriodReportAudit`, `PeriodReportUnlockGrant`, `ReportCodeBank`).
   - **Participación y elecciones:** `polls`, `surveys`, `elections` (`Election`, `ElectionCandidate`, `ElectionVoterRegistry`, `ElectionBallot`, `GovernanceRoleCatalog`, `StudentGovernanceRole`). *Nota:* en `elections`, los votos (`ElectionBallot`) deben sincronizarse con validación estricta de unicidad por votante en el servidor.

3. **Módulos con archivos binarios / PDFs (Sincronización en 2 fases):**
   - `files` (`FilesService` en `src/modules/files/files.service.ts`): almacena archivos en `getUploadsDir()` con nombres aleatorios (`files/uploads/<hash>.ext`).
   - `activity-evidences` (`ActivityEvidence`): guarda `pdfUrl` y `filename` de los PDFs de evidencias de actividades.
   - Otros módulos con binarios/adjuntos: `materials`, `quizzes` (`QuizScan` en `uploads/test/<quizId>`), `institutes` (logos/sellos de `branding`), `users` (fotos), `period-reports` (PDFs oficiales).
   - **Regla:** Los archivos nunca viajan en Base64 dentro del JSON; se transfieren por `multipart/form-data` usando su hash `sha256` para deduplicar y reanudar envíos.

---

## 2. Descripción de los 3 modos de operación

1. **Modo 1 — Local (Dispositivo único / Administrador):**
   - Todo corre en el dispositivo (`pandora-frontend` -> `http://127.0.0.1:3000` -> SQLite local).
   - El administrador tiene control total sin red ni sincronización externa.
2. **Modo 2 — Local Compartida (Red LAN con dispositivo servidor + trabajo offline):**
   - Un dispositivo actúa como **Servidor LAN** (expone su `pandora-nest` en `0.0.0.0:3000` y se anuncia vía `multicast-dns` como `_pandora._tcp.local` o mediante código QR con su IP).
   - Los demás dispositivos operan **offline** contra su propio backend local (`127.0.0.1:3000` + SQLite propio).
   - Al conectarse a la misma red Wi-Fi/LAN, sincronizan paquetes JSON y archivos PDF con el Servidor LAN.
3. **Modo 3 — Online (Servidor en la Nube + trabajo offline):**
   - Todos los dispositivos de la institución mantienen su SQLite local para poder trabajar sin internet.
   - Al tener conexión a internet, el sincronizador apunta al **Servidor en la Nube** (`https://...` con PostgreSQL) en lugar del servidor LAN.

---

## 3. Alcance y fases de implementación

### Fase 1: Preparación de entidades y metadatos de sincronización (`pandora-nest`)
1. Crear entidad base o mixin de sincronización con:
   - `syncUuid: string` (UUID v4 generado automáticamente en `@BeforeInsert()` si no existe).
   - `updatedAt: Date` (`@UpdateDateColumn()` en UTC).
   - `deletedAt: Date | null` (`@DeleteDateColumn()` para *soft delete* y poder propagar borrados).
   - `originDeviceId: string` (identificador único del dispositivo que originó el cambio).
2. Crear migración TypeORM compatible con SQLite y PostgreSQL para añadir estas columnas (y poblar `syncUuid` en registros existentes).
3. Configurar en `AppModule` / `ConfigService` el rol del nodo (`NODE_ROLE`: `standalone` | `lan_server` | `cloud_server`) y un `deviceId` persistente por instalación.

### Fase 2: Cola de cambios (`Outbox`) y `SyncModule` (`pandora-nest`)
1. Crear `src/modules/sync/` con:
   - **`sync_outbox`**: registra cada `INSERT` / `UPDATE` / `SOFT_DELETE` local pendiente de enviar (`entityName`, `syncUuid`, `operation`, `payloadJson`, `createdAt`, `syncedAt`).
   - **`sync_state`**: guarda `lastPullAt` y `lastPushAt` por `targetId` (permite alternar entre Servidor LAN y Servidor Nube sin perder el puntero de sincronización).
   - **`sync_file_manifest`**: registra `sha256`, `relativePath`, `mimeType`, `size`, `uploadedToTarget`.
2. **Subscriber de TypeORM (`SyncSubscriber`):**
   - Captura automáticamente cambios en entidades sincronizables y los encola en `sync_outbox` (evitando bucles cuando quien escribe es el propio proceso de `sync/pull`).
3. **Endpoints de sincronización:**
   - `GET /api/sync/info`: devuelve `deviceId`, `nodeRole`, `instituteId`, versión de esquema y estado.
   - `POST /api/sync/push`: recibe lote JSON ordenado por dependencias (ej. `users` -> `courses` -> `activities` -> `activity_evidences`), resuelve FKs usando `syncUuid`, aplica regla de conflicto (*Last-Write-Wins* por `updatedAt`, o prioridad servidor en entidades administrativas) dentro de una transacción.
   - `GET /api/sync/pull?since=<ISO>&limit=...`: devuelve cambios remotos posteriores a `since` paginados para aplicar en el SQLite local.
   - `POST /api/sync/files/check`: recibe lista de hashes `sha256` y responde cuáles faltan en el servidor.
   - `POST /api/sync/files/upload`: recibe archivo binario (`multipart/form-data` vía `multer`), valida su `sha256` y lo guarda en `getUploadsDir()` manteniendo la ruta esperada por `FilesService`.
   - `GET /api/sync/files/:sha256`: descarga un archivo faltante hacia el dispositivo cliente.

### Fase 3: Descubrimiento en Red Local (`multicast-dns` + QR)
1. Completar `NetworkDiscoveryService` (`src/common/services/network-discovery.service.ts`) para:
   - Publicar servicio mDNS cuando `NODE_MODE=lan_server` (ej. `pandora-server.local` con puerto e `instituteId`).
   - Descubrir servidores LAN disponibles cuando el dispositivo está en modo cliente.
2. Exponer endpoint `GET /api/network/info` que entregue IP principal, todas las IPs, puerto y URL lista para generar QR desde el frontend.

### Fase 4: Interfaz y flujo en `pandora-frontend`
1. **Gestión de URL y Sincronización (`src/globalService.js` y nuevo `src/services/syncService.js`):**
   - Mantener `axios.defaults.baseURL = 'http://127.0.0.1:3000/'` en modo offline/local para que la app nunca se bloquee sin red.
   - Guardar configuración del destino activo (`syncMode`: `'local' | 'lan' | 'cloud'`, `lanServerUrl`, `cloudServerUrl`).
2. **Vista / Panel de Sincronización (`SyncSettingsPage.vue` o sección en `PanelPage.vue`):**
   - Selector de modo de operación: **Local (solo este equipo)**, **Red Local (Servidor / Cliente)**, **Nube (Institucional)**.
   - Si es **Servidor LAN**: mostrar IP, estado mDNS y código QR para que otros dispositivos se vinculen rápido.
   - Si es **Cliente (LAN o Nube)**: mostrar lista de servidores LAN detectados / escaneo QR / URL nube, contador de **cambios JSON pendientes** y **archivos PDF pendientes**, botón *"Sincronizar ahora"* y barra de progreso (`Push JSON -> Pull JSON -> Subir PDFs -> Descargar PDFs`).
   - Indicador persistente en cabecera/menú con estado: *Solo local*, *Offline (X pendientes)*, *Sincronizado*.
3. **Requisitos de diseño obligatorios:**
   - Usar exclusivamente clases `qz-*` y variables `--qz-color-*` / `--ion-color-*`.
   - Soportar temas **light** y **dark**, y diseño responsivo móvil (~360 px).

---

## 4. Criterios de aceptación

- **Modo Local:** Un dispositivo sin internet ni LAN opera al 100% con SQLite y permisos de administrador.
- **Modo Local Compartida (LAN):** Un dispositivo configurado como servidor es descubierto en la misma red; los clientes trabajan offline, crean registros y PDFs de evidencias (`ActivityEvidence`), y al reconectarse a la LAN sincronizan todo sin colisiones de IDs.
- **Modo Online (Nube):** Los dispositivos trabajan offline y, al tener internet, sincronizan paquetes JSON y archivos PDF contra el servidor en la nube (PostgreSQL), sin mezclar ni duplicar datos previamente sincronizados en LAN.
- **Integridad de archivos:** Los PDFs de `activity-evidences` y adjuntos de `files` se deduplican por `sha256` y son accesibles tras sincronizar en servidor y clientes.
- **UI/UX:** La configuración de modos y estado de sincronización cumple diseño `qz-`, temas light/dark y viewport móvil de ~360 px.

---

## 5. Estado actual implementado y mejoras aplicadas

1. **Infraestructura en la Nube (Always Free):**
   - **Backend:** Google Cloud Run (`pandora-backend`, `us-central1`, URL por defecto en `.env`: `VUE_APP_CLOUD_SYNC_URL` / `CLOUD_SYNC_URL`).
   - **Base de datos:** Neon PostgreSQL (`DB_TYPE=postgres`, `DB_SYNCHRONIZE=false`).
   - **Almacenamiento:** Google Cloud Storage (`STORAGE_DRIVER=gcs`, bucket `pandora-uploads-368402`) con carpetas aisladas por institución (`uploads/inst_<id>/`), exclusión de `uploads/informes/`, compresión de evidencias en frontend, límite de 25 MB en videos, deduplicación por `sha256` y limpieza de archivos huérfanos (`/api/sync/files/cleanup-orphans`).
   - **Despliegue continuo:** Trigger en Cloud Build sobre `rubenphi/pandora-nest` (rama `android-standalone`, `Dockerfile`) con filtro de archivos ignorados (`planes de trabajo/**`, `**/*.md`) para evitar compilaciones al modificar documentación.

2. **Aislamiento multi-institución y SuperAdmin:**
   - Aislamiento estricto por `instituteId` en consultas y sincronización (`applyInstituteFilter` con validación de rutas de relación y manejo seguro de tablas faltantes).
   - Rol `superadmin` con cambio de contexto mediante `X-Institute-Id` y panel `/admin/plataforma`.

3. **Seguridad y acceso sin doble login:**
   - `SyncAuthGuard` (`src/modules/sync/sync.guard.ts`) autoriza sincronizaciones mediante cabecera privada `X-Sync-Key` (comparada en tiempo constante con `timingSafeEqual` contra `process.env.SYNC_API_KEY`, sin claves fijas en el código fuente) junto con `X-Institute-Id`, o mediante JWT normal.
   - Protección anti-bots integrada: límite de 2000 peticiones/minuto por IP (soporte para transferencias de archivos en LAN) y bloqueo temporal (`429`) tras 10 intentos fallidos de `X-Sync-Key`, con fallback a JWT válido cuando `Authorization` viene presente.

4. **Asistente de sincronización (UI/UX) y rendimiento:**
   - `SyncSettingsPage.vue` refactorizado como wizard de 4 pasos en lenguaje no técnico, emparejamiento QR (`CapacitorBarcodeScanner`) y servidor en la nube preconfigurado por defecto.
   - `sync.service.ts` y `syncService.js` optimizados con:
     - Precarga en memoria de `syncUuid` y `fkRefs`, deduplicación por columnas únicas y guardado por bloques (`repo.save(..., { chunk: 100 })`) con aislamiento por ítem en PostgreSQL.
     - Paginación con ajuste dinámico de tamaño de lote (`batchSize` adaptable entre `100` y `800` según latencia de red) y conteo exacto de registros locales pendientes (`countPendingChanges` -> `totalToPush`) para barra de progreso lineal (`enviados de totales — faltan X`).
     - Carga inicial masiva directa SQLite -> Neon Postgres ejecutada (`287,171` registros) con actualización de `sync_state` para sincronizaciones incrementales posteriores.

5. **Job en segundo plano, concurrencia y ciclo de vida (`sync.service.ts`, `syncService.js`, `App.vue`):**
   - Job asíncrono en backend (`POST /api/sync/client/start`, `GET /api/sync/client/progress`, `POST /api/sync/client/cancel`) con SQLite `WAL` + `busy_timeout = 5000`, corte seguro `pushCutoff` en `sync_outbox` y orden `push -> pull` para evitar perder cambios creados durante la sincronización.
   - Auto-sync silencioso (solo BD, `includeFiles: false`) disparado por eventos de ciclo de vida (`initAutoSync`: arranque, `appStateChange`, `visibilitychange`, `online`) con verificación previa de internet/servidor para mostrar error claro en sincronización manual sin red.
   - Screen Wake Lock (`navigator.wakeLock`) activo únicamente durante sincronizaciones visibles (manual o inicial).

6. **Restauración inicial desde el login y optimización por año (`auth.service.ts`, `LoginPage.vue`, `sync.service.ts`):**
   - Respaldo de login en nube (`tryCloudFallbackLogin`) cuando la BD local está vacía, conservando `cloudAccessToken`, limpiando `sync_outbox` semilla y refrescando cachés de sesión (`teacherAssignments`, `cursosUsuario`, `periodos`) al terminar la descarga inicial.
   - Paginación *keyset* en `pullChanges`, inserción masiva en `applyRemoteBatch`, *pipelining* red + SQLite, lotes de hasta `3000` en descarga inicial/histórica y filtrado por año lectivo (datos base + año en curso por defecto, más selector de años históricos en `SyncSettingsPage.vue`).
   - Traducción por `syncUuid` para IDs polimórficos/sueltos (`Grade.gradableId`, `ReinforcementGradableItem.gradableId`, `LessonItem.contentId`, `PeriodReportUnlockGrant`, `PeriodReportAudit`, `StudentCriterionPermission`, `FixedOrderGrant`, `InvitationAudit`, `BrandingAudit`), rutas de `AttendanceRecord`, `LessonPlan`, `Observation` (`curso`) y `ObservationDescargo` (`observacion`), y separación estricta `quiz`/`activity` en `grades.service.ts`.

7. **Multimedia en LAN/Nube y descarga a demanda (`sync.service.ts`, `files.service.ts`, `SyncSettingsPage.vue`):**
   - Manifiesto multimedia (`GET /api/sync/files/manifest`) con verificación real en GCS, caché por ruta/tamaño en `indexLocalUploads`, 3 workers en paralelo con progreso en vivo, `uploadedToTarget: true` en archivos descargados, filtro por alcance (`my_load` para uso diario vs `all` para servidor LAN), opción **"Solo fotos y documentos (sin BD)"**, y descarga automática a demanda en `FilesService`/`FilesController`.
   - Navegación hacia pasos anteriores en los círculos del stepper y eliminación de la búsqueda automática Wi-Fi en `SyncSettingsPage.vue`.

---

## 6. Pendiente por ajustar

- *(Sin pendientes críticos)* **Resumen numérico final de registros y archivos (manual e inicial) — Implementado:**
  - `SyncService` (`sync.service.ts`) genera `results.summary` (`pushedRecords`, `pulledRecords`, `uploadedFiles`, `downloadedFiles`) al finalizar el job.
  - `syncService.js` expone `syncState.lastSummary` y `restoreBanner.stats`, mostrando un mensaje explícito cuando `pulledRecords === 0` en la restauración inicial.
  - `SyncSettingsPage.vue` (Paso 4) y `App.vue` (modal de restauración inicial) muestran el desglose numérico en 4 métricas (`Registros subidos`, `Registros descargados`, `Archivos subidos`, `Archivos descargados`), con aviso claro cuando todos los contadores marcan `0`.
