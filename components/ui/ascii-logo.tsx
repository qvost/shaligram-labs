"use client";

/**
 * Draws an interactive ASCII logo on a canvas. The source image must be served
 * from the same origin or allow CORS so the canvas can sample its pixels.
 * Component source: BLANK, aryank.space.
 */

import { useEffect, useRef } from "react";

export interface AsciiLogoProps {
  /** Logo image, sampled pixel-by-pixel. Same-origin or CORS-enabled. */
  src?: string;
  /** Frame background. */
  background?: string;
  /** Resting dot-grid color. */
  gridColor?: string;
  /** Lit glyph color. */
  charColor?: string;
  /** Glyph ramp, dark → bright. */
  chars?: string;
  /** Brightness (0–1) a sampled pixel must clear to become a glyph. */
  threshold?: number;
  /** Use alpha for transparent artwork or ink for dark artwork on white. */
  sampleMode?: "brightness" | "alpha" | "ink";
  /** Cell size / gap in px (desktop, then below mobileBreakpoint). */
  cellSize?: number;
  cellGap?: number;
  mobileCellSize?: number;
  mobileCellGap?: number;
  mobileBreakpoint?: number;
  /** Cursor push radius (in cells), strength, spring stiffness, damping. */
  pushRadius?: number;
  pushForce?: number;
  spring?: number;
  damping?: number;
  /** How often (ms) lit glyphs reshuffle their character. */
  flickerMs?: number;
  /** Logo width as a percentage of the container. */
  logoScale?: number;
}

const COMPRONENTS_ASSET_BASE = "https://ui.aryank.space/assets/ascii-logo";

type Cell = {
  col: number;
  row: number;
  char: string;
  isLit: boolean;
  offsetX: number;
  offsetY: number;
  velX: number;
  velY: number;
};

