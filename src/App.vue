<template>
  <ion-app>
    <ion-router-outlet />
    <ion-toast
      :is-open="courseAccessNotice !== ''"
      :message="courseAccessNotice"
      :duration="4000"
      position="top"
      color="danger"
      @did-dismiss="clearCourseAccessNotice"
    ></ion-toast>
    <demo-expired-modal />
    <div
      v-if="restoreBanner.active"
      class="qz-restore-overlay"
      role="dialog"
      aria-modal="true"
      aria-live="polite"
    >
      <div class="qz-restore-card" :class="`is-${restoreBanner.phase}`">
        <div class="qz-restore-card__top">
          <div class="qz-restore-card__squircle">
            <ion-icon :icon="restoreIcon"></ion-icon>
          </div>
          <button
            v-if="restoreBanner.phase !== 'syncing'"
            type="button"
            class="qz-restore-card__close"
            aria-label="Cerrar aviso"
            @click="dismissRestoreBanner"
          >
            ✕
          </button>
        </div>

        <span class="qz-restore-card__tag">SINCRONIZACIÓN INICIAL</span>
        <h2 class="qz-restore-card__title">{{ restoreBanner.title }}</h2>
        <p class="qz-restore-card__msg">{{ restoreBanner.message }}</p>

        <div
          v-if="restoreBanner.phase === 'done' && restoreMetrics.length > 0"
          class="qz-restore-card__stats"
          :class="{ 'is-single': restoreMetrics.length === 1 }"
        >
          <div
            v-for="item in restoreMetrics"
            :key="item.key"
            class="qz-restore-card__stat"
          >
            <span>{{ item.label }}</span>
            <strong>{{ item.value.toLocaleString() }}</strong>
          </div>
        </div>

        <div v-if="restoreBanner.phase === 'syncing'" class="qz-restore-card__progress-wrap">
          <div class="qz-restore-card__bar">
            <div
              class="qz-restore-card__fill"
              :style="{ width: `${Math.max(5, Math.min(100, syncState.progress || 0))}%` }"
            ></div>
          </div>
          <div class="qz-restore-card__meta">
            <span>{{ syncState.stepMessage || 'Sincronizando...' }}</span>
            <span>{{ syncState.progress || 0 }}%</span>
          </div>
        </div>

        <div v-else class="qz-restore-card__actions">
          <button
            type="button"
            class="qz-restore-card__btn is-primary"
            @click="goToSyncSettings"
          >
            Ir a Sincronización
          </button>
          <button
            type="button"
            class="qz-restore-card__btn is-ghost"
            @click="dismissRestoreBanner"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  </ion-app>
</template>

<script>
import { IonApp, IonIcon, IonRouterOutlet, IonToast } from "@ionic/vue";
import { computed, defineComponent, onMounted } from "vue";
import { useRouter } from "vue-router";
import {
  alertCircleOutline,
  checkmarkCircleOutline,
  cloudDownloadOutline,
} from "ionicons/icons";
import { courseAccessNotice, clearCourseAccessNotice } from "./courseAccessService";
import DemoExpiredModal from "./components/DemoExpiredModal.vue";
import {
  initAutoSync,
  syncState,
  restoreBanner,
  dismissRestoreBanner,
} from "./services/syncService";

export default defineComponent({
  name: "App",
  components: {
    IonApp,
    IonIcon,
    IonRouterOutlet,
    IonToast,
    DemoExpiredModal,
  },
  setup() {
    const router = useRouter();
    onMounted(() => {
      initAutoSync();
    });
    const restoreIcon = computed(() => {
      if (restoreBanner.phase === "done") return checkmarkCircleOutline;
      if (restoreBanner.phase === "error") return alertCircleOutline;
      return cloudDownloadOutline;
    });
    const restoreMetrics = computed(() => {
      const s = restoreBanner.stats;
      if (!s) return [];
      const dir = s.direction || "download";
      const items = [];
      if (s.includeDatabase !== false) {
        if (dir !== "download") {
          items.push({
            key: "pushedRecords",
            label: "Registros subidos",
            value: Number(s.pushedRecords || 0),
          });
        }
        if (dir !== "upload") {
          items.push({
            key: "pulledRecords",
            label: "Registros descargados",
            value: Number(s.pulledRecords || 0),
          });
        }
      }
      if (s.includeFiles === true) {
        if (dir !== "download") {
          items.push({
            key: "uploadedFiles",
            label: "Archivos subidos",
            value: Number(s.uploadedFiles || 0),
          });
        }
        if (dir !== "upload") {
          items.push({
            key: "downloadedFiles",
            label: "Archivos descargados",
            value: Number(s.downloadedFiles || 0),
          });
        }
      }
      return items;
    });
    const goToSyncSettings = () => {
      dismissRestoreBanner();
      void router.push("/admin/sincronizacion");
    };
    return {
      courseAccessNotice,
      clearCourseAccessNotice,
      syncState,
      restoreBanner,
      restoreIcon,
      restoreMetrics,
      dismissRestoreBanner,
      goToSyncSettings,
    };
  },
});
</script>

<style>

.ProseMirror:focus {
    outline: #92949c solid 1px;
}

.ProseMirror {
    outline: #92949c solid 1px;
    min-height: 120px;
    padding: 10px;
    border-radius: 0 0 6px 6px;
}

code {
  background-color: rgba(135, 131, 120, 0.15);
  color: #eb5757;
  font-family: monospace, monospace;
  padding: 0.2em 0.4em;
  border-radius: 4px;
  font-size: 0.9em;
}

pre {
  background-color: #282c34;
  color: #abb2bf;
  padding: 1em;
  border-radius: 6px;
  overflow-x: auto;
  margin: 0.8em 0;
}

