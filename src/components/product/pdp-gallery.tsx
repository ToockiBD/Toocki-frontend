"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { PdpLightbox } from "@/components/product/pdp-lightbox";

interface Props {
  /** Already vetted with `isRenderableImageSrc` by the caller. */
  images: string[];
  name: string;
  badge?: string;
}

const arrowClass =
  "absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-ink/70 bg-white text-ink md:flex";

/**
 * Ambrane-style gallery: thumbnails down the left on a laptop, in a row under the
 * picture on tablet and phone. Swipe the picture on touch screens.
 */
export function PdpGallery({ images, name, badge }: Props) {
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const swiped = useRef(false);
  // Laptop only: the picture is magnified under the mouse, like Ambrane's hover zoom.
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const count = images.length;
  const current = images[selected] ?? images[0];
  const step = (offset: number) => count && setSelected((i) => (i + offset + count) % count);

  // Keep the chosen thumbnail inside its strip without moving the page.
  useEffect(() => {
    const box = strip.current;
    const thumb = box?.children[selected] as HTMLElement | undefined;
    if (!box || !thumb) return;
    box.scrollTo({
      left: thumb.offsetLeft - (box.clientWidth - thumb.clientWidth) / 2,
      top: thumb.offsetTop - (box.clientHeight - thumb.clientHeight) / 2,
    });
  }, [selected]);

  return (
    <div className="flex min-w-0 flex-col gap-3 lg:flex-row-reverse lg:gap-3" data-swipe-ignore="true">
      <div className="relative aspect-square w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-white lg:flex-1 lg:self-start">
        {current ? (
          <button
            type="button"
            onClick={() => {
              if (!swiped.current) setZoomed(true);
              swiped.current = false;
            }}
            onTouchStart={(event) => {
              touchX.current = event.touches[0].clientX;
              swiped.current = false;
            }}
            onTouchEnd={(event) => {
              if (touchX.current === null) return;
              const moved = event.changedTouches[0].clientX - touchX.current;
              touchX.current = null;
              if (Math.abs(moved) < 40) return;
              swiped.current = true;
              step(moved < 0 ? 1 : -1);
            }}
            onMouseMove={(event) => {
              if (!window.matchMedia("(hover: hover) and (min-width: 1024px)").matches) return;
              const box = event.currentTarget.getBoundingClientRect();
              setLens({
                x: ((event.clientX - box.left) / box.width) * 100,
                y: ((event.clientY - box.top) / box.height) * 100,
              });
            }}
            onMouseLeave={() => setLens(null)}
            className="absolute inset-0 cursor-zoom-in touch-pan-y"
            aria-label="Open picture viewer"
          >
            <Image
              src={current}
              alt={name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 55vw"
              className="object-contain"
            />
            {lens ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-white bg-no-repeat"
                style={{
                  backgroundImage: `url("${current}")`,
                  backgroundSize: "auto 220%",
                  backgroundPosition: `${lens.x}% ${lens.y}%`,
                }}
              />
            ) : null}
          </button>
        ) : (
          <div role="img" aria-label={name} className="flex h-full items-center justify-center text-ink/25">
            <ImageIcon className="h-12 w-12" />
          </div>
        )}
        {badge ? (
          <span className="pointer-events-none absolute left-3 top-3 rounded bg-accent px-2.5 py-1 text-xs font-semibold text-white">
            {badge}
          </span>
        ) : null}
        {count > 1 ? (
          <>
            <button type="button" onClick={() => step(-1)} className={cn(arrowClass, "left-4")} aria-label="Previous picture">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => step(1)} className={cn(arrowClass, "right-4")} aria-label="Next picture">
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="min-w-0 lg:relative lg:w-20 lg:shrink-0">
        <div className="flex min-w-0 items-center gap-1 lg:absolute lg:inset-0 lg:flex-col">
          <button type="button" onClick={() => step(-1)} className="shrink-0 p-1 lg:hidden" aria-label="Previous picture">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div
            ref={strip}
            className="relative flex min-w-0 flex-1 gap-2 overflow-x-auto [scrollbar-width:none] lg:min-h-0 lg:w-full lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden"
          >
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setSelected(index)}
                className={cn(
                  "relative aspect-square w-14 shrink-0 overflow-hidden rounded-xl border bg-white md:w-16 lg:w-full",
                  selected === index ? "border-accent" : "border-transparent",
                )}
                aria-label={`Show picture ${index + 1}`}
                aria-current={selected === index}
              >
                <Image src={image} alt="" fill sizes="80px" className="object-contain p-1" />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => step(1)} className="shrink-0 p-1 lg:hidden" aria-label="Next picture">
            <ChevronRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => step(1)} className="hidden shrink-0 p-1 lg:block" aria-label="Next picture">
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
        </div>
      ) : null}

      {zoomed && current ? (
        <PdpLightbox
          images={images}
          name={name}
          start={selected}
          onChange={setSelected}
          onClose={() => setZoomed(false)}
        />
      ) : null}
    </div>
  );
}
