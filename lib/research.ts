import { study as mcUcb } from "./mc-ucb";
import { study as passAt16 } from "./pass-at-16";
import { study as randomWidth } from "./random-width";

import {
  study,
  cpuSaving,
  resultsPath,
  publicScores,
  specScores,
} from "./reify-results";

export type Benchmark = {
  name: string;
  family: "baseline" | "reify";
  tokens: number;
  cold: string;
  warm: string;
  success: number;
};

export type ResearchSection =
  | { kind: "text"; id: string; title: string; paragraphs: string[] }
  | { kind: "tradeoff" | "trace" | "latency"; id: string; title: string }
  | {
      kind: "benchmarks";
      id: string;
      title: string;
      description: string;
      rows: Benchmark[];
    }
  | {
      kind: "table";
      id: string;
      title: string;
      columns: string[];
      rows: string[][];
    };

export type Publication = {
  slug: string;
  name: string;
  title: string;
  archiveTitle?: string;
  teaser?: string;
  summary: string;
  year: number;
  updated: string;
  category: string;
  tags: string[];
  author: string | null;
  byline?: string;
  pdf: string;
  source: string | null;
  system: string | null;
  abstractTitle: string;
  resources: { label: string; href: string; previousEdition?: boolean }[];
  metrics: { value: string; label: string }[];
  abstract: string[];
  sections: ResearchSection[];
  citation: string;
  article?: string;
  preprintDate?: string;
};

export const reifyRelease = {
  version: "0.2.10",
  date: "12 Dec 2026",
  url: "https://github.com/qvost/reify/releases/tag/v0.2.10",
  report:
    "https://github.com/qvost/reify/blob/v0.2.10/docs/verification/release-0.2.10/README.md",
  clients:
    "https://github.com/qvost/reify/blob/v0.2.10/docs/verification/release-0.2.10/clients.md",
  checksums:
    "https://github.com/qvost/reify/releases/download/v0.2.10/SHA256SUMS",
  workflow: "https://github.com/qvost/reify/actions/runs/48924797077",
};

export const reifyMetrics = {
  schemaTokens: {
    value: "98.4%",
    label: "fewer schema tokens in earlier paper",
    context: "380 vs 24,100",
  },
  taskCompletion: {
    value: "92.5%",
    label: "task completion in earlier paper",
    context: "vs 61.0% visual",
  },
  warmDispatch: {
    value: "4.15 µs",
    label: "warm in-process dispatch",
    context: "Earlier Axum microbenchmark",
  },
  profileMount: { value: "9.0 µs", label: "profile mount in earlier paper" },
  verification: {
    tests: 1331,
    failed: 0,
    ignored: 35,
    date: reifyRelease.date,
    source:
      "https://github.com/qvost/reify/blob/v0.2.10/docs/verification/release-0.2.10/verification.json",
  },
};

export const reifyRuntime = {
  date: "11 Dec 2026",
  report:
    "https://github.com/qvost/reify/blob/main/docs/performance/measured-runtime-2026-12-11.md",
  pairs: 5,
  scoredCalls: 32000,
  mixedCalls: 12000,
  cachedCalls: 20000,
  pacedControlCalls: 2000,
  errors: 0,
  cached: {
    cpu: { baseline: 0.345, candidate: 0.285, reductionPercent: 17.4 },
    pooledP50: { baseline: 0.625, candidate: 0.55, reductionPercent: 12.0 },
  },
};

