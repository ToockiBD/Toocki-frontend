"use client";

import Link from "next/link";
import { Section } from "@/components/home/section";
import { TOOCKI_CATEGORIES, categoryHref } from "@/constants/toocki";
import { useCategoryImages } from "@/hooks/use-category-images";
import { isRenderableImageSrc } from "@/lib/safe-image-src";

/** Quick links to each category: three across on a phone, all six in one row from tablet up. */
export function CategoryTiles() {
  const { bySlug } = useCategoryImages();

  return (
    <Section title="Categories">
      <ul className="grid grid-cols-3 gap-3 md:grid-cols-6 lg:gap-4">
        {TOOCKI_CATEGORIES.map(({ slug, label, art }) => {
          const image = bySlug[slug];
          const uploaded = isRenderableImageSrc(image?.imageUrl) ? image?.imageUrl.trim() : null;

          return (
            <li key={slug}>
              <Link
                href={categoryHref(slug)}
                className="group flex h-full flex-col items-center rounded-md border border-ink/10 bg-white p-2 pb-3 text-center no-underline transition-colors hover:border-accent sm:p-3 sm:pb-4"
              >
                <span className="flex aspect-square w-full items-center justify-center rounded-sm bg-[#f3f4f6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={uploaded ?? `/art/${art}.svg`}
                    alt={uploaded ? image?.altText?.trim() || label : ""}
                    className={
                      uploaded
                        ? "h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                        : "w-[78%] transition-transform duration-300 group-hover:scale-105"
                    }
                  />
                </span>
                <span className="mt-2 block text-xs font-semibold leading-tight text-ink sm:text-sm">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
