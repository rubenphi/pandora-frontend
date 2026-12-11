<template>
  <ion-page class="ion-page qz-panel-page">
    <ion-content class="qz-panel-content">
      <div class="qz-panel-wrapper">
        <!-- CABECERA -->
        <div class="qz-panel-hero">
          <div class="qz-hero-inner">
            <div class="qz-panel-header-titles">
              <button
                type="button"
                class="qz-back-pill"
                @click="handleBack"
                aria-label="Volver"
              >
                <ion-icon :icon="arrowBackOutline"></ion-icon>
                <span>{{
                  step > 1 && !shareMode ? "Paso anterior" : "Volver"
                }}</span>
              </button>
              <span class="qz-panel-tag">ASISTENTE DE SINCRONIZACIÓN</span>
              <h1 class="qz-panel-title">Compartir y Actualizar</h1>
            </div>

            <div class="qz-admin-badge">
              <span>{{ shareMode ? "Modo QR" : `Paso ${step} de 4` }}</span>
            </div>
          </div>
        </div>

        <div class="qz-panel-body">
          <div class="qz-wizard-container">
            <!-- INDICADOR DE PASOS -->
            <div v-if="!shareMode" class="qz-stepper">
              <button
                v-for="n in 4"
                :key="n"
                type="button"
                class="qz-step-dot"
                :class="{ 'is-active': step === n, 'is-done': step > n }"
                :disabled="n > step"
                :aria-label="`Ir al paso ${n}`"
                @click="goToStep(n)"
              >
                <span>{{ n }}</span>
              </button>
            </div>

            <!-- MODO COMPARTIR POR QR (RECEPTOR CERCANO) -->
            <section v-if="shareMode" class="qz-wizard-card">
              <div class="qz-wizard-header">
                <div class="qz-card-icon-squircle qz-icon--cyan">
                  <ion-icon :icon="qrCodeOutline"></ion-icon>
                </div>
                <div>
                  <h2 class="qz-wizard-title">Recibir de otro dispositivo</h2>
                  <p class="qz-wizard-sub">
                    Pídele a tu compañero que elija "Otro dispositivo cercano" y
                    escanee este código QR.
                  </p>
                </div>
              </div>

              <div v-if="qrDataUrl" class="qz-qr-box">
                <img
                  :src="qrDataUrl"
                  alt="Código QR de emparejamiento"
                  class="qz-qr-img"
                />
                <p class="qz-qr-hint">
                  Ambos dispositivos deben estar conectados al mismo Wi-Fi o
                  zona portátil.
                </p>
                <div class="qz-pair-code">
                  Dirección:
                  <strong>{{
                    networkInfo?.primaryUrl || "Detectando..."
                  }}</strong>
                </div>
              </div>

              <button
                type="button"
                class="qz-btn-ghost qz-full-btn"
                @click="stopShareMode"
              >
                Dejar de compartir y volver al asistente
              </button>
            </section>

            <!-- PASO 1: ¿QUÉ QUIERES HACER? -->
            <section v-else-if="step === 1" class="qz-wizard-card">
              <h2 class="qz-wizard-title">¿Qué quieres hacer hoy?</h2>
              <p class="qz-wizard-sub">
                Elige una opción para mantener tus notas y actividades al día.
              </p>

              <div class="qz-choice-list">
                <button
                  type="button"
                  class="qz-choice-card"
                  :class="{ 'is-selected': wizard.direction === 'both' }"
                  @click="pickDirection('both')"
                >
                  <div class="qz-card-icon-squircle qz-icon--purple">
                    <ion-icon :icon="swapVerticalOutline"></ion-icon>
                  </div>
                  <div class="qz-choice-text">
                    <strong>Subir y descargar (Completo)</strong>
                    <span
                      >Envía tu trabajo y recibe las novedades al mismo
                      tiempo.</span
                    >
                  </div>
                </button>

                <button
                  type="button"
                  class="qz-choice-card"
                  :class="{ 'is-selected': wizard.direction === 'upload' }"
                  @click="pickDirection('upload')"
                >
                  <div class="qz-card-icon-squircle qz-icon--cyan">
                    <ion-icon :icon="cloudUploadOutline"></ion-icon>
                  </div>
                  <div class="qz-choice-text">
                    <strong>Solo subir mis datos</strong>
                    <span
                      >Envía las notas, asistencias y actividades que hiciste
                      aquí.</span
                    >
                  </div>
                </button>

                <button
                  type="button"
                  class="qz-choice-card"
                  :class="{ 'is-selected': wizard.direction === 'download' }"
                  @click="pickDirection('download')"
                >
                  <div class="qz-card-icon-squircle qz-icon--amber">
                    <ion-icon :icon="cloudDownloadOutline"></ion-icon>
                  </div>
                  <div class="qz-choice-text">
                    <strong>Solo descargar datos</strong>
                    <span
                      >Recibe los cambios y notas nuevas sin enviar nada desde
                      aquí.</span
                    >
                  </div>
                </button>

                <button
                  type="button"
                  class="qz-choice-card"
                  @click="startShareMode"
                >
                  <div class="qz-card-icon-squircle qz-icon--purple">
                    <ion-icon :icon="qrCodeOutline"></ion-icon>
                  </div>
                  <div class="qz-choice-text">
                    <strong>Mostrar mi QR para recibir de un compañero</strong>
                    <span
                      >Convierte este dispositivo en punto de encuentro
                      cercano.</span
                    >
                  </div>
                </button>
              </div>

              <!-- MANTENIMIENTO DISCRETO -->
              <div class="qz-maintenance-bar">
                <span class="qz-wizard-sub">
                  Última actualización: {{ formattedLastSync }}
                </span>
                <button
                  type="button"
                  class="qz-link-btn"
                  :disabled="isCleaningOrphans"
                  @click="handleCleanupOrphans"
                >
                  {{
                    isCleaningOrphans
                      ? "Limpiando espacio..."
                      : "Liberar espacio de archivos sin uso"
                  }}
                </button>
                <p v-if="orphanReport" class="qz-wizard-sub">
                  {{ orphanReport }}
                </p>
              </div>
            </section>

            <!-- PASO 2: ¿CON DÓNDE TE CONECTAS? -->
            <section v-else-if="step === 2" class="qz-wizard-card">
              <h2 class="qz-wizard-title">¿Con dónde te vas a conectar?</h2>
              <p class="qz-wizard-sub">
                Puedes usar el servidor de tu colegio en internet o emparejarte
                con otro dispositivo cercano.
              </p>

              <div class="qz-two-cols">
                <button
                  type="button"
                  class="qz-target-pill"
                  :class="{ 'is-active': wizard.targetType === 'cloud' }"
                  @click="pickTargetType('cloud')"
                >
                  <ion-icon :icon="cloudOutline"></ion-icon>
                  <span>Servidor en la nube</span>
                </button>
                <button
                  type="button"
                  class="qz-target-pill"
                  :class="{ 'is-active': wizard.targetType === 'lan' }"
                  @click="pickTargetType('lan')"
                >
                  <ion-icon :icon="wifiOutline"></ion-icon>
                  <span>Otro dispositivo cercano</span>
                </button>
              </div>

              <!-- NUBE -->
              <div v-if="wizard.targetType === 'cloud'" class="qz-target-panel">
                <div class="qz-cloud-ready-box">
                  <div class="qz-cloud-ready-text">
                    <strong>Servidor oficial en la nube listo</strong>
                    <span
                      >Tu equipo se conectará automáticamente con el servidor
                      principal.</span
                    >
                  </div>
                  <button
                    type="button"
                    class="qz-btn-ghost"
                    @click="testConnection(wizard.cloudUrl)"
                  >
                    Probar
                  </button>
                </div>
                <button
                  type="button"
                  class="qz-link-btn"
                  @click="showCustomCloudInput = !showCustomCloudInput"
                >
                  {{
                    showCustomCloudInput
                      ? "Ocultar dirección"
                      : "Usar otra dirección de servidor"
                  }}
                </button>
                <div v-if="showCustomCloudInput" class="qz-input-row">
                  <input
                    id="cloudAddr"
                    v-model="wizard.cloudUrl"
                    type="url"
                    class="qz-input"
                    placeholder="https://..."
                    @change="persistUrls"
                  />
                </div>
              </div>

              <!-- DISPOSITIVO CERCANO (QR + DIRECCIÓN MANUAL) -->
              <div v-else class="qz-target-panel">
                <div class="qz-qr-actions">
                  <button
                    type="button"
                    class="qz-btn-primary"
                    @click="handleScanQr"
                  >
                    <ion-icon :icon="qrCodeOutline"></ion-icon>
                    <span>Escanear código QR del otro dispositivo</span>
                  </button>
                </div>

                <div class="qz-manual-box">
                  <label class="qz-field-label" for="lanAddr"
                    >O escribe la dirección manualmente</label
                  >
                  <div class="qz-input-row">
                    <input
                      id="lanAddr"
                      v-model="wizard.lanUrl"
                      type="url"
                      class="qz-input"
                      placeholder="http://192.168.1.10:3000"
                      @change="persistUrls"
                    />
                    <button
                      type="button"
                      class="qz-btn-ghost"
                      @click="testConnection(wizard.lanUrl)"
                    >
                      Probar
                    </button>
                  </div>
                </div>
              </div>

              <div class="qz-wizard-footer">
                <button
                  type="button"
                  class="qz-btn-primary"
                  :disabled="!activeUrl"
                  @click="step = 3"
                >
                  <span>Continuar</span>
                  <ion-icon :icon="arrowForwardOutline"></ion-icon>
                </button>
              </div>
            </section>

            <!-- PASO 3: ¿QUÉ DESEAS INCLUIR? -->
            <section v-else-if="step === 3" class="qz-wizard-card">
              <h2 class="qz-wizard-title">¿Qué deseas incluir?</h2>
              <p class="qz-wizard-sub">
                Si tienes internet lento, puedes sincronizar primero solo las
                notas y dejar las fotos para después.
              </p>

              <div class="qz-choice-list">
                <button
                  type="button"
                  class="qz-choice-card"
                  :class="{
                    'is-selected':
                      wizard.includeFiles === true &&
                      wizard.includeDatabase === true,
                  }"
                  @click="pickContent(true, true)"
                >
                  <div class="qz-card-icon-squircle qz-icon--purple">
                    <ion-icon :icon="documentsOutline"></ion-icon>
                  </div>
                  <div class="qz-choice-text">
                    <strong>Todo (notas, registros, fotos y documentos)</strong>
                    <span
                      >Copia completa incluyendo evidencias y material de
                      apoyo.</span
                    >
                  </div>
                </button>

                <button
                  type="button"
                  class="qz-choice-card"
                  :class="{
                    'is-selected':
                      wizard.includeFiles === false &&
                      wizard.includeDatabase === true,
                  }"
                  @click="pickContent(false, true)"
                >
                  <div class="qz-card-icon-squircle qz-icon--cyan">
                    <ion-icon :icon="listOutline"></ion-icon>
                  </div>
                  <div class="qz-choice-text">
                    <strong>Solo notas y registros</strong>
                    <span
                      >Muy rápido y liviano. No transfiere fotos ni archivos
                      PDF.</span
                    >
                  </div>
                </button>

                <button
                  type="button"
                  class="qz-choice-card"
                  :class="{
                    'is-selected':
                      wizard.includeFiles === true &&
                      wizard.includeDatabase === false,
                  }"
                  @click="pickContent(true, false)"
                >
                  <div class="qz-card-icon-squircle qz-icon--emerald">
                    <ion-icon :icon="cloudDownloadOutline"></ion-icon>
                  </div>
                  <div class="qz-choice-text">
                    <strong>Solo fotos, videos y documentos</strong>
                    <span
                      >Ideal para transferir multimedia en red local sin volver
                      a revisar la base de datos.</span
                    >
                  </div>
                </button>
              </div>

              <div v-if="wizard.includeFiles" class="qz-manual-box">
                <label class="qz-field-label" for="mediaScopeSelect"
                  >Alcance de multimedia</label
                >
                <select
                  id="mediaScopeSelect"
                  v-model="wizard.mediaScope"
                  class="qz-input"
                  @change="persistUrls"
                >
                  <option value="my_load">
                    Solo mi carga académica y logos (Recomendado)
                  </option>
                  <option value="all">
                    Toda la institución (Modo servidor / respaldo)
                  </option>
                </select>
              </div>
            </section>

            <!-- PASO 4: RESUMEN Y EJECUCIÓN -->
            <section v-else-if="step === 4" class="qz-wizard-card">
              <h2 class="qz-wizard-title">Todo listo para comenzar</h2>
              <p class="qz-wizard-sub">Revisa tu selección antes de iniciar:</p>

              <div class="qz-summary-box">
                <div class="qz-summary-row">
                  <span>Acción:</span>
                  <strong>{{ directionLabel }}</strong>
                </div>
                <div class="qz-summary-row">
                  <span>Conexión:</span>
                  <strong>{{
                    wizard.targetType === "cloud"
                      ? "Servidor en la nube"
                      : "Dispositivo cercano"
                  }}</strong>
                </div>
                <div class="qz-summary-row">
                  <span>Contenido:</span>
                  <strong>{{
                    !wizard.includeDatabase
                      ? "Solo fotos, videos y documentos"
                      : wizard.includeFiles
                      ? "Todo (datos y archivos)"
                      : "Solo notas y registros"
                  }}</strong>
                </div>
              </div>

              <div
                v-if="syncState.isSyncing || syncState.progress > 0"
                class="qz-progress-wrap"
              >
                <div class="qz-progress-header">
                  <span>{{ syncState.stepMessage }}</span>
                  <span>{{ syncState.progress }}%</span>
                </div>
                <div class="qz-progress-track">
                  <div
                    class="qz-progress-bar"
                    :style="{ width: syncState.progress + '%' }"
                  ></div>
                </div>
              </div>

              <p v-if="syncState.errorMessage" class="qz-error-text">
                {{ syncState.errorMessage }}
              </p>

              <button
                type="button"
                class="qz-btn-primary"
                :disabled="syncState.isSyncing"
                @click="handleRunWizard"
              >
                <ion-icon :icon="syncOutline"></ion-icon>
                <span>{{
                  syncState.isSyncing ? "Sincronizando..." : "Comenzar ahora"
                }}</span>
              </button>
            </section>

            <!-- DESCARGA PUNTUAL DE AÑOS ANTERIORES -->
            <section v-if="!shareMode" class="qz-wizard-card qz-history-card">
              <h2 class="qz-wizard-title">Historial de años anteriores</h2>
              <p class="qz-wizard-sub">
                Por defecto se sincronizan los datos base y el año en curso. Si
                necesitas consultar notas o registros de un año pasado,
                descárgalo aquí.
              </p>

              <div class="qz-input-row">
                <select
                  v-model="selectedHistoryYear"
                  class="qz-input"
                  aria-label="Seleccionar año histórico"
                >
                  <option v-for="yr in availableYears" :key="yr" :value="yr">
                    Año {{ yr }}
                  </option>
                </select>
                <button
                  type="button"
                  class="qz-btn-ghost"
                  :disabled="syncState.isSyncing || !activeUrl"
                  @click="handleDownloadYear"
                >
                  Descargar año
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>

      <ion-toast
        :is-open="toast.open"
        :message="toast.message"
        :color="toast.color"
        :duration="3200"
        position="top"
        @did-dismiss="toast.open = false"
      ></ion-toast>
    </ion-content>
  </ion-page>
