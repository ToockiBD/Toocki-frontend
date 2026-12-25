"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Headset, Menu, Minus, Plus, ShieldCheck, User } from "lucide-react";
import type { CategoryArtName } from "@/components/common/category-art";
import { BrandLogo } from "@/components/layout/brand-logo";
import { NavigationItem } from "@/components/layout/navigation-item";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { SITE_EMAIL, SITE_PHONE, SITE_WHATSAPP } from "@/constants/site";
import { TOOCKI_CATEGORIES, categoryHref } from "@/constants/toocki";
import { useCategoryImages } from "@/hooks/use-category-images";
import { useMegaMenu } from "@/hooks/use-mega-menu";
import { megaMenuTargetHref } from "@/lib/mega-menu";
import { isRenderableImageSrc } from "@/lib/safe-image-src";
import { useAuthStore } from "@/store/auth.store";

type MenuLink = { id: string; label: string; href: string; art?: CategoryArtName; categorySlug?: string };
type MenuGroup = { id: string; label: string; links: MenuLink[] };

const toLink = ({ slug, label, art }: (typeof TOOCKI_CATEGORIES)[number]): MenuLink => ({
  id: slug,
  label,
  href: categoryHref(slug),
  art,
  categorySlug: slug,
});

const DEFAULT_GROUPS: MenuGroup[] = [
  { id: "charging", label: "Charging", links: TOOCKI_CATEGORIES.filter((c) => c.slug !== "accessories").map(toLink) },
  { id: "accessories", label: "Mobile Accessories", links: TOOCKI_CATEGORIES.filter((c) => c.slug === "accessories").map(toLink) },
];

const SUPPORT_LINKS = [
  { label: "Warranty Registration", href: "/warranty-registration" },
  { label: "Cancellation & Replacement Policy", href: "/returns" },
  { label: "Dealer Enquiry", href: "/dealer-enquiry" },
  { label: "Customer Support", href: "/contact" },
];

const cardClass = "rounded-sm bg-white";
const rowClass = "flex min-h-14 w-full items-center justify-between px-4 text-left text-base font-semibold text-ink no-underline";

/** Phone drawer: category groups with picture tiles, then support links. */
export function MobileMenu({ trigger }: { trigger?: (open: () => void) => ReactNode } = {}) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { data: megaMenu } = useMegaMenu();
  const { bySlug: categoryImages } = useCategoryImages();
  const { isAuthenticated, _ready } = useAuthStore();

  // Menu tabs saved in the admin replace the built-in groups.
  const adminGroups: MenuGroup[] = (megaMenu?.tabs ?? []).map((tab) => ({
    id: tab.id,
    label: tab.label,
    links: tab.items.map((item) => {
      const href = megaMenuTargetHref(item.target);
      return {
        id: item.id,
        label: item.label,
        href,
        art: TOOCKI_CATEGORIES.find((c) => categoryHref(c.slug) === href)?.art,
        categorySlug: item.target.kind === "category" ? item.target.value : undefined,
      };
    }),
  }));
  const groups = adminGroups.length > 0 ? adminGroups : DEFAULT_GROUPS;
  const openId = expanded ?? groups[0]?.id;

  const close = () => setOpen(false);
  const signedIn = _ready && isAuthenticated;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      {trigger?.(() => setOpen(true)) ?? (
        <Button variant="ghost" size="icon" className="text-ink lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu className="h-6 w-6" />
        </Button>
      )}

      <SheetContent
        side="left"
        aria-describedby={undefined}
        className="w-full max-w-[100vw] bg-[#f8f8f8] p-0 sm:max-w-[428px] [&>button:last-child]:top-3 [&>button:last-child]:z-20 [&>button:last-child>svg]:h-6 [&>button:last-child>svg]:w-6"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <nav aria-label="Menu" className="flex h-full flex-col overflow-y-auto overscroll-contain">
          {/* Stays put so the close button never floats over the tiles. */}
          <div className="sticky top-0 z-10 shrink-0 bg-[#f8f8f8] px-4 py-4">
            <div className="w-fit" onClick={close}>
              <BrandLogo size="md" />
            </div>
          </div>

          <div className="space-y-2 px-4">
            {groups.map((group) => {
              const isOpen = openId === group.id;
              const Icon = isOpen ? Minus : Plus;

              return (
                <div key={group.id} className={cardClass}>
                  <button type="button" onClick={() => setExpanded(isOpen ? "" : group.id)} aria-expanded={isOpen} className={rowClass}>
                    {group.label}
                    <Icon className="h-4 w-4" />
                  </button>
                  {isOpen ? (
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-5 px-4 pb-5 pt-2">
                      {group.links.map((link) => {
                        const image = link.categorySlug ? categoryImages[link.categorySlug] : undefined;
                        const uploaded = isRenderableImageSrc(image?.imageUrl) ? image?.imageUrl.trim() : null;
                        const imageSrc = uploaded ?? (link.art ? `/art/${link.art}.svg` : null);

                        return (
                          <li key={link.id}>
                            <Link
                              href={link.href}
                              onClick={close}
                              className="group flex h-full flex-col items-center rounded-md border border-ink/10 bg-white p-2 pb-3 text-center no-underline transition-colors hover:border-accent"
                            >
                              {imageSrc ? (
                                <span className="flex aspect-square w-full items-center justify-center rounded-sm bg-[#f3f4f6]">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={imageSrc}
                                    alt={uploaded ? image?.altText?.trim() || link.label : ""}
                                    className={
                                      uploaded
                                        ? "h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                                        : "w-[78%] transition-transform duration-300 group-hover:scale-105"
                                    }
                                  />
                                </span>
                              ) : null}
                              <span className="mt-2 block text-xs font-semibold leading-tight text-ink">{link.label}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </div>
              );
            })}

          </div>

          <div className="mx-4 mb-4 mt-auto shrink-0">
            <div className="mt-10 rounded-sm bg-surface-cream px-5 py-6 text-sm text-ink">
              <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
                {SITE_PHONE ? (
                  <a href={`tel:${SITE_PHONE}`} className="flex items-center gap-2 text-ink no-underline"><Headset className="h-5 w-5" />{SITE_PHONE}</a>
                ) : (
                  <span className="flex items-center gap-2"><Headset className="h-5 w-5" />Phone number coming soon</span>
                )}
                {SITE_WHATSAPP ? (
                  <a href={`https://wa.me/${SITE_WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="text-ink no-underline">Say Hi! for Whatsapp</a>
                ) : (
                  <NavigationItem label="WhatsApp" comingSoon className="text-sm text-ink">Say Hi! for Whatsapp</NavigationItem>
                )}
                <span className="flex items-center gap-2"><ShieldCheck className="h-5 w-5" />{SITE_EMAIL}</span>
              </div>
              <ul className="mt-5 border-t-2 border-white pt-4">
                {SUPPORT_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} onClick={close} className="block py-1 text-ink no-underline">{link.label}</Link>
                  </li>
                ))}
              </ul>
              <Link
                href={signedIn ? "/profile" : "/login"}
                onClick={close}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-8 py-3 text-base font-semibold text-white no-underline"
              >
                <User className="h-5 w-5" />
                {signedIn ? "My Account" : "Log In"}
              </Link>
            </div>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
