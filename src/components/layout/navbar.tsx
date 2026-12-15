"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Search, ShoppingCart, User } from "lucide-react";
import type { CategoryArtName } from "@/components/common/category-art";
import { BrandLogo } from "@/components/layout/brand-logo";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { OPEN_SEARCH_EVENT } from "@/components/layout/mobile-bottom-bar";
import { NavigationItem } from "@/components/layout/navigation-item";
import { UserMenu } from "@/components/layout/user-menu";
import { SearchModal } from "@/components/search/search-modal";
import { PRIMARY_NAV } from "@/constants/navigation";
import { TOOCKI_CATEGORIES, categoryHref } from "@/constants/toocki";
import { useHideOnScroll } from "@/hooks/use-hide-on-scroll";
import { useCategoryImages } from "@/hooks/use-category-images";
import { useMegaMenu } from "@/hooks/use-mega-menu";
import { megaMenuTargetHref } from "@/lib/mega-menu";
import { isRenderableImageSrc } from "@/lib/safe-image-src";
import { isActiveNavPath, navLinkClass } from "@/lib/nav-active";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";

/** Header labels: black, turning orange under the cursor. */
const barLabelClass = "text-sm! font-normal! normal-case! tracking-normal! duration-200 hover:text-accent!";

const iconClass =
  "relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/[0.05]";
const badgeClass =
  "absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white";

type ShopColumn = {
  id: string;
  label: string;
  href: string;
  art?: CategoryArtName;
  categorySlug?: string;
  links: { id: string; label: string; href: string }[];
};

const artFor = (href: string) => TOOCKI_CATEGORIES.find((c) => categoryHref(c.slug) === href)?.art;

const BUILT_IN_COLUMNS: ShopColumn[] = TOOCKI_CATEGORIES.map(({ slug, label, art }) => ({
  id: slug,
  label,
  href: categoryHref(slug),
  art,
  categorySlug: slug,
  links: [],
}));

/**
 * "Shop All": a wide picture menu under the header card. Menu tabs saved in the
 * admin replace the built-in category columns.
 */
