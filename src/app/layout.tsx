import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MarketplaceTicker from "@/components/MarketplaceTicker";
import GlobalShortcuts from "@/components/GlobalShortcuts";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/constants";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const jbMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#07080B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100"),
  title: {
    default: `${SITE_NAME} — La marketplace IA qui livre votre projet digital en jours`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "BYU", url: "https://byu.dev" }],
  generator: "Next.js",
  keywords: [
    "BYU",
    "BY YOU",
    "marketplace IA",
    "développeur freelance France",
    "site internet",
    "application mobile",
    "landing page",
    "devis IA",
    "escrow Stripe",
    "orchestration projet digital",
  ],
  referrer: "origin-when-cross-origin",
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
      { url: "/icon.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icon.png",
  },
  openGraph: {
    title: `${SITE_NAME} — BY YOU`,
    description: SITE_DESCRIPTION,
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — BY YOU`,
    description: SITE_DESCRIPTION,
    creator: "@byu_dev",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
    languages: { "fr-FR": "/" },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`dark ${inter.variable} ${jbMono.variable}`}>
      <body className="font-sans">
        <a href="#main-content" className="skip-link">
          Aller au contenu principal
        </a>
        <GlobalShortcuts />
        <MarketplaceTicker />
        <Header />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
