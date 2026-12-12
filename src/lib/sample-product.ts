import { TOOCKI_CATEGORIES } from "@/constants/toocki";
import { productPath } from "@/lib/product-path";
import type { Product } from "@/types/product";

/**
 * Development-only stand-ins, so the product page can be seen before any product
 * exists. Never returned in production, and never added to the bundled catalogue
 * (that feeds the sitemap and JSON-LD).
 */
const enabled = process.env.NODE_ENV !== "production";
const PREFIX = "sample-";

export function sampleHref(categorySlug: string): string | undefined {
  return enabled ? productPath({ brand: "Toocki", slug: `${PREFIX}${categorySlug}` }) : undefined;
}

export function sampleProduct(slug: string): Product | undefined {
  if (!enabled || !slug?.startsWith(PREFIX)) return undefined;
  const category = TOOCKI_CATEGORIES.find((item) => `${PREFIX}${item.slug}` === slug);
  if (!category) return undefined;

  // "Accessories" shows the other state: out of stock, one picture, no options.
  const soldOut = category.slug === "accessories";
  const art = `/art/${category.art}.svg`;
  const extras = ["hero-power-banks", "hero-chargers", "hero-cables", "hero-wireless"].map((name) => `/art/${name}.svg`);

  return {
    id: slug,
    slug,
    brand: "Toocki",
    category: category.slug,
    shortName: `Sample ${category.single}`,
    name: `Sample ${category.single} – one line saying what it is goes here`,
    description: "This is a sample page. Your product description will appear here.",
    price: 0,
    images: soldOut ? [art] : [art, ...extras],
    tags: ["Compatibility note"],
    keyIngredients: [
      { name: "Main feature, e.g. capacity or wattage" },
      { name: "Second feature, e.g. outputs" },
      { name: "Third feature, e.g. indicator or safety" },
      { name: "Fourth feature, e.g. compatible phones" },
    ],
    sizeOptions: soldOut
      ? undefined
      : [
          { label: "Black", volume: "", price: 0, stock: 5 },
          { label: "White", volume: "", price: 0, stock: 5 },
          { label: "Blue", volume: "", price: 0, stock: 0 },
        ],
    highlights: [
      {
        image: extras[0],
        title: "First highlight heading",
        text: "A large picture with a short paragraph under it, explaining one thing this product does well.",
      },
      {
        image: extras[1],
        title: "Second highlight heading",
        text: "Another picture and paragraph. Add as many as the product needs.",
      },
    ],
    tiles: [
      { image: art, title: "Tile heading one", text: "A short line about one detail." },
      { image: extras[1], title: "Tile heading two", text: "A short line about another detail." },
      { image: extras[2], title: "Tile heading three", text: "A short line about another detail." },
      { image: extras[3], title: "Tile heading four", text: "A short line about the warranty or what is in the box." },
    ],
    ingredients: "Capacity: to be added\nInput: to be added\nOutput: to be added\nCharging port: to be added\nWeight: to be added\nWarranty: to be added",
    howToUse: "The user manual text for this product goes here, one step on each line.",
    rating: 0,
    reviewCount: 0,
    stock: soldOut ? 0 : 5,
    createdAt: "",
  };
}
