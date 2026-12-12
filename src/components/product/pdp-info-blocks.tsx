import Link from "next/link";
import { Mail, MessageCircle, Phone, Plus, RefreshCw, ShieldCheck } from "lucide-react";
import { SITE_EMAIL, SITE_PHONE, SITE_WHATSAPP, WARRANTY_MONTHS } from "@/constants/site";

/** Warranty, replacement and delivery promises under the buy button. */
export function TrustRow() {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[13px] text-ink md:flex-nowrap md:justify-between md:gap-x-2 md:text-xs lg:justify-around lg:text-sm">
      <li className="flex items-center gap-1.5">
        <ShieldCheck className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        {WARRANTY_MONTHS} months warranty
      </li>
      {/* Matches the 48 hours in the replacement policy. */}
      <li className="flex items-center gap-1.5">
        <RefreshCw className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        48-hour replacement
      </li>
      <li className="flex items-center gap-1.5">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#006a4e]" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-[#f42a41]" />
        </span>
        All over Bangladesh
      </li>
    </ul>
  );
}

function Fold({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-sm bg-[#f1f5f9]">
      <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-3 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <Plus className="h-4 w-4 transition-transform group-open:rotate-45" aria-hidden="true" />
      </summary>
      <div className="space-y-3 px-3 pb-4 text-sm leading-6 text-ink-soft">{children}</div>
    </details>
  );
}

export function ProductFolds({ description }: { description: string }) {
  return (
    <div className="space-y-2">
      <Fold title="Description">
        <p className="whitespace-pre-line">{description || "Description coming soon."}</p>
      </Fold>
      <Fold title="Shipping & Returns">
        <p>
          Inside Dhaka: 1–2 business days. Outside Dhaka: 2–4 business days. The delivery charge is shown at checkout.
          Cash on Delivery available.
        </p>
        <p>Report a damaged, defective or wrong item within 48 hours of delivery.</p>
        <p className="flex flex-wrap gap-x-4">
          <Link href="/delivery" className="text-accent underline">Shipping Policy</Link>
          <Link href="/returns" className="text-accent underline">Replacement Policy</Link>
        </p>
      </Fold>
    </div>
  );
}

/** "See Specifications" and "User Manual", side by side. A box with nothing in it is left out. */
/** "Key: value" lines become table rows; any other line is shown as a plain row. */
export function SpecTable({ text }: { text: string }) {
  const rows = text
    .split(/\r?\n|;/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const at = line.indexOf(":");
      return at > 0 && at < 40 ? { key: line.slice(0, at).trim(), value: line.slice(at + 1).trim() } : { key: "", value: line };
    });

  return (
    <table className="w-full text-sm text-ink">
      <tbody>
        {rows.map((row, index) => (
          <tr key={index} className="border-b border-ink/10 last:border-0">
            {row.key ? (
              <>
                <th scope="row" className="w-2/5 py-2 pr-3 text-left align-top font-medium text-ink-soft">{row.key}</th>
                <td className="py-2 align-top">{row.value}</td>
              </>
            ) : (
              <td colSpan={2} className="py-2">{row.value}</td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function SpecsAndManual({ specs, manual }: { specs?: string; manual?: string }) {
  const boxes = [
    { title: "See Specifications", text: specs?.trim() },
    { title: "User Manual", text: manual?.trim() },
  ].filter((box) => box.text);
  if (boxes.length === 0) return null;

  return (
    <div className="mx-auto mt-10 max-w-[1100px] px-4">
      <div className={`grid items-start gap-4 rounded-sm bg-white p-3 md:gap-10 md:px-14 md:py-6 ${boxes.length > 1 ? "md:grid-cols-2" : ""}`}>
        {boxes.map((box) => (
          <details key={box.title} className="group min-w-0" open={box.title === "See Specifications"}>
            <summary className="flex cursor-pointer list-none items-center justify-between rounded bg-[#ebf4f4] p-5 text-sm font-semibold text-ink md:text-base [&::-webkit-details-marker]:hidden">
              {box.title}
              <span aria-hidden="true" className="group-open:hidden">+</span>
              <span aria-hidden="true" className="hidden group-open:inline">−</span>
            </summary>
            <div className="px-1 pt-3">
              {box.title === "See Specifications" ? (
                <SpecTable text={box.text ?? ""} />
              ) : (
                <p className="whitespace-pre-line break-words text-sm leading-6 text-ink">{box.text}</p>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

/** Shows "coming soon" instead of a link until the contact details are filled in. */
export function HelpBox() {
  const itemClass = "flex items-center gap-2 text-sm text-ink";
  const entries = [
    {
      icon: Phone,
      label: SITE_PHONE || "Phone coming soon",
      href: SITE_PHONE ? `tel:${SITE_PHONE}` : "",
    },
    {
      icon: MessageCircle,
      label: SITE_WHATSAPP ? "Say Hi! on WhatsApp" : "WhatsApp coming soon",
      href: SITE_WHATSAPP ? `https://wa.me/${SITE_WHATSAPP}` : "",
    },
    {
      icon: Mail,
      label: SITE_EMAIL.includes("@") ? SITE_EMAIL : "Email coming soon",
      href: SITE_EMAIL.includes("@") ? `mailto:${SITE_EMAIL}` : "",
    },
  ];

  return (
    <div className="rounded-sm bg-[#f1f5f9] px-3 py-6 text-center">
      <p className="text-lg font-semibold text-ink md:text-xl">Need help? We’re here.</p>
      <ul className="mt-4 flex flex-col items-center gap-2 lg:flex-row lg:flex-wrap lg:justify-center lg:gap-x-6">
        {entries.map(({ icon: Icon, label, href }) => (
          <li key={label}>
            {href ? (
              <a href={href} className={`${itemClass} hover:text-accent`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </a>
            ) : (
              <span className={itemClass}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </span>
            )}
          </li>
        ))}
      </ul>
      <Link href="/contact" className="mt-3 inline-block text-sm text-accent underline">
        Contact us
      </Link>
    </div>
  );
}
