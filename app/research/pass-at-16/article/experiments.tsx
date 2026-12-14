"use client";

import { useState } from "react";
import { articleTitle, preprintDate } from "@/lib/pass-at-16";
import bank from "./full-bank.json";
import examples from "./examples.json";
import splits from "./splits.json";

function chance(p: number) {
  if (p === 0) return "0%";
  const percent = p * 100;
  if (percent < 0.00001) return percent.toExponential(3) + "%";
  return percent.toFixed(percent < 1 ? 5 : 2) + "%";
}
function total(values: number[]) {
  return values.reduce((a, b) => a + b, 0);
}

function Variants({
  name,
  value,
  onChange,
}: {
  name: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div
      className="sampling"
      role="radiogroup"
      aria-labelledby={name + "-label"}
    >
      <span id={name + "-label"}>Variants per template</span>
      <div className="version-options">
        {bank.map(({ variants }) => (
          <label key={variants}>
            <input
              type="radio"
              name={name}
              value={variants}
              checked={value === variants}
              onChange={() => onChange(variants)}
            />
            <span>{variants}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function Opening() {
  const [variants, setVariants] = useState(1);
  const [score, setScore] = useState("100");
  const sample = bank.find((item) => item.variants === variants)!;
  const bins = [
    { label: "Under 80", p: total(sample.pmf.slice(0, 80)) },
    ...sample.pmf.slice(80).map((p, i) => ({ label: String(i + 80), p })),
  ];
  const odds = 1 / sample.perfect;
  const every = odds > 1000 ? Math.round(odds / 10) * 10 : Math.round(odds);
  const selected = bins.find((bin) => bin.label === score)!;
  return (
    <div className="opening">
      <div className="question">
        <h1 data-motion-title>{articleTitle}</h1>
        <p>
          About once in 3,360 tests with{" "}
          <button onClick={() => setVariants(1)}>100 templates</button>. About
          once in 13 with{" "}
          <button onClick={() => setVariants(10)}>ten templates</button> and ten
          variants of each.
        </p>
        <p className="byline">
          Shaligram Labs · <time dateTime="2026-12-14">{preprintDate}</time> ·
          Unreviewed preprint
        </p>
      </div>
      <figure
        id="scores"
        aria-label="Score distribution on the full bank of 5,000 problems"
      >
        <Variants name="bank" value={variants} onChange={setVariants} />
        <div className="distribution" aria-hidden="true">
          <div className="scale">
            {[15, 10, 5, 0].map((n) => (
              <span key={n} style={{ bottom: (n / 18) * 100 + "%" }}>
                {n}%
              </span>
            ))}
          </div>
          {bins.map(({ label, p }, i) => (
            <div
              className="bin"
              key={label}
              data-selected={label === score}
              onClick={() => setScore(label)}
            >
              <span
                className="bar"
                style={{ transform: "scaleY(" + p / 0.18 + ")" }}
              />
              {(i === 0 || (i > 1 && +label % 5 === 0)) && (
                <span className="tick">{i === 0 ? "<80" : label}</span>
              )}
            </div>
          ))}
        </div>
        <figcaption>
          <div className="lookup">
            <label>
              Chance of scoring{" "}
              <select
                aria-label="Score out of 100"
                value={score}
                onChange={(e) => setScore(e.target.value)}
              >
                {bins
                  .slice()
                  .reverse()
                  .map((bin) => (
                    <option key={bin.label}>{bin.label}</option>
                  ))}
              </select>
            </label>
            <strong aria-live="polite">{chance(selected.p)}</strong>
          </div>
          <p aria-live="polite" aria-atomic="true">
            With <b>{100 / variants} templates</b>, the average is{" "}
            <b>{sample.mean_pct.toFixed(2)}/100</b>. A perfect score comes up
            about <b>once in {every.toLocaleString("en-US")}</b> tests. Scores
            fall below 90 in <b>{chance(total(sample.pmf.slice(0, 90)))}</b> of
            tests. The standard deviation is{" "}
            <b>{sample.sd_pp.toFixed(2)} points</b>.
          </p>
        </figcaption>
      </figure>
    </div>
  );
}

const failureOptions = [...new Set(examples.map((item) => item.failures))];
function FailurePlot({ row }: { row: (typeof examples)[number] }) {
  const columns = row.layout === "columns";
  const marks = columns ? row.columns : row.columns * 2;
  const label = columns
    ? marks + (marks === 1 ? " failure per row" : " failures per row")
    : marks + " full rows fail";
  return (
    <div className="pool">
      <h3>{label}</h3>
      <svg
        viewBox="0 0 200 400"
        role="img"
        aria-label={label + " in a pool of 40 templates with 20 variants each"}
      >
        <defs>
          <pattern
            id={columns ? "one-column" : "entire-rows"}
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <rect x="1" y="1" width="8" height="8" fill="var(--fg)" />
          </pattern>
        </defs>
        <rect
          width="200"
          height="400"
          fill={"url(#" + (columns ? "one-column" : "entire-rows") + ")"}
          opacity=".16"
        />
        <rect
          width={columns ? marks * 10 : 200}
          height={columns ? 400 : marks * 10}
          fill={"url(#" + (columns ? "one-column" : "entire-rows") + ")"}
        />
      </svg>
      <div className="relative-spread">
        <strong>{row.ratio.toFixed(3)}×</strong>
        <span>the one-variant SD</span>
        <div
          style={{ transform: "scaleX(" + row.ratio / Math.sqrt(37) + ")" }}
        />
      </div>
      <p>
        Standard deviation
        <br />
        <b>{row.sd_pp.toFixed(3)} points</b>
      </p>
      <p>
        Chance of 100/100
        <br />
        <b>{chance(row.perfect)}</b>
      </p>
    </div>
  );
}
export function FailurePools() {
  const [variants, setVariants] = useState(10);
  const [failures, setFailures] = useState(40);
  const pair = examples.filter(
    (item) => item.failures === failures && item.v === variants,
  );
  const rows = 30 / variants;
  return (
    <figure
      id="failures"
      className="experiment"
      aria-label="Two constructed pools"
    >
      <div className="experiment-copy">
        <h2>Move the same {failures} failures</h2>
        <p>
          We made up these two pools. Each row is one of 40 templates. Its 20
          squares are variants. Each dark square is a problem the model always
          fails. It always passes the others.
        </p>
        <label className="fail-count">
          Failures out of 800{" "}
          <select
            value={failures}
            onChange={(event) => setFailures(+event.target.value)}
          >
            {failureOptions.map((count) => (
              <option key={count}>{count}</option>
            ))}
          </select>
        </label>
        <Variants name="example" value={variants} onChange={setVariants} />
        <p aria-live="polite" aria-atomic="true">
          Pick <b>{rows} rows</b> at random and draw{" "}
          <b>
            {variants} {variants === 1 ? "variant" : "variants"}
          </b>{" "}
          from each. Add 70 guaranteed passes. Both tests average{" "}
          <b>{pair[0]?.mean_pct.toFixed(1)}/100</b>.{" "}
          {variants === 1
            ? "This is the baseline for each pool."
            : "Compared with one variant per template, scores vary less in the first pool and more in the second."}
        </p>
        <button
          type="button"
          onClick={() => {
            setVariants(10);
            setFailures(40);
          }}
        >
          Return to 40 failures and ten variants
        </button>
      </div>
      <div className="pool-pair" aria-live="polite" aria-atomic="true">
        {pair.map((row) => (
          <FailurePlot key={row.layout} row={row} />
        ))}
      </div>
    </figure>
  );
}

export function Forecasts() {
  const [index, setIndex] = useState(4);
  const row = splits[index];
  const predictions = [
    { name: "Qiu's forecast", value: row.qiu_ratio },
    { name: "Our forecast", value: row.count_ratio },
    { name: "Actual spread", value: row.ratio },
  ];
  const describe = (value: number) =>
    (value < 1 ? "a drop of " : "an increase of ") +
    Math.round(Math.abs(value - 1) * 100) +
    "%";
  return (
    <figure id="splits" className="forecasts">
      <label>
        Held-out split{" "}
        <select
          value={index}
          onChange={(event) => setIndex(+event.target.value)}
        >
          {splits.map((item, i) => (
            <option value={i} key={item.split}>
              {item.split}
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite" aria-atomic="true">
        {predictions.map(({ name, value }) => (
          <div key={name} className="forecast-row">
            <span>{name}</span>
            <div>
              <div style={{ transform: "scaleX(" + value / 3.1 + ")" }} />
            </div>
            <b>{value.toFixed(3)}×</b>
          </div>
        ))}
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        Going from one variant to ten, we predicted {describe(row.count_ratio)} in
        the standard deviation. The held-out data show {describe(row.ratio)}.
      </figcaption>
    </figure>
  );
}
