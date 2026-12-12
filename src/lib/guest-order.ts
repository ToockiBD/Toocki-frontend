import type { Order } from "@/types/order";

/**
 * A shopper who orders without an account cannot fetch the order by id later (that
 * route needs a login), so the order the server just returned is kept in this
 * browser tab for the confirmation page. It holds only what the buyer typed.
 * Order lookups after that go through "Track order" (order number + phone).
 */
const KEY = "toocki-last-guest-order";

export function saveGuestOrder(order: Order): void {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(order));
  } catch {
    // Storage blocked: the confirmation page falls back to the sign-in route.
  }
}

export function readGuestOrder(orderId: string): Order | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const order = JSON.parse(raw) as Order;
    return order?.id === orderId ? order : null;
  } catch {
    return null;
  }
}

/** Same rule as the server: a Bangladeshi mobile number, with or without +88. */
export const BD_MOBILE_PATTERN = /^(?:\+?88)?01[3-9]\d{8}$/;
export const isBdMobile = (value: string): boolean => BD_MOBILE_PATTERN.test(value.replace(/[\s-]/g, ""));
