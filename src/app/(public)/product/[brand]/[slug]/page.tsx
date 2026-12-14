"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, Loader2, Minus, Plus, Star } from "lucide-react";
import { useProduct, useRelatedProducts } from "@/hooks/use-products";
import { useCartStore } from "@/store/cart.store";
import { useToastStore } from "@/store/toast.store";
import { useRecentlyViewedStore } from "@/store/recently-viewed.store";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductReviews, ReviewHeader } from "@/components/product/product-reviews";
import { PdpGallery } from "@/components/product/pdp-gallery";
import { ManualDownload, PdpTrustStrip, ProductHighlights, ProductSpecifications } from "@/components/product/pdp-sections";
import { BuyBar } from "@/components/product/buy-bar";
import { HomeCard } from "@/components/home/home-card";
import { TOOCKI_CATEGORIES, categoryHref } from "@/constants/toocki";
import { cn, formatPrice } from "@/lib/utils";
import {
  formatPreOrderDate,
  getProductAvailability,
  isPreOrderProduct,
} from "@/lib/pre-order";
import { firstRenderableImageSrc, isRenderableImageSrc } from "@/lib/safe-image-src";
import { productFullName, productShortName } from "@/lib/product-name";
import { sampleProduct } from "@/lib/sample-product";
import type { Product, SizeOption } from "@/types/product";

