import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { navigation } from "@/lib/content";
import { listCaseStudies, listPublications } from "@/server/publishing";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const site = process.env.SITE_URL || "http://localhost:3000";
  const [pubs, cases] = await Promise.all([listPublications({}, 5000), listCaseStudies()]);
  return [
    ...[...navigation.map((n) => n.href).filter((h) => h !== "/login"), "/privacy"].map((href) => ({ url: `${site}${href}` })),
    ...(pubs.ok ? pubs.items.map((p) => ({ url: `${site}/insights/${p.slug}`, lastModified: p.published_at })) : []),
    ...(cases.ok ? cases.items.map((c) => ({ url: `${site}/work/${c.slug}` })) : []),
  ];
}
