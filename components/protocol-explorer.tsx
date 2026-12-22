"use client";

import { useId, useState } from "react";
import { Wire } from "./wire";
import { IntegrationTabs } from "./research-controls";
import { study } from "@/lib/reify-results";

function timing(
  fixture: string,
  client: "reify" | "chromium",
  index: 0 | 1 = 0,
) {
  const row = study.warm.fixtures.find((item) => item.name === fixture);
  if (!row) throw new Error(`Unknown fixture ${fixture}`);
  return (row[client][index] / 1e6).toFixed(3);
}

const protocols = {
  "REST / JSON": {
    input: "OpenAPI / Swagger / HTML state / CDP",
    heading: "Compile observed REST operations.",
    description:
      "Reify can infer request schemas from an API specification, page data or the requests it observes in Chromium.",
    steps: [
      "Read a specification, hydration, or traffic",
      "Group paths and infer parameter types",
      "Mount a minimal MCP tool set",
    ],
    code: 'search_stories({ query: "agent infrastructure" })\n→ { hits: [{ id: 420, title: "…" }] }',
    fact: `${timing("catalog-v1", "reify")} ms`,
    caption: "catalog-v1 warm p50, 13 Dec 2026",
    detail: `Scripted Chromium took ${timing("catalog-v1", "chromium")} ms at p50 on the same catalog. Both paths returned identical results.`,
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
    detail: `When two operations match, Reify prefers the observed request. On December 13, warm tracker-v1 calls took ${timing("tracker-v1", "reify")} ms at p50 and ${timing("tracker-v1", "reify", 1)} ms at p95.`,
  },
  "gRPC-Web": {
    input: "Binary / base64 text frames",
    heading: "Decode binary messages",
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
    heading: "Subscribe to live events",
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
    detail: `On December 13, warm docs-v1 calls took ${timing("docs-v1", "reify")} ms at p50 and ${timing("docs-v1", "reify", 1)} ms at p95. Models can still follow malicious instructions inside delimited text.`,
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
    detail: `On December 13, warm booking-v1 calls took ${timing("booking-v1", "reify")} ms at p50 for Reify and ${timing("booking-v1", "chromium")} ms for Chromium. A failed step leaves earlier writes in place.`,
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
