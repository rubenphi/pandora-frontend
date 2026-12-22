<template>
  <ion-page class="ion-page qz-activity-page">
    <ion-content :fullscreen="true" class="qz-activity-content">
      <div class="qz-page-container">
        <!-- 1. Barra Superior de Navegación -->
        <header class="qz-top-bar">
          <button
            type="button"
            class="qz-circle-btn"
            title="Regresar a lecciones"
            @click="goBack"
          >
            <ion-icon :icon="arrowBackOutline"></ion-icon>
          </button>

          <h1 class="qz-top-title">{{ pageTitle }}</h1>

          <div class="qz-top-actions">
            <button
              v-if="activityId"
              type="button"
              class="qz-circle-btn qz-btn--delete"
              title="Eliminar actividad"
              @click="eliminarActividad"
            >
              <ion-icon :icon="trashOutline"></ion-icon>
            </button>
            <div v-else class="qz-placeholder-btn"></div>
          </div>
        </header>

        <!-- 2. Tarjeta Informativa de Lección Asociada -->
        <div v-if="lessonDetails" class="qz-lesson-chip-card">
          <div class="qz-lesson-icon-box">
            <ion-icon :icon="schoolOutline"></ion-icon>
          </div>
          <div class="qz-lesson-info">
            <span class="qz-lesson-pre">LECCIÓN ASOCIADA</span>
            <h2 class="qz-lesson-title">
              {{ lessonDetails.topic || `Lección #${lessonId}` }}
            </h2>
            <span
              v-if="lessonDetails.course?.name || lessonDetails.area?.name"
              class="qz-lesson-course"
            >
              {{ lessonDetails.course?.name || "" }}
              <template v-if="lessonDetails.course?.name && lessonDetails.area?.name"> · </template>
              {{ lessonDetails.area?.name || "" }}
            </span>
          </div>
        </div>

        <!-- 3. Formulario Queezy -->
        <form class="qz-form-container" @submit.prevent="saveActivity">
          <!-- CAMPO 1: Título de la Actividad -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--purple">
                <ion-icon :icon="createOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Título de la Actividad</label>
                <p class="qz-field-desc">
                  Nombre claro y específico que verán los estudiantes
                </p>
              </div>
            </div>
            <div class="qz-input-wrap">
              <input
                type="text"
                v-model="activityForm.title"
                placeholder="Ej. Taller Práctico: Modelado de Estructuras Celulares"
                class="qz-text-input"
                required
              />
            </div>
          </div>

          <!-- CAMPO 2: Clasificaciones / Dimensiones -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--gold">
                <ion-icon :icon="ribbonOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Dimensiones Formativas</label>
                <p class="qz-field-desc">
                  Selecciona una o varias competencias a evaluar
                </p>
              </div>
            </div>
            <div class="qz-input-wrap">
              <ion-select
                v-model="activityForm.classifications"
                multiple="true"
                placeholder="Selecciona dimensiones"
                class="qz-text-input qz-select-input"
                ok-text="Aceptar"
                cancel-text="Cancelar"
              >
                <ion-select-option value="knowledge">
                  Saber (Conocimiento)
                </ion-select-option>
                <ion-select-option value="execution">
                  Hacer (Ejecución y Desempeño)
                </ion-select-option>
                <ion-select-option value="behavior">
                  Ser (Comportamiento y Actitud)
                </ion-select-option>
              </ion-select>
            </div>
          </div>

          <!-- CAMPO 3: Modalidad de Entrega (Individual vs Grupal) -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--coral">
                <ion-icon :icon="peopleOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Modalidad de Entrega</label>
                <p class="qz-field-desc">
                  Determina cómo los estudiantes entregarán sus evidencias
                </p>
              </div>
            </div>

            <div class="qz-choice-grid">
              <div
                class="qz-choice-card"
                :class="{ 'is-selected': activityForm.activityType === 'individual' }"
                @click="activityForm.activityType = 'individual'"
              >
                <div class="qz-choice-top">
                  <div class="qz-choice-icon-wrap qz-choice--purple">
                    <ion-icon :icon="personOutline"></ion-icon>
                  </div>
                  <ion-icon
                    :icon="activityForm.activityType === 'individual' ? checkmarkCircle : ellipseOutline"
                    class="qz-choice-radio"
                  ></ion-icon>
                </div>
                <div class="qz-choice-title">Individual</div>
                <p class="qz-choice-sub">Cada estudiante entrega de forma personal su evidencia</p>
              </div>

              <div
                class="qz-choice-card"
                :class="{ 'is-selected': activityForm.activityType === 'group' }"
                @click="activityForm.activityType = 'group'"
              >
                <div class="qz-choice-top">
                  <div class="qz-choice-icon-wrap qz-choice--coral">
                    <ion-icon :icon="peopleOutline"></ion-icon>
                  </div>
                  <ion-icon
                    :icon="activityForm.activityType === 'group' ? checkmarkCircle : ellipseOutline"
                    class="qz-choice-radio"
                  ></ion-icon>
                </div>
                <div class="qz-choice-title">Grupal</div>
                <p class="qz-choice-sub">Cualquier integrante del equipo entrega por el grupo</p>
              </div>
            </div>
          </div>

          <!-- CAMPO 4: Cierre de Entregas (Solo si se está editando) -->
          <div v-if="activityId" class="qz-form-card">
            <div class="qz-card-header qz-card-header--toggle">
              <div class="qz-field-icon qz-icon--orange">
                <ion-icon :icon="lockClosedOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Cierre de Entregas</label>
                <p class="qz-field-desc">
                  Bloquear recepción de nuevas evidencias para esta actividad
                </p>
              </div>
              <ion-toggle
                v-model="activityForm.isClosed"
                color="danger"
                class="qz-toggle"
              ></ion-toggle>
            </div>
          </div>

          <!-- CAMPO 5: Instrucciones con Tiptap -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--purple">
                <ion-icon :icon="documentTextOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Instrucciones de la Actividad</label>
                <p class="qz-field-desc">
                  Guía, enlaces, pasos o criterios para los estudiantes (opcional)
                </p>
              </div>
            </div>
            <div class="qz-ai-inline-box">
              <label class="qz-ai-inline-label">Asistente IA para instrucciones</label>
              <div class="qz-ai-inline-row">
                <input
                  v-model.trim="aiInstructionPrompt"
                  type="text"
                  class="qz-text-input"
                  placeholder="Indicación opcional (si se deja vacío usa el título de la actividad)"
                />
                <div class="qz-ai-buttons-pair">
                  <ai-action-button
                    :label="activityForm.instructions ? 'Mejorar instrucciones' : 'Generar instrucciones'"
                    loading-label="Redactando..."
                    :cost="1"
                    :loading="isGeneratingAi"
                    :disabled="!aiInstructionPrompt && !activityForm.title && !lessonDetails?.topic"
                    @click="handleGenerateAiInstructions"
                  />
                </div>
              </div>
            </div>
            <div class="qz-editor-container">
              <tiptap-editor v-model="activityForm.instructions" />
            </div>
          </div>

          <!-- BOTÓN DE ACCIÓN FINAL -->
          <div class="qz-actions-footer">
            <button
              type="submit"
              class="qz-submit-btn"
              :disabled="isSaving"
            >
              <ion-spinner v-if="isSaving" name="crescent" class="qz-btn-spinner"></ion-spinner>
              <template v-else>
                <ion-icon :icon="checkmarkOutline"></ion-icon>
                <span>{{ activityId ? "Guardar Cambios" : "Guardar Actividad" }}</span>
              </template>
            </button>
          </div>
        </form>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed } from "vue";
