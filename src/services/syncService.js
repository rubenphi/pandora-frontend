import { reactive, computed } from "vue";
import axios from "axios";
import { App } from "@capacitor/app";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { tokenHeader, usuarioGet } from "../globalService";
import { syncNameOrder } from "../utils/nameFormat";

export function isDirectCloudWeb() {
  return (
    !Capacitor.isNativePlatform() &&
    Boolean(process.env.VUE_APP_API_URL)
  );
}

const KeepAwake = Capacitor.isNativePlatform()
  ? registerPlugin("KeepAwake")
  : null;

const DEFAULT_CLOUD_SYNC_URL = (
  process.env.VUE_APP_CLOUD_SYNC_URL ||
  "https://pandora-backend-1020590110632.us-central1.run.app"
)
  .trim()
  .replace(/\/+$/, "");

const STORAGE_KEYS = {
  MODE: "pandora_sync_mode",
  LAN_ROLE: "pandora_lan_role",
  LAN_URL: "pandora_lan_server_url",
  CLOUD_URL: "pandora_cloud_server_url",
  CLOUD_TOKEN: "pandora_cloud_token",
  MEDIA_SCOPE: "pandora_sync_media_scope",
  LAST_SYNC: "pandora_last_sync_at",
};

export const syncState = reactive({
  mode: localStorage.getItem(STORAGE_KEYS.MODE) || "local", // 'local' | 'lan' | 'cloud'
  lanRole: localStorage.getItem(STORAGE_KEYS.LAN_ROLE) || "client", // 'client' | 'server'
  lanServerUrl: localStorage.getItem(STORAGE_KEYS.LAN_URL) || "",
  cloudServerUrl:
    localStorage.getItem(STORAGE_KEYS.CLOUD_URL) || DEFAULT_CLOUD_SYNC_URL,
  mediaScope: localStorage.getItem(STORAGE_KEYS.MEDIA_SCOPE) || "my_load",
  lastSyncAt: localStorage.getItem(STORAGE_KEYS.LAST_SYNC) || null,
  pendingOutboxCount: 0,
  pendingFilesCount: 0,
  isSyncing: false,
  isSilentSync: false,
  progress: 0,
  currentStep: "",
  stepMessage: "",
  errorMessage: "",
  lastSummary: null,
  networkInfo: null,
  discoveredServers: [],
  isDiscovering: false,
  isOnline: typeof navigator === "undefined" ? true : navigator.onLine !== false,
  hasCloudToken: Boolean(localStorage.getItem(STORAGE_KEYS.CLOUD_TOKEN)),
});

if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    syncState.isOnline = true;
  });
  window.addEventListener("offline", () => {
    syncState.isOnline = false;
  });
}

export const restoreBanner = reactive({
  active: false,
  phase: "idle", // 'idle' | 'syncing' | 'done' | 'error'
  title: "",
  message: "",
  stats: null,
});

export function dismissRestoreBanner() {
  restoreBanner.active = false;
  restoreBanner.phase = "idle";
  restoreBanner.title = "";
  restoreBanner.message = "";
  restoreBanner.stats = null;
}

function extractSyncSummary(results) {
  if (!results || typeof results !== "object") return null;
  const s = results.summary || {};
  return {
    pushedRecords: Number(s.pushedRecords ?? results.push?.totalMoved ?? 0),
    pulledRecords: Number(s.pulledRecords ?? results.pull?.totalMoved ?? 0),
    uploadedFiles: Number(
      s.uploadedFiles ?? results.upload_files?.uploaded ?? 0,
    ),
    downloadedFiles: Number(
      s.downloadedFiles ?? results.download_files?.downloaded ?? 0,
    ),
    direction: s.direction || null,
    includeDatabase: s.includeDatabase !== false,
    includeFiles: s.includeFiles !== false,
  };
}

