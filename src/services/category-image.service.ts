import api from "@/lib/axios";
import type { CategoryImage } from "@/types/category-image";

export const categoryImageService = {
  /** Active category images (uploaded from the admin Categories page). */
  async getImages(): Promise<CategoryImage[]> {
    const { data } = await api.get<{ success: boolean; images: CategoryImage[] }>("/category-images");

    return data.images;
  },
};
