"use client";

import Link from "next/link";
import type React from "react";
import { ShoppingCart } from "lucide-react";
import { ProductImage } from "@/components/common/product-image";
import { getProductAvailability } from "@/lib/pre-order";
import { getCartAddOptions } from "@/lib/cart-add-interaction";
import { productShortName } from "@/lib/product-name";
import { productPath } from "@/lib/product-path";
import { firstRenderableImageSrc } from "@/lib/safe-image-src";
import { cn, formatPrice } from "@/lib/utils";
import { getCartItemType, useCartStore } from "@/store/cart.store";
import type { Product } from "@/types/product";

/**
 * The one product card used across the homepage. Layout follows the reference:
 * photo with promotional badges, then the name, price, and cart action.
 *
 * Text sizes use container queries, so the same card reads well both in a narrow
 * 3-across phone grid and in a wide carousel.
 */
const cardClass =
  "@container relative block w-[185px] shrink-0 snap-start overflow-hidden rounded-[12px] border border-[#e9e9e9] bg-white no-underline sm:w-[236px]";


export function HomeCard({ product, className }: { product: Product; className?: string }) {
  const name = productShortName(product);
  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const percentOff = hasDiscount ? Math.round((1 - product.price / (product.compareAtPrice as number)) * 100) : 0;
  const showDiscountBadge = percentOff >= 5;
  const preOrder = product.availabilityMode === "pre_order";
  const soldOut = !preOrder && product.stock <= 0;
  const fewLeft = !preOrder && product.stock > 0 && product.stock <= 5;
  const badge = preOrder ? "Pre-order" : product.isBestSeller ? "Bestseller" : product.tag === "new" || product.isNew ? "New" : null;
  const availability = getProductAvailability(product);
  const itemType = getCartItemType(product);
  const addItem = useCartStore((s) => s.addItem);
  const handleAddToCart = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    addItem({ ...product, itemType }, 1, getCartAddOptions(event.currentTarget));
  };

  return (
    <div className={cn(cardClass, className)}>
      <Link
        href={productPath(product)}
        className="absolute inset-0 z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
        aria-label={`View ${name}`}
      />
      <div className="relative aspect-square bg-white">
        <ProductImage
          src={firstRenderableImageSrc(product.images?.[0])}
          alt={name}
          fill
          sizes="236px"
          className="object-cover"
          fallbackId={product.id}
          deliveryPreset="productCard"
        />
        {showDiscountBadge ? (
          <span className="absolute left-2 top-2 z-20 rounded-full bg-[#f00046] px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm @min-[160px]:left-3 @min-[160px]:top-3 xl:px-2.5 xl:py-1 xl:text-xs">
            -{percentOff}%
          </span>
        ) : null}
        {badge ? (
          <span
            className={cn(
              "absolute top-1.5 bg-black px-1.5 py-0.5 text-[9px] font-semibold text-white @min-[160px]:px-2 @min-[160px]:text-[11px]",
              showDiscountBadge ? "right-0 rounded-l" : "left-0 rounded-r"
            )}
          >
            {badge}
          </span>
        ) : null}
        {soldOut ? (
          <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-0.5 text-center text-[10px] font-semibold text-white @min-[160px]:text-xs">
            Out of stock
          </span>
        ) : null}
        {product.rating > 0 ? (
          <span className="absolute bottom-2 right-2 z-20 flex items-center gap-0.5 rounded bg-white/95 px-1 py-px text-[9px] font-semibold text-ink shadow-sm @min-[160px]:text-[11px]">
            <span aria-hidden="true" className="text-[#f5b301]">★</span>
            {product.rating.toFixed(1)}
          </span>
        ) : null}
      </div>

      <div className="px-1.5 pb-2 pt-1.5 @min-[160px]:px-3 @min-[160px]:pb-3 @min-[160px]:pt-2.5">
        <p className="line-clamp-2 min-h-[2.1rem] text-xs font-medium leading-snug text-ink xl:min-h-[2.5rem] xl:text-sm">
          {name}
        </p>
        <div className="my-1.5 border-t border-dotted border-ink/25 @min-[160px]:my-2.5" />
        {fewLeft ? <p className="mt-1 text-[10px] font-medium text-[#b45309] @min-[160px]:text-xs">Only {product.stock} left</p> : null}
        <div className="relative z-20 mt-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-1.5 whitespace-nowrap">
            <span className="shrink-0 text-sm font-bold text-accent xl:text-base">
              {formatPrice(product.price)}
            </span>
            {hasDiscount ? (
              <span className="shrink-0 text-xs text-ink-muted line-through">
                {formatPrice(product.compareAtPrice as number)}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!availability.isAvailable}
            aria-label={`${availability.ctaLabel}: ${name}`}
            title={availability.ctaLabel}
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-sm transition-colors active:scale-95 @min-[160px]:h-10 @min-[160px]:w-10",
              availability.isAvailable
                ? "border-accent/30 bg-white text-accent md:hover:bg-accent md:hover:text-white"
                : "cursor-not-allowed border-border bg-neutral-100 text-neutral-400"
            )}
          >
            <ShoppingCart aria-hidden="true" className="h-4 w-4 @min-[160px]:h-5 @min-[160px]:w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