async function refreshSessionCachesAfterRestore() {
  try {
    const user = usuarioGet();
    if (!user?.id) return;

    const authHeaders = tokenHeader();
    try {
      const profRes = await axios.get("/auth/profile", authHeaders);
      const freshUser = profRes?.data?.user;
      if (freshUser?.id) {
        const currentStored = JSON.parse(
          localStorage.getItem("usuario") || "{}",
        );
        localStorage.setItem(
          "usuario",
          JSON.stringify({ ...currentStored, ...freshUser }),
        );
        syncNameOrder();
      }
    } catch (_) {
      // Continuar con los demás cachés
    }

    const userRole = user.rol;
    if (
      userRole === "teacher" ||
      userRole === "superadmin" ||
      userRole === "admin" ||
      userRole === "director" ||
      userRole === "coordinator"
    ) {
      try {
        const taRes = await axios.get(
          `/courses/teacher-assignments/${user.id}`,
          authHeaders,
        );
        localStorage.setItem(
          "teacherAssignments",
          JSON.stringify(taRes.data || []),
        );
      } catch (_) {
        // Ignorar si no tiene asignaciones
      }
    }

    try {
      const coursesRes = await axios.get(
        `/users/${user.id}/courses`,
        authHeaders,
      );
      const cursosUsuario = (coursesRes.data || [])
        .filter((a) => a && a.course)
        .map((a) => ({
          name: a.course.name,
          id: a.course.id,
          year: a.year,
          active: a.active,
          rol: a.rol,
        }));
      localStorage.setItem("cursosUsuario", JSON.stringify(cursosUsuario));
    } catch (_) {
      // Ignorar si falla lectura de cursos
    }

    const instId = usuarioGet()?.institute?.id;
    if (instId) {
      try {
        const perRes = await axios.get(
          `/periods?instituteId=${instId}`,
          authHeaders,
        );
        const periodos = (perRes.data || []).map((p) => ({
          name: p.name,
          id: p.id,
        }));
        localStorage.setItem("periodos", JSON.stringify(periodos));
      } catch (_) {
        // Ignorar si falla lectura de periodos
      }
    }
  } catch (_) {
    // No bloquear el cierre del flujo de restauración
  }
}

export async function startCloudAccountRestore() {
  restoreBanner.active = true;
  restoreBanner.phase = "syncing";
  restoreBanner.stats = null;
  restoreBanner.title = "Sincronizando tus datos desde la nube";
  restoreBanner.message =
    "Se detectó una instalación nueva. Estamos descargando tus registros de base de datos (cursos, notas y configuraciones)...";

  try {
    const res = await runFullSync({
      direction: "download",
      includeFiles: false,
      silent: false,
    });
    await refreshSessionCachesAfterRestore();
    const summary = extractSyncSummary(res) || {
      pushedRecords: 0,
      pulledRecords: 0,
      uploadedFiles: 0,
      downloadedFiles: 0,
    };
    const pulled = summary.pulledRecords;
    restoreBanner.active = true;
    restoreBanner.phase = "done";
    restoreBanner.stats = summary;
    restoreBanner.title = "Base de datos sincronizada";
    restoreBanner.message =
      pulled > 0
        ? `Se descargaron ${pulled.toLocaleString()} registros de base de datos. Para obtener los archivos multimedia y PDF, realiza una sincronización manual.`
        : "No se encontraron registros nuevos en la nube (0 descargados). Si tus datos están en otro dispositivo, súbelos primero desde ese equipo.";
  } catch (err) {
    restoreBanner.active = true;
    restoreBanner.phase = "error";
    restoreBanner.stats = null;
    restoreBanner.title = "No se completó la sincronización";
    restoreBanner.message =
      err?.message ||
      "No se pudieron descargar todos los datos. Puedes intentarlo nuevamente desde Sincronización.";
  }
}

