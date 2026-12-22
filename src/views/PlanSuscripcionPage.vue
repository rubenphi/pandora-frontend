<template>
  <ion-page class="ion-page qz-panel-page qz-plans-page">
    <ion-content class="qz-panel-content">
      <div class="qz-panel-wrapper">
        <div class="qz-panel-hero">
          <div class="qz-hero-inner">
            <div class="qz-panel-header-titles">
              <button
                type="button"
                class="qz-back-pill"
                @click="router.back()"
                aria-label="Volver"
              >
                <ion-icon :icon="arrowBackOutline"></ion-icon>
                <span>Volver</span>
              </button>
              <span class="qz-panel-tag">SUSCRIPCIÓN Y CUOTAS</span>
              <h1 class="qz-panel-title">Plan y Nube</h1>
            </div>

            <div class="qz-admin-badge">
              <span>{{ isDirectCloud ? "En la nube" : "Suscripción" }}</span>
            </div>
          </div>
        </div>

        <div class="qz-panel-body">
          <StorageQuotaBar
            v-if="subscriptionEntitlements"
            :entitlements="subscriptionEntitlements"
            @open-plans="showPlansModal = true"
            @cleanup-years="openCloudCleanupModal"
          />

          <div v-else class="qz-info-card">
            <p class="qz-info-sub">Cargando información de tu plan...</p>
          </div>

          <section class="qz-info-card">
            <div class="qz-info-header">
              <div class="qz-card-icon-squircle qz-icon--purple">
                <ion-icon
                  :icon="isDirectCloud ? cloudDoneOutline : layersOutline"
                ></ion-icon>
              </div>
              <div>
                <h2 class="qz-info-title">
                  {{
                    isDirectCloud
                      ? "Conectado directamente a Teke Nube"
                      : "Administración de tu plan"
                  }}
                </h2>
                <p class="qz-info-sub">
                  {{
                    isDirectCloud
                      ? "Tus notas, actividades y archivos se guardan en tiempo real en el servidor de la nube, por lo que no necesitas ejecutar sincronizaciones manuales."
                      : "Consulta tu cuota de almacenamiento, tus llamados de IA disponibles y cambia de plan o canjea un código promocional cuando lo necesites."
                  }}
                </p>
              </div>
            </div>

            <div class="qz-info-actions">
              <button
                type="button"
                class="qz-btn-primary"
                @click="showPlansModal = true"
              >
                <ion-icon :icon="layersOutline"></ion-icon>
                <span>Ver planes y canjear código</span>
              </button>

              <button
                v-if="
                  canManageCloudStorage &&
                  subscriptionEntitlements &&
                  subscriptionEntitlements.maxStorageBytes > 0
                "
                type="button"
                class="qz-btn-secondary"
                @click="openCloudCleanupModal"
              >
                <ion-icon :icon="folderOpenOutline"></ion-icon>
                <span>Liberar espacio en la nube</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      <SubscriptionPlansModal
        :visible="showPlansModal"
        :currentPlanCode="subscriptionEntitlements?.planCode || ''"
        @close="showPlansModal = false"
        @updated="onSubscriptionUpdated"
      />

      <!-- MODAL LIBERAR ESPACIO EN LA NUBE -->
      <ion-modal
        :is-open="cleanupModal.open"
        class="qz-storage-modal"
        @didDismiss="cleanupModal.open = false"
      >
        <div class="qz-modal-sheet">
          <div class="qz-modal-top">
            <div>
              <span class="qz-panel-tag qz-tag--dark">ALMACENAMIENTO EN LA NUBE</span>
              <h2 class="qz-modal-title">Liberar espacio en nube</h2>
            </div>
            <button
              type="button"
              class="qz-icon-close"
              aria-label="Cerrar"
              @click="cleanupModal.open = false"
            >
              <ion-icon :icon="closeOutline"></ion-icon>
            </button>
          </div>

          <div class="qz-modal-body">
            <div class="qz-mode-tabs">
              <button
                type="button"
                class="qz-mode-tab"
                :class="{ 'is-active': cleanupModal.mode === 'year' }"
                @click="setCleanupMode('year')"
              >
                Por año lectivo
              </button>
              <button
                type="button"
                class="qz-mode-tab"
                :class="{ 'is-active': cleanupModal.mode === 'orphans' }"
                @click="setCleanupMode('orphans')"
              >
                Archivos huérfanos
              </button>
            </div>

            <div v-if="cleanupModal.mode === 'year'" class="qz-field-block">
              <label class="qz-field-label" for="cloud-cleanup-year">
                Año lectivo a limpiar
              </label>
              <select
                id="cloud-cleanup-year"
                v-model.number="cleanupModal.year"
                class="qz-select"
                @change="loadPreview"
              >
                <option v-for="yr in availableYears" :key="yr" :value="yr">
                  {{ yr }}
                </option>
              </select>
            </div>

            <div class="qz-preview-box">
              <span v-if="cleanupModal.loadingPreview">
                Calculando archivos en la nube...
              </span>
              <span v-else-if="cleanupModal.error" class="qz-err-text">
                {{ cleanupModal.error }}
              </span>
              <span v-else>
                Se encontraron
                <strong>{{ cleanupModal.fileCount.toLocaleString() }}</strong>
                archivo(s) (aprox. <strong>{{ cleanupModal.totalMB }} MB</strong>)
                que pueden liberarse.
              </span>
            </div>

            <label class="qz-confirm-check">
              <input v-model="cleanupModal.confirmed" type="checkbox" />
              <span>
                Confirmo que deseo eliminar permanentemente estos archivos de la nube.
              </span>
            </label>

            <button
              type="button"
              class="qz-btn-danger"
              :disabled="
                !cleanupModal.confirmed ||
                cleanupModal.executing ||
                cleanupModal.fileCount === 0
              "
              @click="executeCloudCleanup"
            >
              <ion-icon :icon="trashBinOutline"></ion-icon>
              <span>
                {{
                  cleanupModal.executing
                    ? "Liberando espacio..."
                    : "Eliminar archivos seleccionados"
                }}
              </span>
            </button>
          </div>
        </div>
      </ion-modal>

      <ion-toast
        :is-open="toast.open"
        :message="toast.message"
        :color="toast.color"
        :duration="3000"
        position="bottom"
        @didDismiss="toast.open = false"
      />
    </ion-content>
  </ion-page>
