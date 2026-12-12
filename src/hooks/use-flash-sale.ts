"use client";

import { useQuery } from "@tanstack/react-query";
import { flashSaleService } from "@/services/flash-sale.service";
import type { FlashSaleSettings } from "@/types/flash-sale";

/** A minute: an admin's change shows up almost at once, and the request stays cheap. */
const FLASH_SALE_STALE_TIME = 60 * 1000;

export function useFlashSale() {
  const { data, isPending } = useQuery<FlashSaleSettings>({
    queryKey: ["flash-sale"],
    queryFn: () => flashSaleService.get(),
    staleTime: FLASH_SALE_STALE_TIME,
    retry: 1,
  });

  // `ready` is false only while the first request is in flight, so the section does not
  // flash up with defaults and then vanish. If the request fails, `settings` stays
  // undefined and the caller uses its defaults.
  return { settings: data, ready: !isPending };
}
