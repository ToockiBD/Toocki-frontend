"use client";

import { useEffect, useState, type MouseEvent, type RefObject } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface Props {
  /** The main buy button; the bar appears once it has scrolled out of sight above. */
  anchor: RefObject<HTMLElement | null>;
  /** Already vetted by the caller. */
  image?: string;
  name: string;
  price: string;
  comparePrice?: string;
  options: string[];
  selected: number;
  onSelect: (index: number) => void;
  label: string;
  disabled: boolean;
  onBuy: (event: MouseEvent<HTMLButtonElement>) => void;
}

export function BuyBar({ anchor, image, name, price, comparePrice, options, selected, onSelect, label, disabled, onBuy }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const button = anchor.current;
      const footer = document.querySelector("footer");
      const passed = !!button && button.getBoundingClientRect().bottom < 0;
      // Step aside for the footer so its links are never covered.
      const atFooter = !!footer && footer.getBoundingClientRect().top < window.innerHeight * 0.75;
      setVisible(passed && !atFooter);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [anchor]);

  // Lets the back-to-top button move up out of the way.
  useEffect(() => {
    document.body.toggleAttribute("data-buy-bar", visible);
    return () => document.body.removeAttribute("data-buy-bar");
  }, [visible]);

  return (
    <div
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-[calc(88px+env(safe-area-inset-bottom))] z-40 border-t border-ink/10 bg-white px-3 pt-2 pb-2 md:bottom-0 md:pb-[max(0.5rem,env(safe-area-inset-bottom))] transition-[translate,visibility] duration-200 motion-reduce:transition-none",
        visible ? "shadow-[0_-2px_10px_rgba(0,0,0,0.08)]" : "invisible translate-y-full",
      )}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 md:flex">
        {image ? (
          <span className="relative h-9 w-9 shrink-0">
            <Image src={image} alt="" fill sizes="36px" className="object-contain" />
          </span>
        ) : (
          <span />
        )}
        <p className="min-w-0 truncate text-sm text-ink md:flex-1">{name}</p>
        <p className="order-1 col-span-2 flex items-baseline gap-2 whitespace-nowrap md:order-none">
          <span className="text-base font-bold text-accent">{price}</span>
          {comparePrice ? <span className="text-xs text-ink-muted line-through">{comparePrice}</span> : null}
        </p>
        {options.length > 1 ? (
          <select
            value={selected}
            onChange={(event) => onSelect(Number(event.target.value))}
            aria-label="Choose an option"
            className="h-9 max-w-[9rem] rounded-full border border-[#0e7490]/60 bg-white px-3 text-sm text-ink"
          >
            {options.map((option, index) => (
              <option key={`${option}-${index}`} value={index}>
                {option}
              </option>
            ))}
          </select>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onBuy}
          disabled={disabled}
          className="order-1 h-10 rounded-full bg-cart px-6 text-sm font-semibold text-white hover:bg-cart-dark disabled:cursor-not-allowed disabled:opacity-50 md:order-none md:w-52"
        >
          {label}
        </button>
      </div>
    </div>
  );
}