import axios from "axios";
import { useRouter, useRoute } from "vue-router";
import {
  onIonViewWillEnter,
  IonPage,
  IonContent,
  IonIcon,
  IonSelect,
  IonSelectOption,
  IonToggle,
  IonSpinner,
  alertController,
} from "@ionic/vue";
import { tokenHeader, usuarioGet } from "../globalService";
import {
  arrowBackOutline,
  trashOutline,
  createOutline,
  ribbonOutline,
  peopleOutline,
  personOutline,
  lockClosedOutline,
  documentTextOutline,
  checkmarkOutline,
  checkmarkCircle,
  ellipseOutline,
  schoolOutline,
} from "ionicons/icons";
import TiptapEditor from "../components/TiptapEditor.vue";
import AiActionButton from "../components/AiActionButton.vue";
import { generateActivityInstructionsWithAi } from "../services/aiService";

export default {
  name: "CrearActividad",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonToggle,
    IonSpinner,
    TiptapEditor,
    AiActionButton,
  },
  setup() {
    const router = useRouter();
    const mroute = useRoute();
    const lessonId = parseInt(mroute.params.lessonId, 10);
    const activityId = ref(
      mroute.params.id ? parseInt(mroute.params.id, 10) : null
    );

    const isSaving = ref(false);

    const activityForm = ref({
      id: activityId.value,
      title: "",
      instructions: "",
      classifications: ["execution"],
      activityType: "individual",
      isClosed: false,
      lessonId: lessonId,
      instituteId: null,
    });
    const usuario = ref(null);
    const lessonDetails = ref(null);
    const backUrl = ref("");

    const pageTitle = computed(() => {
      return activityId.value ? "Editar Actividad" : "Crear Actividad";
    });

    onIonViewWillEnter(async () => {
      usuario.value = usuarioGet();
      activityForm.value.instituteId = usuario.value?.institute?.id || 1;

      try {
        const response = await axios.get(`/lessons/${lessonId}`, tokenHeader());
        lessonDetails.value = response.data;

        const { course, area, period, year, type } = lessonDetails.value;
        backUrl.value = `/lecciones/${course.id}/${area.id}/${period.id}/${year}${
          type ? "/" + type : ""
        }`;

        if (activityId.value) {
          const activityResponse = await axios.get(
            `/activities/${activityId.value}`,
            tokenHeader()
          );
          activityForm.value.title = activityResponse.data.title || "";
          activityForm.value.instructions =
            activityResponse.data.instructions || "";
          activityForm.value.classifications = activityResponse.data
            .classifications?.length
            ? activityResponse.data.classifications
            : ["execution"];
          activityForm.value.activityType =
            activityResponse.data.activityType || "individual";
          activityForm.value.isClosed = !!activityResponse.data.isClosed;
          activityForm.value.lessonId = activityResponse.data.lesson?.id || lessonId;
          activityForm.value.instituteId =
            activityResponse.data.institute?.id || activityForm.value.instituteId;
        }
      } catch (error) {
        console.error("Error fetching lesson or activity details:", error);
      }
    });

    const saveActivity = async () => {
      if (!activityForm.value.title?.trim()) {
        alert("Debe escribir un título para la actividad.");
        return;
      }
      isSaving.value = true;
      try {
        if (activityId.value) {
          delete activityForm.value.id;
          await axios.patch(
            `/activities/${activityId.value}`,
            activityForm.value,
            tokenHeader()
          );
        } else {
          delete activityForm.value.id;
          const response = await axios.post(
            "/activities",
            activityForm.value,
            tokenHeader()
          );
          activityId.value = response.data.id;
        }
        router.push(`/actividades/${activityId.value}`);
      } catch (error) {
        console.error("Error saving activity:", error);
        alert("Error al guardar la actividad. Por favor, intente de nuevo.");
      } finally {
        isSaving.value = false;
      }
    };

    const isGeneratingAi = ref(false);
    const aiInstructionPrompt = ref("");

    const handleGenerateAiInstructions = async () => {
      if (isGeneratingAi.value) return;
      const topic =
        aiInstructionPrompt.value ||
        activityForm.value.title ||
        lessonDetails.value?.topic;
      if (!topic) return;
      isGeneratingAi.value = true;
      try {
        const res = await generateActivityInstructionsWithAi({
          title: activityForm.value.title,
          topic,
          courseName: lessonDetails.value?.course?.name,
          gradeLevel:
            lessonDetails.value?.course?.grade?.name ||
            lessonDetails.value?.course?.name,
          areaName: lessonDetails.value?.area?.name,
          existingInstructions: activityForm.value.instructions || undefined,
          mode: activityForm.value.instructions ? "improve" : "generate",
        });
        if (res?.html) {
          activityForm.value.instructions = res.html;
        }
      } catch (err) {
        alert(
          err?.response?.data?.message ||
            "No se pudieron generar instrucciones con IA."
        );
      } finally {
        isGeneratingAi.value = false;
      }
    };

    const goBack = () => {
      if (lessonId) {
        sessionStorage.setItem("lastActiveLessonId", String(lessonId));
        sessionStorage.setItem("lastActiveSection", "actividades");
      }
      if (backUrl.value) {
        router.push(backUrl.value);
      } else {
        router.back();
      }
    };

    const eliminarActividad = async () => {
      const alert = await alertController.create({
        header: "Confirmar eliminación",
        message:
          "¿Estás seguro de que quieres eliminar esta actividad permanentemente?",
        buttons: [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Eliminar",
            role: "destructive",
            handler: async () => {
              try {
                const criteriaRes = await axios.get(
                  `/criteria?activityId=${activityId.value}`,
                  tokenHeader()
                );
                const deleteCriteria = (criteriaRes.data || []).map((c) =>
                  axios.delete(`/criteria/${c.id}`, tokenHeader())
                );
                await Promise.all(deleteCriteria);
                await axios.delete(
                  `/activities/${activityId.value}`,
                  tokenHeader()
                );
                localStorage.setItem(
                  "error",
                  "Actividad eliminada exitosamente."
                );
                router.push(backUrl.value || "/lecciones");
              } catch (err) {
                console.error("Error deleting activity:", err);
              }
            },
          },
        ],
      });
      await alert.present();
    };

    return {
      activityId,
      activityForm,
      lessonDetails,
      lessonId,
      saveActivity,
      backUrl,
      pageTitle,
      goBack,
      eliminarActividad,
      isSaving,
      isGeneratingAi,
      aiInstructionPrompt,
      handleGenerateAiInstructions,
      arrowBackOutline,
      trashOutline,
      createOutline,
      ribbonOutline,
      peopleOutline,
      personOutline,
      lockClosedOutline,
      documentTextOutline,
      checkmarkOutline,
      checkmarkCircle,
      ellipseOutline,
      schoolOutline,
    };
  },
};
</script>

