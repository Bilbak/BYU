import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100";
  const now = new Date();
  const paths = [
    ["", 1.0],
    ["/services", 0.9],
    ["/tarifs", 0.9],
    ["/comment-ca-marche", 0.8],
    ["/developpeurs", 0.8],
    ["/faq", 0.6],
    ["/contact", 0.6],
    ["/about", 0.6],
    ["/status", 0.4],
    ["/legal", 0.3],
    ["/connexion", 0.3],
    ["/inscription", 0.5],
  ] as const;
  return paths.map(([path, priority]) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority,
  }));
}
