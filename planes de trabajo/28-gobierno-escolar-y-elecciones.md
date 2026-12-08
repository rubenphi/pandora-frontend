# Plan de trabajo — Gobierno escolar, roles estudiantiles y elecciones

- **Origen:** Requerimiento interno (separado del módulo de encuestas del Plan 16 y alineado con Decreto 1860 de 1994 y Plan 21)
- **Estado:** Por implementar
- **Prioridad:** Alta
- **Destino sugerido en Pandora:**
  - Backend: `pandora-nest/src/modules/elections/` (o `governance/`) + extensión de vinculación de roles estudiantiles (`UserToCourse` / `StudentGovernanceRole`).
  - Frontend: `src/views/EleccionesPage.vue`, `src/views/VotacionView.vue`, rutas `/admin/elecciones` y `/elecciones`, enlace en `PanelPage.vue` y gestión en `gestionUsuarios.vue`.

## 1. Descripción

Módulo dedicado para **elecciones escolares e internas de curso** (separado por completo de las encuestas comunes) y para el **registro y vinculación oficial de los roles estudiantiles** del Gobierno Escolar, Mesa Directiva y Monitores de Aula.

Cada estudiante elegido mediante votación o designado por un docente/director de grupo debe quedar **vinculado con ese rol** en sus asignaciones del año lectivo para que el sistema transversal de roles y permisos (**Plan 21**) los reconozca en toda la plataforma.

## 2. Alcance funcional y modalidades de votación

1. **Módulo independiente de encuestas:**
   - Elecciones con candidatos (foto/nombre/lema/propuesta y voto en blanco opcional), quórum, ventana de apertura/cierre, control estricto de **un voto por estudiante habilitado** y acta de escrutinio.
2. **Modalidad Virtual:**
   - Votación secreta desde la sesión del estudiante (o cabina/quiosco institucional autenticado por código/documento), garantizando unicidad de voto sin exponer la preferencia individual.
3. **Modalidad OMR eficiente (tarjetones multi-cargo y escrutinio multi-papeleta / por lotes):**
   - Evitar el conteo papeleta por papeleta con cámara individual cuando hay alto volumen:
     - **Tarjetón multi-cargo:** un solo tarjetón compacto puede agrupar varios cargos de la misma jornada (ej. Personero + Contralor + Vocero) mediante múltiples secciones en `circleTemplate`, imprimiendo varios tarjetones por hoja A4 para recortar.
     - **Escrutinio multi-papeleta por foto (detección libre):** cada tarjetón incluye marco rectangular negro continuo y marca de orientación en esquina; al fotografiar varias papeletas sobre la mesa, OpenCV detecta todos los cuadriláteros válidos (`findContours` + `approxPolyDP`), corrige perspectiva individualmente (`warpPerspective`) y extrae las marcas de todas simultáneamente.
     - **Importación por lote (alternativa sin cámara):** carga masiva de múltiples imágenes o un PDF multipágina (escáner ADF) procesado página por página con `pdfjs-dist`, con validación automática de marcas dobles/nulas y cola de revisión únicamente para papeletas ambiguas.
     - Posibilidad de combinar mesas virtuales y mesas OMR en un mismo escrutinio consolidado.
4. **Elecciones creadas por Directores de Curso vs. Directivos/Admin:**
   - **Admin / Directivo / Coordinación:** crea elecciones a nivel **colegio**, **sede/jornada**, **grado** o **Consejo Estudiantil**.
   - **Director de curso:** puede crear **elecciones internas para su propio curso** para cualquier actividad (p. ej. actividad cultural, comité de salida, mesa directiva del salón), con una pregunta/selector explícito al crearla:
     - *¿Esta elección corresponde a un cargo de Gobierno Escolar, Mesa Directiva o Monitoría de Aula?*
     - Si marca **Sí**, selecciona el cargo del catálogo oficial para que al cerrar el escrutinio se asigne automáticamente el rol al estudiante ganador.
     - Si marca **No**, funciona como elección interna libre del curso (sin asignar rol institucional).

