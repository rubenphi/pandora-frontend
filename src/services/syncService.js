import { reactive, computed } from "vue";
import axios from "axios";
import { tokenHeader } from "../globalService";

const DEFAULT_CLOUD_SYNC_URL =
  (process.env.VUE_APP_CLOUD_SYNC_URL || "https://pandora-backend-1020590110632.us-central1.run.app")
    .trim()
    .replace(/\/+$/, "");

const STORAGE_KEYS = {
  MODE: "pandora_sync_mode",
  LAN_ROLE: "pandora_lan_role",
  LAN_URL: "pandora_lan_server_url",
  CLOUD_URL: "pandora_cloud_server_url",
  LAST_SYNC: "pandora_last_sync_at",
};

export const syncState = reactive({
  mode: localStorage.getItem(STORAGE_KEYS.MODE) || "local", // 'local' | 'lan' | 'cloud'
  lanRole: localStorage.getItem(STORAGE_KEYS.LAN_ROLE) || "client", // 'client' | 'server'
  lanServerUrl: localStorage.getItem(STORAGE_KEYS.LAN_URL) || "",
  cloudServerUrl: localStorage.getItem(STORAGE_KEYS.CLOUD_URL) || DEFAULT_CLOUD_SYNC_URL,
  lastSyncAt: localStorage.getItem(STORAGE_KEYS.LAST_SYNC) || null,
  pendingOutboxCount: 0,
  pendingFilesCount: 0,
  isSyncing: false,
  progress: 0,
  currentStep: "",
  stepMessage: "",
  errorMessage: "",
  networkInfo: null,
  discoveredServers: [],
  isDiscovering: false,
});

export const syncStatusSummary = computed(() => {
  if (syncState.isSyncing) {
    return {
      code: "syncing",
      label: syncState.stepMessage || "Sincronizando...",
      color: "primary",
    };
  }
  if (syncState.mode === "local" || (syncState.mode === "lan" && syncState.lanRole === "server")) {
    return {
      code: "local",
      label: syncState.mode === "lan" ? "Servidor LAN activo" : "Solo local",
      color: "medium",
    };
  }
  const totalPending =
    (syncState.pendingOutboxCount || 0) + (syncState.pendingFilesCount || 0);
  if (totalPending > 0) {
    return {
      code: "pending",
      label: `Offline (${totalPending} pendientes)`,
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
      targetUrl: (syncState.cloudServerUrl || DEFAULT_CLOUD_SYNC_URL).trim().replace(/\/+$/, ""),
    };
  }
  return null;
}

export function saveSyncConfig({ mode, lanRole, lanServerUrl, cloudServerUrl }) {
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
}

export async function refreshSyncStatus() {
  try {
    if (!localStorage.getItem("token")) return null;
    const { data } = await axios.get("/api/sync/status", tokenHeader());
    syncState.pendingOutboxCount = data?.pendingOutboxCount || 0;
    syncState.pendingFilesCount = data?.pendingFilesCount || 0;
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
  const cleanUrl = String(url || "").trim().replace(/\/+$/, "");
  if (!cleanUrl) throw new Error("Ingresa una URL válida");
  const { data } = await axios.get(`${cleanUrl}/api/sync/info`, { timeout: 4500 });
  return data;
}

export async function runFullSync(options = {}) {
  const { direction = "both", includeFiles = true } = options;
  const target = getActiveSyncTarget();
  if (!target || !target.targetUrl) {
    throw new Error("Primero elige o escanea el dispositivo o servidor al que te vas a conectar.");
  }

  syncState.isSyncing = true;
  syncState.errorMessage = "";
  syncState.progress = 5;

  const steps = [];
  if (direction === "download" || direction === "both") {
    steps.push({ key: "pull", label: "Descargando notas y registros nuevos..." });
  }
  if (direction === "upload" || direction === "both") {
    steps.push({ key: "push", label: "Enviando tus notas y registros..." });
  }
  if (includeFiles) {
    if (direction === "upload" || direction === "both") {
      steps.push({ key: "upload_files", label: "Subiendo fotos y documentos adjuntos..." });
    }
    if (direction === "download" || direction === "both") {
      steps.push({ key: "download_files", label: "Descargando fotos y documentos..." });
    }
  }

  const totalSteps = Math.max(steps.length, 1);
  const results = {};
  try {
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      syncState.currentStep = s.key;
      syncState.stepMessage = s.label;
      const { data } = await axios.post(
        "/api/sync/client/step",
        {
          step: s.key,
          targetUrl: target.targetUrl,
          targetType: target.targetType,
        },
        tokenHeader(),
      );
      results[s.key] = data;
      syncState.progress = Math.round(((i + 1) / totalSteps) * 100);
    }

    syncState.currentStep = "done";
    syncState.stepMessage = "¡Todo quedó al día!";
    const nowIso = new Date().toISOString();
    syncState.lastSyncAt = nowIso;
    localStorage.setItem(STORAGE_KEYS.LAST_SYNC, nowIso);
    await refreshSyncStatus();
    return results;
  } catch (err) {
    syncState.currentStep = "error";
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      "No se pudo completar la conexión. Verifica que el otro equipo o internet estén disponibles.";
    syncState.errorMessage = msg;
    syncState.stepMessage = msg;
    throw err;
  } finally {
    syncState.isSyncing = false;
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