</template>

<script>
import { reactive, ref, computed } from "vue";
import { useRouter } from "vue-router";
import {
  IonPage,
  IonContent,
  IonIcon,
  IonToast,
  onIonViewWillEnter,
} from "@ionic/vue";
import {
  CapacitorBarcodeScanner,
  CapacitorBarcodeScannerTypeHint,
} from "@capacitor/barcode-scanner";
import QRCode from "qrcode";
import {
  arrowBackOutline,
  arrowForwardOutline,
  cloudDownloadOutline,
  cloudOutline,
  cloudUploadOutline,
  documentsOutline,
  listOutline,
  qrCodeOutline,
  swapVerticalOutline,
  syncOutline,
  wifiOutline,
} from "ionicons/icons";
import {
  syncState,
  saveSyncConfig,
  refreshSyncStatus,
  fetchNetworkInfo,
  setBackendNodeMode,
  testRemoteSyncServer,
  runFullSync,
  cleanupOrphanFiles,
  fetchAvailableSyncYears,
  syncHistoricalYear,
} from "../services/syncService";

export default {
  name: "SyncSettingsPage",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonToast,
  },
  setup() {
    const router = useRouter();
    const step = ref(1);
    const shareMode = ref(false);
    const qrDataUrl = ref("");
    const isCleaningOrphans = ref(false);
    const showCustomCloudInput = ref(false);
    const orphanReport = ref("");
    const currentYear = new Date().getFullYear();
    const availableYears = ref([currentYear, currentYear - 1, currentYear - 2]);
    const selectedHistoryYear = ref(currentYear - 1);
    const toast = reactive({ open: false, message: "", color: "primary" });

    const wizard = reactive({
      direction: "both", // 'both' | 'upload' | 'download'
      targetType: syncState.mode === "lan" ? "lan" : "cloud", // 'cloud' | 'lan'
      cloudUrl: syncState.cloudServerUrl || "",
      lanUrl: syncState.lanServerUrl || "",
      includeFiles: true,
      includeDatabase: true,
      mediaScope: syncState.mediaScope || "my_load",
    });

    const networkInfo = computed(() => syncState.networkInfo);

    const activeUrl = computed(() =>
      wizard.targetType === "cloud"
        ? (wizard.cloudUrl || "").trim()
        : (wizard.lanUrl || "").trim(),
    );

    const directionLabel = computed(() => {
      if (wizard.direction === "upload") return "Solo subir mis datos";
      if (wizard.direction === "download") return "Solo descargar datos";
      return "Subir y descargar (Completo)";
    });

    const formattedLastSync = computed(() => {
      if (!syncState.lastSyncAt) return "Nunca";
      try {
        return new Date(syncState.lastSyncAt).toLocaleString();
      } catch (_) {
        return syncState.lastSyncAt;
      }
    });

    function showToast(message, color = "primary") {
      toast.message = message;
      toast.color = color;
      toast.open = true;
    }

    function handleBack() {
      if (shareMode.value) {
        stopShareMode();
        return;
      }
      if (step.value > 1) {
        step.value -= 1;
        return;
      }
      router.back();
    }

    function goToStep(targetStep) {
      if (targetStep <= step.value && targetStep >= 1) {
        step.value = targetStep;
      }
    }

    function persistUrls() {
      saveSyncConfig({
        mode: wizard.targetType,
        lanRole: "client",
        lanServerUrl: wizard.lanUrl,
        cloudServerUrl: wizard.cloudUrl,
      });
    }

    function pickDirection(dir) {
      wizard.direction = dir;
      step.value = 2;
    }

    function pickTargetType(type) {
      wizard.targetType = type;
      persistUrls();
    }

    function pickContent(includeFiles, includeDatabase = true) {
      wizard.includeFiles = includeFiles;
      wizard.includeDatabase = includeDatabase;
      step.value = 4;
    }

    async function startShareMode() {
      shareMode.value = true;
      await setBackendNodeMode("lan_server").catch(() => null);
      const info = await fetchNetworkInfo();
      const url = info?.primaryUrl;
      if (url) {
        qrDataUrl.value = await QRCode.toDataURL(url, {
          width: 220,
          margin: 1,
        }).catch(() => "");
      }
    }

    async function stopShareMode() {
      shareMode.value = false;
      await setBackendNodeMode("standalone").catch(() => null);
    }

    function selectLanDevice(url) {
      wizard.lanUrl = url;
      persistUrls();
      showToast("Dispositivo emparejado correctamente", "success");
    }

    async function handleScanQr() {
      try {
        const result = await CapacitorBarcodeScanner.scanBarcode({
          hint: CapacitorBarcodeScannerTypeHint.QR_CODE,
          scanInstructions:
            "Apunta la cámara al código QR del otro dispositivo",
          scanButton: false,
        });
        const val = String(result?.ScanResult || "").trim();
        if (!val) {
          return;
        }
        if (val.startsWith("http://") || val.startsWith("https://")) {
          selectLanDevice(val);
        } else {
          showToast(
            "El código QR escaneado no corresponde a un dispositivo válido",
            "warning",
          );
        }
      } catch (err) {
        const msg =
          err instanceof Error && err.message
            ? err.message
            : "No se pudo abrir la cámara. Escribe la dirección manualmente.";
        showToast(msg, "warning");
      }
    }

    async function testConnection(url) {
      try {
        persistUrls();
        await testRemoteSyncServer(url);
        showToast("Conexión exitosa con el destino", "success");
      } catch (_) {
        showToast(
          "No se pudo conectar. Verifica la dirección o la red.",
          "danger",
        );
      }
    }

    async function handleRunWizard() {
      try {
        persistUrls();
        await runFullSync({
          direction: wizard.direction,
          includeFiles: wizard.includeFiles,
          includeDatabase: wizard.includeDatabase,
          mediaScope: wizard.mediaScope,
        });
        showToast(
          syncState.stepMessage || "¡Sincronización completada con éxito!",
          "success",
        );
      } catch (err) {
        showToast(
          err?.message || "No se pudo completar la sincronización",
          "danger",
        );
      }
    }

    async function handleDownloadYear() {
      try {
        persistUrls();
        step.value = 4;
        await syncHistoricalYear(selectedHistoryYear.value, false);
        showToast(
          syncState.stepMessage ||
            `¡Datos del año ${selectedHistoryYear.value} descargados!`,
          "success",
        );
      } catch (err) {
        showToast(
          err?.message || "No se pudo descargar el año seleccionado",
          "danger",
        );
      }
    }

    async function handleCleanupOrphans() {
      isCleaningOrphans.value = true;
      try {
        const res = await cleanupOrphanFiles(false);
        orphanReport.value = `Listo: se liberaron ${res.freedMB} MB de archivos sin uso.`;
        showToast(orphanReport.value, "success");
      } catch (_) {
        showToast("No se pudo liberar espacio en este momento", "danger");
      } finally {
        isCleaningOrphans.value = false;
      }
    }

    onIonViewWillEnter(async () => {
      syncState.progress = 0;
      syncState.errorMessage = "";
      const [, , years] = await Promise.all([
        refreshSyncStatus(),
        fetchNetworkInfo(),
        fetchAvailableSyncYears(),
      ]);
      if (Array.isArray(years) && years.length > 0) {
        availableYears.value = years;
        const previous = years.find((y) => y < currentYear);
        selectedHistoryYear.value = previous || years[0];
      }
    });

    return {
      step,
      shareMode,
      wizard,
      syncState,
      networkInfo,
      qrDataUrl,
      availableYears,
      selectedHistoryYear,
      handleDownloadYear,
      activeUrl,
      directionLabel,
      formattedLastSync,
      isCleaningOrphans,
      showCustomCloudInput,
      orphanReport,
      toast,
      handleBack,
      goToStep,
      persistUrls,
      pickDirection,
      pickTargetType,
      pickContent,
      startShareMode,
      stopShareMode,
      selectLanDevice,
      handleScanQr,
      testConnection,
      handleRunWizard,
      handleCleanupOrphans,
      arrowBackOutline,
      arrowForwardOutline,
      cloudDownloadOutline,
      cloudOutline,
      cloudUploadOutline,
      documentsOutline,
      listOutline,
      qrCodeOutline,
      swapVerticalOutline,
      syncOutline,
      wifiOutline,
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
  box-sizing: border-box;
  padding-bottom: 70px;
}

/* CABECERA HERO PÚRPURA QUEEZY */
.qz-panel-hero {
  background: linear-gradient(180deg, #6a5ae0 0%, #7668e3 85%, #efeefc 100%);
  padding-top: max(16px, env(safe-area-inset-top));
  padding-bottom: 18px;
  flex-shrink: 0;
}

.qz-hero-inner {
  max-width: 560px;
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
  align-items: flex-start;
}

.qz-panel-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: rgba(255, 255, 255, 0.85);
  text-transform: uppercase;
}

.qz-panel-title {
  margin: 2px 0 0 0;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 22px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: -0.3px;
}

.qz-admin-badge {
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 9999px;
  padding: 5px 12px;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  white-space: nowrap;
}

.qz-panel-body {
  padding: 6px 16px 24px 16px;
  max-width: 560px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.qz-back-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.32);
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 10px;
  cursor: pointer;
}

