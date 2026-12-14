"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { categoryBannerService } from "@/services/category-banner.service";
import type { CategoryBanner } from "@/types/category-banner";

/** Ten minutes, like the hero: banners change rarely and the admin editor sees their change at once. */
const CATEGORY_BANNERS_STALE_TIME = 10 * 60 * 1000;

/** Active banners keyed by category slug. A category without an upload has no entry. */
export function useCategoryBanners() {
  const { data } = useQuery<CategoryBanner[]>({
    queryKey: ["category-banners"],
    queryFn: () => categoryBannerService.getBanners(),
    staleTime: CATEGORY_BANNERS_STALE_TIME,
    retry: 1,
  });

  const bySlug = useMemo(() => {
    const map: Record<string, CategoryBanner> = {};
    for (const banner of data ?? []) {
      if (banner.isActive) map[banner.categorySlug] = banner;
    }
    return map;
  }, [data]);

  return { bySlug };
}
