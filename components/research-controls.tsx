"use client";

import { useId, useRef } from "react";

export function IntegrationTabs<T extends string>({
  options,
  value,
  onChange,
  panelId,
  label = "Agent integration",
}: {
  options: T[];
  value: T;
  onChange: (value: T) => void;
  panelId: string;
  label?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={root}
      className="integration-tabs"
      role="tablist"
      aria-label={label}
    >
      {options.map((option, index) => (
        <button
          key={option}
          role="tab"
          id={`${panelId}-tab-${index}`}
          aria-controls={panelId}
          aria-selected={value === option}
          tabIndex={value === option ? 0 : -1}
          onClick={() => onChange(option)}
          onKeyDown={(event) => {
            const next =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? options.length - 1
                  : event.key === "ArrowRight"
                    ? (index + 1) % options.length
                    : event.key === "ArrowLeft"
                      ? (index - 1 + options.length) % options.length
                      : undefined;
            if (next === undefined) return;
            event.preventDefault();
            const target = options[next];
            if (target === undefined) return;
            onChange(target);
            root.current
              ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
              [next]?.focus();
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function BudgetScrubber({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="budget-scrubber">
      <label htmlFor={id}>
        <span>Schema budget</span>
        <output htmlFor={id}>
          {value.toLocaleString()} <span>tokens</span>
        </output>
      </label>
      <div className="scrubber-track">
        <input
          id={id}
          type="range"
          min="0"
          max="25000"
          step="100"
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-valuetext={`${value.toLocaleString()} schema tokens`}
        />
      </div>
      <div className="scrubber-scale" aria-hidden="true">
        <span>0</span>
        <span>12,500</span>
        <span>25,000</span>
      </div>
      <div className="budget-presets">
        {[400, 18500, 25000].map((budget) => (
          <button
            key={budget}
            aria-pressed={value === budget}
            onClick={() => onChange(budget)}
          >
            {budget.toLocaleString()}
          </button>
        ))}
      </div>
    </div>
  );
}
