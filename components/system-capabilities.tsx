import { reifyMetrics, reifyRelease } from "@/lib/research";

const capabilities = [
  {
    title: "Automatic REST workflows.",
    label: "Workflow macros",
    text: "Adjacent successful REST exchanges become workflow_* tools when response values recur in related request fields. Bounded ExecutionSpec chains execute sequentially with one deadline and partial-progress results. Earlier writes cannot be rolled back.",
  },
  {
    title: "Bounded, pooled transport.",
    label: "reify-transport",
    text: "Pooled HTTP/3, replay-safe QUIC 0-RTT for eligible anonymous reads, dual-stack Happy Eyeballs, and UDP-blackhole fallback. HTTP-aware concurrent SWR caching and adaptive circuit breaking keep the gateway resilient.",
  },
  {
    title: "Browser credentials and upstream content.",
    label: "Isolation & observability",
    text: "The Chrome companion explicitly shares host-scoped browser credentials through reify-bridge. Tenant isolation uses --tenant-tokens and X-Reify-Tenant. <untrusted-upstream-content> delimiters distinguish upstream text from agent instructions. Opt-in OTLP and Prometheus expose operations.",
  },
  {
    title: "Eight Rust crates and three binding crates.",
    label: "Profiles & distribution",
    text: "The native engine includes 25 embedded profiles with 39 read operations. Python uses PyO3 abi3; Node uses napi-rs with generated TypeScript declarations. Shared bindings call the Rust compiler and transport in-process. Signed community profiles require configured trust.",
  },
];

export function SystemCapabilities() {
  return (
    <div className="system-capabilities">
      {capabilities.map((item) => (
        <article key={item.label}>
          <span className="mono muted">{item.label}</span>
          <div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        </article>
      ))}
      <div className="capabilities-foot">
        <p>
          Version {reifyRelease.version} binding verification passed 29 Rust
          tests, 16 installed Python wheel tests, 16 source-rebuild tests, and
          15 installed Node tests. All nine Chromium contract scenarios and
          five separate hydration, credential and tenant checks passed.{" "}
          <a href={reifyRelease.workflow}>Linux, macOS and Windows release CI passed</a>.
        </p>
        <span className="mono">
          {reifyMetrics.verification.tests.toLocaleString("en-US")} passing Rust tests /{" "}
          {reifyMetrics.verification.failed} failed
          <br />
          <span className="muted">
            {reifyMetrics.verification.ignored} ignored, not run / {reifyMetrics.verification.date}
          </span>
          <br />
          <a href={reifyMetrics.verification.source}>Verification receipt</a>
        </span>
      </div>
    </div>
  );
}
