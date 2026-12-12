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
        {saved > 0 ? (
          <span className="absolute inset-x-0 top-0 bg-ink/90 py-1 text-center text-xs font-semibold text-white">
            Save <span className="text-[#ffd84d]">{formatPrice(saved)}</span>
          </span>
        ) : null}
        {soldOut ? (
          <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-xs font-semibold text-white">Out of stock</span>
        ) : null}
        {product.isBestSeller ? (
          <span className={cn("absolute left-2 rounded bg-accent px-2 py-0.5 text-[11px] font-semibold text-white", saved > 0 ? "top-8" : "top-2")}>Bestseller</span>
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

/** Stand-in while there are no products, with no price or rating. */
export function PlaceholderCard({ art, label, className, href }: { art: string; label: string; className?: string; href?: string }) {
  const card = (
    <>
      <div className={imageClass}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/art/${art}.svg`} alt="" className="h-full w-full object-contain p-5" />
        <span className="absolute left-2 top-2 rounded bg-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Sample</span>
      </div>
      <div className="px-1.5 pb-2 pt-3">
        <p className="truncate text-base font-semibold text-ink">{label}</p>
        <p className="mt-1 min-h-9 text-[13px] leading-[18px] text-ink-soft">Product details coming soon</p>
        <p className="mt-2 text-sm font-bold text-accent">Price coming soon</p>
      </div>
    </>
  );

  // `href` is only given in development, to open the sample product page.
  return href ? (
    <Link href={href} className={cn(cardClass, "block no-underline", className)}>{card}</Link>
  ) : (
    <div className={cn(cardClass, className)}>{card}</div>
  );
}
