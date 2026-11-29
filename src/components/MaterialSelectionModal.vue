<template>
  <div class="qz-modal-sheet">
    <!-- 1. Cabecera del Modal Queezy -->
    <div class="qz-modal-top-bar">
      <div class="qz-modal-header-info">
        <div class="qz-modal-header-icon">
          <ion-icon :icon="attachOutline"></ion-icon>
        </div>
        <div>
          <h2 class="qz-modal-title">Seleccionar Material</h2>
          <p class="qz-modal-desc">
            Reutiliza guías, enlaces o archivos de lecciones anteriores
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
            @ionChange="handleAreaChange($event.detail.value)"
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
            <ion-select-option
              v-for="y in availableYears"
              :key="y"
              :value="y"
            >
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
          <ion-spinner v-if="isLoadingLessons" name="crescent" class="qz-spinner-sm"></ion-spinner>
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
        <p>Buscando lecciones registradas...</p>
      </div>

      <!-- Sin búsqueda aún -->
      <div v-else-if="!searchPerformed" class="qz-status-box qz-status-box--idle">
        <div class="qz-status-icon">
          <ion-icon :icon="searchOutline"></ion-icon>
        </div>
        <h4>Explorar Materiales</h4>
        <p>Configura los filtros superiores y presiona "Buscar Lecciones".</p>
      </div>

      <!-- Sin resultados -->
      <div v-else-if="searchPerformed && lessons.length === 0" class="qz-status-box qz-status-box--empty">
        <div class="qz-status-icon">
          <ion-icon :icon="alertCircleOutline"></ion-icon>
        </div>
        <h4>Sin lecciones encontradas</h4>
        <p>No se encontraron lecciones registradas para estos criterios.</p>
      </div>

      <!-- Acordeón de Lecciones y Materiales -->
      <div v-else class="qz-lessons-accordion-group">
        <ion-accordion-group
          :value="expandedLessonId"
          @ionChange="handleAccordionGroupChange($event.detail.value)"
        >
          <ion-accordion
            v-for="lesson in lessons"
            :key="lesson.id"
            :value="lesson.id"
            class="qz-lesson-accordion"
          >
            <div
              slot="header"
              class="qz-lesson-acc-header"
              @click="handleLessonClick(lesson.id)"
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
              <span v-if="lesson.materials && lesson.materials.length > 0" class="qz-acc-badge">
                {{ lesson.materials.length }} {{ lesson.materials.length === 1 ? 'material' : 'materiales' }}
              </span>
            </div>

            <div slot="content" class="qz-lesson-acc-content">
              <!-- Loading materiales -->
              <div
                v-if="isLoadingMaterials && expandedLessonId === lesson.id"
                class="qz-sub-loading"
              >
                <ion-spinner name="crescent" class="qz-spinner-sm"></ion-spinner>
                <span>Cargando materiales...</span>
              </div>

              <!-- Lista de Materiales -->
              <div
                v-else-if="lesson.materials && lesson.materials.length > 0"
                class="qz-materials-list"
              >
                <div
                  v-for="mat in lesson.materials"
                  :key="mat.id"
                  class="qz-material-select-card"
                  @click="selectMaterial(mat)"
                >
                  <div class="qz-mat-icon-tag" :class="'qz-mat--' + (mat.type ? mat.type.toLowerCase() : 'pdf')">
                    <ion-icon :icon="getMaterialIcon(mat.type)"></ion-icon>
                  </div>
                  <div class="qz-mat-info">
                    <h5 class="qz-mat-title">{{ mat.title }}</h5>
                    <span class="qz-mat-type-pill">{{ mat.type || 'DOCUMENTO' }}</span>
                  </div>
                  <button type="button" class="qz-mat-pick-btn">
                    <span>Elegir</span>
                    <ion-icon :icon="chevronForwardOutline"></ion-icon>
                  </button>
                </div>
              </div>

              <!-- Sin materiales -->
              <div v-else class="qz-empty-notice">
                No hay materiales adjuntos en esta lección.
              </div>
            </div>
          </ion-accordion>
        </ion-accordion-group>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";
import {
  IonSelect,
  IonSelectOption,
  IonAccordionGroup,
  IonAccordion,
  modalController,
  IonSpinner,
  IonIcon,
} from "@ionic/vue";
import {
  closeOutline,
  searchOutline,
  attachOutline,
  bookOutline,
  chevronForwardOutline,
  documentTextOutline,
  videocamOutline,
  imageOutline,
  volumeHighOutline,
  alertCircleOutline,
} from "ionicons/icons";
import axios from "axios";
import {
  tokenHeader,
  usuarioGet,
  selectedYear as selectedYearService,
} from "../globalService";