export default function AsciiLogo({
  src = `${COMPRONENTS_ASSET_BASE}/logo.png`,
  background = "#0f0f0f",
  gridColor = "#171717",
  charColor = "#dadada",
  chars = ".:+*#%@0369",
  threshold = 0.5,
  sampleMode = "brightness",
  cellSize = 8,
  cellGap = 2,
  mobileCellSize = 3,
  mobileCellGap = 1,
  mobileBreakpoint = 768,
  pushRadius = 5,
  pushForce = 30,
  spring = 0.025,
  damping = 0.5,
  flickerMs = 50,
  logoScale = 75,
}: AsciiLogoProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const logoImg = imgRef.current;
    if (!root || !canvas || !logoImg) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let visible = false;
    let ready = false;

    let step = cellSize + cellGap;
    let size = cellSize;
    let cols = 0;
    let rows = 0;
    let cells: Cell[] = [];

    const setupCanvas = () => {
      const isMobile = window.innerWidth < mobileBreakpoint;
      size = isMobile ? mobileCellSize : cellSize;
      const gap = isMobile ? mobileCellGap : cellGap;
      step = size + gap;
      const w = root.clientWidth;
      const h = root.clientHeight;
      cols = Math.floor(w / step);
      rows = Math.floor(h / step);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const sampleLogoIntoCells = () => {
      const rootRect = root.getBoundingClientRect();
      const rect = logoImg.getBoundingClientRect();
      const logoCols = Math.max(1, Math.ceil(rect.width / step));
      const logoRows = Math.max(1, Math.ceil(rect.height / step));
      const startCol = Math.floor((rect.left - rootRect.left) / step);
      const startRow = Math.floor((rect.top - rootRect.top) / step);

      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = logoCols;
      sampleCanvas.height = logoRows;
      const sampleCtx = sampleCanvas.getContext("2d");
      if (!sampleCtx) return;
      sampleCtx.drawImage(logoImg, 0, 0, logoCols, logoRows);
      const { data } = sampleCtx.getImageData(0, 0, logoCols, logoRows);

      cells = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const inLogo =
            col >= startCol &&
            col < startCol + logoCols &&
            row >= startRow &&
            row < startRow + logoRows;
          let isLit = false;
          let char = " ";
          if (inLogo) {
            const idx = ((row - startRow) * logoCols + (col - startCol)) * 4;
            const luminance =
              sampleMode === "alpha"
                ? data[idx + 3] / 255
                : (data[idx] * 0.299 +
                    data[idx + 1] * 0.587 +
                    data[idx + 2] * 0.114) /
                  255;
            const brightness = sampleMode === "ink" ? 1 - luminance : luminance;
            isLit = brightness > threshold;
            char = isLit
              ? chars[
                  Math.min(
                    chars.length - 1,
                    Math.floor(brightness * chars.length),
                  )
                ]
              : " ";
          }
          if (!isLit && gridColor === "transparent") continue;
          cells.push({
            col,
            row,
            char,
            isLit,
            offsetX: 0,
            offsetY: 0,
            velX: 0,
            velY: 0,
          });
        }
      }
    };

    const renderFrame = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (gridColor !== "transparent") {
        ctx.fillStyle = gridColor;
        for (const { col, row } of cells) {
          ctx.fillRect(col * step, row * step, size, size);
        }
      }

      ctx.font = `${size + 2}px monospace`;
      ctx.textBaseline = "top";
      ctx.textAlign = "center";
      ctx.fillStyle = charColor;
      for (const { col, row, char, isLit, offsetX, offsetY } of cells) {
        if (!isLit) continue;
        const x = (col + Math.round(offsetX)) * step;
        const y = (row + Math.round(offsetY)) * step;
        ctx.fillText(char, x + size / 2, y);
      }
    };

    const init = () => {
      if (
        disposed ||
        !logoImg.complete ||
        !logoImg.naturalWidth ||
        !root.clientWidth ||
        !root.clientHeight
      )
        return;
      setupCanvas();
      sampleLogoIntoCells();
      ready = true;
      root.dataset.ready = "true";
      syncPlayback();
    };

    const mouse = { col: -999, row: -999, isMoving: false };
    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    const updatePhysics = () => {
      let moving = false;
      for (const cell of cells) {
        if (!cell.isLit) continue;
        if (mouse.isMoving) {
          const dx = cell.col + cell.offsetX - mouse.col;
          const dy = cell.row + cell.offsetY - mouse.row;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < pushRadius && dist > 0) {
            const force = (1 - dist / pushRadius) ** 2 * pushForce;
            cell.velX += (dx / dist) * force;
            cell.velY += (dy / dist) * force;
          }
        }
        cell.velX += -cell.offsetX * spring;
        cell.velY += -cell.offsetY * spring;
        cell.velX *= damping;
        cell.velY *= damping;
        cell.offsetX += cell.velX;
        cell.offsetY += cell.velY;
        if (Math.abs(cell.offsetX) < 0.01 && Math.abs(cell.velX) < 0.01) {
          cell.offsetX = cell.velX = 0;
        }
        if (Math.abs(cell.offsetY) < 0.01 && Math.abs(cell.velY) < 0.01) {
          cell.offsetY = cell.velY = 0;
        }
        if (cell.offsetX || cell.offsetY || cell.velX || cell.velY) moving = true;
      }
      return moving;
    };

    let frame = 0;
    let previousTime = 0;
    let accumulatedTime = 0;
    let lastShuffle = 0;
    const tick = 1000 / 60;
    const animationLoop = (time: number) => {
      frame = 0;
      if (disposed || !visible || reduced.matches || document.hidden) return;
      accumulatedTime += previousTime
        ? Math.min(50, time - previousTime)
        : tick;
      previousTime = time;
      let moving = true;
      while (accumulatedTime >= tick) {
        moving = updatePhysics();
        accumulatedTime -= tick;
      }
      if (time - lastShuffle >= flickerMs) {
        for (const cell of cells) {
          if (cell.isLit) cell.char = chars[Math.floor(Math.random() * chars.length)];
        }
        lastShuffle = time;
      }
      renderFrame();
      if (moving || mouse.isMoving) frame = requestAnimationFrame(animationLoop);
      else previousTime = accumulatedTime = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.buttons === 0) return;
      if (reduced.matches || !ready || !visible || document.hidden) return;
      const rect = root.getBoundingClientRect();
      mouse.col = (e.clientX - rect.left) / step;
      mouse.row = (e.clientY - rect.top) / step;
      mouse.isMoving = true;
      if (!frame) frame = requestAnimationFrame(animationLoop);
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        mouse.isMoving = false;
      }, flickerMs);
    };

    const onPointerLeave = () => {
      mouse.col = mouse.row = -999;
      mouse.isMoving = false;
      if (idleTimer) clearTimeout(idleTimer);
    };

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = previousTime = accumulatedTime = 0;
      onPointerLeave();
      for (const cell of cells) {
        cell.offsetX = cell.offsetY = cell.velX = cell.velY = 0;
      }
      if (visible && ready && !document.hidden && !reduced.matches) renderFrame();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        reset();
      } else if (
        (event.key === "Enter" || event.key === " ") &&
        !event.repeat &&
        !reduced.matches
      ) {
        event.preventDefault();
        mouse.col = cols / 2;
        mouse.row = rows / 2;
        mouse.isMoving = true;
        if (!frame) frame = requestAnimationFrame(animationLoop);
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(onPointerLeave, flickerMs);
      }
    };

    const syncPlayback = () => {
      root.tabIndex = reduced.matches ? -1 : 0;
      root.setAttribute("aria-disabled", String(reduced.matches));
      if (!disposed && ready) reset();
    };

    const startWhenReady = () => {
      init();
    };
    if (logoImg.complete && logoImg.naturalWidth) {
      startWhenReady();
    } else {
      logoImg.addEventListener("load", startWhenReady, { once: true });
    }

    const observer = new ResizeObserver(() => init());
    observer.observe(root);
    observer.observe(logoImg);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    visibility.observe(root);

    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerdown", onPointerMove);
    root.addEventListener("pointerleave", reset);
    root.addEventListener("pointerup", onPointerLeave);
    root.addEventListener("pointercancel", onPointerLeave);
    root.addEventListener("keydown", onKeyDown);
    root.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", syncPlayback);
    reduced.addEventListener("change", syncPlayback);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      if (idleTimer) clearTimeout(idleTimer);
      observer.disconnect();
      visibility.disconnect();
      logoImg.removeEventListener("load", startWhenReady);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerdown", onPointerMove);
      root.removeEventListener("pointerleave", reset);
      root.removeEventListener("pointerup", onPointerLeave);
      root.removeEventListener("pointercancel", onPointerLeave);
      root.removeEventListener("keydown", onKeyDown);
      root.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", syncPlayback);
      reduced.removeEventListener("change", syncPlayback);
      delete root.dataset.ready;
    };
  }, [
    src,
    gridColor,
    charColor,
    chars,
    threshold,
    sampleMode,
    cellSize,
    cellGap,
    mobileCellSize,
    mobileCellGap,
    mobileBreakpoint,
    pushRadius,
    pushForce,
    spring,
    damping,
    flickerMs,
    logoScale,
  ]);

  return (
    <div
      className="al-root"
      ref={rootRef}
      style={{ background }}
      role="button"
      tabIndex={0}
      aria-label="Scatter and reform the logo. Move across the mark, or press Enter or Space."
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="al-logo" style={{ width: `${logoScale}%` }}>
        <img ref={imgRef} src={src} alt="" crossOrigin="anonymous" />
      </div>
    </div>
  );
}
