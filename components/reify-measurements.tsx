"use client";

import { useId, useState } from "react";
import { reifyRuntime } from "@/lib/research";
import { reifyAudit } from "@/lib/reify-audit";
import { IntegrationTabs } from "./research-controls";

const metrics = ["Gateway CPU", "Complete-call p50"];

function MeasurementBars({
  rows,
  maximum,
  unit,
}: {
  rows: { name: string; value: number }[];
  maximum: number;
  unit: string;
}) {
  return (
    <div className="measurement-chart">
      {rows.map((row) => (
        <div className="measurement-chart-row" key={row.name}>
          <span>{row.name}</span>
          <strong>
            {row.value.toFixed(3)} <small>{unit}</small>
          </strong>
          <span
            className="measurement-bar"
            style={{ transform: `scaleX(${row.value / maximum})` }}
            aria-hidden="true"
          />
        </div>
      ))}
    </div>
  );
}

export function RuntimeMeasurements() {
  const [selected, setSelected] = useState("Gateway CPU");
  const panelId = useId();
  const cpu = selected === "Gateway CPU";
  const values = cpu ? reifyRuntime.cached.cpu : reifyRuntime.cached.pooledP50;

  return (
    <div className="measurement-metrics">
      <IntegrationTabs
        options={metrics}
        value={selected}
        onChange={setSelected}
        panelId={panelId}
        label="Recorded cached large-document measurement"
      />
      <div
        id={panelId}
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`${panelId}-tab-${metrics.indexOf(selected)}`}
        aria-live="polite"
        aria-atomic="true"
      >
        <MeasurementBars
          rows={[
            { name: "December 11 baseline", value: values.baseline },
            { name: "Formatting candidate", value: values.candidate },
          ]}
          maximum={values.baseline}
          unit={cpu ? "ms/call" : "ms"}
        />
        <p className="measurement-result">
          <strong>{values.reductionPercent.toFixed(1)}%</strong>
          <span>
            lower {cpu ? "median gateway CPU" : "pooled complete-call p50"}
          </span>
        </p>
      </div>
    </div>
  );
}

export function AuditMeasurements() {
  const [current, setCurrent] = useState(reifyAudit.runs[0]);
  const id = useId();
  const label = `Run ${current.run} of ${reifyAudit.runs.length}`;

  return (
    <div>
      <div className="measurement-run-control">
        <label htmlFor={id}>
          Inspect an alternating pair <output htmlFor={id}>{label}</output>
        </label>
        <input
          id={id}
          type="range"
          min="1"
          max={reifyAudit.runs.length}
          step="1"
          value={current.run}
          aria-valuetext={`${label}. Before ${(current.before / 1000).toFixed(3)} microseconds. Prepared ${(current.after / 1000).toFixed(3)} microseconds.`}
          onChange={(event) => {
            const next = reifyAudit.runs.find(
              (row) => row.run === Number(event.target.value),
            );
            if (next) setCurrent(next);
          }}
        />
      </div>
      <MeasurementBars
        rows={[
          { name: "Before preparation", value: current.before / 1000 },
          { name: "Prepared route", value: current.after / 1000 },
        ]}
        maximum={370}
        unit="µs"
      />
      <p className="measurement-note">
        Both bars show average time per request on the same linear scale.
      </p>
    </div>
  );
}