export const syncStatusSummary = computed(() => {
  if (syncState.isSyncing) {
    return {
      code: "syncing",
      label: syncState.stepMessage || "Sincronizando...",
      color: "primary",
    };
  }
  if (syncState.mode === "local") {
    return {
      code: "local",
      label: "Solo local",
      color: "medium",
    };
  }
  if (syncState.mode === "lan" && syncState.lanRole === "server") {
    return {
      code: "lan_server",
      label: "Servidor LAN activo",
      color: "primary",
    };
  }
  if (
    syncState.mode === "lan" &&
    syncState.lanRole === "client" &&
    !(syncState.lanServerUrl || "").trim()
  ) {
    return {
      code: "offline",
      label: "Sin conexión",
      color: "medium",
    };
  }
  if (
    syncState.mode === "cloud" &&
    (!syncState.isOnline || !syncState.hasCloudToken)
  ) {
    return {
      code: "offline",
      label: "Sin conexión",
      color: "medium",
    };
  }
  const pendingData = syncState.pendingOutboxCount || 0;
  const pendingFiles = syncState.pendingFilesCount || 0;
  const totalPending = pendingData + pendingFiles;
  if (totalPending > 0) {
    const parts = [];
    if (pendingData > 0) parts.push(`${pendingData.toLocaleString()} registros`);
    if (pendingFiles > 0) parts.push(`${pendingFiles.toLocaleString()} archivos`);
    return {
      code: "pending",
      label: `Pendientes: ${parts.join(" · ")}`,
      color: "warning",
    };
  }
  return {
    code: "synced",
    label: "Sincronizado",
    color: "success",
  };
});

export function getActiveSyncTarget() {
  if (syncState.mode === "lan" && syncState.lanRole === "client") {
    return {
      targetType: "lan",
      targetUrl: (syncState.lanServerUrl || "").trim().replace(/\/+$/, ""),
    };
  }
  if (syncState.mode === "cloud") {
    return {
      targetType: "cloud",
      targetUrl: (syncState.cloudServerUrl || DEFAULT_CLOUD_SYNC_URL)
        .trim()
        .replace(/\/+$/, ""),
    };
  }
  return null;
}

export function saveSyncConfig({
  mode,
  lanRole,
  lanServerUrl,
  cloudServerUrl,
  mediaScope,
}) {
  if (mode !== undefined) {
    syncState.mode = mode;
    localStorage.setItem(STORAGE_KEYS.MODE, mode);
  }
  if (lanRole !== undefined) {
    syncState.lanRole = lanRole;
    localStorage.setItem(STORAGE_KEYS.LAN_ROLE, lanRole);
  }
  if (lanServerUrl !== undefined) {
    syncState.lanServerUrl = lanServerUrl;
    localStorage.setItem(STORAGE_KEYS.LAN_URL, lanServerUrl);
  }
  if (cloudServerUrl !== undefined) {
    syncState.cloudServerUrl = cloudServerUrl;
    localStorage.setItem(STORAGE_KEYS.CLOUD_URL, cloudServerUrl);
  }
  if (mediaScope !== undefined) {
    syncState.mediaScope = mediaScope;
    localStorage.setItem(STORAGE_KEYS.MEDIA_SCOPE, mediaScope);
  }
}

export async function refreshSyncStatus() {
  syncState.isOnline =
    typeof navigator === "undefined" ? true : navigator.onLine !== false;
  syncState.hasCloudToken = Boolean(
    localStorage.getItem(STORAGE_KEYS.CLOUD_TOKEN),
  );
  try {
    if (!localStorage.getItem("token")) return null;
    const { data } = await axios.get("/api/sync/status", tokenHeader());
    syncState.pendingOutboxCount = data?.pendingOutboxCount || 0;
    syncState.pendingFilesCount = data?.pendingFilesCount || 0;
    if (!syncState.isSyncing) {
      void resumeSyncPollingIfRunning();
    }
    return data;
  } catch (err) {
    return null;
  }
}

export async function fetchNetworkInfo() {
  try {
    const { data } = await axios.get("/api/network/info");
    syncState.networkInfo = data;
    return data;
  } catch (err) {
    return null;
  }
}