function ShopMenu({ label, href }: { label: string; href: string }) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const pathname = usePathname();
  const { data } = useMegaMenu();
  const { bySlug: categoryImages } = useCategoryImages();

  const adminColumns: ShopColumn[] = (data?.tabs ?? []).map((tab) => {
    const links = tab.items.slice(0, Math.max(1, tab.maxItems)).map((item) => ({
      id: item.id,
      label: item.label,
      href: megaMenuTargetHref(item.target),
    }));
    const firstCategory = tab.items.find((item) => item.target.kind === "category");
    return {
      id: tab.id,
      label: tab.label,
      href,
      art: links[0] && artFor(links[0].href),
      categorySlug: firstCategory?.target.value,
      links,
    };
  });
  const columns = adminColumns.length > 0 ? adminColumns : BUILT_IN_COLUMNS;

  const show = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const close = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(false);
  };
  // A short grace period, so a slanted move towards the menu does not shut it.
  const closeSoon = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 200);
  };
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <div onMouseEnter={show} onMouseLeave={closeSoon} onKeyDown={(event) => event.key === "Escape" && close()}>
      {/* As tall as the card, so the cursor can travel down into the menu. */}
      <div className="flex h-[68px] items-center gap-1">
        <Link href={href} onClick={close} className={cn(navLinkClass(isActiveNavPath(pathname, href)), barLabelClass, !isActiveNavPath(pathname, href) && "text-ink!", open && "text-accent!")}>
          {label}
        </Link>
        <button
          type="button"
          onClick={(event) => (event.detail === 0 && open ? close() : show())}
          aria-expanded={open}
          aria-label="Show categories"
          className={cn("transition-colors hover:text-accent", open && "text-accent")}
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>
      {open ? (
        <div className="absolute inset-x-0 top-full z-50 grid grid-cols-6 items-start gap-5 rounded-b-[12px] bg-white px-9 pb-8 pt-8 shadow-[0_4px_4px_rgba(0,0,0,0.25)] transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none xl:gap-[30px]">
          {columns.map((column) => {
            const image = column.categorySlug ? categoryImages[column.categorySlug] : undefined;
            const uploaded = isRenderableImageSrc(image?.imageUrl) ? image?.imageUrl.trim() : null;
            const imageSrc = uploaded ?? (column.art ? `/art/${column.art}.svg` : null);

            return (
            <div key={column.id} className="min-w-0">
              {/* The picture and the name are one link, so both change colour together. */}
              <Link href={column.href} onClick={close} className="group block no-underline">
                {imageSrc ? (
                  <span className="flex aspect-[2/1] items-center justify-center overflow-hidden rounded-[5px] bg-[#f7cd5a]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageSrc}
                      alt={uploaded ? image?.altText?.trim() || column.label : ""}
                      className={
                        uploaded
                          ? "h-full w-full object-contain p-1.5 transition-transform duration-200 group-hover:scale-105"
                          : "h-[115%] object-contain transition-transform duration-200 group-hover:scale-105"
                      }
                    />
                  </span>
                ) : null}
                <span className="mt-4 block text-[15px] font-semibold text-ink transition-colors group-hover:text-accent">
                  {column.label}
                </span>
              </Link>
              {column.links.length > 0 ? (
                <div className="mt-2">
                  {column.links.map((item) => (
                    <Link key={item.id} href={item.href} onClick={close} className="block py-0.5 text-sm text-[#878787]! no-underline hover:text-accent!">
                      {item.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    const open = () => setSearchOpen(true);
    window.addEventListener(OPEN_SEARCH_EVENT, open);
    return () => window.removeEventListener(OPEN_SEARCH_EVENT, open);
  }, []);
  const pathname = usePathname();
  const hidden = useHideOnScroll();
  const { toggleCart, totalItems } = useCartStore();
  const { isAuthenticated, _ready } = useAuthStore();
  const cartCount = _ready ? totalItems() : 0;

  return (
    <>
      {/* -top-3: once stuck, the grey space above the card shrinks from 20px to 8px. */}
      {/* Slides away on the way down and returns on the way up. It stays put while
          one of its menus is open or the keyboard is on one of its controls. */}
      <header
        className={cn(
          "sticky -top-3 z-[70] bg-surface-warm px-4 py-5 transition-transform duration-150 ease-out motion-reduce:transition-none lg:px-12",
          hidden && "-translate-y-full has-[[aria-expanded=true]]:translate-y-0 has-[:focus-visible]:translate-y-0",
        )}
      >
        <div className="relative mx-auto flex h-[60px] max-w-[1374px] items-center justify-between rounded-[12px] bg-white px-2 shadow-[1px_2px_4px_#e8e8e8] lg:h-[68px] lg:px-6">
          <div className="lg:hidden">
            <MobileMenu />
          </div>
          <BrandLogo size="header" className="max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2" />

          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex xl:gap-11">
            {PRIMARY_NAV.map((entry) => {
              if (entry.kind === "mega") return <ShopMenu key={entry.id} label={entry.label} href={entry.href} />;
              const href = entry.kind === "link" ? entry.href : undefined;
              const active = isActiveNavPath(pathname, href);
              return (
                <NavigationItem
                  key={entry.id}
                  label={entry.label}
                  href={href}
                  comingSoon={entry.kind === "soon"}
                  active={active}
                  className={cn(navLinkClass(active), barLabelClass, !active && "text-ink!")}
                />
              );
            })}
          </nav>

          <div className="flex items-center">
            <button type="button" onClick={() => setSearchOpen(true)} className={iconClass} aria-label="Search">
              <Search className="h-[22px] w-[22px]" />
            </button>
            <div className="hidden lg:block">
              {_ready && isAuthenticated ? (
                <UserMenu />
              ) : (
                <Link href="/login" className={iconClass} aria-label="Sign in">
                  <User className="h-[22px] w-[22px]" />
                </Link>
              )}
            </div>
            <button type="button" onClick={toggleCart} className={cn(iconClass, "hidden md:flex")} aria-label="Cart">
              <ShoppingCart className="h-[22px] w-[22px]" />
              {cartCount > 0 ? <span className={badgeClass}>{cartCount}</span> : null}
            </button>
          </div>
        </div>
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
