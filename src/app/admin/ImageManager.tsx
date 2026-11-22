"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { compressImage } from "@/lib/compress-image";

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
        setError("");
        const res = await fetch("/api/upload", { method: "POST", body });
        const contentType = res.headers.get("content-type") ?? "";
        if (!contentType.includes("application/json")) {
          throw new Error("Não foi possível enviar a foto. Atualize a página e tente novamente.");
        }
        const json = (await res.json()) as { url?: string; ok?: boolean; error?: string };
        if (!res.ok || (!json.url && !json.ok)) throw new Error(json.error ?? "Falha no envio.");
        const uploaded = json.url;
        if (!uploaded) throw new Error("O servidor não retornou o endereço da foto.");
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

      <div className="mt-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? "Otimizando e enviando fotos..." : "Enviar fotos"}
          <input
            type="file"
            accept="image/*,.heic,.heif"
            multiple
            className="sr-only"
            onChange={(e) => {
              upload(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <div className="flex min-w-0 flex-col gap-2 sm:flex-1 sm:flex-row">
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
          <button type="button" onClick={addUrl} className="w-full shrink-0 rounded-xl border border-navy-900/20 px-4 py-2.5 text-sm font-semibold hover:bg-white sm:w-auto">
            Adicionar
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs text-navy-400">A primeira foto é a capa. Aceita fotos direto do celular: JPG, PNG, WebP, AVIF e HEIC do iPhone. Até 8 MB por foto.</p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
