"use client";

import { Carousel } from "@/components/home/carousel";
import { HomeCard, PlaceholderCard } from "@/components/home/home-card";
import { sampleHref } from "@/lib/sample-product";
import { TOOCKI_CATEGORIES } from "@/constants/toocki";
import { useProducts } from "@/hooks/use-products";

/** Products for a filter, or labelled placeholders while there are none. */
export function ProductCarousel({ filters, href }: { filters: Record<string, string>; href: string }) {
  const { data } = useProducts(filters);
  const products = (data?.products ?? []).filter((product) => product.category !== "combo");

  const chosen = TOOCKI_CATEGORIES.find((category) => category.slug === filters.category);
  const placeholders = chosen ? Array.from({ length: 6 }, () => chosen) : TOOCKI_CATEGORIES;

  // Sample cards are a design aid; a live store never shows them.
  if (products.length === 0 && process.env.NODE_ENV === "production") {
    return <p className="rounded-md bg-white py-10 text-center text-sm text-ink-soft">Products coming soon.</p>;
  }

  return (
    <Carousel href={href}>
      {products.length > 0
        ? products.map((product) => <HomeCard key={product.id} product={product} />)
        : placeholders.map((category, index) => (
            <PlaceholderCard key={`${category.slug}-${index}`} art={category.art} label={category.single} href={sampleHref(category.slug)} />
          ))}
    </Carousel>
  );
}
