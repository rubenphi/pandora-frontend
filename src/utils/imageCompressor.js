const VIDEO_EXTS = [".mp4", ".mkv", ".webm", ".mov", ".avi", ".m4v"];
const DEFAULT_MAX_VIDEO_MB = 25;

/**
 * Valida únicamente archivos de video (sin restringir PDFs, imágenes ni documentos).
 */
export function validateVideoBeforeUpload(file, maxMB = DEFAULT_MAX_VIDEO_MB) {
  if (!file) return { valid: true };
  const name = String(file.name || "").toLowerCase();
  const type = String(file.type || "").toLowerCase();
  const isVideo =
    type.startsWith("video/") || VIDEO_EXTS.some((ext) => name.endsWith(ext));

  if (!isVideo) return { valid: true };

  const maxBytes = maxMB * 1024 * 1024;
  if (file.size > maxBytes) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      message: `El video "${file.name}" pesa ${sizeMB} MB y supera el límite de ${maxMB} MB. Comprímelo antes de subirlo para que pueda verse sin internet sin saturar el almacenamiento.`,
    };
  }
  return { valid: true };
}

/**
 * Redimensiona y convierte a JPEG una imagen de captura de evidencia antes de subirla.
 * Si no es imagen (o es GIF), o si la compresión no reduce su tamaño, devuelve el original.
 */
export async function compressEvidenceImage(
  file,
  { maxDimension = 1280, quality = 0.78 } = {},
) {
  if (!file || !file.type || !file.type.startsWith("image/")) {
    return file;
  }
  if (file.type === "image/gif") {
    return file;
  }

  try {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = dataUrl;
    });

    let { width, height } = img;
    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    // Fondo blanco para PNGs con transparencia al convertir a JPEG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", quality),
    );
    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = String(file.name || "evidencia").replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch (_) {
    return file;
  }
}