export const reifyBenchmarks = {
  date: "30 Nov 2026",
  codeRevision: "e243e52",
  checkedPairs: 900,
  unexpectedErrors: 0,
  catalog: {
    cold: {
      reify: { p50: 481.461, p95: 632.368 },
      chromium: { p50: 172.961, p95: 178.743 },
    },
    discoveryTokens: { reify: 224, chromium: 536 },
    classification: { correct: 100, total: 100 },
  },
  suites: [
    { name: "catalog-v1", pairs: 100 },
    { name: "multi-app-v1", pairs: 400 },
    { name: "corpus-v1", pairs: 400 },
  ],
  warm: [
    {
      suite: "catalog-v1",
      fixture: "catalog-v1",
      reify: { p50: 0.532, p95: 0.785 },
      chromium: { p50: 2.559, p95: 3.146 },
      roundTrips: null,
    },
    {
      suite: "multi-app-v1",
      fixture: "shop-v1",
      reify: { p50: 2.554, p95: 3.21 },
      chromium: { p50: 7.739, p95: 9.6 },
      roundTrips: { reify: 3, chromium: 3 },
    },
    {
      suite: "multi-app-v1",
      fixture: "tracker-v1",
      reify: { p50: 0.907, p95: 1.26 },
      chromium: { p50: 2.658, p95: 3.24 },
      roundTrips: { reify: 2, chromium: 2 },
    },
    {
      suite: "multi-app-v1",
      fixture: "booking-v1",
      reify: { p50: 0.797, p95: 1.114 },
      chromium: { p50: 3.679, p95: 4.631 },
      roundTrips: { reify: 1, chromium: 3 },
    },
    {
      suite: "multi-app-v1",
      fixture: "docs-v1",
      reify: { p50: 0.836, p95: 1.107 },
      chromium: { p50: 1.329, p95: 1.634 },
      roundTrips: { reify: 1, chromium: 3 },
    },
    {
      suite: "corpus-v1",
      fixture: "ssr-hydration-v1",
      reify: { p50: 0.772, p95: 1.118 },
      chromium: { p50: 2.903, p95: 3.705 },
      roundTrips: null,
    },
    {
      suite: "corpus-v1",
      fixture: "auth-csrf-v1",
      reify: { p50: 0.844, p95: 1.134 },
      chromium: { p50: 2.885, p95: 3.486 },
      roundTrips: null,
    },
    {
      suite: "corpus-v1",
      fixture: "drift-heal-v1",
      reify: { p50: 0.516, p95: 0.702 },
      chromium: { p50: 2.78, p95: 3.496 },
      roundTrips: null,
    },
    {
      suite: "corpus-v1",
      fixture: "stream-sse-v1",
      reify: { p50: 0.61, p95: 0.911 },
      chromium: { p50: 2.164, p95: 2.587 },
      roundTrips: null,
    },
  ],
};

