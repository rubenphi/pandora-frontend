# Plan 35 — Planes de Suscripción, Cuotas de Almacenamiento y Límites por Módulo

- **Estado**: `Implementado (Fase base + ajustes FREE_TRIAL)`
- **Prioridad**: `Alta`
- **Origen**: Requerimiento interno de modelo de negocio, rentabilidad en la nube y control de capacidades por tipo de cuenta (Docente Local, Docente Nube, Institución LAN, Institución Nube).
- **Conexión con Pandora**:
  - Backend (`pandora-nest`): `src/modules/sync/sync.service.ts`, `src/modules/sync/sync.controller.ts`, `src/modules/auth/auth.service.ts`, `src/modules/users/users.service.ts`, `src/modules/invitations/invitations.service.ts`, `src/modules/institutes/institute.entity.ts`, nuevo `SubscriptionsModule` / `BillingModule`.
  - Frontend (`pandora-frontend`): `src/views/SyncSettingsPage.vue`, `src/services/syncService.js`, `src/views/PanelPage.vue`, `src/views/RegistroPage.vue`, `src/views/RegistroWizardPage.vue`, `src/views/AutorizacionesPage.vue`, nueva vista/modal de Planes y Facturación.

> **Nota para futuras sesiones / IAs:** Este documento concentra todo el contexto financiero, técnico, de competencia y de arquitectura definido para monetizar Pandora. Si se inicia un chat nuevo para implementar todo el plan o auditar un módulo específico, basta con adjuntar `00-INDICE.md` + este archivo.

---

## 1. Contexto Base y Benchmark Real de Uso

Medición real sobre archivos existentes en el sistema (`pandora-nest/pandora_storage/uploads` y `pandora-nest/data/pandora.sqlite`):

- **Uso real de 1 docente (1 asignatura, 1 año lectivo, uso moderado):**
  - Archivos adjuntos (`uploads`): **1,764.41 MB (~1.72 GB)** distribuidos en **864 archivos** (~2.04 MB promedio/archivo).
  - Base de datos (`pandora.sqlite`): **31.27 MB (~0.03 GB)**.
- **Costos reales de infraestructura (`Google Cloud us-central1`, TRM ref. ~3,520 COP/USD):**
  - **Google Cloud Storage (Standard):** `$0.020 USD / GB / mes` (~70 COP/GB/mes).
  - **Network Egress (descargas desde la nube):** `~$0.12 USD / GB` (~422 COP/GB). _Es el costo oculto principal si múltiples estudiantes descargan archivos directo de la nube sin usar servidor LAN._
  - **Cloud SQL PostgreSQL + Cloud Run:** almacenamiento SSD `$0.17 USD/GiB/mes` + instancia base compartida.
  - **Comisión de pasarela:** Google Play Store Billing cobra **15%** en suscripciones auto-renovables; pagos institucionales por PSE/transferencia cobran **~3.5%**.
- **Regla financiera obligatoria:** Todo plan que incluya subida de archivos a la nube debe garantizar **al menos un 30% de rentabilidad neta** después de descontar almacenamiento, _egress_ estimado, cuota de BD/cómputo y comisión de pasarela.

---

## 2. Catálogo Oficial de Planes y Precios (Competitivos + >= 30% Margen)

Comparativa de posicionamiento frente a competencia en Colombia/LATAM:

- **TOMi Digital:** PRO `$30 USD/año` (~$105.600 COP/año / ~$10.200 COP/mes), Premium AI `$60 USD/año` (~$20.800 COP/mes). No tiene gestión académica completa (boletines, observador, notas) y su modo offline exige hardware físico.
- **Nearpod Gold:** `$159 USD/año` (~$46.600 COP/mes) con solo **1 GB**.
- **Software Escolar Colombia (Phidias, Ciudad Educativa, Escolary, Colectia):** desde `$890.000 COP/año` (hasta 300 est.) hasta `$2.000–$3.000 COP/est/mes` ($600k–$900k COP/mes por 300 alumnos).

### Paquetes definidos para Pandora

