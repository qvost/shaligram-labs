"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { checkedPairs, resultsPath, study } from "@/lib/reify-results";
import { IntegrationTabs } from "./research-controls";

const views = ["Warm p50", "Warm p95", "Mount p50", "Mount p95"];
const { warm, catalogMountNs } = study;
const milliseconds = (ns: number) => (ns / 1e6).toFixed(3);

export function LatencyBench({ inReport = false }: { inReport?: boolean }) {
  const [view, setView] = useState(views[0]);
  const panelId = useId();
  const mount = view.startsWith("Mount");
  const quantile = view.endsWith("p50") ? "p50" : "p95";
  const rows = mount
    ? [
        {
          name: "catalog-v1",
          reify: catalogMountNs.pooled[quantile],
          chromium: catalogMountNs.chromium[quantile],
        },
      ]
    : warm.fixtures.map(({ name, reify, chromium }) => {
        const i = quantile === "p50" ? 0 : 1;
        return { name, reify: reify[i], chromium: chromium[i] };
      });
  const max = Math.max(...rows.flatMap((row) => [row.reify, row.chromium]));
  return (
    <div className="fixtures">
      <p>
        On December 13, 2026, Reify and scripted Chromium returned identical
        outputs for all {checkedPairs} paired tasks. We ran each of nine local
        fixtures 20 times per trial across five alternating trials, with 100 ms
        between calls.
      </p>
      <IntegrationTabs
        label="Fixture latency"
        options={views}
        value={view}
        onChange={setView}
        panelId={panelId}
      />
      <div
        className="fixture-view"
        role="tabpanel"
        id={panelId}
        aria-labelledby={`${panelId}-tab-${views.indexOf(view)}`}
        tabIndex={0}
      >
        <div className="legend" aria-hidden="true">
          <span>Chromium</span>
          <span>Reify</span>
        </div>
        {rows.map((row) => (
          <div className="fixture-row" key={row.name}>
            <div>{row.name}</div>
            <div className="bars">
              {(["chromium", "reify"] as const).map((key) => (
                <div key={key} className="bar">
                  <i style={{ width: `${(row[key] / max) * 100}%` }} />
                  <span>
                    <span className="sr-only">{key} </span>
                    {milliseconds(row[key])} ms
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
        <p className="note">
          {mount ? (
            <>
              The first Reify mount took {milliseconds(catalogMountNs.startup)}{" "}
              ms. The chart compares four later mounts in the same pool with
              five fresh Chromium launches. The two sides start from different
              states.
            </>
          ) : (
            <>
              Warm calls start after setup. Reify uses MCP over loopback HTTP.
              Chromium submits a form and reads the result from the page. These
              timings exclude model inference.
            </>
          )}
        </p>
      </div>
      <p>
        The catalog tools used 344 tokens of retained context. Chromium retained
        536. Both classified all 20 held-out cases correctly in each of five
        trials.
      </p>
      <div className="link-pair">
        {!inReport && (
          <Link href="/research/reify/benchmarks">See all benchmarks</Link>
        )}
        <a href={resultsPath} download>
          Download December 13 results (JSON)
        </a>
        <Link href="/research/reify/performance">Router performance audit</Link>
      </div>
    </div>
  );
}
