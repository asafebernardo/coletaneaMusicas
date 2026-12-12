const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_BYTES = 8 * 1024 * 1024;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("logo_leitura"));
        return;
      }
      resolve(reader.result);
    };
    reader.onerror = () => reject(new Error("logo_leitura"));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("logo_invalida"));
    image.src = src;
  });
}

export async function prepareCommunityLogoDataUrl(file) {
  if (!file) throw new Error("logo_invalida");
  if (!ACCEPTED_TYPES.has(file.type)) throw new Error("logo_tipo");
  if (file.size > MAX_FILE_BYTES) throw new Error("logo_grande");
  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  if (!side) throw new Error("logo_invalida");
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("logo_preparar");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(
    image,
    (image.naturalWidth - side) / 2,
    (image.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return canvas.toDataURL("image/jpeg", 0.86);
}

export function messageForLogoError(error, t = (value) => value) {
  switch (error?.message) {
    case "logo_tipo":
      return t("Selecione uma imagem JPG, PNG ou WebP.");
    case "logo_grande":
      return t("A imagem deve ter no máximo 8 MB.");
    case "logo_leitura":
      return t("Não foi possível ler a imagem selecionada.");
    case "logo_preparar":
      return t("Não foi possível preparar a logo.");
    default:
      return t("A imagem selecionada é inválida.");
  }
}
