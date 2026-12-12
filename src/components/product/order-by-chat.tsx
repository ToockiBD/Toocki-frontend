"use client";

import { MessageCircle, Phone, Send } from "lucide-react";
import { SITE_FACEBOOK_PAGE, SITE_PHONE, SITE_WHATSAPP } from "@/constants/site";

const base =
  "flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border px-2 text-[13px] font-semibold no-underline transition-colors";

/** "Order via" shortcuts under Buy Now. A shortcut is left out until its contact detail is filled in. */
export function OrderByChat({ productName }: { productName: string }) {
  if (!SITE_FACEBOOK_PAGE && !SITE_PHONE && !SITE_WHATSAPP) return null;

  const message = encodeURIComponent(`Hello, I want to order: ${productName}${typeof window !== "undefined" ? `\n${window.location.href}` : ""}`);

  return (
    <div className="flex gap-2" aria-label="Order another way">
      {SITE_FACEBOOK_PAGE ? (
        <a href={`https://m.me/${SITE_FACEBOOK_PAGE}`} target="_blank" rel="noopener noreferrer" className={`${base} border-[#0084ff] text-[#0084ff] hover:bg-[#0084ff] hover:text-white`}>
          <Send className="h-4 w-4" aria-hidden="true" /> Messenger
        </a>
      ) : null}
      {SITE_PHONE ? (
        <a href={`tel:${SITE_PHONE}`} className={`${base} border-[#7c3aed] text-[#7c3aed] hover:bg-[#7c3aed] hover:text-white`}>
          <Phone className="h-4 w-4" aria-hidden="true" /> Call
        </a>
      ) : null}
      {SITE_WHATSAPP ? (
        <a href={`https://wa.me/${SITE_WHATSAPP}?text=${message}`} target="_blank" rel="noopener noreferrer" className={`${base} border-[#16a34a] text-[#16a34a] hover:bg-[#16a34a] hover:text-white`}>
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
        </a>
      ) : null}
    </div>
  );
}
