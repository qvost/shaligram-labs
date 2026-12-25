"use client";

import { useEffect, useRef, useState } from "react";
import { reify, type Benchmark } from "@/lib/research";
import { BudgetScrubber } from "./research-controls";

const rows: Benchmark[] = reify.sections.flatMap((section) =>
  section.kind === "benchmarks" ? section.rows : [],
);

// A point can stand for multiple methods with the same measured result.
const points: { tokens: number; success: number; methods: string[] }[] = [];
for (const { tokens, success, name } of rows) {
  const point = points.find((p) => p.tokens === tokens && p.success === success);
  if (point) point.methods.push(name);
  else points.push({ tokens, success, methods: [name] });
}
const description = points
  .map(
    ({ tokens, success, methods }) =>
      `${methods.join(", ")}. ${tokens.toLocaleString("en-US")} tokens, ${success}% success.`,
  )
  .join(" ");

function tokenX(tokens: number) {
  return `${(tokens / 25000) * 100}%`;
}

function successY(percent: number) {
  return 18 + (100 - percent) * 4.8;
}

export function TradeoffCurve() {
  const [budget, setBudget] = useState(25000);
  return (
    <div className="tradeoff-figure">
      <p>
        Compare task success across 20 services. Move the schema budget to see
        which methods fit. Hollow points exceed the budget.
      </p>
      <svg
        role="img"
        aria-labelledby="tradeoff-chart-title"
        aria-describedby="tradeoff-chart-description"
      >
        <title id="tradeoff-chart-title">
          Task success versus initial schema tokens
        </title>
        <desc id="tradeoff-chart-description">{description}</desc>
        {[100, 85, 70, 55].map((value) => (
          <text key={value} x="-16" y={successY(value) + 5} textAnchor="end">
            {value}%
          </text>
        ))}
        <line
          x1={tokenX(budget)}
          x2={tokenX(budget)}
          y1="12"
          y2="242"
          stroke="var(--muted)"
          strokeDasharray="3 5"
        />
        {points.map(({ tokens, success, methods }) => {
          const x = tokenX(tokens);
          const y = successY(success);
          const right = tokens > 12500;
          const shared = methods.length > 1;
          const fits = tokens <= budget;
          return (
            <g key={methods[0]}>
              {shared && fits && (
                <circle cx={x} cy={y} r="13" fill="var(--tint)" />
              )}
              <circle
                cx={x}
                cy={y}
                r={shared ? 7 : 5}
                fill={fits ? "currentColor" : "var(--bg)"}
                stroke={fits ? "none" : "var(--muted)"}
                strokeWidth="2"
              />
              <text
                x={x}
                dx={right ? -13 : 14}
                y={y + (right ? 6 : -10)}
                textAnchor={right ? "end" : "start"}
              >
                {shared
                  ? `Reify, ${methods.length} methods`
                  : methods[0].replace(" (Playwright)", "")}
              </text>
            </g>
          );
        })}
        <text x="0" y="264">
          0
        </text>
        <text x="100%" y="264" textAnchor="end">
          25,000
        </text>
        <text x="50%" y="288" textAnchor="middle">
          Initial schema tokens
        </text>
      </svg>
      <BudgetScrubber value={budget} onChange={setBudget} />
      <p className="note" aria-live="polite">
        {rows.filter((row) => row.tokens <= budget).length} of {rows.length}{" "}
        methods fit this budget. Visual agents still consume tokens during
        execution.
      </p>
    </div>
  );
}

const steps = [
  "Ready to search",
  "Search flights",
  "Select itinerary",
  "Enter passenger details",
  "Booking confirmation",
];

export function BookingTrace() {
  const trace = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing || !trace.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false);
    });
    const onVisibility = () => {
      if (document.hidden) setPlaying(false);
    };
    observer.observe(trace.current);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [playing]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (step >= steps.length - 2) setPlaying(false);
      setStep((previous) => Math.min(steps.length - 1, previous + 1));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  return (
    <div className="booking-trace" ref={trace}>
      <p>
        Step through a sample booking to see how each approach passes
        information to the next request. The example uses simulated data.
      </p>
      <ol className="booking-steps" aria-label="Booking workflow">
        {steps.map((label, index) => (
          <li
            key={label}
            data-visited={index <= step}
            aria-current={index === step ? "step" : undefined}
          >
            {label}
          </li>
        ))}
      </ol>
      <div className="booking-paths">
        <div>
          <span className="mono muted">Visual agent</span>
          <h3>{steps[step]}</h3>
          <p>Screenshot → reason → locate → interact</p>
          <small>Presentation and interaction state at every step.</small>
        </div>
        <div>
          <span className="mono muted">Reify / workflow macro</span>
          <h3>{steps[step]}</h3>
          <p>
            {step === 0
              ? "Compile a bounded execution plan"
              : step === 1
                ? "search_flights → itinerary_id"
                : step === 2
                  ? "itinerary_id → select_itinerary"
                  : step === 3
                    ? "passenger fields → prepare_booking"
                    : "Structured confirmation → tool result"}
          </p>
          <small>Extracted fields pass into the next sequential request.</small>
        </div>
      </div>
      <div className="trace-playback">
        <button
          className="button"
          onClick={() => {
            if (step === steps.length - 1) setStep(0);
            setPlaying((previous) => !previous);
          }}
        >
          {playing ? "Pause playback" : "Play trace"}
        </button>
        <button
          disabled={step === steps.length - 1}
          onClick={() => {
            setPlaying(false);
            setStep((previous) => Math.min(steps.length - 1, previous + 1));
          }}
        >
          Next step →
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setStep(0);
          }}
        >
          Reset
        </button>
        <span className="mono" role="status">
          Step {step + 1} / {steps.length}: {steps[step]}
        </span>
      </div>
      <p className="note">
        One MCP tool call can contain the sequence. Execution is bounded and
        sequential. A failure leaves earlier writes in place.
      </p>
    </div>
  );
}
