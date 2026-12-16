# Plan 36 — Publicación de Pandora en Google Play Store (AAB, Billing y Cumplimiento)

- **Estado**: `En progreso (Fases 1 y 4-backend completas; Fase 2 parcial; cuenta de Play Console creada, esperando verificación de identidad)`
- **Prioridad**: `Alta`
- **Origen**: Siguiente paso estratégico tras implementar el Plan 35 (Planes y Suscripciones) para distribuir Pandora en Android de forma oficial y habilitar cobros automáticos.
- **Conexión con Pandora**:
  - Frontend / Mobile (`pandora-frontend`): `capacitor.config.ts` / `capacitor.config.json`, `android/app/build.gradle`, `android/app/src/main/AndroidManifest.xml`, `package.json`, `src/services/subscriptionService.js`.
  - Backend (`pandora-nest`): `src/modules/subscriptions/subscriptions.controller.ts`, `subscriptions.service.ts` (verificación de `playStorePurchaseToken` y webhooks RTDN).

---

## 1. Requisitos Técnicos de Compilación Android (Capacitor)

1. **Identificador y Versionado (`android/app/build.gradle`):**
   - Definir `applicationId` único y definitivo (ej. `com.pandora.educacion` o el dominio oficial; no se puede cambiar después de publicar).
   - Configurar `versionCode` (entero incremental por cada subida) y `versionName` (ej. `1.0.0`).
   - Verificar `targetSdkVersion` y `compileSdkVersion` exigidos por Google Play (actualmente **API 34 / Android 14** o superior).
2. **Firma Digital (Keystore) y Play App Signing:**
   - Generar un *Upload Keystore* (`.jks`) seguro con `keytool` y **respaldarlo fuera del repo** (si se pierde, Google Play exige proceso de recuperación).
   - Configurar `signingConfigs.release` en `android/app/build.gradle` leyendo credenciales desde `keystore.properties` (ignorado en `.gitignore`).
   - Habilitar **Play App Signing** en Google Play Console.
3. **Generación de Android App Bundle (`.aab`):**
   - Google Play no acepta `.apk` para apps nuevas; exige `.aab` firmado (`./gradlew bundleRelease` tras `npm run build` y `npx cap sync android`).
   - Verificar tamaño del `.aab` (límite base 150 MB; si incluye assets pesados o Node/SQLite embebido, validar compresión y ABI splits).

---

## 2. Integración de Google Play Billing (Plan 35)

Para cumplir las políticas de Google Play en suscripciones dentro de la app Android:
1. **Productos en Play Console:**
   - Crear las suscripciones recurrentes en Play Console matching los `planCode` de Plan 35 (`LOCAL_TEACHER`, `CLOUD_TEACHER_3G`, `CLOUD_TEACHER_10G`, `LAN_SCHOOL`, `CLOUD_SCHOOL_20G`, `CLOUD_SCHOOL_60G`, `CLOUD_SCHOOL_150G`, `ADDON_STORAGE_20G`).
   - Nota: Los pagos institucionales por transferencia/PSE deben gestionarse fuera de la app (web/portal administrativo) si no pasan por Play Billing.
2. **Flujo Cliente ↔ Backend:**
   - Instalar plugin de compras in-app para Capacitor (ej. `cordova-plugin-purchase` o `@capgo/capacitor-purchases` / RevenueCat).
   - Al completar una compra en Android, enviar `purchaseToken`, `productId` y `ownerEmail` a `POST /api/subscriptions/verify-playstore` en `pandora-nest`.
   - Configurar **Real-Time Developer Notifications (RTDN)** vía Google Cloud Pub/Sub para recibir renovaciones, cancelaciones y períodos de gracia automáticamente.

---

## 3. Cumplimiento, Privacidad y Ficha de Play Console

1. **Cuenta de Desarrollador y Verificación:**
   - Cuenta en Google Play Console (pago único `$25 USD`) con verificación de identidad/organización (D-U-N-S si es empresa).
   - **Regla de cuentas personales nuevas:** Si la cuenta es personal y nueva, Google exige **prueba cerrada con al menos 12–20 testers durante 14 días continuos** antes de pasar a producción.
