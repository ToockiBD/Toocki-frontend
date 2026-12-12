"use client";

import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/axios";
import { formatApiError } from "@/lib/api-errors";
import { isBotProtectionSatisfied } from "@/lib/turnstile";

/** Must match `DEALER_BUSINESS_TYPES` in the backend. */
const BUSINESS_TYPES = ["Retail shop", "Wholesaler", "Online seller", "Corporate / bulk order", "Other"];

const FIELDS = [
  { name: "name", label: "Your Name", type: "text", autoComplete: "name", required: true, maxLength: 80 },
  { name: "businessName", label: "Business Name", type: "text", autoComplete: "organization", required: true, maxLength: 120 },
  { name: "phone", label: "Mobile Number", type: "tel", autoComplete: "tel", required: true, maxLength: 14, placeholder: "01XXXXXXXXX", pattern: "(\\+?88)?01[3-9][0-9]{8}" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: false, maxLength: 160 },
  { name: "district", label: "District", type: "text", autoComplete: "address-level1", required: true, maxLength: 60 },
] as const;

type Notice = { tone: "success" | "error"; text: string };

export function DealerForm() {
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

    if (!isBotProtectionSatisfied()) {
      setNotice({ tone: "error", text: "The security check is still running. Please try again in a moment." });
      return;
    }

    const form = event.currentTarget;
    setSending(true);
    setNotice(null);

    try {
      await api.post("/dealer-enquiries", Object.fromEntries(new FormData(form)));
      form.reset();
      setNotice({ tone: "success", text: "Thank you. We have your enquiry and will contact you." });
    } catch (error) {
      const fallback = "Your enquiry was not sent. Please try again.";
      // With no reply from the server, axios only has "Network Error".
      const noReply = isAxiosError(error) && !error.response;
      setNotice({ tone: "error", text: noReply ? fallback : formatApiError(error, fallback) });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-[720px] rounded-md bg-white p-5 md:p-8">
      <h2 className="text-center font-sans! text-xl font-semibold! text-ink">Send your enquiry</h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ label, ...field }) => (
          <label key={field.name} className="block text-sm font-medium text-ink">
            {label}
            {field.required ? <span className="text-accent"> *</span> : null}
            <Input {...field} className="mt-1" />
          </label>
        ))}

        <label className="block text-sm font-medium text-ink">
          Business Type<span className="text-accent"> *</span>
          <span className="relative mt-1 block">
            <select name="businessType" required defaultValue="" className="h-11 w-full appearance-none rounded-xl border border-brand-200 bg-white pl-4 pr-10 text-sm text-ink">
              <option value="" disabled>Choose one</option>
              {BUSINESS_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2" />
          </span>
        </label>

        <label className="block text-sm font-medium text-ink sm:col-span-2">
          Message
          <textarea name="message" rows={4} maxLength={1000} className="mt-1 w-full rounded-xl border border-brand-200 bg-white px-4 py-3 text-sm text-ink" placeholder="Which products, and roughly how many?" />
        </label>
      </div>

      <Button type="submit" disabled={sending} className="mt-5 w-full">
        {sending ? "Sending..." : "Send Enquiry"}
      </Button>

      {notice ? (
        <p role="status" className={`mt-4 text-center text-sm ${notice.tone === "success" ? "text-success" : "text-accent"}`}>
          {notice.text}
        </p>
      ) : null}
    </form>
  );
}
