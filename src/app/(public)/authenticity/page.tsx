import type { Metadata } from "next";
import { PolicyLayout, PolicySection } from "@/components/common/policy-layout";
import { SITE_NAME, WARRANTY_MONTHS } from "@/constants/site";

export const metadata: Metadata = {
  title: "Authenticity Policy",
  description: `How to be sure a Toocki product from ${SITE_NAME} is genuine, and what to do if you have doubts.`,
};

// DRAFT wording. State only checks the business really carries out.
export default function AuthenticityPage() {
  return (
    <PolicyLayout title="Authenticity Policy" intro="What to check when your Toocki product arrives.">
      <PolicySection title="Check the parcel">
        <p>Look at the box, seals and printing, and keep the box and invoice. A video of you opening the parcel helps us settle a claim.</p>
      </PolicySection>

      <PolicySection title="Register your warranty">
        <p>Products carry a {WARRANTY_MONTHS} month warranty against manufacturing defects. Register your product on the Warranty Registration page.</p>
      </PolicySection>

      <PolicySection title="If you have doubts">
        <p>If you think a product is not genuine, contact customer support within 48 hours of delivery with photos and your order number.</p>
      </PolicySection>
    </PolicyLayout>
  );
}
