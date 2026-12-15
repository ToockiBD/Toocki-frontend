"use client";

import Link from "next/link";
import type React from "react";
import { Gift, ShoppingCart } from "lucide-react";
import { ProductImage } from "@/components/common/product-image";
import { getProductAvailability } from "@/lib/pre-order";
import { savingsOf } from "@/lib/savings";
import { productShortName } from "@/lib/product-name";
import { productPath } from "@/lib/product-path";
import { firstRenderableImageSrc } from "@/lib/safe-image-src";
import { cn, formatPrice } from "@/lib/utils";
import { getCartItemType, useCartStore } from "@/store/cart.store";
import { useToastStore } from "@/store/toast.store";
import type { Product } from "@/types/product";

/**
 * The one product card used across the homepage. Layout follows the reference:
 * photo with promotional badges, an orange savings strip, then the name, price,
 * and cart action.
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
  const saved = savingsOf(product);
  const preOrder = product.availabilityMode === "pre_order";
  const soldOut = !preOrder && product.stock <= 0;
  const fewLeft = !preOrder && product.stock > 0 && product.stock <= 5;
  const badge = preOrder ? "Pre-order" : product.isBestSeller ? "Bestseller" : product.tag === "new" || product.isNew ? "New" : null;
  const showStrip = saved > 0 || product.rating > 0;
  const availability = getProductAvailability(product);
  const itemType = getCartItemType(product);
  const addItem = useCartStore((s) => s.addItem);
  const toggleCart = useCartStore((s) => s.toggleCart);
  const isInCart = useCartStore((s) =>
    s.items.some(
      (item) =>
        (item.itemId || item.product.id) === product.id &&
        (item.itemType ?? getCartItemType(item.product)) === itemType
    )
  );
  const addToast = useToastStore((s) => s.addToast);

  const handleAddToCart = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    addItem({ ...product, itemType }, 1);
    addToast(`${name} added to cart`, "success");
  };

  const handleViewCart = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    toggleCart();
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
      </div>

      {showStrip ? (
        <div
          className={cn(
            "relative flex items-center justify-center gap-1.5 overflow-hidden bg-gradient-to-r from-[#FF8A00] via-[#E75713] to-[#D9341A] px-1.5 py-1.5 @min-[160px]:gap-2 @min-[160px]:px-2.5 @min-[160px]:py-1.5",
            product.rating > 0 && "pr-7 @min-[160px]:pr-9"
          )}
        >
          <span
            aria-hidden="true"
            className="animate-promo-sheen pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_38%,rgba(255,255,255,0.4)_50%,transparent_62%)] bg-[length:220%_100%]"
          />
          {saved > 0 ? (
            <span className="relative flex min-w-0 items-center justify-center gap-1 text-[10px] font-semibold tracking-tight text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)] @min-[160px]:gap-1.5 xl:text-xs">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.25)]">
                <Gift className="animate-promo-gift h-2.5 w-2.5 text-[#E75713]" />
              </span>
              <span className="truncate">
                Save <span className="text-[#FFE14D]">{formatPrice(saved)}</span>
              </span>
            </span>
          ) : null}
          {product.rating > 0 ? (
            <span className="absolute right-1.5 top-1/2 flex -translate-y-1/2 shrink-0 items-center gap-0.5 rounded bg-white px-1 py-px text-[9px] font-semibold text-ink @min-[160px]:right-2 @min-[160px]:text-[11px]">
              <span aria-hidden="true" className="text-[#f5b301]">★</span>
              {product.rating.toFixed(1)}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="px-1.5 pb-2 pt-1.5 @min-[160px]:px-3 @min-[160px]:pb-3 @min-[160px]:pt-2.5">
        <p className="line-clamp-2 min-h-[2.1rem] text-xs font-semibold leading-snug text-ink xl:min-h-[2.5rem] xl:text-sm">
          {name}
        </p>
        <div className="my-1.5 border-t border-dotted border-ink/25 @min-[160px]:my-2.5" />
        {fewLeft ? <p className="mt-1 text-[10px] font-medium text-[#b45309] @min-[160px]:text-xs">Only {product.stock} left</p> : null}
        <div className="relative z-20 mt-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-1.5 whitespace-nowrap">
            <span className="shrink-0 text-sm font-bold text-ink xl:text-base">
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
            onClick={isInCart ? handleViewCart : handleAddToCart}
            disabled={!isInCart && !availability.isAvailable}
            aria-label={isInCart ? `View cart with ${name}` : `${availability.ctaLabel}: ${name}`}
            title={isInCart ? "View Cart" : availability.ctaLabel}
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-sm transition-colors active:scale-95 @min-[160px]:h-10 @min-[160px]:w-10",
              isInCart
                ? "border-success/30 bg-success text-white hover:bg-success/90"
                : availability.isAvailable
                  ? "border-accent/30 bg-white text-accent hover:bg-accent hover:text-white"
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
