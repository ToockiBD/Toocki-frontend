import Link from "next/link";
import { Section } from "@/components/home/section";

export function BrandStory() {
  return (
    <Section>
      <div className="grid items-center gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div className="lg:pl-24">
          <h2 className="font-sans text-2xl font-semibold">About Toocki Bangladesh</h2>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-ink">
            We are the official distributor of Toocki chargers, power banks and cables in Bangladesh. You can buy online with cash on delivery, and shops can order from us in bulk.
          </p>
          <Link href="/about" className="mt-6 inline-block rounded-full bg-accent px-8 py-3 text-sm font-semibold text-white no-underline hover:bg-accent-dark">
            About Us
          </Link>
        </div>
        <div className="flex aspect-[16/10] items-center justify-center rounded-md bg-gradient-to-br from-[#3a2a22] to-[#141414]">
          {["charger", "power-bank", "cable"].map((art) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={art} src={`/art/${art}.svg`} alt="" className="w-1/3" />
          ))}
        </div>
      </div>
    </Section>
  );
}
