# Plan de trabajo — Roles y permisos transversales

- **Origen:** Comportamiento observado en varios módulos de ColegiosOnline (por ejemplo, `pf.php`: *“Coordinación no tiene habilitado guardar preguntas en este momento: solo puedes consultarlas”*; `co.php`: *“Solo puedes editar tus propias observaciones”*; opción **Programación Nocturna** solo para superadmin).
- **Estado:** Implementado (`globalService.js` matriz `PERMISOS_POR_MODULO` + `puede()`, `PanelPage.vue` y todas las guardas de `router/index.js` migradas)
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `src/globalService.js`, `src/router/index.js`, `src/views/ConfiguracionPermisos.vue`, `PanelPage.vue`

## 1. Descripción

Plan transversal para garantizar que cada funcionalidad nueva respete el rol del usuario:
docente, coordinador, directivo, administrador, estudiante y acudiente.

## 2. Funcionalidades observadas

- En `co.php`, el docente puede editar solo sus observaciones; las ajenas son solo lectura.
- En `pf.php`, coordinación entra en modo solo consulta.
- En `informes.php`, existe una opción **Programación Nocturna** visible solo para **superadmin (rol 10)**.
- En el sistema se distingue claramente entre *docente*, *coordinación*, *directivos* y *administrativos* desde el propio login (grupo `DOCENTES / DIRECTIVOS / ADMINISTRATIVOS`).
- En `ip.php`, un docente ve solo sus 9 planillas, 8 grados y 2 sedes.

## 3. Similitudes con Pandora

- `globalService.js` ya define:
  - `adminOprofesor()` → admin, director, teacher, coordinator.
  - `adminOdirectivo()` → admin, director, coordinator.
  - `esAdmin()` → admin, director.
  - `normalizeRol()` para estandarizar el rol.
  - `director` identifica al rector institucional; el director de curso es `UserToCourse.rol = directorCurso` y no otorga permisos globales.
- `router/index.js` ya aplica guardas `beforeEnter` con estas funciones.
- `TabsPage.vue` muestra pestañas distintas según `adminOProfesor`.
- `ConfiguracionPermisos.vue` administra permisos por actividad.
- `courseAccessService.js` controla acceso por curso/recurso.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/globalService.js` | Ampliar con `esCoordinador()`, `esDocente()`, `esEstudiante()`, `esAcudiente()` y matriz de permisos. |
| `src/router/index.js` | Aplicar guardas finas por módulo (no solo `adminOprofesor`). |
| `src/views/ConfiguracionPermisos.vue` | Extender de actividades a módulos. |
| `src/views/PanelPage.vue` | Mostrar solo tarjetas permitidas por rol. |
| `src/views/TabsPage.vue` | Pestañas diferenciadas para coordinador/estudiante/acudiente. |
| `src/views/LoginPage.vue` | Normalizar rol al iniciar sesión. |

## 5. Plan de trabajo

1. **Matriz de permisos**
   1. Documentar, para cada plan (01–20), quién puede **ver / crear / editar / borrar / exportar / enviar**.
   2. Ejemplo: Observador → docente edita lo suyo; coordinador todo; estudiante descargos; acudiente solo lectura.
   3. Ejemplo: Informes → coordinador genera/envía; docente visualiza; acudiente descarga su enlace.
2. **Funciones auxiliares**
   1. Agregar `esCoordinador()`, `esDocente()`, `esAcudiente()` en `globalService.js`.
   2. Crear `puede(modulo, accion)` como única fuente de verdad.
3. **Guardas**
   1. Sustituir guardas duplicados en `router/index.js` por `puede(...)`.
   2. Agregar rutas de solo lectura cuando corresponda.
4. **UI**
   1. Ocultar/deshabilitar botones según permiso (no solo esconder la ruta).
   2. `PanelPage.vue` filtra tarjetas por rol.
5. **Auditoría**
   1. Registrar acción, usuario, rol, fecha y entidad afectada para operaciones sensibles.
   2. Vista de auditoría para dirección/coordinación.
6. **Pruebas**
   1. Cada rol ve exactamente lo permitido en los 20 módulos.
   2. No se puede evadir un permiso cambiando la URL manualmente.
   3. Los botones deshabilitados no ejecutan acción.

## 6. Criterios de aceptación

- Existe una matriz documentada de permisos por módulo y acción.
- La lógica de permisos es centralizada y reutilizada por todos los planes.
- Las pruebas por rol pasan para los módulos ya implementados.

## 7. Decisiones confirmadas

- **Coordinador vs. Docente:** el rol `coordinator` **no** dicta clases ni opera notas/lecciones de cursos si no los tiene asignados explícitamente; sus permisos son de gestión/consulta directiva.
- **Acudientes (`guardian`):** tienen cuenta e inicio de sesión propio. Pueden ver las notas actuales de los estudiantes vinculados a su cargo (en una vista similar a perfil/grupo), consultar el observador en modo solo lectura y descargar sus informes.
- **Bitácora de auditoría:** se separa en un plan propio ([Plan 29](29-bitacora-de-auditoria.md)).
- **Cargos estudiantiles:** preparados para integrarse con `governanceRoles[]` del [Plan 28](28-gobierno-escolar-y-elecciones.md).

## 8. Fuera de alcance

- Cambiar el sistema de autenticación actual.
- Diseñar un nuevo modelo de usuarios desde cero.
