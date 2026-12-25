import { Research, type ResearchEntry } from "@/components/research";
import { articleTitle as scoreQuestion, study as scores } from "@/lib/pass-at-16";
import { publications, publicationPath } from "@/lib/research";
import { labMetadata } from "@/lib/seo";
import { uncede } from "@/lib/uncede";

export const metadata = labMetadata({
  title: "Research",
  description:
    "Explore papers, interactive experiments and data on reinforcement learning, speculative decoding, model evaluation, web agents and database migration.",
  path: "/research",
});

// Keep full manuscripts and experiment data out of the archive's search index.
const entries: ResearchEntry[] = [
  ...publications.map((paper) => ({
    name: paper.name,
    slug: paper.slug,
    title: paper.title,
    archiveTitle: paper.slug === scores.slug ? scoreQuestion : paper.archiveTitle,
    category: paper.category,
    author: paper.byline ?? paper.author,
    summary: paper.summary,
    tags: paper.tags,
    updated: paper.updated,
    href: publicationPath(paper),
    article: paper.article,
    pdf: paper.pdf,
    source: paper.source,
    citation: paper.citation,
    preprintDate: paper.preprintDate,
    related: paper.system
      ? { href: publicationPath(paper) + "/benchmarks", name: "Benchmarks" }
      : undefined,
  })),
  {
    ...uncede,
    slug: "uncede",
    href: uncede.paper,
    pdf: uncede.site + "uncede_paper.pdf",
    related: { href: uncede.demo, name: "Try the demo" },
    citation: `@misc{pandey2026uncede,
  title={${uncede.title}},
  author={Pandey, Siddid},
  year={2026},
  url={${uncede.site}uncede_paper.pdf}
}`,
  },
];

export default function Page() {
  return <Research papers={entries} />;
}
