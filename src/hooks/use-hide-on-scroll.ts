"use client";

import { useEffect, useState } from "react";

/** Always shown this close to the top: the announcement bar plus the header. */
const SHOW_ABOVE = 160;
/** Smaller movements are ignored, so a resting finger does not flicker the header. */
const MIN_DELTA = 5;

/** True while the visitor is scrolling down the page; false once they scroll up. */
export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      // Clamped so the rubber-band bounce at either end is not read as a scroll.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(max, 0));
      if (y <= SHOW_ABOVE) setHidden(false);
      else if (Math.abs(y - lastY) < MIN_DELTA) return;
      else setHidden(y > lastY);
      lastY = y;
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return hidden;
}
