"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  publicationPath,
  reify,
  reifyMetrics,
  reifyRelease,
  reifyRuntime,
} from "@/lib/research";
import { Copy } from "./copy";
import { Sculpture } from "./sculpture";
import styles from "./quickstart.module.css";
import { cpuSaving, study, checkedPairs } from "@/lib/reify-results";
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
    install: "reify install --agent claude --local",
    note: "Claude Code 2.1.319 passed bootstrap, a useful call and a controlled error using a local deterministic provider.",
  },
  Cursor: {
    install: "reify install --agent cursor --local",
    note: "The installer writes Cursor configuration. Its runtime was unavailable for release verification.",
  },
  Windsurf: {
    install: "reify install --agent windsurf --global",
    note: "Windsurf requires user-scoped configuration. Its runtime was unavailable for release verification.",
  },
  OpenCode: {
    install: "reify install --agent opencode --local",
    note: "Set mcp.servers.reify.codemode to false in opencode.json. OpenCode 2.2.7 passed with native tools and a local deterministic provider. Default Code Mode remains unverified.",
  },
  Codex: {
    code: '# Add to ~/.codex/config.toml\n[mcp_servers.reify]\nurl = "http://127.0.0.1:8080/mcp"\nenabled_tools = ["reify", "reify_call"]',
    note: "Codex CLI 0.172.0 passed with manual HTTP MCP configuration and a local deterministic provider. Use this manual setup with the December 12 release. Keep your normal tool approval policy.",
  },
};
const clients: Array<keyof typeof snippets> = [
  "Claude Code",
  "Cursor",
  "Windsurf",
  "OpenCode",
  "Codex",
];

function Installer({ command }: { command: string }) {
  const preview = command + " --dry-run";
  return (
    <div className={styles.installer}>
      <div className="code-block" role="group" aria-label="Preview changes">
        <strong>Preview changes</strong>
        <Copy value={preview} />
        <pre>{preview}</pre>
      </div>
      <div className="code-block" role="group" aria-label="Save configuration">
        <strong>Save configuration</strong>
        <Copy value={command} />
        <pre>{command}</pre>
      </div>
    </div>
  );
}

const inspectSpec = `reify --fresh call "$SPEC_URL" --goal 'list items' --list
reify --fresh --deep call "$PAGE_URL" --goal 'list items' --list`;

