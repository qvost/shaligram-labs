"use client";

import { useEffect, useRef } from "react";
import { createSculpture, type Shape } from "@/lib/sculpture";
import { watchModel } from "./pointer-field";

export function Sculpture({ shape }: { shape: Shape }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const listeners = new AbortController();
    const { signal } = listeners;
    let renderer: ReturnType<typeof createSculpture>;
    let frame = 0;
    let previous = 0;
    let x = 0,
      y = 0,
      toX = 0,
      toY = 0,
      light = 0,
      toLight = 0;

    const stop = () => {
      listeners.abort();
      cancelAnimationFrame(frame);
      renderer?.destroy();
      delete canvas.dataset.painted;
    };
    const paint = (time: number) => {
      frame = 0;
      const bounds = canvas.getBoundingClientRect();
      // A scroll can move the sculpture away while it is returning to rest.
      if (bounds.bottom <= 0 || bounds.top >= innerHeight || reduced.matches) {
        previous = x = y = toX = toY = light = toLight = 0;
        delete canvas.dataset.painted;
        return;
      }
      const delta = previous ? time - previous : 16;
      const amount = 1 - Math.exp(-delta / 72);
      x += (toX - x) * amount;
      y += (toY - y) * amount;
      light += (toLight - light) * amount;
      const settled =
        Math.abs(toX - x) + Math.abs(toY - y) + Math.abs(toLight - light) <
        0.001;
      previous = settled ? 0 : time;
      if (settled && !toX && !toY && !toLight) {
        delete canvas.dataset.painted;
        return;
      }
      // Supersample small shapes, with a lower pixel budget during motion.
      const width = Math.min(
        settled ? 852 : 560,
        Math.ceil(bounds.width * Math.max(devicePixelRatio, 1.6)),
      );
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round(width / 1.42);
      }
      renderer ??= createSculpture(canvas, shape);
      if (!renderer) return stop();
      renderer.paint(x, y, light);
      if (!canvas.hasAttribute("data-painted")) canvas.dataset.painted = "";
      if (!settled) frame = requestAnimationFrame(paint);
    };
    const aim = (u: number, v: number, strength: number, speed = 0) => {
      toX = u * strength * 0.43;
      toY = -v * strength * 0.19;
      toLight = strength * (1 + 0.45 * speed);
      if (!frame && (toLight || renderer)) frame = requestAnimationFrame(paint);
    };
    const reset = () => aim(0, 0, 0);
    watchModel(canvas, aim, signal);
    // Direct touch or pen motion stays local to the canvas.
    canvas.addEventListener(
      "pointermove",
      (event) => {
        if (
          event.pointerType === "mouse" ||
          reduced.matches ||
          !event.isPrimary
        )
          return;
        aim(
          (2 * event.offsetX) / canvas.clientWidth - 1,
          (2 * event.offsetY) / canvas.clientHeight - 1,
          1,
        );
      },
      { signal },
    );
    canvas.addEventListener(
      "pointerleave",
      (event) => {
        if (event.pointerType !== "mouse") reset();
      },
      { signal },
    );
    canvas.addEventListener("pointercancel", reset, { signal });
    canvas.addEventListener("webglcontextlost", stop, { signal });
    reduced.addEventListener("change", reset, { signal });
    return stop;
  }, [shape]);
  return (
    <div className="sculpture" aria-hidden="true">
      <img
        loading="lazy"
        alt=""
        src={`/${shape}.webp`}
        width="880"
        height="620"
      />
      <canvas ref={ref} width="852" height="600" />
    </div>
  );
}
