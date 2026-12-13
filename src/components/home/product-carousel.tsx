"use client";

import { Carousel } from "@/components/home/carousel";
import { HomeCard } from "@/components/home/home-card";
import { useProducts } from "@/hooks/use-products";

/**
 * Products for a filter. An empty category shows a short note instead of the
 * placeholder cards that used to say "Product details coming soon".
 */
export function ProductCarousel({ filters, href }: { filters: Record<string, string>; href: string }) {
  const { data } = useProducts(filters);
  const products = (data?.products ?? []).filter((product) => product.category !== "combo");

  if (products.length === 0) {
    return <p className="rounded-md bg-white py-10 text-center text-sm text-ink-soft">No products here yet.</p>;
  }

  return (
    <Carousel href={href}>
      {products.map((product) => (
        <HomeCard key={product.id} product={product} />
      ))}
    </Carousel>
  );
}
