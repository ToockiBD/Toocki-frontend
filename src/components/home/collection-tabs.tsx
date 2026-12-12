"use client";

import { useState } from "react";
import { ProductCarousel } from "@/components/home/product-carousel";
import { Section } from "@/components/home/section";
import { TOOCKI_CATEGORIES, categoryHref } from "@/constants/toocki";

export function CollectionTabs() {
  const [slug, setSlug] = useState<string>("chargers");

  return (
    <Section title="Shop by Product">
      <div className="mb-6 flex gap-2 overflow-x-auto [scrollbar-width:none] lg:justify-center">
        {TOOCKI_CATEGORIES.slice(0, 5).map((category) => (
          <button
            key={category.slug}
            type="button"
            onClick={() => setSlug(category.slug)}
            aria-pressed={slug === category.slug}
            className={`shrink-0 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
              slug === category.slug ? "bg-accent text-white" : "bg-white text-ink hover:bg-accent-pale"
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>
      <ProductCarousel key={slug} filters={{ category: slug, limit: "10" }} href={categoryHref(slug)} />
    </Section>
  );
}
