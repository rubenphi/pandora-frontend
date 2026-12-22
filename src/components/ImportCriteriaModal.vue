<template>
  <ion-modal
    :is-open="isOpen"
    class="qz-import-modal qz-ai-modal"
    @didDismiss="$emit('close')"
  >
    <div class="qz-modal-sheet qz-ai-sheet">
      <!-- Cabecera -->
      <div class="qz-modal-header">
        <div class="qz-modal-title-wrap">
          <div class="qz-modal-icon">
            <ion-icon :icon="sparklesOutline"></ion-icon>
          </div>
          <div>
            <h2 class="qz-modal-title">Asistente de Criterios con IA</h2>
            <p class="qz-modal-sub">
              {{
                isSuperAdmin && developerMode
                  ? 'Modo desarrollador: genera o pega criterios en JSON'
                  : 'Genera automáticamente los criterios de evaluación para tu actividad'
              }}
            </p>
          </div>
        </div>

        <button
          type="button"
          class="qz-modal-close-btn"
          title="Cerrar modal"
          @click="$emit('close')"
        >
          <ion-icon :icon="closeOutline"></ion-icon>
        </button>
      </div>

      <!-- Selector de modo (Solo SuperAdmin) -->
      <div v-if="isSuperAdmin" class="qz-mode-switcher-bar">
        <button
          type="button"
          class="qz-mode-pill"
          :class="{ 'is-active': !developerMode }"
          @click="developerMode = false; currentStep = 1"
        >
          Nuestra IA
        </button>
        <button
          type="button"
          class="qz-mode-pill"
          :class="{ 'is-active': developerMode }"
          @click="developerMode = true"
        >
          Modo Desarrollador (Prompt / JSON)
        </button>
      </div>

      <!-- Stepper (Solo en Modo Desarrollador para SuperAdmin) -->
      <div v-if="isSuperAdmin && developerMode" class="qz-stepper">
        <button
          type="button"
          class="qz-step-item"
          :class="{ 'is-active': currentStep === 1, 'is-done': currentStep > 1 }"
          @click="currentStep = 1"
        >
          <span class="qz-step-num">1</span>
          <span class="qz-step-label">Configurar</span>
        </button>
        <div v-if="isSuperAdmin" class="qz-step-line" :class="{ 'is-active': currentStep > 1 }"></div>
        <button
          v-if="isSuperAdmin"
          type="button"
          class="qz-step-item"
          :class="{ 'is-active': currentStep === 2, 'is-done': currentStep > 2 }"
          @click="currentStep = 2"
        >
          <span class="qz-step-num">2</span>
          <span class="qz-step-label">Copiar Prompt</span>
        </button>
        <div class="qz-step-line" :class="{ 'is-active': currentStep > 2 }"></div>
        <button
          type="button"
          class="qz-step-item"
          :class="{ 'is-active': currentStep === 3, 'is-done': criteriosValidos.length > 0 }"
          @click="currentStep = 3"
        >
          <span class="qz-step-num">{{ isSuperAdmin ? 3 : 2 }}</span>
          <span class="qz-step-label">Pegar e Importar</span>
        </button>
      </div>

      <!-- Contenido -->
      <div class="qz-modal-body qz-ai-body">
        <!-- PASO 1 (o Vista única en modo Nuestra IA) -->
        <div v-show="!isSuperAdmin || !developerMode || currentStep === 1" class="qz-step-panel">
          <div class="qz-form-group">
            <label class="qz-code-label">Tema o actividad <span class="qz-required">*</span></label>
            <input
              v-model="wizardData.topic"
              type="text"
              class="qz-code-textarea qz-input-line"
              placeholder="Ej: Exposición oral, Proyecto final, Ensayo argumentativo..."
            />
          </div>

          <div class="qz-form-row">
            <div class="qz-form-group">
              <label class="qz-code-label">Cantidad de criterios</label>
              <input
                v-model.number="wizardData.criteriaCount"
                type="number"
                min="1"
                max="20"
                class="qz-code-textarea qz-input-line"
              />
            </div>
            <div class="qz-form-group">
              <label class="qz-code-label">Puntaje total</label>
              <input
                v-model.number="wizardData.totalScore"
                type="number"
                min="1"
                class="qz-code-textarea qz-input-line"
              />
            </div>
          </div>

          <div class="qz-form-group">
            <label class="qz-code-label">Instrucciones adicionales (opcional)</label>
            <textarea
              v-model="wizardData.description"
              rows="3"
              class="qz-code-textarea"
              placeholder="Ej: Enfocarse en claridad, organización, uso de fuentes y presentación..."
            ></textarea>
          </div>

          <div v-if="isSuperAdmin && developerMode" class="qz-form-group">
            <label class="qz-code-label">Ejemplo de criterio (opcional)</label>
            <textarea
              v-model="wizardData.example"
              rows="2"
              class="qz-code-textarea"
              placeholder="Ej: Organización y estructura del trabajo (15 pts)"
            ></textarea>
          </div>

          <div class="qz-step-actions qz-actions-between">
            <ai-action-button
              label="Generar con IA ahora"
              loading-label="Generando criterios..."
              :cost="1"
              :loading="isGeneratingAi"
              :disabled="!wizardData.topic.trim()"
              @click="handleGenerateCriteriaAi"
            />
            <button
              v-if="isSuperAdmin && developerMode"
              type="button"
              class="qz-action-pill-btn qz-btn--primary"
              :disabled="!wizardData.topic.trim()"
              @click="currentStep = 2"
            >
              <span>Continuar (Prompt)</span>
              <ion-icon :icon="arrowForwardOutline"></ion-icon>
            </button>
          </div>
        </div>

        <!-- PASO 2 (Solo SuperAdmin Modo Desarrollador) -->
        <div v-if="isSuperAdmin && developerMode" v-show="currentStep === 2" class="qz-step-panel">
          <div class="qz-prompt-box-wrap">
            <div class="qz-prompt-header">
              <span class="qz-prompt-badge">PROMPT OPTIMIZADO</span>
              <button
                type="button"
                class="qz-copy-btn"
                :class="{ 'is-copied': isPromptCopied }"
                @click="copyGeneratedPrompt"
              >
                <ion-icon :icon="isPromptCopied ? checkmarkOutline : copyOutline"></ion-icon>
                <span>{{ isPromptCopied ? '¡Copiado!' : 'Copiar Prompt' }}</span>
              </button>
            </div>
            <pre class="qz-prompt-box">{{ generatedPrompt }}</pre>
          </div>

          <div class="qz-instructions-alert">
            <div class="qz-alert-icon-wrap">
              <ion-icon :icon="sparklesOutline"></ion-icon>
            </div>
            <div class="qz-alert-text-wrap">
              <strong>Flujo de trabajo:</strong>
              <ol class="qz-steps-list">
                <li>Haz clic en <strong>"Copiar Prompt"</strong>.</li>
                <li>Pégalo en tu IA preferida (ChatGPT, Claude, Gemini) y ejecútala.</li>
                <li>Copia únicamente el array JSON devuelto por la IA.</li>
                <li>Avanza al <strong>Paso 3</strong> y pégalo para validar e importar.</li>
              </ol>
            </div>
          </div>

          <div class="qz-step-actions qz-actions-between">
            <button
              type="button"
              class="qz-action-pill-btn qz-btn--secondary"
              @click="currentStep = 1"
            >
              <ion-icon :icon="arrowBackOutline"></ion-icon>
              <span>Atrás</span>
            </button>
            <button
              type="button"
              class="qz-action-pill-btn qz-btn--primary"
              @click="currentStep = 3"
            >
              <span>Pegar JSON en el Paso 3</span>
              <ion-icon :icon="arrowForwardOutline"></ion-icon>
            </button>
          </div>
        </div>

        <!-- PASO 3 (En modo Nuestra IA se muestra directamente la previsualización al generar) -->
        <div v-show="(isSuperAdmin && developerMode && currentStep === 3) || ((!isSuperAdmin || !developerMode) && (criteriosValidos.length > 0 || errorMessage))" class="qz-step-panel">
          <div v-if="isSuperAdmin && developerMode" class="qz-form-group">
            <div class="qz-textarea-header">
              <label class="qz-code-label">Array de Objetos JSON</label>
              <button
                type="button"
                class="qz-mini-btn"
                title="Pegar ejemplo base"
                @click="loadSampleJson"
              >
                <span>Cargar ejemplo</span>
              </button>
            </div>
            <textarea
              v-model="textareaContent"
              rows="9"
              class="qz-code-textarea qz-code-font"
              :placeholder="placeholderText"
              @blur="procesarObjetos"
            ></textarea>
          </div>

          <div v-if="errorMessage" class="qz-error-notice">
            <ion-icon :icon="alertCircleOutline"></ion-icon>
            <span>{{ errorMessage }}</span>
          </div>

          <div v-if="isSuperAdmin && developerMode" class="qz-form-group">
            <button
              type="button"
              class="qz-action-pill-btn qz-btn--primary"
              style="width: 100%; justify-content: center;"
              @click="procesarObjetos"
            >
              <ion-icon :icon="checkmarkCircleOutline"></ion-icon>
              <span>Validar y Procesar JSON</span>
            </button>
          </div>

          <!-- Previsualización -->
          <div v-if="criteriosValidos.length > 0" class="qz-preview-section">
            <div class="qz-preview-header">
              <h3 class="qz-preview-title">
                Criterios detectados ({{ criteriosValidos.length }})
              </h3>
              <span class="qz-preview-points">{{ totalScorePreview }} pts total</span>
            </div>

            <div class="qz-preview-list">
              <div
                v-for="(crit, index) in criteriosValidos"
                :key="index"
                class="qz-preview-item"
              >
                <div class="qz-preview-index">{{ index + 1 }}</div>
                <div class="qz-preview-content">
                  <span class="qz-preview-desc">{{ crit.description }}</span>
                  <span class="qz-preview-score">{{ crit.score }} pts</span>
                </div>
              </div>
            </div>

            <div class="qz-final-submit-box">
              <button
                type="button"
                class="qz-btn-import-now"
                :disabled="isImporting"
                @click="importarCriterios"
              >
                <ion-spinner v-if="isImporting" name="crescent"></ion-spinner>
                <template v-else>
                  <ion-icon :icon="downloadOutline"></ion-icon>
                  <span>Importar {{ criteriosValidos.length }} Criterios</span>
                </template>
              </button>
            </div>
          </div>

          <div v-if="isSuperAdmin && developerMode" class="qz-step-actions qz-actions-between" style="margin-top: 16px;">
            <button
              type="button"
              class="qz-action-pill-btn qz-btn--secondary"
              @click="currentStep = 2"
            >
              <ion-icon :icon="arrowBackOutline"></ion-icon>
              <span>Volver al Prompt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </ion-modal>
