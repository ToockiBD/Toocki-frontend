"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

/** The light blue-grey of the two phone buttons above a listing. */
const PHONE_BUTTON = "flex h-11 items-center justify-center rounded-[4px] bg-[#e5ecec] text-sm font-semibold text-ink";

type ProductListingLayoutProps = {
  /** Full-width blocks above the listing: title band and category shortcuts. */
  banner: ReactNode;
  /** Rendered twice: in the sidebar (tablet up) and in the phone drawer. */
  filters: ReactNode;
  /** Badge on the phone "Filters" button. */
  filterCount?: number;
  /** Phone sort control; a `<select>` laid over the "Sort By" button. */
  sortSelect: ReactNode;
  /** "Showing N Products". */
  countLabel: string;
  /** Right end of the count row, tablet up. */
  sort: ReactNode;
  /** Chips for the filters in force. */
  chips?: ReactNode;
  children: ReactNode;
};

/** Title band, filter sidebar, count and sort row, then the grid. */
export function ProductListingLayout({
  banner,
  filters,
  filterCount = 0,
  sortSelect,
  countLabel,
  sort,
  chips,
  children,
}: ProductListingLayoutProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!filtersOpen) return;
    closeButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFiltersOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [filtersOpen]);

  return (
    <div className="mx-auto w-full max-w-[1470px] px-4 pb-12 lg:px-12">
      {banner}

      <div className="mb-4 grid grid-cols-2 gap-4 md:hidden">
        <button type="button" onClick={() => setFiltersOpen(true)} className={PHONE_BUTTON}>
          Filters{filterCount > 0 ? ` (${filterCount})` : ""}
        </button>
        <label className={`${PHONE_BUTTON} relative`}>
          Sort By
          {sortSelect}
        </label>
      </div>

      <div className="flex items-start gap-5 lg:gap-6">
        <aside className="hidden w-[250px] shrink-0 md:block lg:w-[270px]">{filters}</aside>

        <div className="min-w-0 flex-1">
          <div className="mb-3 flex items-center justify-between gap-3 max-md:justify-center max-md:rounded-sm max-md:bg-white max-md:py-2">
            <p className="text-sm text-ink md:text-base">{countLabel}</p>
            <div className="hidden md:block">{sort}</div>
          </div>
          {chips}
          {children}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[95] md:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink/30" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[min(86vw,340px)] flex-col bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
              <p className="text-base font-semibold text-ink">Filters</p>
              <button type="button" ref={closeButtonRef} onClick={() => setFiltersOpen(false)} className="flex h-10 w-10 items-center justify-center" aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">{filters}</div>
            <div className="border-t border-ink/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button type="button" onClick={() => setFiltersOpen(false)} className="flex h-11 w-full items-center justify-center rounded-full bg-accent text-sm font-semibold text-white hover:bg-accent-dark">
                Show results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
