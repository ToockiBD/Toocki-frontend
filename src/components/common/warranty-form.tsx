"use client";

import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/axios";
import { formatApiError } from "@/lib/api-errors";
import { isBotProtectionSatisfied } from "@/lib/turnstile";
import { TOOCKI_CATEGORIES } from "@/constants/toocki";

/** Must match `WARRANTY_PLACES` in the backend. */
const PLACES = ["Toocki Bangladesh website", "Daraz", "Pickaboo", "Retail store", "Dealer", "Facebook / online seller", "Other"];
const SCORES = Array.from({ length: 10 }, (_, index) => String(index + 1));
const selectClass =
  "mt-1 h-11 w-full appearance-none rounded-xl border border-brand-200 bg-white pl-4 pr-10 text-sm text-ink";

const FIELDS = [
  { name: "name", label: "Name", type: "text", placeholder: "Your full name", autoComplete: "name", required: true, maxLength: 80 },
  { name: "mobile", label: "Mobile", type: "tel", placeholder: "01XXXXXXXXX", autoComplete: "tel", required: true, maxLength: 14, pattern: "(\\+?88)?01[3-9][0-9]{8}" },
  { name: "email", label: "Email", type: "email", placeholder: "you@example.com", autoComplete: "email", required: false, maxLength: 160 },
] as const;

type Notice = { tone: "success" | "error"; text: string };

const today = () => new Date().toISOString().slice(0, 10);

function SelectBox({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select {...props} className={selectClass}>{children}</select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2" />
    </span>
  );
}

export function WarrantyForm() {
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
      await api.post("/warranty-registrations", Object.fromEntries(new FormData(form)));
      form.reset();
      setNotice({ tone: "success", text: "Thank you. Your product is registered. Please keep your invoice for any claim." });
    } catch (error) {
      const fallback = "Your registration was not sent. Please try again.";
      // With no reply from the server, axios only has "Network Error".
      const noReply = isAxiosError(error) && !error.response;
      setNotice({ tone: "error", text: noReply ? fallback : formatApiError(error, fallback) });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-4 rounded-md bg-white p-5">
      {FIELDS.map(({ label, ...field }) => (
        <label key={field.name} className="block text-sm font-medium text-ink">
          {label}
          {field.required ? <span className="text-accent"> *</span> : null}
          <Input {...field} className="mt-1" />
        </label>
      ))}

      <label className="block text-sm font-medium text-ink">
        Product<span className="text-accent"> *</span>
        <SelectBox name="product" required defaultValue="">
          <option value="" disabled>Choose a product type</option>
          {TOOCKI_CATEGORIES.map((category) => (
            <option key={category.slug} value={category.single}>{category.single}</option>
          ))}
        </SelectBox>
      </label>

      <label className="block text-sm font-medium text-ink">
        Model
        <Input name="modelNumber" maxLength={80} placeholder="Printed on the box" className="mt-1" />
      </label>

      <label className="block text-sm font-medium text-ink">
        Purchase date<span className="text-accent"> *</span>
        <Input name="purchaseDate" type="date" required max={today()} className="mt-1" />
      </label>

      <label className="block text-sm font-medium text-ink">
        Where did you buy it?<span className="text-accent"> *</span>
        <SelectBox name="place" required defaultValue="">
          <option value="" disabled>Choose one</option>
          {PLACES.map((place) => (
            <option key={place} value={place}>{place}</option>
          ))}
        </SelectBox>
      </label>

      <label className="block text-sm font-medium text-ink">
        How likely are you to recommend us to a friend?
        <SelectBox name="recommendScore" defaultValue="">
          <option value="">Choose from 1 to 10 (optional)</option>
          {SCORES.map((score) => (
            <option key={score} value={score}>{score}</option>
          ))}
        </SelectBox>
      </label>

      <label className="flex items-start gap-2 text-sm text-ink-soft">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>You may contact me about this registration (we use your details only for this).<span className="text-accent"> *</span></span>
      </label>

      <label className="flex items-start gap-2 text-sm text-ink-soft">
        <input type="checkbox" name="marketingConsent" className="mt-1" />
        I would like to receive offers and news from Toocki.
      </label>

      <Button type="submit" size="lg" className="w-full" disabled={sending}>
        {sending ? "Sending..." : "Submit"}
      </Button>

      {notice ? (
        <p role="status" className={`text-center text-sm ${notice.tone === "success" ? "text-success" : "text-accent"}`}>
          {notice.text}
        </p>
      ) : null}
    </form>
  );
}
