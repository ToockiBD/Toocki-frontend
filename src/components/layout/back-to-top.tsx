"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

/** Square "back to the top" button in the bottom-right corner, shown once the page is scrolled. */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 100);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to the top"
      className={cn(
        "fixed right-[15px] z-40 hidden h-[45px] w-[45px] items-center justify-center rounded-[3px] bg-white text-ink/60 shadow-[0_0_3px_rgba(0,0,0,0.2)] transition-[opacity,visibility] duration-[400ms] hover:text-ink md:flex lg:right-10",
        // Sits higher while a product page's buy bar is showing.
        "max-md:[body[data-footer]_&]:invisible bottom-[120px] md:bottom-[55px] [body[data-buy-bar]_&]:bottom-[184px] md:[body[data-buy-bar]_&]:bottom-[76px]",
        !visible && "invisible opacity-0",
      )}
    >
      <ChevronUp className="h-5 w-5" strokeWidth={1.5} />
    </button>
  );
}
