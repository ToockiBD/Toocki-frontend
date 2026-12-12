import Link from "next/link";
import { Section } from "@/components/home/section";
import { categoryHref } from "@/constants/toocki";

const BANNERS = [
  { slug: "power-banks", art: "power-bank", title: "On the Go", text: "Power banks for travel.", tone: "from-[#e8f3fb] to-[#bcd9ee]", color: "text-[#1d6ea8]" },
  { slug: "chargers", art: "charger", title: "Home & Office", text: "Wall chargers.", tone: "from-[#f1eefb] to-[#d4ccf0]", color: "text-[#4b3b95]" },
  { slug: "wireless-chargers", art: "wireless-charger", title: "No Cable", text: "Wireless chargers.", tone: "from-[#fbf3ea] to-[#efdcc4]", color: "text-[#9a6a38]" },
] as const;

export function FeatureBanners() {
  return (
    <Section title="Find the Right Charger">
      <div className="grid gap-4 sm:grid-cols-3">
        {BANNERS.map((banner) => (
          <Link key={banner.slug} href={categoryHref(banner.slug)} className={`group relative block aspect-square overflow-hidden rounded-md bg-gradient-to-b ${banner.tone} text-center no-underline`}>
            <span className="relative z-10 block px-4 pt-7">
              <span className={`block text-2xl font-bold lg:text-3xl ${banner.color}`}>{banner.title}</span>
              <span className="block text-base text-ink-soft">{banner.text}</span>
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/art/${banner.art}.svg`} alt="" className="absolute bottom-0 left-1/2 w-[62%] -translate-x-1/2 transition-transform duration-500 group-hover:scale-105" />
          </Link>
        ))}
      </div>
    </Section>
  );
}