</template>

<script>
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { IonContent, IonIcon, IonModal, IonPage, IonToast } from "@ionic/vue";
import {
  arrowBackOutline,
  closeOutline,
  cloudDoneOutline,
  folderOpenOutline,
  layersOutline,
  trashBinOutline,
} from "ionicons/icons";
import StorageQuotaBar from "../components/StorageQuotaBar.vue";
import SubscriptionPlansModal from "../components/SubscriptionPlansModal.vue";
import { usuarioGet } from "../globalService";
import {
  getSubscriptionEntitlements,
  verifyWompiReference,
} from "../services/subscriptionService";
import {
  cleanupCloudOrphanFiles,
  cleanupCloudYearFiles,
  fetchAvailableSyncYears,
  isDirectCloudWeb,
  previewCloudYearFilesCleanup,
} from "../services/syncService";

export default {
  name: "PlanSuscripcionPage",
  components: {
    IonContent,
    IonIcon,
    IonModal,
    IonPage,
    IonToast,
    StorageQuotaBar,
    SubscriptionPlansModal,
  },
  setup() {
    const router = useRouter();
    const isDirectCloud = isDirectCloudWeb();
    const subscriptionEntitlements = ref(null);
    const showPlansModal = ref(false);
    const currentYear = new Date().getFullYear();
    const availableYears = ref([currentYear, currentYear - 1, currentYear - 2]);
    const toast = reactive({ open: false, message: "", color: "primary" });

    const showToast = (message, color = "primary") => {
      toast.message = message;
      toast.color = color;
      toast.open = true;
    };

    const refreshEntitlements = () =>
      getSubscriptionEntitlements()
        .then((data) => {
          subscriptionEntitlements.value = data;
        })
        .catch(() => {});

    refreshEntitlements();

    fetchAvailableSyncYears()
      .then((years) => {
        if (Array.isArray(years) && years.length > 0) {
          availableYears.value = years;
        }
      })
      .catch(() => {});

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const wompiRef = urlParams.get("wompi_ref");
      if (wompiRef) {
        verifyWompiReference(wompiRef)
          .then((res) => {
            if (res?.entitlements) {
              subscriptionEntitlements.value = res.entitlements;
            }
            if (res?.status === "APPROVED") {
              showToast("Pago aprobado. Plan activado.", "success");
            }
          })
          .catch(() => {});
      }
    } catch (_) {
      // ignore URL parse error
    }

    const onSubscriptionUpdated = (entitlements) => {
      if (entitlements) {
        subscriptionEntitlements.value = entitlements;
      } else {
        refreshEntitlements();
      }
      showToast("Suscripción actualizada correctamente", "success");
    };

    const currentUserRole = computed(() =>
      String(usuarioGet()?.rol || "").toLowerCase(),
    );
    const canManageCloudStorage = computed(() =>
      ["admin", "superadmin"].includes(currentUserRole.value),
    );

    const cleanupModal = reactive({
      open: false,
      mode: "year",
      year: currentYear - 1,
      loadingPreview: false,
      executing: false,
      confirmed: false,
      fileCount: 0,
      totalMB: "0",
      error: "",
    });

    const loadPreview = async () => {
      cleanupModal.loadingPreview = true;
      cleanupModal.error = "";
      cleanupModal.confirmed = false;
      try {
        const res =
          cleanupModal.mode === "orphans"
            ? await cleanupCloudOrphanFiles(true)
            : await previewCloudYearFilesCleanup(cleanupModal.year);
        cleanupModal.fileCount = Number(res?.fileCount || res?.count || 0);
        const bytes = Number(res?.totalBytes || 0);
        cleanupModal.totalMB = (bytes / (1024 * 1024)).toFixed(2);
      } catch (err) {
        cleanupModal.error =
          err?.response?.data?.message ||
          err?.message ||
          "No se pudo calcular el almacenamiento en la nube.";
      } finally {
        cleanupModal.loadingPreview = false;
      }
    };

    const openCloudCleanupModal = () => {
      cleanupModal.open = true;
      void loadPreview();
    };

    const setCleanupMode = (mode) => {
      cleanupModal.mode = mode;
      void loadPreview();
    };

    const executeCloudCleanup = async () => {
      if (!cleanupModal.confirmed || cleanupModal.executing) return;
      cleanupModal.executing = true;
      try {
        if (cleanupModal.mode === "orphans") {
          await cleanupCloudOrphanFiles(false);
        } else {
          await cleanupCloudYearFiles(cleanupModal.year);
        }
        showToast("Espacio en la nube liberado correctamente", "success");
        cleanupModal.open = false;
        void refreshEntitlements();
      } catch (err) {
        showToast(
          err?.response?.data?.message ||
            err?.message ||
            "No se pudo liberar el espacio en la nube.",
          "danger",
        );
      } finally {
        cleanupModal.executing = false;
      }
    };

    return {
      router,
      isDirectCloud,
      subscriptionEntitlements,
      showPlansModal,
      availableYears,
      toast,
      canManageCloudStorage,
      cleanupModal,
      onSubscriptionUpdated,
      openCloudCleanupModal,
      setCleanupMode,
      loadPreview,
      executeCloudCleanup,
      arrowBackOutline,
      closeOutline,
      cloudDoneOutline,
      folderOpenOutline,
      layersOutline,
      trashBinOutline,
    };
  },
};
</script>

