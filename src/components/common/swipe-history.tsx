"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

type StartPoint = { x: number; y: number; time: number; ignored: boolean };
type Point = { x: number; y: number };

function shouldIgnore(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;

  if (target.closest("input, textarea, select, [contenteditable='true'], [data-swipe-ignore]")) {
    return true;
  }

  // Swiping inside a horizontal carousel/filter strip belongs to that scroller.
  let node: Element | null = target;
  while (node) {
    const style = window.getComputedStyle(node);
    if (
      (style.overflowX === "auto" || style.overflowX === "scroll") &&
      node.scrollWidth > node.clientWidth + 8
    ) {
      return true;
    }
    node = node.parentElement;
  }

  return false;
}

/**
 * Touch gesture history navigation, like a mobile browser:
 * swipe right → back, swipe left → forward.
 * Ignores vertical scrolls, text inputs and horizontal scrollers.
 */
export function SwipeHistory() {
  const router = useRouter();
  const start = useRef<StartPoint | null>(null);
  const last = useRef<Point | null>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;

    const onTouchStart = (event: TouchEvent) => {
      if (start.current || event.touches.length === 0) return;
      const touch = event.touches[0];
      start.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: performance.now(),
        ignored: shouldIgnore(event.target),
      };
      last.current = { x: touch.clientX, y: touch.clientY };
    };

    const onTouchMove = (event: TouchEvent) => {
      if (!start.current || event.touches.length === 0) return;
      const touch = event.touches[0];
      last.current = { x: touch.clientX, y: touch.clientY };
    };

    const onTouchEnd = (event: TouchEvent) => {
      // Wait until every finger is lifted, so a two-finger swipe is evaluated once.
      if (event.touches.length > 0) return;

      const origin = start.current;
      const end = last.current ?? (event.changedTouches[0]
        ? { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY }
        : null);
      start.current = null;
      last.current = null;

      if (!origin || origin.ignored || !end) return;
      // Leave the extreme edges to the browser's own edge-swipe gesture.
      if (origin.x <= 24 || origin.x >= window.innerWidth - 24) return;

      const dx = end.x - origin.x;
      const dy = end.y - origin.y;
      const elapsed = performance.now() - origin.time;

      if (Math.abs(dx) < 70 || elapsed > 900) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.5) return;

      if (dx > 0) router.back();
      else router.forward();
    };

    const onTouchCancel = () => {
      start.current = null;
      last.current = null;
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchCancel, { passive: true });

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
    };
  }, [router]);

  return null;
}
