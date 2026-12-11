import type { MetadataRoute } from "next";
import { PATHS, allLessons } from "@/lib/curriculum";

const SITE_URL = "https://mycodequest.vercel.app";

/** Sitemap: the static pages plus every path page and every lesson page,
 *  derived from the curriculum so new paths/lessons are included
 *  automatically. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/basics`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/lab`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/practice`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/resources`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/careers`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/login`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/signup`, changeFrequency: "yearly", priority: 0.3 },
  ];
  for (const path of PATHS) {
    entries.push({ url: `${SITE_URL}/paths/${path.id}`, changeFrequency: "monthly", priority: 0.8 });
    for (const lesson of allLessons(path)) {
      entries.push({
        url: `${SITE_URL}/paths/${path.id}/lessons/${lesson.id}`,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }
  return entries;
}
