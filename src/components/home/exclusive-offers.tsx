"use client";

import { HomeCard } from "@/components/home/home-card";
import { ViewAllLink } from "@/components/home/view-all-link";
import { DEFAULT_FLASH_SALE } from "@/constants/flash-sale";
import { useFlashSale } from "@/hooks/use-flash-sale";
import { useProducts } from "@/hooks/use-products";
import { savingsOf } from "@/lib/savings";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

/**
 * Homepage "Exclusive Offers", in place of the old flash sale. A grid of the same
 * product card used everywhere else: two across on a phone (two rows), four on
 * a tablet and six on a desktop, always a single row on larger screens. Products picked in the admin's Flash Sale page come
 * first; otherwise it is every product with a sale price, biggest saving first.
 */
export function ExclusiveOffers() {
  const { settings: saved, ready } = useFlashSale();
  const settings = saved ?? DEFAULT_FLASH_SALE;
  const { data } = useProducts({ limit: "100" });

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
      <div className="mb-4 flex items-center justify-between gap-4 lg:mb-6">
        <h2 className="font-sans text-2xl leading-tight text-ink lg:text-4xl">
          <span className="font-light">Exclusive </span>
          <span className="font-bold">Offers</span>
        </h2>
        <ViewAllLink href="/shop?tab=deals" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 lg:gap-4">
        {deals.map((product, index) => (
          <HomeCard
            key={`offer-${product.id}`}
            product={product}
            className={cn("w-full sm:w-full", index >= 4 && "hidden lg:block")}
          />
        ))}
      </div>
    </section>
  );
}
