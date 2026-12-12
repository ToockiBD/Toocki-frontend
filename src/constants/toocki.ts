/**
 * Toocki categories. Confirm against the real catalogue.
 * `art` is a generic, unbranded drawing in `public/art` until real photos arrive.
 */
export const TOOCKI_CATEGORIES = [
  { slug: "power-banks", label: "Power Banks", single: "Power Bank", art: "power-bank" },
  { slug: "chargers", label: "Chargers", single: "Wall Charger", art: "charger" },
  { slug: "cables", label: "Cables", single: "Charging Cable", art: "cable" },
  { slug: "wireless-chargers", label: "Wireless Chargers", single: "Wireless Charger", art: "wireless-charger" },
  { slug: "car-chargers", label: "Car Chargers", single: "Car Charger", art: "car-charger" },
  { slug: "accessories", label: "Accessories", single: "Accessory", art: "earphones" },
] as const;

export const categoryHref = (slug: string) => `/shop?category=${slug}`;
