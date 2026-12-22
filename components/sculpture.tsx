"use client";

import { useEffect, useRef } from "react";
import { createSculpture, type Shape } from "@/lib/sculpture";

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
      toY = 0;

    const stop = () => {
      listeners.abort();
      cancelAnimationFrame(frame);
      renderer?.destroy();
      delete canvas.dataset.painted;
    };
    const paint = (time: number) => {
      frame = 0;
      const delta = previous ? time - previous : 16;
      const amount = reduced.matches ? 1 : 1 - Math.exp(-delta / 94);
      x += (toX - x) * amount;
      y += (toY - y) * amount;
      const settled = Math.abs(toX - x) + Math.abs(toY - y) < 0.001;
      previous = settled ? 0 : time;
      if (settled && !toX && !toY) {
        delete canvas.dataset.painted;
        return;
      }
      renderer ??= createSculpture(canvas, shape);
      if (!renderer) return stop();
      renderer.paint(x, y);
      canvas.dataset.painted = "";
      if (!settled) frame = requestAnimationFrame(paint);
    };
    const move = (event?: PointerEvent) => {
      if (reduced.matches) event = undefined;
      toX = event ? (event.offsetX / canvas.clientWidth - 0.5) * 0.86 : 0;
      toY = event ? (0.5 - event.offsetY / canvas.clientHeight) * 0.38 : 0;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const reset = () => move();
    canvas.addEventListener("pointermove", move, { signal });
    canvas.addEventListener("pointerdown", move, { signal });
    canvas.addEventListener("pointerleave", reset, { signal });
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
