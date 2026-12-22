<template>
  <div
    class="qz-safe-media"
    :class="[
      `qz-safe-media--${normalizedType}`,
      `qz-safe-media--${variant}`,
      { 'is-unavailable': status === 'unavailable', 'is-loading': status === 'loading' },
    ]"
  >
    <!-- Estado: Cargando (Skeleton sutil) -->
    <div v-if="status === 'loading'" class="qz-sm-skeleton" aria-busy="true">
      <div class="qz-sm-skeleton-shimmer"></div>
      <div class="qz-sm-skeleton-badge">
        <ion-icon :icon="mediaIcon"></ion-icon>
      </div>
    </div>

    <!-- Estado: No disponible (Placeholder estético contextual) -->
    <div
      v-else-if="status === 'unavailable'"
      class="qz-sm-fallback"
      role="status"
      aria-live="polite"
    >
      <div class="qz-sm-glow" aria-hidden="true"></div>
      <div class="qz-sm-pattern" aria-hidden="true"></div>

      <div class="qz-sm-content">
        <div class="qz-sm-icon-stack">
          <div class="qz-sm-icon-ring">
            <ion-icon :icon="mediaIcon" class="qz-sm-main-icon"></ion-icon>
          </div>
          <span
            class="qz-sm-status-pill"
            :class="isOffline ? 'is-offline' : 'is-local-only'"
            :title="statusLabel"
          >
            <ion-icon :icon="statusIcon"></ion-icon>
          </span>
        </div>

        <div class="qz-sm-text">
          <span class="qz-sm-type-chip">{{ typeLabel }}</span>
          <h4 class="qz-sm-title">{{ fallbackTitle }}</h4>
          <p v-if="variant !== 'gallery'" class="qz-sm-desc">
            {{ fallbackDescription }}
          </p>
        </div>

        <button
          v-if="canRetry && variant !== 'gallery'"
          type="button"
          class="qz-sm-retry-btn"
          @click="retry"
        >
          <ion-icon :icon="refreshOutline"></ion-icon>
          <span>Reintentar</span>
        </button>
      </div>
    </div>

    <!-- Estado: Disponible -->
    <template v-else>
      <slot :src="src" :on-load="handleLoad" :on-error="handleError">
        <img
          v-if="normalizedType === 'image'"
          :src="src"
          :alt="alt || title || 'Imagen'"
          class="qz-sm-element qz-sm-img"
          @load="handleLoad"
          @error="handleError"
        />

        <video
          v-else-if="normalizedType === 'video'"
          :src="src"
          controls
          playsinline
          class="qz-sm-element qz-sm-video"
          @loadeddata="handleLoad"
          @error="handleError"
        ></video>

        <audio
          v-else-if="normalizedType === 'audio'"
          :src="src"
          controls
          class="qz-sm-element qz-sm-audio"
          @loadeddata="handleLoad"
          @error="handleError"
        ></audio>

        <iframe
          v-else-if="normalizedType === 'pdf'"
          :src="src"
          :title="title || 'Visor PDF'"
          class="qz-sm-element qz-sm-pdf"
          frameborder="0"
        ></iframe>
      </slot>
    </template>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted, onUnmounted } from "vue";
import { IonIcon } from "@ionic/vue";
import {
  imageOutline,
  videocamOutline,
  documentTextOutline,
  musicalNotesOutline,
  cloudOfflineOutline,
  phonePortraitOutline,
  refreshOutline,
} from "ionicons/icons";

