"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { publicationPath, reify, reifyMetrics, reifyRelease, reifyRuntime } from "@/lib/research";
import { Copy } from "./copy";
import { Wire } from "./wire";
import { IntegrationTabs } from "./research-controls";
import { DiscoveryExplorer } from "./discovery-explorer";
import { ProtocolExplorer } from "./protocol-explorer";
import { LatencyBench } from "./latency-bench";
import { SystemCapabilities } from "./system-capabilities";
import { CompilationPipeline } from "./compilation-pipeline";

const nativeExamples = {
  CLI: {
    code: 'reify https://news.ycombinator.com "search stories"\nreify profiles\nreify watch --help',
    href: "crates/reify-cli",
    note: "Install the v0.2.10 CLI archive or build the tagged source, then mount a task or inspect available profiles and canary options.",
  },
  Rust: {
    code: 'use reify_core::domain::{AuthContext, Target};\nuse reify_synth::SynthEngine;\n\nlet target = Target::new("https://example.com", Some("read docs".into()))?;\nlet catalog = SynthEngine::new().synthesize(\n    &target, &[], &AuthContext::default(),\n)?;\n// No captures: semantic document tools. No network I/O.',
    href: "crates/reify-synth",
    note: "Use the workspace crates directly. Empty captures produce document tools; synthesis itself makes no upstream request.",
  },
  "Python (PyO3)": {
    code: 'import json\nimport reify\n\ncatalog = json.loads(reify.synthesize_json(\n    "https://example.com", "[]", "read docs"\n))\nprint(catalog["tools"])',
    href: "bindings/python",
    note: "Install the matching v0.2.10 abi3 wheel from GitHub Releases or build bindings/python. Compiler inputs and outputs are explicit UTF-8 JSON strings.",
  },
  "TypeScript (NAPI-RS)": {
    code: 'import { synthesizeJson } from "@shaligram/reify";\n\nconst catalogJson = synthesizeJson(\n  "https://example.com", "[]", "read docs"\n);\n// JSON string returned by the native Rust compiler.\nconsole.log(catalogJson);',
    href: "bindings/node",
    note: "Install the v0.2.10 native package for your platform from GitHub Releases or build bindings/node. It includes generated TypeScript declarations.",
  },
};
type Language = keyof typeof nativeExamples;
const languages: Language[] = [
  "CLI",
  "Rust",
  "Python (PyO3)",
  "TypeScript (NAPI-RS)",
];

const setup =
  "cargo install --locked --path crates/reify-cli\nreify --version\nreify serve";
const mount = 'reify https://news.ycombinator.com "search stories"';
const snippets = {
  "Claude Code": {
    code: "reify install --agent claude --local --dry-run\nreify install --agent claude --local",
    note: "Claude Code 2.1.319 passed bootstrap, a useful call and a controlled error using a local deterministic provider.",
  },
  Cursor: {
    code: "reify install --agent cursor --local --dry-run\nreify install --agent cursor --local",
    note: "The installer writes Cursor configuration. Its runtime was unavailable for release verification.",
  },
  Windsurf: {
    code: "reify install --agent windsurf --global --dry-run\nreify install --agent windsurf --global",
    note: "Windsurf requires user-scoped configuration. Its runtime was unavailable for release verification.",
  },
  OpenCode: {
    code: "reify install --agent opencode --local --dry-run\nreify install --agent opencode --local",
    note: "Set mcp.servers.reify.codemode to false in opencode.json. OpenCode 2.2.7 passed with native tools and a local deterministic provider. Default Code Mode remains unverified.",
  },
  Codex: {
    code: '# Add to ~/.codex/config.toml\n[mcp_servers.reify]\nurl = "http://127.0.0.1:8080/mcp"\nenabled_tools = ["reify", "reify_call"]',
    note: "Codex CLI 0.172.0 passed with manual HTTP MCP configuration and a local deterministic provider. The installer has no Codex target. Keep your normal tool approval policy.",
  },
};
const clients: Array<keyof typeof snippets> = [
  "Claude Code",
  "Cursor",
  "Windsurf",
  "OpenCode",
  "Codex",
];

const metrics = [
  {
    value: reifyRuntime.scoredCalls.toLocaleString("en-US"),
    label: "scored complete useful calls",
    context: "five alternating pairs / zero errors",
  },
  {
    value: `${reifyRuntime.cached.cpu.reductionPercent.toFixed(1)}%`,
    label: "less gateway CPU on cached large documents",
    context: "0.345 to 0.285 ms per call",
  },
  {
    value: reifyMetrics.verification.tests.toLocaleString("en-US"),
    label: "passing Rust workspace tests",
    context: `${reifyMetrics.verification.date} / ${reifyMetrics.verification.ignored} ignored`,
  },
];

