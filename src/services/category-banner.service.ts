import api from "@/lib/axios";
import type { CategoryBanner } from "@/types/category-banner";

export const categoryBannerService = {
  /** Active category banners (managed in the admin panel). */
  async getBanners(): Promise<CategoryBanner[]> {
    const { data } = await api.get<{ success: boolean; banners: CategoryBanner[] }>("/category-banners");

    return data.banners;
  },
};
