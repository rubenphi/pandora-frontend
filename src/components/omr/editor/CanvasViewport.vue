<template>
  <div class="canvas-area">
    <div class="canvas-toolbar">
      <span class="canvas-label">Vista previa de la hoja imprimible</span>
      <div class="canvas-zoom-row">
        <button
          class="zoom-btn"
          @click="$emit('adjust-zoom', -0.05)"
          title="Alejar (o rueda del ratón hacia abajo)"
        >
          −
        </button>
        <span class="zoom-value">{{ Math.round(zoom * 100) }}%</span>
        <button
          class="zoom-btn"
          @click="$emit('adjust-zoom', 0.05)"
          title="Acercar (o rueda del ratón hacia arriba)"
        >
          +
        </button>
        <button
          class="zoom-btn zoom-fit"
          @click="$emit('fit-zoom')"
          title="Ajustar hoja a la pantalla"
        >
          Ajustar
        </button>
      </div>
      <div class="canvas-legend">
        <span class="reserved-sample"></span> Zona reservada
        <span class="drag-sample"></span> Arrastrable
      </div>
    </div>

    <div
      class="canvas-scroll-container"
      ref="scrollContainer"
      @wheel.prevent="$emit('wheel', $event)"
      @mousedown="$emit('canvas-mouse-down', $event)"
      @mousemove="$emit('canvas-mouse-move', $event)"
      @mouseup="$emit('canvas-mouse-up', $event)"
      @mouseleave="$emit('canvas-mouse-up', $event)"
      @touchstart.prevent="$emit('canvas-touch-start', $event)"
      @touchmove.prevent="$emit('canvas-touch-move', $event)"
      @touchend.prevent="$emit('canvas-touch-end', $event)"
      @touchcancel="$emit('canvas-touch-end', $event)"
    >
      <div
        class="canvas-outer-wrapper"
        :style="{
          width: `${canvasWidth * zoom}px`,
          height: `${canvasHeight * zoom}px`,
        }"
      >
        <div
          class="canvas-scaled-wrapper"
          :style="{
            width: `${canvasWidth}px`,
            height: `${canvasHeight}px`,
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
          }"
        >
          <canvas
            ref="canvasRef"
            class="omr-canvas"
            :style="{
              cursor: isPanning
                ? 'grabbing'
                : dragging
                ? 'grabbing'
                : hoverSectionIdx >= 0
                ? 'grab'
                : 'default',
            }"
          ></canvas>
        </div>
      </div>
    </div>

    <!-- Botón flotante semitransparente para ver en pantalla completa -->
    <button
      type="button"
      class="fullscreen-float-btn"
      :class="{ 'fullscreen-float-btn--active': isFullscreen }"
      @click="toggleFullscreen"
      :title="
        isFullscreen ? 'Salir de pantalla completa' : 'Ver en pantalla completa'
      "
      aria-label="Alternar pantalla completa"
    >
      <ion-icon
        :icon="isFullscreen ? contractOutline : expandOutline"
      ></ion-icon>
    </button>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { IonIcon } from "@ionic/vue";
import { expandOutline, contractOutline } from "ionicons/icons";

export default {
  name: "CanvasViewport",
  components: {
    IonIcon,
  },
  props: {
    zoom: {
      type: Number,
      required: true,
    },
    dragging: {
      type: Boolean,
      default: false,
    },
    isPanning: {
      type: Boolean,
      default: false,
    },
    hoverSectionIdx: {
      type: Number,
      default: -1,
    },
    canvasWidth: {
      type: Number,
      default: 1240,
    },
    canvasHeight: {
      type: Number,
      default: 1754,
    },
  },
  emits: [
    "adjust-zoom",
    "fit-zoom",
    "wheel",
    "canvas-mouse-down",
    "canvas-mouse-move",
    "canvas-mouse-up",
    "canvas-touch-start",
    "canvas-touch-move",
    "canvas-touch-end",
  ],
  setup() {
    const canvasRef = ref(null);
    const scrollContainer = ref(null);
    const isFullscreen = ref(false);

    const updateFullscreenState = () => {
      isFullscreen.value = Boolean(
        document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement ||
          document.msFullscreenElement,
      );
    };

    const toggleFullscreen = async () => {
      try {
        if (!isFullscreen.value) {
          const elem = document.documentElement;
          if (elem.requestFullscreen) {
            await elem.requestFullscreen();
          } else if (elem.webkitRequestFullscreen) {
            await elem.webkitRequestFullscreen();
          } else if (elem.msRequestFullscreen) {
            await elem.msRequestFullscreen();
          }
        } else {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            await document.webkitExitFullscreen();
          } else if (document.msExitFullscreen) {
            await document.msExitFullscreen();
          }
        }
      } catch (err) {
        console.warn("Fullscreen toggle error:", err);
      }
    };

    onMounted(() => {
      document.addEventListener("fullscreenchange", updateFullscreenState);
      document.addEventListener(
        "webkitfullscreenchange",
        updateFullscreenState,
      );
      updateFullscreenState();
    });

    onUnmounted(() => {
      document.removeEventListener("fullscreenchange", updateFullscreenState);
      document.removeEventListener(
        "webkitfullscreenchange",
        updateFullscreenState,
      );
    });

    return {
      canvasRef,
      scrollContainer,
      isFullscreen,
      toggleFullscreen,
      expandOutline,
      contractOutline,
    };
  },
};
</script>

