
import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://www.glawnaturale.com"
).replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();

  const [productsResult, postsResult] = await Promise.all([
    supabase
      .from("products")
      .select("slug, updated_at, created_at")
      .eq("is_available", true),

    supabase
      .from("blog_posts")
      .select("slug, updated_at, published_at, created_at")
      .eq("is_published", true),
  ]);

  // Keep the static sitemap entries available if Supabase is temporarily
  // unavailable, but make dynamic sitemap omissions visible in server logs.
  if (productsResult.error) {
    console.error(
      "Unable to load products for sitemap:",
      productsResult.error.message
    );
  }

  if (postsResult.error) {
    console.error(
      "Unable to load blog posts for sitemap:",
      postsResult.error.message
    );
  }

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/products`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/testimonies`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const productPages: MetadataRoute.Sitemap =
    (productsResult.data ?? []).map((product) => ({
      url: `${siteUrl}/products/${product.slug}`,
      lastModified: product.updated_at
        ? new Date(product.updated_at)
        : new Date(product.created_at),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const blogPages: MetadataRoute.Sitemap =
    (postsResult.data ?? []).map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: post.updated_at
        ? new Date(post.updated_at)
        : post.published_at
          ? new Date(post.published_at)
          : new Date(post.created_at),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [...staticPages, ...productPages, ...blogPages];
}