| Código de Plan      | Nombre Comercial              | Caso de Uso                                                                                                                                           | Precio Sugerido (COP)                          | Sync Nube | Servidor LAN   | Límite Docentes / Admins         | Cuota Almacenamiento Nube     | Margen Neto Estimado |
| :------------------ | :---------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------- | :-------- | :------------- | :------------------------------- | :---------------------------- | :------------------- |
| `FREE_TRIAL`        | **Prueba Gratuita (6 meses)** | Docente nuevo prueba todo el flujo (cursos ilimitados, notas, OMR, informes) 100% local durante 6 meses. Al vencer pasa a Solo Lectura + Exportación. | **\$0** _(6 meses)_                            | No        | No             | **1** (individual)               | **0 GB** _(ilimitado local)_  | **\$0 costo**        |
| `LOCAL_TEACHER`     | **Local / Rural**             | Docente 100% offline en sede/dispositivo propio; rector no paga sistema.                                                                              | **\$6.000 / mes**<br>_(o \$55.000 / año)_      | No        | No             | **1** (individual)               | **0 GB** _(ilimitado local)_  | **~85%**             |
| `CLOUD_TEACHER_3G`  | **Docente Nube**              | Docente individual con sync BD ilimitada + respaldo de archivos en nube.                                                                              | **\$12.000 / mes**<br>_(o \$110.000 / año)_    | Sí        | No             | **1** (individual)               | **3 GB**                      | **50% – 59%**        |
| `CLOUD_TEACHER_10G` | **Docente Nube Plus**         | Docente individual con múltiples asignaturas/videos o uso intensivo.                                                                                  | **\$19.000 / mes**<br>_(o \$180.000 / año)_    | Sí        | No             | **1** (individual)               | **10 GB**                     | **~51%**             |
| `LAN_SCHOOL`        | **Institución LAN**           | Rector monta servidor local en el colegio; varios docentes/admins sin nube.                                                                           | **\$49.000 / mes**<br>_(o \$490.000 / año)_    | No        | Sí             | **Ilimitado** _(o configurable)_ | **0 GB** _(ilimitado en LAN)_ | **85% – 96%**        |
| `CLOUD_SCHOOL_20G`  | **Colegio Nube Starter**      | Institución pequeña con sync nube, BD ilimitada y multi-docente.                                                                                      | **\$89.000 / mes**<br>_(o \$890.000 / año)_    | Sí        | Sí _(híbrido)_ | **Ilimitado**                    | **20 GB**                     | **51% – 63%**        |
| `CLOUD_SCHOOL_60G`  | **Colegio Nube Pro**          | Institución mediana con sync nube, BD ilimitada y multi-docente.                                                                                      | **\$199.000 / mes**<br>_(o \$1.990.000 / año)_ | Sí        | Sí _(híbrido)_ | **Ilimitado**                    | **60 GB**                     | **44% – 55%**        |
| `CLOUD_SCHOOL_150G` | **Colegio Nube Grande**       | Institución grande / múltiples sedes en nube.                                                                                                         | **\$390.000 / mes**<br>_(o \$3.900.000 / año)_ | Sí        | Sí _(híbrido)_ | **Ilimitado**                    | **150 GB**                    | **42% – 54%**        |
| `ADDON_STORAGE_20G` | **Add-on +20 GB**             | Paquete extra acumulable de almacenamiento para planes nube.                                                                                          | **\$35.000 / mes**                             | N/A       | N/A            | N/A                              | **+20 GB**                    | **37% – 48%**        |

> _(Nota de arquitectura: `FREE_TRIAL` dura 6 meses con cursos y estudiantes ilimitados en modo 100% local —sin costo de nube—; al vencer, la app pasa a **Solo Lectura + Exportación** sin borrar datos hasta que el usuario active `LOCAL_TEACHER` o un plan nube. Se controla por `ownerEmail` / cuenta de Play Store para evitar múltiples pruebas por usuario)._

---

## 3. Reglas de Sincronización ya Definidas (Contexto Crítico)

Las implementaciones de este plan deben respetar las decisiones de sincronización ya establecidas en `sync.service.ts` y `sync.controller.ts`:

