import Link from "next/link";
import { Copy } from "@/components/copy";
import { CacheComparison } from "@/components/cache-comparison";
import { LatencyBench } from "@/components/latency-bench";
import {
  cpuSaving,
  cacheCalls,
  study,
  resultsPath,
  mixedCalls,
  publicScores,
  specScores,
} from "@/lib/reify-results";
import { RuntimeMeasurements } from "@/components/reify-measurements";
import { reifyBenchmarks, reifyRuntime } from "@/lib/research";
import { pageMetadata } from "@/lib/seo";
import "../measurements.css";

export const metadata = pageMetadata({
  title: "Reify benchmarks for cache hits, browser tasks and API discovery",
  description:
    "Compare five pairs of Reify runs for CPU time, latency and peak memory. Check 900 tasks against Chromium and see the public sites that failed on December 13.",
  path: "/research/reify/benchmarks",
});

const source =
  "https://github.com/qvost/shaligram-labs/blob/main/public/research/reify/benchmarks.md";
const command = [
  "cargo build --release -p reify-cli --offline",
  "for suite in catalog multi-app corpus; do",
  '  ./target/release/reify bench --suite "$suite" --iterations 5 --warm-calls 20 --pace-ms 100 --format json --output-dir "/tmp/reify-bench-${suite}"',
  "done",
].join("\n");

