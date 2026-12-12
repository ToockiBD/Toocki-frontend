"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

const arrowClass =
  "flex h-9 w-9 items-center justify-center rounded-full border border-ink/40 text-ink transition-colors hover:bg-ink hover:text-white";

/** Horizontal product track with a progress line, arrows and "Show All". */
export function Carousel({ href, children }: { href: string; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const move = (direction: number) => {
    const element = track.current;
    element?.scrollBy({ left: direction * element.clientWidth * 0.8, behavior: "smooth" });
  };

  const onScroll = () => {
    const element = track.current;
    if (!element) return;
    const range = element.scrollWidth - element.clientWidth;
    setProgress(range > 0 ? element.scrollLeft / range : 0);
  };

  return (
    <div>
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x gap-3 overflow-x-auto [scrollbar-width:none] lg:gap-4 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div className="mt-5 flex items-center gap-4">
        <div className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-ink/10">
          <div className="absolute inset-y-0 w-2/5 rounded-full bg-ink/40" style={{ left: `${progress * 60}%` }} />
        </div>
        <button type="button" onClick={() => move(-1)} className={arrowClass} aria-label="Scroll left">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => move(1)} className={arrowClass} aria-label="Scroll right">
          <ArrowRight className="h-4 w-4" />
        </button>
        <Link href={href} className="rounded-md border border-ink px-4 py-2 text-sm font-semibold text-ink no-underline hover:bg-ink hover:text-white">
          Show All
        </Link>
      </div>
    </div>
  );
}
