"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, ShoppingCart, User } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

/** Event the navbar listens for, so this bar can open the search without sharing state. */
export const OPEN_SEARCH_EVENT = "toocki:open-search";

const itemClass = "relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-ink no-underline";

/** Fixed bottom bar for phones; hidden from tablet width up, where the header has room. */
export function MobileBottomBar() {
  const pathname = usePathname();
  const toggleCart = useCartStore((state) => state.toggleCart);
  const totalItems = useCartStore((state) => state.totalItems);
  const { isAuthenticated, _ready } = useAuthStore();
  // Same guard as the header: the stored cart is only known after the page has loaded.
  const cartCount = _ready ? totalItems() : 0;

  const accountHref = _ready && isAuthenticated ? "/profile" : "/login";
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const tone = (href: string) => (active(href) ? "text-accent" : "");

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-50 flex border-t border-ink/10 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(0,0,0,0.06)] md:hidden"
    >
      <Link href="/" className={cn(itemClass, tone("/"))}>
        <Home className="h-5 w-5" aria-hidden="true" /> Home
      </Link>
      <Link href="/shop" className={cn(itemClass, tone("/shop"))}>
        <LayoutGrid className="h-5 w-5" aria-hidden="true" /> Shop
      </Link>
      <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))} className={itemClass}>
        <Search className="h-5 w-5" aria-hidden="true" /> Search
      </button>
      <button type="button" onClick={toggleCart} className={itemClass}>
        <span className="relative">
          <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          {cartCount > 0 ? (
            <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">{cartCount}</span>
          ) : null}
        </span>
        Cart
      </button>
      <Link href={accountHref} className={cn(itemClass, tone(accountHref))}>
        <User className="h-5 w-5" aria-hidden="true" /> Account
      </Link>
    </nav>
  );
}
