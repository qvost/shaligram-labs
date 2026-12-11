# Reify statistics refresh, December 12, 2026

The site now cites the [December 11 runtime report](https://github.com/qvost/reify/blob/main/docs/performance/measured-runtime-2026-12-11.md), published at upstream commit `998865dc1f714fd5ad9c37879551ebe238e882ad`. The report, campaign index, archive manifest, paired analysis, and final verification receipt were read before editing. Both decisive receipt hashes match the published manifest. [Source checks](verification/reify-stats-2026-12-12/source-checks.json) record the hashes.

## Claims

- Five alternating pairs completed 32,000 scored useful complete calls with zero errors. The sample contains 12,000 mixed calls and 20,000 cached large-document calls, with JSON and SSE represented.
- On cached large documents, median gateway CPU fell from 0.345 to 0.285 ms per call, 17.4% lower. Pooled complete-call p50 fell from 0.625 to 0.550 ms, 12.0% lower.
- Both frozen builds identify as v0.2.9. The comparison uses the current baseline and a formatting optimization. No general mixed-throughput or production speedup was demonstrated.
- The two original mixed-stratum regression guard signals remain explicit. The separate 2,000-call paced investigation is excluded from the scored sample.
- Upstream workspace verification reports 1,319 passing tests, zero failures, and 34 ignored opt-in tests. Clippy and formatting passed. The ignored tests were not executed. This website update did not rerun Rust builds, tests, or performance campaigns.

The November 30 fixture results, earlier paper evaluation, router audit, paper PDFs, LaTeX source, and raw evidence retain their existing values and dates. The latest workspace count is no longer shown among the November 30 run facts.

## Changed paths

- `lib/research.ts` owns the new runtime data, current verification counts, publication summary, abstract, measurement notes, and report resource link. The archive and research/system metadata consume this data.
- `components/quickstart.tsx`, `components/latency-bench.tsx`, and `components/system-capabilities.tsx` present the scoped runtime comparison and verification receipt in the existing components.
- `components/home.tsx` refreshes the project preview. `app/manifesto/page.tsx` adds the dated call count and report link inside the existing disclosure.
- `app/systems/reify/page.tsx` uses the shared current summary for metadata. The legacy `/reify` route already consumes that summary.
- `README.md` and `docs/component-provenance.md` distinguish the current report from preserved historical snapshots.
- This report and `docs/verification/reify-stats-2026-12-12/` contain verification evidence and local reproduction helpers.

The refresh changes content and data. CSS, fonts, dependencies, layouts, motion, and historical artifacts were not edited. The pre-existing untracked research-opportunities document was preserved. This report records verification before the commit and push.

## Verification

Production export, lint, TypeScript, and whitespace checks passed. The production export was operated at `https://shaligram-labs.localhost:8443` through a managed server. [Browser checks](verification/reify-stats-2026-12-12/browser-checks.json) cover `/`, `/systems/reify`, `/research`, `/research/reify`, `/manifesto`, and `/reify` at 1440, 768, and 390 pixels. All 18 checks found no page overflow, duplicate IDs, missing images, or extra page headings. [All 26 local page, resource, and anchor targets resolve](verification/reify-stats-2026-12-12/link-checks.json). The published report and verification receipt also opened on GitHub.

Keyboard checks covered latency tab selection with arrows and Home/End, visible focus, horizontal table scrolling, and native disclosures. Searching the archive for `cached` returns the updated publication. The new comparison table has zero computed cell borders. Normal motion was inspected on the system page; reduced motion was checked on the research page.

Rendered evidence includes the [system at desktop](verification/reify-stats-2026-12-12/system-desktop.png) and [mobile](verification/reify-stats-2026-12-12/system-mobile.png), [comparison at desktop](verification/reify-stats-2026-12-12/benchmark-desktop.png) and [mobile](verification/reify-stats-2026-12-12/benchmark-mobile.png), [research page](verification/reify-stats-2026-12-12/research-desktop.png), [archive](verification/reify-stats-2026-12-12/archive-mobile.png), [home project card](verification/reify-stats-2026-12-12/home-mobile.png), and [manifesto disclosure](verification/reify-stats-2026-12-12/manifesto-mobile.png).

Final bounded Bombadil checks completed ten seconds each with the same exception, overflow, and tab properties. [Desktop](verification/reify-stats-2026-12-12/bombadil-desktop-summary.json) covered 154 states; [mobile](verification/reify-stats-2026-12-12/bombadil-mobile-summary.json) covered 181 states. Neither final run reported a property violation. Clicks were restricted to visible benchmark tabs and the reproduction disclosure. External bundles were left uninstrumented in these final runs. Traces are retained as `.bin.gz`; decompress a copy before using `bombadil trace` or replay.

## Remaining gap

Intermittent `ChunkLoadError` events occurred during later local preview checks, once under full Bombadil instrumentation and once in an ordinary browser navigation. The retained Bombadil replay reported no violation. The affected script responses subsequently returned HTTP 200 and matched the exported files. Reloading restored the ordinary page, and a fresh browser session loaded the system page without an error. The cause remains unresolved. Final bounded runs used inline-only instrumentation, so full external-script instrumentation remains unverified. The shared T3 browser rejected the local certificate; Agent Browser used its local HTTPS-error override. Nothing was deployed.
