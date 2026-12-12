import Link from "next/link";
import { Headset, ShieldCheck, Truck } from "lucide-react";

const PROMISES = [
  { icon: Headset, label: "Reliable Customer Support" },
  // Matches the 48 hours in the replacement policy.
  { icon: ShieldCheck, label: "48-Hour Replacement" },
  { icon: Truck, label: "Shipping Across Bangladesh" },
];

/** Cream strip with the three promises and the warranty button. */
export function SupportBand() {
  return (
    <div className="bg-[#f5e9c4]">
      <div className="mx-auto max-w-[1100px] px-4 py-6">
        <ul className="flex flex-col gap-3 text-sm text-ink md:flex-row md:gap-10 md:text-base">
          {PROMISES.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3">
              <Icon className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
        <Link
          href="/warranty-registration"
          className="mt-6 inline-block rounded-full bg-accent px-8 py-3.5 text-sm font-semibold text-white no-underline hover:bg-accent-dark md:mt-10"
        >
          Register your Warranty
        </Link>
      </div>
    </div>
  );
}