.qz-wizard-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-stepper {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 2px;
}

.qz-step-dot {
  width: 32px;
  height: 32px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  border: 1.5px solid rgba(106, 90, 224, 0.22);
  color: var(--qz-color-text-muted, #858494);
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(106, 90, 224, 0.06);
  cursor: pointer;
  padding: 0;
}

.qz-step-dot:disabled {
  cursor: default;
  opacity: 0.65;
}

.qz-step-dot.is-active {
  border-color: #6a5ae0;
  background: #6a5ae0;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.3);
}

.qz-step-dot.is-done {
  border-color: #53df83;
  background: #eafbf1;
  color: #15803d;
}

.qz-wizard-card {
  background: #ffffff;
  border: 1px solid rgba(230, 230, 230, 0.7);
  border-radius: 24px;
  padding: 20px 18px;
  box-shadow: 0 6px 20px rgba(12, 9, 42, 0.05);
}

.qz-wizard-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}

.qz-wizard-title {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-wizard-sub {
  margin: 4px 0 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--qz-color-text-muted, #858494);
  line-height: 1.35;
}

/* SQUIRCLES QUEEZY */
.qz-card-icon-squircle {
  width: 46px;
  height: 46px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}

.qz-icon--purple {
  background-color: #efeefc;
  color: #6a5ae0;
}

.qz-icon--cyan {
  background-color: #e8f9fe;
  color: #0284c7;
}

.qz-icon--amber {
  background-color: #fff6e7;
  color: #d97706;
}

.qz-choice-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
}

