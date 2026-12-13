import type { MetadataRoute } from "next";
import { listArticles } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://binhbe.tech").replace(/\/+$/, "");

  const staticRoutes = [
    "",
    "/tools",
    "/tools/gamepad-tester",
    "/tools/stream-calc",
    "/tools/pc-builder",
    "/tools/creator-kit",
    "/lab",
    "/ai",
    "/wiki",
    "/setup",
    "/partner",
    "/viet-bai",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const articles = listArticles({ status: "published" }).map((art) => ({
    url: `${baseUrl}/${art.section}/${art.slug}`,
    lastModified: new Date(art.updated_at || art.created_at),
  }));

  return [...staticRoutes, ...articles];
}
