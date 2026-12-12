"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** Top of the price slider. TODO: raise it if a product costs more than this. */
export const PRICE_MAX = 5000;
const STEP = 50;

const thumbClass =
  "pointer-events-none absolute inset-x-0 top-0 h-3 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-accent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent";

/** Ranges for the capacity and wattage filters. `max` is left out for "and above". */
export type Band = { label: string; min?: number; max?: number };
export const CAPACITY_BANDS: Band[] = [
  { label: "Up to 5,000 mAh", max: 5000 },
  { label: "5,001 – 10,000 mAh", min: 5001, max: 10000 },
  { label: "10,001 – 20,000 mAh", min: 10001, max: 20000 },
  { label: "Above 20,000 mAh", min: 20001 },
];
export const WATTAGE_BANDS: Band[] = [
  { label: "Up to 20W", max: 20 },
  { label: "21 – 45W", min: 21, max: 45 },
  { label: "46 – 65W", min: 46, max: 65 },
  { label: "Above 65W", min: 66 },
];

function BandChoice({ name, bands, min, max, onChange }: { name: string; bands: Band[]; min?: number; max?: number; onChange: (band: Band | null) => void }) {
  const chosen = bands.findIndex((band) => band.min === min && band.max === max);
  return (
    <ul className="space-y-2">
      {bands.map((band, index) => (
        <li key={band.label}>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
            {/* Clicking the chosen band again clears it. */}
            <input
              type="radio"
              name={name}
              checked={chosen === index}
              onChange={() => onChange(band)}
              onClick={() => chosen === index && onChange(null)}
              className="h-4 w-4 accent-accent"
            />
            {band.label}
          </label>
        </li>
      ))}
    </ul>
  );
}

const taka = (value: number) => `৳${value.toLocaleString("en-IN")}`;

function Section({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="border-b border-ink/10 py-4 last:border-b-0">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="flex w-full items-center justify-between text-sm font-semibold text-ink">
        {title}
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>
      {open ? <div className="pt-4">{children}</div> : null}
    </section>
  );
}

/** Two handles on one track; nothing is applied until "Filter" is pressed. */
function PriceSlider({ min, max, onApply }: { min: number; max: number; onApply: (min: number, max: number) => void }) {
  const [range, setRange] = useState<[number, number]>([min, max]);
  const [low, high] = range;

  return (
    <>
      <div className="relative h-3">
        <div className="absolute inset-x-0 top-[5px] h-0.5 bg-ink/15" />
        <div className="absolute top-[5px] h-0.5 bg-accent" style={{ left: `${(low / PRICE_MAX) * 100}%`, right: `${100 - (high / PRICE_MAX) * 100}%` }} />
        <input type="range" aria-label="Lowest price" min={0} max={PRICE_MAX} step={STEP} value={low} onChange={(event) => setRange([Math.min(Number(event.target.value), high - STEP), high])} className={thumbClass} />
        <input type="range" aria-label="Highest price" min={0} max={PRICE_MAX} step={STEP} value={high} onChange={(event) => setRange([low, Math.max(Number(event.target.value), low + STEP)])} className={thumbClass} />
      </div>
      <div className="mt-3 flex justify-between text-sm text-ink">
        <span>{taka(low)}</span>
        <span>{taka(high)}</span>
      </div>
      <button type="button" onClick={() => onApply(low, high)} className="mt-4 rounded-full border border-accent px-5 py-2 text-xs font-semibold uppercase text-accent transition-colors hover:bg-accent hover:text-white">
        Filter
      </button>
    </>
  );
}

export function ShopFilters({
  inStock,
  minPrice,
  maxPrice,
  capacity,
  wattage,
  onStockChange,
  onPriceApply,
  onCapacityChange,
  onWattageChange,
}: {
  inStock: boolean;
  minPrice: number;
  maxPrice: number;
  onStockChange: (inStock: boolean) => void;
  onPriceApply: (min: number, max: number) => void;
  capacity: { min?: number; max?: number };
  wattage: { min?: number; max?: number };
  onCapacityChange: (band: Band | null) => void;
  onWattageChange: (band: Band | null) => void;
}) {
  return (
    <div className="rounded-sm bg-white px-4">
      <Section title="Availability">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={inStock} onChange={(event) => onStockChange(event.target.checked)} className="h-4 w-4 accent-accent" />
          In Stock
        </label>
      </Section>
      <Section title="Capacity">
        <BandChoice name="capacity" bands={CAPACITY_BANDS} min={capacity.min} max={capacity.max} onChange={onCapacityChange} />
      </Section>
      <Section title="Wattage">
        <BandChoice name="wattage" bands={WATTAGE_BANDS} min={wattage.min} max={wattage.max} onChange={onWattageChange} />
      </Section>
      <Section title="Price">
        {/* Keyed so the handles follow the address bar after "Clear all" or Back. */}
        <PriceSlider key={`${minPrice}-${maxPrice}`} min={minPrice} max={maxPrice} onApply={onPriceApply} />
      </Section>
    </div>
  );
}
