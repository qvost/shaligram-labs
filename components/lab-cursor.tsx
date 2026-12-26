"use client";

import { useEffect, useRef } from "react";
import { createPointerField, mousePreference } from "./pointer-field";
import { createWake } from "./river-wake";
import "./lab-cursor.css";

const controls =
  'a[href], button, summary, [role="button"], [role="tab"], .version-options label';
const native =
  'input:not([type="radio"]), textarea, select, iframe, [contenteditable], :disabled, [aria-disabled="true"]';
const reactive =
  "h1 em, h1, .lead-study h3, .brand, .button, .contact-link, button, .masthead nav a, .footer-top nav a, .footer-connections a";
const clampTilt = (angle: number) => Math.max(-13, Math.min(13, angle));

export function LabCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = ref.current;
    if (!cursor) return;
    const preference = matchMedia(mousePreference);
    const root = document.documentElement;
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true, capture: true };
    let wake: ReturnType<typeof createWake>;
    let lit: HTMLElement | null = null;
    const field = createPointerField();
    let previous = 0;
    let velocity = 0;
    let speed = 0;
    let relax = 0;
    let x = 0;
    let y = 0;

    const illuminate = (next: HTMLElement | null, bounds?: DOMRect) => {
      if (lit !== next) {
        lit?.removeAttribute("data-lit");
        lit?.style.removeProperty("--light-at");
        lit = next;
      }
      if (!lit) return;
      const rect = bounds ?? lit.getBoundingClientRect();
      const u = x - rect.left;
      lit.style.setProperty("--light-at", `${u}px ${y - rect.top}px`);
      lit.toggleAttribute("data-lit", true);
    };

    const settle = () => {
      clearTimeout(relax);
      previous = velocity = speed = 0;
      cursor.style.removeProperty("--speed");
      cursor.style.removeProperty("--flex");
    };
    const hide = () => {
      settle();
      if (!cursor.dataset.mode) return;
      field.reset();
      wake?.reset();
      illuminate(null);
      root.classList.remove("lab-cursor-active");
      cursor.removeAttribute("data-mode");
      cursor.removeAttribute("data-pressed");
    };

    const show = (target: Element | null, pressed = false) => {
      if (
        !target ||
        target.closest(native) ||
        x > innerWidth - 12 ||
        y > innerHeight - 10
      )
        return hide();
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

      if (target.matches('canvas[role="slider"][data-active]')) {
        mode = "turn";
      } else if (target.closest(".branch-map")) {
        mode = action ? "step" : "river";
        if (action) {
          // Keep the glint on the rim so the number stays legible.
          const rect = action.getBoundingClientRect();
          const dx = rect.left + rect.width * 0.32 - x;
          const dy = rect.top + rect.height * 0.26 - y;
          cursor.style.setProperty("--glint", `${dx}px ${dy}px`);
        }
      } else if (action && target.closest(".cover")) {
        mode = "open";
      } else if (action?.hasAttribute("download")) {
        mode = "download";
      } else if (action) {
        mode = action.matches(".copy")
          ? "copy"
          : action.matches('[href^="mailto:"]')
            ? "mail"
            : "link";
      }

      const surface =
        mode === "step" ? null : target.closest<HTMLElement>(reactive);
      const rect =
        mode === "step" ? undefined : action?.getBoundingClientRect();
      const lean = rect
        ? clampTilt((x - rect.left - rect.width / 2) * 0.17)
        : 0;
      illuminate(surface, surface === action ? rect : undefined);
      cursor.style.setProperty("--lean", lean + "deg");
      const dark =
        Boolean(
          target.closest(
            '.spotlight, .button, .contact-link, button[aria-pressed="true"], .copy, [aria-selected="true"], .branch-map, .cover',
          ),
        ) &&
        !target.closest(
          '.spotlight .button, .cover[data-paper="uncede"], .cover[data-paper="random-width"], .cover:has(.volume-model)',
        );
      cursor.toggleAttribute("data-dark", dark);
      // Keep the icon clear of the label, including clipboard feedback.
      if (rect && (mode === "copy" || mode === "mail" || mode === "download")) {
        const top = rect.top >= 37 ? rect.top - 37 : rect.bottom + 6;
        cursor.style.setProperty("--hint-y", top - y + "px");
      } else {
        cursor.style.removeProperty("--hint-y");
      }
      cursor.toggleAttribute("data-low", y < 36);
      cursor.toggleAttribute("data-edge", x > innerWidth - 40);
      if (pressed) field.reset();
      else field.move(x, y, speed);
      const river = mode === "river";
      if (!pressed && (river || (mode === "idle" && !surface))) {
        wake ??= createWake(cursor);
        wake?.move(x, y, speed, river, dark);
      } else {
        wake?.reset();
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
      if (event.type === "pointermove" && !event.buttons) {
        const dt = event.timeStamp - previous;
        if (dt >= 120) settle();
        if (previous && dt > 0) {
          const dx = event.clientX - x;
          const dy = event.clientY - y;
          const distance = Math.hypot(dx, dy);
          // CSS pixels per millisecond, filtered by elapsed time across polling rates.
          const sample = Math.min(2.6, distance / dt);
          velocity += (sample - velocity) * (1 - Math.exp(-dt / 29));
          speed = Math.max(0, Math.min(1, (velocity - 0.14) / 1.5));
          const bend = ((dx - dy) / (distance || 1)) * speed * 6;
          cursor.style.setProperty("--speed", speed.toFixed(3));
          cursor.style.setProperty("--flex", bend + "deg");
        }
        previous = event.timeStamp;
        clearTimeout(relax);
        relax = window.setTimeout(() => {
          const moving = speed > 0;
          settle();
          if (moving && cursor.dataset.mode) field.move(x, y, 0);
        }, 85);
      } else settle();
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
      settle();
      wake?.reset();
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
          event.target instanceof HTMLCanvasElement &&
          event.target.matches('[role="slider"][data-active]')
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
      <svg
        className="cursor-tip"
        width="28"
        height="30"
        viewBox="0 0 28 30"
        fill="none"
        overflow="visible"
      >
        <defs>
          <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#001b66" />
            <stop offset=".55" stopColor="#2556ec" />
            <stop offset="1" stopColor="#83dcff" />
          </linearGradient>
          <linearGradient id="crease" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#a9f2ff" />
            <stop offset=".5" stopColor="#558aff" />
            <stop offset="1" stopColor="#112d93" />
          </linearGradient>
        </defs>
        <path className="leaf" d="M0 0 22 8Q18 15 13 17Z" fill="url(#leaf)" />
        <path className="fold" d="M0 0 18 16 12 22Z" fill="url(#crease)" />
        <path className="nib" d="M0 0 12 17 5 24Z" fill="url(#leaf)" />
        <path d="M0 0 12 17 10 18Z" fill="#eaf8ff" />
      </svg>
      <span className="cursor-action">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path className="copy-paper" d="M9 9h11v12H9z M5 15H3V3h11v2" />
          <path className="mail" d="M2 5h20v14H2z M2 6l10 8 10-8" />
          <path className="turn" d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
          <path className="open" d="M4 12h16m-7-7 7 7-7 7" />
          <path className="download" d="M12 3v12m-5-5 5 5 5-5M5 19h14" />
        </svg>
      </span>
    </div>
  );
}
