import type { Product } from "@/types/product";

/** Taka saved against the compare-at price; 0 when the product is not discounted. */
export function savingsOf(product: Pick<Product, "price" | "compareAtPrice">): number {
  const compare = product.compareAtPrice ?? 0;
  return compare > product.price ? Math.round(compare - product.price) : 0;
}