export async function setBackendNodeMode(nodeRole) {
  const { data } = await axios.post(
    "/api/network/mode",
    { nodeRole },
    tokenHeader(),
  );
  syncState.networkInfo = data;
  return data;
}

export async function discoverLanServers() {
  syncState.isDiscovering = true;
  try {
    const { data } = await axios.get("/api/network/discover", tokenHeader());
    syncState.discoveredServers = data?.servers || [];
    return syncState.discoveredServers;
  } catch (err) {
    syncState.discoveredServers = [];
    return [];
  } finally {
    syncState.isDiscovering = false;
  }
}

export async function testRemoteSyncServer(url) {
  const cleanUrl = String(url || "")
    .trim()
    .replace(/\/+$/, "");
  if (!cleanUrl) throw new Error("Ingresa una URL válida");
  const { data } = await axios.get(`${cleanUrl}/api/sync/info`, {
    timeout: 4500,
  });
  return data;
}

let activePollPromise = null;
let screenWakeLock = null;

async function acquireSyncWakeLock() {
  try {
    if (KeepAwake) {
      await KeepAwake.keepAwake();
    }
  } catch (_) {
    // Continuar con fallback web
  }
  try {
    if (
      typeof navigator === "undefined" ||
      !navigator.wakeLock ||
      typeof navigator.wakeLock.request !== "function"
    ) {
      return;
    }
    if (screenWakeLock) return;
    screenWakeLock = await navigator.wakeLock.request("screen");
    screenWakeLock.addEventListener("release", () => {
      screenWakeLock = null;
    });
  } catch (_) {
    screenWakeLock = null;
  }
}

async function releaseSyncWakeLock() {
  try {
    if (KeepAwake) {
      await KeepAwake.allowSleep();
    }
  } catch (_) {
    // Ignorar si ya fue liberado
  }
  try {
    if (screenWakeLock) {
      await screenWakeLock.release();
    }
  } catch (_) {
    // Ignorar si ya fue liberado por el sistema
  } finally {
    screenWakeLock = null;
  }
}

function applyJobProgressToState(job) {
  if (!job) return;
  syncState.isSyncing = Boolean(job.isSyncing);
  if (!syncState.isSyncing) {
    syncState.isSilentSync = false;
  }
  syncState.progress = Number(job.progress) || 0;
  syncState.currentStep = job.currentStep || "";
  if (!syncState.isSilentSync) {
    syncState.stepMessage = job.stepMessage || "";
    syncState.errorMessage = job.errorMessage || "";
    if (!job.isSyncing && job.currentStep === "done" && job.results) {
      syncState.lastSummary = extractSyncSummary(job.results);
    } else if (
      job.currentStep === "error" ||
      job.currentStep === "cancelled"
    ) {
      syncState.lastSummary = null;
    }
  }
  if (job.lastSyncAt) {
    syncState.lastSyncAt = job.lastSyncAt;
    localStorage.setItem(STORAGE_KEYS.LAST_SYNC, job.lastSyncAt);
  }
}

async function pollClientSyncJob(silent = false) {
  if (activePollPromise) return activePollPromise;

  activePollPromise = (async () => {
    try {
      let polling = true;
      while (polling) {
        const { data: job } = await axios.get(
          "/api/sync/client/progress",
          tokenHeader(),
        );
        applyJobProgressToState(job);

        if (!job?.isSyncing) {
          polling = false;
          await refreshSyncStatus();
          if (job?.currentStep === "error") {
            if (silent) {
              syncState.currentStep = "idle";
              syncState.errorMessage = "";
              syncState.stepMessage = "";
              return null;
            }
            throw new Error(
              job.errorMessage ||
                "No se pudo completar la conexión. Verifica que el otro equipo o internet estén disponibles.",
            );
          }
          return job?.results || {};
        }

        await new Promise((resolve) => setTimeout(resolve, 900));
      }
      return {};
    } catch (err) {
      syncState.isSyncing = false;
      syncState.isSilentSync = false;
      if (silent) {
        syncState.currentStep = "idle";
        syncState.errorMessage = "";
        syncState.stepMessage = "";
        return null;
      }
      syncState.currentStep = "error";
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "No se pudo completar la conexión. Verifica que el otro equipo o internet estén disponibles.";
      syncState.errorMessage = msg;
      syncState.stepMessage = msg;
      throw err;
    } finally {
      activePollPromise = null;
      void releaseSyncWakeLock();
    }
  })();

  return activePollPromise;
}