export default defineComponent({
  name: "SafeMedia",
  components: { IonIcon },
  props: {
    src: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      default: "image", // image | video | pdf | audio
    },
    title: {
      type: String,
      default: "",
    },
    alt: {
      type: String,
      default: "",
    },
    variant: {
      type: String,
      default: "card", // card | compact | gallery
    },
    /**
     * Si true, valida la URL vía HEAD antes de renderizar (útil para PDFs en iframe
     * que no disparan @error en respuestas 404).
     */
    probeBeforeRender: {
      type: Boolean,
      default: null,
    },
  },
  emits: ["load", "error", "unavailable"],
  setup(props, { emit }) {
    const status = ref("loading"); // loading | ready | unavailable
    const isOffline = ref(typeof navigator !== "undefined" ? !navigator.onLine : false);
    const httpStatus = ref(null);
    let abortController = null;

    const normalizedType = computed(() => {
      const t = String(props.type || "image").toLowerCase();
      if (t.includes("video")) return "video";
      if (t.includes("pdf")) return "pdf";
      if (t.includes("audio")) return "audio";
      return "image";
    });

    const shouldProbe = computed(() => {
      if (props.probeBeforeRender !== null) return props.probeBeforeRender;
      return normalizedType.value === "pdf";
    });

    const isLocalBlobOrData = (url) => {
      return (
        url.startsWith("blob:") ||
        url.startsWith("data:") ||
        url.startsWith("capacitor:") ||
        url.startsWith("file:")
      );
    };

    const isSameOriginOrApi = (url) => {
      if (typeof window === "undefined") return true;
      if (url.startsWith("/")) return true;
      try {
        const parsed = new URL(url, window.location.origin);
        return parsed.origin === window.location.origin;
      } catch {
        return false;
      }
    };

    const evaluateMedia = async () => {
      if (abortController) {
        abortController.abort();
        abortController = null;
      }

      isOffline.value = typeof navigator !== "undefined" ? !navigator.onLine : false;
      httpStatus.value = null;

      const url = (props.src || "").trim();
      if (!url) {
        status.value = "unavailable";
        emit("unavailable", { reason: "empty" });
        return;
      }

      if (isLocalBlobOrData(url)) {
        status.value = "ready";
        return;
      }

      if (!shouldProbe.value) {
        // Para <img>, <video>, <audio>: si sabemos que no hay red y es remoto,
        // evitamos mostrar el ícono roto del navegador directamente.
        if (isOffline.value && !isSameOriginOrApi(url)) {
          status.value = "unavailable";
          emit("unavailable", { reason: "offline" });
          return;
        }
        status.value = "ready";
        return;
      }

      // Sondeo para PDFs (los <iframe> no emiten @error en 404)
      status.value = "loading";
      abortController = new AbortController();
      try {
        let res = await fetch(url, {
          method: "HEAD",
          signal: abortController.signal,
        });
        if (res.status === 405) {
          res = await fetch(url, {
            method: "GET",
            headers: { Range: "bytes=0-0" },
            signal: abortController.signal,
          });
        }
        if (!res.ok) {
          httpStatus.value = res.status;
          status.value = "unavailable";
          emit("unavailable", { reason: "http", status: res.status });
          return;
        }
        status.value = "ready";
      } catch (err) {
        if (err?.name === "AbortError") return;
        isOffline.value = typeof navigator !== "undefined" ? !navigator.onLine : false;
        // Si está online y es otro dominio (posible bloqueo CORS a HEAD), dejamos que el iframe intente
        if (!isOffline.value && !isSameOriginOrApi(url)) {
          status.value = "ready";
          return;
        }
        status.value = "unavailable";
        emit("unavailable", { reason: isOffline.value ? "offline" : "network" });
      }
    };

    const handleLoad = (e) => {
      status.value = "ready";
      emit("load", e);
    };

    const handleError = (e) => {
      isOffline.value = typeof navigator !== "undefined" ? !navigator.onLine : false;
      status.value = "unavailable";
      emit("error", e);
      emit("unavailable", { reason: isOffline.value ? "offline" : "error" });
    };

    const retry = () => {
      evaluateMedia();
    };

    const onOnline = () => {
      isOffline.value = false;
      if (status.value === "unavailable") {
        evaluateMedia();
      }
    };

    const onOffline = () => {
      isOffline.value = true;
    };

    watch(() => props.src, evaluateMedia, { immediate: true });

    onMounted(() => {
      if (typeof window !== "undefined") {
        window.addEventListener("online", onOnline);
        window.addEventListener("offline", onOffline);
      }
    });

    onUnmounted(() => {
      if (abortController) abortController.abort();
      if (typeof window !== "undefined") {
        window.removeEventListener("online", onOnline);
        window.removeEventListener("offline", onOffline);
      }
    });

    const mediaIcon = computed(() => {
      switch (normalizedType.value) {
        case "video":
          return videocamOutline;
        case "pdf":
          return documentTextOutline;
        case "audio":
          return musicalNotesOutline;
        default:
          return imageOutline;
      }
    });

    const typeLabel = computed(() => {
      switch (normalizedType.value) {
        case "video":
          return "VIDEO";
        case "pdf":
          return "DOCUMENTO PDF";
        case "audio":
          return "AUDIO";
        default:
          return "IMAGEN";
      }
    });

    const statusIcon = computed(() =>
      isOffline.value ? cloudOfflineOutline : phonePortraitOutline
    );

    const statusLabel = computed(() =>
      isOffline.value ? "Sin conexión" : "Solo versión local / no sincronizado"
    );

    const fallbackTitle = computed(() => {
      if (isOffline.value) {
        return "Disponible solo con conexión";
      }
      if (httpStatus.value === 404 || !props.src) {
        return "Disponible solo en versión local";
      }
      return "Contenido no disponible aquí";
    });

    const fallbackDescription = computed(() => {
      if (isOffline.value) {
        return "Conéctate a internet para cargar este recurso automáticamente.";
      }
      return "Este archivo pertenece únicamente a la versión offline o no está sincronizado en este entorno.";
    });

    const canRetry = computed(() => isOffline.value || (httpStatus.value && httpStatus.value >= 500));

    return {
      status,
      isOffline,
      normalizedType,
      mediaIcon,
      typeLabel,
      statusIcon,
      statusLabel,
      fallbackTitle,
      fallbackDescription,
      canRetry,
      handleLoad,
      handleError,
      retry,
      refreshOutline,
    };
  },
});
</script>

