import type { Metadata } from "next";

export const siteUrl = "https://shaligramlabs.vercel.app";
export const siteTitle = "Shaligram Labs | Web agent research by qvost";
export const siteDescription =
  "Shaligram Labs is an independent research lab in Kathmandu, Nepal. Siddid Pandey, known online as qvost, develops open tools for web agents, including Reify.";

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
    },
    twitter: {
      card: "summary",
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
  const socialTitle = title + " | " + lab;
  return {
    ...pageMetadata({ title, description, path }),
    authors: [{ name: lab }],
    creator: lab,
    publisher: lab,
    openGraph: {
      ...(path === "/research"
        ? { type: "website" as const }
        : { type: "article" as const, authors: [lab] }),
      title: socialTitle,
      description,
      url: path,
      siteName: lab,
      locale: "en_US",
    },
    twitter: { card: "summary", title: socialTitle, description },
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