export async function resumeSyncPollingIfRunning() {
  try {
    if (!localStorage.getItem("token")) return null;
    if (activePollPromise) return activePollPromise;
    const { data: job } = await axios.get(
      "/api/sync/client/progress",
      tokenHeader(),
    );
    if (job?.isSyncing) {
      applyJobProgressToState(job);
      return pollClientSyncJob();
    }
    return null;
  } catch (_) {
    return null;
  }
}

export async function cancelFullSync() {
  const { data } = await axios.post(
    "/api/sync/client/cancel",
    {},
    tokenHeader(),
  );
  applyJobProgressToState(data);
  return data;
}

async function verifySyncConnectivity(target) {
  if (
    target.targetType === "cloud" &&
    typeof navigator !== "undefined" &&
    navigator.onLine === false
  ) {
    throw new Error(
      "No se puede sincronizar sin conexión a internet. Tus cambios siguen guardados en este dispositivo.",
    );
  }
  try {
    await axios.get(`${target.targetUrl}/api/sync/info`, { timeout: 3000 });
  } catch (_) {
    if (target.targetType === "cloud") {
      throw new Error(
        "No se puede sincronizar sin conexión a internet. Tus cambios siguen guardados en este dispositivo.",
      );
    }
    throw new Error(
      "No se puede conectar con el dispositivo servidor en la red local. Verifica que esté encendido y en la misma red.",
    );
  }
}

export async function runFullSync(options = {}) {
  if (isDirectCloudWeb()) {
    if (options?.silent) return null;
    throw new Error(
      "En la versión web en la nube (tekeaula.com) tus datos ya se guardan en tiempo real; no necesitas sincronizar.",
    );
  }
  const {
    direction = "both",
    includeFiles = true,
    includeDatabase = true,
    silent = false,
    year,
    includeBase,
    mediaScope,
  } = options;
  const target = getActiveSyncTarget();
  if (!target || !target.targetUrl) {
    if (silent) return null;
    throw new Error(
      "Primero elige o escanea el dispositivo o servidor al que te vas a conectar.",
    );
  }

  try {
    await verifySyncConnectivity(target);
  } catch (connErr) {
    if (silent) return null;
    syncState.currentStep = "error";
    syncState.errorMessage = connErr.message;
    syncState.stepMessage = connErr.message;
    throw connErr;
  }

  syncState.isSyncing = true;
  syncState.isSilentSync = Boolean(silent);
  if (!silent) {
    syncState.errorMessage = "";
    syncState.lastSummary = null;
    syncState.progress = 5;
    syncState.currentStep = "starting";
    syncState.stepMessage = "Iniciando sincronización en segundo plano...";
    void acquireSyncWakeLock();
  }

  try {
    const cloudToken =
      target.targetType === "cloud"
        ? localStorage.getItem(STORAGE_KEYS.CLOUD_TOKEN) || undefined
        : undefined;
    let userSyncUuid;
    try {
      const storedUser = JSON.parse(localStorage.getItem("usuario") || "null");
      userSyncUuid = storedUser?.syncUuid || undefined;
    } catch (_) {
      userSyncUuid = undefined;
    }
    const effectiveMediaScope =
      mediaScope ||
      (syncState.mode === "lan" && syncState.lanRole === "server"
        ? "all"
        : syncState.mediaScope || "my_load");
    if (mediaScope) {
      saveSyncConfig({ mediaScope });
    }
    const { data: startRes } = await axios.post(
      "/api/sync/client/start",
      {
        targetUrl: target.targetUrl,
        targetType: target.targetType,
        direction,
        includeFiles,
        includeDatabase,
        mediaScope: effectiveMediaScope,
        ...(userSyncUuid ? { userSyncUuid } : {}),
        ...(year ? { year: Number(year) } : {}),
        ...(includeBase !== undefined ? { includeBase } : {}),
        ...(cloudToken ? { remoteAuthToken: cloudToken } : {}),
      },
      tokenHeader(),
    );
    applyJobProgressToState(startRes);
    return await pollClientSyncJob(silent);
  } catch (err) {
    void releaseSyncWakeLock();
    syncState.isSyncing = false;
    syncState.isSilentSync = false;
    if (silent) {
      syncState.currentStep = "idle";
      syncState.errorMessage = "";
      syncState.stepMessage = "";
      return null;
    }
    syncState.currentStep = "error";
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      "No se pudo completar la conexión. Verifica que el otro equipo o internet estén disponibles.";
    syncState.errorMessage = msg;
    syncState.stepMessage = msg;
    throw err;
  }
}

