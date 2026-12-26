// The wake lives on a small canvas attached to the pointer. Its two banks
// follow the recent path, even if the browser coalesces a fast movement.
const radius = 124;
const spacing = 5;

type Point = { x: number; y: number; time: number };

export function createWake(cursor: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.className = "cursor-wake";
  const points: Point[] = [];
  let x = 0;
  let y = 0;
  let frame = 0;
  let river = false;
  let dark = false;
  let speed = 0;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  cursor.prepend(canvas);
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.height = radius * 2 * scale;
  ctx.scale(scale, scale);
  ctx.translate(radius, radius);
  ctx.lineCap = "round";

  const clear = () => ctx.clearRect(-radius, -radius, radius * 2, radius * 2);
  const reset = () => {
    if (frame) {
      cancelAnimationFrame(frame);
      clear();
      frame = 0;
    }
    points.length = 0;
  };

  const draw = (now: number) => {
    frame = 0;
    clear();
    const lifetime = river ? 340 : 165;
    while (points.length && now - points[0].time >= lifetime) points.shift();
    if (!points.length) return;

    const ink = dark ? "#dcfaff" : "#184ad8";
    const sky = dark ? "#6ddcff" : "#429fff";
    const extent = river ? 78 + 46 * speed : 24 + 100 * speed;
    for (const bank of [-1, 1]) {
      let px = 0;
      let py = 0;
      for (let i = points.length - 1; i >= 0; i--) {
        const point = points[i];
        const head = points[i + 1] ?? { x, y };
        const tail = points[i - 1] ?? point;
        const dx = head.x - tail.x;
        const dy = head.y - tail.y;
        const length = Math.hypot(dx, dy) || 1;
        const age = Math.max(0, now - point.time) / lifetime;
        const t =
          ((points.length - i) * spacing) /
          (bank === 1 ? extent : extent * 0.77);
        if (t >= 1) break;
        const fade = (1 - age * age) * (1 - t);
        const spread =
          bank *
          ((river ? 6 : 2) + 6 * speed + 8 * age) *
          (1 - Math.cos(t * Math.PI * 0.83));
        const u = point.x - x - (dy / length) * spread;
        const v = point.y - y + (dx / length) * spread;
        ctx.globalAlpha = fade * (river ? 0.96 : 0.74 * speed);
        ctx.strokeStyle = bank === 1 ? ink : sky;
        ctx.lineWidth = 0.38 + fade * (bank === 1 ? 2.25 : 1.7);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(u, v);
        ctx.stroke();
        if ((river || speed > 0.7) && i % 4 === 0 && t > 0.18) {
          ctx.beginPath();
          ctx.fillStyle = bank === 1 ? sky : ink;
          ctx.arc(
            u - (dy / length) * bank * (3 + (i % 5)),
            v + (dx / length) * bank * (3 + (i % 5)),
            0.45 + fade * (river ? 1.65 : 1.25),
            0,
            2 * Math.PI,
          );
          ctx.fill();
        }
        px = u;
        py = v;
      }
    }
    frame = requestAnimationFrame(draw);
  };

  const move = (
    nextX: number,
    nextY: number,
    intensity: number,
    onRiver: boolean,
    onDark: boolean,
  ) => {
    if (onRiver !== river || onDark !== dark) reset();
    river = onRiver;
    dark = onDark;
    speed = intensity;
    x = nextX;
    y = nextY;
    const last = points.at(-1);
    const time = performance.now();
    if (!last || time - last.time > 110 || (!river && speed < 0.26)) {
      reset();
      points.push({ x, y, time });
      return;
    }
    const dx = x - last.x;
    const dy = y - last.y;
    const distance = Math.hypot(dx, dy);
    const steps = Math.floor(distance / spacing);
    if (!steps) return;
    const limit = Math.floor(radius / spacing);
    for (let i = Math.max(1, steps - limit + 1); i <= steps; i++) {
      const t = (i * spacing) / distance;
      points.push({ x: last.x + dx * t, y: last.y + dy * t, time });
    }
    if (points.length > limit) points.splice(0, points.length - limit);
    if (!frame) frame = requestAnimationFrame(draw);
  };
  return { move, reset };
}
