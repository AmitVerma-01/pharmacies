import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://upfsda.kodeeslabs.com";
  const routes = [
    "",
    "/drug-license",
    "/pharmacists",
    "/medicine-stock",
    "/price-list",
    "/mandatory-disclosures",
    "/contact",
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "/medicine-stock" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