.qz-choice-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border-radius: 18px;
  border: 1.5px solid rgba(106, 90, 224, 0.14);
  background: #faf9ff;
  text-align: left;
  cursor: pointer;
  color: var(--qz-color-text-main, #0c092a);
  transition: all 0.18s ease;
}

.qz-choice-card:hover {
  border-color: rgba(106, 90, 224, 0.4);
  transform: translateY(-1px);
}

.qz-choice-card.is-selected {
  border-color: #6a5ae0;
  background: #efeefc;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.12);
}

.qz-choice-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.qz-choice-text strong {
  font-size: 14px;
  font-weight: 700;
}

.qz-choice-text span {
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
  line-height: 1.3;
}

.qz-two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 14px 0;
}

@media (max-width: 480px) {
  .qz-two-cols {
    grid-template-columns: 1fr;
  }
}

.qz-target-pill {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: 14px;
  border: 1.5px solid rgba(106, 90, 224, 0.2);
  background: #faf9ff;
  color: var(--qz-color-text-main, #0c092a);
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}

.qz-target-pill.is-active {
  border-color: #6a5ae0;
  background: #6a5ae0;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.25);
}

.qz-target-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.qz-cloud-ready-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  border-radius: 16px;
  background: #faf9ff;
  border: 1.5px solid rgba(106, 90, 224, 0.2);
}