1. **Aislamiento por `X-Institute-Uuid`:** Toda petición de sync envía `X-Institute-Uuid` y `X-User-Uuid` además de `X-Institute-Id`, para que la nube resuelva la institución por `syncUuid` y nunca colisione con `Institute.id = 1`.
2. **Auto-aprovisionamiento offline→nube (Decisión 1A):** Si una institución creada offline sube por primera vez a la nube desde su director/owner, la nube la crea automáticamente. **En este Plan 35**, se debe enlazar la creación/activación de instituciones con el correo de Play Store / cuenta propietaria para limitar cuántas instituciones gratuitas o de prueba puede crear un mismo usuario.
3. **Bloqueo de usuario LAN en nube (Decisión 2B):** Un usuario creado en servidor LAN sin internet no puede sincronizar directo con la nube hasta que el servidor LAN haya subido primero su cuenta (`CLOUD_USER_NOT_SYNCED`).
4. **Preservación de `sync_outbox`:** No marcar `lastPushAt` ni `syncedAt` si el servidor remoto omitió registros (`skipped > 0`).

---

## 4. Directrices de Auditoría por Módulo (Checklist para futuras IAs)

Cuando una IA analice los módulos existentes para adaptarlos a los planes, debe revisar e implementar los siguientes puntos en backend y frontend:

### 4.1. Nuevo módulo central `SubscriptionsModule` (`pandora-nest`)

- **Entidades / Campos:**
  - `InstituteSubscription` (vinculada a `Institute`): `planCode`, `status` (`active`, `trial`, `grace_period`, `expired`, `cancelled`), `billingProvider` (`playstore`, `pse`, `manual`), `playStorePurchaseToken`, `ownerEmail`, `currentPeriodStart`, `currentPeriodEnd`, `graceUntil`, `extraStorageBytes` (add-ons), `maxTeachersOverride`, `maxStorageBytesOverride`.
  - `SubscriptionEntitlements` (servicio calculado `getEntitlements(instituteId)`): devuelve `{ planCode, allowCloudSync, allowLanServer, maxTeachers, maxStorageBytes, usedStorageBytes, remainingStorageBytes, usagePercent, isOverQuota, isReadOnlyCloud }`.
- **Endpoint de consulta:** `GET /api/subscriptions/current` (devuelve plan, estado, cuotas y uso actual de almacenamiento) para que el frontend pinte las barras de límite y bloquee UI preventivamente.

### 4.2. Registro, Auth y Límite de Instituciones (`auth` / `RegistroWizardPage.vue`)

- **Límite de instituciones por correo (Play Store):**
  - Registrar el `ownerEmail` (o `playStoreAccountId`) asociado al usuario/institución al crear una institución en `/auth/register-institute` o al vincular cuenta en la nube.
  - Validar `maxInstitutesPerOwner` antes de provisionar una nueva institución en la nube (Decisión 1A), evitando abuso de cuentas gratuitas/prueba ilimitadas.
- **Pendiente detectado en Wizard:** Verificar que `RegistroWizardPage.vue` envíe el objeto `sede` (`name`, `daneCode` de 12 dígitos) requerido por `RegisterInstituteDto` en `auth.service.ts`.

### 4.3. Usuarios, Roles e Invitaciones (`users`, `invitations`, `AutorizacionesPage.vue`, `RegistroPage.vue`)

- **Límite de docentes/administrativos (`maxTeachers`):**
  - En `UsersService.createUser` y `createBulkUsers`: si el rol a crear es `teacher`, `coordinator`, `admin` o `director` (personal docente/directivo), contar los usuarios activos de esos roles en la institución. Si el plan es individual (`maxTeachers = 1`), **bloquear con `403 Forbidden` (`TEACHER_LIMIT_REACHED`)** e invitar a actualizar a `Institución LAN` o `Colegio Nube`.
  - En `InvitationsService`: al generar códigos de invitación (`POST /invitations`) cuyo alcance/rol permita registrar docentes o administrativos, validar `maxTeachers` antes de emitir o consumir el código.
  - En frontend (`RegistroPage.vue`, `AutorizacionesPage.vue`, gestión de usuarios): ocultar o deshabilitar la opción de agregar nuevos docentes si alcanzó `maxTeachers`, mostrando el aviso del plan actual.
- **Estudiantes y Acudientes:** En planes individuales (`Docente Nube` / `Local`) el docente sí puede registrar a sus estudiantes (y acudientes si aplica) sin contarlos contra `maxTeachers`, para que pueda llevar sus planillas, notas y evaluaciones. _(Si en el futuro se desea tope de estudiantes por plan, agregar `maxStudents` a `PlanEntitlements`)._

