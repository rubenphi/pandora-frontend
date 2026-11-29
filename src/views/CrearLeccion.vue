<template>
  <ion-page class="ion-page qz-lesson-page">
    <ion-content :fullscreen="true" class="qz-lesson-content">
      <div class="qz-page-container">
        <!-- 1. Barra Superior de Navegación -->
        <header class="qz-top-bar">
          <button
            type="button"
            class="qz-circle-btn"
            title="Regresar a lecciones"
            @click="handleBack"
          >
            <ion-icon :icon="arrowBackOutline"></ion-icon>
          </button>

          <h1 class="qz-top-title">
            {{ id ? "Editar Lección" : "Nueva Lección" }}
          </h1>

          <div class="qz-top-actions">
            <!-- Botón de Borrar / Recuperar si estamos editando -->
            <button
              v-if="id && cuestionario.exist === true"
              type="button"
              class="qz-circle-btn qz-btn--delete"
              title="Eliminar lección"
              @click="confirmarBorrado(false)"
            >
              <ion-icon :icon="trashOutline"></ion-icon>
            </button>
            <button
              v-else-if="id && cuestionario.exist === false"
              type="button"
              class="qz-circle-btn qz-btn--restore"
              title="Recuperar lección"
              @click="confirmarBorrado(true)"
            >
              <ion-icon :icon="refreshOutline"></ion-icon>
            </button>
            <div v-else class="qz-placeholder-btn"></div>
          </div>
        </header>

        <!-- 2. Tarjeta de Contexto Académico -->
        <div v-if="contextInfo" class="qz-context-card">
          <div class="qz-context-icon">
            <ion-icon :icon="schoolOutline"></ion-icon>
          </div>
          <div class="qz-context-info">
            <span class="qz-context-pre">CONTEXTO ACADÉMICO</span>
            <h2 class="qz-context-title">
              {{ contextInfo.courseName }}
              <template v-if="contextInfo.areaName">
                · {{ contextInfo.areaName }}</template
              >
            </h2>
            <div class="qz-context-badges">
              <span v-if="contextInfo.periodName" class="qz-badge-pill">
                {{ contextInfo.periodName }}
              </span>
              <span v-if="cuestionario.year" class="qz-badge-pill">
                Año {{ cuestionario.year }}
              </span>
              <span
                v-if="id && cuestionario.exist === false"
                class="qz-badge-pill qz-badge-danger"
              >
                Inactiva / Eliminada
              </span>
            </div>
          </div>
        </div>

        <!-- 3. Formulario Queezy -->
        <form class="qz-form-container" @submit.prevent="crearCuestionario">
          <!-- Banner de Error si existe -->
          <div v-if="error.estatus === 1" class="qz-error-banner">
            <ion-icon :icon="alertCircleOutline"></ion-icon>
            <span>{{ error.data }}</span>
          </div>

          <!-- CAMPO 1: Tema de la Lección -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--purple">
                <ion-icon :icon="bookOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Tema de la Lección</label>
                <p class="qz-field-desc">
                  Nombre descriptivo o eje temático a trabajar en clase
                </p>
              </div>
            </div>
            <div class="qz-input-wrap">
              <input
                type="text"
                v-model="cuestionario.topic"
                placeholder="Ej. Introducción a la Genética y Leyes de Mendel"
                class="qz-text-input"
                required
              />
            </div>
          </div>

          <!-- CAMPO 2: Fecha de la Lección -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--coral">
                <ion-icon :icon="calendarOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Fecha Programada</label>
                <p class="qz-field-desc">
                  Día en el que se dictará o asignará esta lección
                </p>
              </div>
            </div>
            <div class="qz-input-wrap">
              <input
                type="date"
                v-model="cuestionario.date"
                class="qz-text-input qz-date-input"
                required
              />
            </div>
          </div>

          <!-- CAMPO 3: Periodo Académico -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--gold">
                <ion-icon :icon="timeOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Periodo Académico</label>
                <p class="qz-field-desc">
                  Periodo al que pertenece la evaluación y seguimiento
                </p>
              </div>
            </div>
            <div class="qz-input-wrap">
              <ion-select
                v-model="cuestionario.periodId"
                placeholder="Selecciona el periodo"
                class="qz-text-input qz-select-input"
                interface="popover"
              >
                <ion-select-option
                  v-for="periodo in periodos"
                  :key="periodo.id"
                  :value="periodo.id"
                >
                  {{ periodo.name }}
                </ion-select-option>
              </ion-select>
            </div>
          </div>

          <!-- BOTÓN DE ACCIÓN FINAL -->
          <div class="qz-actions-footer">
            <button type="submit" class="qz-submit-btn" :disabled="isSaving">
              <ion-spinner
                v-if="isSaving"
                name="crescent"
                class="qz-btn-spinner"
              ></ion-spinner>
              <template v-else>
                <ion-icon :icon="checkmarkOutline"></ion-icon>
                <span>{{ id ? "Guardar Cambios" : "Crear Lección" }}</span>
              </template>
            </button>
          </div>
        </form>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import axios from "axios";
