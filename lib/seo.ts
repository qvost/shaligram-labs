import type { Metadata } from "next";

export const siteUrl = "https://shaligramlabs.vercel.app";
export const siteTitle = "Shaligram Labs | Independent AI research";
export const siteDescription =
  "Shaligram Labs is an independent AI research lab in Kathmandu, Nepal. Read our papers, reproduce the experiments and try our open source tools, Reify and Uncede.";

const shareArtwork: Record<string, string> = {
  "/manifesto": "manifesto",
  "/research": "archive",
  "/research/mc-ucb": "mc-ucb",
  "/research/random-width": "random-width",
  "/research/pass-at-16": "pass-at-16",
  "/research/pass-at-16/article": "perfect",
  "/research/reify": "reify-paper",
  "/research/reify/benchmarks": "benchmarks",
  "/research/reify/performance": "performance",
  "/systems/reify": "reify",
};

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const socialTitle = path === "/" ? title : `${title} | Shaligram Labs`;
  const images = [
    {
      url: `/share/${shareArtwork[path] ?? "home"}.jpg`,
      width: 1200,
      height: 630,
      alt: socialTitle,
    },
  ];

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "Shaligram Labs",
      title: socialTitle,
      description,
      url: path,
      images,
    },
    twitter: {
      card: "summary_large_image",
      images,
      creator: "@qvostlost",
      title: socialTitle,
      description,
    },
  };
}

export function labMetadata({
  title,
  description,
  path,
}: Parameters<typeof pageMetadata>[0]): Metadata {
  const lab = "Shaligram Labs";
  const base = pageMetadata({ title, description, path });
  return {
    ...base,
    authors: [{ name: lab }],
    creator: lab,
    publisher: lab,
    openGraph: {
      ...base.openGraph,
      ...(path === "/research"
        ? { type: "website" as const }
        : { type: "article" as const, authors: [lab] }),
    },
    twitter: { ...base.twitter, creator: undefined },
  };
}

export const labStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Shaligram Labs",
      url: siteUrl,
      description: siteDescription,
      logo: `${siteUrl}/icon-512.png`,
      email: "qvostwon@gmail.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kathmandu",
        addressCountry: "NP",
      },
      member: { "@id": `${siteUrl}/#siddid-pandey` },
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#siddid-pandey`,
      name: "Siddid Pandey",
      alternateName: "qvost",
      url: "https://github.com/qvost",
      sameAs: [
        "https://github.com/qvost",
        "https://linkedin.com/in/qvost",
        "https://x.com/qvostlost",
      ],
      affiliation: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Shaligram Labs",
      url: siteUrl,
      inLanguage: "en",
      publisher: { "@id": `${siteUrl}/#organization` },
      creator: { "@id": `${siteUrl}/#siddid-pandey` },
    },
  ],
};
