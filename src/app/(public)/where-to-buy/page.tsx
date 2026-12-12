import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, MessageCircle, Phone, Wrench } from "lucide-react";
import { SITE_WHATSAPP } from "@/constants/site";
import { STORES } from "@/constants/stores";

export const metadata: Metadata = {
  title: "Where to Buy & Service Centres",
  description: "Find a Toocki shop or service centre near you, or order online with delivery all over Bangladesh.",
};

// The shops and centres are placeholders in constants/stores.ts.
export default function WhereToBuyPage() {
  const shops = STORES.filter((store) => store.kind === "shop");
  const centres = STORES.filter((store) => store.kind === "service");

  const list = (title: string, items: typeof STORES, icon: React.ReactNode) => (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 font-sans! text-xl font-semibold! text-ink">
        {icon}
        {title}
      </h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {items.map((store) => (
          <li key={store.name} className="rounded-sm bg-white p-4">
            <p className="font-semibold text-ink">{store.name}</p>
            <p className="mt-2 flex items-start gap-2 text-sm text-ink-soft">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {store.address}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <a href={`tel:${store.phone}`} className="text-ink no-underline hover:text-accent">{store.phone}</a>
            </p>
            <p className="mt-1 text-sm text-ink-soft">{store.hours}</p>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 lg:px-12">
      <h1 className="font-sans! text-3xl font-semibold! text-ink">Where to Buy &amp; Service Centres</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        Buy from a Toocki shop, or order online and we deliver all over Bangladesh with Cash on Delivery.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/shop" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white no-underline hover:bg-accent-dark">
          Shop online
        </Link>
        {SITE_WHATSAPP ? (
          <a
            href={`https://wa.me/${SITE_WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full border border-ink/20 bg-white px-6 py-3 text-sm font-semibold text-ink no-underline hover:bg-ink/5"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Ask on WhatsApp
          </a>
        ) : null}
      </div>

      {list("Shops", shops, <MapPin className="h-5 w-5" aria-hidden="true" />)}
      {list("Service centres", centres, <Wrench className="h-5 w-5" aria-hidden="true" />)}

      <p className="mt-10 text-sm text-ink-soft">
        Need a repair or replacement? See the <Link href="/returns" className="text-accent underline">replacement policy</Link> or{" "}
        <Link href="/warranty-registration" className="text-accent underline">register your warranty</Link>.
      </p>
    </div>
  );
}
