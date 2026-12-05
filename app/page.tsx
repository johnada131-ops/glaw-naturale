import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import ProductsSection from "@/components/home/ProductsSection";
import About from "@/components/home/About";
import Blog from "@/components/home/Blog";
import Testimonials from "@/components/home/testimonials";
import Trusted from "@/components/home/trusted";

export const metadata: Metadata = {
  title: "GLAW Naturale | Natural Drinks for Healthier Living",
  description:
    "Discover GLAW Naturale, a Nigerian natural drinks brand offering fruit juices, vegetable juices and tigernut milk for healthier everyday living.",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "GLAW Naturale | Natural Drinks for Healthier Living",
    description:
      "Natural fruit juices, vegetable juices and tigernut milk made for healthier everyday choices.",
    url: "/",
    siteName: "GLAW Naturale",
    type: "website",
    locale: "en_NG",
  },

  twitter: {
    card: "summary_large_image",
    title: "GLAW Naturale | Natural Drinks for Healthier Living",
    description:
      "Discover natural drinks made for healthier everyday living.",
  },
};

export default function Home() {
  return (
    <main>
      <Hero />
      <ProductsSection />
      <About />
      <Blog />
      <Testimonials />
      <Trusted />
    </main>
  );
}
