# Plan de trabajo — Asistencia a eventos

- **Origen:** ColegiosOnline `eventos.php`
- **Estado:** Por implementar
- **Prioridad:** Media
- **Destino sugerido en Pandora:** `src/views/EventosAsistenciaPage.vue`, ruta `/admin/eventos`

## 1. Descripción

Registro diario de asistencia a eventos institucionales (entrada, salida, restaurante escolar,
llegadas tarde) con estadísticas diaria y mensual.

## 2. Funcionalidades observadas

- Botones superiores: **Estadística Diaria**, **Estadística Mensual**.
- Texto: *“Selecciona un evento y un grado para marcar la asistencia de hoy. Los cambios se guardan en memoria hasta que presiones ‘Guardar Asistencia’.”*
- Eventos listados como tarjetas con contador **HOY**:
  - **Entrada Al Colegio** — *Registro de Control Diario de Entrada al Colegio*
  - **Salida del Colegio** — *Registro de Control Diario de Salida del Colegio*
  - **Restaurante Escolar (Almuerzo)** — *Registro de Control Diario de Restaurante Escolar*
  - **Llegadas Tarde Al Colegio** — *Registro de Control Diario de Llegadas Tarde al Colegio*
- Tabla de estudiantes con columnas **Num**, **Apellidos**, **Nombre**, **Asistió** (control por fila).
- Guardado explícito (**Guardar Asistencia**) para confirmar los cambios en memoria.

## 3. Similitudes con Pandora

- `AsistenciaPage.vue` ya tiene el patrón de “tomar asistencia” + “historial”.
- Pandora ya incluye Capacitor Barcode Scanner, QR y código para imprimir QR de estudiantes (`PrintableStudentQr.vue`), ideal para entrada/salida rápida.
- `OmrRead.vue` y flujos OMR muestran captura masiva de asistencia.
- `PanelPage.vue` puede alojar el acceso al módulo.

## 4. Conexión con módulos actuales de Pandora

| Módulo Pandora | Uso en este plan |
|---|---|
| `src/views/AsistenciaPage.vue` | Reutilizar lógica de marcado y historial. |
| `src/views/PrintableStudentQr.vue` | QR por estudiante para entrada/salida y comedor. |
| `src/views/OmrRead.vue` / `QrPreguntas.vue` | Capacitor Barcode Scanner ya integrado. |
| `src/views/InasistenciasPage.vue` (nuevo) | Diferenciar *llegada tarde* de *falta* (plan 07). |
| `src/router/index.js` | Ruta `/admin/eventos` con guard `adminOprofesor()`. |
| `xlsx-js-style` / `jspdf` | Estadística diaria/mensual descargable. |

## 5. Plan de trabajo

1. **Modelo de datos**
   1. `evento`: id, nombre, tipo (`entrada`, `salida`, `comedor`, `llegadaTarde`), activo.
   2. `asistenciaEvento`: eventoId, estudianteId, fecha, presente, horaRegistro, metodo (`manual`, `qr`), autorId.
2. **Backend / API**
   1. Listado de eventos y conteo **HOY**.
   2. Guardado por lote (`Guardar Asistencia`).
   3. Estadísticas diaria y mensual por evento/grado.
3. **Vista**
   1. Tarjetas de eventos con contador en vivo.
   2. Selector de grado y tabla Num/Apellidos/Nombre/Asistió.
   3. Indicador de cambios pendientes antes de guardar.
   4. Registro por QR opcional (entrada/salida/comedor).
4. **Reportes**
   1. Estadística diaria: presentes/ausentes por evento y grado.
   2. Estadística mensual: serie por día y exportación XLSX/PDF.
5. **Pruebas**
   1. Los cambios no se persisten hasta pulsar **Guardar Asistencia**.
   2. El contador **HOY** coincide con la tabla después de guardar.
   3. QR duplicado no genera doble registro.

## 6. Criterios de aceptación

- Se pueden registrar los cuatro eventos con el mismo flujo.
- La estadística mensual respeta evento, grado y fecha.
- El registro por QR y el manual conviven sin duplicados.

## 7. Decisiones pendientes para el chat específico

- ¿Los eventos son configurables por la institución o fijos?
- ¿Se usa QR para comedor o solo entrada/salida?
- ¿Las llegadas tarde alimentan el módulo de inasistencias (plan 07)?
- ¿Se notifica al acudiente al registrar llegada tarde?

## 8. Fuera de alcance

- Planilla de fallas por área (plan 07).
- Calendario de eventos públicos del sitio web institucional.
