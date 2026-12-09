# Plan de trabajo — Rediseño moderno del informe de notas (boletín valorativo)

- **Origen:** Modernización visual del actual `INFORME VALORATIVO` (`JHON-BRAINER-242.pdf` / `PeriodReportsService.buildPdf()`), adaptando el lenguaje gráfico a estilos contemporáneos de facturación corporativa (ondas orgánicas, bloques en dos columnas, cabeceras pill/badge, tarjetas de métricas y eliminación del enrejado rígido).
- **Estado:** Implementado (aplicado en `period-reports.service.ts` y verificado con el Plan 02)
- **Prioridad:** Alta
- **Destino sugerido en Pandora:**
  - Backend: `pandora-nest/src/modules/period-reports/period-reports.service.ts` (`buildPdf()` y helpers de dibujo vectorial).
  - Frontend: `pandora-frontend/src/views/InformesPeriodoPage.vue`, `pandora-frontend/src/views/PersonalizacionPage.vue` (preview visual sincronizado) y `pandora-frontend/src/utils/documentBranding.js`.
- **Relación con otros planes:**
  - **Plan 02 (`02-informes-por-periodo.md`):** Dueño del ciclo de vida, cierre de periodo, bloqueo de notas y generación de los boletines oficiales. Este plan 26 define la **nueva capa estética y de maquetación** del PDF.
  - **Plan 25 (`25-personalizacion-educativa.md`):** Proporciona la identidad institucional (logo local, color primario/secundario, marca de agua, firmas digitales y textos de pie). El nuevo diseño consume y potencia este sistema de identidad.
  - **Plan 23 (`23-intensidad-horaria-semanal-ihs.md`):** Conserva la columna `IHS`.
  - **Plan 24 (`24-asistencia-multiple-por-leccion.md`):** Conserva el cómputo de `Fall` (fallas) y `LLEGADAS TARDE`.

---

## 1. Descripción y objetivo

El actual informe valorativo de Pandora (verificado en `JHON-BRAINER-242.pdf`) cuenta con una estructura funcional completa, pero su presentación visual responde a un formato tradicional de matriz rígida tipo tabla cuadriculada de los años 90 (bordes negros continuos en todas las celdas, cabecera rectangular estática, tablas densas y ausencia de jerarquía tipográfica moderna).

El objetivo de este plan es **transformar el informe valorativo en un documento elegante, limpio, moderno y de alto impacto visual**, tomando como referencia directa los patrones visuales de las facturas contemporáneas de muestra:
1. **Ondas y curvas fluidas corporativas:** Cabeceras y pies con formas orgánicas superpuestas en gradaciones tonales del color institucional.
2. **Distribución en dos columnas principales (Emisor vs Receptor):**
   - **Columna izquierda:** Datos del estudiante (equivalente a *Datos del Cliente*).
   - **Columna derecha:** Datos institucionales, sede, periodo y año lectivo (equivalente a *Datos de la Empresa / Factura*).
3. **Tipografía moderna y eliminación del enrejado rígido:** Encabezados de tabla estilizados (con esquinas redondeadas o estilo pill/cápsula), filas con divisores horizontales sutiles y desaparición de líneas verticales divisorias pesadas.
4. **Tarjetas de métricas destacadas (KPIs):** Presentación del *Puesto*, *Promedio General* y *Llegadas Tarde* en bloques o pastillas visuales de alto contraste.
5. **Consistencia total de datos:** **Se conservan el 100% de los campos y reglas vigentes**. Cambia la distribución, la paleta cromática, el estilo geométrico y la jerarquía visual.

---

## 2. Análisis comparativo: Actual vs. Facturas de muestra

