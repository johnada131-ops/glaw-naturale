import type { Metadata, Viewport } from "next";
import Script from "next/script";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import ChristmasSnowfall from "@/components/site/ChristmasSnowfall";
import ScrollReveal from "@/components/site/ScrollReveal";
import "./globals.css";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.glawnaturale.com"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  // Individual pages provide their own titles. This avoids applying the
  // brand suffix twice to pages that already include "GLAW Naturale".
  title: "GLAW Naturale | Natural Drinks for Healthier Living",

  description:
    "Discover GLAW Naturale, a Nigerian natural drinks brand offering fruit juices, vegetable juices and tigernut milk for healthier everyday living.",

  applicationName: "GLAW Naturale",

  keywords: [
    "GLAW Naturale",
    "natural drinks Nigeria",
    "natural fruit juice Nigeria",
    "fresh fruit juice Port Harcourt",
    "tigernut milk Nigeria",
    "healthy drinks Port Harcourt",
    "vegetable juice Nigeria",
    "healthy living Nigeria",
  ],

  authors: [
    {
      name: "GLAW Naturale",
      url: siteUrl,
    },
  ],

  creator: "GLAW Naturale",
  publisher: "GLAW Naturale",

  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: "GLAW Naturale",
    title: "GLAW Naturale | Natural Drinks for Healthier Living",
    description:
      "Natural fruit juices, vegetable juices and tigernut milk made for healthier everyday choices.",
  },

  twitter: {
    card: "summary_large_image",
    title: "GLAW Naturale | Natural Drinks for Healthier Living",
    description:
      "Discover natural drinks made for healthier everyday living.",
  },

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
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#061B3A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-NG">
      <head>
        <Script
          id="google-analytics-loader"
          src="https://www.googletagmanager.com/gtag/js?id=G-XPQHSRZV3Y"
          strategy="afterInteractive"
        />
        <Script id="google-analytics-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-XPQHSRZV3Y');`}
        </Script>
      </head>
      <body>
        <ChristmasSnowfall />
        <ScrollReveal />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
