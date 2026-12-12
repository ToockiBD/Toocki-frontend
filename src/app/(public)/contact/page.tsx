"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MessageCircle, Phone, ArrowRight } from "lucide-react";
import { SupportBand } from "@/components/support/support-band";
import { SITE_EMAIL, SITE_NAME, SITE_PHONE, SITE_WHATSAPP, SUPPORT_HOURS, WARRANTY_MONTHS } from "@/constants/site";

const hasEmail = SITE_EMAIL.includes("@");

const POLICIES = [
  {
    title: "Warranty Policy",
    text: `Products carry a ${WARRANTY_MONTHS} month warranty against manufacturing defects. It does not cover physical, water or electrical damage from misuse.`,
    href: "/warranty-registration",
    link: "Register your warranty",
  },
  {
    title: "Return & Replacement Policy",
    text: "Report a damaged, defective or wrong item within 48 hours of delivery. We check the product before approving a replacement.",
    href: "/returns",
    link: "Read the full policy",
  },
  {
    title: "Cancellation Policy",
    text: "You can cancel an order at any time before it is shipped. Contact customer support with your order number.",
    href: "/returns",
    link: "Read the full policy",
  },
];

const HELP = [
  {
    icon: Phone,
    title: "Need quick assistance?",
    text: "Let’s sort it out!",
    action: "Call Now",
    href: SITE_PHONE ? `tel:${SITE_PHONE}` : "",
    soon: "Phone coming soon",
  },
  {
    icon: MessageCircle,
    title: "Chat with us",
    text: "Get a quick response to your problem over chat.",
    action: "WhatsApp Us",
    href: SITE_WHATSAPP ? `https://wa.me/${SITE_WHATSAPP}` : "",
    soon: "WhatsApp coming soon",
  },
  {
    icon: Mail,
    title: "Write to Us",
    text: "Drop us a line and our team will reply.",
    action: "Write us a mail",
    href: hasEmail ? `mailto:${SITE_EMAIL}` : "",
    soon: "Email coming soon",
  },
];

const inputClass = "w-full border-b border-ink/30 bg-transparent px-3 py-2.5 text-sm text-ink outline-hidden focus:border-accent";

export default function ContactPage() {
  const [notice, setNotice] = useState("");

  // There is no message endpoint yet, so hand the text to WhatsApp or the mail app.
  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nPhone: ${data.get("phone")}\n\n${data.get("message")}`;

    if (SITE_WHATSAPP) {
      window.open(`https://wa.me/${SITE_WHATSAPP}?text=${encodeURIComponent(body)}`, "_blank", "noopener,noreferrer");
    } else if (hasEmail) {
      window.location.href = `mailto:${SITE_EMAIL}?subject=${encodeURIComponent("Support request")}&body=${encodeURIComponent(body)}`;
    } else {
      setNotice("Your message was not sent: this form is not connected yet.");
    }
  };

  return (
    <div>
      <h1 className="px-4 py-5 text-center font-sans! text-[28px] font-semibold! leading-tight text-ink md:text-[32px]">
        Customer Support - {SITE_NAME}
      </h1>
      <SupportBand />

      <div className="mx-auto mt-10 max-w-[960px] space-y-4 px-4">
        {POLICIES.map((policy) => (
          <details key={policy.title} className="group rounded-sm bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-medium text-ink md:px-7 [&::-webkit-details-marker]:hidden">
              {policy.title}
              <span aria-hidden="true" className="group-open:hidden">+</span>
              <span aria-hidden="true" className="hidden group-open:inline">−</span>
            </summary>
            <div className="px-5 pb-5 text-sm leading-6 text-ink-soft md:px-7">
              <p>{policy.text}</p>
              <Link href={policy.href} className="mt-2 inline-block text-accent underline">{policy.link}</Link>
            </div>
          </details>
        ))}
        <p className="text-center text-sm text-ink-soft">
          More answers in our <Link href="/faq" className="text-accent underline">FAQ</Link>.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-[960px] items-start gap-4 px-4 md:grid-cols-[2fr_3fr] md:gap-8">
        <form onSubmit={send} className="space-y-5 rounded-lg bg-white p-6 md:p-8">
          <h2 className="text-center font-sans! text-2xl font-semibold! leading-snug text-ink">Or drop us a line right now.</h2>
          {[
            { name: "name", label: "Your Name", type: "text" },
            { name: "email", label: "Your Email", type: "email" },
            { name: "phone", label: "Your Phone Number", type: "tel" },
          ].map((field) => (
            <label key={field.name} className="block text-sm text-ink">
              {field.label}<span className="text-accent">*</span>
              <input name={field.name} type={field.type} required placeholder={field.label} className={inputClass} />
            </label>
          ))}
          <label className="block text-sm text-ink">
            Your Message<span className="text-accent">*</span>
            <textarea name="message" required rows={4} className="mt-2 w-full resize-none rounded-sm border border-ink/30 p-3 text-sm outline-hidden focus:border-accent" />
          </label>
          <button type="submit" className="w-full rounded-full bg-accent py-3 text-sm font-semibold text-white hover:bg-accent-dark">
            Send
          </button>
          {notice ? <p role="status" className="text-center text-sm font-medium text-accent">{notice}</p> : null}
        </form>

        <div className="rounded-lg bg-white p-6 md:p-8">
          <h2 className="text-center font-sans! text-2xl font-semibold! leading-snug text-ink">
            Whatever you need, we’re here to help.
          </h2>
          <ul className="mt-8 grid gap-8 text-center sm:grid-cols-2">
            {HELP.map(({ icon: Icon, title, text, action, href, soon }) => (
              <li key={title} className="sm:last:col-span-2">
                <Icon className="mx-auto h-7 w-7 text-accent" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
                <p className="mt-1 text-xs text-ink-soft">{text}</p>
                {href ? (
                  <a href={href} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent underline">
                    {action}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <p className="mt-2 text-xs font-semibold text-accent">{soon}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 bg-gradient-to-r from-[#111] to-[#4a4a4a] px-4 py-12 text-white">
        <div className="mx-auto max-w-[960px]">
          <p className="text-2xl font-semibold md:text-3xl">Support Hours:</p>
          <p className="mt-3 inline-block rounded-sm bg-white px-4 py-2 text-base text-ink">
            {SUPPORT_HOURS || "Support hours coming soon"}
          </p>
          <p className="mt-5 max-w-md text-base">We will be happy to help with after-hours questions on the next working day.</p>
        </div>
      </div>
    </div>
  );
}
