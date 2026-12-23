import Link from "next/link";
import { Copy } from "@/components/copy";
import { AuditMeasurements } from "@/components/reify-measurements";
import { reifyAudit } from "@/lib/reify-audit";
import { pageMetadata } from "@/lib/seo";
import "../measurements.css";

export const metadata = pageMetadata({
  title: "Reify performance audit and router measurements",
  description:
    "Inspect five historical alternating router run pairs, 50,000 successful timed requests, and the preparation changes behind the 342.3 to 5.9 microsecond median of run averages.",
  path: "/research/reify/performance",
});

const command = [
  "cargo run --release -p reify-server --example hot_paths -- 5000",
  "REIFY_PROFILE=1 cargo run --release -p reify-server --example hot_paths -- 1000",
].join("\n");

export default function PerformancePage() {
  return (
    <article className="measurement-page page-width">
      <div className="measurement-intro">
        <h1>
          Router <em>audit</em>
        </h1>
        <p>
          Reify used to rebuild tool definitions on every call. We tested how
          much time the router saved by building them once and reusing them
          across 50,000 requests.
        </p>
        <div className="link-pair">
          <Link href="/research/reify/benchmarks">December 13 benchmarks</Link>
          <Link href="/systems/reify#bench">Reify setup and results</Link>
        </div>
      </div>
      <section className="measurement-section" aria-labelledby="run-title">
        <div className="measurement-copy">
          <h2 id="run-title">Compare the five runs</h2>
          <p>
            The fixture includes request parsing, routing, mount lookup,
            serialization, and collecting the complete body. Each side runs{" "}
            {reifyAudit.requestsPerRun.toLocaleString("en-US")} requests per run
            at concurrency one.
          </p>
          <a className="measurement-link" href={reifyAudit.source}>
            Read the audit source
          </a>
        </div>
        <AuditMeasurements />
      </section>
      <section
        className="measurement-scope"
        aria-label="Historical audit result and boundary"
      >
        <div>
          <h3>342.3 to 5.9 µs</h3>
          <p>
            The median of five run averages fell by a factor of about 58 in this
            warm router test. All 50,000 timed requests succeeded. Definition
            JSON was byte-identical across the two builds, at{" "}
            {reifyAudit.definitionBytes.toLocaleString("en-US")} bytes.
          </p>
        </div>
        <div>
          <h3>What the test excludes</h3>
          <p>
            Compilation, insertion, and the first request are excluded. This
            fixture has no sockets, browser startup, upstream I/O, or retries.
            It does not establish production latency, concurrent throughput, or
            live-site capture speed.
          </p>
        </div>
      </section>

      <section
        className="measurement-article-section"
        aria-labelledby="preparation-title"
      >
        <h2 id="preparation-title">What Reify prepares in advance</h2>
        <p>
          The audit covers the six-crate workspace as it existed at the time.
          Repeated work moves to compilation or cache installation. Protocol
          validation, credential scope, resource bounds, and process cleanup
          stay enforced.
        </p>
        <div className="measurement-areas">
          {reifyAudit.areas.map((area) => (
            <div key={area.name}>
              <h3>{area.name}</h3>
              <p>{area.description}</p>
            </div>
          ))}
        </div>
        <p>
          <code>ServerStore::prepared</code> ties derived data to the exact{" "}
          <code>Arc&lt;CachedApp&gt;</code> generation. Healing installs a
          complete replacement. Running calls finish against their original
          snapshot, and newer writes or invalidations prevent stale healers from
          restoring old state. Prepared renderers retain no invocation
          arguments.
        </p>
        <p>
          Preparation retains validators, plans, and one compact JSON copy per
          definition. Old generations live while readers hold snapshots. The
          store uses short Tokio locks. It is not a lock-free algorithm.
        </p>
      </section>

      <section
        className="measurement-article-section"
        aria-labelledby="runs-title"
      >
        <h2 id="runs-title">Run averages</h2>
        <p>
          The actual in-process Axum router serves a synthesized POST tool with
          64 nested body fields plus the root meta-tool. Optimized release
          builds ran on Linux x86-64 with Rust and Cargo 1.99.1. The host
          exposed 16 CPUs, with load averages near 2.2 before comparison.
        </p>
        <div
          className="measurement-table-scroll measurement-tables"
          role="region"
          tabIndex={0}
          aria-label="Five alternating historical router run pairs"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Run</th>
                <th scope="col">Before, ns/request</th>
                <th scope="col">Prepared, ns/request</th>
              </tr>
            </thead>
            <tbody>
              {reifyAudit.runs.map((run) => (
                <tr key={run.run}>
                  <th scope="row">{run.run}</th>
                  <td>{run.before.toLocaleString("en-US")}</td>
                  <td>{run.after.toLocaleString("en-US")}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Median of run averages</th>
                <td>{reifyAudit.median.before.toLocaleString("en-US")}</td>
                <td>{reifyAudit.median.after.toLocaleString("en-US")}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Alternating order reduces shared-host noise. Each first and last
          response was parsed and checked for both tools and every body field.
          The source does not provide a measurement date, so this audit remains
          labeled historical.
        </p>
        <p>
          A separate diagnostic run measured baseline definition validation,
          materialization, and serialization at 111.8 µs per request, around 45%
          of that diagnostic run&apos;s 250.9 µs route time. No CPU sampling
          profiler was available. This component timing supports the explanation
          but does not measure allocation counts.
        </p>
      </section>

      <section
        className="measurement-article-section"
        aria-labelledby="correctness-title"
      >
        <h2 id="correctness-title">Correctness and limitations</h2>
        <p>
          The historical audit added nine regression tests covering owned
          projections, Unicode normalization, prepared rendering, filtered CDP
          parsing, captured payload ownership, cache replacement, validation
          before dispatch, and exact-host credential snapshots. Existing expiry,
          generation-race, healing, and process-reaping checks remained.
        </p>
        <p>
          No browser pooling, speculative mutation retries, shorter observation
          windows, unbounded buffers, or unmeasured HTTP pool tuning was added.
          Expiry pruning still scans cache entries at insertion, and mount
          tokens remain for the server lifetime. Large-cardinality write
          contention and capacity policy need their own measurements.
        </p>
        <p>
          This fixture does not replace socket integration tests. The historical
          source records six TCP tests blocked in that environment. Later
          workspace verification and the December 11 runtime study are separate
          records.
        </p>
        <Link className="measurement-link" href="/research/reify/benchmarks">
          Read the dated runtime and fixture studies
        </Link>
      </section>

      <section
        className="measurement-article-section"
        aria-labelledby="reproduce-title"
      >
        <h2 id="reproduce-title">Reproduce the route</h2>
        <p>
          Run the release example from a Reify checkout. It exercises the
          current implementation. Reproducing the historical comparison also
          requires the original baseline sources and executable.
        </p>
        <div className="measurement-command router-command">
          <Copy value={command} />
          <pre>{command}</pre>
        </div>
        <p>
          <code>REIFY_DEFINITION_OUT=/path/to/tools.json</code> saves canonical
          definitions outside the timed region for comparison across builds. The
          audit&apos;s original temporary paths are historical receipts, not
          permanent artifact storage.
        </p>
        <a className="measurement-link" href={reifyAudit.source}>
          Read the complete historical audit
        </a>
      </section>
      <div className="measurement-footer">
        <Link className="measurement-link" href="/research/reify/benchmarks">
          Read the December 13 benchmarks
        </Link>
        <Link className="measurement-link" href="/research/reify">
          Back to the research paper
        </Link>
      </div>
    </article>
  );
}
