"use client";

import { useEffect, useRef } from "react";
import "./lab-cursor.css";

const mousePreference =
  "screen and (not (pointer: coarse)) and (prefers-reduced-motion: no-preference) and (forced-colors: none)";
const controls =
  'a[href], button, summary, [role="button"], [role="tab"], .version-options label';
const native =
  'input:not([type="radio"]), textarea, select, iframe, [contenteditable], :disabled, [aria-disabled="true"]';
const shift = (delta: number) => Math.max(-9, Math.min(9, delta * 0.22));

export function LabCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = ref.current;
    if (!cursor) return;
    const preference = matchMedia(mousePreference);
    const root = document.documentElement;
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true, capture: true };
    let x = 0;
    let y = 0;

    const hide = () => {
      if (!cursor.dataset.mode) return;
      root.classList.remove("lab-cursor-active");
      cursor.removeAttribute("data-mode");
      cursor.removeAttribute("data-pressed");
    };

    const show = (target: Element | null, pressed = false) => {
      if (!target || target.closest(native)) return hide();
      const action = target.closest(controls);
      if (
        !action &&
        target.closest(
          "p, pre, code, blockquote, td, th, dd, dt, .article-copy",
        )
      ) {
        return hide();
      }

      let mode = "idle";
      if (target.matches(".fossil canvas[data-active]")) {
        mode = "turn";
      } else if (action && target.closest(".cover")) {
        mode = "open";
      } else if (action?.hasAttribute("download")) {
        mode = "download";
      } else if (action) {
        mode = "link";
        const rect = action.getBoundingClientRect();
        // Only the light pulls toward a control. The tip stays on the hit point.
        const dx = shift(rect.left + rect.width / 2 - x);
        const dy = shift(rect.top + rect.height / 2 - y);
        cursor.style.setProperty("--pull", `${dx}px ${dy}px`);
      }

      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      cursor.toggleAttribute("data-pressed", pressed);
      if (cursor.dataset.mode !== mode) {
        cursor.dataset.mode = mode;
        root.classList.add("lab-cursor-active");
      }
    };

    const track = (event: PointerEvent) => {
      if (!preference.matches || event.pointerType !== "mouse") return hide();
      x = event.clientX;
      y = event.clientY;
      // The shell still owns pointerup when a drag ends outside its canvas.
      const target =
        event.type === "pointerup"
          ? document.elementFromPoint(x, y)
          : event.target;
      show(
        target instanceof Element ? target : null,
        Boolean(event.buttons & 1),
      );
    };
    const refresh = () => {
      if (cursor.dataset.mode && !cursor.hasAttribute("data-pressed")) {
        show(document.elementFromPoint(x, y));
      }
    };

    for (const type of ["pointermove", "pointerdown", "pointerup"] as const) {
      document.addEventListener(type, track, options);
    }
    // The canvas can disappear under a stationary pointer.
    document.addEventListener(
      "webglcontextlost",
      (event) => {
        if (
          cursor.dataset.mode === "turn" &&
          event.target === document.querySelector(".fossil canvas")
        ) {
          hide();
        }
      },
      options,
    );
    for (const type of [
      "pointercancel",
      "dragstart",
      "keydown",
      "visibilitychange",
    ]) {
      document.addEventListener(type, hide, options);
    }
    root.addEventListener("pointerleave", hide, { signal: listeners.signal });
    window.addEventListener("blur", hide, { signal: listeners.signal });
    window.addEventListener("scroll", refresh, options);
    window.addEventListener("resize", refresh, options);
    preference.addEventListener("change", hide, options);
    return () => {
      listeners.abort();
      hide();
    };
  }, []);

  return (
    <div ref={ref} className="lab-cursor" aria-hidden="true">
      <span className="cursor-light" />
      <span className="cursor-tip">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path className="turn" d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
          <path className="open" d="M4 12h16m-7-7 7 7-7 7" />
          <path className="download" d="M12 3v12m-5-5 5 5 5-5M5 19h14" />
        </svg>
      </span>
    </div>
  );
}
