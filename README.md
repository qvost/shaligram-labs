# Shaligram Labs

The website for Shaligram Labs, an independent research lab in Kathmandu working on infrastructure for autonomous agents. Built with Next.js 15, React, and TypeScript; exported as a static site.

## Projects

- [Reify](https://github.com/qvost/reify) compiles websites and APIs into typed MCP tools for a task. The [system page](https://shaligramlabs.vercel.app/systems/reify) includes downloads, setup and verification limits.
- [Uncede](https://github.com/qvost/uncede) is a local Rust CLI for moving selected Notion databases into self-hosted Grist. It retains source evidence, independently checks declared behavior, and backs up and restores native Grist documents. Supported behavior and unresolved checks are documented in its repository.
- [Emend](https://github.com/qvost/emend) researches whether a frozen recurrent LLM can revise its memory after context deletions at lower total cost than replay. Its source module, replay runner and frozen assay are implemented. Model task ability, repair quality and performance remain unverified.

## Develop

```sh
npm install
npm run dev
```

Create the static export in `out/`:

```sh
npm run build
npm run lint
```

## Pages

- `/`: Shaligram Labs introduction, a concise preview of current work, and the lab's approach.
- `/research`: searchable publication library and PDF/LaTeX downloads.
- `/research/[slug]`: individual papers with schema-budget controls, SVG tradeoff plot, searchable aggregate benchmark table, illustrative booking playback, negative results, and citation copy.
- `/systems/reify`: protocol/discovery inspectors, benchmark comparison, production architecture, CLI/Rust/Python/TypeScript examples, and agent integration.
- `/manifesto`: the lab's research philosophy.

## Publish research

Search metadata, canonical URLs, structured data, and the steps to request indexing after deployment are documented in [search visibility](docs/seo.md).

Add a publication to `lib/research.ts` and place its PDF and supporting artifacts in `public/research/<slug>/`. The archive, filters, counts, metadata, and static paper route use this catalog. See [the publishing guide](docs/research-publishing.md) for a complete example.

The homepage introduces the lab and links to its work. Reify's protocol explorer, compilation pipeline, architecture, benchmarks, and setup belong on `/systems/reify`; detailed evaluations and research widgets belong on `/research/reify`. The project preview uses the shared publication catalog.

## Reify sources

The current paper source is `public/reify_paper.tex`, revised December 12, 2026 with reports through the v0.2.10 release verification. Its 12-page PDF uses the single-column reference format and is published at `public/paper.pdf`, with an identical compatibility copy at `public/research/reify/paper.pdf`. The existing PDF and LaTeX download links on `/research` and `/research/reify` serve these files. The legacy `/reify` route also opens the system page and declares `/systems/reify` as canonical.

The published PDF has SHA-256 `d301dc82ee07f691cde42c905904ea821b8242e5ed378a86dcc8fff0612f9122`; the matching LaTeX source has SHA-256 `8e66d64aa31b7dd6e25e87820af7ec059162ae41654186535f8374d5bb4b82c7`. The paper distinguishes the December 11 v0.2.9 runtime comparison from the December 12 v0.2.10 release checks, which report 1,331 passing workspace tests, zero failures, and 35 ignored tests. Updating the downloads did not rerun the upstream experiments.

The earlier 20-app evaluation remains author-reported historical evidence. Its 98.4% reduction in initial schema tokens and 92.5% model task completion are separate from the reproducible local suites. The earlier 4.15 µs router sample, 9.0 µs profile mount, and reported 58.2× optimization ratio also have distinct scopes. The separate router audit remains at `public/research/reify/performance.md`.

The [December 11 runtime report](https://github.com/qvost/reify/blob/main/docs/performance/measured-runtime-2026-12-11.md), published at upstream commit `998865dc1f714fd5ad9c37879551ebe238e882ad`, is the latest runtime source. Five alternating pairs completed 32,000 scored useful complete calls with zero errors: 12,000 mixed and 20,000 cached large-document calls, covering JSON and SSE. On cached large documents, median gateway CPU fell from 0.345 to 0.285 ms per call, 17.4% lower; pooled complete-call p50 fell from 0.625 to 0.550 ms, 12.0% lower. Both frozen arms identify as v0.2.9 and compare the current baseline with a formatting optimization. No general mixed-throughput or production speedup was demonstrated. The report retains two original mixed-stratum guard signals and a separate 2,000-call paced investigation. Those investigation calls are excluded from the scored sample.

The [December 11 verification receipt](https://github.com/qvost/reify/blob/main/docs/performance/evidence/measured-runtime-2026-12-11/final-verification.json) reports 1,319 passing Rust workspace tests, zero failures, and 34 ignored opt-in tests. Clippy with warnings denied and formatting passed. The ignored tests were not executed. These are upstream records, not suites rerun by this website.

`public/research/reify/benchmarks.md` preserves the November 30 benchmark guide and its earlier runs. The measured code revision is `e243e52`. The catalog, multi-app, and corpus suites check 100, 400, and 400 task pairs, respectively, with 100% output parity and zero unexpected errors. Catalog warm p50/p95 is 0.532/0.785 ms for Reify MCP versus 2.559/3.146 ms for Chromium DOM. All nine fixtures, catalog cold percentiles, discovery context, classification, and multi-app round trips remain visible on the system and paper pages with their date.

The November 30 native binding checks separately passed 22 Rust, 14 Python wheel, 14 Python source-rebuild, and 14 Node tests. That run's 24,216,304-byte Fat-LTO binary has SHA-256 `08444f1d739ce4570f58a1e447d5cef940c58edc240534c98f2c198a7836396f`. Interactive values are recorded observations, not benchmarks executing in a visitor's browser. The live 32-success matrix subset and its source revision are separate from the three local suites. Historical benchmark reports and raw evidence remain unchanged.

## Typography

Barlow Condensed, Manrope, and IBM Plex Mono are served locally from `public/fonts/`. Their SIL Open Font Licenses are included alongside them. The site does not depend on the previous external font host.

## Logo

The current scanline ammonite mark is `public/brand/mark.svg`. The header, homepage, wire diagrams, manifesto, favicon, and touch/app icons share its geometry. The footer uses `public/brand/logo.svg`; a PNG lockup is available at `public/brand/logo.png`. Backgrounds are transparent and vector ink inherits `currentColor`. Source filenames and adaptations are documented in [component provenance](docs/component-provenance.md).