pre code {
  background-color: transparent;
  color: inherit;
  padding: 0;
  border-radius: 0;
  font-size: 0.9em;
}

table {
  border-collapse: collapse;
  margin: 1em 0;
  width: 100%;
  table-layout: auto;
}

th, td {
  border: 1px solid #d7d8da;
  padding: 8px 12px;
  vertical-align: top;
  box-sizing: border-box;
  position: relative;
  text-align: left;
}

th {
  font-weight: bold;
  background-color: #f4f5f8;
  color: #222428;
}

.selectedCell:after {
  z-index: 2;
  position: absolute;
  content: "";
  left: 0; right: 0; top: 0; bottom: 0;
  background: rgba(200, 200, 255, 0.4);
  pointer-events: none;
}

/* Modo oscuro global para tablas y contenido tipográfico */
body.dark th,
html.dark th,
.dark th {
  background-color: #28214b;
  color: #f7f7fd;
}

body.dark th,
body.dark td,
html.dark th,
html.dark td,
.dark th,
.dark td {
  border-color: rgba(255, 255, 255, 0.12);
  color: #f7f7fd;
}

body.dark .selectedCell:after,
html.dark .selectedCell:after,
.dark .selectedCell:after {
  background: rgba(124, 110, 242, 0.28);
}

@media (prefers-color-scheme: dark) {
  body:not(.light) th {
    background-color: #28214b;
    color: #f7f7fd;
  }

  body:not(.light) th,
  body:not(.light) td {
    border-color: rgba(255, 255, 255, 0.12);
    color: #f7f7fd;
  }

  body:not(.light) .selectedCell:after {
    background: rgba(124, 110, 242, 0.28);
  }
}

.qz-restore-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(17, 13, 38, 0.56);
  backdrop-filter: blur(4px);
}

.qz-restore-card {
  width: min(420px, 100%);
  background: var(--qz-color-surface, #ffffff);
  color: var(--qz-color-ink, #1e1b3a);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.2));
  border-radius: 22px;
  padding: 22px 20px 20px;
  box-shadow: 0 20px 50px rgba(20, 16, 53, 0.24);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  text-align: center;
}

.qz-restore-card__top {
  position: relative;
  display: flex;
  justify-content: center;
  margin-bottom: 12px;
}

.qz-restore-card__squircle {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  background: rgba(106, 90, 224, 0.14);
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-restore-card.is-done .qz-restore-card__squircle {
  background: rgba(22, 163, 74, 0.14);
  color: var(--ion-color-success, #16a34a);
}

.qz-restore-card.is-error .qz-restore-card__squircle {
  background: rgba(220, 38, 38, 0.14);
  color: var(--ion-color-danger, #dc2626);
}

.qz-restore-card__close {
  position: absolute;
  top: -4px;
  right: -4px;
  background: transparent;
  border: none;
  color: inherit;
  opacity: 0.6;
  cursor: pointer;
  font-size: 1rem;
  min-width: 36px;
  min-height: 36px;
}

.qz-restore-card__tag {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(106, 90, 224, 0.12);
  color: var(--ion-color-primary, #6a5ae0);
  margin-bottom: 8px;
}

.qz-restore-card.is-done .qz-restore-card__tag {
  background: rgba(22, 163, 74, 0.12);
  color: var(--ion-color-success, #16a34a);
}

.qz-restore-card.is-error .qz-restore-card__tag {
  background: rgba(220, 38, 38, 0.12);
  color: var(--ion-color-danger, #dc2626);
}

.qz-restore-card__title {
  margin: 0 0 8px;
  font-size: 1.15rem;
  font-weight: 700;
}

.qz-restore-card__msg {
  margin: 0 0 16px;
  font-size: 0.88rem;
  line-height: 1.45;
  opacity: 0.86;
}

.qz-restore-card__stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin: 0 0 16px;
  text-align: left;
}

.qz-restore-card__stats.is-single {
  grid-template-columns: minmax(0, 1fr);
}

.qz-restore-card__stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(106, 90, 224, 0.08);
  border: 1px solid rgba(106, 90, 224, 0.14);
}

.qz-restore-card__stat span {
  font-size: 0.72rem;
  opacity: 0.78;
}

.qz-restore-card__stat strong {
  font-size: 1.05rem;
  font-weight: 700;
}

.qz-restore-card__bar {
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: rgba(106, 90, 224, 0.14);
  overflow: hidden;
}

.qz-restore-card__fill {
  height: 100%;
  border-radius: 999px;
  background: var(--ion-color-primary, #6a5ae0);
  transition: width 0.25s ease;
}

.qz-restore-card__meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  font-size: 0.8rem;
  opacity: 0.82;
  text-align: left;
}

.qz-restore-card__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-restore-card__btn {
  width: 100%;
  border-radius: 12px;
  padding: 10px 14px;
  min-height: 44px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
}

.qz-restore-card__btn.is-primary {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
}

.qz-restore-card__btn.is-ghost {
  background: rgba(106, 90, 224, 0.12);
  color: inherit;
}

body.dark .qz-restore-card,
html.dark .qz-restore-card,
.dark .qz-restore-card {
  background: #1f193d;
  color: #f7f7fd;
  border-color: rgba(255, 255, 255, 0.14);
}

body.dark .qz-restore-card__stat,
html.dark .qz-restore-card__stat,
.dark .qz-restore-card__stat {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.12);
}

@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-restore-card {
    background: #1f193d;
    color: #f7f7fd;
    border-color: rgba(255, 255, 255, 0.14);
  }
  body:not(.light) .qz-restore-card__stat {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.12);
  }
}
</style>