let autoSyncInitialized = false;
let lastAutoSyncAttemptAt = 0;

export async function trySilentSync(options = {}) {
  if (isDirectCloudWeb()) return null;
  const {
    direction = "both",
    minIntervalMs = 5 * 60 * 1000,
    requirePending = false,
  } = options;

  if (!localStorage.getItem("token")) return null;
  if (syncState.isSyncing) return null;

  const target = getActiveSyncTarget();
  if (!target || !target.targetUrl) return null;
  if (
    target.targetType === "cloud" &&
    typeof navigator !== "undefined" &&
    navigator.onLine === false
  ) {
    return null;
  }

  const now = Date.now();
  if (now - lastAutoSyncAttemptAt < minIntervalMs) {
    return null;
  }
  if (!requirePending && syncState.lastSyncAt) {
    const lastMs = new Date(syncState.lastSyncAt).getTime();
    if (!Number.isNaN(lastMs) && now - lastMs < minIntervalMs) {
      return null;
    }
  }

  lastAutoSyncAttemptAt = now;

  if (requirePending) {
    await refreshSyncStatus();
    if ((syncState.pendingOutboxCount || 0) <= 0) {
      return null;
    }
  }

  return runFullSync({ direction, includeFiles: false, silent: true });
}

export function initAutoSync() {
  if (autoSyncInitialized) return;
  autoSyncInitialized = true;

  // 1. Al iniciar la app (tras estabilizar arranque)
  setTimeout(() => {
    void trySilentSync({ direction: "both", minIntervalMs: 5 * 60 * 1000 });
  }, 4000);

  // 2. Al recuperar internet
  if (typeof window !== "undefined") {
    window.addEventListener("online", () => {
      setTimeout(() => {
        void trySilentSync({
          direction: "both",
          minIntervalMs: 60 * 1000,
          requirePending: true,
        });
      }, 3000);
    });
  }

  // 3. Al cambiar de estado entre primer plano y segundo plano (Capacitor)
  try {
    App.addListener("appStateChange", ({ isActive }) => {
      if (isActive) {
        if (syncState.isSyncing && !syncState.isSilentSync) {
          void acquireSyncWakeLock();
        }
        void trySilentSync({ direction: "both", minIntervalMs: 5 * 60 * 1000 });
      } else {
        void trySilentSync({
          direction: "upload",
          minIntervalMs: 30 * 1000,
          requirePending: true,
        });
      }
    });
  } catch (_) {
    // Entorno web puro sin plugin nativo
  }

  // 4. Respaldo en navegador cuando la pestaña pasa a oculta o visible
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        if (syncState.isSyncing && !syncState.isSilentSync) {
          void acquireSyncWakeLock();
        }
      } else if (document.visibilityState === "hidden") {
        void trySilentSync({
          direction: "upload",
          minIntervalMs: 30 * 1000,
          requirePending: true,
        });
      }
    });
  }
}

