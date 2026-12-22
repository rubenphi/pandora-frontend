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
              v-if="materialId"
              type="button"
              class="qz-circle-btn qz-btn--delete"
              title="Eliminar material"
              @click="deleteMaterial"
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

        <!-- 3. Formulario Queezy de Material de Apoyo -->
        <form class="qz-form-container" @submit.prevent="saveMaterial">
          <!-- CAMPO 1: Título -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--purple">
                <ion-icon :icon="createOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Título del Material</label>
                <p class="qz-field-desc">
                  Nombre descriptivo para el recurso de consulta
                </p>
              </div>
            </div>
            <div class="qz-input-wrap">
              <input
                type="text"
                v-model="materialForm.title"
                placeholder="Ej. Guía de lectura: Fracciones equivalentes"
                class="qz-text-input"
                required
              />
            </div>
          </div>

          <!-- CAMPO 2: Tipo de Material -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--gold">
                <ion-icon :icon="layersOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Tipo de Material</label>
                <p class="qz-field-desc">
                  Elige el formato del recurso de apoyo
                </p>
              </div>
            </div>
            <div class="qz-types-grid">
              <button
                v-for="opt in materialTypeOptions"
                :key="opt.value"
                type="button"
                class="qz-type-chip"
                :class="{ 'is-active': materialForm.type === opt.value }"
                @click="handleTypeChange(opt.value)"
              >
                <ion-icon :icon="opt.icon" class="qz-type-chip-icon"></ion-icon>
                <span>{{ opt.label }}</span>
              </button>
            </div>
          </div>

          <!-- CAMPO 3: Archivo o URL externa (solo si no es texto) -->
          <div v-if="!isTextType" class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--purple">
                <ion-icon :icon="cloudUploadOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">Archivo o Enlace</label>
                <p class="qz-field-desc">
                  Sube un archivo desde tu dispositivo o pega una URL externa
                </p>
              </div>
            </div>

            <div class="qz-upload-actions">
              <button
                type="button"
                class="qz-upload-btn"
                :disabled="isUploading"
                @click="triggerFileInput"
              >
                <ion-spinner
                  v-if="isUploading"
                  name="crescent"
                  class="qz-btn-spinner"
                ></ion-spinner>
                <template v-else>
                  <ion-icon :icon="cloudUploadOutline"></ion-icon>
                  <span>{{
                    uploadedFileUrl ? "Cambiar archivo" : "Seleccionar archivo"
                  }}</span>
                </template>
              </button>

              <input
                type="file"
                ref="hiddenFileInput"
                :accept="currentAcceptAttribute"
                @change="handleFileUpload"
                style="display: none"
              />
            </div>

            <!-- Generación de IMAGEN con IA (solo permitido para IMAGE, nunca VIDEO ni PDF) -->
            <div v-if="materialForm.type === 'IMAGE'" class="qz-ai-inline-box">
              <label class="qz-ai-inline-label">Generar imagen educativa con IA</label>
              <div class="qz-ai-inline-row">
                <input
                  v-model.trim="aiImagePrompt"
                  type="text"
                  class="qz-text-input"
                  placeholder="Describe la imagen (ej. Ciclo del agua con flechas)"
                />
                <ai-action-button
                  label="Generar imagen"
                  loading-label="Generando imagen..."
                  :cost="4"
                  :loading="isGeneratingAi"
                  :disabled="!aiImagePrompt && !materialForm.title && !lessonDetails?.topic"
                  @click="handleGenerateAiImage"
                />
              </div>
            </div>

            <!-- Vista Previa -->
            <div
              v-if="previewSource"
              :key="materialForm.type + previewSource"
              class="qz-preview-box"
            >
              <span class="qz-preview-label">Vista Previa</span>
              <div class="qz-preview-container">
                <SafeMedia
                  v-if="materialForm.type === 'IMAGE'"
                  :src="previewSource"
                  type="image"
                  alt="Vista previa del material"
                />
                <SafeMedia
                  v-else-if="materialForm.type === 'VIDEO'"
                  :src="previewSource"
                  type="video"
                />
                <SafeMedia
                  v-else-if="materialForm.type === 'AUDIO'"
                  :src="previewSource"
                  type="audio"
                  variant="compact"
                />
                <SafeMedia
                  v-else-if="materialForm.type === 'PDF'"
                  :src="previewSource"
                  type="pdf"
                />
                <a
                  v-else-if="materialForm.type === 'DOC'"
                  :href="previewSource"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="qz-preview-link"
                >
                  <ion-icon :icon="documentAttachOutline"></ion-icon>
                  <span>Abrir documento</span>
                </a>
                <span v-else class="qz-preview-fallback">
                  Archivo listo para guardar.
                </span>
              </div>
            </div>
          </div>

          <!-- CAMPO 4: Contenido o descripción -->
          <div class="qz-form-card">
            <div class="qz-card-header">
              <div class="qz-field-icon qz-icon--purple">
                <ion-icon :icon="documentTextOutline"></ion-icon>
              </div>
              <div class="qz-card-header-texts">
                <label class="qz-field-label">
                  {{
                    isTextType
                      ? "Contenido del Material"
                      : "Descripción o Notas (Opcional)"
                  }}
                </label>
                <p class="qz-field-desc">
                  {{
                    materialForm.type === "TEXT_SHORT"
                      ? "Texto breve de consulta para el estudiante"
                      : "Redacta el contenido de lectura, notas o instrucciones de apoyo"
                  }}
                </p>
              </div>
            </div>

            <!-- Generación de TEXTO con IA (solo TEXT_RICH y TEXT_SHORT) -->
            <div v-if="isTextType" class="qz-ai-inline-box">
              <label class="qz-ai-inline-label">
                {{
                  materialForm.type === "TEXT_SHORT"
                    ? "Generar texto corto con IA"
                    : "Generar lectura educativa con IA"
                }}
              </label>
              <div class="qz-ai-inline-row">
                <input
                  v-model.trim="aiTextPrompt"
                  type="text"
                  class="qz-text-input"
                  placeholder="Tema o indicaciones (si se deja vacío usa el título)"
                />
                <ai-action-button
                  :label="materialForm.type === 'TEXT_SHORT' ? 'Generar texto corto' : 'Generar lectura'"
                  loading-label="Redactando..."
                  :cost="1"
                  :loading="isGeneratingAi"
                  :disabled="!aiTextPrompt && !materialForm.title && !lessonDetails?.topic"
                  @click="handleGenerateAiText"
                />
              </div>
            </div>

            <div v-if="materialForm.type === 'TEXT_SHORT'" class="qz-input-wrap">
              <textarea
                v-model="materialForm.content"
                rows="4"
                placeholder="Escribe aquí el texto corto del material..."
                class="qz-text-input qz-textarea-input"
              ></textarea>
            </div>
            <div v-else class="qz-editor-container">
              <tiptap-editor v-model="materialForm.content" />
            </div>
          </div>

          <!-- BOTÓN DE ACCIÓN FINAL -->
          <div class="qz-actions-footer">
            <button
              type="submit"
              class="qz-submit-btn"
              :disabled="isSaving || isUploading"
            >
              <ion-spinner
                v-if="isSaving"
                name="crescent"
                class="qz-btn-spinner"
              ></ion-spinner>
              <template v-else>
                <ion-icon :icon="checkmarkOutline"></ion-icon>
                <span>{{
                  materialId ? "Guardar Cambios" : "Guardar Material"
                }}</span>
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
  IonSpinner,
  alertController,
} from "@ionic/vue";
import { basedeURL, tokenHeader, usuarioGet } from "../globalService";
import {
  arrowBackOutline,
  trashOutline,
  createOutline,
  layersOutline,
  documentTextOutline,
  documentAttachOutline,
  cloudUploadOutline,
  checkmarkOutline,
  schoolOutline,
  videocamOutline,
  imageOutline,
  musicalNotesOutline,
  readerOutline,
  textOutline,
  documentOutline,
} from "ionicons/icons";
import TiptapEditor from "../components/TiptapEditor.vue";
import AiActionButton from "../components/AiActionButton.vue";
import SafeMedia from "../components/common/SafeMedia.vue";
import {
  generateMaterialTextWithAi,
  generateImageWithAi,
} from "../services/aiService";

