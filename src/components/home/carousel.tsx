"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const arrowClass =
  "flex h-9 w-9 items-center justify-center rounded-full border border-ink/40 text-ink transition-colors hover:bg-ink hover:text-white";

/**
 * Horizontal product track with a progress line, arrows and "Show All".
 *
 * `autoScroll` renders the children twice and drifts through one copy before
 * wrapping by exactly that copy's width, so the loop is seamless instead of
 * jumping back to the start. A hand scroll simply moves `scrollLeft`; when the
 * user stops interacting the drift continues from wherever they left it.
 * Pointer/focus/touch pauses it, hidden tabs stop it, and reduced-motion users
 * never get the animation.
 */
export function Carousel({
  href,
  children,
  autoScroll = false,
}: {
  href: string;
  children: ReactNode;
  autoScroll?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLDivElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const manualUntil = useRef(0);
  const [paused, setPaused] = useState(false);

  const updateProgress = () => {
    const element = track.current;
    if (!element) return;
    const loop = firstSet.current?.offsetWidth ?? 0;
    const ratio = loop > 0 ? (((element.scrollLeft % loop) + loop) % loop) / loop : 0;
    if (progressBar.current) progressBar.current.style.left = `${ratio * 60}%`;
  };

  useEffect(() => {
    if (!autoScroll) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = performance.now();

    const tick = (time: number) => {
      const delta = Math.min(time - last, 48);
      last = time;
      const element = track.current;

      if (element && !paused && !document.hidden && time >= manualUntil.current) {
        const range = element.scrollWidth - element.clientWidth;
        if (range > 0) {
          const loop = firstSet.current?.offsetWidth ?? 0;
          let next = element.scrollLeft + (delta / 16.67) * 0.75;
          // Wrap by one full set, not to zero: the second copy is identical,
          // so the eye sees no jump and a manual position is preserved.
          if (loop > 0 && next >= loop) next -= loop;
          element.scrollLeft = next;
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [autoScroll, paused]);

  const move = (direction: number) => {
    manualUntil.current = performance.now() + 2200;
    const element = track.current;
    element?.scrollBy({ left: direction * element.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div data-swipe-ignore="true">
      <div
        ref={track}
        onScroll={updateProgress}
        onPointerEnter={() => autoScroll && setPaused(true)}
        onPointerLeave={() => autoScroll && setPaused(false)}
        onFocusCapture={() => autoScroll && setPaused(true)}
        onBlurCapture={() => autoScroll && setPaused(false)}
        onTouchStart={() => autoScroll && setPaused(true)}
        onTouchEnd={() => autoScroll && setPaused(false)}
        style={{ scrollBehavior: "auto" }}
        className={cn(
          "flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          autoScroll ? "" : "snap-x gap-3 lg:gap-4",
        )}
      >
        {autoScroll ? (
          <>
            <div ref={firstSet} className="flex shrink-0 gap-3 lg:gap-4">
              {children}
            </div>
            <div aria-hidden="true" inert className="flex shrink-0 gap-3 lg:gap-4">
              {children}
            </div>
          </>
        ) : (
          children
        )}
      </div>
      <div className="mt-5 flex items-center gap-4">
        <div className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-ink/10">
          <div ref={progressBar} className="absolute inset-y-0 left-0 w-2/5 rounded-full bg-ink/40" />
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