export const reify: Publication = {
  abstractTitle: "How Reify compiles tools for a task",
  resources: [
    { label: "December 13 data and hashes (JSON)", href: resultsPath },
    { label: "LaTeX source", href: "/reify_paper.tex" },
    {
      label: "December 12 edition (PDF)",
      href: "/research/reify/2026-12-12/paper.pdf",
      previousEdition: true,
    },
    {
      label: "December 12 edition (LaTeX)",
      href: "/research/reify/2026-12-12/paper.tex",
      previousEdition: true,
    },
    { label: "Download Reify v0.2.10", href: reifyRelease.url },
    {
      label: "Release verification and support limits",
      href: reifyRelease.report,
    },
    {
      label: "December 11 runtime report and evidence",
      href: reifyRuntime.report,
    },
    {
      label: "Benchmark method and evidence",
      href: "/research/reify/benchmarks",
    },
    {
      label: "Read the repository performance audit",
      href: "/research/reify/performance",
    },
  ],
  slug: "reify",
  name: "Reify",
  title:
    "Ephemeral Tool Synthesis for Web Agents with a Wire-Level Description Price",
  summary:
    "Reify builds typed tools for web agents from APIs and documents. We measured the cost of serving cached Markdown and compared 900 tasks with scripted Chromium.",
  year: 2026,
  updated: study.date,
  category: "Agent infrastructure",
  tags: ["Tool synthesis", "MCP", "Multi-protocol", "Web agents"],
  author: "Siddid Pandey",
  pdf: "/paper.pdf",
  source: "https://github.com/qvost/reify",
  system: "/systems/reify",
  metrics: [
    reifyMetrics.schemaTokens,
    reifyMetrics.taskCompletion,
    reifyMetrics.profileMount,
  ],
  abstract: [
    "Tool definitions take up space in an agent's context window. Reify builds tools for the current task from a site's APIs, embedded data and documents. We measure the cost of describing and running those tools.",
    `On December 13, we tested whether storing formatted Markdown saves work when agents request a complete document again. For fresh cache hits, median gateway CPU time fell ${cpuSaving}%, from 0.345 to 0.095 ms per call. The 95th percentile rose in one of the five pairs.`,
    "In a separate comparison, we disabled only Markdown reuse. Enabling it cut median CPU time from 0.545 to 0.105 ms per call and raised sampled peak memory by 2.500 MiB. Both comparisons finished 20,000 calls without errors. The tests do not measure production cache hit rates.",
    "The earlier 20-service evaluation reported 380 initial schema tokens for Reify and 24,100 for static MCP servers. Task completion was 92.5% and 89.0% respectively. The local Chromium tests below check scripted outputs and exclude model inference.",
  ],
  sections: [
    {
      kind: "text",
      id: "source-evaluation",
      title: "December 13 results",
      paragraphs: [
        `The source at ${study.source.slice(0, 8)} passed ${study.workspace.passed.toLocaleString("en-US")} workspace tests and all nine separately selected Chromium checks. No workspace tests failed. The runner skipped ${study.workspace.ignored} tests. The new executable returned the expected results for 400 mixed calls at each concurrency level of 1, 8 and 32.`,
        `Without Chromium, OpenAPI discovery improved from ${specScores[0]} to ${specScores[1]}. Reify reads public OpenAPI 3.x and Swagger 2.0 JSON specifications up to 1 MiB directly or through eligible same-origin links with --deep. The tests covered scalar, nullable, union and array filters.`,
        `Public site results fell from ${publicScores[0]} to ${publicScores[1]}. Both runs missed the expected Algolia request. GitHub denied access to the new executable and blocked both executables in follow-up checks. The cause of the access denial remains unresolved.`,
        "Claude Code 2.1.319, OpenCode 2.2.7 with native tools and Codex CLI 0.177.4 passed setup, a useful call and a controlled error with deterministic local providers. The December 13 source adds a Codex installer for trusted projects and user configuration. The December 12 release requires manual Codex configuration.",
      ],
    },
    {
      kind: "text",
      id: "method",
      title: "How compilation works",
      paragraphs: [
        "Resolve a matching embedded profile first. On a miss, fetch HTML and extract __NEXT_DATA__, __NUXT_DATA__, __remixContext, and __next_f hydration state. Live Chromium CDP capture observes structured HTTP, SSE, and WebSocket traffic when browser discovery is needed. Document extraction also reads open shadow DOM and Cloudflare XOR-obfuscated email addresses.",
        "Dynamic path segments become parameters. A deterministic type join infers Draft 2020-12 JSON Schema from observed payloads. Same-origin OpenAPI 3.x and Swagger 2.0 responses supply deduplicated REST tools. GraphQL discovery supports introspection and automatic persisted queries, and deduplicates queries and mutations by endpoint, operation kind, and root field.",
        "Adjacent successful REST exchanges can automatically become workflow_* tools when a later request reuses a response value in a related field. Bounded ExecutionSpec chains pass extracted fields into subsequent requests through one MCP call. Execution is sequential and fail-fast, with one deadline and partial-progress results. Earlier upstream writes cannot be rolled back.",
        "GraphQL supports SSE and graphql-transport-ws subscriptions alongside bounded gRPC-Web codecs and WebSocket stream tools. Static pages receive inspect_page for Markdown, links, and contacts in one fetch, plus read_document, list_links, get_contact_points, MCP Resources, and task Prompts. Upstream content is wrapped in <untrusted-upstream-content> delimiters to isolate it from agent instructions. This does not guarantee that a model will resist every prompt injection.",
      ],
    },
    {
      kind: "tradeoff",
      id: "tradeoff",
      title: "The price of a tool definition",
    },
    {
      kind: "benchmarks",
      id: "evaluation",
      title: "Earlier paper evaluation",
      description:
        "Earlier author-reported evaluation across 20 live web services using Claude 3.5 Sonnet. The 98.4% schema-token reduction and 92.5% task completion belong to this dataset. The newer reify bench suites measure fixture output parity, latency, and discovery context separately.",
      rows: [
        {
          name: "Visual browser-use (Playwright)",
          family: "baseline",
          tokens: 0,
          cold: "N/A",
          warm: "N/A",
          success: 61,
        },
        {
          name: "Full static MCP server",
          family: "baseline",
          tokens: 24100,
          cold: "Static (days)",
          warm: "420.0",
          success: 89,
        },
        {
          name: "Unpruned wire server",
          family: "baseline",
          tokens: 18450,
          cold: "1,420 ms",
          warm: "18.2",
          success: 82.5,
        },
        {
          name: "Reify / browser action synthesis",
          family: "reify",
          tokens: 380,
          cold: "1,280 ms",
          warm: "4.1",
          success: 92.5,
        },
        {
          name: "Reify / zero-browser SSR",
          family: "reify",
          tokens: 380,
          cold: "14.8 ms",
          warm: "4.1",
          success: 92.5,
        },
        {
          name: "Reify / pre-warmed wire profile",
          family: "reify",
          tokens: 380,
          cold: "9 µs",
          warm: "4.1",
          success: 92.5,
        },
      ],
    },
    {
      kind: "latency",
      id: "reproducible-bench",
      title: "Runtime and fixture measurements",
    },
    { kind: "trace", id: "trace", title: "Illustrative booking workflow." },
    {
      kind: "text",
      id: "implementation",
      title: "Implementation",
      paragraphs: [
        "Release v0.2.10 includes eight engine crates: reify-core, reify-transport, reify-probe, reify-synth, reify-server, reify-bridge, reify-telemetry, and reify-cli. The three native binding crates are reify-bindings, reify-python, and reify-node. The December 12 release has 25 profiles with 39 read operations. The December 13 source build adds a 40th read operation. Profile matching runs locally. Executing a tool can still require upstream access.",
        "The reify-transport crate pools HTTP/1.1, HTTP/2, and HTTP/3 connections, with replay-safe QUIC 0-RTT early data for eligible anonymous reads. Credentials, bodies, and mutations are excluded from early flight. Dual-stack Happy Eyeballs dialing and UDP-blackhole fallback preserve reachability.",
        "HTTP-aware concurrent Stale-While-Revalidate caching and adaptive circuit breaking manage upstream load. A 64-partition multi-tenant Auth Vault isolates credentials using --tenant-tokens and X-Reify-Tenant. OpenTelemetry OTLP export and Prometheus /metrics are opt-in.",
        "Native Python bindings use PyO3 abi3. Node bindings use napi-rs and generated TypeScript declarations. The v0.2.10 package verifier passed 29 shared Rust tests, 16 tests against the installed Python wheel, the same 16 after a source-distribution rebuild, and 15 installed Node tests. CLI archives and native packages are attached to the GitHub release. Python and Node packages are not published to PyPI or npm. Signed community profiles require configured registry trust.",
        "The December 12 release installer writes configuration for Cursor, Claude Code, Claude Desktop, Windsurf, and OpenCode. Actual v0.2.10 client checks passed bootstrap, a useful call and a controlled error in Claude Code 2.1.319, OpenCode 2.2.7 with codemode: false, and Codex CLI 0.172.0 with manual HTTP configuration. Local deterministic provider fixtures establish these integration paths, not model quality. Cursor, Windsurf, Claude Desktop and default OpenCode Code Mode remain unverified. The Chrome companion explicitly shares host-scoped browser credentials through the loopback reify-bridge. Passive recovery attempts live discovery after eligible 404 or drift failures; reify watch also runs canary checks.",
        "The December 12 v0.2.10 release verification reports 1,331 passing Rust workspace tests, zero failures, and 35 ignored tests. Clippy with warnings denied and formatting passed. Separate runs passed all nine Chromium contract scenarios and five hydration, credential and tenant checks. Hosted release CI passed on Linux, macOS and Windows. These are upstream verification records, not Rust suites rerun by this website. The November 30 fixture timings retain revision e243e52 and its 24,216,304-byte Fat-LTO binary, SHA-256 08444f1d739ce4570f58a1e447d5cef940c58edc240534c98f2c198a7836396f.",
      ],
    },
    {
      kind: "table",
      id: "negative-results",
      title: "Earlier paper's negative results",
      columns: ["Variant", "Task success", "Observed failure"],
      rows: [
        [
          "Full OpenAPI synthesis",
          "71.4%",
          "Earlier full-spec variant: large schemas; synthesis over 8 seconds. Distinct from current observed-spec synthesis.",
        ],
        ["VLM accessibility tree", "52.0%", "Slow steps; brittle tree depth"],
        ["Soft prompt gating", "64.2%", "Hallucinated unmounted tools"],
        [
          "Fixed top-K without a goal",
          "58.0%",
          "Telemetry displaces business APIs",
        ],
        ["LLM-generated handlers", "68.5%", "Syntax and encoding errors"],
        ["DOM selector extraction", "44.0%", "Selectors fail after hydration"],
      ],
    },
    {
      kind: "text",
      id: "measurement-notes",
      title: "Measurement scope",
      paragraphs: [
        "The December 11 study compared two builds of v0.2.9 to measure a formatting change. Median gateway CPU time per large cached document fell from 0.345 to 0.285 ms. Pooled p50 fell from 0.625 to 0.550 ms. Its 32,000 scored calls exclude a separate 2,000-call paced investigation. Two groups of mixed calls triggered regression warnings. The paced investigation found no material measured regression on those paths but does not replace the original score. Shared-host synthetic measurements do not establish production capacity or WAN performance.",
        "The earlier paper's 4.15 µs in-process Axum router sample excludes browser startup, network sockets, upstream API calls, and retries. Its 9.0 µs profile figure excludes process startup, catalog initialization, and socket binding. Neither is a November 30 end-to-end measurement.",
        "The earlier paper reports a 58.2× optimization ratio. A separate repository audit records 342.3 to 5.9 µs across five alternating runs, with optimized averages between 4.2 and 6.1 µs. That aggregate differs from the 4.15 µs sample. Dividing 342.3 by 4.15 does not reproduce the reported ratio.",
        "The November 30 suites use Chrome/156.0.8078.4 on Linux x86-64 with 16 logical CPUs. Each uses five alternating trials, twenty warm tasks per fixture per trial, and 100 ms pacing outside timed calls. The 100 catalog, 400 multi-app, and 400 corpus pairs all have matching outputs and zero unexpected errors. The deliberate drift-fixture 404 is a recovery check, not an unexpected error.",
        "Catalog cold readiness measures different work on each side. Reify includes discovery, synthesis, and mount; Chromium includes launch, navigation, and verified DOM readiness. Discovery context uses cl100k_base and measures different retained representations, not a complete agent bill. Input classification is 100/100 on each side across repeated held-out checks, not 100 independent schema cases. No suite measures WAN, QUIC speedups, model inference, or a screenshot reasoning loop.",
        "The live matrix is separate from all three local suites. A corrected 36-site subset on earlier code revision 387a62b records 32 successful calls. PyPI returned explicit browser-verification and bridge guidance. No challenge or anti-bot gate was bypassed. The final e243e52 build separately verified Python search and Open Library search_json. The earlier paper supplies no per-app results or complete 20-service roster.",
      ],
    },
    {
      kind: "text",
      id: "limitations",
      title: "Limitations",
      paragraphs: [
        "The frozen Algolia fresh-discovery task still fails. The observed cross-origin POST falls outside its allowed host and expected GET contract. Both selected npm tasks passed in v0.2.10. Reify limits reads of the package name, description and distribution tags. Full metadata and version history have a 4 MiB response cap. Description comes from the manifest referenced by the latest tag.",
        "Canvas and WebGL applications with no underlying structured traffic provide no API traffic to intercept. Anti-bot systems can block remote discovery; a local companion depends on an accessible, explicitly shared user session.",
        "Live discovery depends on observed operations, supported protocols, network availability, and authorization. The earlier paper's browser-action labels are historical evaluation names. A local fixture's successful scripted form submission does not prove autonomous completion on an arbitrary website. Reify is a native service; this release has no Cloudflare Workers or WebAssembly adapter.",
      ],
    },
  ],
  citation:
    "@article{pandey2026reify,\n  title={REIFY: Ephemeral Tool Synthesis for Web Agents with a Wire-Level Description Price},\n  author={Pandey, Siddid},\n  institution={Shaligram Labs},\n  year={2026}\n}",
};

// Add publications here; the archive and static paper routes use this catalog.
export const publications: Publication[] = [
  mcUcb,
  randomWidth,
  passAt16,
  reify,
];
export function publicationPath(publication: Publication) {
  return `/research/${publication.slug}`;
}