### 4.4. Sincronización y Almacenamiento (`sync`, `SyncSettingsPage.vue`, `syncService.js`)

- **Bloqueo por modo de operación:**
  - Si `!entitlements.allowCloudSync` (`LOCAL_TEACHER`, `LAN_SCHOOL`): rechazar intentos de sincronización hacia `targetType === 'cloud'` (tanto en frontend como en `SyncController` / `SyncService` en la nube) con código `PLAN_CLOUD_SYNC_DISABLED`.
  - Si `!entitlements.allowLanServer` (`LOCAL_TEACHER`, `CLOUD_TEACHER_*`): impedir activar `nodeRole = 'lan_server'` en `network.controller.ts` / `SyncSettingsPage.vue` con código `PLAN_LAN_SERVER_DISABLED`.
- **Cuota de almacenamiento en la nube (`maxStorageBytes`):**
  - Calcular uso real desde `sync_file_manifest` (`SUM(size)` por `instituteId`).
  - En `SyncService.saveUploadedFile` (y antes de iniciar `upload_files` en `executeClientSyncStep`): si `usedStorageBytes + file.size > maxStorageBytes`, **rechazar el archivo con `403` / `402` (`CLOUD_STORAGE_QUOTA_EXCEEDED`)**, pero **permitir que la sincronización de base de datos (`push`/`pull`) continúe** para no bloquear notas ni asistencias.
  - Al superar el **80%** y **95%**, mostrar alerta sugiriendo usar **Plan 32 (Liberar espacio por año)** o adquirir el **Add-on +20 GB**.
- **Período de gracia al vencer suscripción:**
  - No borrar nunca los datos ni archivos inmediatamente al vencer un plan nube. Dar `7 días` de gracia y luego pasar la nube a **solo lectura / descarga** (`pull` permitido para respaldar, `push` y `upload_files` bloqueados hasta renovar).
- **Optimización de _egress_:**
  - Mantener `mediaScope: 'my_load'` como predeterminado en clientes.
  - En colegios con planes `CLOUD_SCHOOL_*`, mostrar recomendación en `SyncSettingsPage.vue` de usar **LAN + Nube** (el servidor LAN sincroniza con la nube 1 vez y los alumnos descargan por Wi-Fi local).

### 4.5. Módulos generadores de archivos (Auditoría transversal)

Revisar en cada módulo que crea archivos (`lessons`, `materials`, `activities`, `activity-evidences`, `questions`, `quizzes`, `quiz-scans`, `period-reports`, `institutes`/branding, `users`/fotos):

- Que todos guarden en la estructura estándar `inst_<id>/<año>/<módulo>/` (Plan 33) para que el conteo de cuota por institución y la limpieza por año (Plan 32) sean exactos.
- En el frontend, antes de subir un archivo pesado si el usuario está en modo nube cerca del límite, mostrar advertencia o barra de espacio disponible.

### 4.6. SuperAdmin / Plataforma (`Plan 34`, `/admin/plataforma`)

- Ampliar la vista de SuperAdmin para:
  - Ver el plan activo, uso de GB en la nube (`usedStorageBytes / maxStorageBytes`), número de docentes activos y estado de pago de cada institución.
  - Activar/cambiar planes manualmente (para pagos institucionales por transferencia/PSE) y asignar Add-ons de almacenamiento o excepciones de `maxInstitutesPerOwner`.

---

## 5. Requisitos de UI / UX (`qz-`, Light/Dark, Móvil 360 px)

Cumpliendo `00-INDICE.md`:

1. **Barra de límite de almacenamiento (`StorageQuotaBar.vue`):**
   - Ubicación: cabecera de `SyncSettingsPage.vue` y tarjeta resumen en `PanelPage.vue` (para roles admin/director/docente dueño).
   - Muestra barra de progreso con colores semánticos (`--qz-*`: verde < 75%, ámbar 75–94%, rojo >= 95%), texto `X.XX GB de Y GB usados`, botón rápido _"Liberar años antiguos"_ (Plan 32) y _"Ampliar espacio"_.
2. **Vista / Modal de Planes y Suscripción:**
   - Tarjetas comparativas claras (Local vs Nube vs Colegio) usando clases `qz-*`, compatibles con `body.dark` / `.dark` y responsivas en `360 px` sin scroll horizontal.
   - Botones de acción >= 44–48 px.
