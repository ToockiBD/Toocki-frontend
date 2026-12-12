"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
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
function useNow(live: boolean) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    if (!live) return;
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [live]);
  return now;
}

function Timer({ left }: { left: number }) {
  const total = Math.floor(left / 1000);
  const days = Math.floor(total / 86400);
  const parts = [
    ...(days > 0 ? [{ value: days, label: "Days" }] : []),
    { value: Math.floor((total % 86400) / 3600), label: "Hrs" },
    { value: Math.floor((total % 3600) / 60), label: "Mins" },
    { value: total % 60, label: "Secs" },
  ];
  return (
    <div className="flex items-center gap-1.5" role="timer" aria-label="Time left in the sale">
      {parts.map((part, index) => (
        <div key={part.label} className="flex items-center gap-1.5">
          {index > 0 ? <span aria-hidden="true" className="font-bold text-ink/50">:</span> : null}
          <span className="flex min-w-[46px] flex-col items-center rounded-md bg-ink px-2 py-1 text-white">
            <span className="text-base font-bold leading-tight tabular-nums">{String(part.value).padStart(2, "0")}</span>
            <span className="text-[9px] uppercase tracking-wide text-white/70">{part.label}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function DealOfTheDay({ product }: { product: Product }) {
  const name = productShortName(product);
  return (
    <Link href={productPath(product)} className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-md bg-[#fdecec] p-5 no-underline lg:min-h-0">
      <div className="relative z-10 max-w-[60%]">
        <span className="inline-flex items-center gap-1 rounded bg-accent px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
          <Zap className="h-3 w-3" aria-hidden="true" /> Deal of the day
        </span>
        {savingsOf(product) > 0 ? <p className="mt-3 text-sm font-bold text-accent">Save {formatPrice(savingsOf(product))}</p> : null}
        <p className="mt-1 line-clamp-3 text-xl font-bold leading-snug text-ink">{name}</p>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-accent">{formatPrice(product.price)}</span>
          {savingsOf(product) > 0 ? <span className="text-sm text-ink-muted line-through">{formatPrice(product.compareAtPrice as number)}</span> : null}
        </p>
      </div>
      <span className="relative z-10 mt-4 inline-flex w-fit items-center rounded-md bg-accent px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-white">Shop now &rarr;</span>
      <div className="absolute -right-6 bottom-2 h-[62%] w-[58%]">
        <ProductImage
          src={firstRenderableImageSrc(product.images?.[0])}
          alt={name}
          fill
          sizes="240px"
          className="object-contain"
          fallbackId={product.id}
          deliveryPreset="productCard"
        />
      </div>
    </Link>
  );
}

/**
 * The homepage sale row and Deal of the Day. What shows, and when, comes from the admin's
 * Flash Sale page; with no choices made it falls back to every product that has a sale price.
 */
export function FlashSale() {
  const { settings: saved, ready } = useFlashSale();
  const settings = saved ?? DEFAULT_FLASH_SALE;
  const startsAt = settings.startsAt ? new Date(settings.startsAt).getTime() : null;
  const endsAt = settings.endsAt ? new Date(settings.endsAt).getTime() : null;

  const now = useNow(endsAt !== null);
  const { data } = useProducts({ limit: "100" });

  if (!ready || !settings.enabled || now === null) return null;
  if (startsAt !== null && now < startsAt) return null;
  if (endsAt !== null && now >= endsAt) return null;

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

  const picked = settings.dealProductId ? all.find((product) => product.id === settings.dealProductId) : undefined;
  const inStock = deals.filter((product) => product.stock > 0 || product.availabilityMode === "pre_order");
  const dealOfTheDay = picked ?? [...inStock].sort((a, b) => savingsOf(b) - savingsOf(a))[0];

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-12 lg:py-10" aria-label={settings.title}>
      <div className="mb-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <h2 className="font-sans text-[28px] font-semibold! leading-tight lg:text-4xl">{settings.title}</h2>
        {endsAt !== null ? <Timer left={endsAt - now} /> : null}
      </div>
      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        {dealOfTheDay ? <DealOfTheDay product={dealOfTheDay} /> : null}
        <div className={dealOfTheDay ? "min-w-0" : "min-w-0 lg:col-span-2"}>
          <Carousel href="/shop">
            {deals.map((product) => (
              <HomeCard key={product.id} product={product} />
            ))}
          </Carousel>
        </div>
      </div>
    </section>
  );
}