| Elemento | Informe Actual (`JHON-BRAINER-242.pdf`) | Factura Ejemplo 1 (Borcelle - Curvas) | Factura Ejemplo 2 (Orange/Navy - Geométrica) | Propuesta Nuevo Informe Pandora |
|---|---|---|---|---|
| **Cabecera** | Franja rectangular azul fija con subdivisiones verticales rectas y texto centrado denso. | Ondas fluidas superpuestas en varios tonos de azul; logo institucional destacado. | Bloque asimétrico curvado con pastilla de acento y tipografía destacada. | **Ondas vectoriales institucionales:** Curvas Bézier fluidas en el encabezado con el color del colegio (primario + tono secundario/luz) y logo integrado con margen respirable. |
| **Metadatos del Estudiante e Institución** | Cuadrícula con doble línea negra tipo formulario fiscal (`Estudiante`, `Documento`, `Grado`, `Sede`, `Código`, `Página`). | Dos bloques laterales limpios: *Datos del Cliente* (izq) y *Datos de la Empresa* (der), sin bordes externos. | Bloque *BILL TO* con tipografía limpia y metadatos con espaciado vertical generoso. | **Bloques gemelos sin borde:** <br>• **Izquierda (Estudiante):** Nombre en negrita destacado, documento con sigla, grado/curso y código.<br>• **Derecha (Institución y Ciclo):** Sede, Periodo académico, Año lectivo, Fecha de emisión y Página. |
| **Tabla de Calificaciones** | Bordes negros en cada celda (`ÁREAS / ASIGNATURAS`, `Fall`, `IHS`, `Nota`, `Desempeño`). Fondo gris plano. | Cabecera sólida de color; filas con solo línea horizontal inferior suave; sin líneas verticales. | Cabecera redondeada con pastilla de acento en color secundario; filas aireadas y números claros. | **Tabla moderna minimalista:** Cabecera con esquinas redondeadas en color primario/secundario; celdas sin líneas verticales; líneas divisorias horizontales tenues (`#E2E8F0`); números alineados con precisión; filas cebradas alternadas casi imperceptibles (`#F8FAFC`). |
| **Alertas de Desempeño Bajo** | Rectángulo rojo vivo relleno en la celda de nota y desempeño con texto blanco. | N/A (fila de producto normal). | Pastilla de color de acento. | **Badges de desempeño:** Cápsulas suaves para desempeños (`SUPERIOR`: esmeralda suave, `ALTO`: azul/tono institucional, `BÁSICO`: ámbar suave, `BAJO`: rojo coral suave con texto de alto contraste), manteniendo la alerta pero con alta estética. |
| **Resumen Valorativo (Promedio, Puesto, Fallas)** | Caja rectangular alargada con texto plano: `PUESTO DEL ALUMNO: 6 - PROMEDIO DEL ALUMNO: 4.30 - LLEGADAS TARDE: -`. | Bloque alineado a la derecha estilo resumen de totales (Subtotal, IVA, Total en negrita grande). | Pastilla resaltada en color de contraste para el valor principal (`TOTAL`). | **Tarjeta de Métricas / KPI Cards:** Bloque moderno de 3 pastillas o columnas con números en tamaño prominente: <br>1) **Promedio:** destacada en cápsula de contraste.<br>2) **Puesto:** ej. `6°`.<br>3) **Asistencia:** conteo de tardanzas y fallas. |
| **Observaciones** | Caja rectangular grande vacía con borde negro perimetral. | Notas y términos alineados a la izquierda en texto limpio. | Sección *Terms & Conditions* con tipografía gris secundaria. | **Panel de observaciones manuscritas:** Contenedor con esquinas redondeadas (`radius: 3mm`), borde suave atenuado (`#CBD5E1`) y fondo ligeramente atenuado o líneas guía sutiles para escritura física clara. |
| **Escala de Desempeño Nacional** | Lista vertical plana en esquina inferior izquierda. | Nota al pie de página. | Nota legal en bloque inferior. | **Pastilla informativa horizontal compacta:** Presentación en bloque elegante de 4 estados (`BAJO: 1.0-2.9 | BÁSICO: 3.0-3.9 | ALTO: 4.0-4.5 | SUPERIOR: 4.6-5.0`), optimizando el espacio vertical. |
| **Firmas** | Dos líneas rectas de ancho fijo (`Firma Rectoría` y `Director de Grado`). | Línea estilizada con nombre preimpreso centrado. | Línea sutil con leyenda `Authorized Sign`. | **Espacio de validación institucional:** Líneas sutiles de firma con espacio generoso para firma digital (PNG) o firma física autógrafa, acompañadas del nombre del cargo en tipografía moderna. |
| **Pie de página** | Espacio en blanco con texto plano de web/clave al azar. | Ondas de cierre en la parte inferior combinadas con la cabecera. | Curva de cierre en esquina inferior con datos de contacto. | **Ondas vectoriales de cierre:** Franja inferior con curvas fluidas en tonos institucionales, integrando en texto blanco o contraste el sitio web y clave de consulta familiar (texto plano, **sin QR**). |

