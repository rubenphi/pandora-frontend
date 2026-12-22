# Planes de trabajo — módulos para Pandora

Este carpeta contiene **un plan por módulo/funcionalidad** detectada en la plataforma actual
(`https://franciscojc.colegiosonline.com/`), lista para abrir **un chat independiente por archivo**
y así no saturar una sola conversación con todos los módulos.

## Contexto de la exploración

- Acceso realizado con el grupo **DOCENTES / DIRECTIVOS / ADMINISTRATIVOS**, usuario **VILLAMIL ZAMORA RUBEN DARIO**, rol *Docente*, año 2026.
- Solo se navegó, se aplicaron filtros de consulta y se abrieron vistas de detalle.
- **No se guardó, borró, generó ni envió ningún registro.** Las pestañas abiertas fueron cerradas.
- Algunas pantallas exclusivas de coordinación podrían no haber estado visibles con ese rol.
- URLs base de origen: `https://colegiosonline.com/secure/php/modulos/<archivo>.php`.

## Cómo usar estos planes

1. Elegir un archivo de la lista.
2. Abrir un chat nuevo y pegar solo ese archivo como contexto; incluye también la sección **Requisitos de diseño obligatorios para todos los planes** de este índice.
3. Ejecutar el plan por pasos; las decisiones pendientes se resuelven en ese mismo chat.
4. Al terminar, marcar el estado del plan de `Por implementar` a `Implementado`.

## Requisitos de diseño obligatorios para todos los planes

Estas reglas aplican a todos los planes listados y deben pegarse también en el chat de cada funcionalidad:

- **Estilos `qz-` existentes:** usar el sistema visual actual de Pandora (prefijo `qz-`); no crear clases con otro prefijo ni redefinir la paleta. Ejemplos reales: `qz-container`, `qz-hero-header`, `qz-hero-title`, `qz-header-action-pill`, `qz-panel-*`, `qz-btn--ghost`, `qz-select-field`, `qz-filter-pill`. Fuentes: `src/theme/variables.css` y `src/theme/queezy-ui.css`.
- **Versión light y dark:** cada vista debe verse correctamente en ambos temas. Usar las variables `--qz-color-*` / `--ion-color-*` y los patrones ya definidos para `body.dark`, `html.dark`, `.dark`, `:root[data-theme="dark"]` y `@media (prefers-color-scheme: dark)`. No fijar colores literales en los componentes nuevos; si hace falta una regla oscura, agregarla en `queezy-ui.css` siguiendo el patrón existente.
- **Pantallas pequeñas / móvil:** diseño mobile-first. Probar en un viewport de unos **360 px** de ancho. Tablas con desplazamiento horizontal, filtros apilados o plegables, botones táctiles de al menos 44–48 px, texto legible sin zoom y sin desbordamiento horizontal de la página. Reutilizar los media queries ya presentes en los `*.vue` y en `queezy-ui.css`.
- **Criterio de aceptación transversal:** ningún plan se considera terminado si no pasa revisión visual en **light**, **dark** y **móvil pequeño**, además de sus criterios funcionales propios.
- **Offline-first:** Pandora debe funcionar con o sin internet. No usar CDN, fuentes remotas, APIs externas ni QR como puente de consulta para acudientes. Los recursos de los documentos se guardan y se incrustan localmente (plan 25).

## Lista de planes

