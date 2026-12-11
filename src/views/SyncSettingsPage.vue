<template>
  <ion-page class="ion-page qz-panel-page qz-sync-page">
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
                class="qz-btn qz-btn--ghost qz-btn--md qz-btn--block qz-btn--pill"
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
                      >Recibe datos y archivos del año en curso o de años
                      anteriores.</span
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

              <div
                class="qz-two-cols"
                role="radiogroup"
                aria-label="Tipo de conexión"
              >
                <button
                  type="button"
                  role="radio"
                  :aria-checked="wizard.targetType === 'cloud'"
                  :disabled="!isCheckingCloud && !cloudReachable"
                  class="qz-target-option"
                  :class="{
                    'is-active': wizard.targetType === 'cloud',
                    'is-disabled': !isCheckingCloud && !cloudReachable,
                  }"
                  @click="pickTargetType('cloud')"
                >
                  <span class="qz-target-option-main">
                    <ion-icon :icon="cloudOutline"></ion-icon>
                    <span class="qz-target-option-text">
                      <span>Servidor en la nube</span>
                      <small v-if="isCheckingCloud" class="qz-target-status"
                        >Verificando conexión...</small
                      >
                      <small
                        v-else-if="!cloudReachable"
                        class="qz-target-status"
                        >Sin conexión</small
                      >
                    </span>
                  </span>
                  <span class="qz-radio-dot" aria-hidden="true"></span>
                </button>
                <button
                  type="button"
                  role="radio"
                  :aria-checked="wizard.targetType === 'lan'"
                  class="qz-target-option"
                  :class="{ 'is-active': wizard.targetType === 'lan' }"
                  @click="pickTargetType('lan')"
                >
                  <span class="qz-target-option-main">
                    <ion-icon :icon="wifiOutline"></ion-icon>
                    <span>Otro dispositivo cercano</span>
                  </span>
                  <span class="qz-radio-dot" aria-hidden="true"></span>
                </button>
              </div>

              <!-- DISPOSITIVO CERCANO (QR + DIRECCIÓN MANUAL) -->
              <div v-if="wizard.targetType === 'lan'" class="qz-target-panel">
                <div class="qz-qr-actions">
                  <button
                    type="button"
                    class="qz-btn qz-btn--primary qz-btn--md qz-btn--block qz-btn--pill"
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
                      class="qz-btn qz-btn--ghost qz-btn--sm qz-btn--pill"
                      @click="testConnection(wizard.lanUrl)"
                    >
                      Probar
                    </button>
                  </div>
                </div>
              </div>

              <div
                v-if="wizard.direction === 'download'"
                class="qz-history-select-box"
              >
                <ion-select
                  id="downloadYearSelect"
                  v-model="wizard.downloadYear"
                  interface="popover"
                  :interface-options="{ cssClass: 'qz-popover-filter' }"
                  placeholder="Año a descargar"
                  class="qz-select-simple"
                  aria-label="Año a descargar"
                >
                  <ion-select-option value="current">
                    Año a descargar: En curso
                  </ion-select-option>
                  <ion-select-option
                    v-for="yr in availableYears"
                    :key="yr"
                    :value="yr"
                  >
                    Año a descargar: {{ yr }}
                  </ion-select-option>
                </ion-select>
              </div>

              <div class="qz-wizard-footer">
                <button
                  type="button"
                  class="qz-btn qz-btn--primary qz-btn--md qz-btn--block qz-btn--pill"
                  :disabled="
                    !activeUrl ||
                    (wizard.targetType === 'cloud' && !cloudReachable)
                  "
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

              <div
                v-if="wizard.includeFiles"
                class="qz-manual-box qz-history-select-box"
              >
                <label class="qz-field-label" for="mediaScopeSelect"
                  >Alcance de multimedia</label
                >
                <ion-select
                  id="mediaScopeSelect"
                  v-model="wizard.mediaScope"
                  interface="popover"
                  :interface-options="{ cssClass: 'qz-popover-filter' }"
                  class="qz-select-simple"
                  aria-label="Alcance de multimedia"
                  @ionChange="persistUrls"
                >
                  <ion-select-option value="my_load">
                    Solo mi carga académica y logos (Recomendado)
                  </ion-select-option>
                  <ion-select-option value="all">
                    Toda la institución (Modo servidor / respaldo)
                  </ion-select-option>
                </ion-select>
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
                <div
                  v-if="wizard.direction === 'download'"
                  class="qz-summary-row"
                >
                  <span>Año:</span>
                  <strong>{{
                    wizard.downloadYear === "current"
                      ? "Año en curso y datos base"
                      : `Solo año ${wizard.downloadYear}`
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

              <div
                v-if="
                  !syncState.isSyncing &&
                  syncState.currentStep === 'done' &&
                  syncState.lastSummary &&
                  resultMetrics.length > 0
                "
                class="qz-result-box"
              >
                <div class="qz-result-header">
                  <div class="qz-result-heading">
                    <div class="qz-result-title">
                      Resultado de la sincronización
                    </div>
                  </div>
                  <span class="qz-result-badge">Listo</span>
                </div>
                <div
                  class="qz-result-grid"
                  :class="{ 'is-single': resultMetrics.length === 1 }"
                >
                  <div
                    v-for="item in resultMetrics"
                    :key="item.key"
                    class="qz-result-item"
                  >
                    <span>{{ item.label }}</span>
                    <strong>{{ item.value.toLocaleString() }}</strong>
                  </div>
                </div>
                <p v-if="hasZeroSyncChanges" class="qz-result-hint">
                  {{ zeroChangesHint }}
                </p>
              </div>

              <p v-if="syncState.errorMessage" class="qz-error-text">
                {{ syncState.errorMessage }}
              </p>

              <button
                type="button"
                class="qz-btn qz-btn--primary qz-btn--md qz-btn--block qz-btn--pill"
                :disabled="syncState.isSyncing"
                @click="handleRunWizard"
              >
                <ion-icon :icon="syncOutline"></ion-icon>
                <span>{{
                  syncState.isSyncing ? "Sincronizando..." : "Comenzar ahora"
                }}</span>
              </button>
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
  IonSelect,
  IonSelectOption,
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
} from "../services/syncService";

export default {
  name: "SyncSettingsPage",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonToast,
  },
  setup() {
    const router = useRouter();
    const step = ref(1);
    const shareMode = ref(false);
    const qrDataUrl = ref("");
    const isCleaningOrphans = ref(false);
    const cloudReachable = ref(true);
    const isCheckingCloud = ref(false);
    const orphanReport = ref("");
    const currentYear = new Date().getFullYear();
    const availableYears = ref([currentYear, currentYear - 1, currentYear - 2]);
    const toast = reactive({ open: false, message: "", color: "primary" });

    const wizard = reactive({
      direction: "both", // 'both' | 'upload' | 'download'
      targetType: syncState.mode === "lan" ? "lan" : "cloud", // 'cloud' | 'lan'
      cloudUrl: syncState.cloudServerUrl || "",
      lanUrl: syncState.lanServerUrl || "",
      downloadYear: "current",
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

    function clearPreviousSyncResult() {
      if (syncState.isSyncing) return;
      syncState.lastSummary = null;
      syncState.progress = 0;
      syncState.errorMessage = "";
      syncState.stepMessage = "";
      if (
        syncState.currentStep === "done" ||
        syncState.currentStep === "error"
      ) {
        syncState.currentStep = "idle";
      }
    }

    function handleBack() {
      if (shareMode.value) {
        stopShareMode();
        return;
      }
      if (step.value > 1) {
        clearPreviousSyncResult();
        step.value -= 1;
        return;
      }
      router.back();
    }

    function goToStep(targetStep) {
      if (targetStep < step.value && targetStep >= 1) {
        clearPreviousSyncResult();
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
      clearPreviousSyncResult();
      wizard.direction = dir;
      step.value = 2;
    }

    function pickTargetType(type) {
      if (type === "cloud" && !isCheckingCloud.value && !cloudReachable.value) {
        return;
      }
      clearPreviousSyncResult();
      wizard.targetType = type;
      persistUrls();
    }

    async function checkCloudConnectivity() {
      const url = (wizard.cloudUrl || "").trim();
      if (!url) {
        cloudReachable.value = false;
        if (wizard.targetType === "cloud") {
          wizard.targetType = "lan";
          persistUrls();
        }
        return;
      }
      isCheckingCloud.value = true;
      try {
        await testRemoteSyncServer(url);
        cloudReachable.value = true;
      } catch (_) {
        cloudReachable.value = false;
        if (wizard.targetType === "cloud") {
          wizard.targetType = "lan";
          persistUrls();
        }
      } finally {
        isCheckingCloud.value = false;
      }
    }

    function pickContent(includeFiles, includeDatabase = true) {
      clearPreviousSyncResult();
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

    const resultMetrics = computed(() => {
      const s = syncState.lastSummary;
      if (!s) return [];
      const dir = s.direction || "both";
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
      if (s.includeFiles !== false) {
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

    const hasZeroSyncChanges = computed(() => {
      const items = resultMetrics.value;
      if (items.length === 0) return false;
      return items.every((item) => item.value === 0);
    });

    const zeroChangesHint = computed(() => {
      const s = syncState.lastSummary;
      if (!s) return "";
      const hasDb = s.includeDatabase !== false;
      const hasFiles = s.includeFiles !== false;
      let subject = "registros ni archivos nuevos";
      if (hasDb && !hasFiles) subject = "registros nuevos";
      else if (!hasDb && hasFiles) subject = "archivos nuevos";
      return `No se encontraron ${subject} para transferir. Si esperabas datos de otro dispositivo, asegúrate de haberlos subido primero desde ese equipo.`;
    });

    function formatSummaryToast(fallback) {
      const items = resultMetrics.value;
      if (items.length === 0) return fallback;
      const parts = items.map(
        (item) => `${item.label.toLowerCase()}: ${item.value.toLocaleString()}`,
      );
      return `Listo (${parts.join(" · ")}).`;
    }

    async function handleRunWizard() {
      try {
        persistUrls();
        const isSpecificYear =
          wizard.direction === "download" && wizard.downloadYear !== "current";
        await runFullSync({
          direction: wizard.direction,
          includeFiles: wizard.includeFiles,
          includeDatabase: wizard.includeDatabase,
          mediaScope: wizard.mediaScope,
          ...(isSpecificYear
            ? { year: Number(wizard.downloadYear), includeBase: false }
            : {}),
        });
        showToast(
          formatSummaryToast(
            syncState.stepMessage || "¡Sincronización completada con éxito!",
          ),
          "success",
        );
      } catch (err) {
        showToast(
          err?.message || "No se pudo completar la sincronización",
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
      clearPreviousSyncResult();
      const [, , years] = await Promise.all([
        refreshSyncStatus(),
        fetchNetworkInfo(),
        fetchAvailableSyncYears(),
        checkCloudConnectivity(),
      ]);
      if (Array.isArray(years) && years.length > 0) {
        availableYears.value = years;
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
      activeUrl,
      directionLabel,
      resultMetrics,
      hasZeroSyncChanges,
      zeroChangesHint,
      formattedLastSync,
      isCleaningOrphans,
      cloudReachable,
      isCheckingCloud,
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
  width: 100%;
  max-width: 100%;
  min-width: 0;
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
  border-radius: 9999px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.qz-back-pill:hover {
  background: rgba(255, 255, 255, 0.3);
}

.qz-back-pill:active {
  transform: scale(0.95);
}

.qz-wizard-container {
  width: 100%;
  max-width: 100%;
  min-width: 0;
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
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
  box-sizing: border-box;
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

.qz-icon--emerald {
  background-color: #eafbf1;
  color: #16a34a;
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

.qz-target-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 16px;
  border: 1.5px solid rgba(106, 90, 224, 0.18);
  background: #faf9ff;
  color: var(--qz-color-text-main, #0c092a);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-weight: 700;
  font-size: 13.5px;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
}

.qz-target-option-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.qz-target-option-main ion-icon {
  font-size: 18px;
  color: var(--qz-color-purple-primary, #6a5ae0);
  flex-shrink: 0;
}

.qz-radio-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid rgba(106, 90, 224, 0.38);
  background: transparent;
  flex-shrink: 0;
  position: relative;
  transition: all 0.2s ease;
}

.qz-target-option:hover:not(.is-active) {
  border-color: rgba(106, 90, 224, 0.45);
  background: #f3f1fe;
}

.qz-target-option.is-active {
  border-color: var(--qz-color-purple-primary, #6a5ae0);
  background: #efeefc;
  color: var(--qz-color-text-main, #0c092a);
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.14);
}

.qz-target-option.is-active .qz-radio-dot {
  border-color: var(--qz-color-purple-primary, #6a5ae0);
  background: var(--qz-color-purple-primary, #6a5ae0);
}

.qz-target-option.is-active .qz-radio-dot::after {
  content: "";
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  background: #ffffff;
}

.qz-target-option-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.qz-target-status {
  font-size: 11px;
  font-weight: 600;
  color: var(--qz-color-text-muted, #858494);
}

.qz-target-option.is-disabled,
.qz-target-option:disabled {
  opacity: 0.55;
  cursor: not-allowed;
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

.qz-history-select-box {
  margin-top: 14px;
}

.qz-select-simple {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  border-radius: 14px;
  border: 1.5px solid rgba(106, 90, 224, 0.22);
  background: #faf9ff;
  color: var(--qz-color-text-main, #0c092a);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13.5px;
  font-weight: 600;
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 12px;
  --padding-bottom: 12px;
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
  align-items: flex-start;
  gap: 12px;
  font-size: 13.5px;
}

.qz-summary-row span {
  flex-shrink: 0;
}

.qz-summary-row strong {
  text-align: right;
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

.qz-result-box {
  margin: 0 0 16px;
  padding: 16px;
  border-radius: 20px;
  background: #faf9ff;
  border: 1.5px solid rgba(83, 223, 131, 0.35);
  box-shadow: 0 6px 18px rgba(106, 90, 224, 0.06);
}

.qz-result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.qz-result-heading {
  flex: 1;
  min-width: 0;
}

.qz-result-title {
  font-size: 14px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
  letter-spacing: -0.1px;
}

.qz-result-badge {
  padding: 3px 10px;
  border-radius: 9999px;
  background: #eafbf1;
  color: #15803d;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.qz-result-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.qz-result-grid.is-single {
  grid-template-columns: minmax(0, 1fr);
}

.qz-result-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 11px 12px;
  border-radius: 16px;
  background: #ffffff;
  border: 1.5px solid rgba(106, 90, 224, 0.12);
  box-shadow: 0 2px 8px rgba(12, 9, 42, 0.03);
}

.qz-result-item span {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--qz-color-text-muted, #858494);
}

.qz-result-item strong {
  font-size: 18px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
  font-variant-numeric: tabular-nums;
}

.qz-result-hint {
  margin: 12px 0 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(106, 90, 224, 0.06);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--qz-color-text-muted, #858494);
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

/* MODO OSCURO (Automático por sistema operativo) */
@media (prefers-color-scheme: dark) {
  .qz-panel-page,
  .qz-panel-content {
    background-color: #120f24;
    --background: #120f24;
    color: #f7f7fd;
  }
  .qz-panel-hero {
    background: linear-gradient(180deg, #5a4ad1 0%, #352b6a 80%, #120f24 100%);
  }
  .qz-wizard-card {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 6px 20px -4px rgba(0, 0, 0, 0.45);
  }
  .qz-step-dot {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.16);
    color: #9e9bb8;
  }
  .qz-step-dot.is-active {
    background: #7c6ef2;
    border-color: #9087e5;
    color: #ffffff;
  }
  .qz-step-dot.is-done {
    background: rgba(83, 223, 131, 0.18);
    border-color: #53df83;
    color: #53df83;
  }
  .qz-icon--purple {
    background-color: rgba(124, 110, 242, 0.2);
    color: #a39bf0;
  }
  .qz-icon--cyan {
    background-color: rgba(112, 214, 245, 0.2);
    color: #70d6f5;
  }
  .qz-icon--amber {
    background-color: rgba(255, 174, 51, 0.2);
    color: #ffae33;
  }
  .qz-icon--emerald {
    background-color: rgba(83, 223, 131, 0.2);
    color: #53df83;
  }
  .qz-choice-card,
  .qz-target-option,
  .qz-input,
  .qz-select-simple,
  .qz-summary-box,
  .qz-qr-box,
  .qz-cloud-ready-box,
  .qz-discovered-item {
    background: #231d42;
    border-color: rgba(255, 255, 255, 0.12);
    color: #f7f7fd;
    color-scheme: dark;
  }
  .qz-target-option-main ion-icon {
    color: #a39bf0;
  }
  .qz-radio-dot {
    border-color: rgba(163, 155, 240, 0.5);
  }
  .qz-target-option:hover:not(.is-active) {
    background: #2a2350;
    border-color: #7c6ef2;
  }
  .qz-target-option.is-active {
    background: rgba(124, 110, 242, 0.24);
    border-color: #7c6ef2;
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  }
  .qz-target-option.is-active .qz-radio-dot {
    border-color: #7c6ef2;
    background: #7c6ef2;
  }
  .qz-choice-card:hover {
    border-color: #7c6ef2;
  }
  .qz-choice-card.is-selected {
    background: rgba(124, 110, 242, 0.24);
    border-color: #7c6ef2;
    color: #ffffff;
  }
  .qz-maintenance-bar {
    border-top-color: rgba(255, 255, 255, 0.12);
  }
  .qz-link-btn {
    color: #a39bf0;
  }
  .qz-progress-track {
    background: rgba(140, 126, 248, 0.22);
  }
  .qz-wizard-title,
  .qz-pair-code,
  .qz-choice-text strong,
  .qz-cloud-ready-text strong,
  .qz-summary-row,
  .qz-progress-header {
    color: #f7f7fd;
  }
  .qz-wizard-sub,
  .qz-choice-text span,
  .qz-cloud-ready-text span,
  .qz-qr-hint,
  .qz-field-label,
  .qz-discovered-url {
    color: #9e9bb8;
  }
  .qz-result-box {
    background: #231d42;
    border-color: rgba(83, 223, 131, 0.28);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
  }
  .qz-result-title {
    color: #f7f7fd;
  }
  .qz-result-badge {
    background: rgba(83, 223, 131, 0.16);
    color: #53df83;
  }
  .qz-result-item {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: none;
  }
  .qz-result-item span {
    color: #9e9bb8;
  }
  .qz-result-item strong {
    color: #f7f7fd;
  }
  .qz-result-hint {
    background: rgba(124, 110, 242, 0.14);
    color: #c9c6e0;
  }
}
</style>

<style>
/* MODO OSCURO POR CLASE/ATRIBUTO (no-scoped para evitar bug de :global() en Vue 3.2) */
:root[data-theme="dark"] .qz-sync-page,
body.dark .qz-sync-page,
html.dark .qz-sync-page,
.dark .qz-sync-page,
:root[data-theme="dark"] .qz-sync-page .qz-panel-content,
body.dark .qz-sync-page .qz-panel-content,
html.dark .qz-sync-page .qz-panel-content,
.dark .qz-sync-page .qz-panel-content {
  background-color: #120f24;
  --background: #120f24;
  color: #f7f7fd;
}

:root[data-theme="dark"] .qz-sync-page .qz-panel-hero,
body.dark .qz-sync-page .qz-panel-hero,
html.dark .qz-sync-page .qz-panel-hero,
.dark .qz-sync-page .qz-panel-hero {
  background: linear-gradient(180deg, #5a4ad1 0%, #352b6a 80%, #120f24 100%);
}

:root[data-theme="dark"] .qz-sync-page .qz-wizard-card,
body.dark .qz-sync-page .qz-wizard-card,
html.dark .qz-sync-page .qz-wizard-card,
.dark .qz-sync-page .qz-wizard-card {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 6px 20px -4px rgba(0, 0, 0, 0.45);
}

:root[data-theme="dark"] .qz-sync-page .qz-step-dot,
body.dark .qz-sync-page .qz-step-dot,
html.dark .qz-sync-page .qz-step-dot,
.dark .qz-sync-page .qz-step-dot {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.16);
  color: #9e9bb8;
}

:root[data-theme="dark"] .qz-sync-page .qz-step-dot.is-active,
body.dark .qz-sync-page .qz-step-dot.is-active,
html.dark .qz-sync-page .qz-step-dot.is-active,
.dark .qz-sync-page .qz-step-dot.is-active {
  background: #7c6ef2;
  border-color: #9087e5;
  color: #ffffff;
}

:root[data-theme="dark"] .qz-sync-page .qz-step-dot.is-done,
body.dark .qz-sync-page .qz-step-dot.is-done,
html.dark .qz-sync-page .qz-step-dot.is-done,
.dark .qz-sync-page .qz-step-dot.is-done {
  background: rgba(83, 223, 131, 0.18);
  border-color: #53df83;
  color: #53df83;
}

:root[data-theme="dark"] .qz-sync-page .qz-icon--purple,
body.dark .qz-sync-page .qz-icon--purple,
html.dark .qz-sync-page .qz-icon--purple,
.dark .qz-sync-page .qz-icon--purple {
  background-color: rgba(124, 110, 242, 0.2);
  color: #a39bf0;
}

:root[data-theme="dark"] .qz-sync-page .qz-icon--cyan,
body.dark .qz-sync-page .qz-icon--cyan,
html.dark .qz-sync-page .qz-icon--cyan,
.dark .qz-sync-page .qz-icon--cyan {
  background-color: rgba(112, 214, 245, 0.2);
  color: #70d6f5;
}

:root[data-theme="dark"] .qz-sync-page .qz-icon--amber,
body.dark .qz-sync-page .qz-icon--amber,
html.dark .qz-sync-page .qz-icon--amber,
.dark .qz-sync-page .qz-icon--amber {
  background-color: rgba(255, 174, 51, 0.2);
  color: #ffae33;
}

:root[data-theme="dark"] .qz-sync-page .qz-icon--emerald,
body.dark .qz-sync-page .qz-icon--emerald,
html.dark .qz-sync-page .qz-icon--emerald,
.dark .qz-sync-page .qz-icon--emerald {
  background-color: rgba(83, 223, 131, 0.2);
  color: #53df83;
}

:root[data-theme="dark"] .qz-sync-page .qz-choice-card,
body.dark .qz-sync-page .qz-choice-card,
html.dark .qz-sync-page .qz-choice-card,
.dark .qz-sync-page .qz-choice-card,
:root[data-theme="dark"] .qz-sync-page .qz-target-option,
body.dark .qz-sync-page .qz-target-option,
html.dark .qz-sync-page .qz-target-option,
.dark .qz-sync-page .qz-target-option,
:root[data-theme="dark"] .qz-sync-page .qz-input,
body.dark .qz-sync-page .qz-input,
html.dark .qz-sync-page .qz-input,
.dark .qz-sync-page .qz-input,
:root[data-theme="dark"] .qz-sync-page .qz-select-simple,
body.dark .qz-sync-page .qz-select-simple,
html.dark .qz-sync-page .qz-select-simple,
.dark .qz-sync-page .qz-select-simple,
:root[data-theme="dark"] .qz-sync-page .qz-summary-box,
body.dark .qz-sync-page .qz-summary-box,
html.dark .qz-sync-page .qz-summary-box,
.dark .qz-sync-page .qz-summary-box,
:root[data-theme="dark"] .qz-sync-page .qz-qr-box,
body.dark .qz-sync-page .qz-qr-box,
html.dark .qz-sync-page .qz-qr-box,
.dark .qz-sync-page .qz-qr-box,
:root[data-theme="dark"] .qz-sync-page .qz-cloud-ready-box,
body.dark .qz-sync-page .qz-cloud-ready-box,
html.dark .qz-sync-page .qz-cloud-ready-box,
.dark .qz-sync-page .qz-cloud-ready-box,
:root[data-theme="dark"] .qz-sync-page .qz-discovered-item,
body.dark .qz-sync-page .qz-discovered-item,
html.dark .qz-sync-page .qz-discovered-item,
.dark .qz-sync-page .qz-discovered-item {
  background: #231d42;
  border-color: rgba(255, 255, 255, 0.12);
  color: #f7f7fd;
  color-scheme: dark;
}

:root[data-theme="dark"] .qz-sync-page .qz-result-box,
body.dark .qz-sync-page .qz-result-box,
html.dark .qz-sync-page .qz-result-box,
.dark .qz-sync-page .qz-result-box {
  background: #231d42;
  border-color: rgba(83, 223, 131, 0.28);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
  color: #f7f7fd;
}

:root[data-theme="dark"] .qz-sync-page .qz-result-title,
body.dark .qz-sync-page .qz-result-title,
html.dark .qz-sync-page .qz-result-title,
.dark .qz-sync-page .qz-result-title {
  color: #f7f7fd;
}

:root[data-theme="dark"] .qz-sync-page .qz-result-badge,
body.dark .qz-sync-page .qz-result-badge,
html.dark .qz-sync-page .qz-result-badge,
.dark .qz-sync-page .qz-result-badge {
  background: rgba(83, 223, 131, 0.16);
  color: #53df83;
}

:root[data-theme="dark"] .qz-sync-page .qz-result-item,
body.dark .qz-sync-page .qz-result-item,
html.dark .qz-sync-page .qz-result-item,
.dark .qz-sync-page .qz-result-item {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: none;
}

:root[data-theme="dark"] .qz-sync-page .qz-result-item span,
body.dark .qz-sync-page .qz-result-item span,
html.dark .qz-sync-page .qz-result-item span,
.dark .qz-sync-page .qz-result-item span {
  color: #9e9bb8;
}

:root[data-theme="dark"] .qz-sync-page .qz-result-item strong,
body.dark .qz-sync-page .qz-result-item strong,
html.dark .qz-sync-page .qz-result-item strong,
.dark .qz-sync-page .qz-result-item strong {
  color: #f7f7fd;
}

:root[data-theme="dark"] .qz-sync-page .qz-result-hint,
body.dark .qz-sync-page .qz-result-hint,
html.dark .qz-sync-page .qz-result-hint,
.dark .qz-sync-page .qz-result-hint {
  background: rgba(124, 110, 242, 0.14);
  color: #c9c6e0;
}

:root[data-theme="dark"] .qz-sync-page .qz-result-hint,
body.dark .qz-sync-page .qz-result-hint,
html.dark .qz-sync-page .qz-result-hint,
.dark .qz-sync-page .qz-result-hint {
  color: #d6d3eb;
}

:root[data-theme="dark"] .qz-sync-page .qz-target-option-main ion-icon,
body.dark .qz-sync-page .qz-target-option-main ion-icon,
html.dark .qz-sync-page .qz-target-option-main ion-icon,
.dark .qz-sync-page .qz-target-option-main ion-icon {
  color: #a39bf0;
}

:root[data-theme="dark"] .qz-sync-page .qz-radio-dot,
body.dark .qz-sync-page .qz-radio-dot,
html.dark .qz-sync-page .qz-radio-dot,
.dark .qz-sync-page .qz-radio-dot {
  border-color: rgba(163, 155, 240, 0.5);
}

:root[data-theme="dark"] .qz-sync-page .qz-target-option:hover:not(.is-active),
body.dark .qz-sync-page .qz-target-option:hover:not(.is-active),
html.dark .qz-sync-page .qz-target-option:hover:not(.is-active),
.dark .qz-sync-page .qz-target-option:hover:not(.is-active) {
  background: #2a2350;
  border-color: #7c6ef2;
}

:root[data-theme="dark"] .qz-sync-page .qz-target-option.is-active,
body.dark .qz-sync-page .qz-target-option.is-active,
html.dark .qz-sync-page .qz-target-option.is-active,
.dark .qz-sync-page .qz-target-option.is-active {
  background: rgba(124, 110, 242, 0.24);
  border-color: #7c6ef2;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}

:root[data-theme="dark"]
  .qz-sync-page
  .qz-target-option.is-active
  .qz-radio-dot,
body.dark .qz-sync-page .qz-target-option.is-active .qz-radio-dot,
html.dark .qz-sync-page .qz-target-option.is-active .qz-radio-dot,
.dark .qz-sync-page .qz-target-option.is-active .qz-radio-dot {
  border-color: #7c6ef2;
  background: #7c6ef2;
}

:root[data-theme="dark"] .qz-sync-page .qz-choice-card:hover,
body.dark .qz-sync-page .qz-choice-card:hover,
html.dark .qz-sync-page .qz-choice-card:hover,
.dark .qz-sync-page .qz-choice-card:hover {
  border-color: #7c6ef2;
}

:root[data-theme="dark"] .qz-sync-page .qz-choice-card.is-selected,
body.dark .qz-sync-page .qz-choice-card.is-selected,
html.dark .qz-sync-page .qz-choice-card.is-selected,
.dark .qz-sync-page .qz-choice-card.is-selected {
  background: rgba(124, 110, 242, 0.24);
  border-color: #7c6ef2;
  color: #ffffff;
}

:root[data-theme="dark"] .qz-sync-page .qz-maintenance-bar,
body.dark .qz-sync-page .qz-maintenance-bar,
html.dark .qz-sync-page .qz-maintenance-bar,
.dark .qz-sync-page .qz-maintenance-bar {
  border-top-color: rgba(255, 255, 255, 0.12);
}

:root[data-theme="dark"] .qz-sync-page .qz-link-btn,
body.dark .qz-sync-page .qz-link-btn,
html.dark .qz-sync-page .qz-link-btn,
.dark .qz-sync-page .qz-link-btn {
  color: #a39bf0;
}

:root[data-theme="dark"] .qz-sync-page .qz-progress-track,
body.dark .qz-sync-page .qz-progress-track,
html.dark .qz-sync-page .qz-progress-track,
.dark .qz-sync-page .qz-progress-track {
  background: rgba(140, 126, 248, 0.22);
}

:root[data-theme="dark"] .qz-sync-page .qz-wizard-title,
body.dark .qz-sync-page .qz-wizard-title,
html.dark .qz-sync-page .qz-wizard-title,
.dark .qz-sync-page .qz-wizard-title,
:root[data-theme="dark"] .qz-sync-page .qz-pair-code,
body.dark .qz-sync-page .qz-pair-code,
html.dark .qz-sync-page .qz-pair-code,
.dark .qz-sync-page .qz-pair-code,
:root[data-theme="dark"] .qz-sync-page .qz-choice-text strong,
body.dark .qz-sync-page .qz-choice-text strong,
html.dark .qz-sync-page .qz-choice-text strong,
.dark .qz-sync-page .qz-choice-text strong,
:root[data-theme="dark"] .qz-sync-page .qz-cloud-ready-text strong,
body.dark .qz-sync-page .qz-cloud-ready-text strong,
html.dark .qz-sync-page .qz-cloud-ready-text strong,
.dark .qz-sync-page .qz-cloud-ready-text strong,
:root[data-theme="dark"] .qz-sync-page .qz-summary-row,
body.dark .qz-sync-page .qz-summary-row,
html.dark .qz-sync-page .qz-summary-row,
.dark .qz-sync-page .qz-summary-row,
:root[data-theme="dark"] .qz-sync-page .qz-progress-header,
body.dark .qz-sync-page .qz-progress-header,
html.dark .qz-sync-page .qz-progress-header,
.dark .qz-sync-page .qz-progress-header {
  color: #f7f7fd;
}

:root[data-theme="dark"] .qz-sync-page .qz-wizard-sub,
body.dark .qz-sync-page .qz-wizard-sub,
html.dark .qz-sync-page .qz-wizard-sub,
.dark .qz-sync-page .qz-wizard-sub,
:root[data-theme="dark"] .qz-sync-page .qz-choice-text span,
body.dark .qz-sync-page .qz-choice-text span,
html.dark .qz-sync-page .qz-choice-text span,
.dark .qz-sync-page .qz-choice-text span,
:root[data-theme="dark"] .qz-sync-page .qz-cloud-ready-text span,
body.dark .qz-sync-page .qz-cloud-ready-text span,
html.dark .qz-sync-page .qz-cloud-ready-text span,
.dark .qz-sync-page .qz-cloud-ready-text span,
:root[data-theme="dark"] .qz-sync-page .qz-qr-hint,
body.dark .qz-sync-page .qz-qr-hint,
html.dark .qz-sync-page .qz-qr-hint,
.dark .qz-sync-page .qz-qr-hint,
:root[data-theme="dark"] .qz-sync-page .qz-field-label,
body.dark .qz-sync-page .qz-field-label,
html.dark .qz-sync-page .qz-field-label,
.dark .qz-sync-page .qz-field-label,
:root[data-theme="dark"] .qz-sync-page .qz-discovered-url,
body.dark .qz-sync-page .qz-discovered-url,
html.dark .qz-sync-page .qz-discovered-url,
.dark .qz-sync-page .qz-discovered-url {
  color: #9e9bb8;
}
</style>
