"use client";

import { useState } from "react";
import replay from "./replay.json";
import results from "./results.json";
import styles from "./study.module.css";

const count = new Intl.NumberFormat("en-US");
const methods = [
  { key: "ucb", name: "MC-UCB" },
  { key: "gated", name: "Fresh gates" },
] as const;

// Each branch replay stops at episode 1, each mistake in order, and episode 20,000.
const end = replay.ucb.length - 1;

export function Replay() {
  const [method, setMethod] = useState<keyof typeof replay>("ucb");
  const [step, setStep] = useState(end);
  const frames = replay[method];
  const frame = frames[step];
  const mistakes = frames.slice(1, end);
  const seen = mistakes.slice(0, step);
  const detourMisses = seen.filter(({ missed }) => missed === "detour").length;
  const detours = frame.detour + detourMisses;
  const episode = "Episode " + count.format(frame.episode);
  const event = frame.missed
    ? "Mistake " + step + " on the " + frame.missed + " route."
    : step === 0
      ? "The direct route earned 1."
      : "End of the run.";

  return (
    <figure
      className={styles.replay}
      aria-label="Replay of the branch experiment, seed 0"
    >
      <div
        className={"version-options " + styles.options}
        role="group"
        aria-label="Exploration rule"
      >
        {methods.map(({ key, name }) => (
          <label key={key}>
            <input
              type="radio"
              name="branch-rule"
              value={key}
              checked={method === key}
              onChange={() => setMethod(key)}
            />
            <span>{name}</span>
          </label>
        ))}
      </div>
      <div className={styles.trackTitle}>Route taken on each mistake</div>
      <div className={styles.tracks} aria-hidden="true">
        <span>Direct</span>
        <span>Detour</span>
        {mistakes.map(({ missed }, index) => (
          <div className={styles.slot} key={index}>
            <span
              className={styles.mark}
              data-route={missed}
              data-current={step === index + 1}
              hidden={index >= step}
            >
              {index + 1}
            </span>
          </div>
        ))}
      </div>
      <div className={styles.position}>
        <label htmlFor="branch-step">{episode}</label>
        <button type="button" onClick={() => setStep(step === end ? 1 : end)}>
          {step === end ? "First mistake" : "Full run"}
        </button>
      </div>
      <input
        id="branch-step"
        className={styles.scrub}
        type="range"
        min={0}
        max={end}
        step={1}
        value={step}
        onChange={(e) => setStep(e.currentTarget.valueAsNumber)}
        aria-label="Step through the mistakes"
        aria-valuetext={episode + ". " + event}
      />
      <div aria-live="polite" aria-atomic="true">
        <p className={styles.event}>
          {step === end ? (
            <>
              Of the {seen.length} mistakes, {seen.length - detourMisses} came
              on the direct route and {detourMisses} on the detour.
            </>
          ) : (
            event
          )}
        </p>
        <div className={styles.returns}>
          <ReturnMean
            label="All episodes"
            wins={frame.direct + frame.detour}
            visits={frame.episode}
          />
          <ReturnMean
            label="Detours only"
            wins={frame.detour}
            visits={detours}
          />
        </div>
      </div>
      <figcaption>
        Mean reward through episode {count.format(frame.episode)} in the branch
        experiment, seed 0. The slider stops at each mistake.
      </figcaption>
    </figure>
  );
}

function ReturnMean({
  label,
  wins,
  visits,
}: {
  label: string;
  wins: number;
  visits: number;
}) {
  return (
    <div>
      {label}
      <strong>{visits ? (wins / visits).toFixed(4) : "N/A"}</strong>
      <span>
        {visits
          ? count.format(wins) + " of " + count.format(visits) + " paid 1"
          : "No detours yet"}
      </span>
    </div>
  );
}

const cases = {
  branch:
    "One route goes straight to the final choice. The other passes through an extra state. Both can earn 1.",
  merge:
    "Remove the detour. Both first moves now lead directly to the same final choice.",
  split:
    "Each route has its own copy of the final state, so the learner keeps a separate set of counts for each.",
  layered:
    "Each route visits a different intermediate state before reaching the same final choice. Every episode lasts three steps.",
  noisy:
    "Both first moves go straight to the final state. Add independent uniform noise between −0.25 and 0.25 to the last reward.",
  noisy_branch:
    "Keep the detour and add independent uniform noise between −0.25 and 0.25 to the last reward.",
  offset:
    "Both first moves lead to the same state. Action 1 earns an extra 0.25 on the way there.",
  delay:
    "Choosing the better final action starts a wait. Each step has a 50% chance to end the wait and advance to the reward of 1.",
  chain:
    "Eight states with eight actions each lead to a shared final choice. All rewards come at the end.",
  leaky:
    "Exiting pays 1. The other action pays −0.25 and returns to the same state half the time. Its optimal value is 0.25.",
  twins:
    "Two routes can reach a state where a greedy tie costs 0.5. Compare start loss with worst loss to see what evaluation from the start misses.",
  trap: "Exit costs 1. A loop costs 1/32 and ends the episode with probability 1/64. Training cuts off at 16 steps. Evaluation uses the full process.",
  uncapped:
    "The same costs and probabilities as Trap, with every episode allowed to finish. Compare start loss at 20,000 episodes.",
} satisfies Record<keyof typeof results, string>;

