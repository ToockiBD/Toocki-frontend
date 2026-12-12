"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AlertCircle, Check, Loader2, Minus, Plus, Star } from "lucide-react";
import { useProduct, useRelatedProducts } from "@/hooks/use-products";
import { useCartStore } from "@/store/cart.store";
import { useToastStore } from "@/store/toast.store";
import { useRecentlyViewedStore } from "@/store/recently-viewed.store";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductReviews, ReviewHeader } from "@/components/product/product-reviews";
import { PdpGallery } from "@/components/product/pdp-gallery";
import { HelpBox, ProductFolds, SpecsAndManual, TrustRow } from "@/components/product/pdp-info-blocks";
import { BuyBar } from "@/components/product/buy-bar";
import { OrderByChat } from "@/components/product/order-by-chat";
import { DeliveryInfo } from "@/components/product/delivery-info";
import { cn, formatPrice } from "@/lib/utils";
import {
  formatPreOrderDate,
  getProductAvailability,
  isPreOrderProduct,
} from "@/lib/pre-order";
import { firstRenderableImageSrc, isRenderableImageSrc } from "@/lib/safe-image-src";
import { productFullName, productShortName } from "@/lib/product-name";
import { productPath } from "@/lib/product-path";
import { sampleProduct } from "@/lib/sample-product";
import type { Product, SizeOption } from "@/types/product";

function getErrorStatus(error: unknown) {
  return (error as { response?: { status?: number } } | undefined)?.response?.status;
}

/**
 * Related-product thumbnail.
 *
 * `p.images[0]` is a stored URL, and `next/image`'s default loader **throws** for
 * a host absent from `images.remotePatterns` — which removes this page, not just
 * the thumbnail. `lib/safe-image-src.ts` has the guard and the reasoning.
 */
