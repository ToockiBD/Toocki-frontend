import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ProductImage } from "@/components/common/product-image";
import { savingsOf } from "@/lib/savings";
import { productShortName } from "@/lib/product-name";
import { productPath } from "@/lib/product-path";
import { firstRenderableImageSrc } from "@/lib/safe-image-src";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";

/**
 * The one product card used across the homepage. Layout follows the reference:
 * photo with a black badge, an orange strip under it (savings on the left, rating
 * on the right), then the name, a dotted line, the price and the discount.
 *
 * Text sizes use container queries, so the same card reads well both in a narrow
 * 3-across phone grid and in a wide carousel.
 */
const cardClass =
  "@container block w-[185px] shrink-0 snap-start overflow-hidden rounded-[12px] border border-[#e9e9e9] bg-white no-underline sm:w-[236px]";

export function HomeCard({ product, className }: { product: Product; className?: string }) {
  const name = productShortName(product);
  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const percentOff = hasDiscount ? Math.round((1 - product.price / (product.compareAtPrice as number)) * 100) : 0;
  const saved = savingsOf(product);
  const preOrder = product.availabilityMode === "pre_order";
  const soldOut = !preOrder && product.stock <= 0;
  const fewLeft = !preOrder && product.stock > 0 && product.stock <= 5;
  const badge = preOrder ? "Pre-order" : product.isBestSeller ? "Bestseller" : product.tag === "new" || product.isNew ? "New" : null;
  const showStrip = saved > 0 || product.rating > 0;

  return (
    <Link href={productPath(product)} className={cn(cardClass, className)}>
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
        {badge ? (
          <span className="absolute left-0 top-1.5 rounded-r bg-black px-1.5 py-0.5 text-[9px] font-semibold text-white @min-[160px]:px-2 @min-[160px]:text-[11px]">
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
        <div className="flex items-center justify-between gap-1 bg-[#E75713] px-1.5 py-1 @min-[160px]:px-2.5 @min-[160px]:py-1.5">
          <span className="flex min-w-0 items-center gap-0.5 truncate text-[9px] font-extrabold text-white @min-[160px]:gap-1 @min-[160px]:text-xs">
            {saved > 0 ? (
              <>
                <span className="truncate">
                  Save <span className="text-[#FFD84D]">{formatPrice(saved)}</span>
                  <span className="hidden @min-[200px]:inline"> Today!</span>
                </span>
                <Sparkles aria-hidden="true" className="h-3 w-3 shrink-0 text-[#FFD84D]" />
              </>
            ) : null}
          </span>
          {product.rating > 0 ? (
            <span className="flex shrink-0 items-center gap-0.5 rounded bg-white px-1 py-px text-[9px] font-semibold text-ink @min-[160px]:text-xs">
              <span aria-hidden="true" className="text-[#f5b301]">★</span>
              {product.rating.toFixed(1)}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="px-1.5 pb-2 pt-1.5 @min-[160px]:px-3 @min-[160px]:pb-3 @min-[160px]:pt-2.5">
        <p className="line-clamp-2 min-h-[2.1rem] text-xs font-bold leading-snug text-ink @min-[160px]:min-h-[2.75rem] @min-[160px]:text-base">
          {name}
        </p>
        <div className="my-1.5 border-t border-dotted border-ink/25 @min-[160px]:my-2.5" />
        <p className="flex flex-nowrap items-center gap-1.5 whitespace-nowrap @min-[200px]:gap-2">
          <span className="shrink-0 text-sm font-extrabold text-ink @min-[160px]:text-base @min-[200px]:text-xl">
            {formatPrice(product.price)}
          </span>
          {hasDiscount ? (
            <span className="shrink-0 text-[10px] text-ink-muted line-through @min-[160px]:text-[11px] @min-[200px]:text-sm">
              {formatPrice(product.compareAtPrice as number)}
            </span>
          ) : null}
          {percentOff >= 5 ? (
            <span className="ml-auto shrink-0 rounded-full bg-[#e3f6ec] px-1.5 py-px text-[9px] font-bold text-[#1f8a57] @min-[160px]:text-[11px] @min-[200px]:px-2 @min-[200px]:py-0.5 @min-[200px]:text-xs">
              {percentOff}%<span className="hidden @min-[200px]:inline"> off</span>
            </span>
          ) : null}
        </p>
        {fewLeft ? <p className="mt-1 text-[10px] font-medium text-[#b45309] @min-[160px]:text-xs">Only {product.stock} left</p> : null}
      </div>
    </Link>
  );
}
