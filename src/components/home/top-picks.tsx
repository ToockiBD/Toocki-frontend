"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Section } from "@/components/home/section";
import { TOP_PICKS, type TopPick } from "@/constants/top-picks";

/**
 * One card. The video plays silently on a loop only while it is on screen (saves
 * a phone's data and battery), and not at all for people who ask their device for
 * less motion. If there is no video, or it fails to load, the drawing stays.
 */
function PickCard({ pick }: { pick: TopPick }) {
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
    <Link href={pick.href} className="group w-[62%] shrink-0 snap-start overflow-hidden rounded-md bg-white no-underline sm:w-[44%] lg:w-auto">
      <span className={`relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-gradient-to-b ${pick.tone}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/art/${pick.art}.svg`} alt="" className="w-[88%]" />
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
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
      </span>
      <span className="block px-2 py-3 text-center">
        <span className="block truncate text-sm font-bold text-ink lg:text-base">{pick.headline}</span>
        <span className="block truncate text-sm text-ink-soft">{pick.name}</span>
      </span>
    </Link>
  );
}

/** The pick cards only, so another section can place them in its own layout. */
export function TopPicksGrid() {
  return (
    <div className="flex snap-x gap-3 overflow-x-auto [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:gap-4">
      {TOP_PICKS.map((pick) => (
        <PickCard key={pick.headline} pick={pick} />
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
