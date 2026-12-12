import Link from "next/link";
import { Copy } from "@/components/copy";
import { ReifyMeasurementArt } from "@/components/reify-measurement-art";
import { RuntimeMeasurements } from "@/components/reify-measurements";
import { reifyBenchmarks, reifyRuntime } from "@/lib/research";
import { pageMetadata } from "@/lib/seo";
import "../measurements.css";

export const metadata = pageMetadata({
  title: "Reify benchmarks and measurement scope",
  description: "Dated Reify measurements, from 32,000 complete useful calls in the December 11 runtime study to 900 checked local fixture pairs on November 30. Read the method, boundaries, and evidence.",
  path: "/research/reify/benchmarks",
});

const source = "https://github.com/qvost/shaligram-labs/blob/main/public/research/reify/benchmarks.md";
const command = [
  "cargo build --release -p reify-cli --offline",
  "for suite in catalog multi-app corpus; do",
  '  ./target/release/reify bench --suite "$suite" --iterations 5 --warm-calls 20 --pace-ms 100 --format json --output-dir "/tmp/reify-bench-${suite}"',
  "done",
].join("\n");

export default function BenchmarksPage() {
  return (
    <article className="measurement-page page-width">
      <Link className="measurement-back" href="/systems/reify#bench">← Reify</Link>
      <nav className="measurement-navigation" aria-label="Reify measurements">
        <Link href="/research/reify/benchmarks" aria-current="page">Benchmarks</Link>
        <Link href="/research/reify/performance">Performance audit</Link>
      </nav>
      <div className="measurement-intro">
        <h1 data-motion-title>Benchmarks.</h1>
        <div>
          <p>{reifyRuntime.scoredCalls.toLocaleString("en-US")} complete useful calls. Zero errors. The December 11 study measures a formatting optimization across mixed and cached-document workloads.</p>
          <p className="measurement-date">Five alternating pairs · JSON and SSE · December 11, 2026</p>
        </div>
      </div>
      <ReifyMeasurementArt kind="benchmark" />
      <section className="measurement-section" aria-labelledby="cached-title">
        <div className="measurement-copy">
          <h2 id="cached-title">Less work to format the same document.</h2>
          <p>Both frozen builds identify as v0.2.9. The comparison uses the current baseline and a formatting candidate on a synthetic cached large-document workload.</p>
          <a className="measurement-link" href={reifyRuntime.report}>Read the report and evidence</a>
        </div>
        <RuntimeMeasurements />
      </section>
      <section className="measurement-scope" aria-label="December 11 measurement scope">
        <div><h3>What was scored.</h3><p>12,000 mixed calls and 20,000 cached large-document calls. A separate 2,000-call paced investigation is excluded from the scored sample.</p></div>
        <div><h3>Where the result stops.</h3><p>No general mixed-throughput or production speedup was demonstrated. The report retains two original mixed-stratum regression guard signals. The paced investigation found no material measured regression on those paths and does not replace the original score.</p></div>
      </section>

      <section className="measurement-article-section" id="fixture-results" aria-labelledby="fixture-title">
        <h2 id="fixture-title">November 30 fixture results.</h2>
        <p>The earlier <code>reify bench</code> evaluation compares production loopback HTTP MCP calls with scripted Chromium form submission. Code revision <code>{reifyBenchmarks.codeRevision}</code> completed {reifyBenchmarks.checkedPairs} task pairs with 100% output parity and zero unexpected errors. These results belong to controlled local fixtures.</p>
        <div className="measurement-tables">
          {reifyBenchmarks.suites.map((suite) => (
            <div className="measurement-table-scroll" role="region" tabIndex={0} aria-label={`${suite.name} results`} key={suite.name}>
              <table>
                <caption>{suite.name}, {suite.pairs} checked pairs</caption>
                <thead><tr><th scope="col">Fixture</th><th scope="col">Reify p50 / p95, ms</th><th scope="col">Chromium p50 / p95, ms</th>{suite.name === "multi-app-v1" && <th scope="col">Round trips, Reify / DOM</th>}</tr></thead>
                <tbody>
                  {reifyBenchmarks.warm.filter((row) => row.suite === suite.name).map((row) => (
                    <tr key={row.fixture}>
                      <th scope="row">{row.fixture}</th>
                      <td className="measurement-number">{row.reify.p50.toFixed(3)} / {row.reify.p95.toFixed(3)}</td>
                      <td className="measurement-number">{row.chromium.p50.toFixed(3)} / {row.chromium.p95.toFixed(3)}</td>
                      {row.roundTrips && <td>{row.roundTrips.reify} / {row.roundTrips.chromium}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
        <p>Five alternating trials use twenty warm tasks per fixture per trial, with 100 ms pacing outside timing. Chrome/156.0.8078.4 ran on Linux x86-64 with 16 logical CPUs. Percentiles use nearest rank.</p>
        <p>The multi-app suite exercises GraphQL, a sequential REST workflow, and static document extraction. The corpus suite checks SSR hydration, cookie and CSRF propagation, passive drift recovery, and SSE delivery. Its deliberate 404 tests recovery.</p>
        <a className="measurement-link" href={source}>Read the dated runs and full method</a>
      </section>

      <section className="measurement-article-section" aria-labelledby="method-title">
        <h2 id="method-title">Complete work on both paths.</h2>
        <div className="measurement-scope measurement-method">
          <div><h3>Reify over HTTP MCP.</h3><p>Cold readiness includes live capture, synthesis, and mount through a completed bootstrap response. Warm calls include schema validation, production cache and transport behavior, the full content read, and exact result comparison.</p></div>
          <div><h3>Chromium through the DOM.</h3><p>Cold readiness includes launch, CDP attachment, navigation, and verified DOM results. Warm tasks fill the real form, submit it, await fetch and rendering, extract every row, and check equality.</p></div>
          <div><h3>Proof of work.</h3><p>Timed catalog calls use unique queries and Cache-Control: no-store. Success requires the full expected response and exactly one successful upstream call. JSON retains result hashes, byte counts, trial order, and raw samples. Missing work, timeouts, extra requests, and cleanup failures fail the run.</p></div>
          <div><h3>The timing boundary.</h3><p>Fixture setup, server binding, listing, tokenization, schema scoring, report writing, and physical teardown are outside latency timing. Cold paths perform different work. Neither these fixtures nor the in-process audit measures arbitrary autonomous tasks, model inference, screenshots, WAN, or QUIC speedups.</p></div>
        </div>
      </section>

      <section className="measurement-article-section" aria-labelledby="cold-title">
        <h2 id="cold-title">Cold readiness and context.</h2>
        <div className="measurement-table-scroll measurement-tables" role="region" tabIndex={0} aria-label="November 30 catalog readiness and context">
          <table>
            <thead><tr><th scope="col">catalog-v1</th><th scope="col">Reify</th><th scope="col">Chromium</th></tr></thead>
            <tbody>
              <tr><th scope="row">Cold p50 / p95, ms</th><td>{reifyBenchmarks.catalog.cold.reify.p50.toFixed(3)} / {reifyBenchmarks.catalog.cold.reify.p95.toFixed(3)}</td><td>{reifyBenchmarks.catalog.cold.chromium.p50.toFixed(3)} / {reifyBenchmarks.catalog.cold.chromium.p95.toFixed(3)}</td></tr>
              <tr><th scope="row">Discovery context, cl100k_base tokens</th><td>{reifyBenchmarks.catalog.discoveryTokens.reify}</td><td>{reifyBenchmarks.catalog.discoveryTokens.chromium}</td></tr>
              <tr><th scope="row">Repeated held-out input classification</th><td>100 / 100</td><td>100 / 100</td></tr>
            </tbody>
          </table>
        </div>
        <p>No cold speed ratio is inferred. Five cold samples per side make cold p95 the maximum, not a stable tail estimate. Fresh stores and browser profiles do not imply cold OS caches or a fresh executable.</p>
        <p>Context counts compare compact tools/list JSON with rendered HTML after script, style, and noscript removal. They describe different retained representations, not a complete agent bill. Classification repeats twenty held-out cases over five trials. It does not add one hundred independent schema cases.</p>
      </section>

      <section className="measurement-article-section" aria-labelledby="reproduce-title">
        <h2 id="reproduce-title">Reproduce the fixture evaluation.</h2>
        <p>Run from a Reify checkout with Rust and Chromium installed. Offline builds require cached locked dependencies. Each output directory must be new and its parent must exist. JSON and Markdown reports describe the same run.</p>
        <div className="measurement-command"><Copy value={command} /><pre>{command}</pre></div>
        <p>Record the command, host, Chromium version, source revision, and binary hash. The November 30 Fat LTO binary was 24,216,304 bytes, with SHA-256 <code className="[overflow-wrap:anywhere]">08444f1d739ce4570f58a1e447d5cef940c58edc240534c98f2c198a7836396f</code>. Unset companion credentials and verbose logging before fixture runs, as described in the source method.</p>
        <details>
          <summary>Earlier evaluations and verification</summary>
          <p>The source retains earlier November runs and their commands, including slower cold mounts and incomplete input classification. The live-site matrix is separate from the local suites. The earlier paper&apos;s 98.4% schema-token reduction and 92.5% task completion belong to its author-reported 20-app evaluation.</p>
          <p>The December 11 workspace receipts report 1,319 passed tests, zero failures, and 34 ignored opt-in tests. Clippy and formatting passed. The ignored tests were not executed. This website does not rerun those Rust checks or the benchmark campaigns.</p>
          <a className="measurement-link" href={source}>Browse the historical benchmark source</a>
        </details>
      </section>
      <div className="measurement-footer">
        <Link className="measurement-link" href="/research/reify/performance">Read the performance audit</Link>
        <Link className="measurement-link" href="/research/reify">Back to the research paper</Link>
      </div>
    </article>
  );
}
