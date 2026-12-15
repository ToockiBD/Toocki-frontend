"use client";

import Link from "next/link";
import { HomeCard } from "@/components/home/home-card";
import { ViewAllLink } from "@/components/home/view-all-link";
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
 * one line, then the grid. A block renders only if the category has products.
 */
const BLOCKS = [
  { slug: "cables", title: "Cables" },
  { slug: "chargers", title: "Chargers" },
  { slug: "car-chargers", title: "Car Chargers" },
  { slug: "power-banks", title: "Power Banks" },
  { slug: "wireless-chargers", title: "Wireless Chargers" },
  { slug: "accessories", title: "Accessories" },
] as const;

/** Bundled sample artwork shown until a banner is uploaded from the admin panel. */
const SAMPLE_BANNER_BY_SLUG: Record<string, string> = {
  cables: "/banners/cables-sample.svg",
  chargers: "/banners/chargers-sample.svg",
  "car-chargers": "/banners/car-chargers-sample.svg",
  "power-banks": "/banners/power-banks-sample.svg",
  "wireless-chargers": "/banners/wireless-chargers-sample.svg",
  accessories: "/banners/accessories-sample.svg",
};

/**
 * Wide banner strip. The image keeps its uploaded aspect ratio (no cropping) so
 * the artwork reads the same on phone, tablet and laptop. Recommended upload
 * size is around 1200 × 220 to 1440 × 400 px.
 */
function CategoryBannerImage({ banner, slug, title }: { banner: CategoryBanner | undefined; slug: string; title: string }) {
  const uploaded = banner && isRenderableImageSrc(banner.imageUrl) ? banner.imageUrl : null;
  const imageUrl = uploaded ?? SAMPLE_BANNER_BY_SLUG[slug];
  if (!imageUrl) return null;

  const href = safeHref(banner?.targetUrl) ?? categoryHref(slug);
  // eslint-disable-next-line @next/next/no-img-element
  const image = (
    <img
      src={imageUrl}
      alt={banner?.altText || `Toocki ${title} banner`}
      className="block h-auto w-full rounded-xl sm:rounded-2xl"
    />
  );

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
        <section key={block.slug} className="mx-auto max-w-[1440px] px-4 py-6 lg:px-12 lg:py-8" aria-label={`Toocki ${block.title}`}>
          <div className="mb-5 sm:mb-6">
            <CategoryBannerImage banner={bySlug[block.slug]} slug={block.slug} title={block.title} />
          </div>

          <div className="mb-4 flex min-h-14 items-center justify-between gap-3 rounded-[12px] border border-[#e9e9e9] bg-white px-3 py-2.5 shadow-sm sm:mb-5 sm:px-5 sm:py-3.5">
            <h2 className="font-sans text-lg font-semibold leading-7 text-ink md:text-xl">
              Toocki {block.title}
            </h2>
            <ViewAllLink href={categoryHref(block.slug)} />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 lg:gap-4">
            {block.items.map((product: Product) => (
              <HomeCard key={product.id} product={product} className="w-full sm:w-full" />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
