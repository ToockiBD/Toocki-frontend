import Link from "next/link";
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

const headingClass = "text-lg font-bold uppercase text-accent";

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

      <div className="mt-px bg-[#282c30] text-white">
        <FooterWatcher />
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-6 gap-y-10 px-4 py-10 md:grid-cols-4 lg:px-12">
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className={headingClass}>{column.title}</p>
              <ul className="mt-3 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-[15px] text-white no-underline hover:text-accent">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Sits beside Help on phones, so the second row has no empty half. */}
          <div className="min-w-0">
            <p className={headingClass}>Stay Connected</p>
            <p className="mt-3 text-sm font-semibold">{SITE_NAME}</p>
            <p className="mt-2 break-words text-base">{SITE_EMAIL}</p>
            <p className="mt-1 text-base">
              {SITE_PHONE ? <a href={`tel:${SITE_PHONE}`} className="text-white no-underline">{SITE_PHONE}</a> : "Phone number coming soon"}
            </p>
            {SITE_WHATSAPP ? (
              <p className="mt-1 text-base">
                <a href={`https://wa.me/${SITE_WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="text-white no-underline">Say Hi! on WhatsApp</a>
              </p>
            ) : null}
            <Link href="/where-to-buy" className="mt-5 inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-accent px-3 py-2.5 text-sm font-medium sm:px-4 sm:text-basetext-white no-underline hover:bg-accent-dark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-5 w-5"><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
              Store Location
            </Link>
          </div>
        </div>
        <p className="mx-auto max-w-[1440px] border-t border-accent/40 px-4 py-4 text-xs text-white/70 lg:px-12">
          &copy; 2026 {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
