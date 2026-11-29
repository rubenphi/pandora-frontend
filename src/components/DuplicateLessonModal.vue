<template>
  <div class="qz-modal-sheet">
    <!-- 1. Cabecera del Modal Queezy -->
    <div class="qz-modal-top-bar">
      <div class="qz-modal-header-info">
        <div class="qz-modal-header-icon">
          <ion-icon :icon="copyOutline"></ion-icon>
        </div>
        <div>
          <h2 class="qz-modal-title">Importar Lección</h2>
          <p class="qz-modal-desc">
            Copia contenidos, actividades y cuestionarios de otra lección
          </p>
        </div>
      </div>
      <button
        type="button"
        class="qz-modal-close-btn"
        title="Cerrar ventana"
        @click="cancel()"
      >
        <ion-icon :icon="closeOutline"></ion-icon>
      </button>
    </div>

    <!-- Stepper de Pasos -->
    <div class="qz-modal-stepper">
      <div
        class="qz-step-pill"
        :class="{ 'is-active': step === 'search', 'is-done': step === 'config' }"
        @click="step === 'config' && !isImporting ? (step = 'search') : null"
      >
        <span class="qz-step-num">1</span>
        <span class="qz-step-text">Buscar Lección</span>
      </div>
      <div class="qz-step-divider"></div>
      <div
        class="qz-step-pill"
        :class="{ 'is-active': step === 'config' }"
      >
        <span class="qz-step-num">2</span>
        <span class="qz-step-text">Configurar e Importar</span>
      </div>
    </div>

    <!-- 2. Contenido Scrollable -->
    <div class="qz-modal-body-scroll">
      <!-- PASO 1: Búsqueda y Selección -->
      <template v-if="step === 'search'">
        <div class="qz-filters-card">
          <div class="qz-filters-grid">
            <!-- Curso -->
            <div class="qz-filter-group">
              <label class="qz-filter-label">Curso</label>
              <ion-select
                v-model="filters.courseId"
                placeholder="Selecciona curso"
                class="qz-select-input"
                interface="popover"
                @ionChange="onCourseChange"
              >
                <ion-select-option
                  v-for="c in courses"
                  :key="c.id"
                  :value="c.id"
                >
                  {{ c.name }}
                </ion-select-option>
              </ion-select>
            </div>

            <!-- Área -->
            <div class="qz-filter-group">
              <label class="qz-filter-label">Área</label>
              <ion-select
                v-model="filters.areaId"
                placeholder="Selecciona área"
                class="qz-select-input"
                interface="popover"
              >
                <ion-select-option
                  v-for="a in areas"
                  :key="a.id"
                  :value="a.id"
                >
                  {{ a.name }}
                </ion-select-option>
              </ion-select>
            </div>

            <!-- Año -->
            <div class="qz-filter-group">
              <label class="qz-filter-label">Año</label>
              <ion-select
                v-model="filters.year"
                placeholder="Selecciona año"
                class="qz-select-input"
                interface="popover"
              >
                <ion-select-option v-for="y in years" :key="y" :value="y">
                  {{ y }}
                </ion-select-option>
              </ion-select>
            </div>

            <!-- Periodo -->
            <div class="qz-filter-group">
              <label class="qz-filter-label">Periodo</label>
              <ion-select
                v-model="filters.periodId"
                placeholder="Selecciona periodo"
                class="qz-select-input"
                interface="popover"
              >
                <ion-select-option
                  v-for="p in periods"
                  :key="p.id"
                  :value="p.id"
                >
                  {{ p.name }}
                </ion-select-option>
              </ion-select>
            </div>
          </div>

          <!-- Botón de Búsqueda -->
          <div class="qz-search-action-wrap">
            <button
              type="button"
              class="qz-search-btn"
              :disabled="isSearching || !canSearch"
              @click="searchLessons"
            >
              <ion-spinner v-if="isSearching" name="crescent" class="qz-spinner-sm"></ion-spinner>
              <template v-else>
                <ion-icon :icon="searchOutline"></ion-icon>
                <span>Buscar Lecciones</span>
              </template>
            </button>
          </div>
        </div>

        <!-- Resultados de la Búsqueda -->
        <div class="qz-results-section">
          <div v-if="isSearching" class="qz-status-box">
            <ion-spinner name="crescent" class="qz-spinner-md"></ion-spinner>
            <p>Buscando lecciones disponibles...</p>
          </div>

          <div
            v-else-if="searchDone && lessons.length === 0"
            class="qz-status-box qz-status-box--empty"
          >
            <div class="qz-status-icon">
              <ion-icon :icon="alertCircleOutline"></ion-icon>
            </div>
            <h4>Sin resultados</h4>
            <p>No se encontraron lecciones registradas con los filtros seleccionados.</p>
          </div>

          <div v-else-if="searchDone && lessons.length > 0" class="qz-lesson-list">
            <p class="qz-list-header-caption">
              Selecciona una lección para duplicar sus contenidos:
            </p>
            <div
              v-for="lesson in lessons"
              :key="lesson.id"
              class="qz-lesson-card-item"
              @click="selectLesson(lesson)"
            >
              <div class="qz-card-icon-tag">
                <ion-icon :icon="bookOutline"></ion-icon>
              </div>
              <div class="qz-lesson-item-texts">
                <h4 class="qz-lesson-item-title">{{ lesson.topic }}</h4>
                <div class="qz-lesson-item-meta">
                  <span class="qz-meta-badge">
                    <ion-icon :icon="calendarOutline"></ion-icon>
                    {{ lesson.date ? lesson.date.substring(0, 10) : "Sin fecha" }}
                  </span>
                  <span v-if="lesson.year" class="qz-meta-badge">
                    Año {{ lesson.year }}
                  </span>
                </div>
              </div>
              <div class="qz-lesson-item-arrow">
                <ion-icon :icon="chevronForwardOutline"></ion-icon>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- PASO 2: Configuración e Importación -->
      <template v-if="step === 'config'">
        <!-- Tarjeta de Lección Origen Seleccionada -->
        <div class="qz-source-card">
          <div class="qz-source-header">
            <span class="qz-source-tag">LECCIÓN ORIGEN SELECCIONADA</span>
            <button
              type="button"
              class="qz-change-source-btn"
              :disabled="isImporting"
              @click="step = 'search'"
            >
              Cambiar lección
            </button>
          </div>
          <div class="qz-source-body">
            <div class="qz-source-icon">
              <ion-icon :icon="bookOutline"></ion-icon>
            </div>
            <div>
              <h3 class="qz-source-title">{{ selectedLesson?.topic }}</h3>
              <p class="qz-source-date">
                Fecha original: {{ selectedLesson?.date?.substring(0, 10) }}
              </p>
            </div>
          </div>
        </div>

        <!-- Campos de la Nueva Lección -->
        <div class="qz-config-form-card">
          <div class="qz-form-field">
            <label class="qz-field-label">Nuevo Tema / Título</label>
            <div class="qz-input-wrap">
              <input
                type="text"
                v-model="form.topic"
                placeholder="Tema de la nueva lección..."
                class="qz-text-input"
                :disabled="isImporting"
                required
              />
            </div>
          </div>

          <div class="qz-form-field">
            <label class="qz-field-label">Nueva Fecha Programada</label>
            <div class="qz-input-wrap">
              <input
                type="date"
                v-model="form.date"
                class="qz-text-input qz-date-input"
                :disabled="isImporting"
                required
              />
            </div>
          </div>
        </div>

        <!-- Opciones de Inclusión -->
        <div class="qz-options-card">
          <label class="qz-options-section-label">Contenidos a duplicar:</label>
          <div class="qz-includes-group">
            <label class="qz-checkbox-row">
              <input
                type="checkbox"
                v-model="include.quizzes"
                :disabled="isImporting"
                class="qz-native-check"
              />
              <div class="qz-checkbox-box">
                <ion-icon :icon="checkmarkOutline" class="qz-check-icon"></ion-icon>
              </div>
              <div class="qz-checkbox-texts">
                <span class="qz-row-title">Incluir Cuestionarios y Preguntas</span>
                <span class="qz-row-desc">Duplica los cuestionarios asignados y su banco de preguntas</span>
              </div>
            </label>

            <label class="qz-checkbox-row">
              <input
                type="checkbox"
                v-model="include.materials"
                :disabled="isImporting"
                class="qz-native-check"
              />
              <div class="qz-checkbox-box">
                <ion-icon :icon="checkmarkOutline" class="qz-check-icon"></ion-icon>
              </div>
              <div class="qz-checkbox-texts">
                <span class="qz-row-title">Incluir Material de Apoyo</span>
                <span class="qz-row-desc">Copia enlaces, guías y archivos adjuntos a la lección</span>
              </div>
            </label>

            <label class="qz-checkbox-row">
              <input
                type="checkbox"
                v-model="include.activities"
                :disabled="isImporting"
                class="qz-native-check"
              />
              <div class="qz-checkbox-box">
                <ion-icon :icon="checkmarkOutline" class="qz-check-icon"></ion-icon>
              </div>
              <div class="qz-checkbox-texts">
                <span class="qz-row-title">Incluir Actividades y Tareas</span>
                <span class="qz-row-desc">Replica actividades con sus criterios de evaluación</span>
              </div>
            </label>
          </div>
        </div>

        <!-- Notificación de Progreso si está importando -->
        <div v-if="isImporting" class="qz-progress-notice">
          <ion-spinner name="crescent" class="qz-spinner-sm"></ion-spinner>
          <div>
            <p class="qz-progress-msg">{{ statusMessage }}</p>
            <p v-if="statusDetail" class="qz-progress-sub">{{ statusDetail }}</p>
          </div>
        </div>
      </template>
    </div>

    <!-- 3. Footer Fijo con Acciones -->
    <div v-if="step === 'config'" class="qz-modal-docked-footer">
      <button
        type="button"
        class="qz-footer-cancel-btn"
        :disabled="isImporting"
        @click="step = 'search'"
      >
        Atrás
      </button>

      <button
        type="button"
        class="qz-import-submit-btn"
        :disabled="isImporting || !form.topic?.trim() || !form.date"
        @click="startImport"
      >
        <ion-spinner v-if="isImporting" name="crescent" class="qz-spinner-sm"></ion-spinner>
        <template v-else>
          <ion-icon :icon="checkmarkOutline"></ion-icon>
          <span>Duplicar e Importar</span>
        </template>
      </button>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from "vue";
