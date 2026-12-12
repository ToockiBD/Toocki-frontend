"use client";

import Link from "next/link";
import { useMemo, useRef } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { ProductImage } from "@/components/common/product-image";
import { TOOCKI_CATEGORIES } from "@/constants/toocki";
import { getProductAvailability } from "@/lib/pre-order";
import { productShortName } from "@/lib/product-name";
import { productPath } from "@/lib/product-path";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart.store";
import { uniqueProducts, useRecentlyViewedStore } from "@/store/recently-viewed.store";

const cardClass = "w-36 shrink-0 snap-start";
const frameClass = "relative aspect-square overflow-hidden rounded-sm border border-[#f1e9d8] bg-[#fffbee]";
const addClass = "absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-sm bg-accent text-white disabled:opacity-40";
const arrowClass = "flex h-8 w-8 items-center justify-center text-ink/50 hover:text-ink";

/** Samples only outside production, so the layout can be seen before there are products. */
const SHOW_SAMPLES = process.env.NODE_ENV !== "production";

export function EmptyCart() {
  const closeCart = useCartStore((state) => state.closeCart);
  const addItem = useCartStore((state) => state.addItem);
  const saved = useRecentlyViewedStore((state) => state.products);
  // Lists saved before the store matched on slug can hold the same product twice.
  const products = useMemo(() => uniqueProducts(saved), [saved]);
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => track.current?.scrollBy({ left: direction * 160, behavior: "smooth" });

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="px-6 py-8 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/empty-bag.svg" alt="" className="mx-auto h-32" />
        <p className="mt-4 text-lg font-bold text-ink">Nothing in your cart!</p>
        <p className="mt-2 text-sm text-ink-soft">Browse our collection and products</p>
        <Link href="/shop" onClick={closeCart} className="mt-5 inline-block rounded-[12px] bg-accent px-6 py-3 text-base font-bold text-white no-underline">
          Shop Now
        </Link>
      </div>

      {products.length > 0 || SHOW_SAMPLES ? (
        <div className="bg-gradient-to-b from-[#ffeee6] to-white px-5 py-6">
          <div className="flex items-center justify-between">
            <p className="text-base font-bold text-ink">You recently viewed</p>
            <div className="flex">
              <button type="button" onClick={() => move(-1)} className={arrowClass} aria-label="Previous products">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => move(1)} className={arrowClass} aria-label="Next products">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div ref={track} className="mt-4 flex snap-x gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {products.length > 0
              ? products.map((product) => {
                  const name = productShortName(product);

                  return (
                    <div key={product.id} className={cardClass}>
                      <div className={frameClass}>
                        <Link href={productPath(product)} onClick={closeCart} aria-label={name}>
                          <ProductImage src={product.images?.[0]} alt={name} fallbackId={product.id} fill sizes="144px" className="object-contain" deliveryPreset="thumbnail" />
                        </Link>
                        <button
                          type="button"
                          className={addClass}
                          disabled={!getProductAvailability(product).isAvailable}
                          onClick={() => addItem(product, 1)}
                          aria-label={`Add ${name} to cart`}
                        >
                          <Plus className="h-5 w-5" />
                        </button>
                      </div>
                      <p className="mt-2 truncate text-sm text-ink">{name}</p>
                      <p className="mt-1 text-sm font-bold text-ink">{formatPrice(product.price)}</p>
                    </div>
                  );
                })
              : TOOCKI_CATEGORIES.map(({ slug, single, art }) => (
                  <div key={slug} className={cardClass}>
                    <div className={frameClass}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/art/${art}.svg`} alt="" className="h-full w-full object-contain p-3" />
                      <span className="absolute left-2 top-2 rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">Sample</span>
                      <span className={`${addClass} opacity-40`} aria-hidden="true">
                        <Plus className="h-5 w-5" />
                      </span>
                    </div>
                    <p className="mt-2 truncate text-sm text-ink">{single}</p>
                    <p className="mt-1 text-sm font-bold text-ink">Price coming soon</p>
                  </div>
                ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
