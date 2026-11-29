# Plan de trabajo — Correo y mensajes

- **Origen:** ColegiosOnline `cm.php` (**Correo**) y enlace **Mensajes** del menú lateral
- **Estado:** Por definir
- **Prioridad:** Media
- **Destino sugerido en Pandora:** `src/views/MensajesPage.vue`, ruta `/admin/mensajes`

## 1. Descripción

Comunicación entre directivos, docentes y alumnos. El proveedor describe correo institucional con
envío a grupos, archivos adjuntos de hasta 20 MB, videos y formularios.

## 2. Funcionalidades observadas / referidas

- Descripción del panel: **Correo** — *“Envía y recibe correo a directivos, docentes y alumnos.”*
- Landing del proveedor: *“Envía de uno o grupos completos, puedes incluir múltiples archivos de hasta 20 Megas cada uno, videos, formularios, lo que quieras.”*
- Menú lateral: enlace **Mensajes**.
- Los informes académicos usan este canal para enviar enlaces de descarga a acudientes (plan 02).

## 3. Similitudes con Pandora

- Pandora ya tiene `ConfiguracionPermisos.vue` y notificaciones implícitas enActivities/lecciones.
- `NotasPage.vue` e `InformesPeriodoPage.vue` (plan 02) necesitan un servicio de envío reutilizable.
- Capacitor provee capacidades de archivos y compartir (`@byteowls/capacitor-filesharer`).

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/InformesPeriodoPage.vue` (nuevo) | Envío de enlaces de boletines. |
| `src/views/ObservadorPage.vue` (nuevo) | Notificación de descargos/compromisos. |
| `src/views/AsistenciaPage.vue` | Aviso de inasistencias a acudientes. |
| `src/globalService.js` | Destinatarios por rol (docente, coordinador, estudiante, acudiente). |
| `src/router/index.js` | Ruta `/admin/mensajes` con guard `adminOprofesor()`. |

## 5. Plan de trabajo

1. **Definir canal**
   1. ¿Correo externo (SMTP/API), mensajería interna en la app o ambos?
   2. Proveedor y límites de adjuntos.
2. **Modelo de datos**
   1. `mensaje`: remitente, destinatarios (roles/grupos/estudiantes), asunto, cuerpo, adjuntos, fecha, estado.
   2. `destinatarioMensaje`: estado de entrega/lectura.
3. **Backend / API**
   1. Envío individual y masivo con cola.
   2. Plantillas de mensaje (boletín, inasistencia, observación).
   3. Registro de entregas y rebotes.
4. **Vista**
   1. Bandeja de entrada/enviados.
   2. Composer con selección de destinatarios por rol/curso/grupo.
   3. Adjuntos con límite configurado.
5. **Integración**
   1. Servicio `enviarMensaje()` usado por los planes 01, 02, 07 y 08.
6. **Pruebas**
   1. El envío masivo no duplica destinatarios.
   2. Los adjuntos respetan el límite.
   3. Los estados de entrega se reflejan en el informe de envíos.

## 6. Criterios de aceptación

- Existe un servicio único de mensajería reutilizable por los demás módulos.
- Cada envío queda registrado con destinatario y resultado.
- El límite de adjuntos se valida antes de enviar.

## 7. Decisiones pendientes para el chat específico

- ¿Correo real o solo bandeja interna?
- ¿Los acudientes tienen acceso a la app o reciben solo correo?
- ¿Límite de 20 MB por archivo se mantiene?

## 8. Fuera de alcance

- Configuración de servidores de correo (infraestructura).
- Envío de correos de los informes (ese plan consume este servicio).
