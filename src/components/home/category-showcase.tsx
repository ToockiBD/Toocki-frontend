"use client";

import Link from "next/link";
import { HomeCard } from "@/components/home/home-card";
import { useProducts } from "@/hooks/use-products";
import { categoryHref } from "@/constants/toocki";
import type { Product } from "@/types/product";

/**
 * One product block per category, styled after the reference brand page:
 * a wide hero banner, an orange category heading with a short subtitle, then
 * a full grid of that category's products. A block only renders when the
 * category actually has products, so empty categories never leave dead space.
 */
type CategoryBlock = {
  slug: string;
  title: string;
  tagline: string;
  subtitle: string;
  art: string;
};

const BLOCKS: readonly CategoryBlock[] = [
  {
    slug: "cables",
    title: "Toocki Cables",
    tagline: "Charge faster,\nlast longer",
    subtitle: "High-speed, durable charging cables for every device.",
    art: "hero-cables",
  },
  {
    slug: "chargers",
    title: "Toocki Chargers",
    tagline: "Power up\nanytime",
    subtitle: "Fast, safe and reliable charging for your everyday devices.",
    art: "hero-chargers",
  },
  {
    slug: "car-chargers",
    title: "Toocki Car Chargers",
    tagline: "Power on\nthe go",
    subtitle: "Keep every device charged on the road.",
    art: "car-charger",
  },
  {
    slug: "power-banks",
    title: "Toocki Power Banks",
    tagline: "Stay charged\nanywhere",
    subtitle: "Portable power that keeps up with your day.",
    art: "hero-power-banks",
  },
  {
    slug: "wireless-chargers",
    title: "Toocki Wireless Chargers",
    tagline: "Cable-free\nconvenience",
    subtitle: "Simply set down your device and charge.",
    art: "hero-wireless",
  },
  {
    slug: "accessories",
    title: "Toocki Accessories",
    tagline: "More from\nToocki",
    subtitle: "Smart add-ons for a cleaner everyday setup.",
    art: "earphones",
  },
];

function CategoryBanner({ block }: { block: CategoryBlock }) {
  return (
    <Link
      href={categoryHref(block.slug)}
      className="relative grid min-h-[150px] grid-cols-[1.15fr_0.85fr] overflow-hidden rounded-lg bg-gradient-to-r from-[#fff6e8] to-[#ffedd1] no-underline sm:min-h-[190px]"
    >
      <span className="relative z-10 flex flex-col justify-center py-5 pl-5 sm:py-8 sm:pl-10">
        <span className="text-lg font-black tracking-tight text-[#f2732e] sm:text-2xl">TOOCKI</span>
        <span className="mt-1.5 whitespace-pre-line text-xl font-black uppercase leading-[1.05] text-ink sm:text-3xl">
          {block.tagline}
        </span>
        <span className="mt-2.5 inline-flex w-fit items-center gap-1 rounded-full bg-ink px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white sm:text-xs">
          Shop {block.title.replace("Toocki ", "")} <span aria-hidden="true">&rarr;</span>
        </span>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/art/${block.art}.svg`}
        alt=""
        className="absolute bottom-0 right-0 h-[105%] w-[58%] object-contain object-right-bottom"
      />
    </Link>
  );
}

export function CategoryShowcase() {
  const { data } = useProducts({ limit: "100" });
  const products = (data?.products ?? []).filter((product) => product.category !== "combo");

  const blocks = BLOCKS.map((block) => ({
    ...block,
    items: products.filter((product) => product.category === block.slug),
  })).filter((block) => block.items.length > 0);

  if (blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block) => (
        <section
          key={block.slug}
          className="mx-auto max-w-[1440px] px-4 py-6 lg:px-12 lg:py-8"
          aria-label={block.title}
        >
          <CategoryBanner block={block} />

          <div className="mb-4 mt-6">
            <h2 className="font-sans text-2xl font-bold leading-tight text-[#f2732e] lg:text-[28px]">
              {block.title}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">{block.subtitle}</p>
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
