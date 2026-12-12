import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Product } from "@/types/product";

const LIMIT = 8;

/** Same product, whichever id it was saved under (ids change when the catalogue is re-imported). */
const isSameProduct = (a: Product, b: Product) => a.id === b.id || (!!a.slug && a.slug === b.slug);

/** Drops repeats from a saved list, keeping the first (newest) of each product. */
export function uniqueProducts(products: Product[]): Product[] {
  // An entry with no id cannot be a list key, so it is dropped as well.
  const withId = products.filter((product) => !!product.id);
  return withId.filter((product, index) => withId.findIndex((other) => isSameProduct(other, product)) === index);
}

interface RecentlyViewedState {
  products: Product[];
  record: (product: Product) => void;
}

/** Products this browser has opened, newest first. Shown in the empty cart. */
export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      products: [],
      record: (product) =>
        set((state) => ({
          products: [product, ...state.products.filter((item) => !isSameProduct(item, product))].slice(0, LIMIT),
        })),
    }),
    { name: "toocki-recently-viewed", storage: createJSONStorage(() => localStorage) },
  ),
);