<style scoped>
.qz-safe-media {
  position: relative;
  width: 100%;
  border-radius: 18px;
  overflow: hidden;
}

.qz-sm-element {
  display: block;
  width: 100%;
}

.qz-sm-img {
  border-radius: 16px;
  object-fit: contain;
}

.qz-sm-video {
  border-radius: 16px;
  background: #0f172a;
  max-height: 70vh;
}

.qz-sm-pdf {
  width: 100%;
  height: 75vh;
  min-height: 480px;
  border-radius: 16px;
  background: #f8fafc;
}

/* ── Skeleton Loader ───────────────────────────────────────────── */
.qz-sm-skeleton {
  position: relative;
  width: 100%;
  min-height: 220px;
  border-radius: 18px;
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.qz-safe-media--pdf .qz-sm-skeleton {
  min-height: 360px;
}

.qz-safe-media--audio .qz-sm-skeleton {
  min-height: 72px;
}

.qz-safe-media--compact .qz-sm-skeleton {
  min-height: 84px;
}

.qz-sm-skeleton-shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.55) 50%,
    transparent 100%
  );
  animation: qz-sm-shimmer 1.5s infinite;
}

.qz-sm-skeleton-badge {
  position: relative;
  z-index: 1;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.7);
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}

@keyframes qz-sm-shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

/* ── Aesthetic Fallback Card ───────────────────────────────────── */
.qz-sm-fallback {
  position: relative;
  width: 100%;
  min-height: 230px;
  padding: 28px 22px;
  border-radius: 18px;
  background: linear-gradient(145deg, #f8fafc 0%, #eef2ff 55%, #f1f5f9 100%);
  border: 1px dashed rgba(99, 102, 241, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  overflow: hidden;
  box-sizing: border-box;
}

.qz-safe-media--compact .qz-sm-fallback {
  min-height: 88px;
  padding: 14px 18px;
  text-align: left;
  justify-content: flex-start;
}

.qz-safe-media--gallery .qz-sm-fallback {
  min-height: 140px;
  aspect-ratio: 4 / 3;
  padding: 16px;
}

.qz-sm-glow {
  position: absolute;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.14) 0%, transparent 70%);
  top: -60px;
  right: -40px;
  pointer-events: none;
}

