const basePrefix = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");

export function getProjectionImageUrl(file) {
  const safe = String(file ?? "").trim();
  if (!safe) return "";
  return `${basePrefix}/data/projecoes/${encodeURIComponent(safe)}`;
}

async function request(path, options = {}) {
  const response = await fetch(`${basePrefix}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "erro_interno");
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function listProjectionImages() {
  const data = await request("/api/projection-images");
  return Array.isArray(data?.images) ? data.images : [];
}

export async function saveProjectionImage(dataUrl) {
  return request("/api/projection-images", {
    method: "POST",
    body: JSON.stringify({ dataUrl }),
  });
}

export function fileToJpegDataUrl(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const maxSide = 1600;
      const width = image.naturalWidth || 1;
      const height = image.naturalHeight || 1;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(url);
        reject(new Error("imagem_invalida"));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("imagem_invalida"));
    };
    image.src = url;
  });
}