.qz-cloud-ready-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.qz-cloud-ready-text strong {
  font-size: 14px;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-cloud-ready-text span {
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-qr-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-qr-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 16px;
  border-radius: 18px;
  background: #faf9ff;
  border: 1px solid rgba(106, 90, 224, 0.14);
  margin-bottom: 14px;
}

.qz-qr-img {
  width: 200px;
  height: 200px;
  border-radius: 14px;
  background: #ffffff;
  padding: 8px;
  box-shadow: 0 4px 14px rgba(12, 9, 42, 0.08);
}

.qz-qr-hint {
  margin: 10px 0 6px;
  font-size: 12.5px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-pair-code {
  font-size: 12.5px;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-discovered-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-discovered-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1.5px solid rgba(106, 90, 224, 0.16);
  background: #faf9ff;
  cursor: pointer;
}

.qz-discovered-item.is-selected {
  border-color: #6a5ae0;
  background: #efeefc;
}

.qz-discovered-url {
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-chip-ok {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  background: #eafbf1;
  color: #15803d;
}

.qz-manual-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-field-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--qz-color-text-muted, #858494);
}

.qz-input-row {
  display: flex;
  gap: 8px;
}

.qz-input {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1.5px solid rgba(106, 90, 224, 0.22);
  background: #faf9ff;
  color: var(--qz-color-text-main, #0c092a);
  font-size: 13.5px;
  font-weight: 600;
}

.qz-wizard-footer {
  margin-top: 16px;
}

.qz-summary-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
  border-radius: 16px;
  background: #faf9ff;
  border: 1px solid rgba(106, 90, 224, 0.14);
  margin: 12px 0 16px;
}

.qz-summary-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 13.5px;
}

.qz-progress-wrap {
  margin-bottom: 14px;
}

.qz-progress-header {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 700;
  margin-bottom: 6px;
  color: #6a5ae0;
}

.qz-progress-track {
  height: 10px;
  border-radius: 999px;
  background: #efeefc;
  overflow: hidden;
}

.qz-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #6a5ae0, #9087e5);
  transition: width 0.25s ease;
}

