import type { AddItemOptions } from "@/store/cart.store";

export const CART_ADD_ANIMATION_EVENT = "toocki:cart-add-animation";

export type CartAddAnimationDetail = {
  x: number;
  y: number;
};

export function getCartAddOptions(source?: HTMLElement): AddItemOptions {
  const isMobile = window.matchMedia("(max-width: 767px)").matches;

  if (isMobile && source) {
    const rect = source.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent<CartAddAnimationDetail>(CART_ADD_ANIMATION_EVENT, {
        detail: {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        },
      }),
    );
  }

  return { openCart: !isMobile };
}
