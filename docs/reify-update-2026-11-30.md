# Reify research update, November 30, 2026

The site and paper use the read-only Reify `README.md` and `BENCHMARKS.md` from the adjacent checkout. Documentation revision `120a878` records measured code revision `e243e52`. Neither reference file was modified.

The earlier author-reported 20-app evaluation retains its own labels. Its 98.4% schema-token reduction and 92.5% model task completion are separate from the November 30 local fixture results. The three reproducible suites check 900 task pairs with matching outputs and zero unexpected errors. Upstream Rust and binding verification counts are cited records, not tests rerun by this website.

## Checks

- TypeScript, ESLint with zero warnings, and the production static build pass in the working tree and in an isolated tree containing only this update.
- All nine fixture rows match the supplied values in TypeScript, rendered system and paper pages, LaTeX, and extracted PDF text. Catalog cold values also match.
- All 31 distinct local page, resource, and anchor targets resolve, including `/reify`, both PDF paths, LaTeX, and benchmark evidence. The legacy route declares `/systems/reify` as canonical.
- Agent Browser exercised all six protocol panels, four catalog latency modes, keyboard selection and focus, and the reproduction disclosure. Desktop 1440, tablet 768, and mobile 390 pixel layouts have no page overflow. Wide tables scroll within their own regions. Mobile reduced-motion behavior and research pages were checked.
- The three added benchmark tables have no computed cell borders. Existing unrelated UI styles remain in place.
- A deployed mobile check found that the new binary SHA-256 overflowed its paragraph. Text sections now wrap long identifiers. The local export preview was also corrected to prefer page HTML over the adjacent public resource directory.
- Scoped Bombadil exploration covers protocol and latency tabs, scrolling, disclosure, and mobile navigation keys. Final desktop and mobile runs completed their ten-second limits without property violations. Properties check browser errors, HTTP errors, page overflow, and tab relationships.
- Two read-only reviews checked standards and the supplied facts. The inherited table-border finding was fixed. No findings remain in either review.

Tectonic compiled a five-page PDF without LaTeX warnings. All pages were rendered for inspection. `public/paper.pdf`, `public/research/reify/paper.pdf`, and `/home/qvost/Documents/REIFY_ResearchPaper.pdf` have identical SHA-256 `be3ac9f58b29b20cc0f81c8521718e67879b5198399e8d7d4567d6ff65b37788`.

The detailed local evidence is in `/tmp/shaligram-reify-20261130/`, including `artifact-check.json`, `browser-check.json`, rendered screenshots, PDF pages, compiler logs, build logs, and exploration traces. An earlier repeated-reload experiment under Bombadil instrumentation raised a `ChunkLoadError`; replay diverged. The final scoped checks exclude repeated reload stress, which remains unverified.

The existing GitHub `main` commit has a successful Vercel status for `qvost/shaligramlabs`. The update follows that Git deployment path. Pre-existing local edits are excluded from this commit. Search-engine indexing is not verified.
