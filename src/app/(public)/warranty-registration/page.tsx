import type { Metadata } from "next";
import { WarrantyForm } from "@/components/common/warranty-form";
import { WARRANTY_MONTHS } from "@/constants/site";

export const metadata: Metadata = {
  title: "Warranty Registration",
  description: "Register your Toocki product warranty in Bangladesh.",
};

export default function WarrantyRegistrationPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl text-ink sm:text-3xl">Warranty Registration</h1>
      <p className="mt-3 text-ink-soft">Thank you for buying a Toocki product. Register it to make a warranty claim easier.</p>
      <ul className="mt-3 space-y-1 text-ink-soft">
        <li><strong className="text-ink">Warranty</strong>: {WARRANTY_MONTHS} months from the date of purchase.</li>
        <li><strong className="text-ink">Support</strong>: we can find your purchase quickly if something goes wrong.</li>
        <li><strong className="text-ink">Invoice</strong>: keep your invoice or bill. We will ask for it when you claim.</li>
      </ul>
      <WarrantyForm />
    </div>
  );
}
