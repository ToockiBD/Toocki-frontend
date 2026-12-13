"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { ProductImage } from "@/components/common/product-image";
import { Carousel } from "@/components/home/carousel";
import { HomeCard } from "@/components/home/home-card";
import { DEFAULT_FLASH_SALE } from "@/constants/flash-sale";
import { useFlashSale } from "@/hooks/use-flash-sale";
import { useProducts } from "@/hooks/use-products";
import { productShortName } from "@/lib/product-name";
import { productPath } from "@/lib/product-path";
import { firstRenderableImageSrc } from "@/lib/safe-image-src";
import { savingsOf } from "@/lib/savings";
import { formatPrice } from "@/lib/utils";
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

/** Small 3x4 grid of dots used as a corner accent on the promo card. */
function DotGrid({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`grid grid-cols-3 gap-[5px] ${className}`}>
      {Array.from({ length: 12 }).map((_, index) => (
        <span key={index} className="h-1.5 w-1.5 rounded-full bg-[#f4bfba]" />
      ))}
    </span>
  );
}

/**
 * Large promotional card styled after the reference: soft pink panel, gradient
 * badge/button, dark bold copy and a cut-out product on the right. Copy and
 * image sit in their own grid columns so the product is never clipped.
 */
function DealOfTheDay({ product }: { product: Product }) {
  const name = productShortName(product);
  const saved = savingsOf(product);
  const source = firstRenderableImageSrc(product.images?.[0]);
  // The featured charger has a transparent cut-out so it sits directly on the
  // pink card with no white box. Other products fall back to their photo.
  const imageSrc = source === "/products/toocki-test/21.webp" ? "/products/deal-80w-cutout.png" : source;
  return (
    <Link
      href={productPath(product)}
      className="relative grid min-h-[340px] grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] items-center gap-2 overflow-hidden rounded-lg bg-[#fdf1f0] p-6 no-underline sm:min-h-[380px] sm:p-8"
    >
      <DotGrid className="absolute right-6 top-6" />
      <DotGrid className="absolute bottom-6 left-6" />
      <div className="relative z-10 flex min-w-0 flex-col items-start">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-gradient-to-r from-[#f2732e] to-[#e4502d] px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-sm sm:text-xs">
          <Zap className="h-3.5 w-3.5 fill-white" aria-hidden="true" /> Deal of the day
        </span>
        {saved > 0 ? (
          <p className="mt-6 text-base font-extrabold text-[#e4502d] sm:mt-10 sm:text-lg">
            Save {formatPrice(saved)} Today!
          </p>
        ) : null}
        <p className="mt-1.5 line-clamp-3 text-2xl font-extrabold leading-[1.15] text-ink sm:text-[32px]">{name}</p>
        <p className="mt-4 flex flex-wrap items-baseline gap-2.5">
          <span className="text-3xl font-extrabold text-[#e4502d] sm:text-[40px] sm:leading-none">
            {formatPrice(product.price)}
          </span>
          {saved > 0 ? (
            <span className="text-sm font-medium text-ink-muted line-through sm:text-base">
              {formatPrice(product.compareAtPrice as number)}
            </span>
          ) : null}
        </p>
        <span className="mt-auto inline-flex w-fit items-center gap-2 rounded-lg bg-gradient-to-r from-[#f2732e] to-[#e4502d] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-sm sm:mt-7 sm:px-6 sm:py-3 sm:text-sm">
          Shop now <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <div className="relative z-10 h-full min-h-[220px] min-w-0 sm:min-h-[280px]">
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[86%] w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f6c9c4]"
        />
        <ProductImage
          src={imageSrc}
          alt={name}
          fill
          sizes="(max-width: 640px) 180px, 300px"
          className="object-contain drop-shadow-sm"
          fallbackId={product.id}
          deliveryPreset="productCard"
        />
      </div>
    </Link>
  );
}

/**
 * The homepage sale row, Deal of the Day and Trending Products. What shows, and
 * when, comes from the admin's Flash Sale page; with no choices made it falls
 * back to every product that has a sale price.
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

  const inStock = deals.filter((product) => product.stock > 0 || product.availabilityMode === "pre_order");
  const picked = settings.dealProductId ? all.find((product) => product.id === settings.dealProductId) : undefined;
  const dealOfTheDay = picked ?? [...inStock].sort((a, b) => savingsOf(b) - savingsOf(a))[0];
  const trending = inStock.length > 0 ? inStock : deals;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-12 lg:py-10" aria-label={settings.title}>
      <div className="mb-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <h2 className="font-sans text-[28px] font-semibold! leading-tight lg:text-4xl">{settings.title}</h2>
        <Timer endsAt={endsAt} now={now} />
      </div>

      <Carousel href="/shop?tab=deals">
        {deals.map((product) => (
          <HomeCard key={`flash-${product.id}`} product={product} />
        ))}
      </Carousel>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(300px,0.9fr)_minmax(0,1.7fr)]">
        {dealOfTheDay ? <DealOfTheDay product={dealOfTheDay} /> : null}
        <div className="min-w-0">
          <h2 className="mb-5 text-2xl font-semibold leading-tight lg:text-[28px]">Trending Products</h2>
          <Carousel href="/shop?tab=new">
            {trending.map((product) => (
              <HomeCard key={`trending-${product.id}`} product={product} />
            ))}
          </Carousel>
        </div>
      </div>
    </section>
  );
}