export default {
  name: "MaterialSelectionModal",
  props: {
    area: {
      type: [String, Number],
      required: true,
    },
  },
  components: {
    IonSelect,
    IonSelectOption,
    IonAccordionGroup,
    IonAccordion,
    IonSpinner,
    IonIcon,
  },
  setup(props) {
    const selectedCourse = ref(null);
    const availableCourses = ref([]);
    const selectedArea = ref(props.area);
    const availableAreas = ref([]);
    const selectedYear = ref(selectedYearService());
    const selectedPeriod = ref(null);
    const availableYears = ref([]);
    const availablePeriods = ref([]);
    const lessons = ref([]);
    const isLoadingLessons = ref(false);
    const isLoadingMaterials = ref(false);
    const expandedLessonId = ref(null);
    const searchPerformed = ref(false);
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
          tokenHeader()
        );
        availableCourses.value = response.data;
        if (availableCourses.value.length > 0 && !selectedCourse.value) {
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
          tokenHeader()
        );
        availableAreas.value = response.data;
        if (
          props.area &&
          availableAreas.value.some((area) => area.id === props.area)
        ) {
          selectedArea.value = props.area;
        } else if (availableAreas.value.length > 0) {
          selectedArea.value = availableAreas.value[0].id;
        } else {
          selectedArea.value = null;
        }
      } catch (error) {
        console.error(
          `Error fetching areas for course ${selectedCourse.value}:`,
          error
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
        lessons.value = response.data.map((lesson) => ({
          ...lesson,
          materials: [],
        }));
      } catch (error) {
        console.error("Error fetching lessons:", error);
        lessons.value = [];
      } finally {
        isLoadingLessons.value = false;
      }
    };

    const fetchMaterialsForLesson = async (lessonId) => {
      isLoadingMaterials.value = true;
      try {
        const response = await axios.get(
          `/materials?lessonId=${lessonId}`,
          tokenHeader()
        );
        const lessonIndex = lessons.value.findIndex((l) => l.id === lessonId);
        if (lessonIndex !== -1) {
          lessons.value[lessonIndex].materials = response.data.sort((a, b) => {
            if (a.createdAt && b.createdAt) {
              return new Date(a.createdAt) - new Date(b.createdAt);
            }
            return (a.id || 0) - (b.id || 0);
          });
        }
      } catch (error) {
        console.error(
          `Error fetching materials for lesson ${lessonId}:`,
          error
        );
      } finally {
        isLoadingMaterials.value = false;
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

    const handleAreaChange = (areaId) => {
      selectedArea.value = areaId;
    };

    const handleLessonClick = async (lessonId) => {
      if (expandedLessonId.value === lessonId) {
        expandedLessonId.value = null;
      } else {
        expandedLessonId.value = lessonId;
        await fetchMaterialsForLesson(lessonId);
      }
    };

    const handleAccordionGroupChange = (value) => {
      if (Array.isArray(value)) {
        expandedLessonId.value = value.length > 0 ? value[0] : null;
      } else {
        expandedLessonId.value = value;
      }
    };

    const selectMaterial = (material) => {
      modalController.dismiss(material);
    };

    const cancel = () => {
      modalController.dismiss(null);
    };

    const getMaterialIcon = (type) => {
      switch ((type || "").toUpperCase()) {
        case "VIDEO":
          return videocamOutline;
        case "IMAGE":
          return imageOutline;
        case "AUDIO":
          return volumeHighOutline;
        default:
          return documentTextOutline;
      }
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
      isLoadingMaterials,
      expandedLessonId,
      searchPerformed,
      performSearch,
      handleCourseChange,
      handleAreaChange,
      handleLessonClick,
      handleAccordionGroupChange,
      selectMaterial,
      cancel,
      getMaterialIcon,
      closeOutline,
      searchOutline,
      attachOutline,
      bookOutline,
      chevronForwardOutline,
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

/* Estados */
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

.qz-materials-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-material-select-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 14px;
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  cursor: pointer;
  transition: all 0.15s ease;
}

.qz-material-select-card:hover {
  border-color: var(--ion-color-primary, #6a5ae0);
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.1);
  transform: translateY(-1px);
}

.qz-mat-icon-tag {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-mat--pdf {
  background: rgba(255, 86, 86, 0.12);
  color: #ff5656;
}

.qz-mat--video {
  background: rgba(112, 214, 245, 0.16);
  color: #0582ca;
}

.qz-mat--audio {
  background: rgba(255, 174, 51, 0.16);
  color: #e59800;
}

.qz-mat--image {
  background: rgba(83, 223, 131, 0.16);
  color: #2ea85c;
}

.qz-mat-info {
  flex: 1;
  min-width: 0;
}

.qz-mat-title {
  margin: 0 0 3px 0;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qz-mat-type-pill {
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-text-muted, #858494);
}

.qz-mat-pick-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  border: none;
  border-radius: var(--qz-radius-full, 9999px);
  padding: 6px 12px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.qz-material-select-card:hover .qz-mat-pick-btn {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
}

.qz-empty-notice {
  padding: 12px;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
  text-align: center;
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

  .qz-material-select-card {
    padding: 10px 12px;
  }

  .qz-modal-footer-sticky {
    padding: 10px 14px;
  }

  .qz-modal-footer-sticky .qz-modal-btn {
    width: 100%;
    padding: 10px 14px;
    font-size: 13px;
  }
}

@media (max-width: 400px) {
  .qz-modal-desc {
    display: none;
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
  body:not(.light) .qz-material-select-card {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-mat-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-mat-pick-btn {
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

:global(body.dark) .qz-material-select-card,
:global(html.dark) .qz-material-select-card,
:global(.dark) .qz-material-select-card {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-mat-title,
:global(html.dark) .qz-mat-title,
:global(.dark) .qz-mat-title {
  color: #f7f7fd;
}

:global(body.dark) .qz-mat-pick-btn,
:global(html.dark) .qz-mat-pick-btn,
:global(.dark) .qz-mat-pick-btn {
  background: #28214b;
  color: #a39bf0;
}
</style>
