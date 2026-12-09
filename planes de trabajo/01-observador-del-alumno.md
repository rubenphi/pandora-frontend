# Plan de trabajo — Observador del alumno

- **Origen:** ColegiosOnline `co.php` → `https://colegiosonline.com/secure/php/modulos/co.php`
- **Estado:** Implementado (`pandora-nest/src/modules/observations` y `src/views/ObservadorPage.vue`)
- **Prioridad:** Alta
- **Destino sugerido en Pandora:** `src/views/ObservadorPage.vue`, ruta `/admin/observador`

## 1. Descripción

Registro de observaciones de comportamiento/convivencia de estudiantes, con seguimiento
pedagógico y participación del estudiante mediante descargos y compromisos. El sistema
actual permite imprimir el observador de un estudiante o de todo un grupo.

No se guardó ni modificó ninguna observación durante la exploración: solo se abrieron
vistas y se consultó una observación existente en modo lectura.

## 2. Funcionalidades observadas

- Selector de **grado** (widget personalizado con botones `<` y `>`) y lista numerada de estudiantes del grupo.
- Tabla de observaciones por estudiante: columnas **Menú (Ver)**, **Fecha** (ordenable), **Observación**, **Docente**; con paginación (*Registros: 1–2 de 2*, *Página 1 de 1*).
- Campos del formulario de observación:
  - **Fecha \*** (selector de día/mes/año)
  - **Observación \*** (texto)
  - **Acciones Pedagógicas**
  - **Seguimiento**
  - **Resultado Obtenido**
  - **Descargos del Estudiante** (solo lectura para docente; los llena el estudiante)
  - **Compromisos del Estudiante** (solo lectura para docente; los llena el estudiante)
- Detalle adicional: *“Fecha de Descargos del Estudiante: aún no ha respondido”*.
- Regla de propiedad: *“Registrada por … Solo puedes editar tus propias observaciones”*; las ajenas se abren en **solo lectura**.
- Modal **Observaciones Recientes**:
  - Resumen: *“41 observaciones registradas por ti: 0 respondidas y 41 pendientes”*.
  - Tabla paginada con búsqueda por columna: **Fecha, Grado, Num, Nombre, Observación, Descargo**.
  - Estados **Pendiente** / **Respondida**.
  - *“Haz clic en una fila para abrir esa observación.”*
- Botones **NUEVO**, **GUARDAR**, **IMPRIMIR ESTUDIANTE**, **IMPRIMIR GRUPO** (en el sistema original).

### Diferencia entre Descargos y Resultado obtenido

No son el mismo campo y conviene no mezclarlos:

| Campo | Quién lo llena | Momento | Qué describe |
|---|---|---|---|
| **Descargos del Estudiante** | Estudiante | Después de la observación | La versión o respuesta del estudiante ante la observación. |
| **Compromisos del Estudiante** | Estudiante | Junto con el descargo | Lo que se compromete a hacer. |
| **Seguimiento** | Docente / coordinador | Después del descargo | Las acciones de acompañamiento realizadas. |
| **Resultado Obtenido** | Docente / coordinador | Al cierre del seguimiento | El desenlace narrativo de esas acciones (ej. *“Cumplió el compromiso”*, *“Sin mejoría, se remite a coordinación”*). |

**Recomendación para Pandora:** conservar `resultadoObtenido` como texto libre y auditable, y **añadir por separado** el campo estructurado `estadoCaso` (`Abierto` → `Seguimiento` → `Cerrado`). El resultado no sustituye al estado: uno cuenta *qué pasó* y el otro dice *en qué etapa está* el caso.

### Alcance del acceso del estudiante (verificado vs. inferido)

- **Confirmado en la vista docente (`co.php`):** los campos *Descargos del Estudiante* y *Compromisos del Estudiante* aparecen como **solo lectura para el docente**, junto a *“Fecha de Descargos del Estudiante: aún no ha respondido”*. El modal *Observaciones Recientes* contabiliza **respondidas / pendientes** y tiene una columna **Descargo**. Eso solo tiene sentido si alguien distinto del docente escribe la respuesta.
- **Descripción pública del proveedor:** *“El docente o coordinador de convivencia pueden abrir casos y seguir los procesos de las observaciones, el estudiante puede dar sus descargos y puedes consultar el historial de cualquier año.”*
- **No verificado:** no inicié sesión como estudiante, así que no vi su pantalla exacta. No sé si responde dentro del mismo módulo, en un portal propio del alumno o si el acudiente también puede ver/responder.

**Interpretación para Pandora:** el estudiante **sí debería poder responder sus propias observaciones**, pero en una **vista limitada y separada** del módulo docente/coordinador. No debe ver observaciones de otros alumnos ni editar los campos del docente (fecha, observación, acciones pedagógicas, seguimiento, resultado). En casos sensibles, se puede exigir que coordinación **marque la observación como visible** para el estudiante antes de permitir el descargo.

