"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { PdpLightbox } from "@/components/product/pdp-lightbox";

interface Props {
  /** Already vetted with `isRenderableImageSrc` by the caller. */
  images: string[];
  name: string;
  badge?: string;
}

/**
 * Product gallery laid out like the reference: a large rounded square picture
 * on top and a horizontal row of square thumbnails underneath (phones and
 * laptops alike). Swipe changes the picture; tap opens the viewer; desktop
 * gets hover magnification.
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

  // Keep the chosen thumbnail inside its row without moving the page.
  useEffect(() => {
    const box = strip.current;
    const thumb = box?.children[selected] as HTMLElement | undefined;
    if (!box || !thumb) return;
    box.scrollTo({
      left: thumb.offsetLeft - (box.clientWidth - thumb.clientWidth) / 2,
      top: 0,
    });
  }, [selected]);

  return (
    <div className="flex min-w-0 flex-col gap-3" data-swipe-ignore="true">
      <div className="relative aspect-square w-full min-w-0 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-100">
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
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-contain p-2"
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
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-white">
            {badge}
          </span>
        ) : null}
      </div>

      {count > 1 ? (
        <div
          ref={strip}
          className="flex min-w-0 gap-2 overflow-x-auto p-1 [scrollbar-width:none]"
        >
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              className={cn(
                "relative aspect-square w-16 shrink-0 overflow-hidden rounded-xl bg-white ring-1 transition sm:w-[calc((100%-2rem)/5)]",
                selected === index
                  ? "ring-2 ring-accent"
                  : "ring-zinc-200 hover:ring-zinc-300",
              )}
              aria-label={`Show picture ${index + 1}`}
              aria-current={selected === index}
            >
              <Image src={image} alt="" fill sizes="120px" className="object-contain p-1" />
            </button>
          ))}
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
