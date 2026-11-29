<template>
  <div class="qz-planeador-wrap">
    <header class="qz-planeador-header">
      <div>
        <span class="qz-planeador-tag">PLANEADOR DE CLASE</span>
        <h3 class="qz-planeador-title">
          {{ lessonTopic || "Lección" }}
        </h3>
      </div>
      <button type="button" class="qz-planeador-close" @click="emit('close')">
        <ion-icon :icon="closeOutline"></ion-icon>
      </button>
    </header>

    <div class="qz-planeador-body">
      <div v-if="loading" class="qz-loading-box">
        <ion-spinner name="crescent" color="primary"></ion-spinner>
        <span>Cargando planeador...</span>
      </div>

      <template v-else>
        <div class="qz-planeador-status">
          <span class="qz-status-pill" :class="hasPlan ? 'is-done' : 'is-pending'">
            {{ hasPlan ? "Diligenciado" : "Sin planeador registrado" }}
          </span>
          <span v-if="templateVersion" class="qz-version-pill">
            Versión {{ templateVersion }}
          </span>
          <button
            v-if="hasPlan"
            type="button"
            class="qz-pdf-pill"
            title="Descargar PDF"
            :disabled="downloadingPdf"
            @click="downloadPdf"
          >
            <ion-icon :icon="downloadOutline"></ion-icon>
            <span>{{ downloadingPdf ? "Generando..." : "Descargar" }}</span>
          </button>
        </div>

        <div class="qz-planeador-view-tabs">
          <button
            type="button"
            :class="{ 'is-active': viewMode === 'form' }"
            @click="viewMode = 'form'"
          >
            Formulario
          </button>
          <button
            type="button"
            :class="{ 'is-active': viewMode === 'wizard' }"
            @click="viewMode = 'wizard'"
          >
            Asistente IA
          </button>
        </div>

        <PlaneadorWizard
          v-if="viewMode === 'wizard'"
          :schema="schema"
          :lesson-topic="lessonTopic"
          :course-name="courseName"
          :area-name="areaName"
          :initial-data="formData"
          @apply="applyWizardData"
        />

        <template v-else>
          <div v-if="wizardApplied" class="qz-planeador-notice">
            Datos importados. Revísalos y guarda el planeador.
          </div>

          <DynamicFormRenderer
            :schema="schema"
            v-model="formData"
            :readonly="false"
          />

          <div class="qz-planeador-actions">
            <button
              type="button"
              class="qz-btn qz-btn--primary qz-btn--block"
              :disabled="saving"
              @click="save"
            >
              {{ saving ? "Guardando..." : "Guardar / Actualizar" }}
            </button>
          </div>
        </template>
      </template>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";
import axios from "axios";
import { IonSpinner, IonIcon, alertController } from "@ionic/vue";
import { closeOutline, downloadOutline } from "ionicons/icons";
import { tokenHeader, usuarioGet } from "../../globalService";
import DynamicFormRenderer from "./DynamicFormRenderer.vue";
import PlaneadorWizard from "./PlaneadorWizard.vue";
import { downloadPlaneadorPdf } from "./planeadorPdf";

