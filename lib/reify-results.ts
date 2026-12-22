import results from "@/public/research/reify/results-2026-12-13.json";

export const study = results;
export const resultsPath = `/research/reify/results-${study.date}.json`;
export const checkedPairs =
  study.warm.fixtures.length * study.warm.pairsPerFixture;
export const cacheMetrics = [
  "CPU per call",
  "p50 latency",
  "p95 latency",
  "Peak memory",
] as const;
export type CacheMetric = (typeof cacheMetrics)[number];

// Each pair has two builds. Summarize runs independently, without pooling requests.
export function comparison(
  control: "original" | "isolated",
  metric: CacheMetric,
) {
  const column = cacheMetrics.indexOf(metric);
  const pairs = study.cached[control].pairs.map((pair) =>
    pair.map((build) => build[column]),
  );
  const medians = [0, 1].map(
    (index) =>
      pairs.map((pair) => pair[index]).sort((a, b) => a - b)[
        Math.floor(pairs.length / 2)
      ],
  );
  const change = (medians[1] / medians[0] - 1) * 100;
  return {
    rows: [medians, ...pairs],
    change,
    percent: Math.abs(change).toFixed(1),
    unit: metric === "Peak memory" ? "MiB" : "ms",
  };
}
export const cpuSaving = comparison("original", "CPU per call").percent;

export const cacheCalls =
  study.cached.callsPerRun * study.cached.original.pairs.length * 2;
export const mixedCalls = study.mixed.reduce(
  (total, batch) => total + batch.useful,
  0,
);
export const publicScores = study.publicSites
  .filter((run) => run.sample === "full")
  .map(
    ({ totals: { fresh, profile } }) =>
      `${fresh.pass + profile.pass}/${fresh.selected + profile.selected}`,
  );
export const specScores = study.openapi.map(
  ({ passed, cases }) => `${passed}/${cases}`,
);
