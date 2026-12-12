/**
 * Single source of truth for the site navigation.
 *
 * The desktop rows, the compact desktop bar and the mobile drawer all render
 * this same model, so items, labels, hierarchy and destinations can never drift
 * apart between breakpoints. Only the *layout* changes per screen size.
 *
 * The `mega` entry's columns below are now a FALLBACK: the live panel is
 * admin-curated and fetched from `/api/mega-menu` (see `useMegaMenu`). These
 * values are what renders if that request fails, so the navbar always has a
 * usable Shop menu.
 */

import { TOOCKI_CATEGORIES, categoryHref } from "@/constants/toocki";

export type NavLeaf = {
    label: string;
    href?: string;
    comingSoon?: boolean;
};

export type MegaMenuColumn = {
    id: string;
    label: string;
    href?: string;
    comingSoon?: boolean;
    links: NavLeaf[];
};

const MEGA_MENU_COLUMNS: MegaMenuColumn[] = TOOCKI_CATEGORIES.map((category) => ({
    id: category.slug,
    label: category.label,
    href: categoryHref(category.slug),
    links: [],
}));

export type PrimaryNavEntry =
    /** Row with a tabbed mega panel (items fetched from the admin-curated API). */
    | { id: string; kind: "mega"; label: string; href: string; columns: MegaMenuColumn[] }
    /** Row with a panel listing every brand. */
    | { id: string; kind: "brands"; label: string; href: string }
    /** Row with a panel listing the curated combos. */
    | { id: string; kind: "combo"; label: string; href: string }
    /** Plain link. */
    | { id: string; kind: "link"; label: string; href: string }
    /** Not live yet — rendered muted, tapping explains it is coming soon. */
    | { id: string; kind: "soon"; label: string };

/** Top-level menu, in desktop order. Desktop is the source of truth. */
export const PRIMARY_NAV: PrimaryNavEntry[] = [
    { id: "shop", kind: "mega", label: "Shop All", href: "/shop", columns: MEGA_MENU_COLUMNS },
    { id: "about", kind: "link", label: "About Us", href: "/about" },
    { id: "dealer", kind: "link", label: "Dealer Enquiry", href: "/dealer-enquiry" },
    { id: "support", kind: "link", label: "Customer Support", href: "/contact" },
];