export default {
  name: "PlaneadorFormModal",
  components: { IonSpinner, IonIcon, DynamicFormRenderer, PlaneadorWizard },
  props: {
    lessonId: { type: Number, required: true },
    instituteId: { type: Number, default: null },
    year: { type: [Number, String], default: null },
    teacherId: { type: Number, default: null },
    lessonTopic: { type: String, default: "" },
    courseName: { type: String, default: "" },
    areaName: { type: String, default: "" },
  },
  emits: ["close", "saved"],
  setup(props, { emit }) {
    const loading = ref(false);
    const saving = ref(false);
    const hasPlan = ref(false);
    const templateVersion = ref(null);
    const schema = ref({ sections: [] });
    const formData = ref({});
    const planId = ref(null);
    const viewMode = ref("form");
    const wizardApplied = ref(false);
    const downloadingPdf = ref(false);

    const load = async () => {
      loading.value = true;
      tokenHeader();
      try {
        const res = await axios.get(`/lesson-plans/lesson/${props.lessonId}`);
        const data = res.data;
        if (data) {
          hasPlan.value = true;
          planId.value = data.id;
          templateVersion.value = data.version;
          schema.value = data.schema || { sections: [] };
          formData.value = data.data || {};
        } else {
          hasPlan.value = false;
          // fetch active template
          const inst =
            props.instituteId || usuarioGet()?.institute?.id;
          const yr = props.year || new Date().getFullYear();
          const tRes = await axios.get(
            `/lesson-plans/templates/active?year=${yr}&instituteId=${inst}`,
          );
          const t = tRes.data;
          if (t) {
            templateVersion.value = t.version;
            schema.value = t.schema || { sections: [] };
          } else {
            schema.value = { sections: [] };
          }
          formData.value = {};
        }
      } catch (e) {
        // if 404, treat as no plan
        hasPlan.value = false;
        try {
          const inst =
            props.instituteId || usuarioGet()?.institute?.id;
          const yr = props.year || new Date().getFullYear();
          const tRes = await axios.get(
            `/lesson-plans/templates/active?year=${yr}&instituteId=${inst}`,
          );
          const t = tRes.data;
          if (t) {
            templateVersion.value = t.version;
            schema.value = t.schema || { sections: [] };
          }
        } catch (e2) {
          console.error(e2);
        }
        formData.value = {};
      } finally {
        loading.value = false;
      }
    };

    const missingRequiredFields = () => {
      const missing = [];
      (schema.value?.sections || []).forEach((section) => {
        const fields = Array.isArray(section.fields) ? section.fields : [];
        fields.forEach((field) => {
          if (!field.required) return;
          const id = field.id || field.label;
          const value = formData.value?.[id];
          if (
            value === undefined ||
            value === null ||
            String(value).trim() === ""
          ) {
            missing.push(field.label || id);
          }
        });
      });
      return missing;
    };

    const save = async () => {
      const missing = missingRequiredFields();
      if (missing.length) {
        const alert = await alertController.create({
          header: "Campos obligatorios pendientes",
          message: `Diligencia los campos obligatorios antes de guardar: ${missing.join(", ")}.`,
          buttons: ["Entendido"],
        });
        await alert.present();
        return;
      }

      saving.value = true;
      tokenHeader();
      try {
        await axios.post(`/lesson-plans/lesson/${props.lessonId}`, {
          data: formData.value,
          teacherId: props.teacherId,
        });
        emit("saved");
        emit("close");
      } catch (e) {
        console.error("Error saving plan", e);
        alert("Error al guardar el planeador");
      } finally {
        saving.value = false;
      }
    };

    const downloadPdf = async () => {
      if (!hasPlan.value || downloadingPdf.value) return;
      downloadingPdf.value = true;
      try {
        await downloadPlaneadorPdf({
          lessonTopic: props.lessonTopic,
          courseName: props.courseName,
          areaName: props.areaName,
          year: props.year,
          version: templateVersion.value,
          schema: schema.value,
          data: formData.value,
        });
      } catch (e) {
        const message = (e?.message || "").toLowerCase();
        const isCancel =
          message.includes("cancel") ||
          message.includes("dismiss") ||
          message.includes("user back");

        if (!isCancel) {
          console.error("Error al generar el PDF del planeador", e);
          const errorAlert = await alertController.create({
            header: "No se pudo generar el PDF",
            message: "Inténtalo nuevamente en unos segundos.",
            buttons: ["Entendido"],
          });
          await errorAlert.present();
        }
      } finally {
        downloadingPdf.value = false;
      }
    };

    const applyWizardData = (data) => {
      formData.value = { ...formData.value, ...data };
      viewMode.value = "form";
      wizardApplied.value = true;
      setTimeout(() => {
        wizardApplied.value = false;
      }, 4000);
    };

    onMounted(() => {
      if (props.lessonId) load();
    });

    return {
      loading,
      saving,
      hasPlan,
      templateVersion,
      schema,
      formData,
      viewMode,
      wizardApplied,
      downloadingPdf,
      downloadPdf,
      applyWizardData,
      save,
      closeOutline,
      downloadOutline,
      emit,
    };
  },
};
</script>

<style scoped>
.qz-planeador-wrap {
  background: var(--qz-color-purple-bg, #efeefc);
  height: 100%;
  overflow-y: auto;
  box-sizing: border-box;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}
.qz-planeador-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: var(--qz-color-card-bg, #ffffff);
  border-bottom: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-planeador-tag {
  font-size: 11px;
  font-weight: 700;
  color: var(--ion-color-primary, #6a5ae0);
  letter-spacing: 0.5px;
}
.qz-planeador-title {
  margin: 2px 0 0 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}
.qz-planeador-close {
  background: rgba(255, 86, 86, 0.12);
  color: #ff5656;
  border: none;
  border-radius: 9999px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.qz-planeador-body {
  padding: 16px;
}
.qz-planeador-status {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
  align-items: center;
  flex-wrap: nowrap;
  min-width: 0;
}
.qz-status-pill {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 9999px;
}
.qz-status-pill.is-done {
  background: rgba(16, 185, 129, 0.15);
  color: #059669;
}
.qz-status-pill.is-pending {
  background: rgba(245, 158, 11, 0.15);
  color: #b45309;
}
.qz-version-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 9999px;
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  white-space: nowrap;
}
.qz-status-pill {
  white-space: nowrap;
  flex-shrink: 0;
}
.qz-pdf-pill {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid rgba(106, 90, 224, 0.22);
  border-radius: 9999px;
  padding: 4px 10px;
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
}
.qz-pdf-pill:disabled {
  opacity: 0.6;
  cursor: wait;
}
.qz-pdf-pill ion-icon {
  font-size: 14px;
}
.qz-planeador-view-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: 9999px;
  padding: 4px;
}
.qz-planeador-view-tabs button {
  flex: 1;
  border: none;
  border-radius: 9999px;
  padding: 8px 12px;
  background: transparent;
  color: var(--qz-color-text-muted, #858494);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}
.qz-planeador-view-tabs button.is-active {
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--ion-color-primary, #6a5ae0);
  box-shadow: 0 2px 8px rgba(12, 9, 42, 0.08);
}
.qz-planeador-notice {
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 14px;
}
.qz-planeador-actions {
  margin-top: 16px;
}
.qz-btn {
  border: none;
  border-radius: 14px;
  padding: 12px 16px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}
.qz-btn--primary {
  background: var(--ion-color-primary, #6a5ae0);
  color: #fff;
}
.qz-btn--block {
  width: 100%;
}
.qz-loading-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px;
  color: var(--qz-color-text-muted, #858494);
}
</style>