"use client";

import { useEffect, useRef, useState } from "react";
import { createShell } from "@/lib/fossil";
import { watchModel } from "./pointer-field";
import styles from "./fossil.module.css";

const views = ["Shell", "Cutaway", "Segments", "Points"] as const;
type View = (typeof views)[number];
const opening = 22;
const initialTilt = 0.04;

export function Fossil() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState<View>("Shell");
  const [still, setStill] = useState(false);
  const [turned, setTurned] = useState(false);
  const controls = useRef<{
    show(view: View): void;
    reveal(fraction: number): void;
    reset(): void;
  } | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const shell = createShell(canvas);
    if (!shell) {
      setStill(true);
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const listeners = new AbortController();
    const { signal } = listeners;
    let frame = 0;
    let deferred = false;
    let previous = 0;
    let slow = false;
    let angle = opening;
    let tilt = initialTilt;
    let yaw = angle;
    let pitch = tilt;
    let hoverX = 0;
    let hoverY = 0;
    const lamp = new Float32Array(4);
    let power = 0;
    let speed = 0;
    let split = 0;
    let scan = 0;
    let section = 0;
    let exposure = 1;
    let scrubbing = false;
    let mode: View = "Shell";
    let drag: {
      pointerId: number;
      x: number;
      y: number;
      angle: number;
      tilt: number;
      moved: boolean;
    } | null = null;

    const paint = (now: number) => {
      frame = 0;
      const bounds = canvas.getBoundingClientRect();
      if (document.hidden || bounds.bottom <= 0 || bounds.top >= innerHeight) {
        deferred = true;
        return;
      }
      const dt = previous && !deferred ? now - previous : 16;
      // Keep a stable drawing buffer during a gesture, then restore full detail.
      if (dt > 32) slow = true;
      previous = now;
      const follow = (value: number, target: number, speed: number) => {
        const delta = (value - target) * Math.exp(-dt / speed);
        return deferred || reduced.matches || Math.abs(delta) < 0.001
          ? target
          : target + delta;
      };
      const targetX = angle + hoverX;
      const targetY = tilt + hoverY;
      const layers = Number(mode === "Segments");
      const points = Number(mode === "Points");
      const cutaway = mode === "Cutaway" ? exposure : 0;
      yaw = drag ? targetX : follow(yaw, targetX, 72);
      pitch = drag ? targetY : follow(pitch, targetY, 72);
      split = follow(split, layers, 80);
      scan = follow(scan, points, 84);
      section = scrubbing ? cutaway : follow(section, cutaway, 82);
      lamp[2] = follow(lamp[2], power, 60);
      lamp[3] = follow(lamp[3], speed, 85);
      deferred = false;
      const moving =
        Math.abs(lamp[2] - power) > 0.001 ||
        Math.abs(lamp[3] - speed) > 0.001 ||
        (scrubbing && !reduced.matches) ||
        yaw !== targetX ||
        pitch !== targetY ||
        split !== layers ||
        section !== cutaway ||
        scan !== points;
      scrubbing = false;
      shell.paint(
        (yaw * Math.PI) / 180,
        pitch,
        split,
        scan,
        section,
        moving || !!drag,
        lamp,
        slow,
      );
      if (!canvas.hasAttribute("data-painted")) canvas.dataset.painted = "";
      if (moving) frame = requestAnimationFrame(paint);
      else if (!drag) {
        previous = 0;
        slow = false;
      }
    };
    const redraw = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    // If a transition left the viewport, draw its final pose on return.
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && deferred) redraw();
    });
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && deferred) redraw();
    }, { signal });
    const turn = (next: number, vertical = initialTilt) => {
      angle = Math.max(-180, Math.min(180, next));
      tilt = Math.max(-0.38, Math.min(0.38, vertical));
      hoverX = hoverY = power = speed = 0;
      setTurned(angle !== opening || tilt !== initialTilt);
      canvas.setAttribute("aria-valuenow", String(Math.round(angle)));
      redraw();
    };
    controls.current = {
      show(next) {
        if (mode === next) return;
        mode = next;
        exposure = 1;
        scrubbing = false;
        // Let the selection paint before starting WebGL work on slow devices.
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(paint);
        });
      },
      reveal(fraction) {
        exposure = fraction;
        scrubbing = true;
        redraw();
      },
      reset: () => turn(opening),
    };
    const stop = () => {
      listeners.abort();
      visibility.disconnect();
      if (drag && canvas.hasPointerCapture(drag.pointerId)) {
        canvas.releasePointerCapture(drag.pointerId);
      }
      cancelAnimationFrame(frame);
      shell.destroy();
      controls.current = null;
      delete canvas.dataset.active;
      delete canvas.dataset.painted;
    };
    canvas.dataset.active = "";
    redraw();
    window.addEventListener("resize", redraw, { signal });
    reduced.addEventListener(
      "change",
      () => {
        hoverX = hoverY = power = speed = 0;
        redraw();
      },
      { signal },
    );
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        stop();
        setStill(true);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointerdown",
      (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        drag = {
          pointerId: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          angle: yaw,
          tilt: pitch,
          moved: false,
        };
        canvas.setPointerCapture(event.pointerId);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointermove",
      (event) => {
        if (!event.isPrimary) return;
        if (drag && canvas.hasPointerCapture(event.pointerId)) {
          const dx = event.clientX - drag.x;
          const dy = event.clientY - drag.y;
          if (!drag.moved && Math.hypot(dx, dy) < 4) return;
          drag.moved = true;
          turn(
            drag.angle + (dx * 250) / canvas.clientWidth,
            drag.tilt + dy / canvas.clientHeight,
          );
        }
      },
      { signal },
    );
    watchModel(
      canvas,
      (x, y, strength, intensity) => {
        if (drag || reduced.matches) return;
        if (strength) {
          lamp[0] = x;
          lamp[1] = y;
        }
        power = strength;
        speed = intensity;
        hoverX = x * 6 * strength;
        hoverY = y * 0.085 * strength;
        redraw();
      },
      signal,
    );
    const alternate = () => (Math.abs(angle - opening) < 12 ? -48 : opening);
    canvas.addEventListener(
      "pointerup",
      (event) => {
        if (event.isPrimary && drag && !drag.moved) turn(alternate());
      },
      { signal },
    );
    canvas.addEventListener(
      "lostpointercapture",
      (event) => {
        if (!event.isPrimary) return;
        drag = null;
        redraw();
      },
      { signal },
    );
    canvas.addEventListener(
      "keydown",
      (event) => {
        const angles: Record<string, number> = {
          ArrowLeft: angle - 15,
          ArrowDown: angle - 15,
          ArrowRight: angle + 15,
          ArrowUp: angle + 15,
          Home: -180,
          End: 180,
          Escape: opening,
          Enter: alternate(),
        };
        if (Object.hasOwn(angles, event.key)) {
          event.preventDefault();
          turn(angles[event.key]);
        }
      },
      { signal },
    );
    return stop;
  }, []);

  const image =
    still && view !== "Shell"
      ? `/ammonite-${view.toLowerCase()}.webp`
      : "/ammonite.webp";
  return (
    <figure className="fossil">
      <div className="fossil-art">
        <img
          src={image}
          fetchPriority="high"
          width="1100"
          height="1100"
          alt={
            view === "Cutaway"
              ? "Blue ammonite cut open to show its spiral of mineral chambers"
              : `Blue ammonite, ${view.toLowerCase()} view`
          }
        />
        <canvas
          ref={ref}
          width="1100"
          height="1100"
          tabIndex={0}
          role="slider"
          aria-label="Turn the ammonite"
          aria-describedby="turn-help"
          aria-valuenow={opening}
          aria-valuemin={-180}
          aria-valuemax={180}
        />
      </div>
      <figcaption>
        <div role="group" aria-label="Ammonite view" className="views">
          {views.map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={view === name}
              onClick={() => {
                setView(name);
                controls.current?.show(name);
              }}
            >
              <span aria-hidden="true" className={name.toLowerCase()} />
              {name}
            </button>
          ))}
        </div>
        {!still && view === "Cutaway" && (
          <label className={styles.reveal}>
            Reveal
            <input
              type="range"
              aria-label="Reveal ammonite chambers"
              defaultValue={100}
              onChange={(event) =>
                controls.current?.reveal(event.currentTarget.valueAsNumber / 100)
              }
            />
          </label>
        )}
        {!still && (
          <div className="turn-hint">
            <span id="turn-help">Use arrow keys to turn. Escape resets.</span>
            {turned ? (
              <button
                type="button"
                onClick={() => {
                  controls.current?.reset();
                  ref.current?.focus({ preventScroll: true });
                }}
              >
                Reset angle
              </button>
            ) : (
              <span>Drag to rotate</span>
            )}
          </div>
        )}
      </figcaption>
    </figure>
  );
}
