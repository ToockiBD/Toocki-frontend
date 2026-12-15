"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { categoryImageService } from "@/services/category-image.service";
import type { CategoryImage } from "@/types/category-image";

const CATEGORY_IMAGES_STALE_TIME = 10 * 60 * 1000;

/** Active category images keyed by category slug. */
export function useCategoryImages() {
  const { data } = useQuery<CategoryImage[]>({
    queryKey: ["category-images"],
    queryFn: () => categoryImageService.getImages(),
    staleTime: CATEGORY_IMAGES_STALE_TIME,
    retry: 1,
  });

  const bySlug = useMemo(() => {
    const map: Record<string, CategoryImage> = {};
    for (const image of data ?? []) {
      if (image.isActive) map[image.categorySlug] = image;
    }
    return map;
  }, [data]);

  return { bySlug };
}