## 3. Similitudes con Pandora

- Ya existe `src/views/AsistenciaPage.vue` con patrón de filtros (año, fecha, curso) y pestañas *Tomar Asistencia / Historial*: sirve como base visual y de estructura.
- Ya existe `src/views/NotasPage.vue` con selector de periodo y botones de descarga/reportes: patrón reusable para **Imprimir observador**.
- Ya hay catálogos de estudiantes y cursos en `GruposPage.vue`, `CursosPage.vue` y `gestionUsuarios.vue`.
- Ya existe control de acceso por rol en `globalService.js` (`adminOprofesor`, `adminOdirectivo`) y guardas en `router/index.js`.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/AsistenciaPage.vue` | Reutilizar patrón de filtros y tabla de estudiantes por curso/año. |
| `src/views/NotasPage.vue` | Reutilizar botones de exportación y selector de periodo. |
| `src/views/GruposPage.vue` | Tomar el listado de estudiantes del grupo activo. |
| `src/views/ConfiguracionPermisos.vue` | Modelo para permisos por rol sobre cada observación. |
| `src/globalService.js` | Roles: docente edita las suyas; coordinador puede ver/editar todas; estudiante solo descargos. |
| `src/router/index.js` | Nueva ruta con guard `adminOprofesor()`; vista de descargos para `student`. |
| `PanelPage.vue` / `TabsPage.vue` | Agregar acceso al módulo desde el panel de coordinación. |
| `jspdf` / `html2pdf.js` | PDF del observador por estudiante y por grupo. |
| `xlsx-js-style` | Exportación del consolidado de observaciones. |

## 5. Plan de trabajo

1. **Modelo de datos**
   1. Definir entidad `observacion`: id, estudianteId, cursoId, areaId, fecha, texto, accionesPedagogicas, seguimiento, resultadoObtenido, autorId, estado, fechaCreacion, fechaActualizacion.
   2. Definir entidad `descargo`: observacionId, texto, compromisos, fechaRespuesta, respondedBy.
   3. Definir catálogo `tipoFalta` / `gravedad` / `estadoCaso` (mejora sobre el original).
2. **Backend / API**
   1. CRUD con regla de propiedad y bitácora de cambios.
   2. Endpoint de listado con filtros: fecha, grado, estudiante, texto, estado, autor.
   3. Endpoint para que el estudiante registre descargos y compromisos.
   4. Endpoints de impresión: PDF por estudiante y PDF por grupo.
3. **Vista docente/coordinador**
   1. Filtros de grado y estudiante + lista numerada.
   2. Tabla de observaciones con orden por fecha y paginación.
   3. Formulario con los 7 campos observados.
   4. Modal *Observaciones recientes* con resumen y filtros por columna.
4. **Vista estudiante**
   1. Solo sus observaciones; formulario de descargos/compromisos con fecha.
   2. Bloqueo de edición después de cerrar el caso (regla a definir).
5. **Flujo mejorado**
   1. Estados `Abierto → Seguimiento → Cerrado`.
   2. Alertas de descargos pendientes y vencimientos.
   3. Adjunta de evidencia (opcional) y notificación al acudiente.
6. **Exportación**
   1. PDF por estudiante con membrete institucional.
   2. PDF consolidado del grupo.
   3. Excel del modal de observaciones recientes.
7. **Pruebas**
   1. Docente no puede editar observación ajena.
   2. Coordinador ve todas; estudiante ve solo las suyas.
   3. Filtros, paginación y exportaciones respetan los permisos.

## 6. Criterios de aceptación

- Se pueden crear, editar y consultar observaciones sin perder el historial.
- El modo solo lectura se aplica correctamente según rol y autoría.
- El modal de recientes muestra contadores de respondidas/pendientes y permite abrir el detalle.
- Los PDFs por estudiante y por grupo se generan con los mismos campos que la pantalla.

## 7. Decisiones pendientes para el chat específico

- ¿Quién puede cerrar un caso: docente, coordinador o ambos?
- ¿Los descargos se permiten después de cerrar la observación?
- ¿El estudiante ve la observación completa o solo el texto y sus campos de respuesta?
- ¿Coordinación debe marcar la observación como visible antes de que el estudiante pueda responder (especialmente en casos serios)?
- ¿Se notifica al acudiente por correo o solo dentro de la app?
- ¿Se conserva el campo “Resultado obtenido” o se sustituye por un estado? **Recomendación del plan:** conservarlo y agregar `estadoCaso` aparte (ver sección anterior).

## 8. Fuera de alcance

- Configuración global de convivencia (manual de código de convivencia).
- Integración con sistemas externos de disciplina.