## 3. Catálogo completo de cargos, cupos y reglas de elección

| Categoría | Rol / Cargo | ¿Cuántos hay? | ¿Quién lo escoge y cómo? |
|---|---|---|---|
| **Gobierno Escolar (Nivel colegio)** | Personero/a estudiantil | 1 por colegio (opcional 1 por jornada o sede si es grande) | Todos los estudiantes del colegio mediante voto secreto en la jornada electoral. |
| **Gobierno Escolar (Nivel colegio)** | Contralor/a estudiantil | 1 por colegio (opcional Vicecontralor según municipio) | Todos los estudiantes del colegio mediante voto secreto (misma jornada de personería). |
| **Gobierno Escolar (Nivel colegio)** | Representante al Consejo Directivo | 1 por colegio (debe ser estudiante de grado 11°) | Los integrantes del Consejo Estudiantil (voceros) mediante votación interna. |
| **Gobierno Escolar (Nivel grado)** | Vocero o representante | 1 por cada grado (3° a 11°, y preescolar–2° un solo vocero conjunto) o 1 por salón en colegios grandes | Los estudiantes de su mismo grado o salón mediante votación democrática. |
| **Mesa Directiva (Consejo o curso)** | Presidente/a (del Consejo Estudiantil) | 1 para todo el Consejo Estudiantil (en el salón lo cumple el vocero) | Los mismos voceros del Consejo Estudiantil por votación interna. |
| **Mesa Directiva (Consejo o curso)** | Vicepresidente/a | 1 en el Consejo Estudiantil y/o 1 por salón | Voceros (en Consejo) o compañeros del salón (en curso) por votación. |
| **Mesa Directiva (Consejo o curso)** | Secretario/a | 1 en el Consejo Estudiantil y/o 1 por salón | Voceros (en Consejo) o compañeros del salón (en curso) por votación. |
| **Mesa Directiva (Consejo o curso)** | Tesorero/a | 1 en el Consejo Estudiantil y/o 1 por salón | Compañeros del salón o voceros del Consejo por votación (con aval docente). |
| **Monitores de Aula (Apoyo diario)** | Monitor de convivencia | 1 por salón | Compañeros del salón por votación o designado por el director de grupo. |
| **Monitores de Aula (Apoyo diario)** | Monitor académico | 1 por cada materia/área en cada salón | El profesor de cada materia (designación directa o elección). |
| **Monitores de Aula (Apoyo diario)** | Monitor de asistencia | 1 por salón | El director de grupo o votación rápida del salón. |
| **Monitores de Aula (Apoyo diario)** | Monitor ambiental | 1 o 2 por salón | Compañeros del salón por votación o asignado por el director de grupo. |
| **Monitores de Aula (Apoyo diario)** | Monitor deportivo y cultural | 1 o 2 por salón (o 1 de deportes y 1 de cultura) | Compañeros del salón por votación o por el profesor de educación física / artes. |

### Regla especial de Voceros (Decreto 1860 de 1994 — Grado vs. Salón)
- **Colegio pequeño (1 salón por grado):** cada grado de 3° a 11° elige su vocero directamente (y preescolar a 2° eligen un vocero conjunto).
- **Colegio con varios salones por grado (ej. 8A, 8B, 8C):**
  1. Cada salón elige su propio **Vocero de curso** (interna por salón).
  2. Luego, entre esos voceros de salón de un mismo grado se realiza la votación interna para escoger al **Vocero de grado** que conforma oficialmente el **Consejo Estudiantil**.
- El módulo debe soportar configuración por institución (`colegio de un salón por grado` vs `varios salones por grado`) y validar la elegibilidad (p. ej. solo estudiantes de 11° para Representante al Consejo Directivo; solo voceros para Consejo Estudiantil / Presidente del Consejo).

## 4. Vinculación de roles estudiantiles (conexión con Plan 21)

