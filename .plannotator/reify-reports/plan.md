# Themed Reify measurement pages

## Goal

The two measurement links currently open raw Markdown and leave the site's layout and cursor. Add readable benchmark and performance-audit pages within the existing Shaligram Labs theme, with interactive drawings and controls for the recorded measurements.

The proposed preview is [preview.html](preview.html). Its two navigation controls switch between representative pages. The production pages will use separate URLs and the existing header, footer, cursor, fonts, and route behavior.

## Proposed result

```mermaid
flowchart LR
  R[Reify measurement links] --> B[Benchmark page]
  R --> P[Performance audit]
  B --> E[Dated reports and evidence]
  P --> E
```

The benchmark page at `/research/reify/benchmarks` opens with the December 11 study and a bundle of fine threads that bends around a fine pointer. CPU and complete-call p50 controls select the corresponding recorded values, with proportional bars. The page continues with the November 30 fixture results, the method, proof-of-work checks, limitations, and reproduction commands.

The audit page at `/research/reify/performance` opens with a drawing that converges from repeated work toward a prepared response. A range control selects one of the five recorded before/after run averages. The page explains what preparation changed, the in-process timing boundary, correctness checks, and reproduction commands.

The drawings are illustrations. They do not represent raw samples or run a benchmark. Pointer movement affects geometry only. Motion settles at rest and stops when hidden, offscreen, or reduced motion is requested. Keyboard and touch readers retain all content and measurement controls.

### Preview evidence

- [Current raw Markdown destination](current-raw-benchmark.png).
- [Proposed benchmark at desktop](bench-desktop.png) and [mobile](bench-mobile.png).
- [Proposed audit at desktop](audit-desktop.png) and [mobile](audit-mobile.png).
- [Five run selections checked against the source](run-checks.json).
- CPU selection shows 0.345 and 0.285 ms/call, 17.4% lower. Complete-call p50 shows 0.625 and 0.550 ms, 12.0% lower.
- Keyboard arrows, Home/End selection, a visible focus outline, the full five-run range, and live reduced motion were operated in the preview. The input's default margin caused a two-pixel overflow and was corrected.

The preview is isolated. It has no production route. It contains the representative interactions and page composition, with the remaining historical method sections to be added in the implementation.

## Files and behavior

| File | Responsibility |
| --- | --- |
| `app/research/reify/benchmarks/page.tsx` | New benchmark article with metadata and dated scope. |
| `app/research/reify/performance/page.tsx` | New historical performance audit article and metadata. |
| `components/reify-measurement-art.tsx` | Editable Canvas drawing, lifecycle, fallback, and pointer response. |
| `components/reify-measurements.tsx` | Measured-value controls and proportional comparisons. |
| `lib/reify-audit.ts` | Five source run pairs and audit areas. |
| `app/research/reify/measurements.css` | New page styles using existing tokens, with no new visual borders or decorative labels. |
| `components/latency-bench.tsx`, `lib/research.ts` | Replace raw Markdown navigation links with the themed page URLs. |
| `app/sitemap.ts` | Include the two new canonical pages. |
| `vercel.json` | Exact redirects from the two legacy `.md` URLs to the corresponding themed pages. |
| Documentation and verification artifacts | Record source decisions, checks, screenshots, and material gaps. |

The static Markdown files remain byte-for-byte source snapshots. Source links on the new pages can open their version in GitHub. Existing historical reports, all upstream Reify files, and the unrelated research-opportunities document stay untouched.

## Acceptance and claims

- Both old measurement links navigate into the site theme and retain the existing Reify cursor.
- The two clean routes load directly and appear in metadata and the sitemap. Only the two exact legacy Markdown URLs receive redirects.
- New pages use the site's paper palette, typography, heading treatment, spacing, and shared shell. No new dependencies or redesign of unrelated pages.
- Current benchmark scope remains five alternating pairs, 32,000 scored useful complete calls with zero errors. The 2,000-call paced investigation remains separate. CPU and p50 improvements are scoped to cached large documents. Both frozen arms identify as v0.2.9. No general mixed-throughput or production speedup is claimed.
- The earlier router audit remains historical and separate. Its five pairs total 50,000 timed requests. The 342.3 to 5.9 microsecond summary is a median of run averages, not percentiles or production latency. The undated source will not receive an invented measurement date.
- Verify direct routes, both original entry links, legacy redirect configuration, internal and source links, keyboard controls, pointer response, touch-compatible scrolling, reduced motion, and narrow/intermediate/wide layouts. Check new styles for inherited borders, overflow, console errors, and resource cleanup.
- Build, lint, and TypeScript checks use this website only. No Rust benchmark or expensive campaign will run.
- Leave this work uncommitted unless separately asked to push it.

## Sources and limits

The local reports were read end to end. Shared runtime values already link to the December 11 report and receipts. The historical audit provides each run pair and the precise included/excluded work.

The existing `Wire`, `LabCursor`, research controls, and typography determine visual continuity. Ciechanowski's Moon article demonstrates controls coupled to one model, and Effective HTML's Workspaces architecture uses selection to expose a named path. These informed the use of immediate, inspectable controls rather than unrelated decoration.

BLANK registry discovery succeeded, but its authenticated source reader failed because the installed credential file is missing. The particle/fluid components returned by discovery do not fit recorded benchmark data and would add an unrelated simulation. No component or dependency was installed. The Euclid inspiration page returned a browser challenge and was replaced by Effective HTML.

The shared browser rejects `file:` previews. Agent Browser operated this isolated HTML file. Webreel failed on its Sharp install with exit 1 on both attempts, so no behavior recording is claimed. The runnable preview and inspected stills are available for review. Production redirect behavior will remain unverified until deployed, even when the static configuration and local navigation pass.
