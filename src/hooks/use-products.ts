"use client";

import { useQuery } from "@tanstack/react-query";
import { CATALOG_2026_PRODUCTS } from "@/constants/catalog-2026";
import { productService } from "@/services/product.service";
import type { Product } from "@/types/product";
import type { PaginatedProductsResponse } from "@/services/product.service";

/**
 * Local preview fallback.
 *
 * The live catalogue is always API-driven. When there is no API on a developer's
 * machine, the bundled catalogue keeps the storefront reviewable. This branch is
 * compiled out of production builds.
 */
const USE_LOCAL_CATALOG = process.env.NODE_ENV !== "production";

function localCatalog(): Product[] {
  return USE_LOCAL_CATALOG ? [...CATALOG_2026_PRODUCTS] : [];
}

function readNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function wattageOf(product: Product): number {
  const match = `${product.shortName ?? ""} ${product.name} ${product.description}`.match(/(\d+(?:\.\d+)?)\s*W/i);
  return match ? Number(match[1]) : 0;
}

function capacityOf(product: Product): number {
  const values = [
    product.volume ?? "",
    product.name,
    product.shortName ?? "",
    product.description,
  ];
  for (const value of values) {
    const match = value.match(/(\d+(?:\.\d+)?)\s*mAh/i);
    if (match) return Number(match[1]);
  }
  return 0;
}

function matchesFilters(product: Product, filters?: Record<string, string>): boolean {
  if (!filters) return true;

  const brand = filters.brand?.trim().toLowerCase();
  if (brand && product.brand?.toLowerCase() !== brand) return false;

  const category = filters.category?.trim().toLowerCase();
  if (category && product.category?.toLowerCase() !== category) return false;

  const search = filters.search?.trim().toLowerCase();
  if (search) {
    const haystack = [
      product.name,
      product.shortName ?? "",
      product.description,
      product.brand,
      product.category,
      ...(product.tags ?? []),
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(search)) return false;
  }

  const minPrice = readNumber(filters.minPrice);
  if (minPrice !== undefined && product.price < minPrice) return false;
  const maxPrice = readNumber(filters.maxPrice);
  if (maxPrice !== undefined && product.price > maxPrice) return false;

  const minWattage = readNumber(filters.minWattage);
  if (minWattage !== undefined && wattageOf(product) < minWattage) return false;
  const maxWattage = readNumber(filters.maxWattage);
  if (maxWattage !== undefined && wattageOf(product) > maxWattage) return false;

  const minCapacity = readNumber(filters.minCapacity);
  if (minCapacity !== undefined && capacityOf(product) < minCapacity) return false;
  const maxCapacity = readNumber(filters.maxCapacity);
  if (maxCapacity !== undefined && capacityOf(product) > maxCapacity) return false;

  if (filters.inStock === "true" && product.stock <= 0 && product.availabilityMode !== "pre_order") {
    return false;
  }

  if (filters.bestSeller === "true" && !product.isBestSeller) return false;
  if (filters.featured === "true" && !product.isBestSeller && !product.isPopularPick) return false;

  const tab = filters.tab?.toLowerCase();
  if (tab === "new" && !product.isNewArrival) return false;
  if (tab === "popular" && !product.isPopularPick) return false;
  if ((tab === "bestseller" || tab === "best-seller") && !product.isBestSeller) return false;

  return true;
}

function sortLocalProducts(products: Product[], sort: string | undefined): Product[] {
  const sorted = [...products];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "rating":
      return sorted.sort((a, b) => b.rating - a.rating);
    case "popular":
      return sorted.sort((a, b) => Number(b.isPopularPick ?? false) - Number(a.isPopularPick ?? false));
    default:
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

function localProductsResponse(filters?: Record<string, string>): PaginatedProductsResponse {
  const products = sortLocalProducts(localCatalog().filter((p) => matchesFilters(p, filters)), filters?.sort);
  const page = Math.max(1, readNumber(filters?.page) ?? 1);
  const limit = Math.max(1, readNumber(filters?.limit) ?? 12);
  const totalPages = Math.max(1, Math.ceil(products.length / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;

  return {
    success: true,
    count: products.length,
    totalProducts: products.length,
    page: safePage,
    limit,
    totalPages,
    products: products.slice(start, start + limit),
  };
}

async function fetchProducts(
  filters?: Record<string, string>
): Promise<PaginatedProductsResponse> {
  try {
    return await productService.getAll(filters);
  } catch (error) {
    if (localCatalog().length === 0) throw error;
    return localProductsResponse(filters);
  }
}

async function fetchProductBySlug(slug: string): Promise<Product> {
  try {
    return await productService.getBySlug(slug);
  } catch (error) {
    const local = localCatalog().find((product) => product.slug === slug);
    if (!local) throw error;
    return local;
  }
}

async function fetchRelatedProducts(
  category: string,
  excludeId: string
): Promise<Product[]> {
  try {
    return await productService.getRelated(category, excludeId);
  } catch {
    return localCatalog()
      .filter((product) => product.category === category && product.id !== excludeId)
      .slice(0, 4);
  }
}

async function fetchProductsByTab(
  tab: "bestseller" | "new",
  limit = 8
): Promise<Product[]> {
  try {
    const res = await productService.getByTab(tab, limit);
    return res.products;
  } catch {
    return localProductsResponse({ tab, limit: String(limit) }).products;
  }
}

export function useProducts(filters?: Record<string, string>) {
  return useQuery({
    queryKey: ["products", filters],
    queryFn: () => fetchProducts(filters),
    retry: false,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: () => fetchProductBySlug(slug),
    enabled: !!slug,
    retry: false,
  });
}

export function useRelatedProducts(category: string, excludeId: string) {
  return useQuery({
    queryKey: ["related-products", category, excludeId],
    queryFn: () => fetchRelatedProducts(category, excludeId),
    enabled: !!category,
    retry: false,
  });
}

export function useCartRecommendations(productIds: string[]) {
  const uniqueProductIds = Array.from(new Set(productIds.filter(Boolean))).sort();

  return useQuery({
    queryKey: ["cart-cross-sell-recommendations", uniqueProductIds],
    queryFn: () => productService.getCartRecommendations(uniqueProductIds),
    enabled: uniqueProductIds.length > 0,
    retry: false,
  });
}

/** Hook: fetch products by tab - bestsellers or new arrivals */
export function useProductsByTab(
  tab: "bestseller" | "new",
  limit = 8
) {
  return useQuery({
    queryKey: ["products", "tab", tab, limit],
    queryFn: () => fetchProductsByTab(tab, limit),
    retry: false,
  });
}

export function useBestSellers() {
  return useQuery({
    queryKey: ["best-sellers"],
    queryFn: () => fetchProductsByTab("bestseller"),
    retry: false,
  });
}

export function useNewArrivals() {
  return useQuery({
    queryKey: ["new-arrivals"],
    queryFn: () => fetchProductsByTab("new"),
    retry: false,
  });
}
