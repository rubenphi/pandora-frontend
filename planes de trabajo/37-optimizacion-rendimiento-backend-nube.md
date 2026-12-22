# Plan 37 — Optimización de Rendimiento del Backend en la Nube (`pandora-nest` / Cloud Run + PostgreSQL)

## Objetivo
Reducir el tiempo de respuesta de los endpoints en la nube (`tekeaula.com` → Cloud Run + PostgreSQL remoto) de **~4 segundos** a **< 400–800 ms** en peticiones calientes, y minimizar el impacto de los arranques en frío (*cold starts*), manteniendo 100% intacta la compatibilidad con SQLite en la app local/Android.

---

## Fase 1 — Arranque rápido y conexión a PostgreSQL (Mayor impacto en *cold starts*)

### 1.1 Desactivar `DB_SYNCHRONIZE` por defecto en producción
* **Problema:** En `pandora-nest/src/app.module.ts`, cuando `DB_TYPE=postgres`, `synchronize` queda en `'true'` por defecto si no se define `DB_SYNCHRONIZE=false`. En cada arranque en frío de Cloud Run, TypeORM inspecciona el esquema completo de todas las tablas en Postgres remoto, sumando varios segundos.
* **Cambio:**
  * Cambiar el valor por defecto en PostgreSQL para que `synchronize` sea `false` salvo que `DB_SYNCHRONIZE=true` se pase explícitamente (ya se cuenta con `migrationsRun: true` para aplicar cambios de esquema).
  * Verificar en el entorno de Cloud Run (`pandora-backend`) que `DB_SYNCHRONIZE=false` esté configurado.

### 1.2 Configurar Pool de conexiones `pg` en TypeORM
* **Archivo:** `pandora-nest/src/app.module.ts`
* **Cambio:** Agregar opciones `extra` para `pg` (`max: 10`, `idleTimeoutMillis: 30000`, `connectionTimeoutMillis: 10000`) para reutilizar conexiones TLS abiertas entre peticiones en lugar de abrir y cerrar handshakes TLS constantemente.

---

## Fase 2 — Caché en memoria para consultas repetidas en cada request

Cada petición autenticada ejecuta consultas a Postgres antes de llegar al controlador:

### 2.1 Caché TTL corto en `JwtStrategy.validate`
* **Problema:** `pandora-nest/src/modules/auth/strategies/jwt.strategy.ts` llama a `usersService.getUser(id)` (con `relations: ['institute']`) en **cada** petición HTTP.
* **Cambio:** Implementar un caché en memoria (`Map` con TTL de **30–60 segundos**, acotado en tamaño) indexado por `userId` para evitar golpear la tabla `user` + `institute` en cada clic.
* **Consistencia:** Exponer un método de invalidación (`invalidateUserCache(userId)`) para llamarlo cuando se actualice el usuario, rol, contraseña o estado `exist`.

### 2.2 Caché TTL corto en `LessonsService.getAllowedCourseIds`
* **Problema:** `pandora-nest/src/modules/lessons/lessons.service.ts` consulta `userToCourse` y `courseAreaTeacher` con `relations: ['course']` cada vez que un docente o estudiante lista lecciones.
* **Cambio:** Cachear los IDs de cursos permitidos por `(userId, rol)` con TTL de **30–60 segundos**, e invalidar al modificar asignaciones en `users` / `courses`. Además, seleccionar únicamente `course.id` (sin traer toda la entidad `Course`).

---

## Fase 3 — Optimización de consultas en Lecciones (Payload y N+1)

### 3.1 Aligerar `GET /lessons` (`LessonsService.getLessons`)
* **Problema:** `getLessons` carga `relations: ['course', 'area', 'institute']` completas en **cada fila** de la respuesta, aunque vistas como `LeccionesAreaPage.vue` solo utilizan `id, topic, date, year, type`, `area.{id, name}` y `course.{id, name}`.
* **Cambio:** Usar `createQueryBuilder('lesson')` con `leftJoin` y `.select([...])` estricto para devolver únicamente las columnas necesarias (reduciendo el tamaño del JSON y el trabajo de Postgres/TypeORM).

### 3.2 Eliminar patrón N+1 en `getFullLessons` y `getLesson`
* **Problema:**
  * `getFullLessons` hace un `Promise.all` por **cada lección** lanzando 3+ subconsultas (`materials`, `activities` + `findOne` por cada actividad, `quizzes` + `questions` + `options`). Con 15 lecciones, esto dispara **60+ consultas SQL** contra Postgres remoto.
  * `getLesson` resuelve cada `LessonItem` individualmente con `findOne` por cada ítem.
* **Cambio:**
  * En `getFullLessons`: cargar en **lote** (`In(lessonIds)`) los materiales, actividades con criterios, quizzes con preguntas y opciones, y ensamblar en memoria por `lessonId` (pasando de ~60+ queries a **~4–5 queries totales**).
  * En `getLesson`: agrupar los `contentId` por `contentType` (`QUIZ`, `ACTIVITY`, `MATERIAL`) y hacer máximo 1 query por tipo usado usando `In(ids)`.

### 3.3 Índices recomendados en PostgreSQL (migración ligera)
* Crear una migración que asegure índices en las columnas más filtradas en la nube:
  * `lesson ("instituteId", "courseId", "areaId", "periodId", "year", "exist")`
  * `user_to_course ("userId", "active")`
  * `course_area_teacher ("teacherId", "active")`

---

## Fase 4 — Compresión HTTP en `main.ts`

* **Archivo:** `pandora-nest/src/main.ts`
* **Cambio:** Instalar `compression` (y `@types/compression`) y registrar `app.use(compression())` antes de las rutas para comprimir respuestas JSON (`gzip`/`br`), reduciendo entre **70% y 85%** el tráfico desde `us-central1` hasta Colombia.

---

## Fase 5 — Verificación de Infraestructura y Despliegue

1. **Región de Cloud Run vs. Base de Datos (Neon):**
   * Confirmar en la consola de Neon que el proyecto PostgreSQL esté en **`us-central1` (o la región más cercana a Cloud Run `us-central1`)**; si estuviera en otra región/continente, cada query suma latencia intercontinental.
2. **Validación local y pruebas:**
   * Compilar `pandora-nest` (`npx tsc --noEmit` / `npm run build`).
   * Probar `GET /lessons`, `GET /lessons/:id` y `GET /lessons/full` verificando que la estructura JSON devuelta sea 100% compatible con `pandora-frontend` (`LeccionesAreaPage.vue`, `NotasPage.vue`, `ReinforcementList.vue`).
3. **Despliegue y medición real:**
   * Desplegar a Cloud Run con `deploy-cloud.ps1`.
   * Medir en `tekeaula.com` (pestaña Network de DevTools) el tiempo de respuesta de `GET /lessons` en la primera petición y en peticiones subsecuentes.
   * *(Opcional futuro según tráfico/presupuesto):* evaluar `--min-instances 1` en Cloud Run si se desea eliminar por completo los arranques en frío cuando haya usuarios activos.
