"use client";

import { useId, useState } from "react";
import { IntegrationTabs } from "./research-controls";
import { Wire } from "./wire";

const protocols = {
  "REST / JSON": {
    input: "OpenAPI / Swagger / HTML state / CDP",
    heading: "Compile observed REST operations.",
    description:
      "Synthesize typed REST tools from observed same-origin OpenAPI 3.x and Swagger 2.0 responses. SSR hydration and live Chromium CDP capture also supply payloads for deterministic Draft 2020-12 schema induction.",
    steps: [
      "Read a specification, hydration, or traffic",
      "Cluster paths; infer typed parameters",
      "Mount a minimal MCP tool set",
    ],
    code: 'search_stories({ query: "agent infrastructure" })\n→ { hits: [{ id: 420, title: "…" }] }',
    fact: "0.532 ms",
    caption: "catalog-v1 warm p50, 30 Nov 2026",
    detail:
      "Reify MCP versus 2.559 ms Chromium DOM. The earlier paper's 98.4% schema reduction describes a separate 20-app evaluation.",
  },
  GraphQL: {
    input: "Introspection / persisted queries / subscriptions",
    heading: "Discover and deduplicate GraphQL operations.",
    description:
      "Discover typed queries and mutations through introspection, captured operations, and automatic persisted queries, or APQ. Deduplicate by endpoint, operation kind, and root field. Subscribe with SSE or graphql-transport-ws.",
    steps: [
      "Discover introspection and APQ operations",
      "Bind variables to a typed schema",
      "Return results or subscription events",
    ],
    code: "query Stories($query: String!) {\n  stories(query: $query) { id title }\n}\n→ typed tool / SSE / graphql-transport-ws",
    fact: "SSE / WS",
    caption: "GraphQL subscription transports",
    detail:
      "Observed operations take precedence over introspection duplicates. tracker-v1 measures 0.907 / 1.260 ms warm p50 / p95 for Reify.",
  },
  "gRPC-Web": {
    input: "Binary / base64 text frames",
    heading: "A typed boundary for binary traffic.",
    description:
      "Bounded gRPC-Web codecs decode binary and text frames, including +proto and +json payloads. Stream messages become structured values at the tool boundary.",
    steps: [
      "Capture service and method traffic",
      "Decode bounded gRPC-Web frames",
      "Expose messages through MCP",
    ],
    code: "application/grpc-web+proto\napplication/grpc-web-text+proto\napplication/grpc-web+json\n→ decoded messages + trailers",
    fact: "+proto / +json",
    caption: "Binary and text codecs",
    detail:
      "Framing is bounded; descriptor-free protobuf values preserve their wire structure.",
  },
  WebSockets: {
    input: "Real-time channel traffic",
    heading: "Keep the stream in the interface.",
    description:
      "Observed WebSocket channels become real-time stream tools. Agents consume structured events through MCP instead of repeatedly polling a rendered page.",
    steps: [
      "Observe the WebSocket channel",
      "Compile the channel request plan",
      "Deliver a bounded event stream",
    ],
    code: "WebSocket channel\n→ structured stream tool\n→ event / event / event",
    fact: "Stream tools",
    caption: "Real-time event delivery",
    detail:
      "Stream lifetime and message bounds keep live channels within the execution budget.",
  },
  Documents: {
    input: "Static HTML / no API traffic",
    heading: "Extract documents, links, and contacts.",
    description:
      "Extract Markdown, links, open shadow DOM content, and Cloudflare XOR-obfuscated email addresses. inspect_page returns text, links, and contacts in one fetch. Upstream text uses <untrusted-upstream-content> prompt-injection delimiters.",
    steps: [
      "Classify the static document",
      "Extract text, links, and contacts",
      "Publish tools, Resources, and Prompts",
    ],
    code: "inspect_page → Markdown + links + contacts\nread_document / list_links / get_contact_points\nresources/read → reify://…",
    fact: "1 fetch",
    caption: "inspect_page document inspection",
    detail:
      "docs-v1 measures 0.836 / 1.107 ms warm p50 / p95. Content delimiters identify untrusted text; they do not guarantee model resistance to injection.",
  },
  Workflows: {
    input: "Adjacent successful REST exchanges",
    heading: "Compile a sequence into one tool.",
    description:
      "Reify detects response values reused in later requests with related field names. It automatically synthesizes workflow_* macros that bind intermediate results and expose the remaining typed inputs.",
    steps: [
      "Detect response-to-request dependencies",
      "Bind extracted values across REST steps",
      "Execute sequentially with one deadline",
    ],
    code: "search → $.items[0].id → reserve\nworkflow_* → bounded ExecutionSpec chain\n→ result or partial progress",
    fact: "1 / 3",
    caption: "booking-v1 round trips, Reify / DOM",
    detail:
      "booking-v1 warm p50 is 0.797 ms for Reify and 3.679 ms for Chromium. A failed later step cannot roll back earlier upstream writes.",
  },
};

type Protocol = keyof typeof protocols;
const options: Protocol[] = [
  "REST / JSON",
  "GraphQL",
  "gRPC-Web",
  "WebSockets",
  "Documents",
  "Workflows",
];

export function ProtocolExplorer() {
  const [selected, setSelected] = useState<Protocol>("REST / JSON");
  const id = useId();
  const panelId = `${id}-protocol`;
  const current = protocols[selected];

  return (
    <div className="protocol-inspector">
      <div className="inspector-heading">
        <span>Universal protocol explorer</span>
        <span>Architecture examples</span>
      </div>
      <IntegrationTabs
        options={options}
        value={selected}
        onChange={setSelected}
        panelId={panelId}
        label="Protocol to inspect"
      />
      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={`${panelId}-tab-${options.indexOf(selected)}`}
        tabIndex={0}
      >
        <div className="protocol-body">
          <div className="protocol-copy" key={selected}>
            <span className="mono muted">{current.input}</span>
            <h3>{current.heading}</h3>
            <p>{current.description}</p>
            <ol className="protocol-steps">
              {current.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div className="protocol-output">
            <Wire compact />
            <pre>{current.code}</pre>
          </div>
        </div>
        <div className="protocol-foot" aria-live="polite" aria-atomic="true">
          <div>
            <strong>{current.fact}</strong>
            <span>{current.caption}</span>
          </div>
          <p>{current.detail}</p>
        </div>
      </div>
    </div>
  );
}