import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import router from "../router";
import {
  usuarioGet,
  tokenHeader,
  periodosGet,
  selectedYear,
} from "../globalService";
import {
  onIonViewWillEnter,
  IonPage,
  IonContent,
  IonIcon,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  alertController,
} from "@ionic/vue";
import {
  arrowBackOutline,
  checkmarkOutline,
  trashOutline,
  refreshOutline,
  bookOutline,
  calendarOutline,
  timeOutline,
  schoolOutline,
  alertCircleOutline,
} from "ionicons/icons";

export default {
  name: "CrearLeccion",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonSpinner,
  },
  setup() {
    const mroute = useRoute();
    const { curso, area, year, id } = mroute.params;

    const periodos = ref([]);
    const periodoSelected = ref();
    const isSaving = ref(false);

    const cuestionario = ref({
      date: "",
      topic: "",
      courseId: curso ? parseInt(curso, 10) : 0,
      areaId: area ? parseInt(area, 10) : 0,
      periodId: null,
      year: year ? parseInt(year, 10) : selectedYear(),
      instituteId: null,
      exist: true,
    });

    const lessonMeta = ref({
      courseName: "",
      areaName: "",
    });

    const error = ref({
      estatus: 0,
      data: "",
    });

    const usuario = ref();

    const contextInfo = computed(() => {
      const pId = cuestionario.value.periodId || periodoSelected.value;
      const foundPeriod = (periodos.value || []).find((p) => p.id == pId);
      return {
        courseName:
          lessonMeta.value.courseName || (curso ? `Curso #${curso}` : "Curso"),
        areaName: lessonMeta.value.areaName || (area ? `Área #${area}` : ""),
        periodName: foundPeriod
          ? foundPeriod.name
          : pId
          ? `Periodo ${pId}`
          : "",
      };
    });

    const backUrl = computed(() => {
      if (id && cuestionario.value.courseId) {
        return `/lecciones/${cuestionario.value.courseId}/${cuestionario.value.areaId}/${cuestionario.value.periodId}/${cuestionario.value.year}`;
      }
      return `/lecciones/${curso}/${area}/${
        periodoSelected.value || cuestionario.value.periodId
      }/${year || cuestionario.value.year}`;
    });

    const handleBack = () => {
      router.push(backUrl.value);
    };

    onIonViewWillEnter(async () => {
      periodoSelected.value = JSON.parse(
        localStorage.getItem("periodoSelected"),
      );
      usuario.value = usuarioGet();
      periodos.value = periodosGet() || [];
      tokenHeader();

      if (id != undefined) {
        try {
          const response = await axios.get("/lessons/" + id);
          cuestionario.value.date = response.data.date
            ? response.data.date.substring(0, 10)
            : "";
          cuestionario.value.topic = response.data.topic || "";
          cuestionario.value.periodId =
            response.data.period?.id ?? response.data.periodId;
          cuestionario.value.courseId =
            response.data.course?.id ?? response.data.courseId;
          cuestionario.value.areaId =
            response.data.area?.id ?? response.data.areaId;
          cuestionario.value.instituteId =
            response.data.institute?.id ?? response.data.instituteId;
          cuestionario.value.year = response.data.year;
          cuestionario.value.exist = response.data.exist !== false;

          lessonMeta.value.courseName = response.data.course?.name || "";
          lessonMeta.value.areaName = response.data.area?.name || "";
        } catch (err) {
          console.error("Error al cargar lección:", err);
          error.value.estatus = 1;
          error.value.data = "No se pudo cargar la información de la lección.";
        }
      } else if (curso != undefined && area != undefined) {
        cuestionario.value = {
          date: new Date().toISOString().substring(0, 10),
          topic: "",
          courseId: parseInt(curso, 10),
          year: year ? parseInt(year, 10) : selectedYear(),
          areaId: parseInt(area, 10),
          periodId: periodoSelected.value || (periodos.value[0]?.id ?? null),
          instituteId: usuario.value?.institute?.id ?? null,
          exist: true,
        };
      }
    });

    const confirmarBorrado = async (nuevoEstado) => {
      const alert = await alertController.create({
        header: nuevoEstado ? "Recuperar Lección" : "Eliminar Lección",
        message: nuevoEstado
          ? "¿Deseas reactivar esta lección para que vuelva a estar visible?"
          : "¿Estás seguro de que deseas eliminar esta lección?",
        buttons: [
          {
            text: "Cancelar",
            role: "cancel",
          },
          {
            text: nuevoEstado ? "Recuperar" : "Eliminar",
            role: nuevoEstado ? undefined : "destructive",
            handler: () => {
              borrarCuestionario(nuevoEstado);
            },
          },
        ],
      });
      await alert.present();
    };

    const borrarCuestionario = async (valor) => {
      cuestionario.value.exist = valor;
      await crearCuestionario();
    };

    const crearCuestionario = async () => {
      if (!cuestionario.value.date || !cuestionario.value.topic?.trim()) {
        error.value.estatus = 1;
        error.value.data =
          "Debe seleccionar una fecha y añadir el tema de la lección";
        return;
      }

      error.value.estatus = 0;
      error.value.data = "";
      isSaving.value = true;

      try {
        if (curso != undefined && !id) {
          cuestionario.value.courseId = parseInt(curso, 10);
          cuestionario.value.areaId = parseInt(area, 10);
          cuestionario.value.instituteId = parseInt(
            usuario.value?.institute?.id || 1,
            10,
          );

          if (cuestionario.value.date) {
            const parsedYear = new Date(
              cuestionario.value.date + "T00:00:00",
            ).getFullYear();
            cuestionario.value.year = !isNaN(parsedYear)
              ? parsedYear
              : selectedYear();
          } else {
            cuestionario.value.year = selectedYear();
          }

          const response = await axios.post("/lessons", cuestionario.value);
          localStorage.setItem(
            "error",
            response.data?.message || "Lección creada con éxito",
          );

          router.push(
            "/lecciones/" +
              curso +
              "/" +
              area +
              "/" +
              (cuestionario.value.periodId || periodoSelected.value) +
              "/" +
              cuestionario.value.year,
          );
        } else if (id != undefined) {
          if (cuestionario.value.date) {
            const parsedYear = new Date(
              cuestionario.value.date + "T00:00:00",
            ).getFullYear();
            if (!isNaN(parsedYear)) {
              cuestionario.value.year = parsedYear;
            }
          }

          const response = await axios.patch(
            "/lessons/" + id,
            cuestionario.value,
          );
          localStorage.setItem("lessonSelected", JSON.stringify(response.data));
          localStorage.setItem(
            "error",
            response.data?.message || "Lección actualizada con éxito",
          );

          if (cuestionario.value.exist === true) {
            router.push(
              "/lecciones/" +
                cuestionario.value.courseId +
                "/" +
                cuestionario.value.areaId +
                "/" +
                cuestionario.value.periodId +
                "/" +
                cuestionario.value.year,
            );
          } else {
            router.push(backUrl.value);
          }
        }
      } catch (err) {
        console.error("Error al guardar lección:", err);
        error.value.estatus = 1;
        error.value.data =
          err.response?.data?.message ||
          "Error: no se pudo guardar la lección. Revisa los datos e intenta de nuevo.";
      } finally {
        isSaving.value = false;
      }
    };

    return {
      id,
      curso,
      area,
      year,
      cuestionario,
      periodos,
      error,
      isSaving,
      contextInfo,
      handleBack,
      crearCuestionario,
      confirmarBorrado,
      arrowBackOutline,
      checkmarkOutline,
      trashOutline,
      refreshOutline,
      bookOutline,
      calendarOutline,
      timeOutline,
      schoolOutline,
      alertCircleOutline,
    };
  },
};
</script>