2. **Política de Privacidad y Eliminación de Cuenta:**
   - URL pública HTTPS con la Política de Privacidad de Pandora.
   - Si la app permite crear cuentas, Google exige un enlace web y flujo dentro de la app para **solicitar eliminación de cuenta y datos**.
3. **Seguridad de Datos (Data Safety) y Permisos:**
   - Declarar qué datos se recogen (correo, nombre, datos académicos locales/nube, fotos de OMR/evidencias).
   - Revisar `AndroidManifest.xml`: justificar permisos sensibles (cámara para OMR/QR, almacenamiento/fotos, red local LAN/Wi-Fi).
4. **Activos Gráficos de la Ficha:**
   - Ícono 512×512 px (PNG), gráfico de funciones 1024×500 px, mínimo 2–4 capturas de pantalla en móvil (360+ px) y tablet (7"/10").
   - Clasificación de contenido (IARC) y declaración de público objetivo (docentes/instituciones, no app infantil directa).

---

## 4. Plan de Ejecución por Fases

1. **Fase 1 — Preparación Android:** Revisar `capacitor.config`, `AndroidManifest.xml`, `targetSdkVersion`, generar `keystore` y compilar el primer `.aab` de prueba.
2. **Fase 2 — Ficha y Cumplimiento:** Publicar Política de Privacidad, URL de eliminación de cuenta, cuestionario Data Safety y activos gráficos en Play Console.
3. **Fase 3 — Prueba Interna / Cerrada:** Subir `.aab` a pista de **Prueba Interna** (luego **Prueba Cerrada** si aplica regla de 14 días), validar instalación, login, OMR, LAN y sync.
4. **Fase 4 — Play Billing + Producción:** Conectar verificación de `playStorePurchaseToken` en `pandora-nest`, probar compras con cuentas de prueba (*License Testers*) y enviar a revisión de **Producción**.

---

## 5. Estado Actual (para retomar en otro IDE / agente)

> Marca comercial: la app se llama **Teke** (antes "Pandora", nombre interno del código/repos). `applicationId` = `com.teke.educacion`.

### 5.1 Hecho
- **Fase 1 completa:**
  - `capacitor.config.json` y `android/app/build.gradle`: `appId`/`namespace`/`applicationId` = `com.teke.educacion`, `appName` = `Teke`. `compileSdk`/`targetSdk` = 35 (`android/variables.gradle`).
  - `signingConfigs.release` en `android/app/build.gradle`, lee `android/keystore.properties` (ruta absoluta al `.jks`; si no existe el archivo, no rompe debug).
  - Keystore generado: `pandora-frontend/teke-release.jks` (alias `teke`; credenciales en `android/keystore.properties`). **Respaldar ambos archivos fuera del repo** (si se pierde la llave de subida, hay que pedir reset a Google).
  - `.gitignore` de `pandora-frontend` ahora ignora `*.jks`, `*.keystore` y `android/keystore.properties`.
  - **AAB firmado generado**: `android/app/build/outputs/bundle/release/app-release.aab` (`versionCode 1`, `versionName 1.0`). Comando: `npm run build` → `npx cap sync android` → en `android/`: `.\gradlew.bat bundleRelease`. En este entorno `gradlew` falló en sandbox (lock del wrapper) y se ejecutó fuera de él.
- **Fase 2 parcial (activos listos):**
  - Política de privacidad: `public/politica-privacidad.html` (contacto y eliminación de cuenta: `teke.educacion.soporte@gmail.com`). **Aún no está desplegada en una URL HTTPS pública.**
  - Ícono 512×512 y banner 1024×500: `public/store-assets/teke-icon-512.png`, `teke-feature-1024x500.png` (generados con IA; revisar calidad antes de publicar).
  - Capturas móviles: `public/store-assets/screenshots/01..04-*.png`, extraídas de los videos de `pandora-tutorials/output` con `ffmpeg-static`. Revisar que no muestren datos reales y que cumplan dimensiones de Play (lado menor ≥ 320 px, relación ≤ 2:1); faltan capturas de tablet si se quiere ficha para tablet.
