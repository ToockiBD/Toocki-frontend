import Image from "next/image";

const PLATFORMS = [
  { name: "Daraz", logo: "/platforms/daraz.png" },
  { name: "Pickaboo", logo: "/platforms/pickaboo.svg" },
  { name: "Star Tech", logo: "/platforms/star-tech.png" },
  { name: "Gadget & Gear", logo: "/platforms/gadget-and-gear.svg" },
];

export function PlatformStrip() {
  return (
    <section className="mx-auto max-w-[1440px] border-b border-black/5 px-4 py-2 lg:px-12 lg:py-2" aria-label="Retail partners">
        <div className="partner-marquee">
          <ul className="partner-marquee-track" aria-hidden="true">
            {[...PLATFORMS, ...PLATFORMS].map((platform, index) => (
              <li key={`${platform.name}-${index}`} className="flex h-10 w-32 shrink-0 items-center justify-center px-3 sm:w-40 md:h-12 md:w-48">
                <Image src={platform.logo} alt="" width={180} height={60} unoptimized className="max-h-8 max-w-full object-contain md:max-h-9" />
              </li>
            ))}
          </ul>
        </div>
    </section>
  );
}
