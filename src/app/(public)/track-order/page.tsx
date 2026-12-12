"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageCircle, Package, PackageSearch, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SITE_WHATSAPP } from "@/constants/site";
import { formatApiError } from "@/lib/api-errors";
import { isBdMobile } from "@/lib/guest-order";
import { formatPrice } from "@/lib/utils";
import { orderService } from "@/services/order.service";
import { useAuthStore } from "@/store/auth.store";
import type { Order } from "@/types/order";

const STEPS = ["pending", "processing", "shipped", "delivered"] as const;

function statusText(status: string) {
  return status.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

export default function TrackOrderPage() {
  const { isAuthenticated } = useAuthStore();
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setOrder(null);

    if (!orderNumber.trim()) {
      setError("Enter your order number. You can find it in the confirmation page.");
      return;
    }
    if (!isBdMobile(phone)) {
      setError("Enter the mobile number you ordered with, for example 01712345678.");
      return;
    }

    setLoading(true);
    try {
      setOrder(await orderService.track(orderNumber.trim(), phone.trim()));
    } catch (requestError) {
      setError(formatApiError(requestError, "No order found with these details."));
    } finally {
      setLoading(false);
    }
  }

  const status = order ? (order.orderStatus ?? order.status ?? "pending") : "pending";
  const stepIndex = STEPS.indexOf(status as (typeof STEPS)[number]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="rounded-[2rem] border border-ink/10 bg-white p-6 shadow-sm sm:p-10">
        <span className="text-xs font-bold uppercase tracking-widest text-accent">Support</span>
        <h1 className="mt-3 text-3xl font-display font-medium text-ink sm:text-4xl">Track Your Order</h1>
        <p className="mt-3 max-w-2xl text-ink/55">
          Enter your order number and the mobile number you used when ordering. No account needed.
        </p>

        <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
          <div className="space-y-2">
            <Label htmlFor="track-number">Order number</Label>
            <Input
              id="track-number"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="TOOCKI-20261209-3AD8C4"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="track-phone">Mobile number</Label>
            <Input
              id="track-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01712345678"
              inputMode="tel"
              autoComplete="tel"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading} className="w-full rounded-full sm:w-auto sm:px-10">
              <PackageSearch className="mr-2 h-4 w-4" />
              {loading ? "Checking..." : "Track order"}
            </Button>
          </div>
        </form>

        {error ? (
          <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        ) : null}

        {order ? (
          <div className="mt-6 rounded-2xl border border-ink/10 bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium text-ink">Order {order.orderNumber}</p>
              <span className="rounded-full bg-ink px-3 py-1 text-xs font-medium text-white">{statusText(status)}</span>
            </div>

            {status === "cancelled" ? (
              <p className="mt-3 text-sm text-ink/60">This order was cancelled.</p>
            ) : (
              <ol className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
                {STEPS.map((step, index) => (
                  <li key={step} className="space-y-2">
                    <div className={`h-1.5 rounded-full ${index <= stepIndex ? "bg-accent" : "bg-ink/10"}`} />
                    <span className={index <= stepIndex ? "font-medium text-ink" : "text-ink/45"}>{statusText(step)}</span>
                  </li>
                ))}
              </ol>
            )}

            <ul className="mt-5 divide-y divide-ink/10 text-sm">
              {order.items.map((item, index) => (
                <li key={`${item.title}-${index}`} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0 truncate text-ink">{item.title}</span>
                  <span className="shrink-0 text-ink/60">
                    {item.quantity} × {formatPrice(item.price)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-3 text-sm">
              <span className="text-ink/60">Total (Cash on Delivery)</span>
              <span className="font-semibold text-ink">{formatPrice(order.totalAmount)}</span>
            </div>
            {order.shipping ? (
              <p className="mt-2 text-xs text-ink/50">
                Estimated delivery: {order.shipping.estimatedMinDays}-{order.shipping.estimatedMaxDays} business days
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-ink/10 bg-surface p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-ink">My Orders</p>
                <p className="text-sm text-ink/55">Signed-in customers see their full order history.</p>
              </div>
            </div>
            <Button asChild variant="outline" className="mt-4 w-full rounded-full">
              <Link href={isAuthenticated ? "/orders" : "/login?redirect=%2Forders"}>
                {isAuthenticated ? "View Orders" : "Sign In to View Orders"}
              </Link>
            </Button>
          </div>

          <div className="rounded-2xl border border-emerald-500/15 bg-emerald-50/70 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-emerald-700">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-ink">Can&apos;t find your order?</p>
                <p className="text-sm text-ink/60">Message us and we will check it for you.</p>
              </div>
            </div>
            <a
              href={`https://wa.me/${SITE_WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-500/30 bg-white px-5 py-2.5 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
