import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { FooterSocial } from "@/components/layout/footer-social";
import { FooterWatcher } from "@/components/layout/footer-watcher";
import { SITE_EMAIL, SITE_NAME, SITE_PHONE, SITE_WHATSAPP } from "@/constants/site";

const COLUMNS = [
  {
    title: "About Us",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Read Our Blogs", href: "/blog" },
      { label: "Where to Buy", href: "/where-to-buy" },
      { label: "Dealer Enquiry", href: "/dealer-enquiry" },
    ],
  },
  {
    title: "Policy",
    links: [
      { label: "Shipping Policy", href: "/delivery" },
      // Refunds are a section of the cancellation page, so both links open it.
      { label: "Refund Policy", href: "/returns" },
      { label: "Cancel. & Replacement Policy", href: "/returns" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Track Order", href: "/track-order" },
      { label: "Warranty Registration", href: "/warranty-registration" },
      { label: "FAQ", href: "/faq" },
      { label: "My Orders", href: "/orders" },
    ],
  },
];

const headingClass = "text-base font-bold text-ink";

export function Footer() {
  return (
    <footer className="max-md:pb-14">
      {/* Two cards: dealer call-to-action and social links. */}
      <div className="mx-auto grid max-w-[1440px] gap-px px-4 lg:grid-cols-2 lg:px-12">
        <div className="border border-border bg-white p-6 sm:p-8">
          <h2 className="font-sans! text-xl font-black! uppercase tracking-wide text-ink">
            Become a Toocki <span className="text-accent">dealer</span>
          </h2>
          <p className="mt-4 text-base text-ink-soft">Retailers and wholesalers across Bangladesh are welcome to get in touch.</p>
          <Link href="/dealer-enquiry" className="mt-6 inline-block rounded-md bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-white no-underline hover:bg-accent-dark">
            Dealer Enquiry
          </Link>
        </div>
        <div className="border border-border bg-white p-6 sm:p-8">
          <h2 className="font-sans! text-xl font-black! uppercase tracking-wide text-ink">
            Follow us <span className="text-accent">on social</span>
          </h2>
          <p className="mt-4 text-base text-ink-soft">Follow us on social media and stay connected with the latest updates.</p>
          <FooterSocial />
        </div>
      </div>

      <div className="mt-px bg-[#fbf7ee] text-ink">
        <FooterWatcher />
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-4 gap-y-10 px-4 py-8 md:grid-cols-4 md:gap-x-6 md:py-10 lg:px-12">
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className={headingClass}>{column.title}</p>
              <ul className="mt-3 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-base text-ink no-underline hover:text-accent">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="order-first min-w-0 rounded-xl bg-[#f7e6b8] p-3 sm:p-4 md:order-none md:rounded-none md:bg-transparent md:p-0">
            <p className="text-[15px] font-bold text-accent sm:text-base">Customer Support</p>
            <ul className="mt-3 space-y-3 text-[15px] leading-5">
              <li className="flex min-w-0 items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {SITE_PHONE ? (
                  <a href={`tel:${SITE_PHONE}`} className="break-words text-ink no-underline">{SITE_PHONE}</a>
                ) : (
                  <span>Phone number coming soon</span>
                )}
              </li>
              {SITE_WHATSAPP ? (
                <li className="flex min-w-0 items-start gap-2">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <a href={`https://wa.me/${SITE_WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="text-ink no-underline">Say Hi! on WhatsApp</a>
                </li>
              ) : null}
              <li className="flex min-w-0 items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <a href={`mailto:${SITE_EMAIL}`} className="break-words text-ink no-underline">{SITE_EMAIL}</a>
              </li>
              <li className="flex min-w-0 items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <Link href="/where-to-buy" className="text-ink no-underline">Store Location</Link>
              </li>
            </ul>
          </div>
        </div>
        <p className="mx-auto max-w-[1440px] border-t border-ink/10 px-4 py-4 text-xs text-ink/70 lg:px-12">
          &copy; 2026 {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
