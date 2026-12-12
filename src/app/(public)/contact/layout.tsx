import type { Metadata } from "next";
import { SITE_NAME } from "@/constants/site";

/**
 * `/contact` is a `"use client"` page (it holds form state), and Next forbids
 * exporting metadata from a client component, so it lives here.
 */
export const metadata: Metadata = {
  title: "Customer Support",
  description: `${SITE_NAME} customer support: warranty, replacement and cancellation help, for customers across Bangladesh.`,
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
