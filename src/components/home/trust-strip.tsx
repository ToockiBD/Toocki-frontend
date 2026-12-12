import { BangladeshMap } from "@/components/home/bangladesh-map";
import { Section } from "@/components/home/section";
import { WARRANTY_MONTHS } from "@/constants/site";

const iconClass = "h-9 w-9 shrink-0 text-accent sm:h-10 sm:w-10";

function TruckIcon() {
  return (
    <svg viewBox="0 0 48 40" fill="currentColor" className={iconClass} aria-hidden="true">
      <path d="M1 9h9v3H1zM3 16h7v3H3zM5 23h5v3H5z" />
      <path d="M12 5h22v23H12z" />
      <path d="M35 13h7l5 8v7H35z" />
      <circle cx="19" cy="31" r="5" stroke="#fff" strokeWidth="2" />
      <circle cx="39" cy="31" r="5" stroke="#fff" strokeWidth="2" />
      <path d="m18 16 4 4 8-8" fill="none" stroke="#fff" strokeWidth="3" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 40 40" fill="currentColor" className={iconClass} aria-hidden="true">
      <path d="M20 2 36 8v11c0 9-6 15.5-16 19C10 34.5 4 28 4 19V8z" />
      <path d="m12 20 6 6 11-12" fill="none" stroke="#fff" strokeWidth="4" />
    </svg>
  );
}

function SupportIcon() {
  return (
    <svg viewBox="0 0 40 40" fill="currentColor" className={iconClass} aria-hidden="true">
      <path d="M20 3C11 3 5 10 5 18v8h6v-10h-2c1-6 5-10 11-10s10 4 11 10h-2v10h2c-1 4-4 6-8 6v-2h-7v6h7v-1c8 0 12-5 12-11v-6C35 10 29 3 20 3z" />
      <path d="M13 17h14v11H13z" />
      <path d="M16 21h8M16 24h6" stroke="#fff" strokeWidth="1.8" />
    </svg>
  );
}

const POINTS = [
  { icon: <TruckIcon />, lines: ["Delivery", "All over Bangladesh"] },
  { icon: <ShieldIcon />, lines: [`${WARRANTY_MONTHS} Months`, "Warranty"] },
  { icon: <SupportIcon />, lines: ["Cash on Delivery", "Pay when it arrives"] },
  { icon: <BangladeshMap className={iconClass} />, lines: ["Official Toocki", "Distributor"] },
];

export function TrustStrip() {
  return (
    <Section>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 rounded-md bg-white px-4 py-6 sm:px-12 sm:py-8 lg:grid-cols-4">
        {POINTS.map(({ icon, lines }) => (
          <li key={lines.join(" ")} className="flex items-center gap-3 sm:gap-4 lg:justify-center">
            {icon}
            <span className="text-sm font-medium leading-snug text-ink sm:text-base">
              {lines[0]}
              <br />
              {lines[1]}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
