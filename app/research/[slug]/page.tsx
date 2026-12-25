import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  publicationPath,
  publications,
  type ResearchSection,
} from "@/lib/research";
import { labMetadata, pageMetadata, siteUrl } from "@/lib/seo";
import { Benchmarks } from "@/components/benchmarks";
import { Copy } from "@/components/copy";
import { PaperCover } from "@/components/paper-cover";
import { PaperNavigation } from "@/components/paper-navigation";
import { BookingTrace, TradeoffCurve } from "@/components/research-figures";
import { LatencyBench } from "@/components/latency-bench";

export function generateStaticParams() {
  return publications.map((paper) => ({ slug: paper.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const paper = publications.find((item) => item.slug === slug);
  if (!paper) return {};
  const title = paper.preprintDate
    ? paper.title
    : `${paper.name}: ${paper.title}`;
  const describe = paper.preprintDate ? labMetadata : pageMetadata;
  const metadata = describe({
    title,
    description: paper.summary,
    path: publicationPath(paper),
  });
  return {
    ...metadata,
    ...(!paper.author && {
      authors: null,
      creator: null,
      openGraph: {
        ...metadata.openGraph,
        type: "article" as const,
        authors: [],
      },
    }),
    other: {
      citation_title: title,
      ...(paper.author && { citation_author: paper.author }),
      citation_publication_date: paper.preprintDate
        ? paper.updated.replaceAll("-", "/")
        : String(paper.year),
      citation_pdf_url: new URL(paper.pdf, siteUrl).href,
    },
  };
}

function SectionContent({ section }: { section: ResearchSection }) {
  switch (section.kind) {
    case "tradeoff":
      return <TradeoffCurve />;
    case "trace":
      return <BookingTrace />;
    case "latency":
      return <LatencyBench />;
    case "text":
      return section.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ));
    case "benchmarks":
      return (
        <>
          <p>{section.description}</p>
          <Benchmarks rows={section.rows} />
        </>
      );
    case "table":
      return (
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label={section.title}
        >
          <table>
            <thead>
              <tr>
                {section.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((value, i) =>
                    i === 0 ? (
                      <th key={i} scope="row">
                        {value}
                      </th>
                    ) : (
                      <td key={i}>{value}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default: {
      const exhaustive: never = section;
      return exhaustive;
    }
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const paper = publications.find((item) => item.slug === slug);
  if (!paper) notFound();
  const article = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: paper.preprintDate
      ? paper.title
      : `${paper.name}: ${paper.title}`,
    description: paper.summary,
    url: new URL(publicationPath(paper), siteUrl).href,
    dateModified: paper.updated,
    author:
      paper.author === null
        ? undefined
        : paper.author === "Shaligram Labs"
          ? { "@type": "Organization", name: paper.author, url: siteUrl }
          : {
              "@type": "Person",
              name: paper.author,
              url: "https://github.com/qvost",
            },
    publisher: {
      "@type": "Organization",
      name: "Shaligram Labs",
      url: siteUrl,
    },
    encoding: {
      "@type": "MediaObject",
      encodingFormat: "application/pdf",
      contentUrl: new URL(paper.pdf, siteUrl).href,
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(article).replace(/</g, "\\u003c"),
        }}
      />
      <section className="publication-hero page-width">
        <Link className="back-link" href="/research">
          All research
        </Link>
        <h1>
          {!paper.preprintDate && <em>{paper.name}: </em>}
          {paper.title}
        </h1>
        <Link
          className="publication-cover"
          href={paper.article ?? paper.system ?? paper.pdf}
          prefetch={false}
          tabIndex={-1}
          aria-hidden="true"
        >
          <PaperCover
            name={paper.name}
            slug={paper.slug}
            artwork={
              paper.article ? publicationPath(paper) + "/cover.webp" : undefined
            }
          />
        </Link>
        <div className="paper-meta">
          <strong>{paper.byline ?? paper.author}</strong>
          <span>
            {paper.preprintDate
              ? "Unreviewed preprint"
              : "Shaligram Labs, Kathmandu"}
          </span>
          <time dateTime={paper.updated}>
            {paper.preprintDate ??
              `Updated ${new Date(paper.updated).toLocaleDateString("en-US", {
                dateStyle: "long",
                timeZone: "UTC",
              })}`}
          </time>
          {paper.resources
            .filter(
              ({ previousEdition, href }) =>
                previousEdition && href.endsWith(".pdf"),
            )
            .map(({ href, label }) => (
              <a key={href} href={href} className="text-link">
                {label}
              </a>
            ))}
        </div>
        <div className="paper-resources">
          {paper.article && (
            <Link className="button" href={paper.article}>
              Interactive article
            </Link>
          )}
          <a
            className={paper.article ? "text-link" : "button"}
            href={paper.pdf}
            download={paper.slug + ".pdf"}
          >
            Download PDF
          </a>
          {paper.resources
            .filter(
              ({ href, previousEdition }) =>
                !previousEdition && /\.(tex|zip|csv)$/.test(href),
            )
            .map((resource) => (
              <a
                className="text-link"
                href={resource.href}
                key={resource.href}
                download
              >
                {resource.label}
              </a>
            ))}
          {paper.source && (
            <a className="text-link" href={paper.source}>
              Source code
            </a>
          )}
          {paper.system && (
            <Link className="text-link" href={paper.system}>
              Use {paper.name}
            </Link>
          )}
          <a className="text-link" href="#citation">
            Cite this paper
          </a>
        </div>
        {paper.metrics.length > 0 && (
          <div className="paper-metrics">
            {paper.metrics.map((metric) => (
              <div key={metric.label}>
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </div>
            ))}
            <div className="link-pair">
              <a href="#evaluation">Original evaluation</a>
              <Link href="/research/reify/benchmarks#cached-title">
                December 11 test
              </Link>
              <Link href="/research/reify/benchmarks">
                December 13 benchmarks
              </Link>
            </div>
          </div>
        )}
      </section>
      <div className="paper-layout page-width">
        <PaperNavigation
          items={[
            { id: "abstract", title: "Abstract" },
            ...paper.sections.map(({ id, title }) => ({ id, title })),
            { id: "citation", title: "Citation and resources" },
          ]}
        />
        <article className="paper-body">
          <section id="abstract">
            <h2>{paper.abstractTitle}</h2>
            {paper.abstract.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
          {paper.sections.map((section) => (
            <section id={section.id} key={section.id}>
              <h2>{section.title}</h2>
              <SectionContent section={section} />
            </section>
          ))}
          <section id="citation">
            <h2>Citation and resources</h2>
            <div className="code-block">
              <Copy value={paper.citation} />
              <pre>{paper.citation}</pre>
            </div>
            <div className="resource-links">
              <a href={paper.pdf} download>
                Download the paper (PDF)
              </a>
              {paper.source && (
                <a href={paper.source}>Browse the implementation</a>
              )}
              {paper.resources.map((resource) => (
                <a key={resource.href} href={resource.href}>
                  {resource.label}
                </a>
              ))}
            </div>
          </section>
        </article>
      </div>
    </>
  );
}