const metrics = {
  q_error: [
    "Action error",
    "Largest absolute difference between an action estimate and its optimal value. Untried actions start at zero.",
  ],
  v_error: [
    "State error",
    "Largest absolute difference between the mean return across all visits to a state and its optimal value.",
  ],
  greedy_loss: [
    "Start loss",
    "Optimal return minus the expected return of the learned greedy policy, both measured from the start.",
  ],
  worst_loss: [
    "Worst loss",
    "Largest loss in expected return from following the learned greedy policy across all states, including the start.",
  ],
};
const checkpoints = [100, 1000, 5000, 20000];
const labels: Record<string, string> = {
  ucb: "MC-UCB",
  gated: "Gate",
  epsilon: "Uniform",
  td: "TD",
  "random 0.5": "Random c = 0.5",
  "random 1": "Random c = 1",
  "random 2": "Random c = 2",
};

export function Explorer() {
  const [example, setExample] = useState<keyof typeof results>("branch");
  const [metric, setMetric] = useState<keyof typeof metrics>("q_error");
  const [seed, setSeed] = useState(-1);
  const [time, setTime] = useState(checkpoints.length - 1);
  const rows = Object.entries(results[example]).map(([method, frames]) => ({
    label: labels[method],
    values: frames.map((frame) => {
      const samples = frame[metric];
      return seed < 0
        ? samples.reduce((sum, x) => sum + x, 0) / samples.length
        : samples[seed];
    }),
  }));
  // Hold the scale fixed when moving between checkpoints within a comparison.
  const scale = Math.max(...rows.flatMap(({ values }) => values));
  const [metricName, description] = metrics[metric];
  return (
    <figure className={styles.explorer} aria-label="Benchmark results">
      <div className={styles.filters}>
        <label>
          Case
          <select
            value={example}
            onChange={(e) => setExample(e.target.value as keyof typeof results)}
          >
            {Object.keys(cases).map((name) => (
              <option key={name} value={name}>
                {name[0].toUpperCase() + name.slice(1).replace("_", " ")}
              </option>
            ))}
          </select>
        </label>
        <label>
          Measure
          <select
            value={metric}
            onChange={(e) => setMetric(e.target.value as keyof typeof metrics)}
          >
            {Object.entries(metrics).map(([key, [name]]) => (
              <option value={key} key={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Seed
          <select
            value={seed}
            onChange={(e) => setSeed(Number(e.target.value))}
          >
            <option value={-1}>Mean of 12</option>
            {results.branch.ucb[0].q_error.map((_, i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className={styles.caseNote}>{cases[example]}</p>
      <div className={styles.episodes}>Training episodes</div>
      <div
        className={"version-options " + styles.options}
        role="group"
        aria-label="Training episodes"
      >
        {checkpoints.map((n, i) => (
          <label key={n}>
            <input
              type="radio"
              name="episodes"
              value={n}
              checked={time === i}
              onChange={() => setTime(i)}
            />
            <span>{count.format(n)}</span>
          </label>
        ))}
      </div>
      <div className={styles.chart} aria-live="polite" aria-atomic="true">
        <p className="sr-only">
          {metricName} after {count.format(checkpoints[time])} episodes in{" "}
          {example.replace("_", " ")},{" "}
          {seed < 0 ? "mean of 12 seeds" : "seed " + seed}
        </p>
        <dl data-extended={rows.length > 4}>
          {rows.map(({ label, values }) => (
            <div className={styles.result} key={label}>
              <dt>{label}</dt>
              <dd>
                <div
                  className={styles.bar}
                  aria-hidden="true"
                  style={{
                    transform:
                      "scaleX(" + (scale ? values[time] / scale : 0) + ")",
                  }}
                />
                {values[time] > 0 && values[time] < 0.00005
                  ? "<0.0001"
                  : values[time].toFixed(4)}
              </dd>
            </div>
          ))}
        </dl>
        {rows.every(({ values }) => values[time] === 0) && (
          <p>All methods have zero loss here.</p>
        )}
      </div>
      <figcaption>
        {description}{" "}
        {seed < 0 && "Each run is scored before averaging across seeds. "}
        {scale > 0 && (
          <>
            The scale runs from 0 to {scale.toFixed(4)} across all four
            checkpoints.
          </>
        )}
        {rows.length > 4 && (
          <p>
            Random runs use MC-UCB with random initial actions and random tie
            breaking. The bonus coefficient <i>c</i> varies. Evaluation still
            breaks ties by action number.
          </p>
        )}
      </figcaption>
    </figure>
  );
}
