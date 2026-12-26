"use client";

import { useEffect, useRef, useState } from "react";
import { createStrata } from "@/lib/strata";
import { markPath } from "./lab-mark";
import { watchModel } from "./pointer-field";
import styles from "./strata.module.css";

const views = ["Sculpture", "Layers", "Original"] as const;
type View = (typeof views)[number];
const start = -20;

export function Strata() {
  const [view, setView] = useState<View>("Sculpture");
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const select = useRef<(next: View) => void>(null);
  useEffect(() => {
    const canvas = ref.current;
    const piece = canvas?.parentElement;
    if (!canvas || !piece) return;
    const mark = new Image();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const { signal } = events;
    let model: ReturnType<typeof createStrata>;
    let frame = 0,
      last = 0,
      size = 0;
    let inView = false;
    let active: View = "Sculpture";
    let drag: { x: number; y: number; id: number; angle: number } | null = null;
    let angle = start,
      yaw = start,
      split = 0;
    const light = new Float32Array(4);
    const target = new Float32Array(4);
    function paint(now: number) {
      frame = 0;
      if (
        !model ||
        !canvas ||
        !size ||
        !inView ||
        document.hidden ||
        active === "Original"
      ) {
        last = 0;
        return;
      }
      const dt = last ? Math.min(80, now - last) : 16;
      let moving = false;
      function follow(value: number, to: number, time: number) {
        if (reduced.matches || Math.abs(value - to) < 0.001) return to;
        moving = true;
        return to + (value - to) * Math.exp(-dt / time);
      }
      for (let i = 0; i < 4; i++) light[i] = follow(light[i], target[i], 64);
      split = follow(split, Number(active === "Layers"), 95);
      yaw = drag ? angle : follow(yaw, angle, 68);
      const tilt = light[0] * light[2] * 0.22;
      const pitch = 0.24 + 0.11 * split + light[1] * light[2] * 0.12;
      model.draw(
        moving || drag ? Math.min(536, size) : size,
        (yaw * Math.PI) / 180 + tilt,
        pitch,
        split,
        light,
      );
      if (!canvas.hasAttribute("data-active")) canvas.dataset.active = "";
      last = moving ? now : 0;
      if (moving) request();
    }
    function request() {
      if (
        !frame &&
        model &&
        inView &&
        !document.hidden &&
        active !== "Original"
      )
        frame = requestAnimationFrame(paint);
    }
    const turn = (next: number) => {
      angle = Math.max(-180, Math.min(180, next));
      canvas.setAttribute("aria-valuenow", String(Math.round(angle)));
      request();
    };
    const release = () => {
      if (drag && canvas.hasPointerCapture(drag.id))
        canvas.releasePointerCapture(drag.id);
      drag = null;
      request();
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) request();
    });
    observer.observe(piece);
    // Supersample only the settled frame so thin edges stay sharp on 1x screens.
    const resize = new ResizeObserver(([entry]) => {
      size = Math.min(1100, Math.round(entry.contentRect.width * 2));
      request();
    });
    resize.observe(piece);
    select.current = (next) => {
      release();
      active = next;
      target.fill(0);
      if (next === "Original") delete canvas.dataset.active;
      turn(next === "Layers" ? -29 : start);
    };
    function stop() {
      events.abort();
      observer.disconnect();
      resize.disconnect();
      release();
      cancelAnimationFrame(frame);
      model?.destroy();
      model = undefined;
      select.current = null;
      if (canvas) delete canvas.dataset.active;
    }
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        stop();
        setReady(false);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        canvas.setPointerCapture(e.pointerId);
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: yaw };
        target.fill(0);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointermove",
      (e) => {
        if (drag?.id === e.pointerId)
          turn(drag.angle + (300 * (e.clientX - drag.x)) / canvas.clientWidth);
      },
      { signal },
    );
    // Chromium can treat a fast turn as a fling and swallow the next tap.
    // Only claim horizontal, single-finger drags. Leave scrolling and zoom native.
    canvas.addEventListener(
      "touchmove",
      (event) => {
        if (!drag || !event.cancelable || event.touches.length !== 1) return;
        const touch = event.touches[0];
        if (Math.abs(touch.clientX - drag.x) > Math.abs(touch.clientY - drag.y))
          event.preventDefault();
      },
      { passive: false, signal },
    );
    canvas.addEventListener("lostpointercapture", release, { signal });
    window.addEventListener("blur", release, { signal });
    canvas.addEventListener(
      "keydown",
      (e) => {
        const steps: Record<string, number> = {
          ArrowRight: angle + 15,
          ArrowLeft: angle - 15,
          ArrowUp: angle + 15,
          ArrowDown: angle - 15,
          Home: -180,
          End: 180,
          Escape: active === "Layers" ? -29 : start,
        };
        if (!Object.hasOwn(steps, e.key)) return;
        e.preventDefault();
        turn(steps[e.key]);
      },
      { signal },
    );
    watchModel(
      canvas,
      (x, y, amount, speed) => {
        if (drag || reduced.matches || active === "Original") return;
        if (amount) {
          target[0] = x;
          target[1] = y;
        }
        target[2] = amount;
        target[3] = speed;
        request();
      },
      signal,
    );
    reduced.addEventListener(
      "change",
      () => {
        target.fill(0);
        request();
      },
      { signal },
    );
    document.addEventListener("visibilitychange", request, { signal });
    mark.src = markPath;
    void mark
      .decode()
      .then(() => {
        if (signal.aborted) return;
        model = createStrata(canvas, mark);
        if (!model) return stop();
        setReady(true);
        request();
      })
      .catch(stop);
    return stop;
  }, []);

  const original = view === "Original";
  const src = original
    ? markPath
    : view === "Layers"
      ? "/strata-open.webp"
      : "/strata.webp";
  return (
    <figure className={styles.figure}>
      <div className={styles.piece}>
        <img
          draggable={false}
          fetchPriority="high"
          src={ready && !original ? "/strata.webp" : src}
          width="960"
          height="960"
          alt={
            original
              ? "The original Shaligram Labs mark"
              : view === "Layers"
                ? "The mark separated into three groups of blue plates"
                : "Blue metal plates tracing the Shaligram Labs mark"
          }
        />
        <canvas
          ref={ref}
          role="slider"
          tabIndex={0}
          aria-label="Rotate the Shaligram sculpture"
          aria-valuemin={-180}
          aria-valuemax={180}
          aria-valuenow={start}
          aria-describedby="strata-help"
        />
      </div>
      <figcaption>
        <div className="views" role="group" aria-label="Shaligram mark view">
          {views.map((v) => (
            <button
              type="button"
              key={v}
              aria-pressed={view === v}
              onClick={() => {
                select.current?.(v);
                setView(v);
              }}
            >
              {v}
            </button>
          ))}
        </div>
        <span id="strata-help" className={styles.hint}>
          {ready && !original && (
            <>
              <span>Drag to rotate</span>
              <span>Arrow keys rotate. Escape resets.</span>
            </>
          )}
        </span>
      </figcaption>
    </figure>
  );
}
