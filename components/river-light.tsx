import { useEffect, useRef } from "react";
import type { createRiverStone } from "@/lib/river-stone";
import { mousePreference } from "./pointer-field";
import styles from "./river-light.module.css";

export function RiverLight() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const map = canvas?.parentElement;
    if (!canvas || !map) return;
    const preference = matchMedia(mousePreference);
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let stone: ReturnType<typeof createRiverStone>;
    let started = false;
    let frame = 0,
      last = 0,
      amount = 0;
    let x = 0,
      y = 0,
      targetX = 0,
      targetY = 0;

    const leave = () => {
      map.removeAttribute("data-preview");
      map.removeAttribute("data-flow");
      canvas.removeAttribute("data-lit");
      targetX = targetY = 0;
      if (stone && amount && !frame) frame = requestAnimationFrame(draw);
    };
    const stop = () => {
      amount = last = x = y = 0;
      cancelAnimationFrame(frame);
      frame = 0;
      leave();
    };
    const draw = (now: number) => {
      frame = 0;
      if (!stone) return;
      const active = Number(!!map.dataset.flow);
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const mix = 1 - Math.exp(-dt / (active ? 72 : 42));
      x += (targetX - x) * mix;
      y += (targetY - y) * mix;
      amount += (active - amount) * mix;
      if (!active && amount < 0.025) return stop();
      stone.draw(x, y, amount);
      canvas.toggleAttribute("data-lit", !!active);
      if (
        Math.abs(targetX - x) +
          Math.abs(targetY - y) +
          Math.abs(active - amount) >
        0.002
      )
        frame = requestAnimationFrame(draw);
      else last = 0;
    };
    const load = async () => {
      started = true;
      const image = new Image();
      image.src = "/branch-relief.webp";
      const [{ createRiverStone }] = await Promise.all([
        import("@/lib/river-stone"),
        image.decode(),
      ]);
      if (
        listeners.signal.aborted ||
        !preference.matches ||
        !map.dataset.flow
      ) {
        started = false;
        return;
      }
      stone = createRiverStone(canvas, image);
      if (stone) frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return stop();
      if (!preference.matches) return;
      const box = map.getBoundingClientRect();
      const u = event.clientX - box.left - box.width * 0.509;
      const v = event.clientY - box.top - box.height * 0.496;
      const distance = Math.max(box.width * 0.14, Math.hypot(u, v));
      targetX = Math.tanh(u / (box.width * 0.18));
      targetY = Math.tanh(v / (box.height * 0.32));
      const bank =
        Math.abs(v / distance) < 0.32 ? "both" : v < 0 ? "direct" : "detour";
      if (map.dataset.flow !== bank) map.dataset.flow = bank;
      if (!started) void load().catch(stop);
      if (stone && !frame) frame = requestAnimationFrame(draw);
    };
    // After Escape, keep the preview dismissed until a new pointer entry.
    map.addEventListener(
      "pointerover",
      (event) => {
        map.toggleAttribute("data-preview", event.pointerType === "mouse");
      },
      options,
    );
    map.addEventListener("pointermove", move, options);
    map.addEventListener("pointerleave", leave, options);
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        stone = undefined;
        stop();
      },
      options,
    );
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    });
    observer.observe(map);
    map.addEventListener("pointercancel", stop, options);
    map.addEventListener("dragstart", stop, options);
    window.addEventListener("blur", stop, options);
    document.addEventListener("visibilitychange", stop, options);
    document.addEventListener("keydown", stop, options);
    preference.addEventListener("change", stop, options);
    return () => {
      listeners.abort();
      observer.disconnect();
      stop();
      stone?.dispose();
    };
  }, []);

  return (
    <>
      <svg className={styles.streams} viewBox="0 0 900 450" aria-hidden="true">
        <path
          pathLength="100"
          d="M51 246 C166 246 205 95 295 79 S453 72 539 94 S621 76 666 128 S749 192 855 213"
        />
        <path
          pathLength="100"
          d="M51 246 C149 286 196 331 305 321 S451 332 544 358 S661 398 728 340 S808 240 855 213"
        />
      </svg>
      <canvas
        className={styles.stone}
        ref={ref}
        width="352"
        height="352"
        aria-hidden="true"
      />
    </>
  );
}
