"use client";

import { useEffect, useRef, useState } from "react";
import { HomeCard } from "@/components/home/home-card";
import { ViewAllLink } from "@/components/home/view-all-link";
import { DEFAULT_FLASH_SALE } from "@/constants/flash-sale";
import { useFlashSale } from "@/hooks/use-flash-sale";
import { useProducts } from "@/hooks/use-products";
import { savingsOf } from "@/lib/savings";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

/**
 * Homepage "Exclusive Offers", in place of the old flash sale. On tablet/desktop
 * it is a single-row grid (four cards, six from lg). On phones it becomes a
 * hand-swipeable snap carousel showing two cards at a time and gliding to the
 * next card every few seconds, like the reference storefront.
 */
export function ExclusiveOffers() {
  const { settings: saved, ready } = useFlashSale();
  const settings = saved ?? DEFAULT_FLASH_SALE;
  const { data } = useProducts({ limit: "100" });
  const isMobile = useIsMobile();

  if (!ready || !settings.enabled) return null;

  const all = (data?.products ?? []).filter((product) => product.category !== "combo");
  const chosen = settings.productIds
    .map((id) => all.find((product) => product.id === id))
    .filter((product): product is Product => Boolean(product));

  const deals = (
    settings.productIds.length > 0
      ? chosen
      : all
          .filter((product) => savingsOf(product) > 0)
          .sort((a, b) => savingsOf(b) / (b.compareAtPrice as number) - savingsOf(a) / (a.compareAtPrice as number))
  ).slice(0, 6);

  if (deals.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-12 lg:py-10" aria-label="Exclusive offers">
      <div className="mb-4 flex min-h-14 items-center justify-between gap-3 rounded-[12px] border border-[#e9e9e9] bg-white px-3 py-2.5 shadow-sm sm:mb-5 sm:px-5 sm:py-3.5">
        <h2 className="font-sans text-lg font-semibold leading-7 text-ink md:text-xl">Exclusive Offers</h2>
        <ViewAllLink href="/shop?tab=deals" />
      </div>

      {isMobile ? (
        <MobileOffersCarousel deals={deals} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 lg:gap-4">
          {deals.map((product, index) => (
            <HomeCard
              key={`offer-${product.id}`}
              product={product}
              className={cn("w-full sm:w-full", index >= 4 && "hidden lg:block")}
            />
          ))}
        </div>
      )}
    </section>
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

/** Two cards per page, swipeable by hand, moving a full pair at a time every few seconds. */
function MobileOffersCarousel({ deals }: { deals: Product[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const resumeTimer = useRef<number | null>(null);
  const resetTimer = useRef<number | null>(null);
  const pages: Product[][] = [];
  for (let index = 0; index < deals.length; index += 2) {
    pages.push(deals.slice(index, index + 2));
  }
  const loop = [...pages, ...pages];

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const totalPages = Math.ceil(deals.length / 2);
    if (totalPages <= 1) return;

    const advance = () => {
      if (paused.current) return;
      const children = Array.from(element.children) as HTMLElement[];
      if (children.length === 0) return;

      let nearestIndex = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;
      children.forEach((child, index) => {
        const distance = Math.abs(child.offsetLeft - element.scrollLeft);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      if (nearestIndex >= totalPages) {
        element.scrollLeft = 0;
        nearestIndex = 0;
      }

      const logicalIndex = nearestIndex;
      if (logicalIndex === totalPages - 1) {
        const duplicateFirst = children[totalPages];
        const targetLeft = duplicateFirst ? duplicateFirst.offsetLeft : 0;
        if (targetLeft > element.scrollLeft) {
          element.scrollTo({ left: targetLeft, behavior: "smooth" });
        }
        if (resetTimer.current) window.clearTimeout(resetTimer.current);
        resetTimer.current = window.setTimeout(() => {
          if (scroller.current) scroller.current.scrollLeft = 0;
        }, 550);
      } else {
        const target = children[logicalIndex + 1];
        if (target) element.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
      }
    };

    const interval = window.setInterval(advance, 3200);
    return () => {
      window.clearInterval(interval);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, [deals.length]);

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
    }, 2200);
  };

  return (
    <div className="overflow-hidden">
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
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {loop.map((page, pageIndex) => {
          const duplicate = pageIndex >= pages.length;
          return (
            <div
              key={`offer-page-${pageIndex}-${page[0]?.id ?? "empty"}`}
              aria-hidden={duplicate ? true : undefined}
              inert={duplicate ? true : undefined}
              className="flex min-w-0 shrink-0 basis-full snap-start gap-3"
            >
              {page.map((product) => (
                <div key={`offer-${product.id}`} className="min-w-0 w-[calc((100%-0.75rem)/2)] shrink-0">
                  <HomeCard product={product} className="h-full w-full sm:w-full" />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
