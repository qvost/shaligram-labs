"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { createWordmark } from "@/lib/river-wordmark";
import { watchModel, mousePreference } from "./pointer-field";

export function RiverWordmark() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const link = canvas?.parentElement;
    if (!canvas || !link) return;
    const motion = matchMedia(mousePreference);
    const listeners = new AbortController();
    const { signal } = listeners;
    let model: ReturnType<typeof createWordmark>;
    let started = false;
    let slowFrames = 0;
    let fullWidth = 0;
    let frame = 0,
      last = 0,
      elapsed = 0;
    let x = 0.5,
      y = 0.5,
      amount = 0;
    let targetX = 0.5,
      targetY = 0.5,
      strength = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = last = amount = 0;
      strength = 0;
      canvas.removeAttribute("data-painted");
    };
    const render = (now: number) => {
      frame = 0;
      if (!model) return;
      const dt = last ? Math.min(80, now - last) : 16;
      last = now;
      if (dt > 36 && slowFrames < 3) slowFrames++;
      const mix = 1 - Math.exp(-dt / 75);
      x += (targetX - x) * mix;
      y += (targetY - y) * mix;
      amount += (strength - amount) * mix;
      elapsed += dt * 0.001;
      if (!strength && amount < 0.01) return stop();
      const moving =
        Math.abs(targetX - x) +
          Math.abs(targetY - y) +
          Math.abs(strength - amount) >
        0.002;
      // On a slow GPU only lower the resolution while the letters are moving.
      const width =
        moving && slowFrames >= 3 ? Math.min(1024, fullWidth) : fullWidth;
      if (canvas.width !== width || canvas.height !== Math.round(width / 3.25))
        model.resize(width);
      model.draw(x, y, amount, elapsed);
      canvas.toggleAttribute("data-painted", true);
      if (moving) frame = requestAnimationFrame(render);
      else last = 0;
    };
    const request = () => {
      if (!frame && model) frame = requestAnimationFrame(render);
    };
    const resize = () => {
      fullWidth = Math.min(
        1920,
        Math.round(link.clientWidth * Math.min(devicePixelRatio, 1.5)),
      );
      if (strength) request();
    };
    const load = async () => {
      started = true;
      const stones = new Image();
      stones.src = "/shaligram-stones.webp";
      const [{ createWordmark }, mesh] = await Promise.all([
        import("@/lib/river-wordmark"),
        fetch("/wordmark.bin", { signal }).then((response) => {
          if (!response.ok) throw Error("Missing wordmark");
          return response.arrayBuffer();
        }),
        stones.decode(),
      ]);
      if (signal.aborted || !motion.matches) {
        started = false;
        return;
      }
      model = createWordmark(canvas, mesh, stones);
      resize();
    };
    // The first real hover loads the mesh. A scroll alone never starts a download.
    link.addEventListener(
      "pointermove",
      (event) => {
        if (!started && motion.matches && event.pointerType === "mouse")
          void load().catch(stop);
      },
      { signal },
    );
    watchModel(
      canvas,
      (u, v, proximity, speed) => {
        if (!started || !motion.matches) return;
        if (proximity === 1) {
          targetX = (1 + u) / 2;
          targetY = (1 - v) / 2;
        }
        strength = proximity === 1 ? 1 + speed * 0.32 : 0;
        request();
      },
      signal,
    );
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    });
    observer.observe(link);
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        stop();
        model = undefined;
      },
      { signal },
    );
    document.addEventListener("keydown", stop, { signal });
    window.addEventListener("blur", stop, { signal });
    window.addEventListener("resize", resize, { signal });
    document.addEventListener("visibilitychange", stop, { signal });
    motion.addEventListener("change", stop, { signal });
    return () => {
      listeners.abort();
      observer.disconnect();
      stop();
      model?.dispose();
    };
  }, []);

  return (
    <Link
      className="footer-logo"
      href="/"
      aria-label="Shaligram Labs home"
      prefetch={false}
    >
      <img
        src="/river-wordmark.webp"
        srcSet="/river-wordmark-small.webp 1040w, /river-wordmark.webp 2600w"
        sizes="100vw"
        loading="lazy"
        width="2600"
        height="800"
        alt="Shaligram Labs"
      />
      <canvas ref={ref} aria-hidden="true" />
    </Link>
  );
}
