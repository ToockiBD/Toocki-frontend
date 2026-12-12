/**
 * The FAQ content, in one place.
 *
 * The rendered accordion and `generateFaqJsonLd` share this list, so they can
 * never disagree — Google requires the marked-up questions to be visible on the
 * page. No imports, so `scripts/verify-seo.ts` can load it under Node.
 *
 * DRAFT wording. Keep it in step with the shipping, replacement and warranty
 * policies, and confirm every period before launch.
 */
export interface FaqEntry {
  question: string;
  answer: string;
}

export const FAQS: FaqEntry[] = [
  {
    question: "How long does delivery take?",
    answer:
      "Inside Dhaka: 1–2 business days. Outside Dhaka: 2–4 business days. Remote areas: up to 5 business days. Public holidays and weather can add time.",
  },
  {
    question: "How much is delivery?",
    answer: "The charge depends on your delivery area and is shown at checkout before you confirm the order.",
  },
  {
    question: "Do you offer Cash on Delivery?",
    answer: "Yes. You pay in cash when the parcel arrives.",
  },
  {
    question: "What is the warranty on Toocki products?",
    answer:
      "Products carry a 6 month warranty against manufacturing defects. It does not cover physical, water or electrical damage from misuse. Register your product on the Warranty Registration page.",
  },
  {
    question: "What if my product arrives damaged or wrong?",
    answer:
      "Report it within 48 hours of delivery. Keep the box, accessories and invoice. A video of you opening the parcel helps us settle the claim.",
  },
  {
    question: "Can I cancel my order?",
    answer: "Yes, at any time before it is shipped. Contact customer support with your order number.",
  },
  {
    question: "Which charger or cable fits my phone?",
    answer:
      "Check the charging port on your phone, such as USB-C or Lightning, and the charging wattage it supports. The product page lists the details, or ask customer support.",
  },
];
