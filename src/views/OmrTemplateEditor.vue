<template>
  <ion-page>
    <EditorToolbar
      :template-id="templateId"
      :is-editing="Boolean(templateId)"
      :is-saving="isSaving"
      @back="goBack"
      @save="onSave"
      @scan="goToScannerSession"
      @download-pdf="downloadPDF"
      @download-png="downloadPNG"
      @export-json="exportJSON"
    />

    <ion-content>
      <div v-if="isLoading" class="loading-overlay">
        <ion-spinner name="crescent" color="primary"></ion-spinner>
        <span>Cargando plantilla...</span>
      </div>

      <!-- Pantalla de advertencia cuando el tamaño de pantalla es insuficiente -->
      <div v-show="!isLoading && !isScreenSupported" class="unsupported-screen-wrapper">
        <!-- CASO 1: Es una Tablet (o pantalla que al rotar a horizontal alcanza las dimensiones) -->
        <div v-if="canRotateToSupport" class="unsupported-screen-card rotate-card">
          <div class="screen-icon-wrap rotate-icon-wrap">
            <ion-icon
              :icon="tabletLandscapeOutline"
              class="screen-main-icon rotate-pulse"
            ></ion-icon>
          </div>

          <h2 class="unsupported-title">Gira tu tablet a posición horizontal</h2>

          <p class="unsupported-desc">
            Tu dispositivo cuenta con el tamaño perfecto para diseñar, pero necesitas colocarlo en <strong>modo horizontal (paisaje)</strong> para que quepan holgadamente el lienzo A4 y los paneles de propiedades.
          </p>

          <div class="rotate-hint-box">
            <ion-icon :icon="refreshOutline" class="rotate-spin-icon"></ion-icon>
            <span>Al girar la pantalla, el editor se activará automáticamente</span>
          </div>

          <button type="button" class="qz-btn-back-action" @click="goBack">
            <ion-icon :icon="arrowBackOutline"></ion-icon>
            <span>Volver a Plantillas</span>
          </button>
        </div>

        <!-- CASO 2: Es un Celular o pantalla chica (no alcanza ni rotándola) -->
        <div v-else class="unsupported-screen-card">
          <div class="screen-icon-wrap">
            <ion-icon :icon="desktopOutline" class="screen-main-icon"></ion-icon>
          </div>

          <h2 class="unsupported-title">Se requiere una pantalla más grande</h2>

          <p class="unsupported-desc">
            El <strong>Editor de Plantillas OMR</strong> está diseñado para edición gráfica y calibración milimétrica sobre hojas A4. Por ergonomía y precisión de diseño, esta herramienta no está disponible en celulares.
          </p>

          <div class="network-access-card">
            <div class="network-badge">
              <ion-icon :icon="wifiOutline"></ion-icon>
              <span>Edición desde computador en red local</span>
            </div>
            <p class="network-text">
              Puedes abrir y editar esta misma plantilla conectando tu computador a la misma red Wi-Fi e ingresando desde el navegador a:
            </p>
            <div class="url-box" @click="copyUrl">
              <div class="url-text">{{ networkAccessUrl }}</div>
              <button
                type="button"
                class="copy-url-btn"
                :title="copied ? 'Copiado al portapapeles' : 'Copiar URL'"
                @click.stop="copyUrl"
              >
                <ion-icon :icon="copied ? checkmarkOutline : copyOutline"></ion-icon>
                <span>{{ copied ? 'Copiado' : 'Copiar URL' }}</span>
              </button>
            </div>
          </div>

          <button type="button" class="qz-btn-back-action" @click="goBack">
            <ion-icon :icon="arrowBackOutline"></ion-icon>
            <span>Volver a Plantillas</span>
          </button>
        </div>
      </div>

      <div class="editor-layout" v-show="!isLoading && isScreenSupported">
        <!-- ===== PANEL IZQUIERDO: FORMULARIOS Y PROPIEDADES ===== -->
        <aside class="left-panel">
          <SheetConfigCard
            :config="config"
            :canvas-width="canvasWidth"
            :canvas-height="canvasHeight"
            :min-canvas-dimensions="minCanvasDimensions"
            :is-processing-bg="isProcessingBg"
            :bg-status-message="bgStatusMessage"
            @update:canvas-width="onCanvasWidthChange"
            @update:canvas-height="onCanvasHeightChange"
            @draw-preview="drawPreview"
            @apply-preset="applyPreset"
            @upload-background="uploadBackground"
            @remove-background="removeBackground"
            @download-background="downloadBackground"
            @download-design-guide="downloadDesignGuide"
          />

          <SectionListCard
            :sections="config.sections"
            :selected-index="selectedIndex"
            @add-section="addNewSection"
            @select-section="selectSection"
            @remove-section="removeSection"
            @move-up="moveSectionUp"
            @move-down="moveSectionDown"
          />

          <SectionPropertiesCard
            v-if="selectedSection"
            :selected-section="selectedSection"
            @draw-preview="drawPreview"
            @clamp-and-draw="clampAndDraw"
            @section-type-change="onSectionTypeChange"
            @apply-scale="applyScale"
          />
        </aside>

        <!-- ===== PANEL DERECHO: LIENZO INTERACTIVO ===== -->
        <CanvasViewport
          ref="viewportRef"
          :zoom="zoom"
          :dragging="dragging"
          :is-panning="isPanning"
          :hover-section-idx="hoverSectionIdx"
          :canvas-width="canvasWidth"
          :canvas-height="canvasHeight"
          @adjust-zoom="adjustZoom"
          @fit-zoom="fitZoom"
          @wheel="onWheel"
          @canvas-mouse-down="onCanvasMouseDown"
          @canvas-mouse-move="onCanvasMouseMove"
          @canvas-mouse-up="onCanvasMouseUp"
          @canvas-touch-start="onCanvasTouchStart"
          @canvas-touch-move="onCanvasTouchMove"
          @canvas-touch-end="onCanvasTouchEnd"
        />
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import { IonPage, IonContent, IonSpinner, IonIcon } from "@ionic/vue";
import {
  desktopOutline,
  tabletLandscapeOutline,
  refreshOutline,
  wifiOutline,
  arrowBackOutline,
  copyOutline,
  checkmarkOutline,
} from "ionicons/icons";
import { ref, computed, onMounted, onUnmounted, nextTick } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";
import { Capacitor } from "@capacitor/core";

