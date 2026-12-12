import type { Metadata } from "next";
import { PolicyLayout, PolicySection } from "@/components/common/policy-layout";
import { WARRANTY_MONTHS } from "@/constants/site";

export const metadata: Metadata = {
  title: "Cancellation & Replacement Policy",
  description: "Toocki Bangladesh cancellation, replacement and refund policy for online orders.",
};

// DRAFT wording. Confirm every period and condition with the business before launch.
export default function ReturnsPage() {
  return (
    <PolicyLayout title="Cancellation & Replacement Policy" intro="How to cancel an order, replace a product or get a refund.">
      <PolicySection title="Before shipment">
        <p>You can cancel an order at any time before it is shipped. Contact customer support with your order number.</p>
      </PolicySection>

      <PolicySection title="After shipment">
        <p>Once an order has been shipped, contact customer support as soon as possible. Delivery charges may not be refunded.</p>
      </PolicySection>

      <PolicySection title="Replacements">
        <p>Report a damaged, defective or wrong item within 48 hours of delivery. We check the product before approving a replacement.</p>
        <p>Keep the box, accessories and invoice. A video of you opening the parcel helps us settle a claim.</p>
      </PolicySection>

      <PolicySection title="Refunds">
        <p>Orders are paid by Cash on Delivery, so a cancellation before shipment costs you nothing. If you have paid and we cannot supply a replacement, contact customer support to arrange a refund.</p>
      </PolicySection>

      <PolicySection title="Warranty">
        <p>Products carry a {WARRANTY_MONTHS} month warranty against manufacturing defects. It does not cover physical, water or electrical damage from misuse.</p>
      </PolicySection>
    </PolicyLayout>
  );
}
