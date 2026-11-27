import type { MetadataRoute } from "next";
import { getPublicCars } from "@/lib/cars";
import { siteUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cars = await getPublicCars();
  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: siteUrl("/cars"), changeFrequency: "weekly", priority: 0.9 },
    { url: siteUrl("/book"), changeFrequency: "monthly", priority: 0.7 },
    { url: siteUrl("/contact"), changeFrequency: "monthly", priority: 0.6 },
  ];
  return [...pages, ...cars.map((car) => ({ url: siteUrl(`/cars/${car.slug}`), changeFrequency: "weekly" as const, priority: 0.8 }))];
}