</template>

<script>
import { ref, reactive, computed, watch } from "vue";
import { IonModal, IonIcon, IonSpinner } from "@ionic/vue";
import { esPlataformaSuperAdmin } from "../globalService";
import AiActionButton from "./AiActionButton.vue";
import { generateCriteriaWithAi } from "../services/aiService";
import {
  closeOutline,
  copyOutline,
  checkmarkOutline,
  sparklesOutline,
  arrowForwardOutline,
  arrowBackOutline,
  alertCircleOutline,
  checkmarkCircleOutline,
  downloadOutline,
} from "ionicons/icons";

export default {
  name: "ImportCriteriaModal",
  components: {
    IonModal,
    IonIcon,
    IonSpinner,
    AiActionButton,
  },
  props: {
    isOpen: {
      type: Boolean,
      required: true,
    },
    activityTitle: {
      type: String,
      default: "",
    },
    activityInstructions: {
      type: String,
      default: "",
    },
    lessonTopic: {
      type: String,
      default: "",
    },
    courseName: {
      type: String,
      default: "",
    },
    areaName: {
      type: String,
      default: "",
    },
    classifications: {
      type: Array,
      default: () => [],
    },
  },
  emits: ["close", "import"],
  setup(props, { emit }) {
    const currentStep = ref(1);
    const isPromptCopied = ref(false);
    const isImporting = ref(false);

    const wizardData = reactive({
      topic: props.activityTitle || "",
      criteriaCount: 5,
      totalScore: 100,
      description: "",
      example: "",
    });

    const placeholderText = `[
  {
    "description": "Organización y estructura del trabajo",
    "score": 20
  },
  {
    "description": "Claridad y coherencia en la redacción",
    "score": 30
  },
  {
    "description": "Uso adecuado de fuentes y referencias",
    "score": 25
  },
  {
    "description": "Presentación y formato",
    "score": 25
  }
]`;

    const generatedPrompt = computed(() => {
      let prompt = `Actúa como un experto pedagogo y evaluador. Genera una rúbrica de ${wizardData.criteriaCount} criterios de calificación para la actividad: "${wizardData.topic || "Actividad general"}".\n\n`;
      prompt += `- Puntaje total de la rúbrica: ${wizardData.totalScore} puntos.\n`;
      prompt += `- Cada criterio debe tener una descripción clara y un puntaje entero (score).\n`;
      prompt += `- La suma de los puntajes (score) de todos los criterios debe ser exactamente ${wizardData.totalScore}.\n`;

      if (wizardData.description) {
        prompt += `- Instrucciones adicionales del docente: ${wizardData.description}\n`;
      }
      if (wizardData.example) {
        prompt += `\nUsa como modelo de referencia este ejemplo proporcionado por el docente:\n"${wizardData.example}"\n`;
      }

      prompt += `\nREGLAS DE FORMATO ESTRICTAS:
1. Responde ÚNICAMENTE con un array JSON válido, sin bloques explicativos adicionales, sin texto antes ni después, sin markdown adicional que impida el parseo (devuelve solo el JSON limpio).
2. Cada objeto del array debe tener la estructura exacta:
[
  { "description": "Texto claro del criterio de calificación", "score": 10 },
  { "description": "Texto del criterio 2", "score": 15 }
]
3. Asegúrate de que las descripciones sean claras, medibles y que los puntajes sean números enteros positivos.`;

      return prompt;
    });

    const copyGeneratedPrompt = async () => {
      let exitoso = false;
      const texto = generatedPrompt.value;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(texto);
          exitoso = true;
        } catch (e) {
          console.log("Clipboard API falló:", e);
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
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        try {
          exitoso = document.execCommand("copy");
        } catch (err) {
          console.error("Error al copiar texto:", err);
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

    const isSuperAdmin = computed(() => esPlataformaSuperAdmin());
    const developerMode = ref(false);
    const textareaContent = ref("");
    const criteriosValidos = ref([]);
    const errorMessage = ref("");
    const isGeneratingAi = ref(false);

    const handleGenerateCriteriaAi = async () => {
      if (isGeneratingAi.value || !wizardData.topic.trim()) return;
      isGeneratingAi.value = true;
      errorMessage.value = "";
      try {
        const res = await generateCriteriaWithAi({
          topic: wizardData.topic,
          criteriaCount: wizardData.criteriaCount,
          totalScore: wizardData.totalScore,
          classifications: props.classifications,
          activityInstructions: props.activityInstructions || undefined,
          lessonTopic: props.lessonTopic || undefined,
          courseName: props.courseName || undefined,
          gradeLevel: props.courseName || undefined,
          areaName: props.areaName || undefined,
          extraInstructions: wizardData.description || undefined,
        });
        if (res?.jsonText) {
          textareaContent.value = res.jsonText;
          procesarObjetos();
          currentStep.value = 3;
        }
      } catch (err) {
        errorMessage.value =
          err?.response?.data?.message || "No se pudo generar criterios con IA.";
        currentStep.value = 3;
      } finally {
        isGeneratingAi.value = false;
      }
    };

    const limpiarTextoJson = (raw) => {
      if (!raw) return "";
      let texto = raw.trim();
      texto = texto.replace(/^```[a-zA-Z]*\s*/i, "").replace(/\s*```$/i, "").trim();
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
        .replace(/&amp;/g, "&");
      texto = texto
        .replace(/[\u201C\u201D\u201E\u00AB\u00BB]/g, '"')
        .replace(/[\u2018\u2019]/g, "'");
      texto = texto.replace(/\\\s*\n/g, "\n").replace(/\\\r\n/g, "\n");

      const firstBracket = texto.indexOf("[");
      const lastBracket = texto.lastIndexOf("]");
      const firstBrace = texto.indexOf("{");
      const lastBrace = texto.lastIndexOf("}");

      if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
        texto = texto.substring(firstBracket, lastBracket + 1);
      } else if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        texto = texto.substring(firstBrace, lastBrace + 1);
      }
      return texto.trim();
    };

    const procesarObjetos = () => {
      errorMessage.value = "";
      let contenido = textareaContent.value;

      if (!contenido || !contenido.trim()) {
        criteriosValidos.value = [];
        return;
      }

      const contenidoLimpio = limpiarTextoJson(contenido);
      let arrayObjetos = null;

      try {
        arrayObjetos = JSON.parse(contenidoLimpio);
      } catch (parseError) {
        if (contenidoLimpio.startsWith("{") && contenidoLimpio.endsWith("}")) {
          try {
            arrayObjetos = JSON.parse(`[${contenidoLimpio}]`);
          } catch (_) {
            errorMessage.value = "El JSON tiene errores de sintaxis: " + parseError.message;
            criteriosValidos.value = [];
            return;
          }
        } else {
          errorMessage.value = "El formato del texto no es un JSON válido: " + parseError.message;
          criteriosValidos.value = [];
          return;
        }
      }

      if (!Array.isArray(arrayObjetos) && typeof arrayObjetos === "object" && arrayObjetos !== null) {
        arrayObjetos = [arrayObjetos];
      }

      if (!Array.isArray(arrayObjetos)) {
        errorMessage.value = "El contenido JSON debe ser un Array [...] de criterios.";
        criteriosValidos.value = [];
        return;
      }

      const procesados = [];
      try {
        arrayObjetos.forEach((objeto, index) => {
          if (
            typeof objeto !== "object" ||
            !objeto ||
            typeof objeto.description !== "string"
          ) {
            throw new Error(`El criterio #${index + 1} no tiene 'description' válido.`);
          }
          const score = Number(objeto.score);
          if (isNaN(score)) {
            throw new Error(`El criterio #${index + 1} no tiene 'score' numérico.`);
          }
          procesados.push({
            description: objeto.description,
            score: score,
          });
        });
      } catch (err) {
        errorMessage.value = err.message;
        criteriosValidos.value = [];
        return;
      }

      criteriosValidos.value = procesados;
    };

    const totalScorePreview = computed(() =>
      criteriosValidos.value.reduce((sum, c) => sum + (Number(c.score) || 0), 0)
    );

    const loadSampleJson = () => {
      textareaContent.value = placeholderText;
      procesarObjetos();
    };

    const importarCriterios = () => {
      if (criteriosValidos.value.length === 0) {
        errorMessage.value = "No hay criterios válidos para importar.";
        return;
      }
      isImporting.value = true;
      emit("import", criteriosValidos.value.map((c) => ({ ...c })));
      isImporting.value = false;
      resetAll();
      emit("close");
    };

    const resetAll = () => {
      currentStep.value = 1;
      textareaContent.value = "";
      criteriosValidos.value = [];
      errorMessage.value = "";
      isPromptCopied.value = false;
      wizardData.topic = props.activityTitle || "";
      wizardData.criteriaCount = 5;
      wizardData.totalScore = 100;
      wizardData.description = "";
      wizardData.example = "";
    };

    watch(
      () => props.isOpen,
      (val) => {
        if (val) {
          resetAll();
        }
      }
    );

    return {
      currentStep,
      isSuperAdmin,
      developerMode,
      wizardData,
      isGeneratingAi,
      handleGenerateCriteriaAi,
      generatedPrompt,
      isPromptCopied,
      isImporting,
      copyGeneratedPrompt,
      textareaContent,
      placeholderText,
      criteriosValidos,
      errorMessage,
      totalScorePreview,
      loadSampleJson,
      procesarObjetos,
      importarCriterios,
      closeOutline,
      copyOutline,
      checkmarkOutline,
      sparklesOutline,
      arrowForwardOutline,
      arrowBackOutline,
      alertCircleOutline,
      checkmarkCircleOutline,
      downloadOutline,
    };
  },
};
</script>