export default function BenchmarksPage() {
  return (
    <article className="measurement-page page-width">
      <div className="results">
        <h1>
          Reify <em>benchmarks</em>
        </h1>
        <p>
          Gateway CPU time fell {cpuSaving}% on fresh, full document cache hits
          in the build that reuses Markdown. We ran five pairs of tests with{" "}
          {study.cached.callsPerRun.toLocaleString("en-US")} calls per build in
          each pair.
        </p>
        <CacheComparison />
      </div>
      <nav className="measurement-navigation" aria-label="Reify measurements">
        <a href="#discovery-results">Discovery</a>
        <a href="#warm-results">Local fixtures</a>
        <a href="#cached-title">December 11</a>
        <a href="#fixture-results">November 30</a>
        <Link href="/research/reify/performance">Router audit</Link>
      </nav>
      <section className="measurement-article-section">
        <h2>What changed on December 13</h2>
        <p>
          Reify now stores Markdown with each cached document. When a caller
          asks for the complete document again, Reify can return that text
          without formatting it again. Section requests and browser-rendered
          reads take the usual path.
        </p>
        <div className="measurement-scope">
          <div>
            <h3>Original build</h3>
            <p>
              We compared the December 12 executable with revision{" "}
              <code>{study.source.slice(0, 8)}</code>. Other changes separate
              the builds. Median CPU time per call fell from 0.345 to 0.095 ms.
              Median run p50 fell from 0.696 to 0.405 ms. Median run p95 fell
              from 0.979 to 0.584 ms, though pair 3 rose from 0.963 to 1.132 ms.
            </p>
          </div>
          <div>
            <h3>Reuse disabled</h3>
            <p>
              We repeated the experiment with the same source and lockfile,
              changing only Markdown reuse. Median CPU time per call fell from
              0.545 to 0.105 ms. Sampled peak memory rose from 23.109 to 25.609
              MiB. A fixed cache budget can hold fewer documents when it also
              stores Markdown.
            </p>
          </div>
        </div>
        <p>
          Each experiment completed {cacheCalls.toLocaleString("en-US")} calls
          without errors. Two tenants requested the same{" "}
          {study.cached.documentBytes.toLocaleString("en-US")}-byte document,
          split evenly between JSON and SSE. Each result matched a reference
          read with caching disabled. The gateway sent no new upstream requests
          during timing.
        </p>
        <p>
          The chart shows the median of five run values for each build. Each
          latency percentile comes from the nearest index to{" "}
          <code>p × (n − 1)</code> in the sorted run, rounding ties up. We
          alternated build order. Workstation load varied between experiments.
        </p>
        <p>
          Only the new build ran the {mixedCalls.toLocaleString("en-US")} mixed
          calls. It returned the expected result for 400 calls at each
          concurrency level of 1, 8 and 32. These checks give no estimate of a
          production throughput gain.
        </p>
        <div className="link-pair">
          <a href={resultsPath} download>
            Download runs and hashes (JSON)
          </a>
          <Link href="/research/reify">Read the paper</Link>
        </div>
      </section>
      <section className="measurement-article-section" id="discovery-results">
        <h2>API discovery and public sites</h2>
        <div className="measurement-scope">
          <div>
            <h3>Without a browser</h3>
            <p>
              OpenAPI discovery improved from {specScores[0]} to {specScores[1]}
              . The tests used direct and linked JSON specifications with
              scalar, nullable, union and array filters. They checked the
              generated tools, requests and returned data with Chromium
              unavailable.
            </p>
          </div>
          <div>
            <h3>On public sites</h3>
            <p>
              The score fell from {publicScores[0]} to {publicScores[1]}. Both
              builds saw a cross-host POST on Algolia where the test required a
              same-host GET. GitHub denied access to the new build and then
              blocked both builds in separate follow-ups. We kept the original
              scores.
            </p>
          </div>
        </div>
        <p>
          The December 13 workspace recorded{" "}
          {study.workspace.passed.toLocaleString("en-US")} Rust tests passed,{" "}
          {study.workspace.failed} failed and {study.workspace.ignored} ignored.
          All {study.chromiumChecks} separate Chromium checks passed. Claude
          Code 2.1.319, OpenCode 2.2.7 with native tools and Codex CLI 0.177.4
          each completed setup, a useful call and an expected error with
          deterministic local providers.
        </p>
      </section>
      <section className="measurement-article-section" id="warm-results">
        <h2>December 13 local fixtures</h2>
        <LatencyBench inReport />
      </section>
      <section className="measurement-section" aria-labelledby="cached-title">
        <div className="measurement-copy">
          <h2 id="cached-title">December 11 formatting study</h2>
          <p>
            Both builds reported v0.2.9. We tested a formatting change across{" "}
            {reifyRuntime.scoredCalls.toLocaleString("en-US")} calls. All
            returned the expected content. This study pools latency samples
            across runs.
          </p>
          <a className="measurement-link" href={reifyRuntime.report}>
            Read the report and evidence
          </a>
        </div>
        <RuntimeMeasurements />
      </section>
      <section
        className="measurement-scope"
        aria-label="December 11 measurement scope"
      >
        <div>
          <h3>Scored calls</h3>
          <p>
            12,000 mixed calls and 20,000 cached large-document calls. A
            separate 2,000-call paced investigation is excluded from the scored
            sample.
          </p>
        </div>
        <div>
          <h3>Limits</h3>
          <p>
            Two groups of mixed calls triggered regression warnings. A paced
            follow-up found no material slowdown on those paths. We kept the
            original scores. The study did not establish a throughput gain.
          </p>
        </div>
      </section>

      <section
        className="measurement-article-section"
        id="fixture-results"
        aria-labelledby="fixture-title"
      >
        <h2 id="fixture-title">November 30 fixture results</h2>
        <p>
          The earlier <code>reify bench</code> evaluation compares production
          loopback HTTP MCP calls with scripted Chromium form submission. Code
          revision <code>{reifyBenchmarks.codeRevision}</code> completed{" "}
          {reifyBenchmarks.checkedPairs} task pairs with 100% output parity and
          zero unexpected errors. These results belong to controlled local
          fixtures.
        </p>
        <div className="measurement-tables">
          {reifyBenchmarks.suites.map((suite) => (
            <div
              className="measurement-table-scroll"
              role="region"
              tabIndex={0}
              aria-label={`${suite.name} results`}
              key={suite.name}
            >
              <table>
                <caption>
                  {suite.name}, {suite.pairs} checked pairs
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Fixture</th>
                    <th scope="col">Reify p50 / p95, ms</th>
                    <th scope="col">Chromium p50 / p95, ms</th>
                    {suite.name === "multi-app-v1" && (
                      <th scope="col">Round trips, Reify / DOM</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {reifyBenchmarks.warm
                    .filter((row) => row.suite === suite.name)
                    .map((row) => (
                      <tr key={row.fixture}>
                        <th scope="row">{row.fixture}</th>
                        <td className="measurement-number">
                          {row.reify.p50.toFixed(3)} /{" "}
                          {row.reify.p95.toFixed(3)}
                        </td>
                        <td className="measurement-number">
                          {row.chromium.p50.toFixed(3)} /{" "}
                          {row.chromium.p95.toFixed(3)}
                        </td>
                        {row.roundTrips && (
                          <td>
                            {row.roundTrips.reify} / {row.roundTrips.chromium}
                          </td>
                        )}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
        <p>
          Five alternating trials use twenty warm tasks per fixture per trial,
          with 100 ms pacing outside timing. Chrome/156.0.8078.4 ran on Linux
          x86-64 with 16 logical CPUs. Percentiles use nearest rank.
        </p>
        <p>
          The multi-app suite exercises GraphQL, a sequential REST workflow, and
          static document extraction. The corpus suite checks SSR hydration,
          cookie and CSRF propagation, passive drift recovery, and SSE delivery.
          Its deliberate 404 tests recovery.
        </p>
        <a className="measurement-link" href={source}>
          Read the dated runs and full method
        </a>
      </section>

      <section
        className="measurement-article-section"
        aria-labelledby="method-title"
      >
        <h2 id="method-title">What each timer includes</h2>
        <div className="measurement-scope measurement-method">
          <div>
            <h3>Reify over HTTP MCP.</h3>
            <p>
              Cold readiness includes live capture, synthesis, and mount through
              a completed bootstrap response. Warm calls include schema
              validation, production cache and transport behavior, the full
              content read, and exact result comparison.
            </p>
          </div>
          <div>
            <h3>Chromium through the DOM.</h3>
            <p>
              Cold readiness includes launch, CDP attachment, navigation, and
              verified DOM results. Warm tasks fill the real form, submit it,
              await fetch and rendering, extract every row, and check equality.
            </p>
          </div>
          <div>
            <h3>Checks on each result</h3>
            <p>
              Timed catalog calls use unique queries and Cache-Control:
              no-store. Success requires the full expected response and exactly
              one successful upstream call. JSON retains result hashes, byte
              counts, trial order, and raw samples. Missing work, timeouts,
              extra requests, and cleanup failures fail the run.
            </p>
          </div>
          <div>
            <h3>Excluded from timing</h3>
            <p>
              Fixture setup, server binding, listing, tokenization, schema
              scoring, report writing, and physical teardown are outside latency
              timing. Cold paths perform different work. Neither these fixtures
              nor the in-process audit measures arbitrary autonomous tasks,
              model inference, screenshots, WAN, or QUIC speedups.
            </p>
          </div>
        </div>
      </section>

      <section
        className="measurement-article-section"
        aria-labelledby="cold-title"
      >
        <h2 id="cold-title">November 30 startup and context</h2>
        <div
          className="measurement-table-scroll measurement-tables"
          role="region"
          tabIndex={0}
          aria-label="November 30 catalog readiness and context"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">catalog-v1</th>
                <th scope="col">Reify</th>
                <th scope="col">Chromium</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Cold p50 / p95, ms</th>
                <td>
                  {reifyBenchmarks.catalog.cold.reify.p50.toFixed(3)} /{" "}
                  {reifyBenchmarks.catalog.cold.reify.p95.toFixed(3)}
                </td>
                <td>
                  {reifyBenchmarks.catalog.cold.chromium.p50.toFixed(3)} /{" "}
                  {reifyBenchmarks.catalog.cold.chromium.p95.toFixed(3)}
                </td>
              </tr>
              <tr>
                <th scope="row">Discovery context, cl100k_base tokens</th>
                <td>{reifyBenchmarks.catalog.discoveryTokens.reify}</td>
                <td>{reifyBenchmarks.catalog.discoveryTokens.chromium}</td>
              </tr>
              <tr>
                <th scope="row">Repeated held-out input classification</th>
                <td>100 / 100</td>
                <td>100 / 100</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          No cold speed ratio is inferred. Five cold samples per side make cold
          p95 the maximum, not a stable tail estimate. Fresh stores and browser
          profiles do not imply cold OS caches or a fresh executable.
        </p>
        <p>
          Context counts compare compact tools/list JSON with rendered HTML
          after script, style, and noscript removal. They describe different
          retained representations, not a complete agent bill. Classification
          repeats twenty held-out cases over five trials. It does not add one
          hundred independent schema cases.
        </p>
      </section>

      <section
        className="measurement-article-section"
        aria-labelledby="reproduce-title"
      >
        <h2 id="reproduce-title">Reproduce the fixture evaluation</h2>
        <p>
          Run from a Reify checkout with Rust and Chromium installed. Offline
          builds require cached locked dependencies. Each output directory must
          be new and its parent must exist. JSON and Markdown reports describe
          the same run.
        </p>
        <div className="measurement-command">
          <Copy value={command} />
          <pre>{command}</pre>
        </div>
        <p>
          Record the command, host, Chromium version, source revision, and
          binary hash. The November 30 Fat LTO binary was 24,216,304 bytes, with
          SHA-256{" "}
          <code className="[overflow-wrap:anywhere]">
            08444f1d739ce4570f58a1e447d5cef940c58edc240534c98f2c198a7836396f
          </code>
          . Unset companion credentials and verbose logging before fixture runs,
          as described in the source method.
        </p>
        <details>
          <summary>Earlier evaluations and verification</summary>
          <p>
            The source retains earlier November runs and their commands,
            including slower cold mounts and incomplete input classification.
            The live-site matrix is separate from the local suites. The earlier
            paper&apos;s 98.4% schema-token reduction and 92.5% task completion
            belong to its author-reported 20-app evaluation.
          </p>
          <p>
            The December 11 workspace receipts report 1,319 passed tests, zero
            failures, and 34 ignored opt-in tests. Clippy and formatting passed.
            The ignored tests were not executed. This website does not rerun
            those Rust checks or the benchmark campaigns.
          </p>
          <a className="measurement-link" href={source}>
            Browse the historical benchmark source
          </a>
        </details>
      </section>
      <div className="measurement-footer">
        <Link className="measurement-link" href="/research/reify/performance">
          Read the performance audit
        </Link>
        <Link className="measurement-link" href="/research/reify">
          Back to the research paper
        </Link>
      </div>
    </article>
  );
}
