"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductImage } from "@/components/common/product-image";
import { DEFAULT_FLASH_SALE } from "@/constants/flash-sale";
import { useFlashSale } from "@/hooks/use-flash-sale";
import { useProducts } from "@/hooks/use-products";
import { productPath } from "@/lib/product-path";
import { productShortName } from "@/lib/product-name";
import { savingsOf } from "@/lib/savings";
import { firstRenderableImageSrc } from "@/lib/safe-image-src";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";

/** The savings tag, in the same ink bar style as the cart's savings line. */
function OfferCard({ product }: { product: Product }) {
  const name = productShortName(product);
  const saved = savingsOf(product);
  const compare = product.compareAtPrice as number;
  const percentOff = Math.round((saved / compare) * 100);
  const badge = product.isBestSeller ? "Bestseller" : product.tag === "new" ? "New Launch" : null;

  return (
    <Link
      href={productPath(product)}
      className="group flex w-[220px] shrink-0 snap-start flex-col overflow-hidden rounded-lg bg-white no-underline sm:w-[260px]"
    >
      <span className="relative block aspect-square bg-[#f5f7f9]">
        <ProductImage
          src={firstRenderableImageSrc(product.images?.[0])}
          alt={name}
          fill
          sizes="260px"
          className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          fallbackId={product.id}
          deliveryPreset="productCard"
        />
        {badge ? (
          <span className="absolute left-2 top-2 rounded bg-accent px-2 py-0.5 text-[11px] font-semibold text-white">{badge}</span>
        ) : null}
      </span>

      <span className="flex flex-1 flex-col gap-2 p-3">
        <span className="line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug text-ink">{name}</span>

        {product.rating > 0 ? (
          <span className="text-xs text-ink-soft">
            <span aria-hidden="true" className="text-[#f5b301]">★</span> {product.rating.toFixed(1)}
            {product.reviewCount > 0 ? <span className="text-ink-muted"> ({product.reviewCount})</span> : null}
          </span>
        ) : null}

        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold text-ink">{formatPrice(product.price)}</span>
          <span className="text-xs text-ink-muted line-through">{formatPrice(compare)}</span>
          {percentOff >= 5 ? <span className="text-xs font-semibold text-[#2f7d4f]">{percentOff}% off</span> : null}
        </span>

        <span className="mt-auto block rounded bg-ink py-1.5 text-center text-xs font-semibold text-white">
          Save <span className="text-[#ffd84d]">{formatPrice(saved)}</span>
        </span>
      </span>
    </Link>
  );
}

/**
 * Homepage "Exclusive Offers" row, in place of the old flash sale. It shows the
 * products with a sale price (or the ones picked in the admin's Flash Sale page),
 * biggest saving first. No countdown: the row is about the offers themselves.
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
  ).slice(0, 12);

  if (deals.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 lg:px-12 lg:py-10" aria-label="Exclusive offers">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="font-sans text-2xl font-semibold leading-tight text-ink lg:text-[28px]">Exclusive Offers</h2>
        <Link
          href="/shop?tab=deals"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-ink no-underline hover:text-accent"
        >
          View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] lg:gap-4 [&::-webkit-scrollbar]:hidden">
        {deals.map((product) => (
          <OfferCard key={`offer-${product.id}`} product={product} />
        ))}
      </div>
    </section>
  );
}
