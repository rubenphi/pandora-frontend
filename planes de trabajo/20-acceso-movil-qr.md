# Plan de trabajo — Acceso móvil / QR

- **Origen:** ColegiosOnline `guiaqrdocente.php` (**Acceso Móvil** — *“Consulta la plataforma desde tu celular.”*)
- **Estado:** Anulado (el soporte QR actual en Pandora es suficiente y no se replicará `guiaqrdocente.php`)
- **Prioridad:** Media
- **Destino sugerido en Pandora:** `QrScannerOnboarding.vue`, `QrPreguntas.vue`, `PrintableStudentQr.vue`
- **Alcance:** QR interno de aula/docente. No se usa en boletines ni documentos para acudientes (plan 25).

## 1. Descripción

Acceso rápido desde el celular mediante código QR, pensado para consulta de información desde
dispositivos móviles. En el sistema original aparece como la primera tarjeta del panel.

## 2. Funcionalidades observadas

- Tarjeta **Acceso Móvil** → `modulos/guiaqrdocente.php` — *“Consulta la plataforma desde tu celular.”*
- No se exploró el contenido interno en detalle.
- ~~En el sitio público de proveedor se menciona además certificados con **código de validación QR**.~~ Descartado para Pandora: los documentos para acudientes no usan QR (plan 25).

## 3. Similitudes con Pandora

Pandora ya tiene una implementación más rica:

- `QrScannerOnboarding.vue` y ruta `/onboarding-qr`.
- `QrPreguntas.vue` con `courseAccessGuard("question", "d")` (QR por pregunta/actividad).
- `PrintableStudentQr.vue` para imprimir QR de estudiantes.
- `@capacitor/barcode-scanner`, `@capacitor/device`, `@byteowls/capacitor-filesharer`.
- `OmrRead.vue` para lectura de hojas impresas.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/QrScannerOnboarding.vue` | Instructor de acceso móvil. |
| `src/views/QrPreguntas.vue` | Acceso directo a preguntas por QR. |
| `src/views/PrintableStudentQr.vue` | QR de identificación de estudiantes. |
| `src/views/AsistenciaPage.vue` / `EventosAsistenciaPage.vue` | Registro de asistencia por QR (planes 07/08). |
| `src/router/index.js` | Rutas `/onboarding-qr` y `/qr-preguntas/:d` ya existen. |
| Capacitor Barcode Scanner | Lector nativo. |

## 5. Plan de trabajo

1. Auditar `guiaqrdocente.php` en un chat específico para ver qué información consulta.
2. Decidir si la guía original debe traducirse a una pantalla de ayuda en `HerramientasPage.vue`.
3. Unificar los QR existentes bajo un mismo esquema de URL (`/qr-preguntas/:id`, `/qr-estudiante/:id`).
4. ~~Agregar validación QR para boletines/certificados (plan 03) si se requiere.~~ Descartado: los documentos para familias no usan QR (plan 25).
5. Pruebas en Android (Capacitor) y navegador.

## 6. Criterios de aceptación

- Queda documentado si el módulo original aporta algo que Pandora no tenga.
- Los QR generados abren la vista correcta sin login innecesario (o con el flujo acordado).
- La cámara y el escáner funcionan en dispositivos Android.

## 7. Decisiones pendientes para el chat específico

- ¿Los QR son públicos o requieren sesión?
- ¿Se usa el mismo QR para estudiante y pregunta? (boletines: no, plan 25).
- ~~¿Se necesita generación de QR para acudientes?~~ No: descartado. Ver plan 25.

## 8. Fuera de alcance

- Rediseñar el onboarding de QR existente salvo que la auditoría lo justifique.
- Generación de certificados (fuera del alcance actual).
