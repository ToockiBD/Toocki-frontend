"use client";

import {
  BadgeCheck,
  Check,
  Download,
  FileText,
  RefreshCw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { TOOCKI_CATEGORIES } from "@/constants/toocki";
import { SITE_EMAIL, SITE_NAME, SITE_PHONE, WARRANTY_MONTHS } from "@/constants/site";
import { isRenderableImageSrc } from "@/lib/safe-image-src";
import { productFullName } from "@/lib/product-name";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

/** Trust badges shown under the buy buttons, matching the reference feature card. */
export function PdpTrustStrip() {
  const items = [
    { icon: ShieldCheck, title: `${WARRANTY_MONTHS} Months`, subtitle: "Warranty" },
    { icon: RefreshCw, title: "48-Hour", subtitle: "Replacement" },
    { icon: Truck, title: "All Over", subtitle: "Bangladesh" },
    { icon: BadgeCheck, title: "Cash on", subtitle: "Delivery" },
  ];

  return (
    <ul className="grid grid-cols-4 gap-1.5 rounded-2xl bg-[#f6f2ef] p-3 sm:gap-2 sm:p-5">
      {items.map(({ icon: Icon, title, subtitle }) => (
        <li key={subtitle} className="flex flex-col items-center gap-1 text-center sm:gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-accent shadow-[0_2px_8px_rgba(0,0,0,0.06)] sm:h-11 sm:w-11">
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </span>
          <span className="text-[11px] font-bold leading-tight text-ink sm:text-sm">{title}</span>
          <span className="-mt-0.5 text-[10px] leading-tight text-ink-soft sm:-mt-1.5 sm:text-xs">{subtitle}</span>
        </li>
      ))}
    </ul>
  );
}

function highlightCards(product: Product) {
  return (product.highlights ?? [])
    .map((item) => ({
      mobileImage: item.mobileImage?.trim() ?? "",
      desktopImage: item.desktopImage?.trim() ?? "",
    }))
    .filter((item) => isRenderableImageSrc(item.mobileImage) && isRenderableImageSrc(item.desktopImage))
    .slice(0, 6);
}

/** "Quick Product Highlights": full-width responsive artwork (mobile/laptop uploads). */
export function ProductHighlights({ product }: { product: Product }) {
  const cards = highlightCards(product);
  if (cards.length === 0) return null;

  return (
    <section className="mx-auto mt-14 max-w-[1180px] px-4 lg:px-12" aria-label="Quick product highlights">
      <h2 className="text-center font-sans text-2xl leading-tight text-ink sm:text-4xl lg:text-5xl">
        <span className="font-light">Quick </span>
        <span className="font-bold">Product Highlights</span>
      </h2>

      <div className="mt-6 space-y-4 sm:mt-8">
        {cards.map((card, index) => (
          <picture key={index}>
            <source media="(max-width: 767px)" srcSet={card.mobileImage} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.desktopImage}
              alt=""
              loading="lazy"
              className="block h-auto w-full"
            />
          </picture>
        ))}
      </div>
    </section>
  );
}

function parseSpecLines(text?: string): { label: string; value: string }[] {
  if (!text?.trim()) return [];

  return text
    .split(/\r?\n|;/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const at = line.indexOf(":");
      if (at > 0 && at < 40) {
        return { label: line.slice(0, at).trim(), value: line.slice(at + 1).trim() };
      }
      return { label: "Detail", value: line };
    })
    .filter((row) => row.value);
}

/** "Product Specifications": big title with a two-column label/value grid. */
export function ProductSpecifications({
  product,
  priceText,
  compareText,
}: {
  product: Product;
  priceText: string;
  compareText?: string;
}) {
  const categoryLabel =
    TOOCKI_CATEGORIES.find((category) => category.slug === product.category)?.label ??
    product.category.replace(/[-_]+/g, " ");
  const fullName = productFullName(product);

  const rows: { label: string; value: string }[] = [];
  const seen = new Set<string>();
  const add = (label: string, value?: string) => {
    const clean = value?.trim();
    if (!clean) return;
    const key = label.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    rows.push({ label, value: clean });
  };

  add("Name", fullName);
  add("Category", categoryLabel);
  add("Brand", product.brand);
  add("MRP (Inclusive of all taxes)", compareText ? `${priceText} (Regular ${compareText})` : priceText);
  for (const spec of parseSpecLines(product.ingredients)) add(spec.label, spec.value);
  add("Warranty", `${WARRANTY_MONTHS} Months`);
  add("Delivery", "All over Bangladesh");
  add(
    "For consumer complaints contact us at",
    [SITE_PHONE, SITE_EMAIL].filter(Boolean).join(" · ")
  );
  add("Marketed By", SITE_NAME);

  return (
    <section className="mx-auto mt-14 max-w-[1280px] px-4 sm:mt-16 lg:px-12" aria-label="Product specifications">
      <h2 className="font-sans text-4xl font-light leading-[0.92] tracking-tight text-ink sm:text-5xl lg:text-7xl">
        Product
        <span className="block font-bold">Specifications</span>
      </h2>

      <dl className="mt-7 grid grid-cols-2 gap-x-4 gap-y-6 sm:mt-12 sm:gap-x-10 sm:gap-y-7 lg:gap-x-16">
        {rows.map((row, index) => (
          <div key={`${row.label}-${index}`} className="min-w-0">
            <dt className="text-xs font-normal text-ink-soft sm:text-[15px]">{row.label}</dt>
            <dd className="mt-1 whitespace-pre-line break-words text-sm font-bold leading-5 text-ink sm:mt-1.5 sm:text-[17px] sm:leading-7">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** "Download user manual": saves the product's manual text as a file. */
export function ManualDownload({
  manual,
  productName,
  slug,
}: {
  manual?: string;
  productName: string;
  slug: string;
}) {
  const text = manual?.trim();
  if (!text) return null;

  const download = () => {
    const body = `${productName}\n\nUser Manual\n\n${text}\n\n${SITE_NAME}\n${SITE_PHONE} · ${SITE_EMAIL}\n`;
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug || "toocki-product"}-user-manual.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto mt-16 max-w-[820px] px-4" aria-label="Download user manual">
      <div className="rounded-[28px] bg-[#f5f3f2] px-6 py-10 text-center sm:px-10">
        <div className="relative mx-auto mb-4 flex h-16 w-16 items-center justify-center">
          <span aria-hidden="true" className="absolute right-0 top-1 h-11 w-11 rounded-full bg-[#FFD84D]" />
          <FileText className="relative h-12 w-12 text-ink" strokeWidth={1.5} aria-hidden="true" />
          <span className="absolute bottom-1 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-white">
            <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
          </span>
        </div>
        <h2 className="font-sans text-2xl font-bold text-ink sm:text-3xl">Download user manual</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft sm:text-base">
          For easy access to product information and get the most out of your product.
        </p>
        <button
          type="button"
          onClick={download}
          className="mt-6 inline-flex w-full max-w-[330px] items-center justify-center gap-2 rounded-2xl bg-[#1f1f1f] px-8 py-4 text-base font-semibold text-white transition-colors hover:bg-black"
        >
          <Download className="h-5 w-5" aria-hidden="true" />
          Download
        </button>
      </div>
    </section>
  );
}
