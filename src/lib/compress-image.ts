"use client";

function loadWithObjectUrl(file: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não foi possível decodificar a imagem."));
    image.src = url;
  }).finally(() => URL.revokeObjectURL(url));
}

export async function compressImage(file: File): Promise<File> {
  let source: Blob = file;

  const heic = /\.(heic|heif)$/i.test(file.name) ||
    file.type === "image/heic" ||
    file.type === "image/heif";

  if (heic) {
    try {
      const { default: heic2any } = await import("heic2any");
      const converted = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality: 0.82,
      });
      source = Array.isArray(converted) ? converted[0] : converted;
    } catch {
      // A tentativa abaixo continua usando a decodificação nativa do navegador.
    }
  }

  let image: HTMLImageElement;
  try {
    image = await loadWithObjectUrl(source);
  } catch (error) {
    if (heic && source === file) {
      throw new Error("Não foi possível abrir esta foto HEIC. Converta-a para JPG no iPhone e tente novamente.");
    }
    throw error;
  }

  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height) throw new Error("Não foi possível obter o tamanho da foto.");

  const scale = Math.min(1, 1600 / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Seu navegador não conseguiu preparar a foto.");
  context.drawImage(image, 0, 0, targetWidth, targetHeight);

  let blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.82),
  );
  let contentType = "image/webp";
  let extension = "webp";

  if (!blob) {
    blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82),
    );
    contentType = "image/jpeg";
    extension = "jpg";
  }
  if (!blob) throw new Error("Não foi possível otimizar a foto.");

  const baseName = file.name.replace(/\.[^.]+$/, "") || "foto";
  return new File([blob], `${baseName}.${extension}`, {
    type: contentType,
    lastModified: file.lastModified,
  });
}
