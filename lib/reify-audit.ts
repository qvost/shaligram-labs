// Historical router audit. Values are run averages in ns/request, not percentiles.
export const reifyAudit = {
  source: "https://github.com/qvost/shaligram-labs/blob/main/public/research/reify/performance.md",
  requestsPerRun: 5000,
  totalRequests: 50000,
  definitionBytes: 11528,
  median: { before: 342278, after: 5899 },
  runs: [
    { run: 1, before: 250771, after: 4153 },
    { run: 2, before: 296588, after: 6090 },
    { run: 3, before: 363096, after: 6077 },
    { run: 4, before: 342278, after: 5374 },
    { run: 5, before: 361259, after: 5899 },
  ],
  areas: [
    { name: "Core", description: "Borrow canonical hosts, normalize goals in one buffer, and consume owned arguments and results. Preserve Unicode normalization and key preimages." },
    { name: "CDP", description: "Serialize borrowed fields and parse typed envelopes directly. Skip unused event payloads in the probe and prune canceled commands when the bounded pending table fills." },
    { name: "Capture", description: "Reject static resources before URL parsing. Move captured fields out of events and parse response JSON from existing strings." },
    { name: "Process lifecycle", description: "Move discovery and process spawning off the async executor. Enable independent CDP domains concurrently while retaining isolated profiles and process cleanup." },
    { name: "Synthesis", description: "Accumulate field observations in one pass, move schema nodes into parents, and tokenize deduplicated borrowed field names without building extra payload strings." },
    { name: "Cache", description: "Prepare validators, query mappings, headers, credentials, and compact definitions before the write lock. Share immutable snapshots and drop retired graphs after unlocking." },
    { name: "MCP responses", description: "Serialize borrowed envelopes and cached RawValue definitions. Remove repeated schema validation and tree copies while consuming invocation data where ownership permits." },
    { name: "Upstream HTTP", description: "Reuse the pooled client, prepared validation, and headers. Borrow JSON bodies and transfer valid UTF-8 response buffers while preserving redirect, retry, and credential policies." },
    { name: "Bridge", description: "Prepare credentials at insertion and share exact-host header snapshots. Copy stored headers only when a request does not override them, with pooling and bounded reads retained." },
    { name: "CLI", description: "Stream borrowed diagnostics through a 64 KiB buffer and move gateway results out of envelopes. Preserve broken-pipe handling and diagnostic authentication exclusions." },
  ],
};
