"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeCard } from "@/components/home/home-card";
import { useCategoryBanners } from "@/hooks/use-category-banners";
import { useProducts } from "@/hooks/use-products";
import { categoryHref } from "@/constants/toocki";
import { safeHref } from "@/lib/safe-href";
import { isRenderableImageSrc } from "@/lib/safe-image-src";
import type { CategoryBanner } from "@/types/category-banner";
import type { Product } from "@/types/product";

/**
 * One product block per category, laid out like the reference brand page: the
 * admin's banner image on top, then the category name with a "View All" link on
 * the same line, then the grid. A block renders only if the category has products.
 */
const BLOCKS = [
  { slug: "cables", title: "Cables" },
  { slug: "chargers", title: "Chargers" },
  { slug: "car-chargers", title: "Car Chargers" },
  { slug: "power-banks", title: "Power Banks" },
  { slug: "wireless-chargers", title: "Wireless Chargers" },
  { slug: "accessories", title: "Accessories" },
] as const;

/** Wide banner, matching the reference layout's landscape strip (upload 1440 × 400 px). */
function CategoryBannerImage({ banner, title }: { banner: CategoryBanner | undefined; title: string }) {
  if (!banner || !isRenderableImageSrc(banner.imageUrl)) return null;

  const href = safeHref(banner.targetUrl) ?? categoryHref(banner.categorySlug);
  // eslint-disable-next-line @next/next/no-img-element
  const image = <img src={banner.imageUrl} alt={banner.altText || title} className="aspect-[1440/400] w-full rounded-lg object-cover" />;

  return (
    <Link href={href} className="block no-underline">
      {image}
    </Link>
  );
}

export function CategoryShowcase() {
  const { data } = useProducts({ limit: "100" });
  const { bySlug } = useCategoryBanners();
  const products = (data?.products ?? []).filter((product) => product.category !== "combo");

  const blocks = BLOCKS.map((block) => ({
    ...block,
    items: products.filter((product) => product.category === block.slug),
  })).filter((block) => block.items.length > 0);

  if (blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block) => (
        <section key={block.slug} className="mx-auto max-w-[1440px] px-4 py-6 lg:px-12 lg:py-8" aria-label={block.title}>
          <CategoryBannerImage banner={bySlug[block.slug]} title={block.title} />

          <div className="mb-4 mt-6 flex items-end justify-between gap-4">
            <h2 className="font-sans text-2xl font-semibold leading-tight text-ink lg:text-[28px]">{block.title}</h2>
            <Link
              href={categoryHref(block.slug)}
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-ink no-underline hover:text-accent"
            >
              View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {block.items.map((product: Product) => (
              <HomeCard key={product.id} product={product} className="w-full" />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
