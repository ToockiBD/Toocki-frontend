import { MessageCircle, Send } from "lucide-react";
import { SITE_FACEBOOK_PAGE, SITE_WHATSAPP } from "@/constants/site";

const base =
  "flex h-12 w-12 items-center justify-center rounded-full text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-transform hover:scale-105";

/**
 * Floating WhatsApp and Messenger buttons, bottom-left so they never sit under the
 * back-to-top button. A button is left out until its contact detail is filled in.
 * Lifts while a product page's buy bar is showing, like the back-to-top button.
 */
export function ChatButtons() {
  if (!SITE_WHATSAPP && !SITE_FACEBOOK_PAGE) return null;

  return (
    <div className="fixed bottom-[120px] left-[15px] z-40 flex flex-col gap-3 max-md:[body[data-footer]_&]:invisible md:bottom-[55px] lg:left-10 [body[data-buy-bar]_&]:bottom-[184px] md:[body[data-buy-bar]_&]:bottom-[76px]">
      {SITE_FACEBOOK_PAGE ? (
        <a
          href={`https://m.me/${SITE_FACEBOOK_PAGE}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on Messenger"
          className={`${base} bg-[#0084ff]`}
        >
          <Send className="h-5 w-5" aria-hidden="true" />
        </a>
      ) : null}
      {SITE_WHATSAPP ? (
        <a
          href={`https://wa.me/${SITE_WHATSAPP}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          className={`${base} bg-[#25d366]`}
        >
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
