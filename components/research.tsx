"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import type { Publication } from "@/lib/research";
import { PaperCover } from "./paper-cover";
import { Sculpture } from "./sculpture";

export type ResearchEntry = Omit<
  Publication,
  | "system"
  | "abstractTitle"
  | "abstract"
  | "sections"
  | "resources"
  | "metrics"
  | "year"
> & {
  href: string;
  related?: { href: string; name: string };
};

const date = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});
const all = "All research";
const defaultFilters = { query: "", category: all, sort: "newest" };

type ArchiveVisit = {
  filters: typeof defaultFilters;
  href?: string;
  heading?: boolean;
};

function saveVisit(researchArchive: ArchiveVisit) {
  // Keep the router's state and avoid creating a Back step for each edit.
  history.replaceState({ ...history.state, researchArchive }, "");
}

function PaperRow({ paper }: { paper: ResearchEntry }) {
  const title = paper.archiveTitle ?? paper.title;
  return (
    <article className="publication-row">
      <Link
        href={paper.article ?? paper.href}
        prefetch={false}
        tabIndex={-1}
        aria-hidden="true"
        className="publication-cover"
      >
        <PaperCover
          slug={paper.slug}
          name={paper.name}
          artwork={paper.article ? paper.href + "/cover.webp" : undefined}
        />
      </Link>
      <div className="publication-info">
        <div className="publication-meta">
          <span>{paper.category}</span>
          <time dateTime={paper.updated}>
            {date.format(new Date(paper.updated))}
          </time>
          {paper.preprintDate && <span>Unreviewed preprint</span>}
        </div>
        <h2>
          <Link href={paper.article ?? paper.href} prefetch={false}>
            {title}
          </Link>
        </h2>
        <p>{paper.summary}</p>
        {paper.archiveTitle && (
          <p className="publication-title">{paper.title}</p>
        )}
        <p className="publication-author">{paper.author}</p>
        <div className="publication-actions link-pair">
          {paper.article && (
            <Link href={paper.article} prefetch={false}>
              Interactive article
            </Link>
          )}
          <Link href={paper.href} prefetch={false}>
            {paper.article ? "View preprint" : "Read paper"}
          </Link>
          <a href={paper.pdf}>PDF</a>
          {paper.related && (
            <Link href={paper.related.href} prefetch={false}>
              {paper.related.name}
            </Link>
          )}
          {paper.source && <a href={paper.source}>Code</a>}
        </div>
      </div>
    </article>
  );
}

export function Research({ papers }: { papers: ResearchEntry[] }) {
  const [filters, setFilters] = useState(defaultFilters);
  const { query, category, sort } = filters;
  const list = useRef<HTMLDivElement>(null);

  function updateFilters(changes: Partial<typeof defaultFilters>) {
    const next = { ...filters, ...changes };
    setFilters(next);
    saveVisit({ filters: next });
  }

  function rememberResult(event: MouseEvent<HTMLDivElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const link = event.target instanceof Element && event.target.closest("a");
    if (!link) return;
    saveVisit({
      filters,
      href: link.href,
      heading: !link.closest(".publication-actions"),
    });
  }

  useLayoutEffect(() => {
    const visit: ArchiveVisit | undefined = history.state?.researchArchive;
    if (!visit?.filters) return;
    setFilters(visit.filters);
    if (!visit.href) return;

    // Restore focus after the rows reorder. Covers share their heading's link.
    const frame = requestAnimationFrame(() => {
      const selector = visit.heading ? "h2 a" : ".publication-actions a";
      const links = list.current?.querySelectorAll<HTMLAnchorElement>(selector);
      Array.from(links ?? [])
        .find((link) => link.href === visit.href)
        ?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const categories = [all, ...new Set(papers.map((paper) => paper.category))];
  const words = query.toLowerCase().trim().split(/\s+/);
  const filtered = papers
    .filter((paper) => {
      if (category !== all && paper.category !== category) return false;
      const text = [
        paper.name,
        paper.title,
        paper.archiveTitle,
        paper.summary,
        ...paper.tags,
        paper.author,
        paper.updated,
        paper.preprintDate,
        paper.category,
        paper.article && "interactive article",
        paper.preprintDate && "preprint",
      ]
        .join(" ")
        .toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) =>
      sort === "title"
        ? (a.archiveTitle ?? a.title).localeCompare(
            b.archiveTitle ?? b.title,
            "en",
          )
        : b.updated.localeCompare(a.updated),
    );
  const citations = filtered.map((paper) => paper.citation).join("\n\n");

  return (
    <div className="research-index page-width">
      <section className="archive-hero">
        <h1>
          Research <em>archive</em>
        </h1>
        <Sculpture shape="archive" />
      </section>
      <section className="archive" aria-label="Publications">
        <div className="archive-toolbar">
          <label className="search-field">
            <span className="sr-only">Search publications</span>
            <input
              type="search"
              placeholder="Search papers and authors"
              value={query}
              onChange={(event) => updateFilters({ query: event.target.value })}
            />
          </label>
          <label className="area-field">
            <span className="sr-only">Filter by research area</span>
            <select
              value={category}
              onChange={(event) =>
                updateFilters({ category: event.target.value })
              }
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="sort-field">
            <span className="sr-only">Sort publications</span>
            <select
              value={sort}
              onChange={(event) => updateFilters({ sort: event.target.value })}
            >
              <option value="newest">Newest first</option>
              <option value="title">Title A to Z</option>
            </select>
          </label>
        </div>
        <div
          className="archive-filters"
          role="group"
          aria-label="Filter by research area"
        >
          {categories.map((item) => (
            <button
              key={item}
              aria-pressed={category === item}
              onClick={() => updateFilters({ category: item })}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="results-toolbar">
          <p className="results-count" role="status">
            {filtered.length}{" "}
            {filtered.length === 1 ? "publication" : "publications"}
            {query && ` matching "${query}"`}
          </p>
          {citations && (
            <a
              className="text-link"
              download="shaligram-labs.bib"
              href={`data:application/x-bibtex;charset=utf-8,${encodeURIComponent(citations)}`}
            >
              Export BibTeX
            </a>
          )}
        </div>
        <div
          className="publication-list"
          ref={list}
          onClickCapture={rememberResult}
        >
          {filtered.map((paper) => (
            <PaperRow paper={paper} key={paper.slug} />
          ))}
        </div>
        {!filtered.length && (
          <div className="archive-empty">
            <h2>No publications found.</h2>
            <p>Try another title, topic or author.</p>
            <button
              className="button"
              onClick={() => updateFilters({ query: "", category: all })}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
      <div className="archive-end">
        <p>Send us research questions or corrections.</p>
        <a className="text-link" href="mailto:qvostwon@gmail.com">
          Email the lab
        </a>
      </div>
    </div>
  );
}