---

## 3. Matriz de campos y datos conservados (100% de paridad)

Para garantizar total compatibilidad con las directrices de la secretaría de educación, directivos y familias, **ningún campo existente es eliminado ni alterado en su significado**:

### 3.1 Identidad institucional
- **Nombre de la Institución:** Nombre oficial completo (ej. `INSTITUCIÓN EDUCATIVA FRANCISCO JOSÉ DE CALDAS`).
- **Municipio / Sede:** Localidad o municipio (ej. `Villahermosa, Tolima`) y sede académica (ej. `Sede Principal`).
- **Título del Documento:** `INFORME VALORATIVO`.
- **Periodo Académico:** Nombre del periodo (ej. `Periodo 1`).
- **Año Lectivo:** Año escolar (ej. `2026`).
- **Fecha de Emisión:** Formato ISO/estándar local (ej. `2026-11-30`).
- **Paginación:** Indicador de página (ej. `Página 1 de 1`).
- **Logo Institucional:** Escudo o isotipo oficial cargado en el sistema (local base64/PNG).
- **Marca de Agua:** Escudo o marca institucional con opacidad controlada (5% a 8%) para no dificultar la lectura ni la impresión/fotocopia.
- **Canales de Consulta:** Sitio web institucional y clave de acceso familiar (texto plano).
- **Regla estricta:** **Cero códigos QR** en documentos para familias (Plan 02 y Plan 25).

### 3.2 Datos del Estudiante
- **Nombre completo:** Nombre del estudiante en mayúsculas / tipografía destacada.
- **Tipo y Número de Documento:** Tipo (ej. `TI`, `RC`, `CC`, `NES`) y número de identificación.
- **Código del Alumno:** Identificador del estudiante en la plataforma.
- **Grado / Curso:** Curso correspondiente (ej. `Grado: 501`).

### 3.3 Calificaciones por Asignatura / Área
- **Nombre de la Asignatura / Área:** Descripción de la materia.
- **Docente a cargo:** (Cuando esté asociado en la carga académica).
- **Inasistencias (`Fall`):** Total de fallas registradas en el periodo.
- **Intensidad Horaria Semanal (`IHS`):** Horas semanales de la asignatura.
- **Nota Cuantitativa (`Nota`):** Calificación numérica (escala 1.0 a 5.0, un decimal).
- **Desempeño Cualitativo (`Desempeño`):** Nivel alcanzado (`BAJO`, `BÁSICO`, `ALTO`, `SUPERIOR`).
- **Tratamiento de notas bajas:** Resaltado de notas inferiores a 3.0 (`BAJO`) con badge suave distintivo.

### 3.4 Síntesis del Desempeño
- **Puesto del Alumno:** Ubicación en el grado (ej. `Puesto: 6`).
- **Promedio General del Alumno:** Promedio ponderado o aritmético del periodo (ej. `4.30`).
- **Llegadas Tarde:** Conteo de tardanzas en el periodo (o guion `-` si no aplica).
- **Aviso de asistencia:** Leyenda contextual si no hay sesiones de clase registradas.

### 3.5 Secciones de Cierre y Formalidad
- **Observaciones:** Caja destinada a observaciones físicas manuscritas (se emite en blanco según regla del Plan 02).
- **Escala de Desempeño Nacional:** Rangos oficiales MEN (Bajo: 1.0-2.9, Básico: 3.0-3.9, Alto: 4.0-4.5, Superior: 4.6-5.0).
- **Firmas:**
  - `Firma Rectoría` (con línea de firma y soporte para imagen digitalizada si existe en Plan 25).
  - `Director de Grado` (con línea de firma y soporte para imagen digitalizada si existe en Plan 25).