import EditorToolbar from "@/components/omr/editor/EditorToolbar.vue";
import SheetConfigCard from "@/components/omr/editor/SheetConfigCard.vue";
import SectionListCard from "@/components/omr/editor/SectionListCard.vue";
import SectionPropertiesCard from "@/components/omr/editor/SectionPropertiesCard.vue";
import CanvasViewport from "@/components/omr/editor/CanvasViewport.vue";

import { useOmrEditorState } from "@/components/omr/editor/composables/useOmrEditorState.js";
import { useCanvasInteraction } from "@/components/omr/editor/composables/useCanvasInteraction.js";

// Dimensiones mínimas lógicas requeridas para operar el editor ergonómicamente
const MIN_SCREEN_WIDTH = 960;
const MIN_SCREEN_HEIGHT = 550;

export default {
  name: "OmrTemplateEditor",
  components: {
    IonPage,
    IonContent,
    IonSpinner,
    IonIcon,
    EditorToolbar,
    SheetConfigCard,
    SectionListCard,
    SectionPropertiesCard,
    CanvasViewport,
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const viewportRef = ref(null);

    // Detección reactiva de tamaño de pantalla en píxeles lógicos
    const isScreenSupported = ref(
      typeof window !== "undefined"
        ? window.innerWidth >= MIN_SCREEN_WIDTH &&
            window.innerHeight >= MIN_SCREEN_HEIGHT
        : true
    );

    const checkScreenSize = async () => {
      if (typeof window !== "undefined") {
        const nowSupported =
          window.innerWidth >= MIN_SCREEN_WIDTH &&
          window.innerHeight >= MIN_SCREEN_HEIGHT;
        isScreenSupported.value = nowSupported;

        if (nowSupported) {
          await nextTick();
          if (viewportRef.value && viewportRef.value.canvasRef) {
            editorState.setCanvasRef(viewportRef.value.canvasRef);
            canvasInteraction.canvasRef.value = viewportRef.value.canvasRef;
            canvasInteraction.scrollContainer.value =
              viewportRef.value.scrollContainer;
          }
          await canvasInteraction.fitZoom();
          await editorState.drawPreview();
        }
      }
    };

    // Determina si el dispositivo es una tablet (o pantalla grande en vertical)
    // que al rotarse a horizontal cumplirá holgadamente las dimensiones mínimas
    const canRotateToSupport = computed(() => {
      if (isScreenSupported.value) return false;
      if (typeof window === "undefined") return false;
      const maxDim = Math.max(window.innerWidth, window.innerHeight);
      const minDim = Math.min(window.innerWidth, window.innerHeight);
      return (
        maxDim >= MIN_SCREEN_WIDTH &&
        minDim >= MIN_SCREEN_HEIGHT &&
        window.innerHeight > window.innerWidth
      );
    });

    const copied = ref(false);
    const serverIp = ref("");

    const fetchServerIp = async () => {
      try {
        const { data } = await axios.get("/api/network/info", { timeout: 2500 });
        if (data?.ip && data.ip !== "127.0.0.1") {
          serverIp.value = data.ip;
          return;
        }
      } catch (err) {
        console.debug("No se pudo obtener /api/network/info:", err?.message);
      }

      try {
        const { data } = await axios.get("/auth/server-ip", { timeout: 2500 });
        if (data?.ip && data.ip !== "127.0.0.1") {
          serverIp.value = data.ip;
          return;
        }
      } catch (err) {
        console.debug("No se pudo obtener /auth/server-ip:", err?.message);
      }

      if (!Capacitor.isNativePlatform()) {
        serverIp.value = window.location.hostname || "127.0.0.1";
      } else {
        serverIp.value = "127.0.0.1";
      }
    };

    // URL accesible desde otro equipo en la misma red local
    const networkAccessUrl = computed(() => {
      if (typeof window === "undefined") return "";
      const currentPath = route.fullPath || "/admin/plantillas-encuestas";
      const host = window.location.hostname;
      const isLocalHost = host === "localhost" || host === "127.0.0.1";

      if (
        serverIp.value &&
        serverIp.value !== "127.0.0.1" &&
        (Capacitor.isNativePlatform() || isLocalHost)
      ) {
        return `http://${serverIp.value}:3000${currentPath}`;
      }

      return `${window.location.origin}${currentPath}`;
    });

    const copyUrl = async () => {
      const url = networkAccessUrl.value;
      if (!url) return;

      let exitoso = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(url);
          exitoso = true;
        } catch (err) {
          console.warn(
            "Clipboard API falló, intentando método alternativo:",
            err
          );
        }
      }

      if (!exitoso) {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.left = "0";
        textarea.style.top = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, url.length);

        try {
          exitoso = document.execCommand("copy");
        } catch (err) {
          console.warn("No se pudo copiar automáticamente:", err);
        } finally {
          document.body.removeChild(textarea);
        }
      }

      if (exitoso) {
        copied.value = true;
        setTimeout(() => {
          copied.value = false;
        }, 2500);
      }
    };

    // 1. Estado del editor y la plantilla
    const editorState = useOmrEditorState();

    // 2. Interacciones del lienzo (zoom, arrastre, eventos de mouse/touch)
    const canvasInteraction = useCanvasInteraction({
      config: editorState.config,
      dims: editorState.dims,
      selectedSection: editorState.selectedSection,
      selectedIndex: editorState.selectedIndex,
      selectSection: editorState.selectSection,
      drawPreview: editorState.drawPreview,
      clampToScannableArea: editorState.clampToScannableArea,
    });

    const goBack = () => {
      if (window.history.length > 1) {
        router.back();
      } else {
        router.push("/admin/plantillas-encuestas");
      }
    };

    const onSave = async () => {
      const prevId = editorState.templateId.value;
      const success = await editorState.saveTemplate();
      if (
        success &&
        editorState.templateId.value &&
        editorState.templateId.value !== prevId
      ) {
        // Actualizar la URL de la ruta a la plantilla recién creada
        // para que al recargar / actualizar (F5) no vuelva a la plantilla base
        router.replace(`/omr-editor/${editorState.templateId.value}`);
      }
    };

    const goToScannerSession = () => {
      if (editorState.templateId.value) {
        router.push(`/omr-encuesta/sesiones/${editorState.templateId.value}`);
      }
    };

    onMounted(async () => {
      window.addEventListener("resize", checkScreenSize);
      window.addEventListener("orientationchange", checkScreenSize);
      document.addEventListener("fullscreenchange", checkScreenSize);
      document.addEventListener("webkitfullscreenchange", checkScreenSize);
      checkScreenSize();
      void fetchServerIp();

      await nextTick();
      const tplId = route.params.templateId;
      if (tplId) {
        await editorState.loadTemplate(tplId);
      }

      if (viewportRef.value && viewportRef.value.canvasRef) {
        editorState.setCanvasRef(viewportRef.value.canvasRef);
        canvasInteraction.canvasRef.value = viewportRef.value.canvasRef;
        canvasInteraction.scrollContainer.value =
          viewportRef.value.scrollContainer;
      }
      await canvasInteraction.fitZoom();
      await editorState.drawPreview();
    });

    onUnmounted(() => {
      window.removeEventListener("resize", checkScreenSize);
      window.removeEventListener("orientationchange", checkScreenSize);
      document.removeEventListener("fullscreenchange", checkScreenSize);
      document.removeEventListener("webkitfullscreenchange", checkScreenSize);
    });

    return {
      viewportRef,
      goBack,
      onSave,
      goToScannerSession,
      isScreenSupported,
      canRotateToSupport,
      networkAccessUrl,
      copied,
      copyUrl,
      desktopOutline,
      tabletLandscapeOutline,
      refreshOutline,
      wifiOutline,
      arrowBackOutline,
      copyOutline,
      checkmarkOutline,
      ...editorState,
      ...canvasInteraction,
    };
  },
};
</script>

