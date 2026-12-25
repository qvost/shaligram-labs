"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { reifyMetrics } from "@/lib/research";

type Tier = "profile" | "hydration" | "network";

const order: Tier[] = ["profile", "hydration", "network"];

const tiers = {
  profile: {
    title: "Site profile",
    label: "Profile match",
    description: (
      <>
        Reify v0.2.10 checks 25 embedded profiles with 39 read operations.
        The profile defines the request plan and schema. Matching and mounting
        make no network requests. Tool calls still use the upstream API.
      </>
    ),
    result: "Reify mounts the matching profile.",
    checks: ["Match found", "Not needed", "Not needed"],
    value: reifyMetrics.profileMount.value,
    measurement: "Profile mount time in the paper",
  },
  hydration: {
    title: "Embedded data",
    label: "Hydration state",
    description: (
      <>
        If no profile matches, Reify checks the HTML for{" "}
        <code>__NEXT_DATA__</code>, <code>__remixContext</code>,{" "}
        <code>__NUXT_DATA__</code>, or <code>__next_f</code>. It infers Draft
        2020-12 JSON Schemas without starting a browser.
      </>
    ),
    result: "Reify compiles the page's embedded data.",
    checks: ["No match", "State found", "Not needed"],
    value: "14.8 ms",
    measurement: "SSR path time in the paper",
  },
  network: {
    title: "Network capture",
    label: "Network capture",
    description: (
      <>
        If hydration state and static HTML cannot resolve the task, Reify
        captures HTTP, SSE, and WebSocket traffic through live Chromium CDP.
        Static assets and tracking traffic are filtered during discovery.
      </>
    ),
    result: "Reify compiles captured network requests.",
    checks: ["No match", "No usable state", "Traffic captured"],
    value: "CDP",
    measurement: "Live Chromium capture",
  },
} satisfies Record<
  Tier,
  {
    title: string;
    label: string;
    description: ReactNode;
    result: string;
    checks: string[];
    value: string;
    measurement: string;
  }
>;

export function DiscoveryExplorer() {
  const [selected, setSelected] = useState<Tier>("profile");
  const list = useRef<HTMLOListElement>(null);
  const id = useId();
  const active = order.indexOf(selected);
  const current = tiers[selected];

  return (
    <div className="discovery-explorer">
      <p className="discovery-instruction" id={id + "-instruction"}>
        Choose an example to trace Reify&apos;s resolution order.
      </p>
      <ol
        className="system-paths discovery-options"
        ref={list}
        aria-describedby={id + "-instruction"}
      >
        {order.map((tier, index) => (
          <li key={tier} data-selected={selected === tier}>
            <h3>
              <button
                type="button"
                aria-pressed={selected === tier}
                aria-controls={id + "-result"}
                onClick={() => setSelected(tier)}
                onKeyDown={(event) => {
                  const next =
                    event.key === "ArrowRight"
                      ? (index + 1) % order.length
                      : event.key === "ArrowLeft"
                        ? (index + order.length - 1) % order.length
                        : event.key === "Home"
                          ? 0
                          : event.key === "End"
                            ? order.length - 1
                            : undefined;
                  if (next === undefined) return;
                  event.preventDefault();
                  setSelected(order[next]);
                  list.current?.querySelectorAll("button")[next]?.focus();
                }}
              >
                <span className="discovery-title">{tiers[tier].title}</span>
              </button>
            </h3>
          </li>
        ))}
      </ol>
      <div className="discovery-trace">
        <ol className="discovery-checks" aria-label="Example resolution">
          {order.map((tier, index) => (
            <li key={tier} data-resolved={index === active}>
              <span>{tiers[tier].label}</span>
              <strong>{current.checks[index]}</strong>
            </li>
          ))}
        </ol>
      </div>
      <div
        className="discovery-result"
        id={id + "-result"}
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="discovery-result-copy">
          <h3>{current.result}</h3>
          <p>{current.description}</p>
        </div>
        <div className="discovery-measurement">
          <strong>{current.value}</strong>
          <span>{current.measurement}</span>
        </div>
      </div>
      <p className="note">
        These examples illustrate the architecture. Run the CLI below to compile
        a website. Timings exclude upstream tool calls.
      </p>
    </div>
  );
}