<style scoped>
.qz-import-modal {
  --border-radius: 28px;
  --max-width: 680px;
  --height: auto;
  --max-height: 90vh;
}

.qz-mode-switcher-bar {
  display: flex;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 14px;
  background: rgba(106, 90, 224, 0.06);
  flex-shrink: 0;
}

.qz-mode-pill {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(106, 90, 224, 0.2);
  background: transparent;
  color: var(--qz-color-text-muted, #6b6880);
  font-family: inherit;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
}

.qz-mode-pill.is-active {
  background: var(--qz-color-purple-primary, #6a5ae0);
  border-color: var(--qz-color-purple-primary, #6a5ae0);
  color: #ffffff;
}

.qz-modal-sheet {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 28px;
  padding: 24px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 20px 50px rgba(106, 90, 224, 0.25);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.1));
  max-height: 88vh;
  overflow-y: auto;
}

.qz-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
}

.qz-modal-title-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qz-modal-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--qz-color-purple-bg, #efeefc);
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

.qz-modal-sub {
  margin: 2px 0 0 0;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-modal-close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--qz-color-purple-bg, #efeefc);
  border: none;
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
  color: var(--qz-color-text-main, #0c092a);
  background: #e5e3fa;
}

/* Stepper */
.qz-stepper {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: 9999px;
  padding: 6px 10px;
}

.qz-step-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 9999px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 12px;
  font-weight: 700;
  color: var(--qz-color-text-muted, #858494);
  transition: all 0.15s ease;
}

.qz-step-item.is-active {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
}

.qz-step-item.is-done .qz-step-num {
  background: #12b76a;
  color: #ffffff;
}

.qz-step-num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(106, 90, 224, 0.15);
  color: var(--ion-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  flex-shrink: 0;
}

.qz-step-item.is-active .qz-step-num {
  background: rgba(255, 255, 255, 0.25);
  color: #ffffff;
}

.qz-step-line {
  flex: 1;
  height: 2px;
  background: rgba(106, 90, 224, 0.15);
  border-radius: 2px;
  min-width: 8px;
}

.qz-step-line.is-active {
  background: var(--ion-color-primary, #6a5ae0);
}

/* Body */
.qz-modal-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-ai-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding-right: 4px;
}

.qz-step-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-form-row {
  display: flex;
  gap: 12px;
}

.qz-form-row .qz-form-group {
  flex: 1;
}

.qz-code-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--qz-color-text-muted, #858494);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.qz-required {
  color: #e53935;
}