<style scoped>
/* ==========================================================================
   ESTRUCTURA GENERAL
   ========================================================================== */
.qz-activity-page {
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

.qz-activity-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-ai-inline-box {
  margin-bottom: 12px;
  padding: 12px;
  border-radius: 14px;
  background: rgba(106, 90, 224, 0.06);
  border: 1px dashed rgba(106, 90, 224, 0.35);
}

.qz-ai-inline-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--qz-color-purple-primary, #6a5ae0);
  margin-bottom: 8px;
}

.qz-ai-inline-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-ai-buttons-pair {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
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
  transition: transform 0.15s ease, background 0.15s ease;
}

.qz-circle-btn:active {
  transform: scale(0.92);
}

.qz-btn--delete {
  color: #ff5656;
  border-color: rgba(255, 86, 86, 0.25);
  background: var(--qz-color-card-bg, #ffffff);
}

.qz-placeholder-btn {
  width: 42px;
  height: 42px;
}

/* ==========================================================================
   2. TARJETA LECCIÓN ASOCIADA
   ========================================================================== */
.qz-lesson-chip-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 20px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.05);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.06));
}

.qz-lesson-icon-box {
  width: 40px;
  height: 40px;
  border-radius: 14px;
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.qz-lesson-info {
  flex: 1;
  min-width: 0;
}

.qz-lesson-pre {
  display: block;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.6px;
  color: var(--qz-color-text-muted, #858494);
  text-transform: uppercase;
}

.qz-lesson-title {
  margin: 1px 0 0 0;
  font-size: 14px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qz-lesson-course {
  display: block;
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
  margin-top: 1px;
}

/* ==========================================================================
   3. FORMULARIO Y TARJETAS
   ========================================================================== */
.qz-form-container {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-form-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 24px;
  padding: 16px;
  box-shadow: 0 6px 18px rgba(106, 90, 224, 0.06);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.04));
}

.qz-card-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.qz-card-header--toggle {
  align-items: center;
  margin-bottom: 0;
}

.qz-field-icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.qz-icon--purple {
  background: var(--qz-color-purple-light, #efeefc);
  color: #6a5ae0;
}

.qz-icon--coral {
  background: rgba(255, 143, 162, 0.16);
  color: #ff7562;
}

.qz-icon--gold {
  background: rgba(255, 174, 51, 0.16);
  color: #e59800;
}

.qz-icon--orange {
  background: rgba(255, 133, 51, 0.16);
  color: #ff8533;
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

.qz-select-input {
  min-height: 48px;
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 0;
  --padding-bottom: 0;
  cursor: pointer;
}

/* GRID DE OPCIONES INDIVIDUAL / GRUPAL */
.qz-choice-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.qz-choice-card {
  border: 2px solid var(--qz-color-border, #eceaf9);
  border-radius: 18px;
  padding: 14px;
  background: var(--qz-color-card-bg, #ffffff);
  cursor: pointer;
  transition: all 0.18s ease;
}

.qz-choice-card:hover {
  border-color: var(--qz-color-purple-soft, #9087e5);
}

.qz-choice-card.is-selected {
  border-color: var(--ion-color-primary, #6a5ae0);
  background: var(--qz-color-purple-light, #f4f3fd);
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.12);
}

.qz-choice-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.qz-choice-icon-wrap {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.qz-choice--purple {
  background: var(--qz-color-purple-light, #efeefc);
  color: #6a5ae0;
}

.qz-choice--coral {
  background: rgba(255, 143, 162, 0.16);
  color: #ff7562;
}

.qz-choice-radio {
  font-size: 20px;
  color: var(--qz-color-text-muted, #d2d0e4);
}

.qz-choice-card.is-selected .qz-choice-radio {
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-choice-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
  margin-bottom: 3px;
}

.qz-choice-sub {
  margin: 0;
  font-size: 10.5px;
  color: var(--qz-color-text-muted, #858494);
  line-height: 1.3;
}

/* CONTENEDOR DE EDITOR TIPTAP */
.qz-editor-container {
  border-radius: 16px;
  border: 1.5px solid var(--qz-color-border, #eceaf9);
  overflow: hidden;
  background: var(--qz-color-card-bg, #ffffff);
  padding: 4px;
}

/* ==========================================================================
   BOTÓN FINAL DE GUARDADO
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

  .qz-top-title {
    font-size: 15px;
  }

  .qz-form-container {
    padding: 12px 14px 40px 14px;
  }

  .qz-context-banner {
    padding: 12px 14px;
    gap: 10px;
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

  .qz-choice-grid {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .qz-submit-btn {
    padding: 13px 18px;
    font-size: 14px;
  }
}

/* ==========================================================================
   MODO OSCURO (DARK MODE) COMPLETO Y TOTAL
   ========================================================================== */
@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-activity-page {
    background-color: #120f24;
  }
  body:not(.light) .qz-activity-content {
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
  body:not(.light) .qz-lesson-chip-card {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-lesson-icon-box {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-lesson-title {
    color: #f7f7fd;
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
  body:not(.light) .qz-text-input {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.1);
    color: #f7f7fd;
  }
  body:not(.light) .qz-text-input:focus {
    background: #2a2254;
    border-color: #7c6ef2;
  }
  body:not(.light) .qz-choice-card {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-choice-card.is-selected {
    background: #2c2556;
    border-color: #7c6ef2;
  }
  body:not(.light) .qz-choice-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-editor-container {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.1);
  }
}

/* Selectores explícitos body.dark, html.dark y .dark */
:global(body.dark) .qz-activity-page,
:global(html.dark) .qz-activity-page,
:global(.dark) .qz-activity-page {
  background-color: #120f24;
}

:global(body.dark) .qz-activity-content,
:global(html.dark) .qz-activity-content,
:global(.dark) .qz-activity-content {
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

:global(body.dark) .qz-lesson-chip-card,
:global(html.dark) .qz-lesson-chip-card,
:global(.dark) .qz-lesson-chip-card {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-lesson-icon-box,
:global(html.dark) .qz-lesson-icon-box,
:global(.dark) .qz-lesson-icon-box {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-lesson-title,
:global(html.dark) .qz-lesson-title,
:global(.dark) .qz-lesson-title {
  color: #f7f7fd;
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
}

:global(body.dark) .qz-choice-card,
:global(html.dark) .qz-choice-card,
:global(.dark) .qz-choice-card {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-choice-card.is-selected,
:global(html.dark) .qz-choice-card.is-selected,
:global(.dark) .qz-choice-card.is-selected {
  background: #2c2556;
  border-color: #7c6ef2;
}

:global(body.dark) .qz-choice-title,
:global(html.dark) .qz-choice-title,
:global(.dark) .qz-choice-title {
  color: #f7f7fd;
}

:global(body.dark) .qz-editor-container,
:global(html.dark) .qz-editor-container,
:global(.dark) .qz-editor-container {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.1);
}
</style>
