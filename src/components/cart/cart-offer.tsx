"use client";

import { BadgePercent } from "lucide-react";
import { useActivePromotion } from "@/hooks/use-active-promotion";
import { formatPrice } from "@/lib/utils";
import { useToastStore } from "@/store/toast.store";

/** Yellow offer strip, shown while a campaign from the admin is live. */
export function OfferBar() {
  const { data: campaign } = useActivePromotion();
  if (!campaign) return null;

  const text = campaign.floatingTab?.title || campaign.name;
  return <p className="shrink-0 bg-[#fbd346] px-4 py-1.5 text-center text-sm font-bold text-ink">{text}</p>;
}

/** The live campaign's coupon. It is entered and checked on the checkout page. */
export function CouponCard() {
  const { data: campaign } = useActivePromotion();
  const addToast = useToastStore((state) => state.addToast);
  const coupon = campaign?.popup?.coupon;
  if (!coupon?.code) return null;

  const saving = coupon.discountType === "percentage" ? `${coupon.discountValue}%` : formatPrice(coupon.discountValue);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      addToast("Code copied. Enter it at checkout.");
    } catch {
      addToast(`Enter ${coupon.code} at checkout.`, "info");
    }
  };

  return (
    <div className="flex items-center gap-3 rounded-[12px] border border-emerald-900/10 p-4">
      <BadgePercent className="h-5 w-5 shrink-0 text-emerald-700" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-emerald-700">Save {saving}</p>
        <p className="truncate text-sm text-ink-soft">with &lsquo;{coupon.code}&rsquo; at checkout</p>
      </div>
      <button type="button" onClick={copy} className="rounded-sm border border-emerald-700/20 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">
        Copy
      </button>
    </div>
  );
}
