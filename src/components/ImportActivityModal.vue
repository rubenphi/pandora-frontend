<template>
  <div class="qz-modal-sheet">
    <!-- 1. Cabecera del Modal Queezy -->
    <div class="qz-modal-top-bar">
      <div class="qz-modal-header-info">
        <div class="qz-modal-header-icon">
          <ion-icon :icon="layersOutline"></ion-icon>
        </div>
        <div>
          <h2 class="qz-modal-title">Importar Actividades</h2>
          <p class="qz-modal-desc">
            Copia actividades y tareas desde otras lecciones registradas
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

    <!-- 2. Caja de Filtros -->
    <div class="qz-modal-filters-box">
      <div class="qz-filters-grid">
        <!-- Curso -->
        <div class="qz-filter-group">
          <label class="qz-filter-label">Curso</label>
          <ion-select
            v-model="selectedCourse"
            placeholder="Selecciona curso"
            class="qz-select-input"
            interface="popover"
            @ionChange="handleCourseChange($event.detail.value)"
          >
            <ion-select-option
              v-for="c in availableCourses"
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
            v-model="selectedArea"
            placeholder="Selecciona área"
            class="qz-select-input"
            interface="popover"
          >
            <ion-select-option
              v-for="a in availableAreas"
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
            v-model="selectedYear"
            placeholder="Selecciona año"
            class="qz-select-input"
            interface="popover"
          >
            <ion-select-option v-for="y in availableYears" :key="y" :value="y">
              {{ y }}
            </ion-select-option>
          </ion-select>
        </div>

        <!-- Periodo -->
        <div class="qz-filter-group">
          <label class="qz-filter-label">Periodo</label>
          <ion-select
            v-model="selectedPeriod"
            placeholder="Selecciona periodo"
            class="qz-select-input"
            interface="popover"
          >
            <ion-select-option
              v-for="p in availablePeriods"
              :key="p.id"
              :value="p.id"
            >
              {{ p.name }}
            </ion-select-option>
          </ion-select>
        </div>
      </div>

      <div class="qz-filter-actions">
        <button
          type="button"
          class="qz-search-pill-btn"
          :disabled="isLoadingLessons || !selectedCourse || !selectedArea"
          @click="performSearch()"
        >
          <ion-spinner
            v-if="isLoadingLessons"
            name="crescent"
            class="qz-spinner-sm"
          ></ion-spinner>
          <template v-else>
            <ion-icon :icon="searchOutline"></ion-icon>
            <span>Buscar Lecciones</span>
          </template>
        </button>
      </div>
    </div>

    <!-- 3. Contenido Scrollable con Resultados -->
    <div class="qz-modal-results-scroll">
      <!-- Loading -->
      <div v-if="isLoadingLessons" class="qz-status-box">
        <ion-spinner name="crescent" class="qz-spinner-md"></ion-spinner>
        <p>Buscando lecciones y actividades...</p>
      </div>

      <!-- Sin búsqueda aún -->
      <div
        v-else-if="!searchPerformed"
        class="qz-status-box qz-status-box--idle"
      >
        <div class="qz-status-icon">
          <ion-icon :icon="searchOutline"></ion-icon>
        </div>
        <h4>Explorar Actividades</h4>
        <p>
          Selecciona curso, área y periodo para ver las lecciones disponibles.
        </p>
      </div>

      <!-- Sin resultados -->
      <div
        v-else-if="searchPerformed && lessons.length === 0"
        class="qz-status-box qz-status-box--empty"
      >
        <div class="qz-status-icon">
          <ion-icon :icon="alertCircleOutline"></ion-icon>
        </div>
        <h4>Sin lecciones encontradas</h4>
        <p>
          No se encontraron lecciones registradas para los filtros
          seleccionados.
        </p>
      </div>

      <!-- Acordeón de Lecciones y Actividades -->
      <div v-else class="qz-lessons-accordion-group">
        <ion-accordion-group>
          <ion-accordion
            v-for="lesson in lessons"
            :key="lesson.id"
            :value="'lesson-' + lesson.id"
            class="qz-lesson-accordion"
          >
            <div
              slot="header"
              class="qz-lesson-acc-header"
              @click="handleLessonClick(lesson)"
            >
              <div class="qz-acc-title-wrap">
                <div class="qz-acc-icon">
                  <ion-icon :icon="bookOutline"></ion-icon>
                </div>
                <div>
                  <h4 class="qz-acc-lesson-topic">{{ lesson.topic }}</h4>
                  <span class="qz-acc-date">
                    {{ lesson.date ? lesson.date.substring(0, 10) : "" }}
                  </span>
                </div>
              </div>
              <span
                v-if="lesson.activities && lesson.activities.length > 0"
                class="qz-acc-badge"
              >
                {{ lesson.activities.length }}
                {{
                  lesson.activities.length === 1 ? "actividad" : "actividades"
                }}
              </span>
            </div>

            <div slot="content" class="qz-lesson-acc-content">
              <!-- Loading actividades -->
              <div v-if="lesson.isLoadingActivities" class="qz-sub-loading">
                <ion-spinner
                  name="crescent"
                  class="qz-spinner-sm"
                ></ion-spinner>
                <span>Cargando actividades...</span>
              </div>

              <!-- Lista de Actividades -->
              <div
                v-else-if="lesson.activities && lesson.activities.length > 0"
                class="qz-activities-list"
              >
                <!-- Seleccionar todas -->
                <div
                  class="qz-select-all-row"
                  @click="toggleSelectAll(lesson, !isAllSelected(lesson))"
                >
                  <ion-checkbox
                    :checked="isAllSelected(lesson)"
                    @click.stop
                    @ionChange="toggleSelectAll(lesson, $event.detail.checked)"
                  ></ion-checkbox>
                  <span class="qz-select-all-text"
                    >Seleccionar todas las actividades de esta lección</span
                  >
                </div>

                <!-- Fila de Actividad -->
                <div
                  v-for="activity in lesson.activities"
                  :key="activity.id"
                  class="qz-activity-select-row"
                  :class="{ 'is-selected': activity.selected }"
                  @click="activity.selected = !activity.selected"
                >
                  <ion-checkbox
                    v-model="activity.selected"
                    @click.stop
                  ></ion-checkbox>
                  <div class="qz-activity-info">
                    <h5 class="qz-activity-title">{{ activity.title }}</h5>
                    <div class="qz-activity-tags">
                      <span class="qz-tag-pill">
                        {{
                          activity.activityType === "group"
                            ? "Grupal"
                            : "Individual"
                        }}
                      </span>
                      <span
                        v-for="dim in activity.classifications || []"
                        :key="dim"
                        class="qz-tag-pill qz-tag--purple"
                      >
                        {{
                          dim === "knowledge"
                            ? "Saber"
                            : dim === "execution"
                            ? "Hacer"
                            : "Ser"
                        }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Sin actividades -->
              <div v-else class="qz-empty-notice">
                No hay actividades registradas en esta lección.
              </div>
            </div>
          </ion-accordion>
        </ion-accordion-group>
      </div>
    </div>

    <!-- 4. Footer Docked con Acción de Importar -->
    <div v-if="totalSelected > 0" class="qz-modal-docked-footer">
      <div class="qz-footer-count-badge">
        <span>
          {{ totalSelected }}
          {{
            totalSelected === 1
              ? "actividad seleccionada"
              : "actividades seleccionadas"
          }}
        </span>
      </div>

      <button
        type="button"
        class="qz-action-pill-btn qz-btn--primary"
        :disabled="isImporting"
        @click="importSelected"
      >
        <ion-spinner
          v-if="isImporting"
          name="crescent"
          class="qz-spinner-sm"
        ></ion-spinner>
        <template v-else>
          <ion-icon :icon="checkmarkOutline"></ion-icon>
          <span>Importar {{ totalSelected }} Actividades</span>
        </template>
      </button>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from "vue";
import {
  IonSelect,
  IonSelectOption,
  IonAccordionGroup,
  IonAccordion,
  modalController,
  IonCheckbox,
  IonSpinner,
  toastController,
} from "@ionic/vue";
import {
  closeOutline,
  searchOutline,
  checkmarkOutline,
  layersOutline,
  bookOutline,
  alertCircleOutline,
} from "ionicons/icons";
import axios from "axios";
import {
  tokenHeader,
  usuarioGet,
  selectedYear as selectedYearService,
} from "../globalService";

export default {
  name: "ImportActivityModal",
  components: {
    IonSelect,
    IonSelectOption,
    IonAccordionGroup,
    IonAccordion,
    IonCheckbox,
    IonSpinner,
  },
  props: {
    targetLessonId: {
      type: Number,
      required: true,
    },
  },
  setup(props) {
    const selectedCourse = ref(null);
    const availableCourses = ref([]);
    const selectedArea = ref(null);
    const availableAreas = ref([]);
    const selectedYear = ref(selectedYearService());
    const selectedPeriod = ref(null);
    const availableYears = ref([]);
    const availablePeriods = ref([]);
    const lessons = ref([]);
    const isLoadingLessons = ref(false);
    const searchPerformed = ref(false);
    const isImporting = ref(false);
    const usuario = ref(usuarioGet());

    const fetchAvailableYears = () => {
      const currentYear = selectedYearService();
      const years = [];
      for (let i = currentYear - 5; i <= currentYear + 1; i++) {
        years.push(i);
      }
      availableYears.value = years;
    };

    const fetchAvailablePeriods = async () => {
      try {
        const response = await axios.get("/periods", tokenHeader());
        availablePeriods.value = [
          { id: null, name: "Todos los Periodos" },
          ...response.data,
        ];
      } catch (error) {
        console.error("Error fetching periods:", error);
      }
    };

    const fetchAvailableCourses = async () => {
      try {
        const response = await axios.get(
          `/courses?instituteId=${usuario.value.institute.id}&exist=true`,
          tokenHeader(),
        );
        availableCourses.value = response.data;
        if (availableCourses.value.length > 0) {
          selectedCourse.value = availableCourses.value[0].id;
          fetchAreasForCourse();
        }
      } catch (error) {
        console.error("Error fetching courses:", error);
      }
    };

    const fetchAreasForCourse = async () => {
      if (!selectedCourse.value) {
        availableAreas.value = [];
        selectedArea.value = null;
        return;
      }
      try {
        const response = await axios.get(
          `/courses/${selectedCourse.value}/areas`,
          tokenHeader(),
        );
        availableAreas.value = response.data;
        if (availableAreas.value.length > 0) {
          selectedArea.value = availableAreas.value[0].id;
        } else {
          selectedArea.value = null;
        }
      } catch (error) {
        console.error(
          `Error fetching areas for course ${selectedCourse.value}:`,
          error,
        );
        availableAreas.value = [];
        selectedArea.value = null;
      }
    };

    const fetchLessons = async () => {
      if (!selectedYear.value || !selectedArea.value || !selectedCourse.value) {
        lessons.value = [];
        return;
      }

      isLoadingLessons.value = true;
      try {
        let url = `/lessons?courseId=${selectedCourse.value}&areaId=${selectedArea.value}&year=${selectedYear.value}&exist=true`;
        if (selectedPeriod.value !== null) {
          url += `&periodId=${selectedPeriod.value}`;
        }

        const response = await axios.get(url, tokenHeader());
        lessons.value = response.data
          .filter((lesson) => lesson.id !== props.targetLessonId)
          .map((lesson) => ({
            ...lesson,
            activities: [],
            isLoadingActivities: false,
            fetchedActivities: false,
          }));
      } catch (error) {
        console.error("Error fetching lessons:", error);
        lessons.value = [];
      } finally {
        isLoadingLessons.value = false;
      }
    };

    const handleLessonClick = async (lesson) => {
      if (!lesson.fetchedActivities) {
        lesson.isLoadingActivities = true;
        try {
          const response = await axios.get(
            `/activities?lessonId=${lesson.id}`,
            tokenHeader(),
          );
          lesson.activities = response.data.map((activity) => ({
            ...activity,
            selected: false,
          }));
          lesson.fetchedActivities = true;
        } catch (error) {
          console.error(
            `Error fetching activities for lesson ${lesson.id}:`,
            error,
          );
        } finally {
          lesson.isLoadingActivities = false;
        }
      }
    };

    const performSearch = () => {
      searchPerformed.value = true;
      fetchLessons();
    };

    const handleCourseChange = (courseId) => {
      selectedCourse.value = courseId;
      fetchAreasForCourse();
    };

    const isAllSelected = (lesson) => {
      if (!lesson.activities || lesson.activities.length === 0) return false;
      return lesson.activities.every((a) => a.selected);
    };

    const toggleSelectAll = (lesson, checked) => {
      if (lesson.activities) {
        lesson.activities.forEach((a) => (a.selected = checked));
      }
    };

    const totalSelected = computed(() => {
      let count = 0;
      lessons.value.forEach((lesson) => {
        if (lesson.activities) {
          count += lesson.activities.filter((a) => a.selected).length;
        }
      });
      return count;
    });

    const getSelectedActivities = () => {
      let selected = [];
      lessons.value.forEach((lesson) => {
        if (lesson.activities) {
          selected = selected.concat(
            lesson.activities.filter((a) => a.selected),
          );
        }
      });
      return selected;
    };

    const showToast = async (message, color) => {
      const toast = await toastController.create({
        message,
        duration: 2200,
        color,
      });
      toast.present();
    };

    const importSelected = async () => {
      const selected = getSelectedActivities();
      if (selected.length === 0) return;

      isImporting.value = true;
      try {
        await axios.post(
          "/activities/import",
          {
            lessonId: props.targetLessonId,
            sourceActivityIds: selected.map((a) => a.id),
          },
          tokenHeader(),
        );

        showToast("Actividades importadas correctamente", "success");
        modalController.dismiss({ imported: true });
      } catch (error) {
        console.error("Error importing activities:", error);
        showToast("Error al importar actividades", "danger");
      } finally {
        isImporting.value = false;
      }
    };

    const cancel = () => {
      modalController.dismiss(null);
    };

    onMounted(() => {
      fetchAvailableYears();
      fetchAvailablePeriods();
      fetchAvailableCourses();
    });

    return {
      selectedCourse,
      availableCourses,
      selectedArea,
      availableAreas,
      selectedYear,
      selectedPeriod,
      availableYears,
      availablePeriods,
      lessons,
      isLoadingLessons,
      searchPerformed,
      isImporting,
      performSearch,
      handleCourseChange,
      handleLessonClick,
      isAllSelected,
      toggleSelectAll,
      totalSelected,
      importSelected,
      cancel,
      closeOutline,
      searchOutline,
      checkmarkOutline,
      layersOutline,
      bookOutline,
      alertCircleOutline,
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
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  overflow: hidden;
  border-radius: 28px;
  box-sizing: border-box;
}

/* 1. Cabecera */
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

/* 2. Caja de Filtros */
.qz-modal-filters-box {
  padding: 14px 20px;
  background: var(--qz-color-purple-bg, #efeefc);
  border-bottom: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex-shrink: 0;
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
  background: var(--qz-color-card-bg, #ffffff);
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
  border-color: var(--ion-color-primary, #6a5ae0);
  box-shadow: 0 0 0 3px rgba(106, 90, 224, 0.12);
}

.qz-filter-actions {
  display: flex;
  justify-content: flex-end;
}

.qz-search-pill-btn {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  border: none;
  border-radius: var(--qz-radius-full, 9999px);
  padding: 8px 18px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 12.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  outline: none;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.25);
  transition: transform 0.15s ease, filter 0.15s ease;
}

.qz-search-pill-btn:hover:not(:disabled) {
  filter: brightness(1.05);
}

.qz-search-pill-btn:active:not(:disabled) {
  transform: scale(0.96);
}

.qz-search-pill-btn:disabled {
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

/* 3. Contenido Scrollable con Resultados */
.qz-modal-results-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
  background: var(--qz-color-purple-bg, #efeefc);
}

/* Estados Vacíos / Idle */
.qz-status-box {
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
  color: var(--qz-color-text-muted, #858494);
}

.qz-status-box .qz-status-icon {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: var(--qz-color-card-bg, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: var(--ion-color-primary, #6a5ae0);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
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

/* Acordeón de Lecciones */
.qz-lessons-accordion-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qz-lesson-accordion {
  border-radius: 16px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.12));
  background: var(--qz-color-card-bg, #ffffff);
  overflow: hidden;
  margin-bottom: 10px;
}

.qz-lesson-acc-header {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--qz-color-card-bg, #ffffff);
  cursor: pointer;
}

.qz-acc-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.qz-acc-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.qz-acc-lesson-topic {
  margin: 0;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-acc-date {
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-acc-badge {
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  border-radius: var(--qz-radius-full, 9999px);
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.qz-lesson-acc-content {
  padding: 10px 14px 14px 14px;
  background: var(--qz-color-card-bg, #ffffff);
}

.qz-sub-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-activities-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-select-all-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--qz-color-purple-bg, #efeefc);
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-activity-select-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  cursor: pointer;
  transition: all 0.15s ease;
}

.qz-activity-select-row:hover {
  border-color: var(--ion-color-primary, #6a5ae0);
}

.qz-activity-select-row.is-selected {
  background: var(--qz-color-purple-light, rgba(106, 90, 224, 0.08));
  border-color: var(--ion-color-primary, #6a5ae0);
}

.qz-activity-info {
  flex: 1;
}

.qz-activity-title {
  margin: 0 0 3px 0;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-activity-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.qz-tag-pill {
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: var(--qz-radius-full, 9999px);
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-text-muted, #858494);
}

.qz-tag--purple {
  color: var(--ion-color-primary, #6a5ae0);
  background: rgba(106, 90, 224, 0.1);
}

.qz-empty-notice {
  padding: 12px;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
  text-align: center;
}

/* 4. Footer Docked */
.qz-modal-docked-footer {
  padding: 12px 20px;
  background: var(--qz-color-card-bg, #ffffff);
  border-top: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 -4px 16px rgba(106, 90, 224, 0.08);
  flex-shrink: 0;
}

.qz-footer-count-badge {
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  border-radius: var(--qz-radius-full, 9999px);
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 700;
}

.qz-action-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: var(--qz-radius-full, 9999px);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  border: none;
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.25);
  transition: all 0.15s ease;
  outline: none;
}

.qz-action-pill-btn:hover:not(:disabled) {
  filter: brightness(1.05);
}

.qz-action-pill-btn:active:not(:disabled) {
  transform: scale(0.96);
}

.qz-action-pill-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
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

  .qz-modal-filters-box {
    padding: 12px 14px;
  }

  .qz-filters-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .qz-modal-body-scroll {
    padding: 12px;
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
   MODO OSCURO (DARK MODE) COMPLETO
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
  body:not(.light) .qz-modal-filters-box {
    background: #120f24;
    border-bottom-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-select-input {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.1);
    color: #f7f7fd;
  }
  body:not(.light) .qz-select-input:focus {
    background: #2a2254;
    border-color: #7c6ef2;
  }
  body:not(.light) .qz-modal-results-scroll {
    background: #120f24;
  }
  body:not(.light) .qz-status-box .qz-status-icon {
    background: #1d1838;
    color: #a39bf0;
  }
  body:not(.light) .qz-status-box h4 {
    color: #f7f7fd;
  }
  body:not(.light) .qz-lesson-accordion {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-lesson-acc-header {
    background: #231d42;
  }
  body:not(.light) .qz-acc-icon {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-acc-lesson-topic {
    color: #f7f7fd;
  }
  body:not(.light) .qz-acc-badge {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-lesson-acc-content {
    background: #1d1838;
  }
  body:not(.light) .qz-select-all-row {
    background: #231d42;
    color: #f7f7fd;
  }
  body:not(.light) .qz-activity-select-row {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-activity-select-row.is-selected {
    background: #2c2556;
    border-color: #7c6ef2;
  }
  body:not(.light) .qz-activity-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-modal-docked-footer {
    background: #1d1838;
    border-top-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-footer-count-badge {
    background: #28214b;
    color: #a39bf0;
  }
}

/* Selectores explícitos body.dark, html.dark y .dark */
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

:global(body.dark) .qz-modal-filters-box,
:global(html.dark) .qz-modal-filters-box,
:global(.dark) .qz-modal-filters-box {
  background: #120f24;
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-select-input,
:global(html.dark) .qz-select-input,
:global(.dark) .qz-select-input {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.1);
  color: #f7f7fd;
}

:global(body.dark) .qz-select-input:focus,
:global(html.dark) .qz-select-input:focus,
:global(.dark) .qz-select-input:focus {
  background: #2a2254;
  border-color: #7c6ef2;
}

:global(body.dark) .qz-modal-results-scroll,
:global(html.dark) .qz-modal-results-scroll,
:global(.dark) .qz-modal-results-scroll {
  background: #120f24;
}

:global(body.dark) .qz-status-box .qz-status-icon,
:global(html.dark) .qz-status-box .qz-status-icon,
:global(.dark) .qz-status-box .qz-status-icon {
  background: #1d1838;
  color: #a39bf0;
}

:global(body.dark) .qz-status-box h4,
:global(html.dark) .qz-status-box h4,
:global(.dark) .qz-status-box h4 {
  color: #f7f7fd;
}

:global(body.dark) .qz-lesson-accordion,
:global(html.dark) .qz-lesson-accordion,
:global(.dark) .qz-lesson-accordion {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-lesson-acc-header,
:global(html.dark) .qz-lesson-acc-header,
:global(.dark) .qz-lesson-acc-header {
  background: #231d42;
}

:global(body.dark) .qz-acc-icon,
:global(html.dark) .qz-acc-icon,
:global(.dark) .qz-acc-icon {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-acc-lesson-topic,
:global(html.dark) .qz-acc-lesson-topic,
:global(.dark) .qz-acc-lesson-topic {
  color: #f7f7fd;
}

:global(body.dark) .qz-acc-badge,
:global(html.dark) .qz-acc-badge,
:global(.dark) .qz-acc-badge {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-lesson-acc-content,
:global(html.dark) .qz-lesson-acc-content,
:global(.dark) .qz-lesson-acc-content {
  background: #1d1838;
}

:global(body.dark) .qz-select-all-row,
:global(html.dark) .qz-select-all-row,
:global(.dark) .qz-select-all-row {
  background: #231d42;
  color: #f7f7fd;
}

:global(body.dark) .qz-activity-select-row,
:global(html.dark) .qz-activity-select-row,
:global(.dark) .qz-activity-select-row {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-activity-select-row.is-selected,
:global(html.dark) .qz-activity-select-row.is-selected,
:global(.dark) .qz-activity-select-row.is-selected {
  background: #2c2556;
  border-color: #7c6ef2;
}

:global(body.dark) .qz-activity-title,
:global(html.dark) .qz-activity-title,
:global(.dark) .qz-activity-title {
  color: #f7f7fd;
}

:global(body.dark) .qz-modal-docked-footer,
:global(html.dark) .qz-modal-docked-footer,
:global(.dark) .qz-modal-docked-footer {
  background: #1d1838;
  border-top-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-footer-count-badge,
:global(html.dark) .qz-footer-count-badge,
:global(.dark) .qz-footer-count-badge {
  background: #28214b;
  color: #a39bf0;
}
</style>
