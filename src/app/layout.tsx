import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import localFont from "next/font/local";
import { QueryProvider } from "@/providers/query-provider";
import { GoogleAuthProvider } from "@/providers/google-auth-provider";
import { StoreHydration } from "@/components/providers/store-hydration";
import { BotProtection } from "@/components/providers/bot-protection";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MobileBottomBar } from "@/components/layout/mobile-bottom-bar";
import { CartDrawer } from "@/components/cart/cart-summary";
import { Toaster } from "@/components/ui/toaster";
import { ScrollProgress } from "@/components/common/scroll-progress";
import { PromotionCampaign } from "@/components/common/promotion-campaign";
import { BackToTop } from "@/components/layout/back-to-top";
import { ChatButtons } from "@/components/layout/chat-buttons";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { SITE_NAME, SITE_DESCRIPTION, SITE_URL } from "@/constants/site";
import { getAnnouncement } from "@/lib/announcement";
import { DEFAULT_OG_IMAGE } from "@/lib/seo/metadata";
import "./globals.css";

/**
 * Typography: one English face, **Inter**, for everything (headings, body, buttons,
 * prices). Self-hosted from `src/app/fonts` (no Google Fonts request). **Hind Siliguri** is only the Bangla face, applied
 * through `--font-bangla` and the `:lang(bn)` rule in `globals.css`.
 */
const inter = localFont({
  src: "./fonts/Inter-Variable.ttf",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-hind-siliguri",
  display: "swap",
  // The storefront shell is English; Bangla arrives only in long-form CMS copy.
  // Preloading would make every page fetch the Bengali subsets for glyphs that are
  // usually never rendered, so the face is fetched on first Bangla glyph instead.
  preload: false,
});

export const metadata: Metadata = {
  // `metadataBase` makes every relative canonical/Open Graph/Twitter URL
  // absolute. Without it Next warns and emits relative URLs, which crawlers and
  // social scrapers silently ignore.
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Mobile Accessories in Bangladesh`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: ["toocki", "charger", "cable", "power bank", "mobile accessories", "bangladesh"],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  applicationName: SITE_NAME,
  alternates: {
    types: {
      "application/xml": [
        { url: "/sitemap.xml", title: "Sitemap" },
      ],
    },
  },
  // Site-wide default. Transactional routes opt out with
  // `buildPageMetadata({ noIndex: true })`; there is deliberately NO root-level
  // `alternates.canonical`, because metadata is inherited — a canonical of "/"
  // here would point every page that forgets its own at the homepage.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: `${SITE_NAME} — Mobile Accessories in Bangladesh`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Mobile Accessories in Bangladesh`,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
  icons: {
    icon: [{ url: "/logo/logo_icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/logo/logo_icon.svg" }],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Read here rather than inside the bar: see `lib/announcement.ts`. The value is
  // handed to the client component as its initial one, so the first paint shows the
  // campaign that is actually published instead of a stand-in that then changes.
  const announcement = await getAnnouncement();

  const fontVariables = `${inter.variable} ${hindSiliguri.variable}`;

  return (
    <html lang="en" className={fontVariables}>
      <body className="flex min-h-screen flex-col bg-surface-warm text-ink font-sans antialiased" suppressHydrationWarning>
        <BotProtection />
        <GoogleAuthProvider>
          <QueryProvider>
            <StoreHydration />
            <GoogleAnalytics />
            <ScrollProgress />
            <AnnouncementBar initial={announcement} />
            <Navbar />
            <CartDrawer />
            <Toaster />
            <PromotionCampaign />
            <BackToTop />
            <ChatButtons />
            <main className="flex-1">{children}</main>
            <Footer />
            <MobileBottomBar />
          </QueryProvider>
        </GoogleAuthProvider>
      </body>
    </html>
  );
}
