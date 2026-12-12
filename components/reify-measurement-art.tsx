"use client";

import { useEffect, useRef } from "react";

type ArtKind = "benchmark" | "audit";

// The drawing illustrates prepared work. It does not plot benchmark samples.
function threadY(t: number, lane: number, height: number, kind: ArtKind) {
  const audit = kind === "audit";
  const fold = Math.cos(t * Math.PI * 2);
  const spread = audit ? 0.14 + 0.86 * (1 - t) ** 2 : 0.28 + 0.72 * fold ** 2;
  const wave = audit
    ? Math.sin(t * Math.PI * 5 + lane) * height * 0.22 * (1 - t)
    : Math.sin(t * Math.PI * 4 + lane * 0.9) * height * 0.19 * Math.sin(Math.PI * t);
  return height * 0.5 + lane * height * 0.68 * spread + wave;
}

function fallbackPath(index: number, kind: ArtKind) {
  return Array.from({ length: 81 }, (_, step) => {
    const t = step / 80;
    return `${step ? "L" : "M"}${(20 + t * 960).toFixed(2)},${threadY(t, index / 31 - 0.5, 350, kind).toFixed(2)}`;
  }).join(" ");
}

export function ReifyMeasurementArt({ kind }: { kind: ArtKind }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const figure = root.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!figure || !surface || !context) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let width = 1000;
    let height = 350;
    let frame = 0;
    let lastTime = 0;
    let visible = false;
    let strength = 0;
    let targetStrength = 0;
    const pointer = { x: -1000, y: -1000 };
    const target = { x: -1000, y: -1000 };

    const paint = () => {
      context.clearRect(0, 0, width, height);
      context.strokeStyle = getComputedStyle(surface).color;
      context.lineWidth = 0.8;
      for (let index = 0; index < 64; index++) {
        context.beginPath();
        const lane = index / 63 - 0.5;
        for (let step = 0; step <= 160; step++) {
          const t = step / 160;
          const x = 20 + t * (width - 40);
          let y = threadY(t, lane, height, kind);
          const distance = (x - pointer.x) ** 2 + (y - pointer.y) ** 2;
          const influence = Math.exp(-distance / (height ** 2 * 0.13)) * strength;
          y += influence * Math.sin(lane * 5 + t * 3) * height * 0.16;
          if (step === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.globalAlpha = index % 8 === 0 ? 0.78 : 0.32;
        context.stroke();
      }
      context.globalAlpha = 1;
      figure.dataset.ready = "true";
    };

    const animate = (time: number) => {
      frame = 0;
      if (!visible || document.hidden || reduced.matches || !fine.matches) return;
      const dt = Math.min(0.04, lastTime ? (time - lastTime) / 1000 : 0.016);
      lastTime = time;
      const alpha = 1 - Math.exp(-14 * dt);
      pointer.x += (target.x - pointer.x) * alpha;
      pointer.y += (target.y - pointer.y) * alpha;
      strength += (targetStrength - strength) * alpha;
      paint();
      const moving = Math.abs(strength - targetStrength) > 0.003 ||
        strength > 0.003 && Math.abs(target.x - pointer.x) + Math.abs(target.y - pointer.y) > 0.3;
      if (moving) frame = requestAnimationFrame(animate);
      else lastTime = 0;
    };

    const wake = () => {
      if (!frame && visible && !document.hidden && !reduced.matches && fine.matches) {
        frame = requestAnimationFrame(animate);
      }
    };
    const suspend = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      targetStrength = 0;
      strength = 0;
      paint();
    };
    const resize = () => {
      const rect = surface.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint();
    };
    const move = (event: PointerEvent) => {
      if (reduced.matches || !fine.matches || event.pointerType === "touch") return;
      const rect = surface.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      targetStrength = 1;
      wake();
    };
    const leave = () => { targetStrength = 0; wake(); };
    const visibility = () => { if (document.hidden) suspend(); };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resize();
      else suspend();
    });
    const sizes = new ResizeObserver(resize);
    intersection.observe(surface);
    sizes.observe(surface);
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerleave", leave);
    surface.addEventListener("pointercancel", suspend);
    reduced.addEventListener("change", suspend);
    fine.addEventListener("change", suspend);
    document.addEventListener("visibilitychange", visibility);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      sizes.disconnect();
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", leave);
      surface.removeEventListener("pointercancel", suspend);
      reduced.removeEventListener("change", suspend);
      fine.removeEventListener("change", suspend);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [kind]);

  return (
    <figure className="measurement-art" ref={root}>
      <div className="measurement-drawing">
        <svg className="measurement-art-fallback" viewBox="0 0 1000 350" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 32 }, (_, index) => (
            <path key={index} d={fallbackPath(index, kind)} fill="none" stroke="currentColor" strokeWidth="0.8" opacity={index % 4 === 0 ? 0.78 : 0.4} />
          ))}
        </svg>
        <canvas
          ref={canvas}
          role="img"
          aria-label={kind === "audit"
            ? "Fine threads converge from repeated work toward one prepared response. Pointer movement bends this illustration."
            : "Fine threads fold around a shared response. Pointer movement bends this illustration."}
        />
      </div>
      <figcaption>
        <span>{kind === "audit" ? "Rebuild per call" : "Cached large documents"}</span>
        <span>{kind === "audit" ? "Prepare once, reuse the response" : "Move through the drawing. The values below are recorded measurements."}</span>
      </figcaption>
    </figure>
  );
}
