import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/feed";

/**
 * Карта сайта для поисковиков: главная + все объявления.
 * URL строятся вручную с basePath, потому что сайт живёт
 * в подкаталоге huaggalses.github.io/VK/.
 */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const origin = `https://huaggalses.github.io${base}`;
  const now = new Date();

  return [
    {
      url: `${origin}/`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    ...getAllPosts().map((p) => ({
      url: `${origin}/post/${p.id}/`,
      lastModified: new Date(p.date),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];
}
