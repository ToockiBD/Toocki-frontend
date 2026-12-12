import api from "@/lib/axios";
import type { FlashSaleSettings } from "@/types/flash-sale";

export const flashSaleService = {
  async get(): Promise<FlashSaleSettings> {
    const { data } = await api.get<{ success: boolean; flashSale: FlashSaleSettings }>("/flash-sale");

    return data.flashSale;
  },
};
