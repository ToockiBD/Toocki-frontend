"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cart.store";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CartItemRow } from "./cart-item";
import { CrossSellRecommendations } from "./cross-sell-recommendations";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MessageCircle, ReceiptText } from "lucide-react";
import { CouponCard, OfferBar } from "./cart-offer";
import { EmptyCart } from "./empty-cart";
import { SITE_WHATSAPP } from "@/constants/site";
import { getCartPreOrderReadiness, getPurchasableQuantityLimit, isPurchasableProduct, formatPreOrderDate } from "@/lib/pre-order";
import { productShortName } from "@/lib/product-name";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    totalPrice,
    isSyncingCatalog,
    catalogSyncError,
    canCheckout,
    getCheckoutBlockMessage,
  } = useCartStore();

  const purchasableItems = items.filter(
    (item) =>
      item.catalogStatus === "verified" &&
      isPurchasableProduct(item.product) &&
      item.quantity <= getPurchasableQuantityLimit(item.product),
  );
  const expectedReadiness = getCartPreOrderReadiness(items);

  const orderText = `Hello Toocki Bangladesh! I'd like to place an order:\n${purchasableItems
    .map(
      (item) =>
        `- ${productShortName(item.product)} x ${item.quantity} - ${formatPrice(
          item.product.price * item.quantity,
        )}`,
    )
    .join("\n")}\n\nTotal: ${formatPrice(totalPrice())}`;

  const waLink = `https://wa.me/${SITE_WHATSAPP}?text=${encodeURIComponent(orderText)}`;
  const blockMessage = getCheckoutBlockMessage();
  const savings = purchasableItems.reduce(
    (sum, { product, quantity }) => sum + Math.max(0, (product.compareAtPrice ?? 0) - product.price) * quantity,
    0,
  );

  return (
    <Sheet open={isOpen} onOpenChange={closeCart}>
      <SheetContent
        side="right"
        className="flex w-full max-w-[100vw] flex-col p-0 md:max-w-[400px] md:rounded-l-[20px] [&>button:last-child>svg]:h-6 [&>button:last-child>svg]:w-6"
      >
        <SheetHeader className="shrink-0 border-b border-ink/10 px-4 py-4">
          <SheetTitle className="text-base font-bold uppercase tracking-wide text-ink">
            Your cart{items.length > 0 ? <span className="font-normal"> ({items.length})</span> : null}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <EmptyCart />
        ) : (
          <>
            <OfferBar />
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3">
              {(isSyncingCatalog || catalogSyncError || blockMessage) && (
                <div className="mb-4 rounded-2xl border border-brand-100 bg-brand-50/70 px-4 py-3 text-sm text-neutral-600">
                  <p className="font-medium text-neutral-800">
                    {isSyncingCatalog
                      ? "Refreshing cart availability"
                      : catalogSyncError
                        ? "One or more items could not be verified"
                        : "Some cart items need attention"}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {blockMessage ??
                      "We are checking current product and bundle data before checkout."}
                  </p>
                </div>
              )}

              {items.map((item) => (
                <div key={`${item.itemType}:${item.itemId || item.product.id}`} className="mb-3 rounded-[12px] bg-[#f5f6f7] px-3">
                  <CartItemRow item={item} />
                </div>
              ))}
              <CouponCard />
              <CrossSellRecommendations className="py-4" />
            </div>

            <div className="shrink-0 px-4 py-4 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
              <div className="mb-3 flex items-start justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <ReceiptText className="h-4 w-4 text-ink-soft" />
                  Estimated total
                </span>
                <span className="text-right">
                  {savings > 0 ? (
                    <span className="mr-2 text-sm text-ink-muted line-through">{formatPrice(totalPrice() + savings)}</span>
                  ) : null}
                  <span className="text-xl font-bold text-ink">{formatPrice(totalPrice())}</span>
                  {savings > 0 ? (
                    <span className="block text-sm font-semibold text-emerald-700">You saved {formatPrice(savings)}!</span>
                  ) : null}
                </span>
              </div>

              {!isSyncingCatalog && purchasableItems.length !== items.length && (
                <p className="mb-4 text-xs text-neutral-400">
                  Unavailable items are excluded from the subtotal until they
                  are resolved.
                </p>
              )}

              <p className="mb-4 text-xs text-neutral-400">
                Delivery charge is added at checkout
              </p>
              {expectedReadiness ? (
                <p className="mb-4 rounded-2xl bg-brand-50/70 px-4 py-3 text-xs text-neutral-600">
                  This order contains pre-order items and will ship together when all items are available. Expected availability: {formatPreOrderDate(expectedReadiness)}.
                </p>
              ) : null}

              {canCheckout() ? (
                <Link href="/checkout" onClick={closeCart}>
                  <Button className="h-14 w-full rounded-[12px] text-base font-bold" size="lg">
                    Checkout
                  </Button>
                </Link>
              ) : (
                <Button className="h-14 w-full rounded-[12px] text-base font-bold" size="lg" disabled>
                  Checkout unavailable
                </Button>
              )}

              {SITE_WHATSAPP ? (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-50 px-3 py-3 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" />
                Order via WhatsApp
              </a>
              ) : null}
              <Link
                href="/cart"
                onClick={closeCart}
                className="mt-2 block text-center text-sm text-brand-500 hover:underline"
              >
                View Full Cart
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
