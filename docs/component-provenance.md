# Component and content sources

The current interface is an original implementation for Shaligram Labs. The lab homepage uses the supplied Shaligram emblem. The archive and paper template share the publication catalog in `lib/research.ts`.

The landing page presents Shaligram Labs, one concise project preview, and the lab's approach. The technical protocol explorer, horizontal compilation pipeline, and system architecture live on `/systems/reify`. `/research` is the publication library; the full evaluation and interactive research figures live on `/research/reify`. Product statistics and technical demos are kept off the lab landing page.

## Existing components retained

- `components/shell.tsx`: Lenis scrolling, GSAP route curtains, and reduced-motion-aware SplitText on existing reveal elements. Nested paper routes now mark Research as the active navigation item.
- `components/lab-cursor.tsx`: existing pointer feedback, disabled for touch and reduced motion.
- `components/research-controls.tsx`: existing measured-tab indicator and native schema-budget range control. The tabs support arrow keys, Home/End, and roving focus.
- `components/lab-mark.tsx`: the supplied Shaligram emblem, referenced from one shared SVG asset.

## New components

- `components/wire.tsx`: schematic of requests converging into typed tools; no implied measured frame count.
- `components/benchmarks.tsx`: all six paper benchmark rows, with a budget-controlled bar comparison. Faded bars indicate methods exceeding the selected initial schema budget.
- `components/research.tsx`: searchable publication archive with derived category filters, sorting, and an empty-results state.
- `components/copy.tsx`: clipboard feedback with timer cleanup.
- `app/research/[slug]/page.tsx`: static publication template with derived contents, paper links, citations, and supplementary resources.

## Content and typography

Reify's current PDF is `public/paper.pdf`; `public/research/reify/paper.pdf` is an identical compatibility copy. The source and both compiled PDFs were revised November 30 against Reify documentation revision `120a878` and measured code revision `e243e52`. The earlier paper evaluation remains historical author-reported evidence. `public/research/reify/benchmarks.md` preserves the November 30 source snapshot. The separate earlier router audit remains at `public/research/reify/performance.md`. Current runtime claims link to the [December 11 report](https://github.com/qvost/reify/blob/main/docs/performance/measured-runtime-2026-12-11.md) and its verification receipt. The paper and historical snapshots are unchanged by the December statistics refresh.

The horizontal GSAP compilation pipeline, SVG tradeoff plot, and five-step booking playback restore interactions present before the publication-catalog migration. The playback explains architecture and does not claim recorded booking times or costs. The paper retains all six method rows from its aggregate 20-service evaluation, the budget scrubber, negative results, and BibTeX copy. No individual service results are invented.

`components/protocol-explorer.tsx` presents architecture examples for REST/JSON, GraphQL, gRPC-Web, WebSockets, static documents, and automatic REST workflows. `components/latency-bench.tsx` presents the December 11 cached-document CPU and complete-call p50 comparison, its 32,000 scored-call scope, and the separate paced investigation. It also retains the November 30 catalog warm/cold controls and all nine fixtures across three suites. It does not execute a benchmark. The earlier 20-app evaluation and router measurements retain separate labels. Shared tabs have unique panel relationships, arrow/Home/End navigation, and an indicator that follows wrapped mobile rows. All new motion respects reduced motion.

Barlow Condensed, Manrope, and IBM Plex Mono are self-hosted in `public/fonts/`, with their SIL Open Font Licenses. They replace the previous external typefaces, whose host returned HTTP 403 during this update.

Historical BLANK-inspired recipes in the retained tab and animation controls are local adaptations. No authenticated registry component was downloaded as part of this update.

## Logo assets

The scanline mark was copied from `Pictures/shaligram-labs/shaligram-lines-clean-mark-only.svg` into `public/brand/mark.svg`. Its white background is removed; its unchanged vector paths use `currentColor`, and the group has the shared `shaligram-symbol` identifier for external SVG use. Default ink is #141414; the site ground is #e5e3dc.

The requested `shaligram-lines-clean-logo.svg` and `.png` filenames were absent. Matching supplied scanline lockups from the same directory, `shaligramlogo.svg` and `shaligramlabslogo.png`, provide `public/brand/logo.svg` and `logo.png`. The SVG background is removed and its ink normalized. Earlier brand files remain available for existing links.

The existing ASCII hero interaction samples the new mark's opacity, allowing dark paths on transparency to remain visible. The vector fallback uses the same mark. No external image or new rendering framework is needed.

`public/icon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png`, and the 192/512 px app icons are derived from the same emblem. The favicon includes 16, 32, 48, and 64 px sizes. `public/site.webmanifest` references the app icons.