function RelatedThumb({ product }: { product: Product }) {
  const src = firstRenderableImageSrc(...(product.images ?? []), product.hoverImage);

  if (!src) {
    return <div className="absolute inset-0 bg-[#f5f7f9]" aria-hidden="true" />;
  }

  return (
    <Image
      src={src}
      alt={productFullName(product)}
      fill
      className="object-contain"
      sizes="(max-width: 1024px) 50vw, 25vw"
    />
  );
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
  const highlights = (product.highlights ?? []).filter((item) => isRenderableImageSrc(item.image));
  const tiles = (product.tiles ?? []).filter((item) => isRenderableImageSrc(item.image));
  const shortName = productShortName(product);
  const fullName = productFullName(product);
  const tag = product.tags?.[0]?.replace(/[-_]+/g, " ");
  // The admin's "key ingredients" list is used as the feature list.
  const features = (product.keyIngredients ?? []).filter((item) => item?.name?.trim());
  const optionLabels = sizeOptions.map((option) => option.volume || option.label);
  const hasDiscount = !!compareAtPrice && compareAtPrice > displayPrice;
  // The sample shows where the prices go without inventing any.
  const priceText = sample ? "৳0,000" : formatPrice(displayPrice);
  const compareText = sample ? "৳0,000" : hasDiscount ? formatPrice(compareAtPrice) : undefined;
  const buttonLabel = !canPurchase && !isPreOrder ? "Out Of Stock" : (availability?.ctaLabel ?? "Add to Cart");
  const badge = product.isNew || product.tag === "new" ? "New" : product.isBestSeller || product.tag === "best" ? "Bestseller" : undefined;

  return (
    <div className="bg-surface-warm pb-10">
      <div className="mx-auto max-w-[1440px] px-4 pt-1 lg:px-12">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:items-start md:gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
          <PdpGallery key={product.id} images={images} name={fullName} badge={badge} />

          <div className="min-w-0 rounded-sm bg-white p-3 md:p-4 lg:p-5">
            {sample ? (
              <p className="mb-3 rounded bg-ink px-3 py-2 text-xs font-semibold text-white">
                SAMPLE PAGE – not a real product. Shown only while you are building.
              </p>
            ) : null}
            {tag ? (
              <span className="mb-1 inline-block rounded bg-[#fbefcd] px-2.5 py-1 text-xs capitalize text-ink">{tag}</span>
            ) : null}
            <h1 className="break-words font-sans! text-2xl font-semibold! leading-tight text-ink lg:text-[28px]">{shortName}</h1>
            {fullName !== shortName ? <p className="mt-1.5 text-base leading-6 text-ink">{fullName}</p> : null}

            {product.reviewCount > 0 || sample ? (
              <a href="#reviews" className="mt-2 flex w-fit items-center gap-2 text-sm text-ink-soft">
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
                {product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"}
              </a>
            ) : null}

            <p className="mt-3 flex flex-wrap items-baseline gap-x-4">
              <span className="text-2xl font-bold text-accent lg:text-[28px]">{priceText}</span>
              {compareText ? <span className="text-base text-ink-muted line-through">{compareText}</span> : null}
            </p>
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
                <p className="text-sm uppercase text-ink">
                  Option: <span className="font-semibold">{optionLabels[selectedSize]}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {sizeOptions.map((option, index) => (
                    <button
                      key={`${option.label}-${index}`}
                      type="button"
                      onClick={() => setSelectedSize(index)}
                      aria-pressed={selectedSize === index}
                      className={cn(
                        "relative min-h-11 min-w-14 overflow-hidden rounded-sm border bg-white px-3 text-sm text-ink",
                        selectedSize === index ? "border-ink font-semibold" : "border-ink/20",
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

            {features.length > 0 ? (
              <ul className="mt-5 grid grid-cols-1 gap-x-4 gap-y-2 border-t border-ink/10 pt-4 text-sm text-ink lg:grid-cols-2">
                {features.map((item, index) => (
                  <li key={`${item.name}-${index}`} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
                    {item.name}
                  </li>
                ))}
              </ul>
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
              <OrderByChat productName={product.name} />
              <DeliveryInfo />
              <TrustRow />
              <div className="pt-2">
                <ProductFolds description={product.longDescription || product.description} />
              </div>
              <HelpBox />
            </div>
          </div>
        </div>
      </div>

      {highlights.length > 0 ? (
        <div className="mx-auto mt-10 max-w-[800px] space-y-10 px-4">
          {highlights.map((item) => (
            <section key={item.title}>
              <div className="relative aspect-[8/5] overflow-hidden rounded-sm bg-white">
                <Image src={item.image} alt={item.title} fill sizes="(max-width: 800px) 100vw, 768px" className="object-contain" />
              </div>
              <h2 className="mt-3 font-sans! text-lg font-semibold! text-ink">{item.title}</h2>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{item.text}</p>
            </section>
          ))}
        </div>
      ) : null}

      {tiles.length > 0 ? (
        <ul className="mx-auto mt-10 grid max-w-[1440px] gap-x-4 gap-y-8 px-4 md:grid-cols-3 lg:grid-cols-4 lg:px-12">
          {tiles.map((item) => (
            <li key={item.title}>
              <div className="relative aspect-square overflow-hidden rounded-sm bg-white">
                <Image src={item.image} alt="" fill sizes="(max-width: 768px) 100vw, 25vw" className="object-contain p-4" />
              </div>
              <h3 className="mt-3 font-sans! text-base font-semibold! text-ink">{item.title}</h3>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{item.text}</p>
            </li>
          ))}
        </ul>
      ) : null}

      {/* The admin's "ingredients" text holds the specifications, "how to use" the manual. */}
      <SpecsAndManual specs={product.ingredients} manual={product.howToUse} />

      <div id="reviews" className="mx-auto mt-10 max-w-[1100px] scroll-mt-28 px-4">
        {sample ? (
          <>
            <ReviewHeader average={0} count={0} />
            <p className="py-8 text-center text-sm text-ink-soft">No reviews yet.</p>
          </>
        ) : (
          <ProductReviews productId={product.id} productName={fullName} />
        )}
      </div>

      {relatedProducts.length > 0 && (
        <section className="mx-auto mt-12 max-w-[1440px] px-4 lg:px-12">
          <h2 className="text-center font-sans! text-2xl font-semibold! text-ink">You May Also Like</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <Link key={p.id} href={productPath(p)} className="block rounded-sm bg-white p-1.5 no-underline">
                <span className="relative block aspect-square overflow-hidden rounded-sm bg-[#f5f7f9]">
                  <RelatedThumb product={p} />
                </span>
                <span className="block px-1.5 pb-2 pt-3">
                  <span className="line-clamp-2 text-sm font-semibold text-ink">{productShortName(p)}</span>
                  <span className="mt-1 block text-base font-bold text-accent">{formatPrice(p.price)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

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