const ALLOWED_EXTENSIONS = {
  PDF: ["pdf"],
  IMAGE: ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg"],
  VIDEO: ["mp4", "webm", "ogg", "mov", "avi", "mkv"],
  AUDIO: ["mp3", "wav", "ogg", "aac", "flac", "m4a"],
  DOC: ["doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "rtf", "odt"],
};

const ACCEPT_BY_TYPE = {
  PDF: ".pdf,application/pdf",
  IMAGE: "image/*",
  VIDEO: "video/*",
  AUDIO: "audio/*",
  DOC: ".doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.rtf,.odt",
};

export default {
  name: "CrearMaterial",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonSpinner,
    TiptapEditor,
    AiActionButton,
    SafeMedia,
  },
  setup() {
    const urlBackend = basedeURL();
    const router = useRouter();
    const mroute = useRoute();

    const lessonId = ref(null);
    const materialId = ref(null);
    const usuario = ref(null);
    const lessonDetails = ref(null);
    const uploadedFileUrl = ref("");
    const originalFileUrl = ref("");
    const backUrl = ref("");
    const isSaving = ref(false);
    const isUploading = ref(false);
    const hiddenFileInput = ref(null);
    const isGeneratingAi = ref(false);
    const aiTextPrompt = ref("");
    const aiImagePrompt = ref("");

    const materialTypeOptions = [
      { value: "TEXT_RICH", label: "Lectura", icon: readerOutline },
      { value: "TEXT_SHORT", label: "Texto Corto", icon: textOutline },
      { value: "PDF", label: "PDF", icon: documentOutline },
      { value: "DOC", label: "Documento", icon: documentAttachOutline },
      { value: "IMAGE", label: "Imagen", icon: imageOutline },
      { value: "VIDEO", label: "Video", icon: videocamOutline },
      { value: "AUDIO", label: "Audio", icon: musicalNotesOutline },
    ];

    const materialForm = ref({
      id: null,
      title: "",
      type: "PDF",
      content: "",
      url: "",
      lessonId: null,
      instituteId: null,
    });

    const pageTitle = computed(() => {
      return materialId.value
        ? "Editar Material de Apoyo"
        : "Nuevo Material de Apoyo";
    });

    const isTextType = computed(() => {
      return (
        materialForm.value.type === "TEXT_RICH" ||
        materialForm.value.type === "TEXT_SHORT"
      );
    });

    const currentAcceptAttribute = computed(() => {
      return ACCEPT_BY_TYPE[materialForm.value.type] || "*/*";
    });

    const previewSource = computed(() => {
      const raw = uploadedFileUrl.value?.trim();
      if (!raw) return "";
      if (
        raw.startsWith("http://") ||
        raw.startsWith("https://") ||
        raw.startsWith("data:")
      ) {
        return raw;
      }
      const base = (basedeURL() || axios.defaults.baseURL || urlBackend || "").replace(/\/$/, "");
      const cleanPath = raw.startsWith("/") ? raw : `/${raw}`;
      return `${base}${cleanPath}`;
    });

    const showAlert = async (header, message) => {
      const alert = await alertController.create({
        header,
        message,
        buttons: ["OK"],
      });
      await alert.present();
    };

    const buildLessonBackUrl = (lesson) => {
      if (!lesson?.course || !lesson?.area || !lesson?.period || !lesson?.year) {
        return "";
      }
      return `/lecciones/${lesson.course.id}/${lesson.area.id}/${lesson.period.id}/${lesson.year}${
        lesson.type ? "/" + lesson.type : ""
      }`;
    };

    const handleTypeChange = (newType) => {
      if (materialForm.value.type !== newType) {
        uploadedFileUrl.value = "";
        materialForm.value.url = "";
        if (hiddenFileInput.value) {
          hiddenFileInput.value.value = "";
        }
      }
      materialForm.value.type = newType;
    };

    const triggerFileInput = () => {
      hiddenFileInput.value?.click();
    };

    onIonViewWillEnter(async () => {
      const routeLessonId = mroute.params.lessonId
        ? parseInt(mroute.params.lessonId, 10)
        : null;
      lessonId.value = routeLessonId;
      materialId.value = mroute.params.id
        ? parseInt(mroute.params.id, 10)
        : null;

      usuario.value = usuarioGet();
      const instituteId = usuario.value?.institute?.id || 1;

      materialForm.value = {
        id: materialId.value,
        title: "",
        type: "PDF",
        content: "",
        url: "",
        lessonId: lessonId.value,
        instituteId,
      };
      uploadedFileUrl.value = "";
      originalFileUrl.value = "";
      lessonDetails.value = null;
      backUrl.value = "";

      try {
        const copiedMaterialString = sessionStorage.getItem("copiedMaterial");

        if (copiedMaterialString) {
          const copiedMaterial = JSON.parse(copiedMaterialString);
          materialForm.value.title = copiedMaterial.title || "";
          materialForm.value.type = copiedMaterial.type || "PDF";
          materialForm.value.content = copiedMaterial.content || "";
          materialForm.value.url = copiedMaterial.url || "";
          materialForm.value.id = null;
          materialId.value = null;
          uploadedFileUrl.value = copiedMaterial.url || "";
          sessionStorage.removeItem("copiedMaterial");
        } else if (materialId.value) {
          const materialResponse = await axios.get(
            `/materials/${materialId.value}`,
            tokenHeader()
          );
          const mat = materialResponse.data;
          if (!lessonId.value && mat.lesson?.id) {
            lessonId.value = mat.lesson.id;
            materialForm.value.lessonId = mat.lesson.id;
          }
          materialForm.value.title = mat.title || "";
          materialForm.value.type = mat.type || "PDF";
          materialForm.value.content = mat.content || "";
          materialForm.value.url = mat.url || "";
          materialForm.value.instituteId = mat.institute?.id || instituteId;
          uploadedFileUrl.value = mat.url || "";
          originalFileUrl.value = mat.url || "";
        }

        if (lessonId.value) {
          const response = await axios.get(
            `/lessons/${lessonId.value}`,
            tokenHeader()
          );
          lessonDetails.value = response.data;
          backUrl.value = buildLessonBackUrl(response.data);
        }
      } catch (error) {
        console.error("Error cargando datos del material o lección:", error);
      }
    });

    const handleFileUpload = async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const materialType = materialForm.value.type;
      const fileExtension = file.name.split(".").pop().toLowerCase();
      const allowed = ALLOWED_EXTENSIONS[materialType];

      if (allowed && !allowed.includes(fileExtension)) {
        if (hiddenFileInput.value) {
          hiddenFileInput.value.value = "";
        }
        await showAlert(
          "Archivo no compatible",
          `Para el tipo "${materialType}", solo se permiten archivos: ${allowed.join(", ")}.`
        );
        return;
      }

      const previousFileUrl = uploadedFileUrl.value;
      const formData = new FormData();
      formData.append("file", file);

      isUploading.value = true;
      try {
        const response = await axios.post(
          "/files/upload",
          formData,
          tokenHeader()
        );
        const newFileUrl = response.data?.url || "";
        uploadedFileUrl.value = newFileUrl;
        materialForm.value.url = newFileUrl;

        // Limpiar archivo temporal previo si no es el original del material editado
        if (
          previousFileUrl &&
          previousFileUrl !== newFileUrl &&
          previousFileUrl !== originalFileUrl.value &&
          !previousFileUrl.startsWith("http")
        ) {
          try {
            const filename = previousFileUrl.split("/").pop();
            if (filename) {
              await axios.delete(`/files/uploads/${filename}`, tokenHeader());
            }
          } catch (cleanupErr) {
            console.error("Error eliminando archivo temporal previo:", cleanupErr);
          }
        }
      } catch (error) {
        console.error("Error subiendo archivo:", error);
        await showAlert(
          "Error de carga",
          "No se pudo subir el archivo. Verifica tu conexión e intenta de nuevo."
        );
      } finally {
        isUploading.value = false;
      }
    };

    const rememberLessonSection = () => {
      if (lessonId.value) {
        sessionStorage.setItem("lastActiveLessonId", String(lessonId.value));
        sessionStorage.setItem("lastActiveSection", "materiales");
      }
    };

    const navigateAfterSaveOrDelete = () => {
      rememberLessonSection();
      if (backUrl.value) {
        router.push(backUrl.value);
      } else {
        router.back();
      }
    };

    const saveMaterial = async () => {
      const trimmedTitle = materialForm.value.title?.trim();
      if (!trimmedTitle) {
        await showAlert("Campo requerido", "El título del material es obligatorio.");
        return;
      }

      const trimmedUrl = uploadedFileUrl.value?.trim() || "";
      if (!isTextType.value && !trimmedUrl) {
        await showAlert(
          "Archivo requerido",
          "Sube un archivo local (o genera una imagen con IA) para este tipo de material."
        );
        return;
      }

      const materialData = {
        title: trimmedTitle,
        type: materialForm.value.type,
        lessonId: Number(lessonId.value),
        instituteId: Number(materialForm.value.instituteId),
        exist: true,
        content: materialForm.value.content || "",
        url: isTextType.value ? undefined : trimmedUrl,
      };

      isSaving.value = true;
      try {
        if (materialId.value) {
          await axios.patch(
            `/materials/${materialId.value}`,
            materialData,
            tokenHeader()
          );
        } else {
          await axios.post("/materials", materialData, tokenHeader());
        }
        navigateAfterSaveOrDelete();
      } catch (error) {
        console.error("Error guardando material:", error);
        await showAlert(
          "Error al guardar",
          "No se pudo guardar el material de apoyo. Intenta de nuevo."
        );
      } finally {
        isSaving.value = false;
      }
    };

    const deleteMaterial = async () => {
      const alert = await alertController.create({
        header: "Confirmar eliminación",
        message:
          "¿Estás seguro de que quieres eliminar este material de apoyo permanentemente?",
        buttons: [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Eliminar",
            role: "destructive",
            handler: async () => {
              try {
                await axios.delete(
                  `/materials/${materialId.value}`,
                  tokenHeader()
                );
                navigateAfterSaveOrDelete();
              } catch (error) {
                console.error("Error eliminando material:", error);
                await showAlert("Error", "No se pudo eliminar el material.");
              }
            },
          },
        ],
      });
      await alert.present();
    };

    const goBack = () => {
      navigateAfterSaveOrDelete();
    };

    const handleGenerateAiText = async () => {
      if (isGeneratingAi.value || !isTextType.value) return;
      const topic =
        aiTextPrompt.value ||
        materialForm.value.title ||
        lessonDetails.value?.topic;
      if (!topic) return;
      isGeneratingAi.value = true;
      try {
        const res = await generateMaterialTextWithAi({
          type: materialForm.value.type,
          topic,
          title: materialForm.value.title,
          courseName: lessonDetails.value?.course?.name,
          gradeLevel:
            lessonDetails.value?.course?.grade?.name ||
            lessonDetails.value?.course?.name,
          areaName: lessonDetails.value?.area?.name,
          extraInstructions: aiTextPrompt.value || undefined,
        });
        if (!materialForm.value.title?.trim()) {
          materialForm.value.title =
            res?.title?.trim() || topic.replace(/\s+/g, " ").trim().slice(0, 70);
        }
        if (res?.content) {
          materialForm.value.content = res.content;
        }
      } catch (err) {
        await showAlert(
          "No se pudo generar con IA",
          err?.response?.data?.message || err?.message || "Intenta nuevamente más tarde."
        );
      } finally {
        isGeneratingAi.value = false;
      }
    };

    const handleGenerateAiImage = async () => {
      if (isGeneratingAi.value || materialForm.value.type !== "IMAGE") return;
      const prompt =
        aiImagePrompt.value ||
        materialForm.value.title ||
        lessonDetails.value?.topic;
      if (!prompt) return;
      isGeneratingAi.value = true;
      try {
        const res = await generateImageWithAi({
          prompt,
          context: [
            lessonDetails.value?.course?.name,
            lessonDetails.value?.area?.name,
            lessonDetails.value?.topic,
          ]
            .filter(Boolean)
            .join(" · "),
        });
        if (!res?.imageBase64) {
          throw new Error("La IA no devolvió datos de imagen.");
        }
        const mimeType = res.mimeType || "image/png";
        const fileName = res.fileName || "ia-material.png";
        isUploading.value = true;
        if (!materialForm.value.title?.trim()) {
          materialForm.value.title = prompt.replace(/\s+/g, " ").trim().slice(0, 70);
        }
        const uploadResp = await axios.post(
          "/files/upload-base64",
          {
            base64: res.imageBase64,
            mimeType,
            fileName,
            module: "materials",
          },
          tokenHeader()
        );
        const newFileUrl = uploadResp.data?.url || "";
        if (!newFileUrl) {
          throw new Error("No se recibió la URL del archivo guardado en el dispositivo.");
        }
        uploadedFileUrl.value = newFileUrl;
        materialForm.value.url = newFileUrl;
      } catch (err) {
        await showAlert(
          "No se pudo generar la imagen",
          err?.response?.data?.message || err?.message || "Intenta nuevamente más tarde."
        );
      } finally {
        isUploading.value = false;
        isGeneratingAi.value = false;
      }
    };

    return {
      materialId,
      lessonId,
      lessonDetails,
      materialForm,
      materialTypeOptions,
      uploadedFileUrl,
      previewSource,
      isTextType,
      currentAcceptAttribute,
      hiddenFileInput,
      isSaving,
      isUploading,
      isGeneratingAi,
      aiTextPrompt,
      aiImagePrompt,
      handleGenerateAiText,
      handleGenerateAiImage,
      pageTitle,
      handleTypeChange,
      triggerFileInput,
      handleFileUpload,
      saveMaterial,
      deleteMaterial,
      goBack,
      arrowBackOutline,
      trashOutline,
      createOutline,
      layersOutline,
      documentTextOutline,
      documentAttachOutline,
      cloudUploadOutline,
      checkmarkOutline,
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
  color: #e53935;
  background: #fff5f5;
  border-color: #ffdce0;
}

