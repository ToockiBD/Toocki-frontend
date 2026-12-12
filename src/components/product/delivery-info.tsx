"use client";

import { useQuery } from "@tanstack/react-query";
import { Truck } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { shippingService } from "@/services/shipping.service";

const days = (min: number, max: number) => (min === max ? `${min} day${min === 1 ? "" : "s"}` : `${min}-${max} days`);

/**
 * Delivery charge and time before the shopper reaches checkout. The numbers come
 * from the admin's shipping settings, so changing them there changes this box.
 */
export function DeliveryInfo() {
  const { data } = useQuery({
    queryKey: ["shipping-rates"],
    queryFn: () => shippingService.rates(),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  if (!data) return null;

  const rows = [
    { label: "Inside Dhaka", zone: data.zones.inside_dhaka },
    { label: "Dhaka suburbs", zone: data.zones.dhaka_suburban },
    { label: "Outside Dhaka", zone: data.zones.outside_dhaka },
  ].filter((row) => row.zone.enabled);
  const free = data.freeDeliveryThreshold;

  return (
    <div className="rounded-sm border border-ink/10 p-3 text-sm text-ink">
      <p className="flex items-center gap-2 font-semibold">
        <Truck className="h-4 w-4" aria-hidden="true" />
        Delivery
      </p>
      <ul className="mt-2 space-y-1">
        {rows.map(({ label, zone }) => (
          <li key={label} className="flex justify-between gap-3">
            <span>{label}</span>
            <span className="text-right text-ink-soft">
              {formatPrice(zone.charge)} · {days(zone.estimatedMinDays, zone.estimatedMaxDays)}
            </span>
          </li>
        ))}
      </ul>
      {free?.enabled ? (
        <p className="mt-2 text-xs text-[#2f7d4f]">Free delivery on orders over {formatPrice(free.minimumOrderValue)}.</p>
      ) : null}
    </div>
  );
}
