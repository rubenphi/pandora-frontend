# Plan de trabajo — Directorio fotográfico

- **Origen:** ColegiosOnline `lfd.php` (**Fotográfico** — *“Directorio fotográfico por grado.”*)
- **Estado:** Opcional
- **Prioridad:** Baja
- **Destino sugerido en Pandora:** extensión de `GruposPage.vue` o `PrintableStudentSheet.vue`

## 1. Descripción

Directorio de fotografías de estudiantes organizado por grado, útil para identificación visual
de grupos y para hojas de vida/boletines.

## 2. Funcionalidades observadas

- Módulo **Fotográfico** en el panel de Ingreso de Notas: *“Directorio fotográfico por grado.”*
- No se exploró en detalle durante la sesión.
- En `ela.php` existe una columna **Foto**, y en el observador se mostró una imagen *“Foto del estudiante”*, por lo que el repositorio de fotos ya es utilizado por otros módulos.

## 3. Similitudes con Pandora

- `PrintableStudentSheet.vue` y `PrintableStudentQr.vue` ya producen hojas por estudiante con QR.
- `GruposPage.vue` muestra estudiantes por curso.
- `UpdateUser.vue` puede administrar la foto del usuario.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/GruposPage.vue` | Agrupación por curso/grado. |
| `src/views/UpdateUser.vue` | Carga/edición de foto. |
| `src/views/PrintableStudentSheet.vue` | Incluir foto en hojas imprimibles. |
| `src/views/PrintableStudentQr.vue` | Combinar foto + QR. |
| `dom-to-image` / `jspdf` | Armado del directorio PDF. |

## 5. Plan de trabajo

1. Verificar en un chat específico los campos exactos de `lfd.php`.
2. Confirmar que el modelo de usuario ya tiene campo de foto (o agregarlo).
3. Vista galería por grado con nombre y número de lista.
4. Exportación PDF del directorio.
5. Pruebas de imágenes faltantes y privacidad.

## 6. Criterios de aceptación

- El directorio se agrupa por grado y muestra foto, nombre y número.
- Los estudiantes sin foto tienen un placeholder claro.
- La exportación PDF respeta el grado seleccionado.

## 7. Decisiones pendientes para el chat específico

- ¿Publicar el directorio a los acudientes o es uso interno?
- ¿Tamaño máximo y formato de la foto?
- ¿Se incluye en el observador/boletines?

## 8. Fuera de alcance

- Reconocimiento facial o comparación de fotos.
- Cambios en el módulo de QR (plan 20).
