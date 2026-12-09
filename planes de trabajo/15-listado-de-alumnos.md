# Plan de trabajo — Listado de alumnos

- **Origen:** ColegiosOnline `ela.php`
- **Estado:** Implementado (`src/views/gestionUsuarios.vue` con filtros de estado y exportación Excel + `src/views/PrintableStudentList.vue`)
- **Prioridad:** Media-Alta
- **Destino sugerido en Pandora:** ampliación de `gestionUsuarios.vue` / `PrintableStudentList.vue`

## 1. Descripción

Listado por grado con datos de matrícula de cada estudiante, búsqueda institucional, sublistados
(retirados, sexo-edad, promoción anticipada) y exportación a Excel.

## 2. Funcionalidades observadas

- Botones superiores: **Exportar**, **Total Alumnos**, **Listados**, **Retirados**, **Sexo - Edad**, **Promoción Anticipada**.
- Selector de grado (widget con `<` / `>`) y datos del director del curso.
- Columnas: **Menu**, **Num**, **Apellidos**, **Nombre**, **Ret**, **Des**, **Foto**, **Genero**, **RH**, **Mat.**, **D. Identidad**, **Fecha Nac.**, **PROM**, **NE**, **Observaciones**.
- `PROM` muestra controles de periodo (`1P`, `2P`, `3P`) más *No*; no es un promedio calculado.
- Bloques **BUSCAR ALUMNOS** (*“Buscar en toda la Institución por nombre del alumno”*) y **EXPORTAR LISTADO** (*“Exportar a Excel los listados de la sede seleccionada”*).
- Acciones de fila: **GUARDAR**, **AGREGAR**; campos editables como documento nuevo.
- Registros por página (ej. *1–19 de 19*).

## 3. Similitudes con Pandora

- `gestionUsuarios.vue` ya administra usuarios/estudiantes.
- `UpdateUser.vue` ya edita datos de un usuario.
- `UserImportView.vue` ya importa usuarios masivamente.
- `PrintableStudentList.vue` ya imprime listados.
- `GruposPage.vue` muestra estudiantes numerados por curso.
- `xlsx-js-style` ya está disponible para exportación.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/gestionUsuarios.vue` | Listado base y edición. |
| `src/views/UpdateUser.vue` | Corrección de nombres/datos por fila. |
| `src/views/UserImportView.vue` | Alta masiva y actualización de matrícula. |
| `src/views/PrintableStudentList.vue` | Impresión del listado. |
| `src/views/GruposPage.vue` | Número de lista por curso. |
| `src/router/index.js` | Ruta `/admin/listado-alumnos` con guard `adminOprofesor()`. |
| `xlsx-js-style` | Exportación por sede. |

## 5. Plan de trabajo

1. **Completar campos de matrícula**
   1. Verificar existencia de RH, tipo de documento, fecha de nacimiento, estado retirado/desertor, foto.
   2. Agregar los que falten al modelo de usuario/estudiante.
2. **Backend / API**
   1. Listado paginado por curso/sede/año con búsqueda global por nombre.
   2. Actualización inline con validación y auditoría.
   3. Sublistados: retirados, sexo-edad, promoción anticipada.
   4. Exportación XLSX por sede.
3. **Vista**
   1. Selector de grado + resumen del director.
   2. Tabla con columnas del original y filtros por encabezado.
   3. Botones superiores y bloques de búsqueda/exportación.
   4. Edición por fila con **GUARDAR**.
4. **Integración**
   1. Enlace desde cada fila al observador (plan 01) y a notas (plan 09).
   2. La foto enlaza con `PrintableStudentQr.vue` si aplica.
5. **Pruebas**
   1. La búsqueda global encuentra estudiantes de cualquier sede.
   2. La exportación respeta sede y filtros.
   3. Cambios inline quedan auditados.

## 6. Criterios de aceptación

- El listado contiene todos los campos observados o se documenta su ausencia.
- Los sublistados se generan con las mismas reglas que el original.
- Excel descarga el listado completo de la sede seleccionada.

## 7. Decisiones pendientes para el chat específico

- ¿Quién puede editar datos de matrícula: coordinador, administrador o docente?
- ¿“Promoción anticipada” es un campo calculado o manual?
- ¿Se muestra la foto o se omite por privacidad?

## 8. Fuera de alcance

- Importación de usuarios (ya existe `UserImportView.vue`).
- Cálculo de promedios (planes 03/06).
