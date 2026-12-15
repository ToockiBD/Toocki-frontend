"use client";

import { TOOCKI_CATEGORIES } from "@/constants/toocki";
import { useCategoryImages } from "@/hooks/use-category-images";
import { isRenderableImageSrc } from "@/lib/safe-image-src";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { slug: null, label: "All", art: "power-bank" },
  ...TOOCKI_CATEGORIES.map(({ slug, label, art }) => ({ slug: slug as string, label, art })),
];

/** Round picture shortcuts between categories; scrolls sideways on phones. */
export function CategoryCircles({ selected, onSelect }: { selected: string | null; onSelect: (slug: string | null) => void }) {
  const { bySlug } = useCategoryImages();

  return (
    <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
      <ul className="mx-auto flex w-max gap-4 py-5 md:gap-10 lg:gap-14 lg:py-10">
        {OPTIONS.map((option) => {
          const active = selected === option.slug;
          const image = option.slug ? bySlug[option.slug] : undefined;
          const uploaded = isRenderableImageSrc(image?.imageUrl) ? image?.imageUrl.trim() : null;
          return (
            <li key={option.label}>
              <button type="button" onClick={() => onSelect(option.slug)} aria-pressed={active} className="group flex w-16 flex-col items-center lg:w-20">
                <span className={cn("flex h-14 w-14 items-center justify-center rounded-full shadow-[0_1px_6px_rgba(0,0,0,0.08)] transition-colors lg:h-20 lg:w-20", active ? "bg-[#f7cd5a]" : "bg-white")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={uploaded ?? `/art/${option.art}.svg`}
                    alt={uploaded ? image?.altText?.trim() || option.label : ""}
                    className={uploaded ? "h-full w-full object-contain p-1.5 transition-transform group-hover:scale-110" : "h-[85%] w-[85%] object-contain transition-transform group-hover:scale-110"}
                  />
                </span>
                <span className="mt-2 text-center text-xs leading-4 text-ink group-hover:text-accent lg:text-sm lg:leading-5">{option.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