function getErrorStatus(error: unknown) {
  return (error as { response?: { status?: number } } | undefined)?.response?.status;
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    data: fetched,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useProduct(slug);
  // Development only: `/product/toocki/sample-…` shows the layout with no backend.
  const sample = isError ? sampleProduct(slug) : undefined;
  const product = sample ?? fetched;
  const { addItem } = useCartStore();
  const addToast = useToastStore((s) => s.addToast);
  const router = useRouter();
  const [selectedSize, setSelectedSize] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const buyButton = useRef<HTMLButtonElement>(null);
  const syncItemStock = useCartStore((s) => s.syncItemStock);
  const { data: relatedProducts = [] } = useRelatedProducts(
    fetched?.category ?? "",
    fetched?.id ?? ""
  );

  const sizeOptions: SizeOption[] = product?.sizeOptions ?? [];
  const selectedSizeOption = sizeOptions[selectedSize] ?? sizeOptions[0];
  // An option saved without a price uses the product's, as the SEO layout does.
  const displayPrice = selectedSizeOption?.price || product?.price || 0;
  const compareAtPrice = selectedSizeOption?.compareAtPrice ?? product?.compareAtPrice;
  const effectiveStock = selectedSizeOption?.stock ?? product?.stock ?? 0;
  const productItemType = product?.itemType ?? (product?.category === "combo" ? "combo" : "product");
  const isPreOrder = isPreOrderProduct(product);
  // The chosen option's stock decides, not the product total.
  const availability = product ? getProductAvailability({ ...product, stock: effectiveStock }) : null;
  const canPurchase = availability?.isAvailable ?? false;

  useEffect(() => {
    if (!fetched || isPreOrder) return;
    syncItemStock(fetched.id, effectiveStock, productItemType);
  }, [effectiveStock, fetched, isPreOrder, productItemType, syncItemStock]);

  const recordViewed = useRecentlyViewedStore((s) => s.record);
  useEffect(() => {
    if (fetched) recordViewed(fetched);
  }, [fetched, recordViewed]);

  // At most what is in stock (or what a pre-order allows), and never more than 10 at once.
  const maxQuantity = Math.max(1, Math.min(availability?.quantityLimit ?? 1, 10));
  const chosenQuantity = Math.min(quantity, maxQuantity);

  const addToCart = (goToCheckout = false) => {
    if (!product || !canPurchase) return;

    if (sample) {
      addToast("This is a sample, so it cannot be added to the cart.", "info");
      return;
    }

    addItem({ ...product, price: displayPrice, compareAtPrice, itemType: productItemType }, chosenQuantity);
    if (goToCheckout) {
      router.push("/checkout");
      return;
    }
    addToast(`${productFullName(product)} added to cart`);
  };

  const statusCode = getErrorStatus(error);
  const isNotFound = statusCode === 404 || statusCode === 400 || !slug;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-4 lg:px-12">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-10">
          <Skeleton className="aspect-square w-full rounded-sm bg-ink/[0.04]" />
          <div className="space-y-4">
            <Skeleton className="h-5 w-24 bg-ink/[0.04]" />
            <Skeleton className="h-10 w-3/4 bg-ink/[0.04]" />
            <Skeleton className="h-6 w-1/3 bg-ink/[0.04]" />
            <Skeleton className="h-28 w-full bg-ink/[0.04]" />
            <Skeleton className="h-12 w-full bg-ink/[0.04]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product && isError && isNotFound) {
    return (
      <div className="mx-auto max-w-[1400px] px-6 py-20 text-center">
        <h1 className="text-2xl font-display text-ink">Product Not Found</h1>
        <p className="mt-2 text-[#4A4441]">
          The product you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/shop"
          className="mt-4 inline-block text-sm font-medium text-accent hover:underline"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  if (!product && isError) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <AlertCircle className="mx-auto h-16 w-16 text-rose-300" />
        <h1 className="mt-4 text-2xl font-light tracking-tight text-neutral-800 sm:text-3xl">
          Could not load product
        </h1>
        <p className="mt-3 text-neutral-400">
          We could not load this product right now. Please try again.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Retrying...
              </>
            ) : (
              "Retry"
            )}
          </Button>
          <Button asChild variant="outline">
            <Link href="/shop">View Shop</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  // Only URLs `next/image` can render: the default loader throws for a host that
  // is not in `images.remotePatterns`, and a throw here removes the whole page.
  const storedImages = (product.images ?? []).filter(isRenderableImageSrc);
  const images = storedImages.length
    ? storedImages
    : [product.hoverImage].filter(isRenderableImageSrc);
  const shortName = productShortName(product);
  const fullName = productFullName(product);
  const tag = product.tags?.[0]?.replace(/[-_]+/g, " ");
  const optionLabels = sizeOptions.map((option) => option.volume || option.label);
  const hasDiscount = !!compareAtPrice && compareAtPrice > displayPrice;
  // The sample shows where the prices go without inventing any.
  const priceText = sample ? "৳0,000" : formatPrice(displayPrice);
  const compareText = sample ? "৳0,000" : hasDiscount ? formatPrice(compareAtPrice) : undefined;
  const percentOff = hasDiscount ? Math.round((1 - displayPrice / (compareAtPrice as number)) * 100) : 0;
  const buttonLabel = !canPurchase && !isPreOrder ? "Out Of Stock" : (availability?.ctaLabel ?? "Add to Cart");
  const badge = product.isNew || product.tag === "new" ? "New" : product.isBestSeller || product.tag === "best" ? "Bestseller" : undefined;
  const categoryLabel =
    TOOCKI_CATEGORIES.find((category) => category.slug === product.category)?.label ??
    product.category.replace(/[-_]+/g, " ");

  const renderHeading = (primary: boolean) => {
    const TitleTag = primary ? "h1" : "p";
    return (
      <>
        <div className="flex flex-wrap items-center gap-2">
          {tag ? (
            <span className="inline-block rounded-full bg-[#fbefcd] px-2.5 py-1 text-xs capitalize text-ink">{tag}</span>
          ) : null}
          {product.reviewCount > 0 || sample ? (
            <a href="#reviews" className="flex w-fit items-center gap-1.5 text-sm text-ink-soft">
              <span className="flex" aria-label={`${product.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  // Part-filled for ratings between whole stars.
                  <span key={star} className="relative h-4 w-4 text-[#2f7d4f]">
                    <Star className="h-4 w-4" />
                    <span
                      className="absolute inset-y-0 left-0 overflow-hidden"
                      style={{ width: `${Math.max(0, Math.min(1, product.rating - star + 1)) * 100}%` }}
                    >
                      <Star className="h-4 w-4 fill-current" />
                    </span>
                  </span>
                ))}
              </span>
              <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
              <span>({product.reviewCount})</span>
            </a>
          ) : null}
        </div>
        <TitleTag className="mt-2 break-words font-sans! text-[26px] font-bold! leading-tight text-ink lg:text-[32px]">{shortName}</TitleTag>
        {fullName !== shortName ? <p className="mt-1.5 text-sm leading-6 text-ink-soft">{fullName}</p> : null}
        {!primary && product.description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-soft">{product.description}</p>
        ) : null}
        {primary && fullName === shortName && product.description ? (
          <p className="mt-1.5 line-clamp-3 text-sm leading-6 text-ink-soft">{product.description}</p>
        ) : null}
      </>
    );
  };

  return (
    <div className="bg-surface-warm pb-10">
      <div className="mx-auto max-w-[1440px] px-4 pt-1 lg:px-12">
        <nav className="mb-3 flex items-center gap-1.5 overflow-hidden text-xs text-ink-soft" aria-label="Breadcrumb">
          <Link href="/" className="shrink-0 hover:text-accent">Home</Link>
          <span aria-hidden="true">›</span>
          <Link href="/shop" className="shrink-0 hover:text-accent">Shop</Link>
          <span aria-hidden="true">›</span>
          <Link href={categoryHref(product.category)} className="shrink-0 hover:text-accent">{categoryLabel}</Link>
          <span aria-hidden="true">›</span>
          <span className="truncate text-ink">{shortName}</span>
        </nav>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:items-start md:gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
          <div className="md:hidden">{renderHeading(true)}</div>

          <PdpGallery key={product.id} images={images} name={fullName} badge={badge} />

          <div className="min-w-0 rounded-2xl border border-border bg-white p-4 shadow-card md:p-5 lg:p-6">
            {sample ? (
              <p className="mb-3 rounded bg-ink px-3 py-2 text-xs font-semibold text-white">
                SAMPLE PAGE – not a real product. Shown only while you are building.
              </p>
            ) : null}
            <div className="hidden md:block">{renderHeading(false)}</div>

            <p className="mt-3 flex flex-wrap items-baseline gap-x-3">
              <span className="text-2xl font-bold text-accent lg:text-3xl">{priceText}</span>
              {compareText ? <span className="text-base text-ink-muted line-through">{compareText}</span> : null}
              {hasDiscount && percentOff > 0 ? (
                <span className="text-sm font-semibold text-[#1f8a57]">{percentOff}% Off</span>
              ) : null}
            </p>
            <p className="mt-0.5 text-xs text-ink-soft">MRP (Inclusive of all taxes)</p>
            {!isPreOrder && availability ? (
              <p
                className={cn(
                  "mt-2 flex items-center gap-1.5 text-sm font-medium",
                  !canPurchase ? "text-red-600" : effectiveStock <= 5 ? "text-[#b45309]" : "text-[#2f7d4f]",
                )}
              >
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
                {!canPurchase ? "Out of stock" : effectiveStock <= 5 ? `Only ${effectiveStock} left` : "In stock"}
              </p>
            ) : null}

            {sizeOptions.length > 1 ? (
              <div className="mt-5">
                <p className="text-sm font-semibold text-ink">
                  Choose your option : <span className="font-normal text-ink-soft">{optionLabels[selectedSize]}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {sizeOptions.map((option, index) => (
                    <button
                      key={`${option.label}-${index}`}
                      type="button"
                      onClick={() => setSelectedSize(index)}
                      aria-pressed={selectedSize === index}
                      className={cn(
                        "relative min-h-11 min-w-16 overflow-hidden rounded-xl border-2 bg-white px-4 text-sm font-medium text-ink transition-colors",
                        selectedSize === index ? "border-ink text-ink" : "border-ink/15 hover:border-ink/40",
                        // A diagonal line through an option that has run out.
                        !isPreOrder && option.stock <= 0 &&
                          "text-ink-muted after:absolute after:left-1/2 after:top-1/2 after:h-px after:w-[130%] after:-translate-x-1/2 after:-rotate-[35deg] after:bg-ink/50",
                      )}
                    >
                      {optionLabels[index]}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {isPreOrder ? (
              <div className="mt-5 rounded-sm bg-accent-pale p-3 text-sm text-ink">
                <p className="font-semibold text-accent">{availability?.label}</p>
                <p className="mt-1">Expected arrival: {formatPreOrderDate(product.preOrder?.expectedArrivalDate)}</p>
                {product.preOrder?.customerMessage ? <p className="mt-1">{product.preOrder.customerMessage}</p> : null}
              </div>
            ) : null}

            <div className="mt-4 space-y-3 border-t border-ink/10 pt-5">
              {canPurchase ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-ink">Quantity</span>
                  <div className="flex h-11 items-center rounded-full border border-ink/20">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, chosenQuantity - 1))}
                      disabled={chosenQuantity <= 1}
                      className="flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-30"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{chosenQuantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.min(maxQuantity, chosenQuantity + 1))}
                      disabled={chosenQuantity >= maxQuantity}
                      className="flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : null}
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  ref={buyButton}
                  type="button"
                  onClick={() => addToCart()}
                  disabled={!canPurchase}
                  className="flex h-14 w-full items-center justify-center rounded-full bg-cart text-base font-semibold text-white hover:bg-cart-dark disabled:cursor-not-allowed disabled:bg-cart disabled:opacity-50"
                >
                  {buttonLabel}
                </button>
                {canPurchase ? (
                  <button
                    type="button"
                    onClick={() => addToCart(true)}
                    className="flex h-14 w-full items-center justify-center rounded-full border-2 border-ink bg-white text-base font-semibold text-ink hover:bg-ink hover:text-white"
                  >
                    Buy Now
                  </button>
                ) : null}
              </div>
              <div className="mt-5">
                <PdpTrustStrip />
              </div>
            </div>
          </div>
        </div>
      </div>

      <ProductHighlights product={product} />

      <ProductSpecifications product={product} priceText={priceText} compareText={compareText} />

      <ManualDownload manual={product.howToUse} productName={fullName} slug={product.slug} />

      {relatedProducts.length > 0 && (
        <section className="mx-auto mt-14 max-w-[1440px] px-4 lg:px-12" aria-label="Recommended products">
          <h2 className="font-sans text-2xl font-bold text-ink sm:text-3xl">Recommended products</h2>
          <div className="mt-5 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible">
            {relatedProducts.map((p) => (
              <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-full">
                <HomeCard product={p} className="w-full sm:w-full" />
              </div>
            ))}
          </div>
        </section>
      )}

      <div id="reviews" className="mx-auto mt-14 max-w-[1100px] scroll-mt-28 px-4">
        {sample ? (
          <>
            <ReviewHeader average={0} count={0} />
            <p className="py-8 text-center text-sm text-ink-soft">No reviews yet.</p>
          </>
        ) : (
          <ProductReviews productId={product.id} productName={fullName} />
        )}
      </div>

      <BuyBar
        anchor={buyButton}
        image={firstRenderableImageSrc(...images) ?? undefined}
        name={shortName}
        price={priceText}
        comparePrice={compareText}
        options={optionLabels}
        selected={selectedSize}
        onSelect={setSelectedSize}
        label={buttonLabel}
        disabled={!canPurchase}
        onBuy={() => addToCart()}
      />
    </div>
  );
}
