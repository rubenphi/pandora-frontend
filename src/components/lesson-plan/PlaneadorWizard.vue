<template>
  <div class="qz-pw">
    <div class="qz-pw-intro">
      <div class="qz-pw-icon">
        <ion-icon :icon="sparklesOutline"></ion-icon>
      </div>
      <div>
        <span class="qz-pw-tag">ASISTENTE DE PLANEADOR</span>
        <p class="qz-pw-sub">
          {{
            useDevFlow
              ? "Diseña el plan con IA y pega la respuesta en formato JSON"
              : "Genera la planeación directamente con nuestra IA"
          }}
        </p>
      </div>
    </div>

    <!-- Selector de modo (solo SuperAdmin) -->
    <div v-if="isSuperAdmin" class="qz-mode-switcher-wrap">
      <button
        type="button"
        class="qz-mode-pill"
        :class="{ 'is-active': !developerMode }"
        @click="developerMode = false; currentStep = 1"
      >
        <ion-icon :icon="sparklesOutline"></ion-icon>
        <span>Nuestra IA</span>
      </button>
      <button
        type="button"
        class="qz-mode-pill"
        :class="{ 'is-active': developerMode }"
        @click="developerMode = true"
      >
        <ion-icon :icon="documentTextOutline"></ion-icon>
        <span>Modo Desarrollador (Prompt / JSON)</span>
      </button>
    </div>

    <div
      v-if="useDevFlow"
      class="qz-stepper"
      role="navigation"
      aria-label="Pasos del asistente"
    >
      <button
        type="button"
        class="qz-step-item"
        :class="{ 'is-active': currentStep === 1, 'is-done': currentStep > 1 }"
        @click="goToStep(1)"
      >
        <span class="qz-step-num">
          <ion-icon v-if="currentStep > 1" :icon="checkmarkOutline"></ion-icon>
          <span v-else>1</span>
        </span>
        <span class="qz-step-label">Diseñar</span>
      </button>
      <div class="qz-step-line" :class="{ 'is-active': currentStep > 1 }"></div>
      <button
        type="button"
        class="qz-step-item"
        :class="{ 'is-active': currentStep === 2, 'is-done': currentStep > 2 }"
        @click="goToStep(2)"
      >
        <span class="qz-step-num">
          <ion-icon v-if="currentStep > 2" :icon="checkmarkOutline"></ion-icon>
          <span v-else>2</span>
        </span>
        <span class="qz-step-label">Copiar Prompt</span>
      </button>
      <div class="qz-step-line" :class="{ 'is-active': currentStep > 2 }"></div>
      <button
        type="button"
        class="qz-step-item"
        :class="{
          'is-active': currentStep === 3,
          'is-done': !!processedData,
        }"
        @click="goToStep(3)"
      >
        <span class="qz-step-num">
          <ion-icon v-if="processedData" :icon="checkmarkOutline"></ion-icon>
          <span v-else>3</span>
        </span>
        <span class="qz-step-label">Importar</span>
      </button>
    </div>

    <div class="qz-pw-body">
      <!-- PASO 1 (o vista única de Nuestra IA) -->
      <div v-show="!useDevFlow || currentStep === 1" class="qz-step-panel">
        <div class="qz-readonly-grid">
          <div class="qz-readonly-item">
            <span class="qz-code-label">Curso / nivel</span>
            <div class="qz-readonly-value">
              {{ courseName || "No disponible" }}
            </div>
          </div>
          <div class="qz-readonly-item">
            <span class="qz-code-label">Área</span>
            <div class="qz-readonly-value">
              {{ areaName || "No disponible" }}
            </div>
          </div>
          <div class="qz-readonly-item qz-readonly-item--full">
            <span class="qz-code-label">Tema de la lección</span>
            <div class="qz-readonly-value">
              {{ lessonTopic || "No disponible" }}
            </div>
          </div>
        </div>

        <p class="qz-readonly-hint">
          Estos datos se toman automáticamente del curso, el área y la lección;
          no se pueden editar.
        </p>

        <div class="qz-form-group">
          <label class="qz-code-label">Duración estimada</label>
          <input
            v-model="wizardData.duration"
            type="text"
            class="qz-input-line"
            placeholder="Ej: 90 minutos"
          />
        </div>

        <div class="qz-form-group">
          <label class="qz-code-label">Instrucciones adicionales</label>
          <textarea
            v-model="wizardData.instructions"
            rows="3"
            class="qz-textarea"
            placeholder="Ej: usar ejemplos concretos, incluir motivación inicial y cierre reflexivo..."
          ></textarea>
        </div>

        <div class="qz-form-group">
          <label class="qz-code-label">Ejemplo de contenido (opcional)</label>
          <textarea
            v-model="wizardData.example"
            rows="2"
            class="qz-textarea"
            placeholder="Ej: El objetivo debe indicar qué aprenderán los estudiantes..."
          ></textarea>
        </div>

        <div class="qz-schema-summary">
          <span class="qz-schema-summary-title">Esquema de la lección</span>
          <p>
            {{ sortedSections.length }} secciones · {{ fieldRows.length }} campos
          </p>
          <ul v-if="fieldRows.length">
            <li v-for="field in fieldRows" :key="field.id">
              {{ field.label }}
              <small>{{ typeLabel(field.type) }}</small>
            </li>
          </ul>
          <p v-else class="qz-schema-empty">
            No hay campos definidos en el formato activo.
          </p>
        </div>

        <template v-if="!useDevFlow">
          <div class="qz-ai-generate-row">
            <ai-action-button
              label="Generar planeación con IA"
              loading-label="Generando planeación..."
              :loading="aiLoading"
              :disabled="!canContinue"
              :cost="1"
              @click="generateWithAi"
            />
          </div>

          <div v-if="errorMessage" class="qz-error-notice">
            <ion-icon :icon="alertCircleOutline"></ion-icon>
            <span>{{ errorMessage }}</span>
          </div>

          <div v-if="processedData" class="qz-preview-section">
            <div class="qz-preview-head">
              <h4>Vista previa del planeador</h4>
              <span>{{ previewRows.length }} campos</span>
            </div>
            <div
              v-for="row in previewRows"
              :key="row.id"
              class="qz-preview-field"
            >
              <span class="qz-preview-section-name">{{ row.sectionTitle }}</span>
              <strong>{{ row.label }}</strong>
              <p>{{ row.value }}</p>
            </div>
          </div>
        </template>
      </div>

      <!-- PASO 2 (solo modo desarrollador) -->
      <div v-show="useDevFlow && currentStep === 2" class="qz-step-panel">
        <div class="qz-prompt-head">
          <span class="qz-prompt-badge">PROMPT PARA IA</span>
          <button type="button" class="qz-copy-btn" @click="copyGeneratedPrompt">
            <ion-icon :icon="isPromptCopied ? checkmarkOutline : copyOutline"></ion-icon>
            <span>{{ isPromptCopied ? "¡Copiado!" : "Copiar prompt" }}</span>
          </button>
        </div>

        <pre class="qz-prompt-box">{{ generatedPrompt }}</pre>

        <div class="qz-instructions-alert">
          <p><strong>Cómo usarlo:</strong></p>
          <ol>
            <li>Copia el prompt y pégalo en ChatGPT, Claude, Gemini o DeepSeek.</li>
            <li>Copia únicamente la respuesta JSON que devuelva la IA.</li>
            <li>Vuelve aquí, pega el JSON y aplícalo al planeador.</li>
          </ol>
        </div>
      </div>

      <!-- PASO 3 (solo modo desarrollador) -->
      <div v-show="useDevFlow && currentStep === 3" class="qz-step-panel">
        <div class="qz-form-group">
          <label class="qz-code-label">Respuesta JSON de la IA</label>
          <textarea
            v-model="textareaContent"
            rows="9"
            class="qz-json-textarea"
            placeholder='Pega aquí la respuesta, por ejemplo: { "objetivo": "..." }'
          ></textarea>
        </div>

        <div class="qz-paste-actions">
          <button type="button" class="qz-secondary-btn" @click="loadSampleJson">
            <ion-icon :icon="documentTextOutline"></ion-icon>
            <span>Cargar ejemplo</span>
          </button>
          <button type="button" class="qz-primary-btn" @click="procesarRespuesta">
            Procesar JSON
          </button>
        </div>

        <div v-if="errorMessage" class="qz-error-notice">
          <ion-icon :icon="alertCircleOutline"></ion-icon>
          <span>{{ errorMessage }}</span>
        </div>

        <div v-if="processedData" class="qz-preview-section">
          <div class="qz-preview-head">
            <h4>Vista previa del planeador</h4>
            <span>{{ previewRows.length }} campos</span>
          </div>
          <div
            v-for="row in previewRows"
            :key="row.id"
            class="qz-preview-field"
          >
            <span class="qz-preview-section-name">{{ row.sectionTitle }}</span>
            <strong>{{ row.label }}</strong>
            <p>{{ row.value }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="qz-pw-footer">
      <button
        v-if="useDevFlow && currentStep > 1"
        type="button"
        class="qz-secondary-btn"
        @click="prevStep"
      >
        Atrás
      </button>
      <span v-else></span>

      <button
        v-if="useDevFlow && currentStep < 3"
        type="button"
        class="qz-primary-btn"
        :disabled="!canContinue"
        @click="nextStep"
      >
        Continuar
      </button>
      <button
        v-else
        type="button"
        class="qz-primary-btn"
        :disabled="!canApply"
        @click="applyPlan"
      >
        Aplicar al planeador
      </button>
    </div>
  </div>
</template>

<script>
import { computed, reactive, ref } from "vue";
import { IonIcon } from "@ionic/vue";
import {
  alertCircleOutline,
  checkmarkOutline,
  copyOutline,
  documentTextOutline,
  sparklesOutline,
} from "ionicons/icons";
import AiActionButton from "../AiActionButton.vue";
import { generateLessonPlanWithAi } from "../../services/aiService";
import { esPlataformaSuperAdmin } from "../../globalService";

export default {
  name: "PlaneadorWizard",
  components: { IonIcon, AiActionButton },
  props: {
    schema: { type: Object, default: () => ({ sections: [] }) },
    lessonTopic: { type: String, default: "" },
    courseName: { type: String, default: "" },
    areaName: { type: String, default: "" },
    initialData: { type: Object, default: () => ({}) },
  },
  emits: ["apply"],
  setup(props, { emit }) {
    const isSuperAdmin = computed(() => esPlataformaSuperAdmin());
    const developerMode = ref(false);
    const useDevFlow = computed(() => isSuperAdmin.value && developerMode.value);
    const aiLoading = ref(false);
    const currentStep = ref(1);
    const isPromptCopied = ref(false);
    const textareaContent = ref("");
    const processedData = ref(null);
    const errorMessage = ref("");

    const wizardData = reactive({
      duration: "",
      instructions: "",
      example: "",
    });

    const sortedSections = computed(() => {
      const sections = props.schema?.sections || [];
      return [...sections]
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((section) => ({
          ...section,
          fields: [...(section.fields || [])].sort(
            (a, b) => (a.order || 0) - (b.order || 0),
          ),
        }));
    });

    const fieldRows = computed(() =>
      sortedSections.value.flatMap((section) =>
        (section.fields || []).map((field) => ({
          ...field,
          id: field.id || field.label,
          sectionTitle: section.title || "Sección",
        })),
      ),
    );

    const typeLabel = (type) => {
      if (type === "long_text") return "Texto largo";
      if (type === "date") return "Fecha";
      return "Texto corto";
    };

    const isObservationField = (field) => {
      const normalize = (value) =>
        String(value ?? "")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
      return /observacion|observaciones/.test(
        normalize(`${field?.label ?? ""} ${field?.id ?? ""}`),
      );
    };

    const exampleValue = (field) => {
      if (field.type === "date") return new Date().toISOString().slice(0, 10);
      if (field.type === "long_text") {
        return `Desarrolla aquí el contenido de "${field.label}".`;
      }
      return `Contenido de ${field.label}`;
    };

    const sampleObject = computed(() => {
      const obj = {};
      fieldRows.value.forEach((field) => {
        obj[field.id] = isObservationField(field) ? "" : exampleValue(field);
      });
      return obj;
    });

    const generatedPrompt = computed(() => {
      const schemaLines = sortedSections.value
        .map((section) => {
          const lines = (section.fields || [])
            .map((field) => {
              const guide = field.description ? ` · guía: ${field.description}` : "";
              const required = field.required ? "sí" : "no";
              const observationNote = isObservationField(field)
                ? " · DEJAR VACÍO (se completa durante el desarrollo de la clase)"
                : "";
              return `  - id "${field.id || field.label}" · ${typeLabel(field.type)} · obligatorio: ${required}${guide}${observationNote}`;
            })
            .join("\n");
          return `SECCIÓN "${section.title || "Sección"}${section.description ? ` — ${section.description}` : ""}":\n${lines}`;
        })
        .join("\n\n");

      let prompt = `Actúa como un experto pedagogo y docente de aula. Diseña el contenido del planeador de clase para la lección "${props.lessonTopic || "lección general"}".\n\n`;
      prompt += `- Curso / nivel: ${props.courseName || "curso correspondiente"}.\n`;
      prompt += `- Área: ${props.areaName || "área correspondiente"}.\n`;
      if (wizardData.duration) {
        prompt += `- Duración estimada: ${wizardData.duration}.\n`;
      }
      if (wizardData.instructions) {
        prompt += `- Instrucciones del docente: ${wizardData.instructions}\n`;
      }
      if (wizardData.example) {
        prompt += `\nUsa como referencia este ejemplo: "${wizardData.example}"\n`;
      }

      prompt += `\nEl planeador debe llenar EXACTAMENTE los campos de este esquema:\n\n${schemaLines}\n\n`;
      prompt += `REGLAS DE FORMATO ESTRICTAS:
 1. Responde ÚNICAMENTE con un objeto JSON válido, sin bloques explicativos, sin texto antes ni después y sin markdown que impida el parseo.
 2. Usa como llaves exactamente los ids de los campos del esquema.
 3. No inventes campos nuevos y no omitas los campos obligatorios.
 4. Los campos obligatorios deben tener contenido claro, pedagógico y no vacío, excepto el campo de observaciones.
 5. En los campos de fecha usa el formato YYYY-MM-DD.
 6. El contenido debe ser específico para la lección, no genérico.
 7. Deja el campo de observaciones vacío. Ese campo se diligencia durante el desarrollo de las clases, si hay novedades o sugerencias luego de ver el resultado de la clase; la IA no debe llenarlo.

Estructura de ejemplo:
${JSON.stringify(sampleObject.value, null, 2)}`;

      return prompt;
    });

    const copyGeneratedPrompt = async () => {
      const texto = generatedPrompt.value;
      let exitoso = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(texto);
          exitoso = true;
        } catch (e) {
          console.log("Clipboard API falló, usando fallback:", e);
        }
      }

      if (!exitoso) {
        const textarea = document.createElement("textarea");
        textarea.value = texto;
        textarea.style.position = "fixed";
        textarea.style.top = "0";
        textarea.style.left = "0";
        textarea.style.width = "2em";
        textarea.style.height = "2em";
        textarea.style.padding = "0";
        textarea.style.border = "none";
        textarea.style.outline = "none";
        textarea.style.boxShadow = "none";
        textarea.style.background = "transparent";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        try {
          exitoso = document.execCommand("copy");
        } catch (err) {
          console.error("Error al copiar el prompt:", err);
        } finally {
          document.body.removeChild(textarea);
        }
      }

      if (exitoso) {
        isPromptCopied.value = true;
        setTimeout(() => {
          isPromptCopied.value = false;
        }, 2500);
      }
    };

    const limpiarTextoJson = (raw) => {
      if (!raw) return "";
      let texto = String(raw).trim();

      texto = texto
        .replace(/^```[a-zA-Z]*\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const markdownBlockMatch = texto.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
      if (markdownBlockMatch && markdownBlockMatch[1]) {
        texto = markdownBlockMatch[1].trim();
      }

      texto = texto
        .replace(/&#x20;/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&")
        .replace(/[\u201C\u201D\u201E\u00AB\u00BB]/g, '"')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/\\\s*\n/g, "\n")
        .replace(/\\\r\n/g, "\n");

      const firstBrace = texto.indexOf("{");
      const lastBrace = texto.lastIndexOf("}");
      const firstBracket = texto.indexOf("[");
      const lastBracket = texto.lastIndexOf("]");

      if (firstBrace !== -1 && lastBrace > firstBrace) {
        texto = texto.substring(firstBrace, lastBrace + 1);
      } else if (firstBracket !== -1 && lastBracket > firstBracket) {
        texto = texto.substring(firstBracket, lastBracket + 1);
      }

      return texto.trim();
    };

    const previewRows = computed(() => {
      if (!processedData.value) return [];
      return fieldRows.value
        .filter((field) => processedData.value[field.id] !== undefined)
        .map((field) => ({
          id: field.id,
          label: field.label,
          sectionTitle: field.sectionTitle,
          type: field.type,
          value: processedData.value[field.id],
        }));
    });

    const procesarRespuesta = () => {
      errorMessage.value = "";
      processedData.value = null;

      const contenido = limpiarTextoJson(textareaContent.value);
      if (!contenido) {
        errorMessage.value = "Pega la respuesta JSON de la IA para continuar.";
        return;
      }

      let parsed;
      try {
        parsed = JSON.parse(contenido);
      } catch (e) {
        errorMessage.value = `El JSON no es válido: ${e.message}`;
        return;
      }

      if (Array.isArray(parsed)) parsed = parsed[0];
      if (!parsed || typeof parsed !== "object") {
        errorMessage.value = "La respuesta debe ser un objeto JSON con los campos del planeador.";
        return;
      }

      try {
        const resultado = {};
        fieldRows.value.forEach((field) => {
          if (isObservationField(field)) return;
          const raw = parsed[field.id];
          const vacio =
            raw === undefined ||
            raw === null ||
            (typeof raw === "string" && !raw.trim());

          if (vacio) {
            if (field.required) {
              throw new Error(`Falta el campo obligatorio "${field.label}".`);
            }
            return;
          }

          let value =
            typeof raw === "string" ? raw.trim() : String(raw).trim();

          if (field.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            throw new Error(
              `El campo "${field.label}" debe tener formato YYYY-MM-DD.`,
            );
          }

          resultado[field.id] = value;
        });

        if (!Object.keys(resultado).length) {
          throw new Error("No se encontraron campos válidos del planeador.");
        }

        processedData.value = resultado;
      } catch (err) {
        errorMessage.value = err.message;
        processedData.value = null;
      }
    };

    const loadSampleJson = () => {
      textareaContent.value = JSON.stringify(sampleObject.value, null, 2);
      procesarRespuesta();
    };

    const canContinue = computed(
      () =>
        !!(
          props.courseName ||
          props.areaName ||
          props.lessonTopic
        ) && fieldRows.value.length > 0,
    );
    const canApply = computed(
      () => !!processedData.value && previewRows.value.length > 0,
    );

    const nextStep = () => {
      if (currentStep.value === 1 && !canContinue.value) return;
      currentStep.value = Math.min(3, currentStep.value + 1);
    };

    const prevStep = () => {
      currentStep.value = Math.max(1, currentStep.value - 1);
    };

    const goToStep = (step) => {
      if (step <= currentStep.value) {
        currentStep.value = step;
      } else if (step === 2 && canContinue.value) {
        currentStep.value = 2;
      } else if (step === 3 && canApply.value) {
        currentStep.value = 3;
      }
    };

    const applyPlan = () => {
      if (!canApply.value) return;
      emit("apply", { ...processedData.value });
    };

    const generateWithAi = async () => {
      if (aiLoading.value || !canContinue.value) return;
      aiLoading.value = true;
      errorMessage.value = "";
      processedData.value = null;
      try {
        const res = await generateLessonPlanWithAi({
          lessonTopic: props.lessonTopic,
          courseName: props.courseName,
          areaName: props.areaName,
          duration: wizardData.duration,
          extraInstructions: wizardData.instructions,
          example: wizardData.example,
          fields: fieldRows.value.map((f) => ({
            id: f.id,
            label: f.label,
            type: f.type,
            required: !!f.required,
            description: f.description || "",
            sectionTitle: f.sectionTitle || "",
            isObservation: isObservationField(f),
          })),
        });
        textareaContent.value =
          res?.jsonText ||
          (res?.data ? JSON.stringify(res.data, null, 2) : "");
        procesarRespuesta();
      } catch (err) {
        errorMessage.value =
          err?.response?.data?.message ||
          err?.message ||
          "No se pudo generar la planeación con IA.";
      } finally {
        aiLoading.value = false;
      }
    };

    return {
      isSuperAdmin,
      developerMode,
      useDevFlow,
      aiLoading,
      generateWithAi,
      currentStep,
      wizardData,
      isPromptCopied,
      textareaContent,
      processedData,
      errorMessage,
      previewRows,
      sortedSections,
      fieldRows,
      generatedPrompt,
      canContinue,
      canApply,
      typeLabel,
      copyGeneratedPrompt,
      procesarRespuesta,
      loadSampleJson,
      nextStep,
      prevStep,
      goToStep,
      applyPlan,
      sparklesOutline,
      checkmarkOutline,
      copyOutline,
      documentTextOutline,
      alertCircleOutline,
    };
  },
};
</script>

<style scoped>
.qz-pw {
  display: flex;
  flex-direction: column;
  gap: 14px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}
.qz-pw-intro {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 16px;
  padding: 14px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-pw-icon {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: var(--qz-color-gold-bg, #fff6e7);
  color: #d97706;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}
.qz-pw-tag {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.6px;
  color: var(--ion-color-primary, #6a5ae0);
}
.qz-pw-sub {
  margin: 2px 0 0 0;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
}
.qz-stepper {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 16px;
  padding: 12px 10px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-step-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  color: var(--qz-color-text-muted, #858494);
}
.qz-step-num {
  width: 26px;
  height: 26px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  font-size: 12px;
  font-weight: 800;
  flex-shrink: 0;
}
.qz-step-item.is-active .qz-step-num {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
}
.qz-step-item.is-done .qz-step-num {
  background: rgba(16, 185, 129, 0.15);
  color: #059669;
}
.qz-step-label {
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}
.qz-step-item.is-active .qz-step-label {
  color: var(--qz-color-text-main, #0c092a);
}
.qz-step-line {
  height: 2px;
  flex: 1;
  min-width: 8px;
  border-radius: 9999px;
  background: var(--qz-color-purple-bg, #efeefc);
}
.qz-step-line.is-active {
  background: var(--ion-color-primary, #6a5ae0);
}
.qz-pw-body {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 16px;
  padding: 16px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-step-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.qz-readonly-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.qz-readonly-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: 12px;
  padding: 10px 12px;
}
.qz-readonly-item--full {
  grid-column: 1 / -1;
}
.qz-readonly-value {
  font-size: 13px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
  overflow-wrap: anywhere;
}
.qz-readonly-hint {
  margin: -4px 0 0 0;
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
}
.qz-form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.qz-form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.qz-code-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}
.qz-required {
  color: #ff5656;
}
.qz-input-line,
.qz-textarea,
.qz-json-textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.15));
  border-radius: 12px;
  padding: 10px 12px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
  outline: none;
}
.qz-input-line:focus,
.qz-textarea:focus,
.qz-json-textarea:focus {
  border-color: var(--ion-color-primary, #6a5ae0);
}
.qz-textarea {
  resize: vertical;
}
.qz-json-textarea {
  resize: vertical;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
}
.qz-schema-summary {
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: 14px;
  padding: 12px;
}
.qz-schema-summary-title {
  font-size: 12px;
  font-weight: 800;
  color: var(--ion-color-primary, #6a5ae0);
}
.qz-schema-summary p {
  margin: 4px 0 8px 0;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
}
.qz-schema-summary ul {
  margin: 0;
  padding-left: 18px;
}
.qz-schema-summary li {
  font-size: 12px;
  color: var(--qz-color-text-main, #0c092a);
  margin-bottom: 3px;
}
.qz-schema-summary small {
  color: var(--qz-color-text-muted, #858494);
  font-size: 10px;
  margin-left: 4px;
}
.qz-schema-empty {
  color: #d97706 !important;
}
.qz-prompt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.qz-prompt-badge {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.6px;
  color: var(--ion-color-primary, #6a5ae0);
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: 9999px;
  padding: 4px 10px;
}
.qz-copy-btn,
.qz-primary-btn,
.qz-secondary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 12px;
  padding: 9px 14px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  border: none;
}
.qz-copy-btn,
.qz-primary-btn {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
}
.qz-secondary-btn {
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
}
.qz-primary-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.qz-prompt-box {
  margin: 0;
  max-height: 260px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: 14px;
  padding: 14px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  line-height: 1.5;
  color: var(--qz-color-text-main, #0c092a);
}
.qz-instructions-alert {
  background: #fff8e6;
  border: 1px solid #ffe2a8;
  border-radius: 14px;
  padding: 12px 14px;
}
.qz-instructions-alert p {
  margin: 0 0 6px 0;
  font-size: 12px;
  color: #92400e;
}
.qz-instructions-alert ol {
  margin: 0;
  padding-left: 18px;
}
.qz-instructions-alert li {
  font-size: 12px;
  color: #92400e;
  margin-bottom: 3px;
}
.qz-paste-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.qz-error-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  background: rgba(255, 86, 86, 0.1);
  color: #d14343;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 12px;
}
.qz-preview-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.qz-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.qz-preview-head h4 {
  margin: 0;
  font-size: 13px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}
.qz-preview-head span {
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
}
.qz-preview-field {
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: 12px;
  padding: 10px 12px;
}
.qz-preview-section-name {
  display: block;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--ion-color-primary, #6a5ae0);
  letter-spacing: 0.4px;
}
.qz-preview-field strong {
  display: block;
  font-size: 12px;
  margin: 2px 0;
  color: var(--qz-color-text-main, #0c092a);
}
.qz-preview-field p {
  margin: 0;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
  white-space: pre-wrap;
}
.qz-pw-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 16px;
  padding: 12px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-mode-switcher-wrap {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.qz-mode-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.16));
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-muted, #6f6d85);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.qz-mode-pill.is-active {
  background: var(--qz-color-primary, #6a5ae0);
  color: #ffffff;
  border-color: var(--qz-color-primary, #6a5ae0);
}
.qz-ai-generate-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-top: 4px;
}
@media (max-width: 480px) {
  .qz-form-row,
  .qz-readonly-grid {
    grid-template-columns: 1fr;
  }
  .qz-readonly-item--full {
    grid-column: auto;
  }
  .qz-step-label {
    display: none;
  }
}
</style>
