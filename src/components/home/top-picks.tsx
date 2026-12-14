"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Section } from "@/components/home/section";
import { TOP_PICKS, type TopPick } from "@/constants/top-picks";
import { cn } from "@/lib/utils";

/**
 * One card. The video plays silently on a loop only while it is on screen (saves
 * a phone's data and battery), and not at all for people who ask their device for
 * less motion. If there is no video, or it fails to load, the drawing stays.
 */
function PickCard({
  pick,
  duplicate = false,
  className,
}: {
  pick: TopPick;
  duplicate?: boolean;
  className?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const showVideo = Boolean(pick.video) && !failed;

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void element.play().catch(() => undefined);
        else element.pause();
      },
      { threshold: 0.4 },
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [showVideo]);

  return (
    <Link
      href={pick.href}
      aria-hidden={duplicate ? true : undefined}
      inert={duplicate ? true : undefined}
      className={cn(
        "group block shrink-0 overflow-hidden rounded-2xl bg-white no-underline shadow-[0_8px_26px_rgba(0,0,0,0.08)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_42px_rgba(0,0,0,0.16)]",
        className,
      )}
    >
      <span className={`relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-gradient-to-b ${pick.tone}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/art/${pick.art}.svg`}
          alt=""
          className="w-[88%] transition-transform duration-700 ease-out group-hover:scale-110"
        />
        {showVideo ? (
          <video
            ref={video}
            src={pick.video}
            poster={pick.poster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={pick.name}
            onError={() => setFailed(true)}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : null}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/10 opacity-70 transition-opacity duration-500 group-hover:opacity-100"
        />
      </span>
      <span className="flex items-center justify-between gap-3 px-3.5 py-3 sm:px-4">
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold text-ink lg:text-base">{pick.headline}</span>
          <span className="block truncate text-sm text-ink-soft">{pick.name}</span>
        </span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f4f4f4] text-ink transition-all duration-300 group-hover:bg-accent group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return isMobile;
}

/** Phone-only: slow auto-scroll that also lets the visitor swipe/scroll by hand. */
function MobileTopPicks() {
  const scroller = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const resumeTimer = useRef<number | null>(null);
  const loop = [...TOP_PICKS, ...TOP_PICKS];

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(now - last, 80);
      last = now;

      if (!paused.current) {
        const half = element.scrollWidth / 2;
        element.scrollLeft += delta * 0.032;
        if (half > 0 && element.scrollLeft >= half) {
          element.scrollLeft -= half;
        }
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(
    () => () => {
      if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    },
    [],
  );

  const pause = () => {
    paused.current = true;
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
  };

  const resume = () => {
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => {
      paused.current = false;
    }, 1400);
  };

  return (
    <div className="relative -mx-4 overflow-hidden">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-7 bg-gradient-to-r from-[#f8f8f8] to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-7 bg-gradient-to-l from-[#f8f8f8] to-transparent"
      />
      <div
        ref={scroller}
        data-swipe-ignore="true"
        onTouchStart={pause}
        onTouchEnd={resume}
        onPointerDown={pause}
        onPointerUp={resume}
        onPointerCancel={resume}
        onMouseDown={pause}
        onMouseUp={resume}
        onMouseLeave={resume}
        onFocus={pause}
        onBlur={resume}
        className="flex overflow-x-auto px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {loop.map((pick, index) => (
          <div key={`${pick.headline}-${index}`} className="shrink-0 pr-3">
            <PickCard
              pick={pick}
              duplicate={index >= TOP_PICKS.length}
              className="w-[64vw] max-w-[300px]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/** The pick cards: a static grid on tablet/desktop, a slow hand-scrollable marquee on phones. */
export function TopPicksGrid() {
  const isMobile = useIsMobile();

  if (isMobile) return <MobileTopPicks />;

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {TOP_PICKS.map((pick) => (
        <PickCard key={pick.headline} pick={pick} className="w-full" />
      ))}
    </div>
  );
}

export function TopPicks() {
  return (
    <Section title="Toocki's Top Picks">
      <TopPicksGrid />
    </Section>
  );
}
