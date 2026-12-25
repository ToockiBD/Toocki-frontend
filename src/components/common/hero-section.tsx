"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { safeHref } from "@/lib/safe-href";
import { isRenderableImageSrc } from "@/lib/safe-image-src";
import { useHeroSlides } from "@/hooks/use-hero-slides";

type HeroSlideView = {
  id: string;
  imageUrl: string;
  targetUrl: string;
  altText?: string;
};

/**
 * Shown while the request is in flight and whenever it fails or returns nothing.
 * Coded panels (empty `imageUrl`) until real banners are uploaded in the admin.
 */
type CodedSlide = HeroSlideView & { title?: string; text?: string; art?: string; tone?: string; light?: boolean };

const FALLBACK_SLIDES: CodedSlide[] = [
  { id: "fallback-1", imageUrl: "", targetUrl: "/shop?category=power-banks", title: "Power Banks", text: "Keep your phone charged away from home.", art: "hero-power-banks", tone: "from-[#071a45] via-[#12337a] to-[#2f66c8]" },
  { id: "fallback-2", imageUrl: "", targetUrl: "/shop?category=chargers", title: "Wall Chargers", text: "For your phone and tablet, at home or at work.", art: "hero-chargers", tone: "from-[#dfe6ee] via-[#f4f6f9] to-[#ffffff]", light: true },
  { id: "fallback-3", imageUrl: "", targetUrl: "/shop?category=cables", title: "Charging Cables", text: "Braided cables for charging and data.", art: "hero-cables", tone: "from-[#fbe3d3] via-[#fdf1e8] to-[#fffaf6]", light: true },
  { id: "fallback-4", imageUrl: "", targetUrl: "/shop?category=wireless-chargers", title: "Wireless Chargers", text: "Put your phone down and it charges. No cable.", art: "hero-wireless", tone: "from-[#0e0f13] via-[#1d1e26] to-[#3a2417]" },
];

const IMAGEKIT_HOST = "ik.imagekit.io";

/**
 * Appends an ImageKit transformation to an ImageKit URL.
 *
 * `w-1600` matches the widest the banner is ever painted (the container is capped
 * at 1440px plus padding), `q-85` is visually lossless for photography, and
 * `f-auto` lets ImageKit serve AVIF/WebP where the browser accepts it — so the
 * 2103px original is not shipped to a phone.
 *
 * A URL that already carries a `tr=` is left alone: the admin may have chosen
 * their own crop, and overriding it would silently change their artwork.
 */
function posterSrc(imageUrl: string): string {
  if (!imageUrl.includes(IMAGEKIT_HOST) || /[?&]tr=/.test(imageUrl)) {
    return imageUrl;
  }

  return `${imageUrl}${imageUrl.includes("?") ? "&" : "?"}tr=w-1600,q-85,f-auto`;
}

/** An absolute link leaves the site, so it opens in a new tab with `noopener`. */
function isExternalHref(targetUrl: string): boolean {
  return targetUrl.startsWith("http://") || targetUrl.startsWith("https://");
}

/**
 * The poster itself.
 *
 * A plain `<img>` rather than `next/image`: the URL is pasted by an admin and can
 * point at any host, while `next/image` refuses anything missing from
 * `images.remotePatterns`. `object-cover` keeps the pre-designed artwork filling
 * the fixed-ratio frame at every width.
 */
