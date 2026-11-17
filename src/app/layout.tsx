import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MarketplaceTicker from "@/components/layout/MarketplaceTicker";
import CustomCursor from "@/components/layout/CustomCursor";
import SmoothScroll from "@/components/layout/SmoothScroll";
import { SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

// Syne for display headings — loaded via CSS variable fallback
// We use system font stack + Inter weight 900 for display
const fontMono = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100"),
  title: {
    default: `${SITE_NAME} — La marketplace IA qui livre votre projet digital`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: ["BYU", "BY YOU", "marketplace IA", "développeur freelance", "site internet", "application mobile"],
  openGraph: {
    title: `${SITE_NAME} — BY YOU`,
    description: SITE_DESCRIPTION,
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — BY YOU`,
    description: SITE_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`dark ${inter.variable} ${fontMono.variable}`}>
      <body className="font-sans">
        <a href="#main-content" className="skip-link">Aller au contenu</a>
        <SmoothScroll />
        <CustomCursor />
        <MarketplaceTicker />
        <Header />
        <main id="main-content" className="pb-[34px]">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
