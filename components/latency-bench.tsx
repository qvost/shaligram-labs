"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { reifyBenchmarks, reifyRuntime } from "@/lib/research";
import { Copy } from "./copy";
import { IntegrationTabs } from "./research-controls";

const catalog = reifyBenchmarks.warm[0];
const observations = {
  "Warm p50": {
    reify: catalog.reify.p50,
    browser: catalog.chromium.p50,
    max: 4,
    scale: "4 ms",
    note: "catalog-v1: 100 checked task pairs across five alternating trials. Both paths read and compare the complete result from the local fixture.",
  },
  "Warm p95": {
    reify: catalog.reify.p95,
    browser: catalog.chromium.p95,
    max: 4,
    scale: "4 ms",
    note: "Nearest-rank p95 of the same warm samples. Each successful call performs exactly one upstream request; Cache-Control: no-store.",
  },
  "Cold p50": {
    reify: reifyBenchmarks.catalog.cold.reify.p50,
    browser: reifyBenchmarks.catalog.cold.chromium.p50,
    max: 700,
    scale: "700 ms",
    note: "catalog-v1 cold readiness. Reify includes discovery, synthesis, and mount. Chromium includes launch, navigation, and verified DOM readiness. These operations do different work; no cold speed ratio is inferred.",
  },
  "Cold p95": {
    reify: reifyBenchmarks.catalog.cold.reify.p95,
    browser: reifyBenchmarks.catalog.cold.chromium.p95,
    max: 700,
    scale: "700 ms",
    note: "Nearest-rank cold p95 is the maximum of five cold samples per side. This sample count does not establish a stable tail. The two cold paths do different work.",
  },
};
type Observation = keyof typeof observations;
const options: Observation[] = ["Warm p50", "Warm p95", "Cold p50", "Cold p95"];
const command = [
  "cargo build --release -p reify-cli --offline",
  "for suite in catalog multi-app corpus; do",
  '  ./target/release/reify bench --suite "$suite" --iterations 5 --warm-calls 20 --pace-ms 100 --format json --output-dir "/tmp/reify-bench-${suite}"',
  "done",
].join("\n");

