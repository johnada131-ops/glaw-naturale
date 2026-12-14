import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import TestimonialVideo from "@/components/site/TestimonialVideo";

export const metadata: Metadata = {
  title: "Customer Testimonials | GLAW Naturale",
  description:
    "Explore customer testimonials and experiences with GLAW Naturale's natural drinks. Discover feedback shared by our customers.",
  alternates: {
    canonical: "/testimonies",
  },
  openGraph: {
    title: "Customer Testimonials | GLAW Naturale",
    description:
      "Explore customer experiences and feedback about GLAW Naturale's natural drinks.",
    url: "/testimonies",
    siteName: "GLAW Naturale",
    type: "website",
    locale: "en_NG",
  },
  twitter: {
    card: "summary",
    title: "Customer Testimonials | GLAW Naturale",
    description:
      "Explore customer experiences and feedback about GLAW Naturale's natural drinks.",
  },
};

type Testimonial = {
  id: string;
  media_type: "image" | "video";
  media_url: string;
  customer_name?: string | null;
  testimonial_text?: string | null;
  created_at: string;
};

export default async function TestimoniesPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("testimonials")
    .select("id, media_type, media_url, customer_name, testimonial_text, created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  const testimonials = (data || []) as Testimonial[];

  return (
    <main className="min-h-screen bg-white">
      <section className="px-5 pb-12 pt-16 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#d62828]">
              Customer Experiences
            </p>
            <h1 className="text-3xl font-bold text-[#0d3b66] sm:text-4xl">
              Testimonials
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Real experiences shared by people who have enjoyed GLAW Naturale.
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8">
        <div className="mx-auto max-w-7xl">
          {error ? (
            <div className="rounded-2xl bg-slate-50 p-8 text-center">
              <p className="text-sm text-slate-500">
                Testimonials are temporarily unavailable.
              </p>
            </div>
          ) : testimonials.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 p-10 text-center">
              <p className="text-sm text-slate-500">
                Testimonials will appear here soon.
              </p>
            </div>
          ) : (
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
              {testimonials.map((testimonial, index) => (
                <article
                  key={testimonial.id}
                  className="mb-6 break-inside-avoid"
                >
                  {testimonial.media_type === "image" ? (
                    <div className="overflow-hidden rounded-2xl bg-slate-50">
                      <img
                        src={testimonial.media_url}
                        alt={
                          testimonial.customer_name
                            ? `Customer testimonial from ${testimonial.customer_name} for GLAW Naturale`
                            : "Customer testimonial shared with GLAW Naturale"
                        }
                        className="block h-auto w-full"
                        loading="lazy"
                      />
                      {testimonial.customer_name && (
                        <p className="px-4 py-3 text-sm font-semibold text-[#0d3b66]">
                          {testimonial.customer_name}
                        </p>
                      )}
                    </div>
                  ) : testimonial.media_type === "video" ? (
                    <TestimonialVideo
                      src={testimonial.media_url}
                      title={`Customer Testimonial ${testimonials
                        .slice(0, index + 1)
                        .filter((item) => item.media_type === "video").length}`}
                    />
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
