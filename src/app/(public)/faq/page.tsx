import type { Metadata } from "next";
import Link from "next/link";
import { FaqAccordion } from "@/components/common/faq-accordion";
import { SupportBand } from "@/components/support/support-band";
import { FAQS } from "@/constants/faq";
import { SITE_NAME } from "@/constants/site";
import { JsonLd } from "@/components/seo/json-ld";
import { generateFaqJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQ",
  description: `Questions about ordering from ${SITE_NAME}: delivery, Cash on Delivery, warranty, replacement and cancellation.`,
  path: "/faq",
});

export default function FaqPage() {
  return (
    <div className="pb-12">
      {/* One list, two consumers: the accordion below and the FAQPage graph. */}
      <JsonLd data={generateFaqJsonLd(FAQS)} />
      <h1 className="px-4 py-5 text-center font-sans! text-[28px] font-semibold! text-ink md:text-[32px]">
        Frequently Asked Questions
      </h1>
      <SupportBand />

      <div className="mx-auto mt-10 max-w-[960px] px-4">
        <FaqAccordion items={FAQS} />
        <p className="mt-8 text-center text-sm text-ink-soft">
          Still have questions?{" "}
          <Link href="/contact" className="text-accent underline">
            Contact Customer Support
          </Link>
        </p>
      </div>
    </div>
  );
}
