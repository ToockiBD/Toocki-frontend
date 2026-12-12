"use client";

import { useEffect, Suspense, useCallback, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronDown, Filter, X } from "lucide-react";
import { HomeCard, PlaceholderCard } from "@/components/home/home-card";
import { sampleHref } from "@/lib/sample-product";
import { ProductListingLayout } from "@/components/product/product-listing-layout";
import { CategoryCircles } from "@/components/shop/category-circles";
import { CollectionBanner } from "@/components/shop/collection-banner";
import { CAPACITY_BANDS, PRICE_MAX, ShopFilters, WATTAGE_BANDS, type Band } from "@/components/shop/shop-filters";
import { Skeleton } from "@/components/ui/skeleton";
import { useProducts } from "@/hooks/use-products";
import { SORT_OPTIONS } from "@/constants/site";
import { TOOCKI_CATEGORIES } from "@/constants/toocki";
import type { Product } from "@/types/product";

const GRID_CLASSES = "grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4 xl:gap-4";
const CARD_CLASSES = "w-full sm:w-full";

/** Title band wording and pictures for the whole shop and for each category. */
const COLLECTIONS: Record<string, { text: string; art: string[] }> = {
  all: { text: "Power banks, chargers, cables and mobile accessories from Toocki, for charging at home, at work and on the road.", art: ["power-bank", "charger", "cable", "wireless-charger"] },
  "power-banks": { text: "Carry extra charge for your phone and other devices when there is no socket nearby.", art: ["hero-power-banks"] },
  chargers: { text: "Wall chargers for charging phones and other devices at home and in the office.", art: ["hero-chargers"] },
  cables: { text: "Charging and data cables for everyday connections.", art: ["hero-cables"] },
  "wireless-chargers": { text: "Set your phone down to charge, with no cable to plug into it.", art: ["hero-wireless"] },
  "car-chargers": { text: "Keep your phone charged while you drive.", art: ["car-charger"] },
  accessories: { text: "Earphones and other everyday accessories for your phone.", art: ["earphones"] },
};

/**
 * The flag-backed listings the homepage cards link to. The `tab` value is passed
 * through to the API, which applies the matching product flag as a hard filter —
 * so an empty result stays empty instead of falling back to the whole catalogue.
 */
const LISTING_TABS = {
  new: {
    title: "New Arrivals",
    description: "The latest Toocki products",
  },
  popular: {
    title: "Popular Picks",
    description: "Customer favourites",
  },
} as const;

type ListingTabKey = keyof typeof LISTING_TABS;

function paramOrNull(value: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === "all") return null;
  return trimmed;
}

function normalizeSort(value: string | null): string {
  if (!value) return "newest";
  if (value === "popularity") return "popular";
  return value;
}

function readListingTab(value: string | null): ListingTabKey | null {
  return value === "new" || value === "popular" ? value : null;
}

function buildApiParams(params: URLSearchParams): Record<string, string> {
  const api: Record<string, string> = {};
  const brand = paramOrNull(params.get("brand"));
  const cat = paramOrNull(params.get("category"));
  const s = paramOrNull(params.get("search"));
  const sort = normalizeSort(params.get("sort"));
  const minP = params.get("minPrice");
  const maxP = params.get("maxPrice");
  const page = params.get("page");
  for (const key of ["minCapacity", "maxCapacity", "minWattage", "maxWattage"]) {
    const value = params.get(key);
    if (value && Number.isFinite(Number(value))) api[key] = value;
  }
  const featured = paramOrNull(params.get("featured"));
  const bestSeller = paramOrNull(params.get("bestSeller"));
  const inStock = paramOrNull(params.get("inStock"));
  const tab = readListingTab(params.get("tab"));

  if (brand) api.brand = brand;
  if (cat) api.category = cat;
  if (s) api.search = s;
  if (sort) api.sort = sort;
  if (minP) api.minPrice = minP;
  if (maxP) api.maxPrice = maxP;
  if (page) api.page = page;
  if (featured) api.featured = featured;
  if (bestSeller) api.bestSeller = bestSeller;
  if (inStock) api.inStock = inStock;
  if (tab) api.tab = tab;
  api.limit = "12";

  return api;
}

