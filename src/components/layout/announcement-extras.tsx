"use client";

import Link from "next/link";
import { Headset, ShieldCheck } from "lucide-react";
import { SITE_PHONE } from "@/constants/site";
import { useToastStore } from "@/store/toast.store";

/** "<headline> USE CODE <code>" gets a bold headline and a boxed code. */
const PROMO_PATTERN = /^(.*?)\s*\buse code\s+([A-Z0-9_-]+)$/i;

const chipClass = "rounded-[4px] border-2 border-dashed border-cyan-500 bg-white px-2 font-normal leading-5 text-black";

/** `copyable` is off inside a linked message: a button cannot sit in a link. */
export function PromoText({ text, copyable }: { text: string; copyable: boolean }) {
  const addToast = useToastStore((state) => state.addToast);
  const match = text.match(PROMO_PATTERN);
  if (!match) return <span>{text}</span>;

  const [, headline, code] = match;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      addToast("Code copied. Enter it at checkout.");
    } catch {
      addToast(`Enter ${code} at checkout.`, "info");
    }
  };

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap lg:gap-3">
      <strong className="font-bold">{headline}</strong>
      <span className="font-normal">USE CODE</span>
      {copyable ? (
        <button type="button" onClick={copy} aria-label={`Copy code ${code}`} className={`${chipClass} cursor-pointer`}>
          {code}
        </button>
      ) : (
        <span className={chipClass}>{code}</span>
      )}
    </span>
  );
}

const itemClass = "flex items-center gap-2 whitespace-nowrap";

/** Right side of the top bar from tablet up. Phones have these in the side menu instead. */
export function AnnouncementContacts() {
  return (
    <div className="hidden items-center justify-end gap-4 pr-3 text-xs font-normal tracking-normal min-[720px]:flex lg:gap-6 lg:text-sm xl:gap-8">
      {SITE_PHONE ? (
        <a href={`tel:${SITE_PHONE}`} className={`${itemClass} text-inherit no-underline`}>
          <Headset className="h-4 w-4" />
          {SITE_PHONE}
        </a>
      ) : (
        <span className={itemClass}>
          <Headset className="h-4 w-4" />
          Phone coming soon
        </span>
      )}
      <Link href="/warranty-registration" className={`${itemClass} text-inherit no-underline`}>
        <ShieldCheck className="h-4 w-4" />
        Warranty registration
      </Link>
    </div>
  );
}