import {
  IonSelect,
  IonSelectOption,
  IonIcon,
  IonSpinner,
  modalController,
} from "@ionic/vue";
import {
  closeOutline,
  chevronForwardOutline,
  searchOutline,
  copyOutline,
  bookOutline,
  calendarOutline,
  checkmarkOutline,
  alertCircleOutline,
} from "ionicons/icons";
import axios from "axios";
import {
  tokenHeader,
  usuarioGet,
  periodosGet,
  selectedYear,
  numerosOrdinales,
} from "../globalService";

export default {
  name: "DuplicateLessonModal",
  components: {
    IonSelect,
    IonSelectOption,
    IonIcon,
    IonSpinner,
  },
  props: {
    currentCourseId: { type: Number, required: true },
    currentAreaId: { type: Number, required: true },
    currentPeriodId: { type: [Number, String], required: true },
    currentYear: { type: Number, required: true },
    lessonType: { type: String, default: "standard" },
  },
  setup(props) {
    const usuario = usuarioGet();
    const step = ref("search");
    const courses = ref([]);
    const areas = ref([]);
    const years = ref([]);
    const periods = ref([]);
    const lessons = ref([]);
    const isSearching = ref(false);
    const searchDone = ref(false);
    const selectedLesson = ref(null);
    const isImporting = ref(false);
    const statusMessage = ref("");
    const statusDetail = ref("");

    const filters = reactive({
      courseId: null,
      areaId: null,
      year: null,
      periodId: null,
    });

    const form = reactive({
      topic: "",
      date: new Date().toISOString().split("T")[0],
    });

    const include = reactive({
      quizzes: true,
      materials: true,
      activities: true,
    });

    const canSearch = computed(() => {
      return (
        filters.courseId &&
        filters.areaId &&
        filters.year &&
        filters.periodId
      );
    });

    onMounted(async () => {
      const curYear = selectedYear();
      years.value = Array.from({ length: 10 }, (_, i) => curYear - i);
      periods.value = periodosGet() || [];

      filters.year = curYear;
      filters.periodId = Number(props.currentPeriodId) || (periods.value[0]?.id ?? null);

      try {
        const res = await axios.get(
          `/courses?instituteId=${usuario.institute.id}&exist=true`
        );
        courses.value = res.data;
        if (courses.value.length > 0) {
          filters.courseId = props.currentCourseId || courses.value[0].id;
          await fetchAreas();
        }
      } catch (e) {
        console.error("Error fetching courses", e);
      }
    });

    const fetchAreas = async () => {
      if (!filters.courseId) return;
      try {
        const res = await axios.get(`/courses/${filters.courseId}/areas`);
        areas.value = res.data;
        if (areas.value.length > 0) {
          const match = areas.value.find((a) => a.id === props.currentAreaId);
          filters.areaId = match ? match.id : areas.value[0].id;
        }
      } catch (e) {
        console.error("Error fetching areas", e);
      }
    };

    const onCourseChange = () => {
      filters.areaId = null;
      areas.value = [];
      fetchAreas();
    };

    const searchLessons = async () => {
      if (!canSearch.value) return;
      isSearching.value = true;
      searchDone.value = false;
      try {
        const res = await axios.get(
          `/lessons?courseId=${filters.courseId}&areaId=${filters.areaId}&year=${filters.year}&periodId=${filters.periodId}&exist=true&type=${props.lessonType}`
        );
        lessons.value = res.data;
      } catch (e) {
        console.error("Error searching lessons", e);
        lessons.value = [];
      } finally {
        isSearching.value = false;
        searchDone.value = true;
      }
    };

    const selectLesson = (lesson) => {
      selectedLesson.value = lesson;
      form.topic = `${lesson.topic}`;
      step.value = "config";
    };

    const startImport = async () => {
      if (!form.topic?.trim() || !form.date || !selectedLesson.value) return;
      isImporting.value = true;

      try {
        statusMessage.value = "Creando nueva lección...";
        const lessonRes = await axios.post("/lessons", {
          date: form.date,
          topic: form.topic.trim(),
          courseId: props.currentCourseId,
          areaId: props.currentAreaId,
          periodId: Number(props.currentPeriodId),
          instituteId: Number(usuario.institute.id),
          year: props.currentYear,
          exist: true,
        });
        const newLessonId = lessonRes.data.id;
        const sourceId = selectedLesson.value.id;

        if (include.quizzes) {
          statusMessage.value = "Copiando cuestionarios...";
          const quizzesRes = await axios.get(
            `/lessons/${sourceId}/quizzes`,
            tokenHeader()
          );
          for (const quiz of quizzesRes.data) {
            const newQuizRes = await axios.post("/quizzes", {
              title: quiz.title,
              quizType: quiz.quizType,
              lessonId: newLessonId,
              instituteId: Number(usuario.institute.id),
              evaluationType: quiz.evaluationType,
              category: quiz.category,
            });
            const newQuizId = newQuizRes.data.id;
            const questionsRes = await axios.get(
              `/quizzes/${quiz.id}/questions`,
              tokenHeader()
            );
            if (questionsRes.data.length > 0) {
              const sourceQuestions = questionsRes.data.sort(
                (a, b) => a.id - b.id
              );
              const questions = sourceQuestions.map((q, index) => ({
                id: q.id,
                title: numerosOrdinales[index] || `Pregunta ${index + 1}`,
              }));
              await axios.post(`/quizzes/${newQuizId}/import-questions-mix`, {
                toQuizId: newQuizId,
                questions,
              });
            }
          }
        }

        if (include.materials) {
          statusMessage.value = "Copiando material de apoyo...";
          const materialsRes = await axios.get(
            `/materials?lessonId=${sourceId}`,
            tokenHeader()
          );
          for (const mat of materialsRes.data) {
            await axios.post(
              "/materials",
              {
                title: mat.title,
                type: mat.type || "PDF",
                lessonId: newLessonId,
                instituteId: Number(usuario.institute.id),
                exist: true,
                content: mat.content || "",
                url: mat.url || "",
              },
              tokenHeader()
            );
          }
        }

        if (include.activities) {
          statusMessage.value = "Copiando actividades...";
          const activitiesRes = await axios.get(
            `/activities?lessonId=${sourceId}`,
            tokenHeader()
          );
          if (activitiesRes.data.length > 0) {
            await axios.post(
              "/activities/import",
              {
                lessonId: newLessonId,
                sourceActivityIds: activitiesRes.data.map((a) => a.id),
              },
              tokenHeader()
            );
          }
        }

        modalController.dismiss({ imported: true });
      } catch (e) {
        statusMessage.value = "Error al importar lección";
        statusDetail.value =
          e.response?.data?.message || "Ocurrió un error inesperado al duplicar los datos.";
        isImporting.value = false;
      }
    };

    const cancel = () => {
      modalController.dismiss(null);
    };

    return {
      closeOutline,
      chevronForwardOutline,
      searchOutline,
      copyOutline,
      bookOutline,
      calendarOutline,
      checkmarkOutline,
      alertCircleOutline,
      step,
      courses,
      areas,
      years,
      periods,
      filters,
      lessons,
      isSearching,
      searchDone,
      selectedLesson,
      isImporting,
      statusMessage,
      statusDetail,
      form,
      include,
      canSearch,
      onCourseChange,
      searchLessons,
      selectLesson,
      startImport,
      cancel,
    };
  },
};
</script>

