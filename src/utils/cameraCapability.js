import { Capacitor } from "@capacitor/core";

/**
 * Determina si el entorno actual admite captura con cámara web en tiempo real.
 * Retorna true si:
 * 1. Es una aplicación móvil nativa (Android / iOS con Capacitor).
 * 2. Es un navegador en el dispositivo principal (localhost / 127.0.0.1 / ::1).
 * 3. Es un navegador en un contexto seguro que además dispone de navigator.mediaDevices.getUserMedia.
 */
export function isCameraAvailable() {
  if (typeof window === "undefined") return false;

  try {
    if (Capacitor && typeof Capacitor.isNativePlatform === "function" && Capacitor.isNativePlatform()) {
      return true;
    }
  } catch (e) {
    // fallback si Capacitor no está listo
  }

  const hostname = window.location.hostname;
  const isLocalhost =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1";

  const isSecure = window.isSecureContext || isLocalhost || window.location.protocol === "https:";
  const hasMediaDevices = Boolean(
    navigator &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === "function"
  );

  return Boolean(isSecure && hasMediaDevices);
}

export const CAMERA_UNAVAILABLE_MESSAGE =
  "Esta opción solo está disponible desde el dispositivo principal o desde la app móvil.";

export const CAMERA_UNAVAILABLE_BADGE =
  "Dispositivo principal / App móvil";
