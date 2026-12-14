"use client";

import { useEffect, useState } from "react";
import { Carousel } from "@/components/home/carousel";
import { HomeCard } from "@/components/home/home-card";
import { DEFAULT_FLASH_SALE } from "@/constants/flash-sale";
import { useFlashSale } from "@/hooks/use-flash-sale";
import { useProducts } from "@/hooks/use-products";
import { savingsOf } from "@/lib/savings";
import type { Product } from "@/types/product";

/** Current time in ms, or null until mounted so the server and first client render agree. */
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/**
 * Compact sale countdown shown at the right end of the flash sale heading.
 * With no admin end time it runs a full 24-hour sale that resets at local
 * midnight, so the deal is always live for the whole day.
 */
function Timer({ endsAt, now }: { endsAt: number | null; now: number }) {
  const localMidnight = new Date(now);
  localMidnight.setHours(24, 0, 0, 0);
  const target = endsAt ?? localMidnight.getTime();
  const left = Math.max(0, target - now);
  const total = Math.floor(left / 1000);
  const parts = [
    { value: Math.floor(total / 3600), label: "HRS" },
    { value: Math.floor((total % 3600) / 60), label: "MINS" },
    { value: total % 60, label: "SECS" },
  ];
  return (
    <div className="flex items-center gap-1.5 sm:gap-2" role="timer" aria-label="Time left in the sale">
      {parts.map((part, index) => (
        <div key={part.label} className="flex items-center gap-1.5 sm:gap-2">
          {index > 0 ? (
            <span aria-hidden="true" className="text-lg font-bold leading-none text-[#e9583f] sm:text-xl">
              :
            </span>
          ) : null}
          <span className="flex flex-col items-center rounded-[7px] bg-[#e9583f] px-2.5 py-1 text-white sm:px-3 sm:py-1.5">
            <span className="text-base font-extrabold leading-none tabular-nums sm:text-xl">
              {String(part.value).padStart(2, "0")}
            </span>
            <span className="mt-0.5 text-[8px] font-bold leading-none tracking-[0.08em] text-white/85 sm:text-[9px]">
              {part.label}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * The homepage sale row only. What shows, and when, comes from the admin's
 * Flash Sale page; with no choices made it falls back to every product that has
 * a sale price. The product track drifts right on its own.
 */
export function FlashSale() {
  const { settings: saved, ready } = useFlashSale();
  const settings = saved ?? DEFAULT_FLASH_SALE;
  const startsAt = settings.startsAt ? new Date(settings.startsAt).getTime() : null;
  const endsAt = settings.endsAt ? new Date(settings.endsAt).getTime() : null;

  const now = useNow();
  const { data } = useProducts({ limit: "100" });

  if (!ready || !settings.enabled || now === null) return null;
  if (startsAt !== null && now < startsAt) return null;

  const all = (data?.products ?? []).filter((product) => product.category !== "combo");

  const chosen = settings.productIds
    .map((id) => all.find((product) => product.id === id))
    .filter((product): product is Product => Boolean(product));
  const deals =
    settings.productIds.length > 0
      ? chosen
      : all
          .filter((product) => savingsOf(product) > 0)
          .sort((a, b) => savingsOf(b) / (b.compareAtPrice as number) - savingsOf(a) / (a.compareAtPrice as number));

  if (deals.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-12 lg:py-10" aria-label={settings.title}>
      <div className="mb-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <h2 className="font-sans text-[28px] font-semibold! leading-tight lg:text-4xl">{settings.title}</h2>
        <Timer endsAt={endsAt} now={now} />
      </div>

      <Carousel href="/shop?tab=deals" autoScroll>
        {deals.map((product) => (
          <HomeCard key={`flash-${product.id}`} product={product} />
        ))}
      </Carousel>
    </section>
  );
}