.qz-placeholder-btn {
  width: 42px;
  height: 42px;
}

/* ==========================================================================
   2. TARJETA INFORMATIVA DE LECCIÓN ASOCIADA
   ========================================================================== */
.qz-lesson-chip-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, #eceaf9);
  border-radius: 18px;
  padding: 12px 16px;
  margin-bottom: 16px;
  box-shadow: 0 4px 16px rgba(106, 90, 224, 0.05);
}

.qz-lesson-icon-box {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: #f0edff;
  color: var(--qz-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}

.qz-lesson-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.qz-lesson-pre {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--qz-color-primary, #6a5ae0);
  margin-bottom: 2px;
}

.qz-lesson-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qz-lesson-course {
  font-size: 12px;
  font-weight: 500;
  color: var(--qz-color-text-muted, #858494);
  margin-top: 2px;
}

/* ==========================================================================
   3. FORMULARIO & TARJETAS DE CAMPOS
   ========================================================================== */
.qz-form-container {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-form-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 22px;
  padding: 16px;
  box-shadow: 0 4px 20px rgba(106, 90, 224, 0.04);
  border: 1px solid var(--qz-color-border, #eceaf9);
}

.qz-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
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
  background: #f0edff;
  color: #6a5ae0;
}

.qz-icon--gold {
  background: #fff4df;
  color: #f59e0b;
}

.qz-card-header-texts {
  display: flex;
  flex-direction: column;
}

.qz-field-label {
  font-size: 15px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
  margin: 0;
}

.qz-field-desc {
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
  margin: 2px 0 0 0;
  line-height: 1.3;
}

/* Inputs */
.qz-input-wrap {
  width: 100%;
}

.qz-text-input {
  width: 100%;
  box-sizing: border-box;
  background: #f8f7fd;
  border: 1.5px solid #e6e4f2;
  border-radius: 14px;
  padding: 13px 16px;
  font-size: 15px;
  font-weight: 500;
  color: var(--qz-color-text-main, #0c092a);
  font-family: inherit;
  outline: none;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.qz-text-input:focus {
  border-color: var(--qz-color-primary, #6a5ae0);
  background: #ffffff;
}

.qz-text-input::placeholder {
  color: #a9a7b8;
  font-weight: 400;
}

.qz-textarea-input {
  resize: vertical;
  min-height: 110px;
  line-height: 1.45;
}

/* Selector de Tipos de Material */
.qz-types-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.qz-type-chip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 8px;
  border-radius: 14px;
  background: #f8f7fd;
  border: 1.5px solid #e6e4f2;
  color: var(--qz-color-text-main, #0c092a);
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s ease;
}

.qz-type-chip-icon {
  font-size: 17px;
  color: #6a5ae0;
  flex-shrink: 0;
}

.qz-type-chip.is-active {
  background: #6a5ae0;
  border-color: #6a5ae0;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.25);
}

.qz-type-chip.is-active .qz-type-chip-icon {
  color: #ffffff;
}

/* Subida de archivos y vista previa */
.qz-upload-actions {
  margin-bottom: 12px;
}

.qz-upload-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 14px;
  border: 1.5px dashed #6a5ae0;
  background: #f3f1fe;
  color: #6a5ae0;
  font-size: 14px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.15s ease;
}

.qz-upload-btn:hover:not(:disabled) {
  background: #e9e4fd;
}

.qz-upload-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.qz-preview-box {
  margin-top: 14px;
}

.qz-preview-label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--qz-color-text-muted, #858494);
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.qz-preview-container {
  border: 1px solid #e6e4f2;
  padding: 12px;
  border-radius: 14px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 140px;
  background-color: #f8f7fd;
}

.qz-preview-image,
.qz-preview-video,
.qz-preview-audio {
  max-width: 100%;
  max-height: 240px;
  border-radius: 10px;
  display: block;
  margin: auto;
}

.qz-preview-iframe {
  width: 100%;
  height: 240px;
  border: none;
  border-radius: 10px;
}

.qz-preview-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: #6a5ae0;
  text-decoration: none;
  padding: 10px 16px;
  border-radius: 12px;
  background: #f0edff;
}

.qz-preview-fallback {
  font-size: 13px;
  color: var(--qz-color-text-muted, #858494);
}

/* Tiptap Editor Container */
.qz-editor-container {
  border: 1.5px solid #e6e4f2;
  border-radius: 16px;
  background: #ffffff;
  overflow: hidden;
  min-height: 140px;
  padding: 8px;
}

/* ==========================================================================
   4. BOTÓN DE ACCIÓN FINAL
   ========================================================================== */
.qz-actions-footer {
  margin-top: 8px;
}

.qz-submit-btn {
  width: 100%;
  background: var(--qz-color-primary, #6a5ae0);
  color: #ffffff;
  border: none;
  border-radius: 20px;
  padding: 16px 24px;
  font-size: 16px;
  font-weight: 800;
  font-family: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(106, 90, 224, 0.35);
  transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}

.qz-submit-btn:active:not(:disabled) {
  transform: scale(0.98);
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.25);
}

.qz-submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.qz-btn-spinner {
  width: 22px;
  height: 22px;
  color: #ffffff;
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

  .qz-types-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .qz-submit-btn {
    padding: 13px 18px;
    font-size: 14px;
  }
}

/* ==========================================================================
   MODO OSCURO (DARK MODE) COMPLETO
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
  body:not(.light) .qz-type-chip {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.1);
    color: #f7f7fd;
  }
  body:not(.light) .qz-type-chip.is-active {
    background: #7c6ef2;
    border-color: #7c6ef2;
  }
  body:not(.light) .qz-upload-btn {
    background: #231d42;
    border-color: #7c6ef2;
    color: #a39bf0;
  }
  body:not(.light) .qz-preview-container {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.1);
  }
  body:not(.light) .qz-editor-container {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.1);
  }
}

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

:global(body.dark) .qz-type-chip,
:global(html.dark) .qz-type-chip,
:global(.dark) .qz-type-chip {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.1);
  color: #f7f7fd;
}

:global(body.dark) .qz-type-chip.is-active,
:global(html.dark) .qz-type-chip.is-active,
:global(.dark) .qz-type-chip.is-active {
  background: #7c6ef2;
  border-color: #7c6ef2;
}

:global(body.dark) .qz-upload-btn,
:global(html.dark) .qz-upload-btn,
:global(.dark) .qz-upload-btn {
  background: #231d42;
  border-color: #7c6ef2;
  color: #a39bf0;
}

:global(body.dark) .qz-preview-container,
:global(html.dark) .qz-preview-container,
:global(.dark) .qz-preview-container {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.1);
}

:global(body.dark) .qz-editor-container,
:global(html.dark) .qz-editor-container,
:global(.dark) .qz-editor-container {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.1);
}
</style>
