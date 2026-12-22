"use client";
import { useState } from "react";
import {
  cacheMetrics,
  comparison,
  type CacheMetric,
} from "@/lib/reify-results";

const names = {
  "CPU per call": "Gateway CPU time per call",
  "p50 latency": "Median latency",
  "p95 latency": "The 95th percentile",
  "Peak memory": "Sampled peak memory",
};

export function CacheComparison() {
  const [metric, setMetric] = useState<CacheMetric>("CPU per call");
  const [isolated, setIsolated] = useState(false);
  const { rows, change, percent, unit } = comparison(
    isolated ? "isolated" : "original",
    metric,
  );
  const maximum = Math.max(...rows.flat());
  return (
    <section className="bench" aria-labelledby="cache-title">
      <div>
        <h2 id="cache-title">Cached documents</h2>
        <div id="metrics" role="group" aria-label="Measure">
          {cacheMetrics.map((name) => (
            <button
              key={name}
              aria-pressed={metric === name}
              onClick={() => setMetric(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <label>
          Compare with{" "}
          <select
            value={isolated ? "isolated" : "original"}
            onChange={(e) => setIsolated(e.target.value === "isolated")}
          >
            <option value="original">Original build</option>
            <option value="isolated">Reuse disabled</option>
          </select>
        </label>
        <p aria-live="polite">
          {names[metric]} {change < 0 ? "fell" : "rose"} {percent}%.{" "}
          {metric === "Peak memory"
            ? "Storing Markdown leaves less room for other documents."
            : !isolated && metric === "p95 latency"
              ? "Pair 3 took longer with reuse."
              : "The first row shows the median of five runs for each build."}
        </p>
      </div>
      <div>
        <div className="legend" aria-hidden="true">
          <span>Baseline</span>
          <span>With reuse</span>
        </div>
        <div id="chart">
          {rows.map((row, index) => (
            <div className="group" key={index}>
              <div>{index ? `Pair ${index}` : "Median"}</div>
              <div className="bars">
                {row.map((number, build) => (
                  <div className="bar" key={build}>
                    <i style={{ width: `${(number / maximum) * 100}%` }} />
                    <span>
                      <span className="sr-only">
                        {build ? "With reuse" : "Baseline"}{" "}
                      </span>
                      {number.toFixed(3)} {unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
