import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Photo = { url: string; caption: string | null };

export function PhotoLightbox({
  open,
  onOpenChange,
  photos,
  active,
  onActive,
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photos: Photo[];
  active: number;
  onActive: (index: number) => void;
  title: string;
}) {
  const touchX = useRef<number | null>(null);
  const photo = photos[active];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
      if (e.key === "ArrowRight" && photos.length > 1) onActive((active + 1) % photos.length);
      if (e.key === "ArrowLeft" && photos.length > 1) onActive((active + photos.length - 1) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, active, photos.length, onActive, onOpenChange]);

  if (!open || !photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-photo-overlay/95 text-photo-foreground"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={() => onOpenChange(false)}
    >
      <div className="flex items-center justify-between px-4 py-3 sm:px-6" onClick={(e) => e.stopPropagation()}>
        <p className="text-sm">
          {title} · {active + 1}/{photos.length}
        </p>
        <Button type="button" size="icon" variant="ghost" className="text-photo-foreground" onClick={() => onOpenChange(false)}>
          <X />
        </Button>
      </div>
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-8"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchX.current = e.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          const end = e.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start == null || end == null || photos.length < 2) return;
          const delta = end - start;
          if (Math.abs(delta) < 50) return;
          if (delta < 0) onActive((active + 1) % photos.length);
          else onActive((active + photos.length - 1) % photos.length);
        }}
      >
        <img
          src={photo.url}
          alt={photo.caption ?? title}
          className="max-h-[78svh] w-full max-w-5xl object-contain select-none"
          draggable={false}
        />
        {photos.length > 1 && (
          <>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="absolute left-3 top-1/2 hidden -translate-y-1/2 sm:inline-flex"
              onClick={() => onActive((active + photos.length - 1) % photos.length)}
            >
              <ChevronLeft />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="absolute right-3 top-1/2 hidden -translate-y-1/2 sm:inline-flex"
              onClick={() => onActive((active + 1) % photos.length)}
            >
              <ChevronRight />
            </Button>
          </>
        )}
      </div>
      <p className="pb-4 text-center text-xs text-photo-foreground/70 sm:hidden">Deslize para ver mais fotografias</p>
    </div>
  );
}