export function Quickstart() {
  const [client, setClient] = useState<keyof typeof snippets>("Claude Code");
  const [language, setLanguage] = useState<Language>("CLI");
  const id = useId();
  const nativePanelId = `${id}-native`;
  const integrationPanelId = `${id}-integration`;

  return (
    <>
      <section className="system-hero page-width">
        <span className="section-kicker">Research system / Rust</span>
        <h1 className="reify-title" data-motion-title>
          REIFY
        </h1>
        <div className="system-intro">
          <h2 data-motion-title>
            <span>Compile websites</span>{" "}
            <span className="block">into typed tools.</span>
          </h2>
          <div>
            <p>
              Reify is an on-demand compiler for task-scoped MCP tools. It
              checks 25 embedded profiles with 39 read operations first. Live
              discovery compiles REST, OpenAPI, GraphQL, streaming, document,
              and multi-step workflow tools when there is no profile match.
            </p>
            <div className="link-pair">
              <Link className="button" href={publicationPath(reify)}>
                Read the paper
              </Link>
              {reify.source && (
                <a className="text-link" href={reifyRelease.url}>
                  Download v{reifyRelease.version}
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="metric-strip">
          {metrics.map(({ value, label, context }) => (
            <div key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
              <span>{context}</span>
            </div>
          ))}
        </div>
        <p className="note">
          December 11 synthetic JSON/SSE workload. Cached-document pooled
          complete-call p50 fell 12.0%. No mixed-throughput or production speedup
          was demonstrated. <a href={reifyRuntime.report}>Read the runtime report</a>.
        </p>
        <Wire compact />
      </section>
      <section className="system-section page-width" id="protocols">
        <div className="section-heading">
          <h2 data-motion-title>Supported protocols.</h2>
        </div>
        <ProtocolExplorer />
      </section>
      <section className="system-section page-width" id="discovery">
        <div className="section-heading">
          <h2 data-motion-title>Three tiers of discovery.</h2>
        </div>
        <DiscoveryExplorer />
      </section>
      <CompilationPipeline />
      <section className="system-section page-width" id="bench">
        <div className="section-heading">
          <h2 data-motion-title>Latency and measurement scope.</h2>
        </div>
        <LatencyBench />
      </section>
      <section className="system-section page-width" id="architecture">
        <div className="section-heading">
          <h2 data-motion-title>Reify architecture.</h2>
        </div>
        <SystemCapabilities />
      </section>
      <section className="system-section page-width" id="quickstart">
        <div className="section-heading">
          <h2 data-motion-title>Get started locally.</h2>
        </div>
        <div className="integration" id="release">
          <h3>Reify v{reifyRelease.version}</h3>
          <p>
            Download a CLI archive for Linux, macOS or Windows, or a Python wheel
            or Node native package for your platform. The GitHub release includes
            all 23 assets and their checksums. Python and Node packages are not
            published to PyPI or npm.
          </p>
          <div className="link-pair">
            <a href={reifyRelease.url}>Download v{reifyRelease.version}</a>
            <a href={reifyRelease.checksums}>SHA-256 checksums</a>
            <a href={reifyRelease.report}>Release verification</a>
          </div>
          <p>
            Selected npm metadata now reads the real distribution tags and their
            exact latest manifest within the existing response limits. MCP
            bootstrap returns the mount and schema in text as well as structured
            content, so clients that forward text can make the next call.
          </p>
          <p className="note">
            The frozen Algolia fresh-discovery task still fails. Both npm tasks
            pass, but the historical public-site score remains 19/21 because the
            full suite was not rescored. Full npm metadata and version history
            retain the 4 MiB response cap. HTTP/3 duplex uploads remain a follow-up.
          </p>
        </div>
        <div className="system-setup integration">
          <div>
            <h3>Start the gateway</h3>
            <p>
              Extract the downloaded CLI, add it to your PATH, then run{" "}
              <code>reify serve</code>. To build from source, run these commands
              from a checkout of <code>v{reifyRelease.version}</code>. The gateway
              serves <code>http://127.0.0.1:8080/mcp</code>.
            </p>
            <div className="code-block">
              <Copy value={setup} />
              <pre>{setup}</pre>
            </div>
          </div>
          <div>
            <h3>Mount tools for one task</h3>
            <p>
              Use this command in place of the gateway to start a task-specific
              mount. It runs in the foreground and serves <code>/mcp</code>{" "}
              until you stop it.
            </p>
            <div className="code-block">
              <Copy value={mount} />
              <pre>{mount}</pre>
            </div>
          </div>
        </div>
        <div className="integration native-integration">
          <h3>Choose your entry point</h3>
          <p>
            The CLI and native bindings use the same Rust core. Install a native
            package from the release or build it from source.
          </p>
          <IntegrationTabs
            options={languages}
            value={language}
            onChange={setLanguage}
            panelId={nativePanelId}
            label="Code language"
          />
          <div
            className="code-block"
            role="tabpanel"
            id={nativePanelId}
            aria-labelledby={`${nativePanelId}-tab-${languages.indexOf(language)}`}
            tabIndex={0}
          >
            <Copy key={language} value={nativeExamples[language].code} />
            <pre>{nativeExamples[language].code}</pre>
          </div>
          <p className="note">{nativeExamples[language].note}</p>
          <a
            className="text-link"
            href={`${reify.source}/tree/main/${nativeExamples[language].href}`}
          >
            Build and API guide
          </a>
        </div>
        <div className="integration">
          <h3>Connect an agent</h3>
          <p>
            Keep the gateway running separately. Installer commands preview the
            configuration with <code>--dry-run</code> before saving it. Codex uses
            manual HTTP configuration. Clients bootstrap through <code>reify</code>
            {" "}and pass the returned mount token to <code>reify_call</code>.
          </p>
          <IntegrationTabs
            options={clients}
            value={client}
            onChange={setClient}
            panelId={integrationPanelId}
          />
          <div
            className="code-block"
            role="tabpanel"
            id={integrationPanelId}
            aria-labelledby={`${integrationPanelId}-tab-${clients.indexOf(client)}`}
            tabIndex={0}
          >
            <Copy key={client} value={snippets[client].code} />
            <pre>{snippets[client].code}</pre>
          </div>
          <p className="note">{snippets[client].note}</p>
          <p className="note">
            Cursor, Windsurf and Claude Desktop runtimes remain unverified.{" "}
            <a href={reifyRelease.clients}>Read the tested client matrix</a>.
          </p>
          {reify.source && (
            <a
              className="text-link"
              href={`${reify.source}/tree/main/crates/reify-cli`}
            >
              Full CLI guide
            </a>
          )}
        </div>
      </section>
    </>
  );
}
