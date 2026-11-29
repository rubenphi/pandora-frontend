# Plan de trabajo — Datos personales y observador docente

- **Origen:** ColegiosOnline `dpd.php` (**Edición de Datos**) y `fod.php` (**Mi Observador Docente**), bajo *Datos Personales*
- **Estado:** Opcional / por integrar
- **Prioridad:** Baja
- **Destino sugerido en Pandora:** extensión de `UpdateUser.vue` + nueva vista `MiObservadorPage.vue`

## 1. Descripción

Dos funciones de uso personal del docente: editar sus datos y consultar su propio observador
(hoja de vida/errores y bits de seguimiento del propio docente).

## 2. Funcionalidades observadas

- Menú lateral **Datos Personales** con opciones:
  - **Edicion de Datos** → `modulos/dpd.php`
  - **Mi Observador Docente** → `modulos/fod.php`
- No se abrieron estas pantallas durante la exploración (se respetó la consigna de no modificar datos personales).
- El módulo *Observador del Alumno* (`co.php`) sí fue explorado y se documenta en el plan 01.

## 3. Similitudes con Pandora

- `UpdateUser.vue` ya permite editar datos de usuarios.
- `PerfilGrupoPage.vue` y `InicioPage.vue` muestran información del usuario/grupo.
- `globalService.js` expone `usuarioGet()` con rol y datos de sesión.
- `ObservadorPage.vue` (plan 01) puede reutilizarse con el docente como “observado”.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/UpdateUser.vue` | Edición controlada de datos personales del docente. |
| `src/views/PerfilGrupoPage.vue` | Patrón de perfil. |
| `src/globalService.js` | `usuarioGet()` para datos del docente autenticado. |
| `src/views/ObservadorPage.vue` (nuevo) | Reutilizar componente de observaciones cambiando el sujeto. |
| `src/router/index.js` | Rutas `/perfil/datos` y `/perfil/observador` sin guard de coordinador. |

## 5. Plan de trabajo

1. Consultar `dpd.php` y `fod.php` en un chat específico para confirmar campos.
2. **Datos personales**
   1. Definir qué campos puede editar el docente sin aprobación (teléfono, correo, foto).
   2. Bloquear campos institucionales (documento, rol, sede).
   3. Auditar cambios.
3. **Mi observador**
   1. Reutilizar el modelo de observaciones con `docenteId` como sujeto.
   2. Solo lectura para el docente; alta por coordinación/dirección.
   3. Notificación al docente cuando se registre una observación.
4. **Pruebas**
   1. El docente no puede cambiar su rol.
   2. El observador propio no expone observaciones de estudiantes.

## 6. Criterios de aceptación

- El docente puede actualizar sus datos permitidos y ver el historial de cambios.
- Su observador es privado y se muestra solo a él y a dirección/coordinación.

## 7. Decisiones pendientes para el chat específico

- ¿Se requiere aprobación de dirección para cambiar correo?
- ¿Quién registra observaciones a docentes?
- ¿Se muestra este observador en el panel de coordinación?

## 8. Fuera de alcance

- Observador de estudiantes (plan 01).
- Gestión de usuarios administrativa (`gestionUsuarios.vue`).