| # | Plan | Origen | Prioridad |
|---|---|---|---|
| 01 | [Observador del alumno](01-observador-del-alumno.md) | `co.php` | Alta |
| 02 | [Informes por periodo](02-informes-por-periodo.md) | `informes.php` | Alta |
| 03 | [Reporte anual con promedios](03-reporte-anual-y-promedios.md) | `informes.php` → `descargarreporte.php` | Alta |
| 04 | [Sábana de notas / estadística tabla](04-estadistica-tabla-sabana-de-notas.md) | `et.php` | Alta |
| 05 | [Estadísticas gráficas](05-estadisticas-graficas.md) | `eg.php` y subvistas | Media-Alta |
| 06 | [Lista de puestos (ranking)](06-lista-de-puestos.md) | No existe; mejora propuesta | Alta |
| 07 | [Inasistencia diaria](07-inasistencia-diaria.md) | `fallas.php` | Alta |
| 08 | [Asistencia a eventos](08-asistencia-a-eventos.md) | `eventos.php` | Media |
| 09 | [Planillas por docente](09-planillas-por-docente.md) | `ip.php` | Alta |
| 10 | [Juicios generales](10-juicios-generales.md) | `ijg.php` | Media |
| 11 | [Evaluaciones](11-evaluaciones.md) | `evdocente.php` | ~~Media~~ Anulado |
| 12 | [Pruebas tipo Saber](12-pruebas-saber.md) | `pf.php` | Media |
| 13 | [Guías, tareas y trabajos](13-guias-tareas-y-trabajos.md) | `gtt.php` | ~~Media~~ Anulado |
| 14 | [Agregar códigos por área](14-agregar-codigos-por-area.md) | `ilb.php` | Media |
| 15 | [Listado de alumnos](15-listado-de-alumnos.md) | `ela.php` | Media-Alta |
| 16 | [Encuestas](16-encuestas.md) | `fe.php` | Media *(Implementado; elecciones pasan al plan 28)* |
| 17 | [Correo y mensajes](17-correo-y-mensajes.md) | `cm.php` | Media |
| 18 | [Directorio fotográfico](18-directorio-fotografico.md) | `lfd.php` | Baja |
| 19 | [Datos personales y observador docente](19-datos-personales-y-observador-docente.md) | `dpd.php`, `fod.php` | Baja |
| 20 | [Acceso móvil / QR](20-acceso-movil-qr.md) | `guiaqrdocente.php` | ~~Media~~ Anulado |
| 21 | [Roles y permisos transversales](21-roles-y-permisos.md) | Comportamiento observado en varios módulos | Alta |
| 22 | [Alcances para códigos de autorización](22-alcances-codigos-autorizacion.md) | Modelo `Invitation` y sus 8 consumos en Pandora | Alta |
| 23 | [Intensidad Horaria Semanal (IHS) por asignatura y curso](23-intensidad-horaria-semanal-ihs.md) | Requerimiento interno; columna IHS en informes valorativos | Media-Alta |
| 24 | [Múltiples sesiones de asistencia por lección](24-asistencia-multiple-por-leccion.md) | Requerimiento interno; `/admin/asistencia` y Plan 02 | Alta |
| 25 | [Personalización educativa](25-personalizacion-educativa.md) | Requerimiento interno; identidad institucional offline y sin QR para familias | Alta |
| 26 | [Rediseño moderno del informe de notas](26-rediseno-moderno-informe-notas.md) | Requerimiento interno; estilo contemporáneo tipo factura corporativa para informes valorativos | Alta |
| 27 | [Informe de convivencia](27-informe-de-convivencia.md) | Requerimiento interno; derivado del plan 03 | Media-Alta |
| 28 | [Gobierno escolar, roles estudiantiles y elecciones](28-gobierno-escolar-y-elecciones.md) | Requerimiento interno; separado de encuestas (Plan 16) e integrado con Plan 21 | Alta |
| 29 | [Bitácora de auditoría](29-bitacora-de-auditoria.md) | Requerimiento interno; separado del Plan 21 | Media-Alta |
| 30 | [Registro y vinculación de usuarios acudiente](30-registro-y-vinculacion-acudientes.md) | Requerimiento interno; derivado del rol Acudiente (Plan 21) | Media-Alta |
| 31 | [Modos de operación (Local, LAN y Nube) y sincronización](31-modos-operacion-y-sincronizacion.md) | Requerimiento interno; arquitectura offline-first, mDNS y sync JSON/PDF | Alta |
| 32 | [Liberar espacio de archivos por año (Local y Nube)](32-liberar-espacio-archivos-por-anio.md) | Requerimiento interno; mantenimiento de almacenamiento local y nube | Media-Alta |
| 33 | [Estandarización total de almacenamiento por institución, año y módulo](33-estandarizacion-almacenamiento-institucion-anio.md) | Requerimiento interno; aislamiento total `inst_<id>/<año>/<módulo>/` y trazabilidad | Alta |
| 34 | [SuperAdmin transversal y Plataforma Multi-Institución](34-superadmin-y-plataforma-multiinstitucion.md) | Requerimiento interno; desbloqueo de `SuperAdmin` en servicios y ampliación de `/admin/plataforma` | Alta |
| 35 | [Planes de suscripción, cuotas de almacenamiento y límites](35-planes-suscripcion-cuotas-y-limites.md) | Requerimiento interno; monetización (Local/LAN/Nube), rentabilidad >= 30% y límites por módulo | Alta |
| 37 | [Optimización de rendimiento del backend en la nube](37-optimizacion-rendimiento-backend-nube.md) | Requerimiento interno; reducción de latencia en Cloud Run + PostgreSQL (caché JWT/cursos, N+1, índices, compresión) | Alta |

## Convenciones usadas en cada plan

- **Estado**: `Por implementar` / `En curso` / `Implementado`.
- **Prioridad**: Alta / Media-Alta / Media / Baja.
- **Origen**: módulo de ColegiosOnline del que se tomó la referencia.
- **Conexión con Pandora**: archivos y rutas reales del repositorio.
- **Diseño**: todos los planes cumplen los requisitos `qz-` / light-dark / móvil pequeño descritos arriba.

## Recursos ya disponibles en `pandora-frontend`

- Stack: Vue 3 + Ionic Vue + Vue Router + Capacitor.
- Generación de documentos: `jspdf`, `html2pdf.js`, `html-to-docx`, `dom-to-image`, `html2canvas`.
- Generación PDF en backend: `pandora-nest/src/modules/period-reports/period-reports.service.ts` (`jsPDF`); personalización en el plan 25.
- Excel: `xlsx` y `xlsx-js-style`.
- Roles en `src/globalService.js`: `adminOprofesor()` (admin/director/teacher/coordinator) y `adminOdirectivo()` (admin/director/coordinator).
- Navegación principal: `src/views/TabsPage.vue`; panel de acciones: `src/views/PanelPage.vue`; rutas y guardas: `src/router/index.js`.