<style scoped>
/* Pantalla de bloqueo para pantallas pequeñas */
.unsupported-screen-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  padding: 24px 16px;
  background: var(--qz-color-bg, #efeefc);
  overflow-y: auto;
}

.unsupported-screen-card {
  max-width: 480px;
  width: 100%;
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid rgba(106, 90, 224, 0.12);
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: 0 10px 30px rgba(106, 90, 224, 0.08);
}

.screen-icon-wrap {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: rgba(106, 90, 224, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
}

.screen-main-icon {
  font-size: 38px;
  color: #6a5ae0;
}

.unsupported-title {
  font-size: 20px;
  font-weight: 700;
  color: #1c1739;
  margin: 0 0 12px 0;
  line-height: 1.3;
}

.unsupported-desc {
  font-size: 13.5px;
  color: #64748b;
  line-height: 1.55;
  margin: 0 0 20px 0;
}

.network-access-card {
  width: 100%;
  background: rgba(106, 90, 224, 0.05);
  border: 1px solid rgba(106, 90, 224, 0.16);
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 22px;
  text-align: left;
}

.network-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 700;
  color: #6a5ae0;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  margin-bottom: 8px;
}

.network-text {
  font-size: 12.5px;
  color: #475569;
  line-height: 1.45;
  margin: 0 0 12px 0;
}

