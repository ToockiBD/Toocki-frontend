/**
 * Flash sale on the homepage.
 *
 * The chosen products are managed in the admin panel (Promotions > Exclusive Offers).
 * These are only the settings used when that request has not answered: the section
 * shows the products with a sale price.
 */
import type { FlashSaleSettings } from "@/types/flash-sale";

export const DEFAULT_FLASH_SALE: FlashSaleSettings = {
  enabled: true,
  title: "Exclusive Offers",
  startsAt: null,
  endsAt: null,
  productIds: [],
  dealProductId: null,
};