export async function cleanupOrphanFiles(dryRun = false) {
  const { data } = await axios.post(
    "/api/sync/files/cleanup-orphans",
    { dryRun },
    tokenHeader(),
  );
  if (!dryRun) {
    await refreshSyncStatus();
  }
  return data;
}

function getCloudCleanupConfig() {
  const baseUrl = String(
    syncState.cloudServerUrl || DEFAULT_CLOUD_SYNC_URL || "",
  )
    .trim()
    .replace(/\/+$/, "");
  if (!baseUrl) {
    throw new Error("No hay una URL de servidor en la nube configurada.");
  }
  const cloudToken = localStorage.getItem(STORAGE_KEYS.CLOUD_TOKEN);
  const baseConfig = tokenHeader() || { headers: {} };
  const headers = { ...(baseConfig.headers || {}) };
  if (cloudToken) {
    headers.Authorization = `Bearer ${cloudToken}`;
  }
  return { baseUrl, config: { ...baseConfig, headers } };
}

export async function previewYearFilesCleanup(year) {
  const { data } = await axios.post(
    "/api/sync/files/cleanup-by-year",
    { year: Number(year), dryRun: true },
    tokenHeader(),
  );
  return data;
}

export async function cleanupLocalYearFiles(year) {
  const { data } = await axios.post(
    "/api/sync/files/cleanup-by-year",
    { year: Number(year), dryRun: false },
    tokenHeader(),
  );
  await refreshSyncStatus();
  return data;
}

export async function previewCloudYearFilesCleanup(year) {
  const { baseUrl, config } = getCloudCleanupConfig();
  const { data } = await axios.post(
    `${baseUrl}/api/sync/cloud/files/cleanup-by-year`,
    { year: Number(year), dryRun: true },
    config,
  );
  return data;
}

export async function cleanupCloudYearFiles(year) {
  const { baseUrl, config } = getCloudCleanupConfig();
  const { data } = await axios.post(
    `${baseUrl}/api/sync/cloud/files/cleanup-by-year`,
    { year: Number(year), dryRun: false },
    config,
  );
  return data;
}

export async function cleanupCloudOrphanFiles(dryRun = false) {
  const { baseUrl, config } = getCloudCleanupConfig();
  const { data } = await axios.post(
    `${baseUrl}/api/sync/cloud/files/cleanup-orphans`,
    { dryRun: Boolean(dryRun) },
    config,
  );
  return data;
}

export async function fetchAvailableSyncYears() {
  const currentYear = new Date().getFullYear();
  const fallbackYears = Array.from({ length: 6 }, (_, i) => currentYear - i);
  const target = getActiveSyncTarget();
  if (!target || !target.targetUrl) {
    return fallbackYears;
  }
  try {
    const cloudToken =
      target.targetType === "cloud"
        ? localStorage.getItem(STORAGE_KEYS.CLOUD_TOKEN) || undefined
        : undefined;
    const { data } = await axios.post(
      "/api/sync/client/years",
      {
        targetUrl: target.targetUrl,
        targetType: target.targetType,
        ...(cloudToken ? { remoteAuthToken: cloudToken } : {}),
      },
      tokenHeader(),
    );
    if (Array.isArray(data?.years) && data.years.length > 0) {
      return data.years;
    }
  } catch (_) {
    // Usar lista local de respaldo si no hay red
  }
  return fallbackYears;
}

export async function syncHistoricalYear(year, includeFiles = false) {
  const parsed = Number(year);
  if (!Number.isFinite(parsed) || parsed < 2000) {
    throw new Error("Selecciona un año válido para descargar.");
  }
  return runFullSync({
    direction: "download",
    includeFiles: Boolean(includeFiles),
    silent: false,
    year: parsed,
    includeBase: false,
  });
}