.url-box {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 10px 12px;
  gap: 10px;
  cursor: pointer;
  transition: border-color 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

.url-box:hover,
.url-box:active {
  border-color: #6a5ae0;
}

.url-text {
  font-family: monospace;
  font-size: 12.5px;
  line-height: 1.45;
  color: #1e293b;
  word-break: break-all;
  white-space: normal;
  text-align: left;
  user-select: all;
  -webkit-user-select: all;
}

.copy-url-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  background: #6a5ae0;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: opacity 0.15s ease;
}

.copy-url-btn:hover {
  opacity: 0.9;
}

.qz-btn-back-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  background: #6a5ae0;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.28);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.qz-btn-back-action:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(106, 90, 224, 0.35);
}

.rotate-hint-box {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(106, 90, 224, 0.08);
  border: 1px dashed rgba(106, 90, 224, 0.35);
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 24px;
  color: #6a5ae0;
  font-size: 13px;
  font-weight: 600;
  width: 100%;
  line-height: 1.4;
}

.rotate-spin-icon {
  font-size: 20px;
  flex-shrink: 0;
}

@keyframes rotateDevice {
  0%, 15% {
    transform: rotate(0deg);
  }
  45%, 65% {
    transform: rotate(90deg);
  }
  95%, 100% {
    transform: rotate(0deg);
  }
}

.rotate-pulse {
  animation: rotateDevice 3s ease-in-out infinite;
  display: inline-block;
}

