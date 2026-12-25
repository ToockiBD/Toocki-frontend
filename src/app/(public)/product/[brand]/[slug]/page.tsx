"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, Check, Heart, Loader2, Minus, Plus, ShieldCheck, ShoppingCart, Star, Zap } from "lucide-react";
import { useProduct, useRelatedProducts } from "@/hooks/use-products";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { useToastStore } from "@/store/toast.store";
import { useRecentlyViewedStore } from "@/store/recently-viewed.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductReviews, ReviewHeader } from "@/components/product/product-reviews";
import { PdpGallery } from "@/components/product/pdp-gallery";
import { ManualDownload, PdpTrustStrip, ProductHighlights, ProductSpecifications } from "@/components/product/pdp-sections";
import { BuyBar } from "@/components/product/buy-bar";
import { HomeCard } from "@/components/home/home-card";
import { WARRANTY_MONTHS } from "@/constants/site";
import { TOOCKI_CATEGORIES, categoryHref } from "@/constants/toocki";
import { cn, formatPrice } from "@/lib/utils";
import {
  formatPreOrderDate,
  getProductAvailability,
  isPreOrderProduct,
} from "@/lib/pre-order";
import { firstRenderableImageSrc, isRenderableImageSrc } from "@/lib/safe-image-src";
import { productFullName, productShortName } from "@/lib/product-name";
import { getCartAddOptions } from "@/lib/cart-add-interaction";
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
  const { isAuthenticated, _ready } = useAuthStore();
  const isWishlisted = useWishlistStore((s) => Boolean(product && s.isWishlisted(product.id)));
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const isTogglingWishlist = useWishlistStore((s) => Boolean(product && s.isToggling === product.id));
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

  const addToCart = (goToCheckout = false, source?: HTMLElement) => {
    if (!product || !canPurchase) return;

    if (sample) {
      addToast("This is a sample, so it cannot be added to the cart.", "info");
      return;
    }

    addItem(
      { ...product, price: displayPrice, compareAtPrice, itemType: productItemType },
      chosenQuantity,
      getCartAddOptions(goToCheckout ? undefined : source),
    );
    if (goToCheckout) {
      router.push("/checkout");
      return;
    }
  };

  const handleWishlist = async () => {
    if (!product || !_ready || isTogglingWishlist) return;

    if (!isAuthenticated) {
      addToast("Please sign in to use your wishlist", "info");
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    try {
      const nextState = await toggleWishlist(product.id, productItemType);
      addToast(nextState ? `${productShortName(product)} added to wishlist` : "Removed from wishlist", "info");
    } catch {
      addToast("Could not update wishlist. Please try again.", "error");
    }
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
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-neutral-800 sm:text-3xl">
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
  const optionLabels = sizeOptions.map((option) => option.volume || option.label);
  const hasDiscount = !!compareAtPrice && compareAtPrice > displayPrice;
  // The sample shows where the prices go without inventing any.
  const priceText = sample ? "৳0,000" : formatPrice(displayPrice);
  const compareText = sample ? "৳0,000" : hasDiscount ? formatPrice(compareAtPrice) : undefined;
  const percentOff = hasDiscount ? Math.round((1 - displayPrice / (compareAtPrice as number)) * 100) : 0;
  const savedAmount = hasDiscount && compareAtPrice ? compareAtPrice - displayPrice : 0;
  const buttonLabel = !canPurchase && !isPreOrder ? "Out Of Stock" : (availability?.ctaLabel ?? "Add to Cart");
  const badge = product.isNew || product.tag === "new" ? "New" : product.isBestSeller || product.tag === "best" ? "Bestseller" : undefined;
  const categoryLabel =
    TOOCKI_CATEGORIES.find((category) => category.slug === product.category)?.label ??
    product.category.replace(/[-_]+/g, " ");
  const brandLabel = product.brand?.trim() || "Toocki";
  const keyFeatures = (product.keyIngredients ?? [])
    .map((item) => item.name?.trim())
    .filter((name): name is string => Boolean(name));
  const selectedOption = sizeOptions[selectedSize];
  const selectedOptionLabel = selectedOption?.volume || selectedOption?.label || "";
  const optionAvailable = selectedOption ? isPreOrder || selectedOption.stock > 0 : canPurchase;
  const stockLabel = isPreOrder
    ? "Pre-order"
    : !canPurchase
      ? "Out of stock"
      : effectiveStock <= 5
        ? `Only ${effectiveStock} left`
        : "In stock";
  const stockPillClass = isPreOrder
    ? "bg-amber-50 text-amber-700"
    : !canPurchase
      ? "bg-red-50 text-red-600"
      : effectiveStock <= 5
        ? "bg-amber-50 text-amber-700"
        : "bg-emerald-50 text-emerald-700";

  return (
    <div className="bg-surface-warm pb-10">
      <div className="mx-auto max-w-[1240px] px-4 pt-1 lg:px-6">
        <nav className="mb-3 flex items-center gap-1.5 overflow-hidden text-sm text-zinc-500" aria-label="Breadcrumb">
          <Link href="/" className="shrink-0 hover:text-accent">Home</Link>
          <span aria-hidden="true">›</span>
          <Link href={categoryHref(product.category)} className="shrink-0 hover:text-accent">{categoryLabel}</Link>
          <span aria-hidden="true">›</span>
          <span className="truncate text-zinc-900">{shortName}</span>
        </nav>

        <section className="rounded-[1.75rem] bg-white p-4 shadow-xl shadow-zinc-900/5 ring-1 ring-zinc-100 sm:p-5 lg:p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start lg:gap-8 xl:gap-10">
            <PdpGallery key={product.id} images={images} name={fullName} badge={badge} />

            <div className="min-w-0">
              {sample ? (
                <p className="mb-3 rounded-xl bg-ink px-3 py-2 text-xs font-semibold text-white">
                  SAMPLE PAGE – not a real product. Shown only while you are building.
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-600">
                  {brandLabel}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                    stockPillClass,
                  )}
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                  {stockLabel}
                </span>
              </div>

              <h1 className="mt-3 break-words text-2xl font-bold leading-tight text-zinc-900 sm:text-[1.75rem]">
                {shortName}
              </h1>

              {keyFeatures.length > 0 ? (
                <ul className="mt-4 grid grid-cols-2 gap-2" aria-label="Key features">
                  {keyFeatures.map((feature, index) => (
                    <li
                      key={`${feature}-${index}`}
                      className="flex items-start gap-2 rounded-xl bg-zinc-50 px-2.5 py-2 text-xs leading-5 text-zinc-700 ring-1 ring-zinc-100 sm:px-3 sm:text-sm"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 break-words">{feature}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <a
                href="/warranty-registration"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3.5 py-1.5 text-sm font-medium text-sky-700 ring-1 ring-sky-100 transition hover:bg-sky-100"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {WARRANTY_MONTHS} Months Brand Warranty
              </a>

              <div className="mt-5 rounded-2xl bg-gradient-to-br from-orange-50 via-amber-50/50 to-white p-4 ring-1 ring-orange-100 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-[2rem]">{priceText}</p>
                      {hasDiscount && percentOff > 0 ? (
                        <span className="rounded-full bg-orange-500 px-2 py-0.5 text-xs font-bold text-white">
                          -{percentOff}%
                        </span>
                      ) : null}
                    </div>
                    {compareText || savedAmount > 0 ? (
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                        {compareText ? <span className="text-zinc-400 line-through">{compareText}</span> : null}
                        {savedAmount > 0 ? (
                          <span className="font-semibold text-emerald-700">You save {formatPrice(savedAmount)}</span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleWishlist()}
                    disabled={isTogglingWishlist}
                    aria-label={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-zinc-500 ring-1 ring-zinc-200 transition hover:text-rose-500 disabled:cursor-wait disabled:opacity-70",
                      isWishlisted && "text-rose-500",
                    )}
                  >
                    <Heart className={cn("h-[18px] w-[18px]", isWishlisted && "fill-current")} aria-hidden="true" />
                  </button>
                </div>

                <a
                  href="#reviews"
                  className="mt-2 inline-flex w-fit items-center gap-1.5 text-sm text-zinc-500"
                  aria-label={`${product.rating} out of 5 stars, ${product.reviewCount} ratings`}
                >
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-4 w-4",
                          star <= Math.round(product.rating > 0 ? product.rating : 5)
                            ? "fill-amber-400 text-amber-400"
                            : "text-zinc-300",
                        )}
                      />
                    ))}
                  </span>
                  <span>
                    {product.reviewCount > 0
                      ? `${product.rating.toFixed(1)} (${product.reviewCount} ratings)`
                      : "0 ratings"}
                  </span>
                </a>
              </div>

              {sizeOptions.length > 0 ? (
                <div className="mt-5">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
                    <span className="font-semibold text-zinc-900">Colour:</span>
                    <span className="text-zinc-600">{selectedOptionLabel}</span>
                    <span className={cn("font-medium", optionAvailable ? "text-emerald-600" : "text-red-500")}>
                      · {optionAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {sizeOptions.map((option, index) => {
                      const optionLabel = option.volume || option.label;
                      const available = isPreOrder || option.stock > 0;
                      const active = selectedSize === index;
                      return (
                        <button
                          key={`${option.label}-${index}`}
                          type="button"
                          onClick={() => setSelectedSize(index)}
                          aria-pressed={active}
                          className={cn(
                            "flex min-w-[4.75rem] flex-col items-center gap-1.5 rounded-xl px-3 py-2.5 ring-1 transition",
                            active
                              ? "bg-orange-50 ring-2 ring-accent"
                              : "bg-white ring-zinc-200 hover:ring-zinc-300",
                            !available && "opacity-50",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-7 w-7 items-center justify-center rounded-full",
                              active ? "bg-zinc-400 text-white" : "bg-zinc-200 text-transparent",
                            )}
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                          </span>
                          <span className="text-[11px] font-medium leading-tight text-zinc-600">{optionLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {isPreOrder ? (
                <div className="mt-5 rounded-2xl bg-accent-pale p-4 text-sm text-ink">
                  <p className="font-semibold text-accent">{availability?.label}</p>
                  <p className="mt-1">Expected arrival: {formatPreOrderDate(product.preOrder?.expectedArrivalDate)}</p>
                  {product.preOrder?.customerMessage ? <p className="mt-1">{product.preOrder.customerMessage}</p> : null}
                </div>
              ) : null}

              {canPurchase ? (
                <div className="mt-5 flex items-center gap-3">
                  <span className="text-sm font-medium text-zinc-700">Quantity</span>
                  <div className="flex h-10 items-center rounded-xl border border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, chosenQuantity - 1))}
                      disabled={chosenQuantity <= 1}
                      className="flex h-10 w-10 items-center justify-center rounded-l-xl disabled:opacity-30"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{chosenQuantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.min(maxQuantity, chosenQuantity + 1))}
                      disabled={chosenQuantity >= maxQuantity}
                      className="flex h-10 w-10 items-center justify-center rounded-r-xl disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : null}

              <div className={cn("mt-5 grid w-full gap-2.5", canPurchase ? "grid-cols-2" : "grid-cols-1")}>
                <button
                  ref={buyButton}
                  type="button"
                  onClick={(event) => addToCart(false, event.currentTarget)}
                  disabled={!canPurchase}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#1f1f1f] px-4 text-sm font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50 lg:h-[52px] lg:text-base"
                >
                  <ShoppingCart className="h-[18px] w-[18px] lg:h-5 lg:w-5" aria-hidden="true" />
                  {canPurchase ? buttonLabel : "Out of stock"}
                </button>
                {canPurchase ? (
                  <button
                    type="button"
                    onClick={() => addToCart(true)}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-dark lg:h-[52px] lg:text-base"
                  >
                    <Zap className="h-[18px] w-[18px] lg:h-5 lg:w-5" aria-hidden="true" />
                    Buy now
                  </button>
                ) : null}
              </div>

              <div className="mt-5">
                <PdpTrustStrip />
              </div>
            </div>
          </div>
        </section>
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
        onBuy={(event) => addToCart(false, event.currentTarget)}
      />
    </div>
  );
}
