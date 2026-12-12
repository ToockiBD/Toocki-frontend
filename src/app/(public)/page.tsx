import type { Metadata } from "next";
import { HeroSection } from "@/components/common/hero-section";
import { BlogRow } from "@/components/home/blog-row";
import { BrandStory } from "@/components/home/brand-story";
import { CategoryTiles } from "@/components/home/category-tiles";
import { CollectionTabs } from "@/components/home/collection-tabs";
import { FlashSale } from "@/components/home/flash-sale";
import { FeatureBanners } from "@/components/home/feature-banners";
import { PlatformStrip } from "@/components/home/platform-strip";
import { ProductRow } from "@/components/home/product-row";
import { TopPicks } from "@/components/home/top-picks";
import { TrustStrip } from "@/components/home/trust-strip";
import { JsonLd } from "@/components/seo/json-ld";
import { generateOrganizationJsonLd, generateWebSiteJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Toocki Bangladesh — Mobile Accessories",
  description:
    "Toocki chargers, cables, power banks and mobile accessories in Bangladesh.",
  path: "/",
  // The title already carries the brand; the root template would repeat it.
  absoluteTitle: true,
});

/** Section order follows the reference homepage layout. */
export default function HomePage() {
  return (
    <div className="bg-[#f8f8f8]">
      {/* Site-wide identity: the Organization node is the anchor (via @id) that
          every page's structured data can reference, and the WebSite node
          carries the sitelinks search box. */}
      <JsonLd data={generateOrganizationJsonLd()} />
      <JsonLd data={generateWebSiteJsonLd()} />
      <HeroSection />
      <PlatformStrip />
      <CategoryTiles />
      <TopPicks />
      <FlashSale />
      <ProductRow title="Shop New Arrivals" filters={{ tab: "new", limit: "10" }} href="/shop?tab=new" />
      <ProductRow title="Best Selling Power Banks" filters={{ category: "power-banks", limit: "10" }} href="/shop?category=power-banks" />
      <TrustStrip />
      <CollectionTabs />
      <FeatureBanners />
      <BrandStory />
      <BlogRow />
    </div>
  );
}