3. **Banner de cupo de docentes:**
   - Visible en `AutorizacionesPage.vue` / gestión de usuarios cuando el plan es individual (`1/1 docentes usados`).

---

## 6. Criterios de Aceptación del Plan 35

- [ ] Un usuario en `FREE_TRIAL` opera 6 meses 100% local con cursos/estudiantes ilimitados (sin sync nube) y al vencer pasa a Solo Lectura + Exportación sin perder datos.
- [ ] Un usuario en `LOCAL_TEACHER` o `LAN_SCHOOL` puede operar 100% offline/LAN sin costo nube, y el sistema bloquea con mensaje claro cualquier intento de sync a la nube.
- [ ] Un usuario en `LOCAL_TEACHER` o `CLOUD_TEACHER_*` tiene bloqueada la creación de un 2.º docente/admin (tanto directo como por invitación) y el modo Servidor LAN.
- [ ] Un usuario en `CLOUD_TEACHER_*` o `CLOUD_SCHOOL_*` ve su barra de almacenamiento real en GB y es bloqueado al intentar subir archivos que excedan su cuota, sin perder sincronización de BD ni datos locales.
- [ ] En `CLOUD_SCHOOL_*` se verifica que la limpieza por año (Plan 32) libera cuota en `sync_file_manifest` inmediatamente y actualiza la barra.
- [ ] Revisión visual completa en temas **light**, **dark** y viewport móvil de **360 px**.

---

## 7. Estado de Implementación y Decisiones Aplicadas

### Backend (`pandora-nest`)
- **Módulo `SubscriptionsModule` (`@Global()`):**
  - `src/modules/subscriptions/entities/institute-subscription.entity.ts`: Entidad `institute_subscriptions`.
  - `src/modules/subscriptions/plan-catalog.ts`: Catálogo oficial de planes. **Decisión aplicada:** `FREE_TRIAL` (6 meses) permite **hasta 50 docentes**, **Servidor LAN** (`allowLanServer: true`) y **sync de BD en la nube** (`allowCloudDbSync: true`), pero **bloquea subida de archivos a la nube** (`allowCloudFileSync: false`, código `PLAN_CLOUD_FILES_DISABLED`) para dar experiencia real a rectores con costo cercano a \$0.
  - `src/modules/subscriptions/subscriptions.service.ts`: Cálculo de `getEntitlements(instituteId)` desde `sync_file_manifest`, validaciones `assertCanAddTeacher`, `assertCloudSyncAllowed`, `assertLanServerAllowed` y `assertStorageQuotaForFile`.
  - `src/modules/subscriptions/subscriptions.controller.ts`: `GET /api/subscriptions/catalog`, `GET /api/subscriptions/current` y `PATCH /api/subscriptions/:instituteId/plan`.
  - Registrado en `src/app.module.ts` y `src/database/entities.ts`.
- **Integraciones:**
  - `users.service.ts` (`createUser` / `createBulkUsers`) e `invitations.service.ts` (`create`): validan `TEACHER_LIMIT_REACHED`.
  - `network.controller.ts`: valida `PLAN_LAN_SERVER_DISABLED` al activar `nodeRole = 'lan_server'`.
  - `sync.service.ts`: valida `CLOUD_STORAGE_QUOTA_EXCEEDED` en `saveUploadedFile`.

### Frontend (`pandora-frontend`)
- `src/services/subscriptionService.js`: Cliente de `/api/subscriptions/current` y `/api/subscriptions/catalog`.
- `src/components/StorageQuotaBar.vue`: Barra de cuota semántica (verde/ámbar/rojo) con alertas al 80%/95%.
- `src/components/SubscriptionPlansModal.vue`: Modal comparativo de planes.
- `src/views/SyncSettingsPage.vue`: Integra `StorageQuotaBar` y `SubscriptionPlansModal`.

### Pendientes para próximas iteraciones
- Integrar `StorageQuotaBar` en `PanelPage.vue` y banner de cupo de docentes en `AutorizacionesPage.vue`.
- Validar `maxInstitutesPerOwner` en `auth.service.ts` y verificar campo `sede` en `RegistroWizardPage.vue`.
- Ampliar vista SuperAdmin (`Plan 34`) para gestión manual de planes y add-ons.
