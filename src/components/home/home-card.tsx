import Link from "next/link";
import { ProductImage } from "@/components/common/product-image";
import { savingsOf } from "@/lib/savings";
import { productShortName } from "@/lib/product-name";
import { productPath } from "@/lib/product-path";
import { firstRenderableImageSrc } from "@/lib/safe-image-src";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";

const cardClass = "w-[185px] shrink-0 snap-start rounded-md bg-white p-1.5 sm:w-[236px]";
const imageClass = "relative aspect-square overflow-hidden rounded-md bg-[#f5f7f9]";

export function HomeCard({ product, className }: { product: Product; className?: string }) {
  const name = productShortName(product);
  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const percentOff = hasDiscount ? Math.round((1 - product.price / (product.compareAtPrice as number)) * 100) : 0;
  const saved = savingsOf(product);
  const preOrder = product.availabilityMode === "pre_order";
  const soldOut = !preOrder && product.stock <= 0;
  const fewLeft = !preOrder && product.stock > 0 && product.stock <= 5;

  return (
    <Link href={productPath(product)} className={cn(cardClass, "block no-underline", className)}>
      {/* Savings sit in normal flow above the image so the photo is never covered. */}
      {saved > 0 ? (
        <span className="mb-1.5 block rounded-t-md bg-ink py-1 text-center text-xs font-semibold text-white">
          Save <span className="text-[#ffd84d]">{formatPrice(saved)}</span>
        </span>
      ) : null}
      <div className={imageClass}>
        <ProductImage
          src={firstRenderableImageSrc(product.images?.[0])}
          alt={name}
          fill
          sizes="236px"
          className="object-contain"
          fallbackId={product.id}
          deliveryPreset="productCard"
        />
        {soldOut ? (
          <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-xs font-semibold text-white">Out of stock</span>
        ) : null}
        {product.isBestSeller ? (
          <span className="absolute left-2 top-2 rounded bg-accent px-2 py-0.5 text-[11px] font-semibold text-white">Bestseller</span>
        ) : null}
        {product.rating > 0 ? (
          <span className="absolute bottom-2 left-2 rounded bg-white/90 px-1.5 py-0.5 text-xs text-ink">
            <span aria-hidden="true" className="text-[#f5b301]">★</span> {product.rating.toFixed(1)}
            {product.reviewCount > 0 ? <span className="text-ink-muted"> ({product.reviewCount})</span> : null}
          </span>
        ) : null}
      </div>
      <div className="px-1.5 pb-2 pt-3">
        <p className="line-clamp-2 min-h-[2.75rem] text-base font-bold leading-snug text-ink sm:text-[17px]">{name}</p>
        <p className="mt-1 line-clamp-2 min-h-9 text-[13px] leading-[18px] text-ink-soft">{product.description}</p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold text-accent">{formatPrice(product.price)}</span>
          {hasDiscount ? (
            <span className="text-xs text-ink-muted line-through">{formatPrice(product.compareAtPrice as number)}</span>
          ) : null}
          {percentOff >= 5 ? <span className="text-xs font-semibold text-[#2f7d4f]">{percentOff}% off</span> : null}
        </p>
        {fewLeft ? <p className="mt-1 text-xs font-medium text-[#b45309]">Only {product.stock} left</p> : null}
      </div>
    </Link>
  );
}