.qz-code-textarea {
  width: 100%;
  background: var(--qz-color-purple-bg, #efeefc);
  border: 1.5px solid transparent;
  border-radius: var(--qz-radius-md, 16px);
  padding: 14px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  color: var(--qz-color-text-main, #0c092a);
  line-height: 1.5;
  resize: vertical;
  min-height: 60px;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.qz-code-textarea:focus {
  border-color: var(--ion-color-primary, #6a5ae0);
  background: #ffffff;
}

.qz-input-line {
  min-height: 44px;
  resize: none;
}

.qz-code-font {
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  font-size: 12px;
  line-height: 1.45;
}

.qz-textarea-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2px;
}

.qz-mini-btn {
  background: transparent;
  border: none;
  color: var(--ion-color-primary, #6a5ae0);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  outline: none;
}

.qz-mini-btn:hover {
  text-decoration: underline;
}

.qz-error-notice {
  background: #fff0f0;
  border: 1px solid #ffccd7;
  color: #ff5656;
  border-radius: 12px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
}

/* Prompt box */
.qz-prompt-box-wrap {
  background: #17132e;
  border-radius: var(--qz-radius-lg, 16px);
  padding: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.qz-prompt-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.qz-prompt-badge {
  font-size: 10px;
  font-weight: 800;
  color: #a39bf0;
  letter-spacing: 0.6px;
}

.qz-copy-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  border: none;
  padding: 6px 12px;
  border-radius: 9999px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  outline: none;
  transition: transform 0.15s ease, background 0.15s ease;
}

.qz-copy-btn:active {
  transform: scale(0.95);
}

.qz-copy-btn.is-copied {
  background: #12b76a;
}

.qz-prompt-box {
  margin: 0;
  max-height: 220px;
  overflow-y: auto;
  font-family: "Courier New", Courier, monospace;
  font-size: 12px;
  color: #e3e0fc;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.45;
}

/* Instructions alert */
.qz-instructions-alert {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: var(--qz-radius-md, 14px);
  padding: 12px 14px;
  border: 1px solid rgba(106, 90, 224, 0.12);
}

.qz-alert-icon-wrap {
  font-size: 20px;
  color: var(--ion-color-primary, #6a5ae0);
  margin-top: 1px;
  flex-shrink: 0;
}

.qz-alert-text-wrap {
  font-size: 12px;
  color: var(--qz-color-text-main, #0c092a);
  line-height: 1.45;
}

.qz-steps-list {
  margin: 6px 0 0 0;
  padding-left: 18px;
}

.qz-steps-list li {
  margin-bottom: 4px;
}

/* Actions */
.qz-step-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.qz-actions-between {
  justify-content: space-between;
}

.qz-action-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 9999px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  border: none;
  transition: all 0.15s ease;
  outline: none;
}

.qz-btn--primary {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.25);
}

.qz-btn--secondary {
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  border: 1px solid rgba(106, 90, 224, 0.18);
}

.qz-action-pill-btn:active {
  transform: scale(0.96);
}

.qz-action-pill-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* Preview */
.qz-preview-section {
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: var(--qz-radius-md, 14px);
  padding: 12px 14px;
}

.qz-preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.qz-preview-title {
  margin: 0;
  font-size: 13px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-preview-points {
  font-size: 11px;
  font-weight: 700;
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-preview-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 240px;
  overflow-y: auto;
}

.qz-preview-item {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #ffffff;
  border-radius: 10px;
  padding: 8px 10px;
  border: 1px solid rgba(106, 90, 224, 0.08);
}

.qz-preview-index {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  flex-shrink: 0;
}

.qz-preview-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.qz-preview-desc {
  font-size: 12px;
  font-weight: 600;
  color: var(--qz-color-text-main, #0c092a);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.qz-preview-score {
  font-size: 11px;
  font-weight: 800;
  color: var(--ion-color-primary, #6a5ae0);
  flex-shrink: 0;
}

.qz-final-submit-box {
  margin-top: 12px;
}

.qz-btn-import-now {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  border: none;
  border-radius: 9999px;
  padding: 12px 20px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  outline: none;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.25);
  transition: transform 0.15s ease, background 0.15s ease;
}

.qz-btn-import-now:active {
  transform: scale(0.97);
}

.qz-btn-import-now:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-modal-sheet {
    background: #1d1838;
    color: #f7f7fd;
    border-color: rgba(255, 255, 255, 0.12);
  }
  body:not(.light) .qz-modal-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-modal-close-btn {
    background: #28214b;
    color: #f7f7fd;
  }
  body:not(.light) .qz-code-textarea {
    background: #17132e;
    color: #f7f7fd;
    border-color: rgba(255, 255, 255, 0.12);
  }
  body:not(.light) .qz-code-textarea:focus {
    background: #231d42;
  }
  body:not(.light) .qz-stepper {
    background: #231d42;
  }
  body:not(.light) .qz-step-item {
    color: #9e9bb8;
  }
  body:not(.light) .qz-step-item.is-active {
    background: #6a5ae0;
    color: #ffffff;
  }
  body:not(.light) .qz-instructions-alert {
    background: #231d42;
  }
  body:not(.light) .qz-alert-text-wrap {
    color: #f7f7fd;
  }
  body:not(.light) .qz-preview-section {
    background: #231d42;
  }
  body:not(.light) .qz-preview-item {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-preview-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-preview-desc {
    color: #f7f7fd;
  }
}

:global(body.dark) .qz-modal-sheet,
:global(html.dark) .qz-modal-sheet,
:global(.dark) .qz-modal-sheet {
  background: #1d1838;
  color: #f7f7fd;
  border-color: rgba(255, 255, 255, 0.12);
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
:global(body.dark) .qz-code-textarea,
:global(html.dark) .qz-code-textarea,
:global(.dark) .qz-code-textarea {
  background: #17132e;
  color: #f7f7fd;
  border-color: rgba(255, 255, 255, 0.12);
}
:global(body.dark) .qz-stepper,
:global(html.dark) .qz-stepper,
:global(.dark) .qz-stepper {
  background: #231d42;
}
:global(body.dark) .qz-step-item,
:global(html.dark) .qz-step-item,
:global(.dark) .qz-step-item {
  color: #9e9bb8;
}
:global(body.dark) .qz-preview-item,
:global(html.dark) .qz-preview-item,
:global(.dark) .qz-preview-item {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
}
</style>