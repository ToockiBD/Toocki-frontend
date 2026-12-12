"use client";

import { useEffect, useRef } from "react";

/**
 * Marks <body data-footer> while the element this sits in is on screen, so the floating
 * buttons can get out of the way of the footer's links on phones.
 */
export function FooterWatcher() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const target = ref.current?.parentElement;
    if (!target) return;

    // The bottom 120px does not count: the buttons sit above it, so nothing is covered yet.
    const observer = new IntersectionObserver(
      ([entry]) => document.body.toggleAttribute("data-footer", entry.isIntersecting),
      { rootMargin: "0px 0px -120px 0px" },
    );
    observer.observe(target);

    return () => {
      observer.disconnect();
      document.body.removeAttribute("data-footer");
    };
  }, []);

  return <span ref={ref} hidden />;
}
