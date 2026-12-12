"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ANNOUNCEMENT_TEXT } from "@/constants/site";
import { AnnouncementContacts, PromoText } from "@/components/layout/announcement-extras";
import { safeHref } from "@/lib/safe-href";
import { cn } from "@/lib/utils";
import { useAnnouncementBar } from "@/hooks/use-announcement-bar";
import type { AnnouncementBar } from "@/types/announcement";

/**
 * Last resort: rendered only when neither the server render nor the browser's own
 * request produced a campaign. It is not a loading stand-in, so a live campaign
 * is never preceded by this message.
 *
 * The message is an offer, so its coupon has to exist (see ANNOUNCEMENT_TEXT).
 */
const FALLBACK: AnnouncementBar = {
  enabled: true,
  messages: [{ text: ANNOUNCEMENT_TEXT }],
  animation: "slide",
  direction: "rtl",
  background: "solid",
  backgroundColor: "#000000",
  textColor: "#FFFFFF",
  intervalSeconds: 4,
  speedSeconds: 18,
};

/** Second stop of the animated colour flow (brand accent-dark) */
const GRADIENT_ACCENT = "#E45377";

/**
 * Bar colours come from the admin settings.
 * - `solid`    flat colour
 * - `sheen`    a colourful light band sweeping over the flat colour
 * - `gradient` the whole background flowing between two colours
 */
function buildBarStyle(
  background: AnnouncementBar["background"],
  backgroundColor: string,
  textColor: string,
  speedSeconds: number,
  direction: AnnouncementBar["direction"],
): CSSProperties {
  const base: CSSProperties = { color: textColor, backgroundColor };
  // Sweep in the same direction the ticker text travels
  const reverse = direction === "rtl" ? " reverse" : "";

  if (background === "sheen") {
    return {
      ...base,
      backgroundImage: `linear-gradient(100deg, transparent 44%, rgba(255,255,255,0.32) 49%, rgba(255,225,229,0.8) 52%, rgba(255,255,255,0.28) 56%, transparent 62%), linear-gradient(${backgroundColor}, ${backgroundColor})`,
      backgroundSize: "260% 100%, 100% 100%",
      backgroundRepeat: "no-repeat, no-repeat",
      animation: `announcement-sheen ${speedSeconds}s linear infinite${reverse}`,
    };
  }

  if (background === "gradient") {
    return {
      ...base,
      backgroundImage: `linear-gradient(90deg, ${backgroundColor}, ${GRADIENT_ACCENT}, ${backgroundColor}, ${GRADIENT_ACCENT}, ${backgroundColor})`,
      backgroundSize: "300% 100%",
      animation: `announcement-gradient ${speedSeconds}s linear infinite${reverse}`,
    };
  }

  return base;
}

/** Phone: messages only. Tablet: contacts beside them. Laptop: messages centred on the page. */
const barClass =
  "text-xs font-medium tracking-wide min-[720px]:grid min-[720px]:h-9 min-[720px]:grid-cols-[minmax(0,1fr)_auto] lg:h-[47px] lg:grid-cols-[1fr_clamp(20rem,100vw_-_46rem,40rem)_1fr] lg:text-sm";

const clamp = (value: number, min: number, max: number, fallback: number) =>
  Number.isFinite(value) ? Math.min(Math.max(value, min), max) : fallback;

function MessageText({ text, url }: { text: string; url?: string }) {
  const href = safeHref(url);

  // No link when no URL was supplied, or when the stored URL is outside the
  // allowlist (P1.4 Block B) — `javascript:` values may predate the API fix.
  // The message still reads, it is just not clickable.
  if (!href) {
    return <PromoText text={text} copyable />;
  }

  return (
    <Link
      href={href}
      className="underline underline-offset-2 transition-opacity hover:opacity-80"
    >
      <PromoText text={text} copyable={false} />
    </Link>
  );
}

