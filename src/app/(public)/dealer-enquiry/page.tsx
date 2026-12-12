import type { Metadata } from "next";
import { DealerForm } from "@/components/dealer/dealer-form";
import { SITE_EMAIL, SITE_PHONE, WARRANTY_MONTHS } from "@/constants/site";

export const metadata: Metadata = {
  title: "Dealer Enquiry",
  description: "Sell Toocki chargers, cables and power banks. Send a dealer, wholesale or bulk order enquiry to Toocki Bangladesh.",
  alternates: { canonical: "/dealer-enquiry" },
};

// DRAFT wording. Confirm the terms offered to dealers before launch.
const OFFERINGS = [
  "Power banks",
  "Wall chargers",
  "Charging cables",
  "Wireless chargers",
  "Car chargers",
  "Mobile accessories",
];

const REASONS = [
  { title: "Dealer pricing", text: "Prices for retailers, wholesalers and bulk buyers are shared on enquiry." },
  { title: "Warranty support", text: `Products carry a ${WARRANTY_MONTHS} month warranty against manufacturing defects.` },
  { title: "Delivery across Bangladesh", text: "Orders can be sent to your shop or warehouse." },
  { title: "A local contact", text: "You deal with Toocki Bangladesh for orders, stock and after-sales questions." },
];

export default function DealerEnquiryPage() {
  const email = SITE_EMAIL.includes("@") ? SITE_EMAIL : "";

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 md:py-14">
      <h1 className="text-center font-sans! text-3xl font-semibold! text-ink md:text-4xl">Dealer Enquiry</h1>
      <p className="mx-auto mt-3 max-w-[640px] text-center text-sm leading-6 text-ink-muted md:text-base">
        Sell Toocki in your shop, supply other retailers, or order in bulk for your company.
      </p>

      <h2 className="mt-10 font-sans! text-lg font-semibold! text-ink">Our Offerings</h2>
      <ul className="mt-3 grid list-disc gap-x-8 gap-y-1 pl-5 text-sm leading-6 text-ink sm:grid-cols-2 md:grid-cols-3">
        {OFFERINGS.map((offering) => (
          <li key={offering}>{offering}</li>
        ))}
      </ul>

      <h2 className="mt-10 font-sans! text-lg font-semibold! text-ink">Why Partner With Us</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {REASONS.map((reason) => (
          <div key={reason.title} className="rounded-sm bg-white p-5">
            <h3 className="font-sans! text-sm font-semibold! text-ink">{reason.title}</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{reason.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center text-sm leading-7 text-ink">
        <h2 className="font-sans! text-lg font-semibold! text-ink">Contact Us</h2>
        <p>
          Phone:{" "}
          {SITE_PHONE ? <a href={`tel:${SITE_PHONE}`} className="text-accent">{SITE_PHONE}</a> : "coming soon"}
        </p>
        <p>
          Email:{" "}
          {email ? <a href={`mailto:${email}`} className="text-accent">{email}</a> : "coming soon"}
        </p>
      </div>

      <DealerForm />
    </div>
  );
}