function SlidePoster({ slide, priority }: { slide: HeroSlideView; priority: boolean }) {
  // `imageUrl` is stored data, so it is rendered only if the shared guard accepts
  // it — the same rule every other stored image follows (`lib/safe-image-src.ts`).
  // An unusable value leaves the frame as a plain panel instead of a broken image.
  if (!isRenderableImageSrc(slide.imageUrl)) {
    const { title, text, art, tone, light } = slide as CodedSlide;

    return (
      <div className={`flex h-full w-full flex-col items-center bg-gradient-to-br px-5 pt-6 text-center sm:pt-10 lg:flex-row lg:justify-between lg:px-[7%] lg:pt-0 lg:text-left ${tone ?? "from-ink to-accent"} ${light ? "text-ink" : "text-white"}`}>
        <div className="flex flex-col items-center gap-1.5 sm:gap-3 lg:items-start lg:gap-4">
          {title ? <span className="text-[28px] font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">{title}</span> : null}
          {text ? <span className={`text-sm sm:text-lg lg:text-2xl ${light ? "text-ink-soft" : "text-white/80"}`}>{text}</span> : null}
          {title ? <span className={`mt-1 rounded-full px-5 py-2 text-xs font-bold sm:text-sm lg:mt-4 lg:px-8 lg:py-3 ${light ? "bg-ink text-white" : "bg-white text-ink"}`}>Shop Now</span> : null}
        </div>
        {art ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/art/${art}.svg`} alt="" className="min-h-0 w-full flex-1 object-contain pb-9 pt-2 lg:h-full lg:w-[55%] lg:flex-none lg:py-5" />
        ) : null}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={posterSrc(slide.imageUrl)}
      alt={slide.altText?.trim() || "Toocki promotion"}
      className="h-full w-full object-cover"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}

export function HeroSection() {
  const { slides: fetchedSlides, isLoading } = useHeroSlides();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);

  const slides: HeroSlideView[] =
    !isLoading && fetchedSlides.length > 0
      ? fetchedSlides.map((slide) => ({
          id: slide.id,
          imageUrl: slide.imageUrl,
          targetUrl: slide.targetUrl,
          altText: slide.altText,
        }))
      : FALLBACK_SLIDES;

  // A shorter list (or a different first slide) can leave the index past the end
  // after a refetch, which would render an empty frame. Clamped during render
  // rather than in an effect, so nothing is written back just to fix a read.
  const activeIndex = current < slides.length ? current : 0;

  const goTo = useCallback((index: number) => {
    setCurrent(index);
  }, []);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, paused, slides.length, current]);

  return (
    <section
      className="relative w-full"
      data-swipe-ignore="true"
      aria-roledescription="carousel"
      aria-label="Featured promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div>
        <div
          className="relative mx-[7px] aspect-[1.87] overflow-hidden rounded-[6px] border border-[#dfe5ed] bg-white sm:mx-0 sm:aspect-[32/25] lg:aspect-[27/10]"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const distance = event.changedTouches[0].clientX - touchStart.current;
            touchStart.current = null;
            if (Math.abs(distance) > 50) (distance < 0 ? next : prev)();
          }}
        >
          <div
            className="flex h-full transition-transform duration-700 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
          {slides.map((slide, i) => {
            const label = `${slide.altText?.trim() || "Promotion"} — shop now`;
            // Stored destination, so it goes through the href guard: an unsafe or
            // missing value sends the visitor to the shop instead of becoming an
            // anchor that a `javascript:` string could occupy.
            const targetHref = safeHref(slide.targetUrl) ?? "/shop";
            const linkClass =
              "absolute inset-0 block focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent";

            return (
              <div
                key={slide.id}
                className="relative h-full w-full shrink-0"
                aria-hidden={i === activeIndex ? undefined : true}
                inert={i === activeIndex ? undefined : true}
              >
                {/*
                  No CTA overlay: each poster is finished artwork carrying its own
                  headline and button, so the whole banner is the link. Absolute
                  targets open in a new tab; site paths stay client-side.
                */}
                {isExternalHref(targetHref) ? (
                  <a
                    href={targetHref}
                    className={linkClass}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <SlidePoster slide={slide} priority={i === 0} />
                  </a>
                ) : (
                  <Link href={targetHref} className={linkClass} aria-label={label}>
                    <SlidePoster slide={slide} priority={i === 0} />
                  </Link>
                )}
              </div>
            );
          })}
          </div>

          {slides.length > 1 ? (
            <>
              <div className="absolute bottom-1 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-2">
                {slides.map((slide, i) => (
                  <button
                    key={`dot-${slide.id}`}
                    onClick={() => goTo(i)}
                    className="flex h-11 w-7 items-center justify-center px-0.5"
                    aria-label={`Go to banner ${i + 1}`}
                    aria-current={i === activeIndex ? "true" : undefined}
                  >
                    <span
                      className={`block h-1.5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.65)] transition-all duration-300 ${i === activeIndex ? "w-5 opacity-100" : "w-1.5 opacity-75"
                        }`}
                    />
                  </button>
                ))}
              </div>

              <button
                onClick={prev}
                className="absolute left-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/90 bg-white/85 text-[#2D2A26] backdrop-blur-xs transition-all hover:bg-white md:flex"
                aria-label="Previous banner"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={next}
                className="absolute right-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/90 bg-white/85 text-[#2D2A26] backdrop-blur-xs transition-all hover:bg-white md:flex"
                aria-label="Next banner"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          ) : null}
        </div>

      </div>
    </section>
  );
}
