/**
 * PLACEHOLDER shops and service centres. Replace every entry with the real
 * details before launch (or tell me the real list and I will fill it in).
 */
export type StoreKind = "shop" | "service";

export type StoreEntry = {
  name: string;
  kind: StoreKind;
  city: string;
  address: string;
  phone: string;
  hours: string;
};

export const STORES: StoreEntry[] = [
  { name: "Toocki Store, Dhanmondi", kind: "shop", city: "Dhaka", address: "House 00, Road 00, Dhanmondi, Dhaka", phone: "123456789", hours: "10:00 AM – 8:00 PM, every day" },
  { name: "Toocki Store, Bashundhara City", kind: "shop", city: "Dhaka", address: "Level 0, Shop 000, Bashundhara City, Dhaka", phone: "123456789", hours: "10:00 AM – 9:00 PM, every day" },
  { name: "Toocki Store, Chattogram", kind: "shop", city: "Chattogram", address: "Shop 00, GEC Circle, Chattogram", phone: "123456789", hours: "10:00 AM – 8:00 PM, Saturday to Thursday" },
  { name: "Toocki Service Centre, Dhaka", kind: "service", city: "Dhaka", address: "House 00, Road 00, Mirpur, Dhaka", phone: "123456789", hours: "10:00 AM – 6:00 PM, Saturday to Thursday" },
];
