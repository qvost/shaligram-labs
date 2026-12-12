# Reify measurement pages

The two Reify measurement links now lead to themed articles at `/research/reify/benchmarks` and `/research/reify/performance`. Both use the existing site shell, typography, paper palette, and `LabCursor`. Each has a pointer-responsive thread drawing with a static fallback. The drawings illustrate preparation and do not plot samples.

The benchmark page has CPU and complete-call p50 controls for the December 11 study. It reports 32,000 scored complete useful calls with zero errors across five alternating pairs. The 12,000 mixed calls and 20,000 cached large-document calls remain distinct from the separate 2,000-call paced investigation. Cached median gateway CPU is 0.345 to 0.285 ms/call, 17.4% lower. Pooled complete-call p50 is 0.625 to 0.550 ms, 12.0% lower. Both frozen builds identify as v0.2.9. The page preserves the two original mixed-stratum guard signals and makes no general throughput or production claim.

The November 30 results remain dated and scoped to 900 local fixture pairs, with method, complete-response checks, context counts, reproduction commands, and limits. The audit page has a five-run selector for the earlier in-process router fixture. Its 342.3 to 5.9 µs result is the median of run averages across 50,000 successful timed requests. It is separate from the current study. The source has no measurement date, so the page labels it historical.

The original Markdown files are unchanged. `vercel.json` specifies two exact permanent redirects from their legacy URLs. Source links open the original Markdown on GitHub. The sitemap and canonical metadata include both new routes.

Production files changed:

- `app/research/reify/benchmarks/page.tsx`, `app/research/reify/performance/page.tsx`, and `app/research/reify/measurements.css`.
- `components/reify-measurement-art.tsx`, `components/reify-measurements.tsx`, and `lib/reify-audit.ts`.
- `components/latency-bench.tsx`, `lib/research.ts`, `app/sitemap.ts`, and `vercel.json`.

The [approved plan](../.plannotator/reify-reports/plan.md) and [decision](../.plannotator/reify-reports/decision.json) cover both pages. Existing `Wire` and cursor behavior determined the visual treatment. Ciechanowski's Moon article and Effective HTML's Workspaces architecture informed the use of controls tied to named model states. BLANK discovery found unrelated particle simulations; its source reader failed because its credential file is missing.

The static build, TypeScript check, and focused ESLint check pass. Both routes were operated at 1440, 768, 390, and 320 px. Checks covered original entry links, tabs, all five audit pairs, focus, copy status, expandable history, horizontal table scrolling, cursor behavior, reduced motion, and drawing cleanup at rest and offscreen. Two overflow defects were corrected, one long inline command and the title minimum at 320 px. Screenshot inspection also caught a clipped tablet title. The introduction now stacks through 1000 px. The new page content has no visible borders. The existing shared header and footer retain their styles.

Bounded Bombadil exploration checked 642 states over 40 seconds with zero violations. It checked overflow, recorded metric values, run pairs, tab associations, console errors, uncaught exceptions, and unhandled rejections. The action generator was limited to the two report routes, their controls, and scrolling.

Evidence:

- [Verification summary](verification/reify-reports-2026-12-12/summary.json), [build](verification/reify-reports-2026-12-12/build.log), and [links](verification/reify-reports-2026-12-12/link-checks.json).
- [Benchmark desktop](verification/reify-reports-2026-12-12/bench-desktop.png) and [mobile](verification/reify-reports-2026-12-12/bench-mobile.png).
- [Audit desktop](verification/reify-reports-2026-12-12/audit-desktop.png) and [mobile](verification/reify-reports-2026-12-12/audit-mobile.png).
- [Desktop exploration](verification/reify-reports-2026-12-12/bombadil-desktop-summary.json), [mobile exploration](verification/reify-reports-2026-12-12/bombadil-mobile-summary.json), and [320 px exploration](verification/reify-reports-2026-12-12/bombadil-narrow-summary.json). Compressed traces are retained beside them.

The local URL was `https://shaligram-labs.localhost:8443`. The shared browser rejected its local certificate twice, so Agent Browser used disposable sessions. Local redirect checks simulate the Vercel configuration and do not verify deployment behavior. Webreel failed twice during Sharp installation, so no interaction recording is claimed. Clipboard read permission was denied; the copy button's successful status was observed. Fine-pointer behavior was verified with headless pointer emulation. No physical mobile device was used.

The final Plannotator implementation review ended with exit code 143 and no decision JSON. The user then explicitly waived Plannotator, selected the recommended implementation, and authorized commit and push. The original plan approval remains recorded. The complete production diff is retained at `.plannotator/reify-reports/implementation.diff`.

No new dependency, Rust build, or benchmark campaign was needed. Deployment behavior remains unverified.