.qz-sm-pattern {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(99, 102, 241, 0.08) 1px, transparent 1px);
  background-size: 18px 18px;
  pointer-events: none;
}

.qz-sm-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  max-width: 360px;
}

.qz-safe-media--compact .qz-sm-content {
  flex-direction: row;
  max-width: 100%;
  width: 100%;
  gap: 14px;
}

/* Layered Icon Stack */
.qz-sm-icon-stack {
  position: relative;
  flex-shrink: 0;
}

.qz-sm-icon-ring {
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 8px 24px -6px rgba(99, 102, 241, 0.2), 0 0 0 1px rgba(99, 102, 241, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6366f1;
}

.qz-safe-media--compact .qz-sm-icon-ring {
  width: 48px;
  height: 48px;
  border-radius: 14px;
}

.qz-sm-main-icon {
  font-size: 28px;
}

.qz-safe-media--compact .qz-sm-main-icon {
  font-size: 22px;
}

.qz-sm-status-pill {
  position: absolute;
  right: -6px;
  bottom: -6px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #ffffff;
  border: 2px solid #f8fafc;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.15);
}

.qz-sm-status-pill.is-offline {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.qz-sm-status-pill.is-local-only {
  background: linear-gradient(135deg, #6366f1, #4f46e5);
}

/* Text */
.qz-sm-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.qz-safe-media--compact .qz-sm-text {
  align-items: flex-start;
  flex: 1;
  min-width: 0;
}

.qz-sm-type-chip {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #4f46e5;
  background: rgba(99, 102, 241, 0.12);
  padding: 3px 9px;
  border-radius: 999px;
}

.qz-sm-title {
  margin: 2px 0 0;
  font-size: 15px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.3;
}

.qz-sm-desc {
  margin: 0;
  font-size: 13px;
  color: #64748b;
  line-height: 1.45;
}

/* Retry button */
.qz-sm-retry-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid rgba(99, 102, 241, 0.25);
  background: rgba(255, 255, 255, 0.9);
  color: #4f46e5;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
  flex-shrink: 0;
}

.qz-sm-retry-btn:hover {
  background: #ffffff;
  transform: translateY(-1px);
  box-shadow: 0 6px 14px -4px rgba(99, 102, 241, 0.25);
}

.qz-sm-retry-btn:active {
  transform: translateY(0);
}

/* ── Dark Mode Support ─────────────────────────────────────────── */
:global(body.dark) .qz-sm-pdf,
:global(html.dark) .qz-sm-pdf,
:global(.dark) .qz-sm-pdf {
  background: #191632;
}

:global(body.dark) .qz-sm-skeleton,
:global(html.dark) .qz-sm-skeleton,
:global(.dark) .qz-sm-skeleton {
  background: linear-gradient(135deg, #1e1b38 0%, #272348 100%);
}

:global(body.dark) .qz-sm-skeleton-shimmer,
:global(html.dark) .qz-sm-skeleton-shimmer,
:global(.dark) .qz-sm-skeleton-shimmer {
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.08) 50%,
    transparent 100%
  );
}

:global(body.dark) .qz-sm-skeleton-badge,
:global(html.dark) .qz-sm-skeleton-badge,
:global(.dark) .qz-sm-skeleton-badge {
  background: rgba(255, 255, 255, 0.08);
  color: #a5b4fc;
}

:global(body.dark) .qz-sm-fallback,
:global(html.dark) .qz-sm-fallback,
:global(.dark) .qz-sm-fallback {
  background: linear-gradient(145deg, #191632 0%, #221d42 60%, #1a1735 100%);
  border-color: rgba(165, 180, 252, 0.22);
}

:global(body.dark) .qz-sm-glow,
:global(html.dark) .qz-sm-glow,
:global(.dark) .qz-sm-glow {
  background: radial-gradient(circle, rgba(129, 140, 248, 0.22) 0%, transparent 70%);
}

:global(body.dark) .qz-sm-pattern,
:global(html.dark) .qz-sm-pattern,
:global(.dark) .qz-sm-pattern {
  background-image: radial-gradient(rgba(165, 180, 252, 0.1) 1px, transparent 1px);
}

:global(body.dark) .qz-sm-icon-ring,
:global(html.dark) .qz-sm-icon-ring,
:global(.dark) .qz-sm-icon-ring {
  background: rgba(255, 255, 255, 0.07);
  box-shadow: 0 8px 24px -6px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(165, 180, 252, 0.16);
  color: #a5b4fc;
}

:global(body.dark) .qz-sm-status-pill,
:global(html.dark) .qz-sm-status-pill,
:global(.dark) .qz-sm-status-pill {
  border-color: #1d1838;
}

:global(body.dark) .qz-sm-type-chip,
:global(html.dark) .qz-sm-type-chip,
:global(.dark) .qz-sm-type-chip {
  color: #c7d2fe;
  background: rgba(129, 140, 248, 0.18);
}

:global(body.dark) .qz-sm-title,
:global(html.dark) .qz-sm-title,
:global(.dark) .qz-sm-title {
  color: #f1f5f9;
}

:global(body.dark) .qz-sm-desc,
:global(html.dark) .qz-sm-desc,
:global(.dark) .qz-sm-desc {
  color: #94a3b8;
}

:global(body.dark) .qz-sm-retry-btn,
:global(html.dark) .qz-sm-retry-btn,
:global(.dark) .qz-sm-retry-btn {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(165, 180, 252, 0.25);
  color: #c7d2fe;
}

:global(body.dark) .qz-sm-retry-btn:hover,
:global(html.dark) .qz-sm-retry-btn:hover,
:global(.dark) .qz-sm-retry-btn:hover {
  background: rgba(255, 255, 255, 0.14);
}

@media (prefers-color-scheme: dark) {
  :global(body:not(.light)) .qz-sm-pdf {
    background: #191632;
  }

  :global(body:not(.light)) .qz-sm-skeleton {
    background: linear-gradient(135deg, #1e1b38 0%, #272348 100%);
  }

  :global(body:not(.light)) .qz-sm-skeleton-shimmer {
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 255, 255, 0.08) 50%,
      transparent 100%
    );
  }

  :global(body:not(.light)) .qz-sm-skeleton-badge {
    background: rgba(255, 255, 255, 0.08);
    color: #a5b4fc;
  }

  :global(body:not(.light)) .qz-sm-fallback {
    background: linear-gradient(145deg, #191632 0%, #221d42 60%, #1a1735 100%);
    border-color: rgba(165, 180, 252, 0.22);
  }

  :global(body:not(.light)) .qz-sm-glow {
    background: radial-gradient(circle, rgba(129, 140, 248, 0.22) 0%, transparent 70%);
  }

  :global(body:not(.light)) .qz-sm-pattern {
    background-image: radial-gradient(rgba(165, 180, 252, 0.1) 1px, transparent 1px);
  }

  :global(body:not(.light)) .qz-sm-icon-ring {
    background: rgba(255, 255, 255, 0.07);
    box-shadow: 0 8px 24px -6px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(165, 180, 252, 0.16);
    color: #a5b4fc;
  }

  :global(body:not(.light)) .qz-sm-status-pill {
    border-color: #1d1838;
  }

  :global(body:not(.light)) .qz-sm-type-chip {
    color: #c7d2fe;
    background: rgba(129, 140, 248, 0.18);
  }

  :global(body:not(.light)) .qz-sm-title {
    color: #f1f5f9;
  }

  :global(body:not(.light)) .qz-sm-desc {
    color: #94a3b8;
  }

  :global(body:not(.light)) .qz-sm-retry-btn {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(165, 180, 252, 0.25);
    color: #c7d2fe;
  }

  :global(body:not(.light)) .qz-sm-retry-btn:hover {
    background: rgba(255, 255, 255, 0.14);
  }
}
</style>