/* Dark mode */
:global(body.dark) .unsupported-screen-wrapper,
:global(html.dark) .unsupported-screen-wrapper,
:global(.dark) .unsupported-screen-wrapper,
:global(:root[data-theme="dark"]) .unsupported-screen-wrapper {
  background: #110d26;
}

:global(body.dark) .unsupported-screen-card,
:global(html.dark) .unsupported-screen-card,
:global(.dark) .unsupported-screen-card,
:global(:root[data-theme="dark"]) .unsupported-screen-card {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
}

:global(body.dark) .unsupported-title,
:global(html.dark) .unsupported-title,
:global(.dark) .unsupported-title,
:global(:root[data-theme="dark"]) .unsupported-title {
  color: #f7f7fd;
}

:global(body.dark) .unsupported-desc,
:global(html.dark) .unsupported-desc,
:global(.dark) .unsupported-desc,
:global(:root[data-theme="dark"]) .unsupported-desc {
  color: #9e9bb8;
}

:global(body.dark) .network-access-card,
:global(html.dark) .network-access-card,
:global(.dark) .network-access-card,
:global(:root[data-theme="dark"]) .network-access-card {
  background: rgba(106, 90, 224, 0.14);
  border-color: rgba(106, 90, 224, 0.28);
}

:global(body.dark) .network-text,
:global(html.dark) .network-text,
:global(.dark) .network-text,
:global(:root[data-theme="dark"]) .network-text {
  color: #cbd5e1;
}

:global(body.dark) .url-box,
:global(html.dark) .url-box,
:global(.dark) .url-box,
:global(:root[data-theme="dark"]) .url-box {
  background: #110d26;
  border-color: rgba(255, 255, 255, 0.12);
}

:global(body.dark) .url-text,
:global(html.dark) .url-text,
:global(.dark) .url-text,
:global(:root[data-theme="dark"]) .url-text {
  color: #e2e8f0;
}

:global(body.dark) .rotate-hint-box,
:global(html.dark) .rotate-hint-box,
:global(.dark) .rotate-hint-box,
:global(:root[data-theme="dark"]) .rotate-hint-box {
  background: rgba(106, 90, 224, 0.15);
  border-color: rgba(106, 90, 224, 0.35);
  color: #a39bf0;
}

@media (prefers-color-scheme: dark) {
  .unsupported-screen-wrapper {
    background: #110d26;
  }

  .unsupported-screen-card {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  }

  .unsupported-title {
    color: #f7f7fd;
  }

  .unsupported-desc {
    color: #9e9bb8;
  }

  .network-access-card {
    background: rgba(106, 90, 224, 0.14);
    border-color: rgba(106, 90, 224, 0.28);
  }

  .network-text {
    color: #cbd5e1;
  }

  .url-box {
    background: #110d26;
    border-color: rgba(255, 255, 255, 0.12);
  }

  .url-text {
    color: #e2e8f0;
  }

  .rotate-hint-box {
    background: rgba(106, 90, 224, 0.15);
    border-color: rgba(106, 90, 224, 0.35);
    color: #a39bf0;
  }
}
.loading-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
  color: #64748b;
  font-size: 14px;
}

.editor-layout {
  display: flex;
  height: 100%;
  overflow: hidden;
  background: var(--qz-color-bg, #efeefc);
}

.left-panel {
  width: 320px;
  min-width: 280px;
  max-width: 360px;
  overflow-y: auto;
  background: var(--qz-color-bg, #efeefc);
  border-right: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (max-width: 768px) {
  .editor-layout {
    flex-direction: column;
  }
  .left-panel {
    width: 100%;
    max-width: 100%;
    max-height: 45vh;
  }
}

body.dark .left-panel,
html.dark .left-panel,
.dark .left-panel {
  background: #110d26;
  border-right-color: rgba(255, 255, 255, 0.08);
}

body.dark .loading-overlay,
html.dark .loading-overlay,
.dark .loading-overlay {
  color: #a39bf0;
  background: #110d26;
}

@media (prefers-color-scheme: dark) {
  .left-panel {
    background: #110d26;
    border-right-color: rgba(255, 255, 255, 0.08);
  }

  .loading-overlay {
    color: #a39bf0;
    background: #110d26;
  }
}
</style>