<style scoped>
/* ==========================================================================
   HOJA PRINCIPAL DEL MODAL (SHEET)
   ========================================================================== */
.qz-modal-sheet {
  height: 100%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  overflow: hidden;
  border-radius: 28px;
  box-sizing: border-box;
}

/* ==========================================================================
   1. CABECERA QUEEZY
   ========================================================================== */
.qz-modal-top-bar {
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  background: var(--qz-color-card-bg, #ffffff);
  flex-shrink: 0;
}

.qz-modal-header-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qz-modal-header-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.qz-modal-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-modal-desc {
  margin: 2px 0 0 0;
  font-size: 11.5px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-modal-close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--qz-color-purple-bg, #efeefc);
  border: 1px solid transparent;
  color: var(--qz-color-text-muted, #858494);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.qz-modal-close-btn:hover {
  background: var(--qz-color-purple-light, #e5e2fa);
  color: var(--qz-color-text-main, #0c092a);
}

/* ==========================================================================
   STEPPER DE PASOS
   ========================================================================== */
.qz-modal-stepper {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  background: var(--qz-color-purple-bg, #efeefc);
  border-bottom: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  gap: 10px;
  flex-shrink: 0;
}

.qz-step-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: var(--qz-radius-full, 9999px);
  background: transparent;
  color: var(--qz-color-text-muted, #858494);
  font-size: 12px;
  font-weight: 700;
  transition: all 0.2s ease;
}

.qz-step-pill.is-active {
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--ion-color-primary, #6a5ae0);
  box-shadow: 0 2px 6px rgba(106, 90, 224, 0.1);
}

.qz-step-pill.is-done {
  color: #53df83;
  cursor: pointer;
}

.qz-step-num {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(106, 90, 224, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
}

.qz-step-pill.is-active .qz-step-num {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
}

.qz-step-divider {
  flex: 1;
  height: 1px;
  background: rgba(106, 90, 224, 0.12);
}

/* ==========================================================================
   2. CUERPO SCROLLABLE
   ========================================================================== */
.qz-modal-body-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: var(--qz-color-purple-bg, #efeefc);
}

/* FILTROS */
.qz-filters-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 20px;
  padding: 16px;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.05);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.06));
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.qz-filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.qz-filter-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}

.qz-filter-label {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--qz-color-text-muted, #858494);
  margin-left: 2px;
}

.qz-select-input {
  width: 100%;
  min-height: 44px;
  background: var(--qz-color-purple-bg, #efeefc);
  border: 1.5px solid transparent;
  border-radius: 12px;
  --padding-start: 10px;
  --padding-end: 8px;
  --padding-top: 0;
  --padding-bottom: 0;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--qz-color-text-main, #0c092a);
  box-sizing: border-box;
  transition: all 0.2s ease;
}

.qz-select-input:hover,
.qz-select-input:focus {
  background: var(--qz-color-card-bg, #ffffff);
  border-color: var(--ion-color-primary, #6a5ae0);
  box-shadow: 0 0 0 3px rgba(106, 90, 224, 0.12);
}

.qz-search-action-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}

.qz-search-btn {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  border: none;
  border-radius: var(--qz-radius-full, 9999px);
  padding: 10px 22px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.28);
  transition: all 0.15s ease;
}

.qz-search-btn:hover:not(:disabled) {
  filter: brightness(1.05);
}

.qz-search-btn:active:not(:disabled) {
  transform: scale(0.96);
}

.qz-search-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* LISTA DE LECCIONES EN RESULTADOS */
.qz-list-header-caption {
  font-size: 12px;
  font-weight: 700;
  color: var(--qz-color-text-muted, #858494);
  margin: 0 0 8px 4px;
}

.qz-lesson-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-lesson-card-item {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 16px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
}

.qz-lesson-card-item:hover {
  border-color: var(--ion-color-primary, #6a5ae0);
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.1);
  transform: translateY(-1px);
}

.qz-card-icon-tag {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.qz-lesson-item-texts {
  flex: 1;
  min-width: 0;
}

.qz-lesson-item-title {
  margin: 0 0 3px 0;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-lesson-item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.qz-meta-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--qz-color-text-muted, #858494);
}

.qz-lesson-item-arrow {
  color: var(--qz-color-text-muted, #858494);
  font-size: 18px;
}

/* STATUS BOX */
.qz-status-box {
  padding: 32px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
  color: var(--qz-color-text-muted, #858494);
}

.qz-status-box--empty .qz-status-icon {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: var(--qz-color-card-bg, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #ffae33;
}

.qz-status-box h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-status-box p {
  margin: 0;
  font-size: 12px;
  max-width: 300px;
}

/* ==========================================================================
   CONFIGURACIÓN (PASO 2)
   ========================================================================== */
.qz-source-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 20px;
  padding: 14px 16px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.1));
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.05);
}

.qz-source-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.qz-source-tag {
  font-size: 10.5px;
  font-weight: 800;
  color: var(--ion-color-primary, #6a5ae0);
  letter-spacing: 0.5px;
}

.qz-change-source-btn {
  background: none;
  border: none;
  color: var(--qz-color-text-muted, #858494);
  font-size: 11.5px;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}

.qz-source-body {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qz-source-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.qz-source-title {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-source-date {
  margin: 2px 0 0 0;
  font-size: 11.5px;
  color: var(--qz-color-text-muted, #858494);
}

/* FORMULARIO DE NUEVA LECCIÓN */
.qz-config-form-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 20px;
  padding: 16px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.qz-form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.qz-field-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-text-input {
  width: 100%;
  box-sizing: border-box;
  background: var(--qz-color-purple-bg, #efeefc);
  border: 1.5px solid transparent;
  border-radius: 12px;
  padding: 10px 14px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--qz-color-text-main, #0c092a);
  outline: none;
  transition: all 0.2s ease;
}

.qz-text-input:focus {
  background: var(--qz-color-card-bg, #ffffff);
  border-color: var(--ion-color-primary, #6a5ae0);
  box-shadow: 0 0 0 3px rgba(106, 90, 224, 0.15);
}

/* OPCIONES DE INCLUSIÓN */
.qz-options-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 20px;
  padding: 16px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-options-section-label {
  font-size: 12px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
  margin-bottom: 4px;
}

.qz-includes-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-checkbox-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--qz-color-purple-bg, #efeefc);
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;
}

.qz-checkbox-row:hover {
  filter: brightness(0.98);
}

.qz-native-check {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.qz-checkbox-box {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 2px solid var(--qz-color-border, #ccc);
  background: var(--qz-color-card-bg, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.qz-native-check:checked + .qz-checkbox-box {
  background: var(--ion-color-primary, #6a5ae0);
  border-color: var(--ion-color-primary, #6a5ae0);
}

.qz-check-icon {
  color: #ffffff;
  font-size: 16px;
  opacity: 0;
  transform: scale(0.6);
  transition: all 0.15s ease;
}

.qz-native-check:checked + .qz-checkbox-box .qz-check-icon {
  opacity: 1;
  transform: scale(1);
}

.qz-checkbox-texts {
  display: flex;
  flex-direction: column;
}

.qz-row-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-row-desc {
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
}

/* PROGRESS NOTICE */
.qz-progress-notice {
  background: var(--qz-color-purple-light, #efeefc);
  border: 1px solid var(--ion-color-primary, #6a5ae0);
  border-radius: 14px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.qz-progress-msg {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-progress-sub {
  margin: 2px 0 0 0;
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
}

/* ==========================================================================
   3. FOOTER FIJO
   ========================================================================== */
.qz-modal-docked-footer {
  padding: 12px 20px;
  background: var(--qz-color-card-bg, #ffffff);
  border-top: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-shrink: 0;
}

.qz-footer-cancel-btn {
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
  border: none;
  border-radius: var(--qz-radius-full, 9999px);
  padding: 10px 18px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.qz-import-submit-btn {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  border: none;
  border-radius: var(--qz-radius-full, 9999px);
  padding: 10px 22px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.28);
  transition: all 0.15s ease;
}

.qz-import-submit-btn:hover:not(:disabled) {
  filter: brightness(1.05);
}

.qz-import-submit-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.qz-spinner-sm {
  width: 16px;
  height: 16px;
}

.qz-spinner-md {
  width: 24px;
  height: 24px;
}

/* ==========================================================================
   RESPONSIVE (PANTALLAS PEQUEÑAS)
   ========================================================================== */
@media (max-width: 600px) {
  .qz-modal-top-bar {
    padding: 12px 14px;
  }

  .qz-modal-header-icon {
    width: 34px;
    height: 34px;
    font-size: 18px;
  }

  .qz-modal-title {
    font-size: 14.5px;
  }

  .qz-modal-desc {
    font-size: 11px;
  }

  .qz-modal-stepper {
    padding: 8px 12px;
    gap: 6px;
  }

  .qz-step-pill {
    padding: 4px 8px;
    font-size: 11px;
    gap: 6px;
  }

  .qz-step-text {
    max-width: 110px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .qz-modal-body-scroll {
    padding: 12px;
  }

  .qz-filters-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .qz-modal-footer-sticky {
    padding: 10px 14px;
  }

  .qz-actions-group {
    width: 100%;
  }

  .qz-actions-group .qz-modal-btn {
    flex: 1;
    min-width: 0;
    padding: 10px 12px;
    font-size: 13px;
  }
}

@media (max-width: 400px) {
  .qz-modal-desc {
    display: none;
  }

  .qz-step-divider {
    display: none;
  }

  .qz-modal-footer-sticky {
    flex-direction: column;
    gap: 8px;
  }

  .qz-actions-group {
    flex-direction: column;
    width: 100%;
  }

  .qz-actions-group .qz-modal-btn {
    width: 100%;
  }
}

/* ==========================================================================
   MODO OSCURO (DARK MODE) COMPLETO Y ROBUSTO
   ========================================================================== */
@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-modal-sheet {
    background: #1d1838;
    color: #f7f7fd;
    border-color: rgba(255, 255, 255, 0.1);
  }
  body:not(.light) .qz-modal-top-bar {
    background: #231d42;
    border-bottom-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-modal-header-icon {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-modal-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-modal-close-btn {
    background: #28214b;
    color: #f7f7fd;
  }
  body:not(.light) .qz-modal-stepper {
    background: #120f24;
    border-bottom-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-step-pill.is-active {
    background: #231d42;
    color: #a39bf0;
  }
  body:not(.light) .qz-modal-body-scroll {
    background: #120f24;
  }
  body:not(.light) .qz-filters-card,
  body:not(.light) .qz-lesson-card-item,
  body:not(.light) .qz-source-card,
  body:not(.light) .qz-config-form-card,
  body:not(.light) .qz-options-card {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-lesson-item-title,
  body:not(.light) .qz-field-label,
  body:not(.light) .qz-source-title,
  body:not(.light) .qz-options-section-label,
  body:not(.light) .qz-row-title,
  body:not(.light) .qz-status-box h4 {
    color: #f7f7fd;
  }
  body:not(.light) .qz-card-icon-tag,
  body:not(.light) .qz-source-icon {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-text-input,
  body:not(.light) .qz-select-input {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.1);
    color: #f7f7fd;
  }
  body:not(.light) .qz-text-input:focus,
  body:not(.light) .qz-select-input:focus {
    background: #2a2254;
    border-color: #7c6ef2;
  }
  body:not(.light) .qz-checkbox-row {
    background: #231d42;
  }
  body:not(.light) .qz-checkbox-box {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.2);
  }
  body:not(.light) .qz-modal-docked-footer {
    background: #1d1838;
    border-top-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-footer-cancel-btn {
    background: #28214b;
    color: #f7f7fd;
  }
}

/* Selectores explícitos .dark, body.dark y html.dark */
:global(body.dark) .qz-modal-sheet,
:global(html.dark) .qz-modal-sheet,
:global(.dark) .qz-modal-sheet {
  background: #1d1838;
  color: #f7f7fd;
  border-color: rgba(255, 255, 255, 0.1);
}

:global(body.dark) .qz-modal-top-bar,
:global(html.dark) .qz-modal-top-bar,
:global(.dark) .qz-modal-top-bar {
  background: #231d42;
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-modal-header-icon,
:global(html.dark) .qz-modal-header-icon,
:global(.dark) .qz-modal-header-icon {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-modal-title,
:global(html.dark) .qz-modal-title,
:global(.dark) .qz-modal-title {
  color: #f7f7fd;
}

:global(body.dark) .qz-modal-close-btn,
:global(html.dark) .qz-modal-close-btn,
:global(.dark) .qz-modal-close-btn {
  background: #28214b;
  color: #f7f7fd;
}

:global(body.dark) .qz-modal-stepper,
:global(html.dark) .qz-modal-stepper,
:global(.dark) .qz-modal-stepper {
  background: #120f24;
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-step-pill.is-active,
:global(html.dark) .qz-step-pill.is-active,
:global(.dark) .qz-step-pill.is-active {
  background: #231d42;
  color: #a39bf0;
}

:global(body.dark) .qz-modal-body-scroll,
:global(html.dark) .qz-modal-body-scroll,
:global(.dark) .qz-modal-body-scroll {
  background: #120f24;
}

:global(body.dark) .qz-filters-card,
:global(body.dark) .qz-lesson-card-item,
:global(body.dark) .qz-source-card,
:global(body.dark) .qz-config-form-card,
:global(body.dark) .qz-options-card,
:global(html.dark) .qz-filters-card,
:global(html.dark) .qz-lesson-card-item,
:global(html.dark) .qz-source-card,
:global(html.dark) .qz-config-form-card,
:global(html.dark) .qz-options-card,
:global(.dark) .qz-filters-card,
:global(.dark) .qz-lesson-card-item,
:global(.dark) .qz-source-card,
:global(.dark) .qz-config-form-card,
:global(.dark) .qz-options-card {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-lesson-item-title,
:global(body.dark) .qz-field-label,
:global(body.dark) .qz-source-title,
:global(body.dark) .qz-options-section-label,
:global(body.dark) .qz-row-title,
:global(body.dark) .qz-status-box h4,
:global(html.dark) .qz-lesson-item-title,
:global(html.dark) .qz-field-label,
:global(html.dark) .qz-source-title,
:global(html.dark) .qz-options-section-label,
:global(html.dark) .qz-row-title,
:global(html.dark) .qz-status-box h4,
:global(.dark) .qz-lesson-item-title,
:global(.dark) .qz-field-label,
:global(.dark) .qz-source-title,
:global(.dark) .qz-options-section-label,
:global(.dark) .qz-row-title,
:global(.dark) .qz-status-box h4 {
  color: #f7f7fd;
}

:global(body.dark) .qz-card-icon-tag,
:global(body.dark) .qz-source-icon,
:global(html.dark) .qz-card-icon-tag,
:global(html.dark) .qz-source-icon,
:global(.dark) .qz-card-icon-tag,
:global(.dark) .qz-source-icon {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-text-input,
:global(body.dark) .qz-select-input,
:global(html.dark) .qz-text-input,
:global(html.dark) .qz-select-input,
:global(.dark) .qz-text-input,
:global(.dark) .qz-select-input {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.1);
  color: #f7f7fd;
}

:global(body.dark) .qz-text-input:focus,
:global(body.dark) .qz-select-input:focus,
:global(html.dark) .qz-text-input:focus,
:global(html.dark) .qz-select-input:focus,
:global(.dark) .qz-text-input:focus,
:global(.dark) .qz-select-input:focus {
  background: #2a2254;
  border-color: #7c6ef2;
}

:global(body.dark) .qz-checkbox-row,
:global(html.dark) .qz-checkbox-row,
:global(.dark) .qz-checkbox-row {
  background: #231d42;
}

:global(body.dark) .qz-checkbox-box,
:global(html.dark) .qz-checkbox-box,
:global(.dark) .qz-checkbox-box {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.2);
}

:global(body.dark) .qz-modal-docked-footer,
:global(html.dark) .qz-modal-docked-footer,
:global(.dark) .qz-modal-docked-footer {
  background: #1d1838;
  border-top-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-footer-cancel-btn,
:global(html.dark) .qz-footer-cancel-btn,
:global(.dark) .qz-footer-cancel-btn {
  background: #28214b;
  color: #f7f7fd;
}
</style>