---

## 4. Arquitectura visual y maquetación propuesta

### 4.1 Encabezado y Cabecera gráfica (Header Waves)
- **Geometría vectorial:** Se dibuja directamente en `jsPDF` una composición de 2 o 3 curvas Bézier entrelazadas en la parte superior:
  - Capa de fondo: Tono primario institucional con opacidad suave o color complementario más claro.
  - Capa frontal: Color primario institucional profundo creando un flujo orgánico descendente de izquierda a derecha.
- **Colocación del Logo:** Ubicado a la izquierda o derecha en un espacio blanco o sobre la curva con caja contenedora protectora que evita recortes.
- **Tipografía de cabecera:**
  - Título institucional en `helvetica bold`, tamaño 12-14 pt, color blanco de alto contraste sobre la onda o en texto oscuro si la onda es clara.
  - Subtítulo con Municipio y Sede en 8-9 pt.
  - Badge o rótulo estilizado para `INFORME VALORATIVO` y `PERIODO 1 - 2026`.

### 4.2 Tarjetas gemelas de información (Estudiante vs Institución)
En lugar de una cuadrícula con bordes negros:
- **Lado izquierdo (Tarjeta del Estudiante):**
  - Encabezado de sección sutil: `ESTUDIANTE` en mayúsculas pequeñas (`font-size: 7.5pt`, color atenuado).
  - Nombre completo del alumno en tamaño 10-11 pt en negrita (`font-weight: bold`).
  - Línea 2: Documento de identidad (`TI 1109520379`) y Código interno (`Cód: 1109520379`).
  - Línea 3: Curso actual con badge o texto destacado (`Grado: 501`).
- **Lado derecho (Detalles del Documento y Periodo):**
  - Sede educativa (`Sede: Principal`).
  - Periodo académico y Año lectivo.
  - Fecha de generación y número de página.
- **Separador:** Espacio en blanco amplio o una línea vertical ultra delgada (`#E2E8F0`, espesor 0.1 mm) como límite respirable.

### 4.3 Tabla de Calificaciones Estilizada
- **Cabecera de tabla (TableHeader):**
  - Barra de esquinas redondeadas (`radius: 1.5mm` a `2mm`).
  - Color de fondo: Color primario institucional o gris oscuro moderno (`#1E293B`).
  - Texto en blanco, mayúsculas compactas (`font-size: 7.5pt`, `font-weight: bold`).
  - Distribución de columnas optimizada:
    1. `ASIGNATURA / ÁREA`: 56% del ancho total (alineación izquierda).
    2. `FALL`: 8% (centrado).
    3. `IHS`: 8% (centrado).
    4. `NOTA`: 12% (centrado, negrita).
    5. `DESEMPEÑO`: 16% (centrado).
- **Filas de datos:**
  - Alto de fila cómodo: 6.5 mm (permite legibilidad clara).
  - Fondo alternado (cebrado sutil): Blanco puro (`#FFFFFF`) y gris muy tenue (`#F8FAFC`).
  - Sin líneas verticales divisoras.
  - Solo divisores horizontales delgados de tono `#F1F5F9`.
  - Columna `Nota`: Formato decimal fijo (`4.3`). Si la nota es inferior a 3.0, se resalta con texto en rojo carmesí (`#DC2626`) o cápsula suave rosada (`#FEE2E2`).
  - Columna `Desempeño`: Texto claro o pastilla con esquinas redondeadas según el nivel MEN.

### 4.4 Tarjeta de Métricas / Resumen Valorativo
- Ubicada inmediatamente debajo de la tabla de calificaciones.
- Caja contenedor con borde suave redondeado o fondo en tono pastel/gris tenue (`#F8FAFC`).
- 3 bloques de métricas horizontales:
  - **Bloque 1:** `PROMEDIO GENERAL`: Número en 12 pt negrita (ej. `4.30`) acompañado de su etiqueta en 7 pt.
  - **Bloque 2:** `PUESTO EN EL GRADO`: Valor en 11 pt (ej. `6°`) con etiqueta explicativa.
  - **Bloque 3:** `ASISTENCIA Y TARDANZAS`: Resumen de fallas acumuladas y llegadas tarde.