.qz-error-text {
  color: #dc2626;
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 10px;
}

.qz-maintenance-bar {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px dashed rgba(106, 90, 224, 0.22);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.qz-link-btn {
  background: transparent;
  border: none;
  padding: 0;
  color: #6a5ae0;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.qz-btn-primary,
.qz-btn-secondary,
.qz-btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 16px;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-btn-primary {
  width: 100%;
  border: none;
  background: linear-gradient(135deg, #6a5ae0 0%, #8375f2 100%);
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(106, 90, 224, 0.28);
}

.qz-btn-primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.qz-btn-secondary {
  border: 1.5px solid rgba(106, 90, 224, 0.35);
  background: #efeefc;
  color: #6a5ae0;
}

.qz-btn-ghost {
  border: 1.5px solid rgba(106, 90, 224, 0.2);
  background: #ffffff;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-full-btn {
  width: 100%;
}

/* MODO OSCURO */
:global(:root[data-theme="dark"]) .qz-panel-page,
:global(body.dark) .qz-panel-page,
:global(html.dark) .qz-panel-page,
:global(.dark) .qz-panel-page,
:global(:root[data-theme="dark"]) .qz-panel-content,
:global(body.dark) .qz-panel-content,
:global(html.dark) .qz-panel-content,
:global(.dark) .qz-panel-content {
  background-color: #17132c;
  --background: #17132c;
  color: #f7f7fd;
}

:global(:root[data-theme="dark"]) .qz-panel-hero,
:global(body.dark) .qz-panel-hero,
:global(html.dark) .qz-panel-hero,
:global(.dark) .qz-panel-hero {
  background: linear-gradient(180deg, #3c328a 0%, #241d42 85%, #17132c 100%);
}

:global(:root[data-theme="dark"]) .qz-wizard-card,
:global(body.dark) .qz-wizard-card,
:global(html.dark) .qz-wizard-card,
:global(.dark) .qz-wizard-card,
:global(:root[data-theme="dark"]) .qz-step-dot,
:global(body.dark) .qz-step-dot,
:global(html.dark) .qz-step-dot,
:global(.dark) .qz-step-dot,
:global(:root[data-theme="dark"]) .qz-btn-ghost,
:global(body.dark) .qz-btn-ghost,
:global(html.dark) .qz-btn-ghost,
:global(.dark) .qz-btn-ghost {
  background: #241d42;
  border-color: rgba(255, 255, 255, 0.16);
  color: #f7f7fd;
}

:global(:root[data-theme="dark"]) .qz-step-dot.is-active,
:global(body.dark) .qz-step-dot.is-active,
:global(html.dark) .qz-step-dot.is-active,
:global(.dark) .qz-step-dot.is-active {
  background: #6a5ae0;
  border-color: #8c7ef8;
  color: #ffffff;
}

:global(:root[data-theme="dark"]) .qz-step-dot.is-done,
:global(body.dark) .qz-step-dot.is-done,
:global(html.dark) .qz-step-dot.is-done,
:global(.dark) .qz-step-dot.is-done {
  background: rgba(22, 163, 74, 0.22);
  border-color: #22c55e;
  color: #86efac;
}

:global(:root[data-theme="dark"]) .qz-btn-secondary,
:global(body.dark) .qz-btn-secondary,
:global(html.dark) .qz-btn-secondary,
:global(.dark) .qz-btn-secondary {
  background: #2b2350;
  border-color: rgba(140, 126, 248, 0.45);
  color: #e4e0ff;
}

:global(:root[data-theme="dark"]) .qz-choice-card,
:global(body.dark) .qz-choice-card,
:global(html.dark) .qz-choice-card,
:global(.dark) .qz-choice-card,
:global(:root[data-theme="dark"]) .qz-target-pill,
:global(body.dark) .qz-target-pill,
:global(html.dark) .qz-target-pill,
:global(.dark) .qz-target-pill,
:global(:root[data-theme="dark"]) .qz-input,
:global(body.dark) .qz-input,
:global(html.dark) .qz-input,
:global(.dark) .qz-input,
:global(:root[data-theme="dark"]) .qz-summary-box,
:global(body.dark) .qz-summary-box,
:global(html.dark) .qz-summary-box,
:global(.dark) .qz-summary-box,
:global(:root[data-theme="dark"]) .qz-qr-box,
:global(body.dark) .qz-qr-box,
:global(html.dark) .qz-qr-box,
:global(.dark) .qz-qr-box,
:global(:root[data-theme="dark"]) .qz-manual-box,
:global(body.dark) .qz-manual-box,
:global(html.dark) .qz-manual-box,
:global(.dark) .qz-manual-box,
:global(:root[data-theme="dark"]) .qz-cloud-ready-box,
:global(body.dark) .qz-cloud-ready-box,
:global(html.dark) .qz-cloud-ready-box,
:global(.dark) .qz-cloud-ready-box {
  background: #1d1738;
  border-color: rgba(255, 255, 255, 0.14);
  color: #f7f7fd;
  color-scheme: dark;
}

:global(:root[data-theme="dark"]) .qz-target-pill.is-active,
:global(body.dark) .qz-target-pill.is-active,
:global(html.dark) .qz-target-pill.is-active,
:global(.dark) .qz-target-pill.is-active {
  background: #6a5ae0;
  border-color: #8c7ef8;
  color: #ffffff;
}

:global(:root[data-theme="dark"]) .qz-choice-card.is-selected,
:global(body.dark) .qz-choice-card.is-selected,
:global(html.dark) .qz-choice-card.is-selected,
:global(.dark) .qz-choice-card.is-selected {
  background: rgba(106, 90, 224, 0.28);
  border-color: #8c7ef8;
  color: #ffffff;
}

:global(:root[data-theme="dark"]) .qz-link-btn,
:global(body.dark) .qz-link-btn,
:global(html.dark) .qz-link-btn,
:global(.dark) .qz-link-btn {
  color: #b8aeff;
}

:global(:root[data-theme="dark"]) .qz-progress-track,
:global(body.dark) .qz-progress-track,
:global(html.dark) .qz-progress-track,
:global(.dark) .qz-progress-track {
  background: rgba(140, 126, 248, 0.22);
}

:global(:root[data-theme="dark"]) .qz-wizard-title,
:global(body.dark) .qz-wizard-title,
:global(html.dark) .qz-wizard-title,
:global(.dark) .qz-wizard-title,
:global(:root[data-theme="dark"]) .qz-pair-code,
:global(body.dark) .qz-pair-code,
:global(html.dark) .qz-pair-code,
:global(.dark) .qz-pair-code,
:global(:root[data-theme="dark"]) .qz-choice-text strong,
:global(body.dark) .qz-choice-text strong,
:global(html.dark) .qz-choice-text strong,
:global(.dark) .qz-choice-text strong,
:global(:root[data-theme="dark"]) .qz-cloud-ready-text strong,
:global(body.dark) .qz-cloud-ready-text strong,
:global(html.dark) .qz-cloud-ready-text strong,
:global(.dark) .qz-cloud-ready-text strong,
:global(:root[data-theme="dark"]) .qz-summary-row,
:global(body.dark) .qz-summary-row,
:global(html.dark) .qz-summary-row,
:global(.dark) .qz-summary-row,
:global(:root[data-theme="dark"]) .qz-progress-header,
:global(body.dark) .qz-progress-header,
:global(html.dark) .qz-progress-header,
:global(.dark) .qz-progress-header {
  color: #ffffff;
}

:global(:root[data-theme="dark"]) .qz-wizard-sub,
:global(body.dark) .qz-wizard-sub,
:global(html.dark) .qz-wizard-sub,
:global(.dark) .qz-wizard-sub,
:global(:root[data-theme="dark"]) .qz-choice-text span,
:global(body.dark) .qz-choice-text span,
:global(html.dark) .qz-choice-text span,
:global(.dark) .qz-choice-text span,
:global(:root[data-theme="dark"]) .qz-cloud-ready-text span,
:global(body.dark) .qz-cloud-ready-text span,
:global(html.dark) .qz-cloud-ready-text span,
:global(.dark) .qz-cloud-ready-text span,
:global(:root[data-theme="dark"]) .qz-qr-hint,
:global(body.dark) .qz-qr-hint,
:global(html.dark) .qz-qr-hint,
:global(.dark) .qz-qr-hint,
:global(:root[data-theme="dark"]) .qz-field-label,
:global(body.dark) .qz-field-label,
:global(html.dark) .qz-field-label,
:global(.dark) .qz-field-label {
  color: #b2b0c7;
}

@media (prefers-color-scheme: dark) {
  :global(body:not(.light)) .qz-panel-page,
  :global(body:not(.light)) .qz-panel-content {
    background-color: #17132c;
    --background: #17132c;
    color: #f7f7fd;
  }
  :global(body:not(.light)) .qz-panel-hero {
    background: linear-gradient(180deg, #3c328a 0%, #241d42 85%, #17132c 100%);
  }
  :global(body:not(.light)) .qz-wizard-card,
  :global(body:not(.light)) .qz-step-dot,
  :global(body:not(.light)) .qz-btn-ghost {
    background: #241d42;
    border-color: rgba(255, 255, 255, 0.16);
    color: #f7f7fd;
  }
  :global(body:not(.light)) .qz-btn-secondary {
    background: #2b2350;
    border-color: rgba(140, 126, 248, 0.45);
    color: #e4e0ff;
  }
  :global(body:not(.light)) .qz-choice-card,
  :global(body:not(.light)) .qz-target-pill,
  :global(body:not(.light)) .qz-input,
  :global(body:not(.light)) .qz-summary-box,
  :global(body:not(.light)) .qz-qr-box,
  :global(body:not(.light)) .qz-manual-box,
  :global(body:not(.light)) .qz-cloud-ready-box {
    background: #1d1738;
    border-color: rgba(255, 255, 255, 0.14);
    color: #f7f7fd;
    color-scheme: dark;
  }
  :global(body:not(.light)) .qz-target-pill.is-active {
    background: #6a5ae0;
    border-color: #8c7ef8;
    color: #ffffff;
  }
  :global(body:not(.light)) .qz-choice-card.is-selected {
    background: rgba(106, 90, 224, 0.28);
    border-color: #8c7ef8;
    color: #ffffff;
  }
  :global(body:not(.light)) .qz-step-dot.is-done {
    background: rgba(22, 163, 74, 0.22);
    border-color: #22c55e;
    color: #86efac;
  }
  :global(body:not(.light)) .qz-wizard-title,
  :global(body:not(.light)) .qz-choice-text strong,
  :global(body:not(.light)) .qz-cloud-ready-text strong,
  :global(body:not(.light)) .qz-summary-row,
  :global(body:not(.light)) .qz-progress-header {
    color: #ffffff;
  }
  :global(body:not(.light)) .qz-wizard-sub,
  :global(body:not(.light)) .qz-choice-text span,
  :global(body:not(.light)) .qz-cloud-ready-text span,
  :global(body:not(.light)) .qz-qr-hint,
  :global(body:not(.light)) .qz-field-label {
    color: #b2b0c7;
  }
}
</style>
