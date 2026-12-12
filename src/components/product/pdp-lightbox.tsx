"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  images: string[];
  name: string;
  start: number;
  onClose: () => void;
  onChange: (index: number) => void;
}

const ZOOM = 2.5;

/**
 * Full-screen viewer, modelled on Ambrane's: light background, "2 / 5" counter,
 * zoom and close at the top, arrows at the sides, thumbnails along the bottom.
 * Click the picture (or the zoom button) to magnify; move the mouse or drag a
 * finger to look around while magnified.
 */
export function PdpLightbox({ images, name, start, onClose, onChange }: Props) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const frame = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const count = images.length;
  const index = Math.min(start, count - 1);

  const go = useCallback(
    (offset: number) => {
      setZoomed(false);
      onChange((index + offset + count) % count);
    },
    [count, index, onChange],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "ArrowRight") go(1);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [go, onClose]);

  const pointAt = (clientX: number, clientY: number) => {
    const box = frame.current?.getBoundingClientRect();
    if (!box) return;
    setOrigin({
      x: Math.min(100, Math.max(0, ((clientX - box.left) / box.width) * 100)),
      y: Math.min(100, Math.max(0, ((clientY - box.top) / box.height) * 100)),
    });
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={`${name} pictures`} className="fixed inset-0 z-[96] flex flex-col bg-white">
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <p className="text-sm text-ink-soft" aria-live="polite">
          {index + 1} / {count}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoomed((value) => !value)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-ink/5"
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
          >
            {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-ink/5"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        <div
          ref={frame}
          className={cn("absolute inset-0 overflow-hidden", zoomed ? "cursor-zoom-out" : "cursor-zoom-in")}
          onMouseMove={(event) => zoomed && pointAt(event.clientX, event.clientY)}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = { x: touch.clientX, y: touch.clientY };
            dragged.current = false;
          }}
          onTouchMove={(event) => {
            const touch = event.touches[0];
            dragged.current = true;
            if (zoomed) pointAt(touch.clientX, touch.clientY);
          }}
          onTouchEnd={(event) => {
            const from = touchStart.current;
            touchStart.current = null;
            if (!from || zoomed) return;
            const moved = event.changedTouches[0].clientX - from.x;
            if (Math.abs(moved) > 50) go(moved < 0 ? 1 : -1);
          }}
          onClick={(event) => {
            // A finger that moved was a swipe or a pan, not a tap.
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            pointAt(event.clientX, event.clientY);
            setZoomed((value) => !value);
          }}
        >
          <Image
            key={images[index]}
            src={images[index]}
            alt={name}
            fill
            sizes="100vw"
            quality={90}
            className="select-none object-contain transition-transform duration-200"
            style={{ transform: zoomed ? `scale(${ZOOM})` : "scale(1)", transformOrigin: `${origin.x}% ${origin.y}%` }}
            draggable={false}
          />
        </div>

        {count > 1 && !zoomed ? (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink/20 bg-white text-ink shadow-sm hover:bg-ink/5 md:flex"
              aria-label="Previous picture"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ink/20 bg-white text-ink shadow-sm hover:bg-ink/5 md:flex"
              aria-label="Next picture"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="flex shrink-0 justify-center gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none]">
          {images.map((image, i) => (
            <button
              key={`${image}-${i}`}
              type="button"
              onClick={() => {
                setZoomed(false);
                onChange(i);
              }}
              aria-label={`Show picture ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "relative h-14 w-14 shrink-0 overflow-hidden rounded-sm border bg-white md:h-16 md:w-16",
                i === index ? "border-accent" : "border-ink/10",
              )}
            >
              <Image src={image} alt="" fill sizes="64px" className="object-contain p-1" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