- Subtexto en cursiva/atenuado en caso de ausencia de sesiones registradas en el periodo.

### 4.5 Observaciones y Escala Nacional
- **Observaciones:**
  - Caja con esquinas redondeadas y borde gris sutil (`#CBD5E1`), altura 14-16 mm.
  - Título `OBSERVACIONES` en negrita 8 pt.
  - Interior despejado y limpio para escritura manual del acudiente o docente.
- **Escala de Desempeño:**
  - Banda horizontal compacta al pie del área de trabajo:
    `ESCALA MEN | BAJO: 1.0 - 2.9  •  BÁSICO: 3.0 - 3.9  •  ALTO: 4.0 - 4.5  •  SUPERIOR: 4.6 - 5.0`
  - Ahorra entre 10 y 15 mm de espacio vertical respecto al diseño anterior, evitando saltos de página innecesarios en cursos con muchas asignaturas.

### 4.6 Firmas y Pie Vectorial de Cierre
- **Firmas:**
  - Dos columnas balanceadas: `Firma Rectoría` (izquierda/centro) y `Director de Grado` (derecha).
  - Línea de firma horizontal delgada y limpia (espesor 0.2 mm, color `#94A3B8`).
  - Inserción de imagen de firma digital (cuando esté configurada en el Plan 25).
  - Nombre y cargo en tipografía de 7 pt.
- **Pie gráfico de página:**
  - Ondas inferiores de cierre que replican la estética de la factura Borcelle (curvas Bézier en la base de la página).
  - Integración discreta de los datos de contacto institucional: Sitio web (`www.colegio.edu.co`) y clave familiar en texto legible, alineados al centro o derecha sobre la base del documento.

---

## 5. Implementación técnica en Pandora

### 5.1 Backend: `PeriodReportsService.buildPdf()`
Ubicación: `pandora-nest/src/modules/period-reports/period-reports.service.ts`
El motor actual utiliza `jsPDF` en Node.js. Se implementarán funciones auxiliares de renderizado vectorial:
1. `drawModernHeaderWaves(doc, width, height, primaryRgb, secondaryRgb)`: Dibuja las ondas superiores con `doc.lines()` y curvas cúbicas Bézier.
2. `drawModernFooterWaves(doc, width, pageHeight, primaryRgb)`: Dibuja las ondas decorativas inferiores.
3. `drawStudentMetadataCards(doc, studentInfo, courseInfo, layout)`: Renderiza los dos bloques limpios de metadatos sin cuadrícula rígida.
4. `drawModernGradesTable(doc, areas, tableCoords, branding)`: Genera la tabla con esquinas redondeadas en el encabezado, divisores horizontales suaves y badges de calificación.
5. `drawMetricsCard(doc, average, rank, lates, coords)`: Dibuja la pastilla de métricas clave del periodo.
6. `drawObservationsAndScale(doc, coords)`: Dibuja la caja de observaciones y la escala horizontal.
7. `drawSignaturesAndFooter(doc, branding, pageHeight)`: Dibuja las firmas institucionales y los textos legales/web.

### 5.2 Adaptabilidad con el Plan 25 (Personalización Educativa)
El generador consumirá automáticamente el `BrandingResponse` inyectado:
- Si la institución define un color primario (ej. `#1E40AF` azul marino, `#047857` verde bosque, `#991B1B` granate), las ondas principales, la cabecera de la tabla y los acentos visuales adoptarán automáticamente ese color.
- Se computará un color secundario derivado automáticamente (mediante luminancia y saturación modulada) si la institución no configura un color secundario explícito, garantizando que las ondas superpuestas tengan un contraste perfecto.
- Si no hay branding configurado, se utilizará una paleta institucional predeterminada moderna (Navy corporativo `#1E3A8A` con acento azul cerúleo `#0284C7`), superando el aspecto genérico anterior.

