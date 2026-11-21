"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Grid2X2, X } from "lucide-react";
import { PropertyImage } from "@/components/ui";

function getVideoEmbed(videoUrl: string): { type: "youtube" | "vimeo"; embedUrl: string; thumbnailUrl?: string } | null {
  const value = videoUrl.trim();
  if (!value) return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    if (!/^[\w-]{6,}$/.test(id ?? "")) return null;
    return {
      type: "youtube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    let id = url.searchParams.get("v");
    if (!id) {
      const parts = url.pathname.split("/").filter(Boolean);
      if (["embed", "shorts", "live"].includes(parts[0]) && parts[1]) id = parts[1];
      else if (parts[0] === "v" && parts[1]) id = parts[1];
    }
    if (!/^[\w-]{6,}$/.test(id ?? "")) return null;
    return {
      type: "youtube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    const id = host === "player.vimeo.com" ? parts.at(-1) : parts.find((part) => /^\d+$/.test(part));
    if (!id || !/^\d+$/.test(id)) return null;
    return { type: "vimeo", embedUrl: `https://player.vimeo.com/video/${id}` };
  }

  return null;
}

function VideoFacade({ videoUrl, title }: { videoUrl: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  const video = getVideoEmbed(videoUrl);
  if (!video) return null;

  if (playing) {
    return (
      <div className="aspect-video overflow-hidden rounded-3xl bg-black">
        <iframe
          src={`${video.embedUrl}?autoplay=1`}
          title={`Vídeo — ${title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-3xl bg-navy-950">
      {video.thumbnailUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={video.thumbnailUrl}
          alt={`Thumbnail do vídeo — ${title}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {!video.thumbnailUrl && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(184,151,90,0.35),transparent_30%),linear-gradient(135deg,#13213a,#09101f)]" />
      )}
      <div className="absolute inset-0 bg-black/20" />
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className="absolute inset-0 m-auto grid h-20 w-20 place-items-center rounded-full bg-white text-navy-950 shadow-2xl transition hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gold-400/60"
        aria-label={`Reproduzir vídeo — ${title}`}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-8 w-8" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </button>
    </div>
  );
}

export function PropertyGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const touchX = useRef<number | null>(null);
  const mobileTrack = useRef<HTMLDivElement>(null);
  const total = images.length;

  const close = useCallback(() => setActive(null), []);
  const go = useCallback(
    (dir: 1 | -1) => setActive((i) => (i === null ? i : (i + dir + total) % total)),
    [total],
  );
  const goToSlide = useCallback((index: number) => {
    const next = Math.max(0, Math.min(index, total - 1));
    const track = mobileTrack.current;
    if (!track) return;
    track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
    setSlide(next);
  }, [total]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [active, close, go]);

  if (total === 0) return null;

  const desktopImages = images.slice(0, 5);
  const desktopColumns = total === 1 ? "grid-cols-1 grid-rows-1" : total === 2 ? "grid-cols-2 grid-rows-1" : "grid-cols-4 grid-rows-2";
  const desktopTileClass = (index: number) => {
    if (total > 2 && index === 0) return "col-span-2 row-span-2";
    if (total === 3 && index > 0) return "col-span-2";
    if (total === 4 && index === 3) return "col-span-2";
    return "";
  };
  const desktopImageSizes = (index: number) => {
    if (total === 1) return "100vw";
    if (total === 2) return "50vw";
    if (index === 0 || total === 3 || (total === 4 && index === 3)) return "50vw";
    return "25vw";
  };

  return (
    <>
      <div className={`relative hidden h-[400px] ${desktopColumns} gap-2 overflow-hidden rounded-2xl md:grid lg:h-[460px] [@media(max-height:800px)]:!h-[400px]`}>
        {desktopImages.map((src, i) => (
          <button
            key={src + i}
            type="button"
            onClick={() => setActive(i)}
            className={`group relative min-h-0 overflow-hidden ${desktopTileClass(i)}`}
            aria-label={`Ampliar foto ${i + 1} de ${title}`}
          >
            <PropertyImage
              src={src}
              alt={`${title} — foto ${i + 1}`}
              sizes={desktopImageSizes(i)}
              eager={i === 0}
              className="object-cover transition-transform duration-[900ms] group-hover:scale-105"
            />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setActive(0)}
          className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2.5 text-[13px] font-semibold text-navy-900 shadow-lg backdrop-blur transition hover:bg-white"
        >
          <Grid2X2 className="h-4 w-4" />
          Mostrar todas as fotos ({total})
        </button>
      </div>

      <div className="relative md:hidden">
        <div
          ref={mobileTrack}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-2xl"
          onScroll={(e) => {
            const el = e.currentTarget;
            setSlide(Math.min(Math.round(el.scrollLeft / el.clientWidth), total - 1));
          }}
        >
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              className="relative aspect-[4/3] w-full shrink-0 snap-center"
              aria-label={`Ampliar foto ${i + 1} de ${title}`}
            >
              <PropertyImage
                src={src}
                alt={`${title} — foto ${i + 1}`}
                sizes="100vw"
                eager={i === 0}
                className="object-cover"
              />
            </button>
          ))}
        </div>
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          {Math.min(slide + 1, total)} / {total}
        </span>
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToSlide(slide - 1)}
              disabled={slide === 0}
              className="absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 disabled:opacity-40"
              aria-label="Foto anterior"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goToSlide(slide + 1)}
              disabled={slide >= total - 1}
              className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 disabled:opacity-40"
              aria-label="Próxima foto"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setActive(0)}
          className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-2 text-xs font-semibold text-navy-900 shadow-lg"
        >
          <Grid2X2 className="h-3.5 w-3.5" />
          Todas as fotos
        </button>
      </div>

      {active !== null &&
        createPortal(
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-navy-950 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Galeria de fotos — ${title}`}
        >
          <div className="flex items-center justify-between px-5 py-4 text-white">
            <p className="text-sm font-medium text-white/70">
              {active + 1} / {total}
            </p>
            <p className="hidden max-w-[60%] truncate font-serif text-lg sm:block">{title}</p>
            <button
              type="button"
              onClick={close}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/25 transition hover:bg-white hover:text-navy-900"
              aria-label="Fechar galeria"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative min-h-0 flex-1"
            onTouchStart={(e) => {
              touchX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <PropertyImage
              key={active}
              src={images[active]}
              alt={`${title} — foto ${active + 1}`}
              sizes="(min-width: 1280px) 1280px, 100vw"
              eager
              className="object-contain"
            />
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="absolute top-1/2 left-3 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white hover:text-navy-900 sm:left-6"
                  aria-label="Foto anterior"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="absolute top-1/2 right-3 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white hover:text-navy-900 sm:right-6"
                  aria-label="Próxima foto"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 py-4">
            {images.map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => setActive(i)}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg transition ${
                  i === active ? "ring-2 ring-gold-400" : "opacity-50 hover:opacity-100"
                }`}
                aria-label={`Ir para a foto ${i + 1}`}
              >
                <PropertyImage src={src} alt="" sizes="96px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

export function PropertyVideo({ videoUrl, title }: { videoUrl: string; title: string }) {
  return <VideoFacade videoUrl={videoUrl} title={title} />;
}