- **Fase 4 (solo backend):** `POST /api/subscriptions/verify-playstore` en `pandora-nest` (`subscriptions.controller.ts` / `verifyPlayStorePurchase` en `subscriptions.service.ts`). Mapea `productId` → `planCode` del catálogo, activa plan o suma `ADDON_STORAGE_20G`. Compila sin errores.

### 5.2 Pendiente
1. **Cuenta de desarrollador de Play Console — CREADA (15/12/2026):**
   - Cuenta **personal ("Para ti")** creada con `rubenphii@gmail.com`; nombre público de desarrollador: **Teke Educación**; ID de cuenta: `4900990042712886021`.
   - Pago único de USD 25 realizado (recibo enviado a `rubenphii@gmail.com`).
   - Perfil público: correo `teke.educacion.soporte@gmail.com`; nombre legal y dirección de Ibagué visibles por ser cuenta de comerciante.
   - **Estado de comerciante declarado:** cuenta de comerciante (autocertificación aceptada). Teléfono público de desarrollador registrado: `+573118017673` (contacto: mismo número).
   - **Verificación de identidad:** documentos subidos desde el celular; Google está revisando (puede tardar varios días). Notificará a `rubenphii@gmail.com`.
   - Verificación de acceso a dispositivo Android: completada al iniciar sesión en la app móvil Play Console.
   - **Pendiente tras aprobar identidad:** verificar los dos números de teléfono (contacto y desarrollador) por SMS/llamada desde *Información de la cuenta*, y solo entonces se habilita **Crear aplicación** (hoy deshabilitado: "Completa las verificaciones de cuenta para crear aplicaciones").
   - Consecuencia de cuenta personal nueva: **prueba cerrada con ≥12 testers durante 14 días continuos** antes de poder pedir Producción.
2. Desplegar `politica-privacidad.html` en una URL HTTPS pública (Cloud Run, Firebase Hosting o GitHub Pages) y usar esa URL en Play Console. Verificar que el frontend no la redirija al router.
3. Crear la app "Teke" en Play Console, subir el `.aab` a **Prueba interna**, completar ficha (descripción corta/larga en español, categoría Educación/Herramientas, correo público de contacto), **Seguridad de los datos**, clasificación de contenido, público objetivo y declaración de permisos (cámara, red local).
4. Reclutar testers y mantener la prueba cerrada 14 días.
5. **Seguridad de `verify-playstore`:** actualmente confía en `productId`/`purchaseToken` enviados por el cliente **sin validarlos con Google**. Antes de producción: validar con Google Play Developer API (`purchases.subscriptionsv2.get`, cuenta de servicio) y configurar RTDN (Pub/Sub) para renovaciones/cancelaciones. No cobrar en producción sin esto.
6. **Cliente de compras en la app:** instalar plugin de Play Billing para Capacitor, crear los productos de suscripción en Play Console con IDs alineados al `planCode` (o mapear IDs) y llamar a `verify-playstore`. La UI actual (`SubscriptionPlansModal.vue`) solo muestra el catálogo, sin botón de compra.
7. Pendientes del Plan 35 aún abiertos (ver su sección 7): quota bar en `PanelPage.vue`, banner de docentes, `maxInstitutesPerOwner`, vista SuperAdmin.
8. Revisar `AndroidManifest.xml` (permisos) y que `android:usesCleartextTraffic`/`allowMixedContent` (hoy `true` en `capacitor.config.json`, `androidScheme: http`) sean aceptables para revisión de Play; considerar endurecer.
9. Incrementar `versionCode` en cada nueva subida.

---

## 6. Criterios de Aceptación

- [ ] `.aab` firmado generado sin errores y aceptado por Google Play Console.
- [ ] Cuestionario de Seguridad de Datos, Política de Privacidad y eliminación de cuenta aprobados sin rechazos.
- [ ] Prueba interna/cerrada validada en dispositivos físicos Android (modo local, LAN y nube).
- [ ] Compra de prueba en Play Billing activa el plan correspondiente en `institute_subscriptions`.
- [ ] App publicada y disponible en producción en Google Play Store.