<style scoped>
.canvas-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #e8ecf0;
  position: relative;
}

.fullscreen-float-btn {
  position: absolute;
  bottom: 20px;
  right: 20px;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(17, 13, 38, 0.45);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  cursor: pointer;
  z-index: 40;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.fullscreen-float-btn:hover {
  background: rgba(106, 90, 224, 0.85);
  border-color: rgba(255, 255, 255, 0.5);
  transform: scale(1.08);
  box-shadow: 0 6px 20px rgba(106, 90, 224, 0.4);
}

.fullscreen-float-btn:active {
  transform: scale(0.95);
}

.fullscreen-float-btn--active {
  background: rgba(106, 90, 224, 0.65);
  border-color: rgba(255, 255, 255, 0.4);
}

.canvas-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  flex-wrap: wrap;
}

.canvas-label {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  flex: 1;
}

.canvas-legend {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #94a3b8;
}

.reserved-sample {
  display: inline-block;
  width: 12px;
  height: 12px;
  background: rgba(239, 68, 68, 0.2);
  border: 1px dashed rgba(239, 68, 68, 0.5);
  border-radius: 2px;
}

.drag-sample {
  display: inline-block;
  width: 12px;
  height: 12px;
  background: rgba(37, 99, 235, 0.15);
  border: 1.5px solid #2563eb;
  border-radius: 2px;
  margin-left: 8px;
}

.canvas-scroll-container {
  flex: 1;
  overflow: auto;
  padding: 24px;
  box-sizing: border-box;
  text-align: center;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.canvas-outer-wrapper {
  display: inline-block;
  margin: 0 auto;
  position: relative;
  vertical-align: top;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  border-radius: 4px;
}

.canvas-scaled-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: top left;
  border-radius: 4px;
  overflow: hidden;
  background: #ffffff;
}

.canvas-zoom-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.zoom-btn {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 5px;
  width: 28px;
  height: 28px;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

.zoom-btn:hover {
  background: #e2e8f0;
}

.zoom-fit {
  width: auto;
  padding: 0 8px;
  font-size: 12px;
}

.zoom-value {
  font-size: 13px;
  color: #64748b;
  min-width: 38px;
  text-align: center;
}

.omr-canvas {
  display: block;
  background: #ffffff;
}

/* ==========================================================================
   DARK MODE OVERRIDES
   ========================================================================== */
body.dark .canvas-area,
html.dark .canvas-area,
.dark .canvas-area {
  background: #110d26;
}

body.dark .canvas-toolbar,
html.dark .canvas-toolbar,
.dark .canvas-toolbar {
  background: #1d1838;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

body.dark .canvas-label,
html.dark .canvas-label,
.dark .canvas-label {
  color: #f7f7fd;
}

body.dark .zoom-value,
html.dark .zoom-value,
.dark .zoom-value {
  color: #a39bf0;
}

body.dark .canvas-legend,
html.dark .canvas-legend,
.dark .canvas-legend {
  color: #9e9bb8;
}

body.dark .zoom-btn,
html.dark .zoom-btn,
.dark .zoom-btn {
  background: #252048;
  color: #f7f7fd;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

body.dark .zoom-btn:hover,
html.dark .zoom-btn:hover,
.dark .zoom-btn:hover {
  background: #2e2858;
  color: #ffffff;
}

@media (prefers-color-scheme: dark) {
  .canvas-area {
    background: #110d26;
  }

  .canvas-toolbar {
    background: #1d1838;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .canvas-label {
    color: #f7f7fd;
  }

  .zoom-value {
    color: #a39bf0;
  }

  .canvas-legend {
    color: #9e9bb8;
  }

  .zoom-btn {
    background: #252048;
    color: #f7f7fd;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }

  .zoom-btn:hover {
    background: #2e2858;
    color: #ffffff;
  }
}
</style>