### 5.3 Frontend: Sincronización de Vista Previa
Ubicaciones:
- `pandora-frontend/src/views/PersonalizacionPage.vue` (componente de previsualización en vivo).
- `pandora-frontend/src/views/InformesPeriodoPage.vue` (descarga e inspección de boletines).
- Se actualizará el contenedor HTML/CSS del preview en `PersonalizacionPage.vue` (`.qz-preview-band`, `.qz-preview-table`, etc.) para que muestre exactamente la silueta con ondas y la distribución moderna del nuevo boletín PDF, manteniendo coherencia entre lo que ve el directivo en pantalla y el archivo PDF final.

---

## 6. Manejo de múltiples páginas y desbordamiento (Overflow)

Un riesgo crítico en informes valorativos de instituciones educativas es la variabilidad en la cantidad de asignaturas (de 8 a más de 18 materias según el grado y modalidad técnica):
1. **Compactación vertical inteligente:** Al reemplazar la antigua lista vertical de escala de desempeño (que ocupaba 20 mm) por una banda horizontal compacta (6 mm), se ganan ~14 mm de espacio útil en la página.
2. **Cálculo dinámico de salto de página:** Si la lista de áreas supera la capacidad de una página carta (`letter`), el generador debe:
   - Dividir la tabla manteniendo la cabecera estilizada en la página 2.
   - En la página 2, omitir la gran onda de cabecera principal y usar una mini-cabecera compacta institucional para maximizar el espacio útil.
   - Colocar el bloque de métricas, observaciones y firmas al final de la última página.
   - Actualizar el contador de páginas real (`Página 1 de 2`, `Página 2 de 2`).

---

## 7. Criterios de aceptación

- [ ] **Fidelidad de datos (100%):** Todos los campos presentes en `JHON-BRAINER-242.pdf` se conservan en el nuevo diseño (estudiante, documento, grado, sede, código, fecha, periodo, año, página, asignaturas, fallas, IHS, notas, desempeños, promedio, puesto, tardanzas, observaciones en blanco, escala nacional, firmas y textos de pie).
- [ ] **Estilo moderno tipo factura:**
  - El encabezado incorpora ondas fluidas o cortes curvos geométricos vectoriales de alta definición.
  - Se eliminan por completo las líneas divisorias verticales negras y el enrejado tosco en los datos del alumno y la tabla.
  - La cabecera de la tabla cuenta con diseño contemporáneo y esquinas redondeadas.
  - El resumen de promedio, puesto y asistencia se presenta en un bloque de métricas tipo tarjeta (KPIs).
  - El pie de página incluye ondas armónicas de cierre.
- [ ] **Sin códigos QR:** El documento no contiene ningún código QR ni textos invitando a escanear, conforme a las directrices de los planes 02 y 25.
- [ ] **Adaptabilidad a la identidad institucional (Plan 25):** Las ondas y acentos adoptan el color corporativo configurado en la institución (con contraste WCAG verificado); en ausencia de configuración, aplica el tema moderno por defecto.
- [ ] **Comportamiento Offline y Rendimiento:** El PDF se construye 100% en el servidor mediante `jsPDF` sin realizar peticiones de red externas, sin fuentes remotas de Google y en menos de 300 ms por estudiante.
- [ ] **Paridad en Frontend:** La previsualización en `PersonalizacionPage.vue` reproduce la nueva silueta gráfica del boletín.
- [ ] **Control de desbordamiento:** Documentos con hasta 14 asignaturas caben perfectamente en una sola página carta; documentos con más asignaturas manejan el salto de página con encabezado secundario limpio.

---

## 8. Plan de ejecución por fases

