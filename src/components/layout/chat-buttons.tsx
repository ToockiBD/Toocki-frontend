"use client";

import { useState } from "react";
import Image from "next/image";
import { MessageCircle, Send, X } from "lucide-react";
import { SITE_FACEBOOK_PAGE, SITE_WHATSAPP } from "@/constants/site";

const contactLinkClass =
  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink no-underline hover:bg-surface-warm";

/** One floating support launcher that keeps both chat channels available. */
export function ChatButtons() {
  const [open, setOpen] = useState(false);

  if (!SITE_WHATSAPP && !SITE_FACEBOOK_PAGE) return null;

  return (
    <div className="fixed bottom-[max(100px,calc(env(safe-area-inset-bottom)+90px))] right-4 z-40 md:bottom-[55px] lg:right-10 max-md:[body[data-footer]_&]:invisible [body[data-buy-bar]_&]:bottom-[184px] md:[body[data-buy-bar]_&]:bottom-[76px]">
      {open ? (
        <div
          id="floating-support-options"
          aria-label="Contact options"
          className="absolute bottom-[calc(100%+12px)] right-0 flex min-w-[190px] flex-col gap-1 rounded-xl border border-border bg-white p-2 shadow-lg"
        >
          {SITE_WHATSAPP ? (
            <a
              href={`https://wa.me/${SITE_WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className={contactLinkClass}
            >
              <MessageCircle className="h-5 w-5 text-[#25d366]" aria-hidden="true" />
              WhatsApp
            </a>
          ) : null}
          {SITE_FACEBOOK_PAGE ? (
            <a
              href={`https://m.me/${SITE_FACEBOOK_PAGE}`}
              target="_blank"
              rel="noopener noreferrer"
              className={contactLinkClass}
            >
              <Send className="h-5 w-5 text-[#0084ff]" aria-hidden="true" />
              Messenger
            </a>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        aria-label={open ? "Close contact options" : "Open contact options"}
        aria-expanded={open}
        aria-controls="floating-support-options"
        onClick={() => setOpen((value) => !value)}
        className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full border border-[#d9f3e3] bg-white text-[#168a4a] shadow-[0_4px_16px_rgba(0,0,0,0.18)] transition-transform hover:scale-105 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#25d366] focus-visible:ring-offset-2"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#25d366]/55 motion-reduce:animate-none motion-reduce:opacity-0 animate-support-ripple"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#25d366]/55 motion-reduce:animate-none motion-reduce:opacity-0 animate-support-ripple"
          style={{ animationDelay: "1.3s" }}
        />
        {open ? (
          <X className="relative h-6 w-6" />
        ) : (
          <Image
            src="/support-agent-avatar.svg"
            alt=""
            width={52}
            height={52}
            className="relative h-full w-full rounded-full object-cover"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-white bg-[#25d366]"
        />
      </button>
    </div>
  );
}