export function LatencyBench() {
  const [selected, setSelected] = useState<Observation>("Warm p50");
  const id = useId();
  const panelId = `${id}-bench`;
  const current = observations[selected];

  return (
    <div className="latency-bench">
      <h3>Cached large-document formatting.</h3>
      <p className="bench-context">
        December 11, 2026. {reifyRuntime.pairs} alternating pairs completed{" "}
        {reifyRuntime.scoredCalls.toLocaleString("en-US")} scored useful calls
        with {reifyRuntime.errors} errors: {reifyRuntime.mixedCalls.toLocaleString("en-US")} mixed
        calls and {reifyRuntime.cachedCalls.toLocaleString("en-US")} cached
        large-document calls. JSON and SSE are both represented.
      </p>
      <div
        className="table-scroll"
        role="region"
        aria-label="December 11 cached large-document measurements"
        tabIndex={0}
      >
        <table className="[&_th]:border-0 [&_td]:border-0">
          <thead>
            <tr>
              <th scope="col">Cached large documents</th>
              <th scope="col">Current baseline</th>
              <th scope="col">Formatting candidate</th>
              <th scope="col">Reduction</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Median gateway CPU (ms/call)</th>
              <td>{reifyRuntime.cached.cpu.baseline.toFixed(3)}</td>
              <td>{reifyRuntime.cached.cpu.candidate.toFixed(3)}</td>
              <td>{reifyRuntime.cached.cpu.reductionPercent.toFixed(1)}%</td>
            </tr>
            <tr>
              <th scope="row">Pooled complete-call p50 (ms)</th>
              <td>{reifyRuntime.cached.pooledP50.baseline.toFixed(3)}</td>
              <td>{reifyRuntime.cached.pooledP50.candidate.toFixed(3)}</td>
              <td>{reifyRuntime.cached.pooledP50.reductionPercent.toFixed(1)}%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="note">
        Both frozen builds identify as v0.2.9. This compares the current
        baseline with a formatting optimization. The gains apply to cached
        large documents on the synthetic workload. Mixed throughput remained
        admission-limited; no production speedup was demonstrated.
      </p>
      <p className="note">
        Two original mixed-stratum regression guard signals remain in the
        report. A separate {reifyRuntime.pacedControlCalls.toLocaleString("en-US")}-call
        paced investigation found no material measured regression on those
        paths. It is excluded from the scored sample. <a href={reifyRuntime.report}>
          Read the runtime report and evidence
        </a>.
      </p>
      <div className="inspector-heading">
        <code>reify bench</code>
        <span>{reifyBenchmarks.date} / code {reifyBenchmarks.codeRevision}</span>
      </div>
      <IntegrationTabs
        options={options}
        value={selected}
        onChange={setSelected}
        panelId={panelId}
        label="Latency measurement"
      />
      <div
        className="bench-panel"
        role="tabpanel"
        id={panelId}
        aria-labelledby={`${panelId}-tab-${options.indexOf(selected)}`}
        tabIndex={0}
      >
        <div className="bench-scale" aria-hidden="true">
          <span>0 ms</span>
          <span>{current.scale}</span>
        </div>
        <div className="bench-rows" aria-live="polite" aria-atomic="true">
          {[
            {
              name: "Reify / loopback HTTP MCP",
              value: current.reify,
              kind: "reify",
            },
            {
              name: "Scripted Chromium / DOM",
              value: current.browser,
              kind: "browser",
            },
          ].map((row) => (
            <div className="bench-row" key={row.kind}>
              <div className="bench-row-label">
                <span>{row.name}</span>
                <strong>
                  {row.value.toFixed(3)} <span>ms</span>
                </strong>
              </div>
              <div className="bench-track" aria-hidden="true">
                <span
                  className={row.kind}
                  style={{ width: `${(row.value / current.max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="bench-context">{current.note}</p>
      </div>
      <div className="bench-run-facts">
        <span>
          <strong>{reifyBenchmarks.checkedPairs}/900</strong> task pairs with output parity
        </span>
        <span>
          <strong>{reifyBenchmarks.unexpectedErrors}</strong> unexpected errors
        </span>
        <span>
          <strong>Fat LTO</strong> release binary
        </span>
        <span>
          <strong>5</strong> alternating fixture trials
        </span>
      </div>
      <p className="note">
        Five alternating trials and twenty warm tasks per fixture per trial.
        Pacing is 100 ms outside timing. Chrome/156.0.8078.4, Linux x86-64,
        16 logical CPUs. Output parity measures local fixture results. The
        earlier paper&apos;s 98.4% schema reduction and 92.5% task completion
        describe a separate 20-app evaluation.
      </p>
      {reifyBenchmarks.suites.map((suite) => (
        <div
          className="table-scroll"
          role="region"
          aria-label={`${suite.name} warm latency`}
          tabIndex={0}
          key={suite.name}
        >
          <table className="[&_th]:border-0 [&_td]:border-0">
            <caption>
              {suite.name}: {suite.pairs} checked pairs, 100% output parity
            </caption>
            <thead>
              <tr>
                <th scope="col">Fixture</th>
                <th scope="col">Reify p50 / p95 (ms)</th>
                <th scope="col">Chromium p50 / p95 (ms)</th>
                {suite.name === "multi-app-v1" && <th scope="col">Round trips, Reify / DOM</th>}
              </tr>
            </thead>
            <tbody>
              {reifyBenchmarks.warm.filter((row) => row.suite === suite.name).map((row) => (
                <tr key={row.fixture}>
                  <th scope="row">{row.fixture}</th>
                  <td>{row.reify.p50.toFixed(3)} / {row.reify.p95.toFixed(3)}</td>
                  <td>{row.chromium.p50.toFixed(3)} / {row.chromium.p95.toFixed(3)}</td>
                  {row.roundTrips && <td>{row.roundTrips.reify} / {row.roundTrips.chromium}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <p className="note">
        tracker-v1 exercises GraphQL, booking-v1 a multi-step REST workflow,
        and docs-v1 static HTML with XOR email extraction. corpus-v1 checks
        SSR hydration, cookie and CSRF propagation, passive drift recovery,
        and SSE delivery. Its deliberate 404 checks recovery.
      </p>
      <div className="bench-micro">
        <div>
          <strong>4.15 µs</strong>
          <span>Earlier paper&apos;s router dispatch</span>
          <small>
            In-process microbenchmark. Excludes sockets, upstream calls,
            and retries.
          </small>
        </div>
        <div>
          <strong>9.0 µs</strong>
          <span>Earlier paper&apos;s profile mount</span>
          <small>
            25 services. Excludes process startup and upstream tool calls.
          </small>
        </div>
        <div>
          <strong>58.2×</strong>
          <span>Paper-reported optimization</span>
          <small>
            Separate audit: 342.3 → 5.9 µs across five runs. A different
            aggregate from the 4.15 µs sample.
          </small>
        </div>
      </div>
      <details className="bench-reproduce">
        <summary>Reproduce the local evaluation</summary>
        <div className="code-block">
          <Copy value={command} />
          <pre>{command}</pre>
        </div>
        <p className="note">
          Run from a Reify checkout with Rust and Chromium installed. Offline
          builds require cached dependencies. Use new output directories.
          Each suite&apos;s JSON and Markdown reports describe the same run.
        </p>
        <div
          className="table-scroll"
          role="region"
          aria-label="Benchmark context and input classification"
          tabIndex={0}
        >
          <table>
            <caption>
              catalog-v1 discovery context and repeated held-out classification
            </caption>
            <thead>
              <tr>
                <th scope="col">Measurement</th>
                <th scope="col">Reify</th>
                <th scope="col">Chromium</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Discovery context (cl100k_base tokens)</th>
                <td>{reifyBenchmarks.catalog.discoveryTokens.reify}</td>
                <td>{reifyBenchmarks.catalog.discoveryTokens.chromium}</td>
              </tr>
              <tr>
                <th scope="row">Input classification</th>
                <td>100.0% (100/100)</td>
                <td>100.0% (100/100)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="note">
          Classification repeats the held-out cases across trials. It is
          separate from the 100 timed catalog task pairs. Context counts use
          cl100k_base on different retained representations, not complete
          agent token usage. These local suites exclude model inference,
          screenshots, WAN, and QUIC speedup measurements. Upstream release
          verification and binding checks were not rerun by this website.
        </p>
      </details>
      <div className="bench-sources">
        <Link href="/research/reify/benchmarks">
          Benchmark method and evidence
        </Link>
        <Link href="/research/reify/performance">
          In-process performance audit
        </Link>
      </div>
    </div>
  );
}
