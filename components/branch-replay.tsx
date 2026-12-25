"use client";

import { useState } from "react";
import replay from "@/app/research/mc-ucb/article/replay.json";

const count = new Intl.NumberFormat("en-US");
export const rules = [
  { key: "ucb", label: "MC-UCB" },
  { key: "gated", label: "Fresh gates" },
] as const;
export const end = replay.ucb.length - 1;

// Vertical centers of the two currents, as percentages of the artwork height.
// The horizontal slots show mistake order, not the time between episodes.
const channels = {
  direct: [31, 21, 16, 14, 15, 18, 20, 21, 25, 34],
  detour: [68, 71, 74, 74, 74, 77, 80, 81, 77, 66],
};

export function BranchMap({
  rule,
  step,
}: {
  rule: keyof typeof replay;
  step: number;
}) {
  const mistakes = replay[rule].slice(1, end);
  return (
    <div className="branch-map" aria-hidden="true">
      <img
        src="/branch-river.webp"
        width="1560"
        height="780"
        loading="lazy"
        alt=""
      />
      <span>Direct</span>
      <span>Detour</span>
      {mistakes.map(({ missed }, index) => (
        <i
          key={index}
          style={{
            left: 21.2 + 6.4 * index + "%",
            top:
              channels[missed === "direct" ? "direct" : "detour"][index] +
              "%",
            opacity: Number(index < step),
          }}
          data-current={index + 1 === step}
        >
          {index + 1}
        </i>
      ))}
    </div>
  );
}

export function useBranchReplay() {
  const [rule, setRule] = useState<keyof typeof replay>("ucb");
  const frames = replay[rule];
  const [step, setStep] = useState(end);
  const frame = frames[step];
  const seen = frames.slice(1, Math.min(step + 1, end));
  const detour = seen.filter((event) => event.missed === "detour").length;
  const visits = frame.detour + detour;
  const episode = "Episode " + count.format(frame.episode);

  const event = frame.missed
    ? `Mistake ${step} of ${end - 1} on the ${frame.missed} route.`
    : step === 0
      ? "The direct route earned 1."
      : detour === end - 1
        ? `All ${detour} mistakes were on the detour.`
        : `${end - 1 - detour} mistakes on the direct route, ${detour} on the detour.`;

  return { rule, setRule, step, setStep, frame, visits, episode, event };
}

export function BranchReplay() {
  const { rule, setRule, step, setStep, frame, visits, episode, event } =
    useBranchReplay();
  return (
    <figure className="branch" aria-label="Branch experiment, seed 0">
      <div className="branch-rules" role="group" aria-label="Exploration rule">
        {rules.map(({ key, label }) => (
          <button
            key={key}
            aria-pressed={key === rule}
            onClick={() => setRule(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <BranchMap rule={rule} step={step} />
      <div className="branch-progress">
        <label htmlFor="home-replay">{episode}</label>
        <button onClick={() => setStep(step === end ? 1 : end)}>
          {step === end ? "First mistake" : "Full run"}
        </button>
      </div>
      <input
        type="range"
        id="home-replay"
        min={0}
        max={end}
        value={step}
        aria-label="Step through the mistakes"
        aria-valuetext={episode + ". " + event}
        onChange={(event) => setStep(event.currentTarget.valueAsNumber)}
      />
      <figcaption>
        <div role="status" aria-atomic="true">
          {visits ? (
            <>
              Successful detours{" "}
              <strong>
                {count.format(frame.detour)} of {count.format(visits)}
              </strong>
            </>
          ) : (
            <strong>No detours yet</strong>
          )}
          <span className="sr-only">
            {episode}. {event}
          </span>
        </div>
        <span aria-hidden="true">Seed 0. {event}</span>
      </figcaption>
    </figure>
  );
}
