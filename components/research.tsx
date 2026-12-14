"use client";

import Link from "next/link";
import { useState } from "react";
import { publications, publicationPath } from "@/lib/research";

export function Research() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All research");
  const [sort, setSort] = useState("newest");
  const categories = [
    "All research",
    ...new Set(publications.map((paper) => paper.category)),
  ];
  const filtered = publications
    .filter(
      (paper) =>
        (category === "All research" || paper.category === category) &&
        `${paper.name} ${paper.title} ${paper.archiveTitle ?? ""} ${paper.summary} ${paper.category} ${paper.tags.join(" ")} ${paper.byline ?? paper.author} ${paper.year}`
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    )
    .sort((a, b) =>
      sort === "title"
        ? (a.archiveTitle ?? a.title).localeCompare(b.archiveTitle ?? b.title)
        : b.year - a.year,
    );

  return (
    <div className="research-index page-width">
      <section className="archive-hero">
        <h1 data-motion-title>Research.</h1>
        <div className="archive-intro">
          <p>
            Reinforcement learning, language model evaluation, speculative decoding
            and web agents.
          </p>
        </div>
      </section>
      <section className="archive" aria-label="Publications">
        <div className="archive-toolbar">
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">Search publications</span>
            <input
              type="search"
              placeholder="Search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label className="sort-field">
            <span className="sr-only">Sort publications</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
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
              onClick={() => setCategory(item)}
            >
              {item}
              {item === "All research" && <span>{publications.length}</span>}
            </button>
          ))}
        </div>
        <p className="results-count" role="status">
          {filtered.length}{" "}
          {filtered.length === 1 ? "publication" : "publications"}
          {query && ` matching "${query}"`}
        </p>
        <div className="publication-list">
          {filtered.map((paper) => (
            <article className="publication-row" key={paper.slug}>
              <div className="publication-year">
                {paper.year}
                <span>
                  {paper.preprintDate ? "Unreviewed preprint" : "Research paper"}
                </span>
              </div>
              <div className="publication-info">
                <div className="publication-meta">
                  <span>{paper.name}</span>
                  <span>{paper.category}</span>
                </div>
                <h2>
                  <Link href={publicationPath(paper)}>
                    {paper.archiveTitle ?? paper.title}
                  </Link>
                </h2>
                <p>{paper.summary}</p>
                <div className="publication-tags">
                  {paper.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <div className="publication-author">
                  {paper.byline ?? paper.author}
                </div>
              </div>
              <div className="publication-actions">
                {paper.article && (
                  <Link className="button" href={paper.article}>
                    Read article
                  </Link>
                )}
                <Link
                  className={paper.article ? undefined : "button"}
                  href={publicationPath(paper)}
                >
                  Read paper
                </Link>
                <a href={paper.pdf} download>
                  PDF
                </a>
                {!paper.article &&
                  paper.resources
                    .filter((resource) => resource.href.endsWith(".tex"))
                    .map((resource) => (
                      <a key={resource.href} href={resource.href} download>
                        LaTeX
                      </a>
                    ))}
                {paper.source && <a href={paper.source}>Code</a>}
              </div>
            </article>
          ))}
        </div>
        {!filtered.length && (
          <div className="archive-empty">
            <h2>No publications found.</h2>
            <p>Try another title, topic, or author.</p>
            <button
              className="button"
              onClick={() => {
                setQuery("");
                setCategory("All research");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
      <div className="archive-end">
        <LabNote />
        <a className="text-link" href="mailto:qvostwon@gmail.com">
          Email the lab
        </a>
      </div>
    </div>
  );
}

function LabNote() {
  return <p>Send us research questions or implementation feedback.</p>;
}
