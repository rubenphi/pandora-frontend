# Plan 36: Corrección del flujo de Creación y Edición de Material de Apoyo (`CrearMaterial.vue`)

## 1. Incidencia Detectada

Al intentar crear un material de apoyo desde una lección en `LeccionesAreaPage.vue` (**Material de apoyo → Agregar Material → Crear Material Nuevo**), la aplicación navega a `/crear/material/:lessonId`, pero la vista cargada (`src/views/CrearMaterial.vue`) **no corresponde a un material de consulta**, sino a un duplicado del formulario de **Actividades**.

### Causa raíz observada en el código
1. **Navegación de entrada (`src/views/LeccionesAreaPage.vue`, línea 1274):**
   - `presentMaterialCreationOptions(lessonId)` → opción `"Crear Material Nuevo"` ejecuta `router.push(\`/crear/material/${lessonId}\`)`.
   - También `goToEditMaterial(leccion.id, material.id)` apunta a la edición del material.
2. **Enrutamiento (`src/router/index.js`, líneas 528–560):**
   - Las rutas `crear/material/:lessonId` y `crear/material/:lessonId/:id` cargan `@/views/CrearMaterial.vue`.
3. **Implementación errónea (`src/views/CrearMaterial.vue`):**
   - El título de la página muestra `"Crear Actividad"` / `"Editar Actividad"` (línea 212).
   - El formulario solicita **Dimensiones Formativas** (`classifications`: `knowledge`, `execution`, `behavior`) y tiene el botón **Guardar Actividad** (línea 142).
   - Al guardar (`saveActivity`, líneas 249–279), envía `POST /activities` / `PATCH /activities/:id` en lugar de `/materials`.
   - Al finalizar, redirige a `/actividades/${activityId.value}` (línea 272) en lugar de regresar a la lección o abrir `/material/:id` (`MaterialView.vue`).
   - En `goBack()` (línea 284), guarda `lastActiveSection = "actividades"` en `sessionStorage` en lugar de `"materiales"`.

---

## 2. Contrato Real del Backend (`pandora-nest`)

Según `pandora-nest/src/modules/materials/material.entity.ts` y `dto/create-material.dto.ts`:

- **Endpoints:**
  - `POST /materials` (crear)
  - `GET /materials/:id` (consultar para edición)
  - `PATCH /materials/:id` (actualizar)
  - `DELETE /materials/:id` (eliminar)
- **`MaterialType` soportados:**
  - `VIDEO`
  - `PDF`
  - `IMAGE`
  - `AUDIO`
  - `DOC`
  - `TEXT_RICH`
  - `TEXT_SHORT`
- **DTO (`CreateMaterialDto`):**
  - `title: string` (requerido)
  - `type: MaterialType` (requerido)
  - `url?: string` (opcional — ruta/archivo subido o enlace multimedia, según `type`)
  - `content?: string` (opcional — contenido HTML enriquecido o texto, para `TEXT_RICH` / `TEXT_SHORT` o notas complementarias)
  - `lessonId: number` (requerido)
  - `instituteId: number` (requerido)
  - `exist: boolean` (requerido, por defecto `true`)

---

## 3. Pasos para Validar la Incidencia

1. Iniciar sesión en la app como docente (ej. `DOC201` / `123456`).
2. Ir a **Panel → Lecciones → seleccionar curso → seleccionar asignatura → Lecciones**.
3. En la lección, abrir **Material de apoyo → Agregar Material → Crear Material Nuevo**.
4. **Comportamiento actual (erróneo):** Se abre una pantalla titulada `"Crear Actividad"` con el campo `"Dimensiones Formativas"`, botón `"Guardar Actividad"` y al guardar crea un registro en `/activities` y redirige a `/actividades/:id`.
5. **Comportamiento esperado:** Debe abrirse el formulario de **Crear Material de Apoyo**, permitir elegir el tipo de material (`MaterialType`: texto enriquecido, texto corto, PDF, documento, imagen, video o audio), subir el archivo/URL o redactar el contenido de consulta, guardar en `POST /materials` y aparecer bajo la sección **Material de apoyo** de la lección (visualizable desde `MaterialView.vue` / `MaterialModal.vue`).

---

## 4. Pasos para Corregir

1. **Reemplazar el formulario de `src/views/CrearMaterial.vue`:**
   - Cambiar títulos y textos a `"Nuevo Material de Apoyo"` / `"Editar Material de Apoyo"` y botón `"Guardar Material"`.
   - Eliminar el campo `classifications` (`Dimensiones Formativas`) y toda referencia a `activityForm`, `/activities` y `/actividades/:id`.
   - Agregar selector de **Tipo de Material** (`MaterialType`: `TEXT_RICH`, `TEXT_SHORT`, `PDF`, `DOC`, `IMAGE`, `VIDEO`, `AUDIO`).
   - Mostrar campos condicionales según el `type` seleccionado:
     - `TEXT_RICH`: editor `TiptapEditor` vinculado a `content`.
     - `TEXT_SHORT`: `textarea` o campo de texto simple vinculado a `content`.
     - `PDF`, `DOC`, `IMAGE`, `VIDEO`, `AUDIO`: carga de archivo (usando el endpoint de subida de `/files`, guardando la ruta resultante en `url`) o ingreso de URL externa, más campo opcional de descripción/contenido (`content`).
   - Enviar el payload `CreateMaterialDto` a `POST /materials` (o `PATCH /materials/:id` si `id` está presente).
   - Al eliminar (`DELETE /materials/:id`), usar la ruta de materiales y regresar a `backUrl`.
2. **Corregir navegación de retorno:**
   - En `goBack()` y después de guardar, establecer:
     - `sessionStorage.setItem("lastActiveLessonId", String(lessonId))`
     - `sessionStorage.setItem("lastActiveSection", "materiales")`
   - Redirigir a `backUrl` (la vista de lecciones `/lecciones/:curso/:area/:periodo/:year`) o a la vista del material (`/material/:id` / `MaterialView.vue`), verificando que el material quede listado dentro de **Material de apoyo**.
3. **Verificar rutas en `src/router/index.js`:**
   - Confirmar que tanto creación (`/crear/material/:lessonId`) como edición (`/crear/material/:lessonId/:id` y variantes con curso/área) pasen correctamente `lessonId` e `id` a `CrearMaterial.vue`.
4. **Verificar permisos y visualización de estudiantes:**
   - Confirmar que un estudiante del curso pueda abrir el material creado desde `LeccionesAreaPage.vue` (en `MaterialView.vue` o `MaterialModal.vue`) antes de pasar al cuestionario.

---

## 5. Criterios de Aceptación

- [ ] Al tocar **Material de apoyo → Agregar Material → Crear Material Nuevo** se muestra el formulario real de material de consulta (sin dimensiones formativas ni textos de actividad).
- [ ] El docente puede crear material de texto (`TEXT_RICH` / `TEXT_SHORT`) y material multimedia/documento (`PDF`, `IMAGE`, `VIDEO`, `AUDIO`, `DOC`) contra `/materials`.
- [ ] El material creado aparece inmediatamente en la sección **Material de apoyo** de la lección correspondiente y se puede abrir con `MaterialView.vue` / `MaterialModal.vue`.
- [ ] Al terminar la corrección, actualizar y regrabar el tutorial modular `pandora-tutorials/tutorials/crear-material-docente-movil.json`.
