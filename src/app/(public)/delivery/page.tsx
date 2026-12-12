import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout, PolicySection } from "@/components/common/policy-layout";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Toocki Bangladesh shipping policy: delivery times, charges and Cash on Delivery.",
};

// DRAFT wording. Confirm delivery times and charges with the courier before launch.
export default function DeliveryPage() {
  return (
    <PolicyLayout title="Shipping Policy" intro="Delivery across Bangladesh, with Cash on Delivery.">
      <PolicySection title="Delivery times">
        <ul className="list-disc space-y-1 pl-5">
          <li>Inside Dhaka: 1–2 business days</li>
          <li>Outside Dhaka: 2–4 business days</li>
          <li>Remote areas: up to 5 business days</li>
        </ul>
        <p>These are estimates. Public holidays and weather can add time.</p>
      </PolicySection>

      <PolicySection title="Delivery charges">
        <p>The charge depends on your delivery area and is shown at checkout before you confirm the order.</p>
      </PolicySection>

      <PolicySection title="Cash on Delivery">
        <p>Pay in cash when the parcel arrives. Please keep the exact amount ready for the delivery person.</p>
      </PolicySection>

      <PolicySection title="Order status">
        <p>
          Signed-in customers can check an order under{" "}
          <Link href="/orders" className="text-accent underline">My Orders</Link>.
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}