- Cada estudiante elegido (por cierre de elección) o designado (por director de grupo o profesor de materia en el caso de monitores) debe quedar registrado con su cargo en sus vinculaciones del año lectivo:
  - Entidad recomendada `StudentGovernanceRole` (o tabla pivote vinculada a `User`, `Institute`, `year`, `Course` opcional, `EducationGradeLevel` opcional, `Area` opcional para Monitor Académico, `sede`/`jornada` opcional, `sourceElectionId` opcional, `active`, `assignedBy`).
  - Exponer `governanceRoles[]` dentro de la consulta de perfil/matrícula del usuario (`UserToCourse` / `auth/me`) para que:
    - En `gestionUsuarios.vue` y perfiles del curso se visualicen las insignias de cargos del estudiante.
    - En **Plan 21 (Roles y permisos transversales)** se puedan otorgar permisos o vistas especiales según el cargo estudiantil (por ejemplo, Monitor de asistencia para apoyo en registro, Vocero en Consejo Estudiantil, Personero, etc.).

## 5. Plan de trabajo

1. **Modelo de datos y backend (`elections` + `governanceRoles`)**
   1. Catálogo parametrizable de cargos (tabla/enum extensible con alcance: `INSTITUTE`, `SEDE`, `GRADE_LEVEL`, `COURSE`, `AREA`, `COUNCIL`, cupo máximo y método `VOTE | DESIGNATION | BOTH`).
   2. Entidades `Election`, `ElectionCandidate`, `ElectionVoterRegistry` (control de voto único sin revelar elección), `ElectionBallot` (voto secreto) y `StudentGovernanceRole`.
   3. Endpoints para crear elecciones (admin/directivo y director de curso), postular candidatos, votar virtualmente, importar lotes OMR, cerrar escrutinio y asignar/revocar roles estudiantiles manualmente cuando aplique designación.
2. **Motor OMR multi-papeleta y por lotes**
   1. Generación de tarjetón imprimible compacto y multi-cargo por elección/jornada (local/offline, varios por hoja A4, con marco rectangular continuo y marca de orientación).
   2. Procesador OMR sobre `<canvas>` estático (`omrBatchProcessor.js`) con detección libre de múltiples papeletas por foto (`findContours` + `approxPolyDP` + `warpPerspective`) e importación por lote (múltiples imágenes o PDF multipágina con `pdfjs-dist`), con cola de revisión únicamente para papeletas con doble marca o lectura dudosa.
3. **Frontend (`qz-` / light-dark / móvil-first)**
   1. Vista administrativa/docente (`/admin/elecciones`): gestión de elecciones, selector de tipo (actividad libre de curso vs cargo oficial), configuración de candidatos, monitoreo de participación y escrutinio en tiempo real.
   2. Vista de votación estudiantil (`/elecciones`): tarjetón digital claro, confirmación de voto único y comprobante visual sin revelar el voto.
   3. Panel de **Cargos y Designaciones** en el curso/colegio para designar monitores directos (asistencia, académico por materia, etc.) y consultar el Consejo Estudiantil conformado.
4. **Pruebas**
   1. Unicidad de voto (un estudiante no puede votar dos veces ni en mesas distintas).
   2. Restricciones de elegibilidad (ej. Representante al Consejo Directivo solo grado 11°; elecciones de director de curso restringidas a sus cursos asignados).
   3. Flujo de dos fases para voceros en colegios multi-salón.
   4. Reflejo inmediato del rol en la vinculación del estudiante y disponibilidad para el Plan 21.

## 6. Criterios de aceptación

- Las elecciones operan como módulo propio, independiente de las encuestas.
- Soporta votación virtual secreta y escrutinio OMR eficiente por lotes (ADF/multipágina).
- Un director de curso puede crear elecciones internas libres o asociadas a un cargo oficial de curso/monitoría.
- Todo estudiante elegido o designado queda vinculado con su rol en el año lectivo correspondiente y visible para el sistema de permisos (Plan 21).
- Cumple diseño `qz-`, temas light/dark, vista móvil (~360 px) y funcionamiento offline-first.