export function AnnouncementBar({ initial }: { initial?: AnnouncementBar | null }) {
  const { data } = useAnnouncementBar();

  // The precedence is the whole reason this component takes a prop:
  //
  //   `undefined` from the query means "still loading, or the request failed", so
  //   the server's answer stands in — that is what the first paint uses, and it is
  //   already correct because the same value was rendered into the HTML. Only when
  //   the server could not answer either does the built-in fallback appear.
  //
  //   `null` means the API answered "no campaign is published". That is a real
  //   answer, not a missing one: it must not resurrect a campaign the server happened
  //   to render minutes ago, so it goes to the built-in messages rather than to
  //   `initial`.
  const config = data === undefined ? (initial ?? FALLBACK) : (data ?? FALLBACK);
  const [rotation, setRotation] = useState({ active: 0, previous: null as number | null });

  const messages = config.enabled ? config.messages : [];
  const animation = config.animation ?? "slide";
  const direction = config.direction ?? "rtl";
  const isMarquee = animation === "marquee";
  const intervalMs = clamp(config.intervalSeconds ?? 4, 2, 60, 4) * 1000;
  const speed = clamp(config.speedSeconds ?? 18, 6, 60, 18);
  const rotating = !isMarquee && messages.length > 1;

  const backgroundColor = config.backgroundColor || FALLBACK.backgroundColor;
  const textColor = config.textColor || FALLBACK.textColor;
  const barStyle = buildBarStyle(
    config.background,
    backgroundColor,
    textColor,
    speed,
    direction,
  );

  // Restart the rotation whenever the message list or mode changes.
  useEffect(() => {
    setRotation({ active: 0, previous: null });
  }, [messages.length, animation]);

  useEffect(() => {
    if (!rotating) return;

    const timer = window.setInterval(() => {
      setRotation((current) => ({
        active: (current.active + 1) % messages.length,
        previous: current.active,
      }));
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [rotating, intervalMs, messages.length]);

  if (!config.enabled || messages.length === 0) {
    return null;
  }

  if (isMarquee) {
    const renderCopy = (copyIndex: number) => (
      <div
        key={copyIndex}
        // Each copy fills the bar (and grows when the messages are longer), so the
        // -50% travel is always exactly one copy → seamless, never an empty gap.
        aria-hidden={copyIndex > 0}
        className="flex min-w-[100vw] shrink-0 items-center justify-around"
      >
        {messages.map((message, index) => (
          <span
            key={`${message.text}-${index}`}
            className="whitespace-nowrap px-5"
          >
            <MessageText text={message.text} url={message.url} />
          </span>
        ))}
      </div>
    );

    return (
      <div role="region" aria-label="Store announcements" className={barClass} style={barStyle}>
        <div className="relative h-9 min-w-0 overflow-hidden min-[720px]:h-full lg:col-start-2">
          <div
            className={cn(
              "flex h-full w-max items-center will-change-transform hover:[animation-play-state:paused] motion-reduce:animate-none",
              direction === "ltr"
                ? "animate-[announcement-marquee-reverse_linear_infinite]"
                : "animate-[announcement-marquee_linear_infinite]",
            )}
            style={{ animationDuration: `${speed}s` }}
          >
            {renderCopy(0)}
            {renderCopy(1)}
          </div>
        </div>
        <AnnouncementContacts />
      </div>
    );
  }

  const enterOffset = direction === "ltr" ? -28 : 28;

  return (
    <div role="region" aria-label="Store announcements" className={barClass} style={barStyle}>
      <div className="relative h-9 min-w-0 overflow-hidden min-[720px]:h-full lg:col-start-2">
        {messages.map((message, index) => {
          const isActive = index === rotation.active;
          const isLeaving = index === rotation.previous;
          const offset = isActive ? 0 : isLeaving ? -enterOffset : enterOffset;

          return (
            <div
              key={`${message.text}-${index}`}
              aria-hidden={!isActive}
              className={cn(
                "absolute inset-0 flex items-center justify-center px-3 text-center ease-out",
                animation === "fade"
                  ? "transition-opacity duration-500"
                  : "transition-[transform,opacity] duration-500",
                isActive ? "opacity-100" : "pointer-events-none opacity-0",
              )}
              style={animation === "slide" ? { transform: `translateX(${offset}px)` } : undefined}
            >
              <MessageText text={message.text} url={message.url} />
            </div>
          );
        })}
      </div>
      <AnnouncementContacts />
    </div>
  );
}