function TestResults() {
  const [source, setSource] = useState(false);
  const { cached, scoredCalls, errors } = reifyRuntime;
  const { verification } = reifyMetrics;
  return (
    <div className="run-summary">
      <div className="run-options" role="group" aria-label="Reify measurements">
        <button aria-pressed={!source} onClick={() => setSource(false)}>
          December 11 and 12
        </button>
        <button aria-pressed={source} onClick={() => setSource(true)}>
          December 13
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {source ? (
          <>
            <div className="metric-strip">
              <div>
                <strong>{cpuSaving}%</strong>
                <span>less gateway CPU time on full document cache hits</span>
              </div>
              <div>
                <strong>{checkedPairs}</strong>
                <span>matching pairs on nine local sites</span>
              </div>
              <div>
                <strong>
                  {study.workspace.passed.toLocaleString("en-US")}
                </strong>
                <span>
                  Rust tests passed, {study.workspace.ignored} ignored
                </span>
              </div>
            </div>
            <p className="note">
              On December 13, we tested Markdown reuse in revision{" "}
              <code>{study.source.slice(0, 8)}</code>. Median CPU time fell from
              0.345 to 0.095 ms for fresh, full document cache hits. We did not
              measure production hit rates.{" "}
              <Link href="/research/reify/benchmarks">Compare the runs</Link>.
            </p>
          </>
        ) : (
          <>
            <div className="metric-strip">
              <div>
                <strong>{scoredCalls.toLocaleString("en-US")}</strong>
                <span>
                  scored calls across {reifyRuntime.pairs} alternating pairs,{" "}
                  {errors} errors
                </span>
              </div>
              <div>
                <strong>{cached.cpu.reductionPercent}%</strong>
                <span>less gateway CPU time for large cached documents</span>
              </div>
              <div>
                <strong>{verification.tests.toLocaleString("en-US")}</strong>
                <span>
                  Rust tests passed on December 12, {verification.ignored}{" "}
                  ignored
                </span>
              </div>
            </div>
            <p className="note">
              The December 11 formatting test used two v0.2.9 builds. Median CPU
              time per cached call fell from {cached.cpu.baseline} to{" "}
              {cached.cpu.candidate} ms. Pooled median latency fell{" "}
              {cached.pooledP50.reductionPercent.toFixed(1)}%. This synthetic
              test does not establish a production speedup.{" "}
              <Link href="/research/reify/benchmarks#cached-title">
                View the results
              </Link>{" "}
              or read the <a href={reifyRuntime.report}>runtime report</a>.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function Quickstart() {
  const [client, setClient] = useState<keyof typeof snippets>("Claude Code");
  const [language, setLanguage] = useState<Language>("CLI");
  const id = useId();
  const snippet = snippets[client];
  const nativePanelId = `${id}-native`;
  const integrationPanelId = `${id}-integration`;

  return (
    <>
      <section className="system-hero page-width">
        <div className="split system-intro">
          <div className={styles.identity}>
            <h1>
              <em>Reify</em>
            </h1>
            <Sculpture shape="reify" />
          </div>
          <div>
            <p>
              Give Reify a URL and a task. It finds the data behind the page and
              builds typed tools that agents can use through the Model Context
              Protocol (MCP). Version {reifyRelease.version} includes 25 site
              profiles with 39 read operations.
            </p>
            <div className="actions">
              <a className="button" href="#quickstart">
                Install Reify
              </a>
              <Link href={publicationPath(reify)}>Read the paper</Link>
            </div>
          </div>
        </div>
        <TestResults />
      </section>
      <section className="system-section page-width" id="protocols">
        <div className="section-heading">
          <h2>Supported protocols</h2>
        </div>
        <ProtocolExplorer />
      </section>
      <section
        className={"system-section page-width " + styles.guide}
        id="discovery"
      >
        <div className="section-heading">
          <h2>How Reify finds data</h2>
        </div>
        <DiscoveryExplorer />
        <div className="integration">
          <h3>Read an API description without a browser</h3>
          <p>
            In the December 13 source build, set <code>SPEC_URL</code> to a
            public OpenAPI 3.x or Swagger 2.0 JSON file up to 1 MiB. For a page
            that links to a specification on the same origin, set{" "}
            <code>PAGE_URL</code> to the page. Each command lists available
            tools.
          </p>
          <div className="code-block">
            <Copy value={inspectSpec} />
            <pre>{inspectSpec}</pre>
          </div>
        </div>
      </section>
      <CompilationPipeline />
      <section className="system-section page-width" id="bench">
        <div className="section-heading">
          <h2>Local benchmarks</h2>
        </div>
        <LatencyBench />
      </section>
      <section className="system-section page-width" id="architecture">
        <div className="section-heading">
          <h2>Architecture</h2>
        </div>
        <SystemCapabilities />
      </section>
      <section
        className={"system-section page-width " + styles.guide}
        id="quickstart"
      >
        <div className="section-heading">
          <h2>Install Reify</h2>
        </div>
        <div className="integration" id="release">
          <h3>Reify v{reifyRelease.version}</h3>
          <p>
            Download a CLI archive for Linux, macOS or Windows, or a Python
            wheel or Node native package for your platform. The GitHub release
            includes all 23 assets and their checksums. Python and Node packages
            are not published to PyPI or npm.
          </p>
          <div className="link-pair">
            <a href={reifyRelease.url}>Download v{reifyRelease.version}</a>
            <a href={reifyRelease.checksums}>SHA-256 checksums</a>
            <a href={reifyRelease.report}>Release verification</a>
          </div>
          <p>
            Reify reads npm distribution tags and the manifest for the latest
            tag. Full metadata and version history have a 4 MiB response limit.
            The gateway returns the mount and schema as both text and structured
            content.
          </p>
          <p className="note">
            The December 13 source build passed 19 of 21 public cases. Algolia
            exposed a request outside the expected host and method. GitHub
            denied access.{" "}
            <Link href="/research/reify/benchmarks#discovery-results">
              See the test conditions
            </Link>
            .
          </p>
        </div>
        <div className="system-setup integration">
          <div>
            <h3>Start the gateway</h3>
            <p>
              Extract the downloaded CLI, add it to your PATH, then run{" "}
              <code>reify serve</code>. To build from source, run these commands
              from a checkout of <code>v{reifyRelease.version}</code>. The
              gateway serves <code>http://127.0.0.1:8080/mcp</code>.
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
            configuration with <code>--dry-run</code> before saving it. Use the
            manual Codex configuration with v0.2.10. Clients bootstrap through{" "}
            <code>reify</code> and pass the returned mount token to{" "}
            <code>reify_call</code>.
          </p>
          <IntegrationTabs
            options={clients}
            value={client}
            onChange={setClient}
            panelId={integrationPanelId}
          />
          <div
            role="tabpanel"
            id={integrationPanelId}
            aria-labelledby={`${integrationPanelId}-tab-${clients.indexOf(client)}`}
            tabIndex={0}
          >
            {"install" in snippet ? (
              <Installer key={client} command={snippet.install} />
            ) : (
              <div className="code-block">
                <Copy value={snippet.code} />
                <pre>{snippet.code}</pre>
              </div>
            )}
          </div>
          <p className="note">{snippet.note}</p>
          {client === "Codex" && (
            <div className="integration">
              <h3>Codex installer for the December 13 source build</h3>
              <p>
                Build from revision <code>{study.source.slice(0, 8)}</code> with{" "}
                <code>cargo install --locked --path crates/reify-cli</code>. Run
                the installer in a trusted project to write{" "}
                <code>.codex/config.toml</code>. Use <code>--global</code>{" "}
                instead of <code>--local</code> for your account.
              </p>
              <Installer command="reify install --agent codex --local" />
              <p className="note">
                We tested Codex CLI 0.177.4 with a local deterministic provider.
                The December 12 download requires the manual setup above.
              </p>
            </div>
          )}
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