<style scoped>
/* ==========================================================================
   ESTRUCTURA Y CONTENEDOR GENERAL
   ========================================================================== */
.qz-lesson-page {
  background-color: var(--qz-color-purple-bg, #efeefc);
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.qz-lesson-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-page-container {
  max-width: 580px;
  margin: 0 auto;
  padding: 16px 16px 28px 16px;
}

/* ==========================================================================
   1. BARRA SUPERIOR QUEEZY
   ========================================================================== */
.qz-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.qz-top-title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
  text-align: center;
  letter-spacing: -0.3px;
}

.qz-circle-btn {
  width: 42px;
  height: 42px;
  border-radius: var(--qz-radius-full, 9999px);
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, #eceaf9);
  color: var(--qz-color-text-main, #0c092a);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.06);
  transition: transform 0.15s ease, background 0.15s ease,
    border-color 0.15s ease;
}

.qz-circle-btn:active {
  transform: scale(0.92);
}

.qz-btn--delete {
  color: #ff5656;
  border-color: rgba(255, 86, 86, 0.25);
  background: var(--qz-color-card-bg, #ffffff);
}

.qz-btn--restore {
  color: #53df83;
  border-color: rgba(83, 223, 131, 0.25);
  background: var(--qz-color-card-bg, #ffffff);
}

.qz-placeholder-btn {
  width: 42px;
  height: 42px;
}

/* ==========================================================================
   2. TARJETA DE CONTEXTO ACADÉMICO
   ========================================================================== */
.qz-context-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 20px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.05);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}

.qz-context-icon {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: var(--qz-color-purple-light, #e1def9);
  color: var(--ion-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}

.qz-context-info {
  flex: 1;
  min-width: 0;
}

.qz-context-pre {
  display: block;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.6px;
  color: var(--qz-color-text-muted, #858494);
  text-transform: uppercase;
}

.qz-context-title {
  margin: 2px 0 4px 0;
  font-size: 14px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qz-context-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.qz-badge-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: var(--qz-radius-full, 9999px);
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-badge-danger {
  background: rgba(255, 86, 86, 0.14);
  color: #ff5656;
}

/* ==========================================================================
   3. FORMULARIO Y TARJETAS
   ========================================================================== */
.qz-form-container {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-error-banner {
  background: rgba(255, 86, 86, 0.1);
  border: 1px solid rgba(255, 86, 86, 0.35);
  color: #ff5656;
  border-radius: 16px;
  padding: 12px 14px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
}

.qz-error-banner ion-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.qz-form-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 24px;
  padding: 16px;
  box-shadow: 0 6px 18px rgba(106, 90, 224, 0.06);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.05));
}

.qz-card-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.qz-field-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.qz-icon--purple {
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-icon--coral {
  background: rgba(255, 143, 162, 0.16);
  color: #ff7562;
}

.qz-icon--gold {
  background: rgba(255, 174, 51, 0.16);
  color: #e59800;
}

.qz-card-header-texts {
  flex: 1;
}

.qz-field-label {
  display: block;
  font-size: 14px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
  margin-bottom: 2px;
}

.qz-field-desc {
  margin: 0;
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
  line-height: 1.35;
}

/* INPUTS */
.qz-input-wrap {
  margin-top: 4px;
}

.qz-text-input {
  width: 100%;
  box-sizing: border-box;
  background: var(--qz-color-purple-bg, #efeefc);
  border: 1.5px solid transparent;
  border-radius: 14px;
  padding: 12px 14px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 14px;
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

.qz-date-input {
  cursor: pointer;
}

.qz-select-input {
  min-height: 48px;
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 0;
  --padding-bottom: 0;
  cursor: pointer;
}

/* ==========================================================================
   BOTÓN DE ACCIÓN FINAL
   ========================================================================== */
.qz-actions-footer {
  margin-top: 10px;
}

.qz-submit-btn {
  width: 100%;
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  border: none;
  border-radius: var(--qz-radius-full, 9999px);
  padding: 15px 20px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 15px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(106, 90, 224, 0.28);
  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
}

.qz-submit-btn:hover:not(:disabled) {
  filter: brightness(1.05);
}

.qz-submit-btn:active:not(:disabled) {
  transform: scale(0.985);
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.2);
}

.qz-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.qz-submit-btn ion-icon {
  font-size: 18px;
}

.qz-btn-spinner {
  width: 20px;
  height: 20px;
}

/* ==========================================================================
   RESPONSIVE (PANTALLAS PEQUEÑAS)
   ========================================================================== */
@media (max-width: 600px) {
  .qz-top-bar {
    padding: 12px 14px;
  }

  .qz-top-bar-title {
    font-size: 15px;
  }

  .qz-form-container {
    padding: 12px 14px 40px 14px;
  }

  .qz-context-banner {
    padding: 12px 14px;
    gap: 10px;
  }

  .qz-context-badge {
    padding: 2px 7px;
    font-size: 9.5px;
  }

  .qz-context-course {
    font-size: 14px;
  }

  .qz-card {
    padding: 14px;
    border-radius: 18px;
    gap: 12px;
  }

  .qz-card-header-icon {
    width: 34px;
    height: 34px;
    font-size: 18px;
  }

  .qz-submit-btn {
    padding: 13px 18px;
    font-size: 14px;
  }
}

/* ==========================================================================
   MODO OSCURO (DARK MODE) COMPLETO Y CENTRALIZADO
   ========================================================================== */
@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-lesson-page {
    background-color: #120f24;
  }
  body:not(.light) .qz-lesson-content {
    --background: #120f24;
  }
  body:not(.light) .qz-top-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-circle-btn {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.12);
    color: #f7f7fd;
  }
  body:not(.light) .qz-btn--delete {
    background: #251624;
    border-color: rgba(255, 86, 86, 0.3);
    color: #ff6b6b;
  }
  body:not(.light) .qz-btn--restore {
    background: #142a22;
    border-color: rgba(83, 223, 131, 0.3);
    color: #53df83;
  }
  body:not(.light) .qz-context-card {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-context-icon {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-context-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-badge-pill {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-form-card {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-field-label {
    color: #f7f7fd;
  }
  body:not(.light) .qz-field-desc {
    color: #9e9bb8;
  }
  body:not(.light) .qz-icon--purple {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-icon--coral {
    background: rgba(255, 143, 162, 0.18);
    color: #ff8fa2;
  }
  body:not(.light) .qz-icon--gold {
    background: rgba(255, 174, 51, 0.18);
    color: #ffae33;
  }
  body:not(.light) .qz-text-input {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.1);
    color: #f7f7fd;
  }
  body:not(.light) .qz-text-input:focus {
    background: #2a2254;
    border-color: #7c6ef2;
    box-shadow: 0 0 0 3px rgba(124, 110, 242, 0.25);
  }
}

/* Reglas explícitas para body.dark, html.dark y .dark */
:global(body.dark) .qz-lesson-page,
:global(html.dark) .qz-lesson-page,
:global(.dark) .qz-lesson-page {
  background-color: #120f24;
}

:global(body.dark) .qz-lesson-content,
:global(html.dark) .qz-lesson-content,
:global(.dark) .qz-lesson-content {
  --background: #120f24;
}

:global(body.dark) .qz-top-title,
:global(html.dark) .qz-top-title,
:global(.dark) .qz-top-title {
  color: #f7f7fd;
}

:global(body.dark) .qz-circle-btn,
:global(html.dark) .qz-circle-btn,
:global(.dark) .qz-circle-btn {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.12);
  color: #f7f7fd;
}

:global(body.dark) .qz-btn--delete,
:global(html.dark) .qz-btn--delete,
:global(.dark) .qz-btn--delete {
  background: #251624;
  border-color: rgba(255, 86, 86, 0.3);
  color: #ff6b6b;
}

:global(body.dark) .qz-btn--restore,
:global(html.dark) .qz-btn--restore,
:global(.dark) .qz-btn--restore {
  background: #142a22;
  border-color: rgba(83, 223, 131, 0.3);
  color: #53df83;
}

:global(body.dark) .qz-context-card,
:global(html.dark) .qz-context-card,
:global(.dark) .qz-context-card {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-context-icon,
:global(html.dark) .qz-context-icon,
:global(.dark) .qz-context-icon {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-context-title,
:global(html.dark) .qz-context-title,
:global(.dark) .qz-context-title {
  color: #f7f7fd;
}

:global(body.dark) .qz-badge-pill,
:global(html.dark) .qz-badge-pill,
:global(.dark) .qz-badge-pill {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-form-card,
:global(html.dark) .qz-form-card,
:global(.dark) .qz-form-card {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-field-label,
:global(html.dark) .qz-field-label,
:global(.dark) .qz-field-label {
  color: #f7f7fd;
}

:global(body.dark) .qz-field-desc,
:global(html.dark) .qz-field-desc,
:global(.dark) .qz-field-desc {
  color: #9e9bb8;
}

:global(body.dark) .qz-icon--purple,
:global(html.dark) .qz-icon--purple,
:global(.dark) .qz-icon--purple {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-icon--coral,
:global(html.dark) .qz-icon--coral,
:global(.dark) .qz-icon--coral {
  background: rgba(255, 143, 162, 0.18);
  color: #ff8fa2;
}

:global(body.dark) .qz-icon--gold,
:global(html.dark) .qz-icon--gold,
:global(.dark) .qz-icon--gold {
  background: rgba(255, 174, 51, 0.18);
  color: #ffae33;
}

:global(body.dark) .qz-text-input,
:global(html.dark) .qz-text-input,
:global(.dark) .qz-text-input {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.1);
  color: #f7f7fd;
}

:global(body.dark) .qz-text-input:focus,
:global(html.dark) .qz-text-input:focus,
:global(.dark) .qz-text-input:focus {
  background: #2a2254;
  border-color: #7c6ef2;
  box-shadow: 0 0 0 3px rgba(124, 110, 242, 0.25);
}
</style>