### Fase 1 — Modelado de geometrías vectoriales y maquetación PDF (`pandora-nest`)
1. Implementar en `PeriodReportsService` las funciones matemáticas para trazar curvas Bézier (`bezierCurveTo` / `lines`) para las ondas de cabecera y pie con `jsPDF`.
2. Reemplazar la cuadrícula de metadatos del estudiante e institución por el diseño en dos columnas limpias.
3. Rediseñar la tabla de calificaciones: eliminar bordes verticales, aplicar fondos cebrados sutiles, cabecera estilizada y badges de notas bajas.
4. Diseñar la tarjeta de métricas para promedio, puesto y llegadas tarde.
5. Reubicar la escala de desempeño nacional en formato horizontal compacto y estilizar la caja de observaciones y firmas.

### Fase 2 — Integración de Branding institucional y paletas dinámicas
1. Conectar las curvas y cabeceras de tabla con `report.branding?.config?.primaryColor`.
2. Implementar generador de gradaciones/tintes para la onda secundaria y bordes sutiles.
3. Asegurar que la marca de agua y el logotipo se integren orgánicamente con las curvas sin empastarse con el texto.

### Fase 3 — Actualización de la previsualización en Frontend (`pandora-frontend`)
1. Actualizar el diseño CSS/HTML de la miniatura de previsualización en `PersonalizacionPage.vue` para replicar el estilo de ondas y dos columnas.
2. Verificar la vista de descarga en `InformesPeriodoPage.vue`.

### Fase 4 — Verificación visual, pruebas de impresión y QA
1. Generar boletines de prueba para estudiantes con diferentes volúmenes de materias (primaria vs secundaria/técnica).
2. Comparar el PDF generado contra `JHON-BRAINER-242.pdf` para certificar que ningún dato se haya extraviado.
3. Probar la salida impresa en PDF blanco y negro / escala de grises y verificar total legibilidad y elegancia.
4. Ejecutar builds de verificación (`npm run build`) en `pandora-nest` y `pandora-frontend`.

---

## 9. Anexo: Especificación visual de coordenadas y estilos

```
+-------------------------------------------------------------------------------+
|  ~~~~ ONDAS VECTORIALES SUPERIORES (Color primario + tono luz) ~~~~  [LOGO]   |
|  INSTITUCIÓN EDUCATIVA FRANCISCO JOSÉ DE CALDAS             INFORME           |
|  Sede Principal · Villahermosa, Tolima                     VALORATIVO         |
+-------------------------------------------------------------------------------+
|                                                                               |
|  DATOS DEL ESTUDIANTE                      DATOS DEL INFORME                  |
|  JHON BRAINER ALVAREZ CRUZ                 Periodo: Periodo 1  ·  Año: 2026   |
|  Documento: TI 1109520379                  Fecha: 2026-11-30                  |
|  Grado: 501  ·  Código: 1109520379         Página: 1 de 1                     |
|                                                                               |
|  +-------------------------------------------------------------------------+  |
|  | ÁREAS / ASIGNATURAS                   FALL    IHS    NOTA    DESEMPEÑO  |  |
|  +-------------------------------------------------------------------------+  |
|    Lengua Castellana                       -      4      4.3       ALTO       |
|    ---------------------------------------------------------------------      |
|    Informática                             -      2      4.3       ALTO       |
|                                                                               |
|  +-------------------------------------------------------------------------+  |
|  |  PROMEDIO: 4.30   |   PUESTO EN GRADO: 6°   |   LLEGADAS TARDE: -       |  |
|  +-------------------------------------------------------------------------+  |
|    Sin sesiones de clase registradas en el periodo para este curso.           |
|                                                                               |
|  OBSERVACIONES:                                                               |
|  +-------------------------------------------------------------------------+  |
|  |                                                                         |  |
|  +-------------------------------------------------------------------------+  |
|                                                                               |
|  ESCALA MEN | BAJO: 1.0-2.9  •  BÁSICO: 3.0-3.9  •  ALTO: 4.0-4.5  •  SUPERIOR: 4.6-5.0 |
|                                                                               |
|         ___________________________         ___________________________       |
|               Firma Rectoría                      Director de Grado           |
|                                                                               |
|  ~~~~ ONDAS VECTORIALES INFERIORES ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ |
|  www.colegio.edu.co                                    Clave: FAMILIA2026     |
+-------------------------------------------------------------------------------+
```