<style scoped>
.qz-panel-page {
  background-color: var(--qz-color-purple-bg, #efeefc);
}
.qz-panel-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}
.qz-panel-wrapper {
  display: flex;
  flex-direction: column;
  padding-bottom: 70px;
}
.qz-panel-hero {
  background: linear-gradient(180deg, #6a5ae0 0%, #7668e3 85%, #efeefc 100%);
  padding-top: max(16px, env(safe-area-inset-top));
  padding-bottom: 14px;
}
.qz-hero-inner {
  max-width: 640px;
  margin: 0 auto;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.qz-panel-header-titles {
  display: flex;
  flex-direction: column;
}
.qz-back-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #ffffff;
  border-radius: 9999px;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 8px;
  cursor: pointer;
}
.qz-panel-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: rgba(255, 255, 255, 0.85);
  text-transform: uppercase;
}
.qz-tag--dark {
  color: #6a5ae0;
}
.qz-panel-title {
  margin: 2px 0 0 0;
  font-size: 22px;
  font-weight: 800;
  color: #ffffff;
}
.qz-admin-badge {
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 9999px;
  padding: 4px 12px;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
}
.qz-panel-body {
  padding: 8px 16px 24px;
  max-width: 640px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}
.qz-info-card {
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  border-radius: 16px;
  padding: 18px;
}
.qz-info-header {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.qz-card-icon-squircle {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}
.qz-icon--purple {
  background: rgba(106, 90, 224, 0.14);
  color: #6a5ae0;
}
.qz-info-title {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 800;
}
.qz-info-sub {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--qz-color-text-muted, #5d5b78);
}
.qz-info-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}
.qz-btn-primary,
.qz-btn-secondary,
.qz-btn-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 12px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.qz-btn-primary {
  background: #6a5ae0;
  color: #ffffff;
}
.qz-btn-secondary {
  background: rgba(106, 90, 224, 0.1);
  color: #6a5ae0;
}
.qz-btn-danger {
  width: 100%;
  background: #dc2626;
  color: #ffffff;
}
.qz-btn-danger:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.qz-modal-sheet {
  padding: 20px;
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
  height: 100%;
  overflow-y: auto;
}
.qz-modal-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}
.qz-modal-title {
  margin: 4px 0 0;
  font-size: 18px;
  font-weight: 800;
}
.qz-icon-close {
  background: transparent;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: inherit;
}
.qz-mode-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}
.qz-mode-tab {
  flex: 1;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--qz-color-border, #e6e6e6);
  background: transparent;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}
.qz-mode-tab.is-active {
  background: #6a5ae0;
  color: #ffffff;
  border-color: #6a5ae0;
}
.qz-field-block {
  margin-bottom: 12px;
}
.qz-field-label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 6px;
}
.qz-select {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--qz-color-border, #d8d8e6);
  font-size: 14px;
}
.qz-preview-box {
  padding: 12px;
  border-radius: 10px;
  background: rgba(106, 90, 224, 0.08);
  font-size: 13px;
  margin-bottom: 14px;
}
.qz-err-text {
  color: #dc2626;
}
.qz-confirm-check {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-size: 12px;
  margin-bottom: 14px;
  cursor: pointer;
}
</style>