function formatParamLabel(value: string): string {
  return value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function SortSelect({ activeSort, onChange, className }: { activeSort: string; onChange: (value: string) => void; className: string }) {
  return (
    <select value={activeSort} onChange={(event) => onChange(event.target.value)} aria-label="Sort by" className={className}>
      {SORT_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const selectedCategory = paramOrNull(searchParams.get("category"));
  const activeSort = normalizeSort(searchParams.get("sort"));
  const searchQuery = paramOrNull(searchParams.get("search")) || "";
  const activeMinPrice = searchParams.get("minPrice") || "";
  const activeMaxPrice = searchParams.get("maxPrice") || "";
  const activeListingTab = readListingTab(searchParams.get("tab"));
  const listingTab = activeListingTab ? LISTING_TABS[activeListingTab] : null;

  const pushParams = useCallback(
    (mutate: (next: URLSearchParams) => void, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      mutate(next);
      if (resetPage) next.delete("page");

      const query = next.toString();
      router.push(query ? `/shop?${query}` : "/shop", { scroll: false });
    },
    [searchParams, router],
  );

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      pushParams(
        (next) => {
          if (value === null || value === "all" || value === "") {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        },
        key !== "page",
      );
    },
    [pushParams],
  );

  const setPage = useCallback(
    (page: number) => {
      pushParams(
        (next) => {
          if (page <= 1) {
            next.delete("page");
          } else {
            next.set("page", String(page));
          }
        },
        false,
      );
    },
    [pushParams],
  );

  const clearFilters = useCallback(() => {
    pushParams((next) => {
      [
        "brand",
        "minPrice",
        "maxPrice",
        "featured",
        "bestSeller",
        "inStock",
        "search",
        "minCapacity",
        "maxCapacity",
        "minWattage",
        "maxWattage",
      ].forEach((key) => next.delete(key));
    });
  }, [pushParams]);

  const applyPriceRange = useCallback(
    (min: number, max: number) => {
      pushParams((next) => {
        if (min <= 0 && max >= PRICE_MAX) {
          next.delete("minPrice");
          next.delete("maxPrice");
          return;
        }

        next.set("minPrice", String(min));
        next.set("maxPrice", String(max));
      });
    },
    [pushParams],
  );

  const setBand = useCallback(
    (minKey: string, maxKey: string, band: Band | null) => {
      pushParams((next) => {
        next.delete(minKey);
        next.delete(maxKey);
        if (band?.min !== undefined) next.set(minKey, String(band.min));
        if (band?.max !== undefined) next.set(maxKey, String(band.max));
      });
    },
    [pushParams],
  );

  const readBand = (minKey: string, maxKey: string) => {
    const min = searchParams.get(minKey);
    const max = searchParams.get(maxKey);
    return { min: min === null ? undefined : Number(min), max: max === null ? undefined : Number(max) };
  };

  const apiParams = useMemo(() => buildApiParams(searchParams), [searchParams]);

  const {
    data: productsResponse,
    isLoading,
    isError,
    refetch,
  } = useProducts(apiParams);
  const products = productsResponse?.products ?? [];
  const currentPage = productsResponse?.page ?? 1;
  const totalPages = productsResponse?.totalPages ?? 1;
  const totalProducts = productsResponse?.count ?? products.length;

  useEffect(() => {
    if (isLoading || !productsResponse) return;

    const requestedPage = Number(searchParams.get("page") || 1);
    if (requestedPage < 1) {
      setPage(1);
      return;
    }

    if (
      productsResponse.totalPages > 0 &&
      requestedPage > productsResponse.totalPages
    ) {
      setPage(productsResponse.totalPages);
    }
  }, [isLoading, productsResponse, searchParams, setPage]);

  const activeFilterChips = useMemo(() => {
    const chips: { id: string; label: string; remove: () => void }[] = [];

    const brand = paramOrNull(searchParams.get("brand"));
    const featured = paramOrNull(searchParams.get("featured"));
    const bestSeller = paramOrNull(searchParams.get("bestSeller"));
    const inStock = paramOrNull(searchParams.get("inStock"));

    if (brand) {
      chips.push({
        id: "brand",
        label: formatParamLabel(brand),
        remove: () => updateParam("brand", null),
      });
    }

    if (activeMinPrice || activeMaxPrice) {
      chips.push({
        id: "price",
        label: `\u09f3${activeMinPrice || 0} - \u09f3${activeMaxPrice || PRICE_MAX}`,
        remove: () =>
          pushParams((next) => {
            next.delete("minPrice");
            next.delete("maxPrice");
          }),
      });
    }

    if (featured) {
      chips.push({
        id: "featured",
        label: "Featured",
        remove: () => updateParam("featured", null),
      });
    }

    if (bestSeller) {
      chips.push({
        id: "bestSeller",
        label: "Best Seller",
        remove: () => updateParam("bestSeller", null),
      });
    }

    if (inStock) {
      chips.push({
        id: "inStock",
        label: "In Stock",
        remove: () => updateParam("inStock", null),
      });
    }

    for (const [id, minKey, maxKey, bands] of [
      ["capacity", "minCapacity", "maxCapacity", CAPACITY_BANDS],
      ["wattage", "minWattage", "maxWattage", WATTAGE_BANDS],
    ] as const) {
      const min = searchParams.get(minKey);
      const max = searchParams.get(maxKey);
      if (min === null && max === null) continue;
      const band = bands.find((item) => String(item.min ?? "") === (min ?? "") && String(item.max ?? "") === (max ?? ""));
      chips.push({
        id,
        label: band?.label ?? `${min ?? 0} – ${max ?? "+"}`,
        remove: () => setBand(minKey, maxKey, null),
      });
    }

    return chips;
  }, [
    setBand,
    activeMaxPrice,
    activeMinPrice,
    searchParams,
    pushParams,
    updateParam,
  ]);

  const activeFilterCount = activeFilterChips.length;

  // Until there are real products, labelled samples stand in. They are a design
  // aid: a live store never shows them. Samples have no price or stock, so those
  // filters match none.
  const useSamples = process.env.NODE_ENV !== "production" && !isLoading && products.length === 0;
  const chosen = TOOCKI_CATEGORIES.find((category) => category.slug === selectedCategory);
  const searchLabel = searchQuery.trim();
  const samples =
    !useSamples || activeFilterCount > 0
      ? []
      : (chosen ? Array.from({ length: 4 }, () => chosen) : selectedCategory ? [] : [...TOOCKI_CATEGORIES]).filter(
          (category) => category.single.toLowerCase().includes(searchLabel.toLowerCase()),
        );
  const shownCount = useSamples ? samples.length : totalProducts;
  const currentPageLabel = Math.max(1, currentPage);

  const collection = COLLECTIONS[selectedCategory ?? "all"] ?? COLLECTIONS.all;
  const title = searchLabel
    ? `Search results for "${searchLabel}"`
    : listingTab?.title ?? chosen?.label ?? "Shop All";
  return (
    <ProductListingLayout
      banner={
        <>
          <CollectionBanner
            title={title}
            text={searchLabel ? "Search again from the header, or choose a category below." : listingTab?.description ?? collection.text}
            art={collection.art}
          />
          <CategoryCircles selected={selectedCategory} onSelect={(slug) => updateParam("category", slug)} />
        </>
      }
      filters={
        <ShopFilters
          inStock={Boolean(paramOrNull(searchParams.get("inStock")))}
          minPrice={Number(activeMinPrice) || 0}
          maxPrice={Math.min(Number(activeMaxPrice) || PRICE_MAX, PRICE_MAX)}
          onStockChange={(checked) => updateParam("inStock", checked ? "true" : null)}
          onPriceApply={applyPriceRange}
          capacity={readBand("minCapacity", "maxCapacity")}
          wattage={readBand("minWattage", "maxWattage")}
          onCapacityChange={(band) => setBand("minCapacity", "maxCapacity", band)}
          onWattageChange={(band) => setBand("minWattage", "maxWattage", band)}
        />
      }
      filterCount={activeFilterCount}
      countLabel={isLoading ? "Loading products" : `Showing ${shownCount} ${useSamples ? "Sample " : ""}Product${shownCount !== 1 ? "s" : ""}`}
      sort={
        <label className="flex items-center text-sm text-ink">
          Sort By:
          <span className="relative ml-1">
            <SortSelect activeSort={activeSort} onChange={(value) => updateParam("sort", value)} className="appearance-none bg-transparent py-1 pl-1 pr-6 outline-hidden focus-visible:ring-1" />
            <ChevronDown className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2" />
          </span>
        </label>
      }
      sortSelect={<SortSelect activeSort={activeSort} onChange={(value) => updateParam("sort", value)} className="absolute inset-0 w-full opacity-0" />}
      chips={
        activeFilterCount > 0 || searchLabel ? (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {activeFilterChips.map((chip) => (
              <button key={chip.id} type="button" onClick={chip.remove} className="inline-flex h-8 items-center gap-2 rounded-full bg-white px-3 text-sm text-ink">
                {chip.label}
                <X className="h-3.5 w-3.5 text-ink/50" />
              </button>
            ))}
            <button type="button" onClick={clearFilters} className="h-8 px-1 text-sm font-semibold text-accent">
              Clear all
            </button>
          </div>
        ) : null
      }
    >
      {isLoading ? (
        <div className={GRID_CLASSES}>
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[3/4] w-full rounded-sm bg-ink/[0.04]" />
          ))}
        </div>
      ) : samples.length > 0 ? (
        <div className={GRID_CLASSES}>
          {samples.map((category, index) => (
            <PlaceholderCard key={`${category.slug}-${index}`} art={category.art} label={category.single} className={CARD_CLASSES} href={sampleHref(category.slug)} />
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
          <div className={GRID_CLASSES}>
            {products.map((product: Product) => (
              <HomeCard key={product.id} product={product} className={CARD_CLASSES} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={() => setPage(currentPageLabel - 1)} disabled={currentPageLabel <= 1} className="rounded-full border border-border bg-white px-5 py-2.5 text-sm font-medium text-ink disabled:opacity-50">
                Previous
              </button>
              <span className="text-sm font-medium text-ink/50">
                Page {currentPageLabel} of {totalPages}
              </span>
              <button type="button" onClick={() => setPage(currentPageLabel + 1)} disabled={currentPageLabel >= totalPages} className="rounded-full border border-border bg-white px-5 py-2.5 text-sm font-medium text-ink disabled:opacity-50">
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center rounded-sm bg-white px-4 py-16 text-center">
          <Filter className="mb-4 h-7 w-7 text-ink/20" />
          <h2 className="text-lg font-semibold text-ink">{isError && !useSamples ? "Unable to load products" : "No products found"}</h2>
          <p className="mt-1 max-w-sm text-sm text-ink/50">
            {isError && !useSamples ? "Please try again in a moment." : "Try another category or clear the filters."}
          </p>
          {isError && !useSamples ? (
            <button type="button" onClick={() => void refetch()} className="mt-5 rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white">
              Retry
            </button>
          ) : null}
        </div>
      )}
    </ProductListingLayout>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-8">
          <div className={GRID_CLASSES}>
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="aspect-[3/4] w-full rounded-2xl bg-ink/[0.04]" />
                <Skeleton className="h-4 w-3/4 bg-ink/[0.04]" />
                <Skeleton className="h-4 w-1/2 bg-ink/[0.04]" />
              </div>
            ))}
          </div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
