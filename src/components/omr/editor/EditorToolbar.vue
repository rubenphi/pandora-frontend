<template>
  <header class="qz-top-bar qz-editor-toolbar">
    <div class="qz-top-bar__left">
      <qz-button
        circle
        size="sm"
        variant="ghost"
        @click="$emit('back')"
        aria-label="Volver"
      >
        <ion-icon :icon="arrowBackOutline"></ion-icon>
      </qz-button>
      <div class="qz-top-bar__title-wrap">
        <h1 class="qz-top-bar__title">
          {{ isEditing ? "Editar Plantilla OMR" : "Nueva Plantilla OMR" }}
        </h1>
        <span class="qz-top-bar__subtitle" v-if="templateId">
          Plantilla ID #{{ templateId }}
        </span>
      </div>
    </div>

    <div class="qz-top-bar__actions">
      <qz-button
        v-if="templateId"
        size="sm"
        pill
        variant="ghost"
        @click="$emit('scan')"
        title="Crear sesiones y escanear en visor independiente"
      >
        <ion-icon :icon="cameraOutline"></ion-icon>
        <span>Escanear</span>
      </qz-button>

      <qz-button
        size="sm"
        pill
        variant="primary"
        @click="$emit('save')"
        :disabled="isSaving"
        title="Guardar en base de datos"
      >
        <ion-icon :icon="saveOutline"></ion-icon>
        <span>{{
          isSaving ? "Guardando..." : isEditing ? "Actualizar" : "Guardar"
        }}</span>
      </qz-button>

      <qz-button
        size="sm"
        pill
        variant="ghost"
        @click="$emit('download-pdf')"
        title="Descargar PDF imprimible (A4)"
      >
        <ion-icon :icon="documentTextOutline"></ion-icon>
        <span>PDF</span>
      </qz-button>

      <qz-button
        size="sm"
        pill
        variant="ghost"
        @click="$emit('download-png')"
        title="Descargar imagen PNG"
      >
        <ion-icon :icon="downloadOutline"></ion-icon>
        <span>PNG</span>
      </qz-button>
    </div>
  </header>
</template>

<script>
import { IonIcon } from "@ionic/vue";
import {
  arrowBackOutline,
  downloadOutline,
  codeDownloadOutline,
  saveOutline,
  documentTextOutline,
  cameraOutline,
} from "ionicons/icons";

export default {
  name: "EditorToolbar",
  components: {
    IonIcon,
  },
  props: {
    templateId: {
      type: [Number, String],
      default: null,
    },
    isEditing: {
      type: Boolean,
      default: false,
    },
    isSaving: {
      type: Boolean,
      default: false,
    },
  },
  emits: [
    "back",
    "save",
    "scan",
    "download-pdf",
    "download-png",
    "export-json",
  ],
  setup() {
    return {
      arrowBackOutline,
      downloadOutline,
      codeDownloadOutline,
      saveOutline,
      documentTextOutline,
      cameraOutline,
    };
  },
};
</script>

<style scoped>
.qz-editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: var(--qz-color-card-bg, #ffffff);
  border-bottom: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 100;
  flex-wrap: wrap;
  gap: 10px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-top-bar__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qz-top-bar__title-wrap {
  display: flex;
  flex-direction: column;
}

.qz-top-bar__title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-top-bar__subtitle {
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
  font-weight: 600;
}

.qz-top-bar__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* ==========================================================================
   DARK MODE OVERRIDES
   ========================================================================== */
body.dark .qz-editor-toolbar,
html.dark .qz-editor-toolbar,
.dark .qz-editor-toolbar {
  background: #1d1838;
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

body.dark .qz-top-bar__title,
html.dark .qz-top-bar__title,
.dark .qz-top-bar__title {
  color: #f7f7fd;
}

body.dark .qz-top-bar__subtitle,
html.dark .qz-top-bar__subtitle,
.dark .qz-top-bar__subtitle {
  color: #9e9bb8;
}

@media (prefers-color-scheme: dark) {
  .qz-editor-toolbar {
    background: #1d1838;
    border-bottom-color: rgba(255, 255, 255, 0.08);
  }

  .qz-top-bar__title {
    color: #f7f7fd;
  }

  .qz-top-bar__subtitle {
    color: #9e9bb8;
  }
}
</style>
