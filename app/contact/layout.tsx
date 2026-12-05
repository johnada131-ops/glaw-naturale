import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact GLAW Naturale",
  description:
    "Contact GLAW Naturale in Port Harcourt, Nigeria for natural drink orders, product enquiries, collaborations and customer support.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact GLAW Naturale",
    description:
      "Get in touch with GLAW Naturale for natural drink orders, enquiries and collaborations in Port Harcourt, Nigeria.",
    url: "/contact",
    siteName: "GLAW Naturale",
    type: "website",
    locale: "en_NG",
  },
  twitter: {
    card: "summary",
    title: "Contact GLAW Naturale",
    description:
      "Get in touch with GLAW Naturale for orders, enquiries and collaborations.",
  },
};

export default function ContactLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
