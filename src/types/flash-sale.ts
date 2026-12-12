/** Homepage flash sale schedule and choices, managed in the admin's Flash Sale page. */
export type FlashSaleSettings = {
  enabled: boolean;
  title: string;
  /** ISO time; null means the sale has already started. */
  startsAt: string | null;
  /** ISO time; null means no countdown. */
  endsAt: string | null;
  /** Empty means every product that has a sale price. */
  productIds: string[];
  /** Null means the biggest saving among the sale products. */
  dealProductId: string | null;
};
