import api from "@/lib/axios";
import type { ShippingQuoteAddress, ShippingQuoteResponse } from "@/types/shipping";

export type ShippingRates = {
  zones: Record<"inside_dhaka" | "dhaka_suburban" | "outside_dhaka", {
    enabled: boolean;
    charge: number;
    estimatedMinDays: number;
    estimatedMaxDays: number;
  }>;
  freeDeliveryThreshold: { enabled: boolean; minimumOrderValue: number };
};

export const shippingService = {
  /** Public charges and delivery times, shown before checkout. */
  async rates() {
    const { data } = await api.get<ShippingRates & { success: boolean }>("/shipping/rates");
    return data;
  },

  async quote(payload: {
    items: Array<{ itemId: string; itemType: "product" | "combo"; quantity: number }>;
    shippingAddress: ShippingQuoteAddress;
    couponCode?: string;
  }, guest = false) {
    const { data } = await api.post<ShippingQuoteResponse>(guest ? "/shipping/quote-guest" : "/shipping/quote", payload);
    return data;
  },
};

