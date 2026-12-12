import { ProductCarousel } from "@/components/home/product-carousel";
import { Section } from "@/components/home/section";

export function ProductRow({ title, filters, href }: { title: string; filters: Record<string, string>; href: string }) {
  return (
    <Section title={title}>
      <ProductCarousel filters={filters} href={href} />
    </Section>
  );
}
