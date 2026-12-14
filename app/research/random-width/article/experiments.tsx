"use client";

import { useState } from "react";
import comparison from "./comparison.json";
import widths from "./widths.json";
import styles from "./width.module.css";

const proposals = [
  ["A", "A", "A", "A", "B", "B", "B", "B"],
  ["AA", "AA", "AB", "AB", "BA", "BA", "BB", "BB"],
];

function allocation(target: number, pooled: boolean) {
  // Only mixed pairs let us switch outputs for free. Use them first.
  const one = pooled && target >= 3 && target <= 5 ? 4 : target;
  const counts = [one, 2 * target - one];
  const rows = proposals.map((drafts, row) =>
    drafts.map((draft, index) => {
      const token = index < counts[row] ? "A" : "B";
      return { draft, token, accepted: draft.includes(token) };
    }),
  );
  const accepted = rows.flat().filter((cell) => cell.accepted).length;
  return { rows, counts, accepted };
}

export function TokenDemo() {
  const [target, setTarget] = useState(5);
  const [pooled, setPooled] = useState(true);
  const overall = allocation(target, true);
  const separate = allocation(target, false);
  const { rows, counts, accepted } = pooled ? overall : separate;
  const targetText = target + "/8 = " + target * 12.5 + "%";

  return (
    <figure
      className={styles.demo}
      aria-label="Choose the target and exactness requirement"
    >
      <label className={styles.line} htmlFor="target-a">
        Target P(A) <strong>{targetText}</strong>
      </label>
      <input
        id="target-a"
        type="range"
        min={0}
        max={8}
        step={1}
        value={target}
        aria-valuetext={targetText}
        onChange={(event) => setTarget(event.currentTarget.valueAsNumber)}
      />
      <div className={styles.line}>
        Best acceptance
        <button
          type="button"
          onClick={() => {
            setTarget(5);
            setPooled(true);
          }}
        >
          Reset
        </button>
      </div>
      <div
        className={"version-options " + styles.modes}
        role="radiogroup"
        aria-label="Require the target distribution"
      >
        {[true, false].map((mode) => (
          <label key={String(mode)}>
            <input
              type="radio"
              name="exactness"
              checked={mode === pooled}
              onChange={() => setPooled(mode)}
            />
            <span>
              {mode ? "Pooled" : "Per width"}{" "}
              <b>{(mode ? overall : separate).accepted * 6.25}%</b>
            </span>
          </label>
        ))}
      </div>
      {rows.map((row, index) => (
        <div className={styles.row} key={index}>
          <div className={styles.line}>
            {index ? "Two drafts" : "One draft"}
            <strong>
              P(A) = {counts[index]}/8 = {counts[index] * 12.5}%
            </strong>
          </div>
          <div className={styles.cases}>
            {row.map(({ draft, token, accepted }, column) => (
              <div key={column}>
                <span className="sr-only">Drafts </span>
                {draft}
                <span className={styles.token} data-token={token}>
                  <span className="sr-only">
                    {accepted ? " Accepted " : " Fallback "}
                  </span>
                  {token}
                  {!accepted && <sup aria-hidden="true">*</sup>}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
      <figcaption>
        <div role="status" aria-atomic="true">
          <strong>{accepted}/16 accept a draft. </strong>
          {2 * target}/16 return A ({target * 12.5}%).
          <span className="sr-only">
            {" "}
            A rates by width are {counts[0] * 12.5}% and {counts[1] * 12.5}%.
          </span>
        </div>
        All 16 cases are equally likely. Each square shows the output below its
        drafts. An asterisk marks a correction.
      </figcaption>
    </figure>
  );
}

const prompts = widths["1,2"].rows.map((row) => row.prompt);

export function PythiaExplorer({ fixed = false }: { fixed?: boolean }) {
  const [index, setIndex] = useState(-1);
  const labels = fixed ? ["RRS", "Calibrated K-SEQ"] : ["Per width", "Pooled"];
  const title = fixed ? "Fixed-width methods" : "Random-width optima";
  const results = fixed ? comparison : widths;

  return (
    <figure className={styles.explorer} aria-label={title}>
      <label>
        Prompt
        <select
          aria-label={title + ", prompt"}
          value={index}
          onChange={(event) => setIndex(Number(event.target.value))}
        >
          <option value={-1}>Mean of all 12 prompts</option>
          {prompts.map((prompt, i) => (
            <option key={prompt} value={i}>
              {prompt.split("\n")[0]}
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite" aria-atomic="true">
        {index >= 0 && <div className={styles.prompt}>{prompts[index]}</div>}
        {Object.entries(results).map(([schedule, data]) => {
          const result = index === -1 ? data.mean : data.rows[index];
          const rates =
            "pooled" in result
              ? [result.separate, result.pooled]
              : [result.recursive, result.calibrated];
          const gain = Math.abs(result.gain_pp) < 1e-10 ? 0 : result.gain_pp;
          const count =
            schedule === "1,2,4,8"
              ? "1, 2, 4 or 8"
              : schedule.replace(",", " or ");
          return (
            <div className={styles.pair} key={schedule}>
              <div className={styles.line}>
                <strong>
                  {count} {schedule === "1" ? "draft" : "drafts"}
                </strong>
                <span>
                  {gain > 0 && "+"}
                  {gain.toFixed(2)} points
                </span>
              </div>
              {rates.map((rate, i) => (
                <div className={styles.rate} key={labels[i]}>
                  {labels[i]}
                  <span
                    aria-hidden="true"
                    style={{ transform: "scaleX(" + rate + ")" }}
                  />
                  {(rate * 100).toFixed(2)}%
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <figcaption>
        All bars use the same 0% to 100% acceptance scale. Gains use the
        unrounded probabilities and are in percentage points.
      </figcaption>
    </figure>
  );
}
