import type { MetadataRoute } from "next";
import { publicationPath, publications } from "@/lib/research";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/research",
    "/systems/reify",
    "/research/reify/benchmarks",
    "/research/reify/performance",
    "/manifesto",
    ...publications.flatMap((paper) =>
      paper.article
        ? [publicationPath(paper), paper.article]
        : [publicationPath(paper)],
    ),
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
