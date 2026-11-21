"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react";

async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Não foi possível abrir a imagem."));
      img.src = bitmapUrl;
    });

    const targetWidth = Math.min(image.naturalWidth, 1600);
    if (targetWidth < 1) return file;
    const scale = targetWidth / image.naturalWidth;
    const targetHeight = Math.round(image.naturalHeight * scale);

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(image, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82),
    );
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "imagem";
    return new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: file.lastModified,
    });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export function ImageManager({ initial }: { initial: string[] }) {
  const [images, setImages] = useState<string[]>(initial);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    for (const file of Array.from(files)) {
      const compressed = await compressImage(file);
      const body = new FormData();
      body.append("file", compressed);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        const json = (await res.json()) as { ok: boolean; url?: string; error?: string };
        if (!res.ok || !json.ok || !json.url) throw new Error(json.error ?? "Falha no envio.");
        const uploaded = json.url;
        setImages((prev) => [...prev, uploaded]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Falha no envio da imagem.");
      }
    }
    setBusy(false);
  }

  function addUrl() {
    const value = url.trim();
    if (!value) return;
    if (!/^https?:\/\//i.test(value) && !value.startsWith("/")) {
      setError("Use um endereço iniciado por https:// ou um caminho como /images/foto.jpg");
      return;
    }
    setError("");
    setImages((prev) => [...prev, value]);
    setUrl("");
  }

  function move(index: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div>
      {images.map((src) => (
        <input key={src} type="hidden" name="images" value={src} />
      ))}

      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((src, i) => (
            <li key={src + i} className="overflow-hidden rounded-xl bg-white ring-1 ring-navy-900/10">
              <div className="relative aspect-[4/3] bg-navy-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
                {i === 0 && (
                  <span className="absolute top-2 left-2 rounded-full bg-gold-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-navy-950">
                    Capa
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between p-2">
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-lg p-1.5 hover:bg-mist disabled:opacity-30" aria-label="Mover para a esquerda">
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} className="rounded-lg p-1.5 hover:bg-mist disabled:opacity-30" aria-label="Mover para a direita">
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                  className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  aria-label="Remover foto"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? "Enviando..." : "Enviar fotos"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            className="sr-only"
            onChange={(e) => {
              upload(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <div className="flex flex-1 gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
            placeholder="ou cole o endereço (URL) de uma foto"
            className="min-w-0 flex-1 rounded-xl border border-navy-900/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-gold-500"
          />
          <button type="button" onClick={addUrl} className="rounded-xl border border-navy-900/20 px-4 py-2.5 text-sm font-semibold hover:bg-white">
            Adicionar
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs text-navy-400">A primeira foto é a capa. JPG, PNG, WebP ou AVIF até 8 MB.</p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
