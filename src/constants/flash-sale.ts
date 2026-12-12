/**
 * Flash sale on the homepage.
 *
 * The title, schedule, products and Deal of the Day are managed in the admin panel
 * (Promotions > Flash Sale). These are only the settings used when that request has
 * not answered: the sale shows every product that has a sale price, with no timer.
 */
import type { FlashSaleSettings } from "@/types/flash-sale";

export const DEFAULT_FLASH_SALE: FlashSaleSettings = {
  enabled: true,
  title: "Flash Sale",
  startsAt: null,
  endsAt: null,
  productIds: [],
  dealProductId: null,
};
