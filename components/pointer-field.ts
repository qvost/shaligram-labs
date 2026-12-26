export const mousePreference =
  "screen and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)";

// Measure fixed wrappers. Moving a child never changes the distance to its target.
const surfaces =
  ".branch-map, .cover, .brand, .button, .contact-link, .masthead nav a, .footer-top nav a, .footer-connections a, .more-link";
type Respond = (x: number, y: number, strength: number, speed: number) => void;
const models = new Map<HTMLCanvasElement, Respond>();

export function watchModel(
  canvas: HTMLCanvasElement,
  respond: Respond,
  signal: AbortSignal,
) {
  models.set(canvas, respond);
  signal.addEventListener("abort", () => models.delete(canvas), { once: true });
}

function clear(node: HTMLElement) {
  if (node instanceof HTMLCanvasElement) {
    models.get(node)?.(0, 0, 0, 0);
    return;
  }
  node.style.removeProperty("--near");
  node.style.removeProperty("--drift");
  node.style.removeProperty("--flow-speed");
}

export function createPointerField() {
  let x = 0,
    y = 0,
    speed = 0,
    frame = 0;
  let previous = new Set<HTMLElement>();

  const update = () => {
    frame = 0;
    const next = new Set<HTMLElement>();
    const reach = 76 + speed * 78;
    const nearby = [];
    for (const node of [
      ...document.querySelectorAll<HTMLElement>(surfaces),
      ...models.keys(),
    ]) {
      const rect = node.getBoundingClientRect();
      if (
        !rect.width ||
        !rect.height ||
        rect.top > innerHeight ||
        rect.bottom < 0
      )
        continue;
      const dx = Math.max(rect.left - x, 0, x - rect.right);
      const dy = Math.max(rect.top - y, 0, y - rect.bottom);
      const distance = Math.hypot(dx, dy);
      if (distance >= reach) continue;
      const u = Math.min(
        1,
        Math.max(-1, (2 * (x - rect.left)) / rect.width - 1),
      );
      const v = Math.min(
        1,
        Math.max(-1, (2 * (y - rect.top)) / rect.height - 1),
      );
      const strength = (1 - distance / reach) ** 2;
      nearby.push({ node, u, v, strength });
      next.add(node);
    }
    // Do all layout reads before updating the styles or scheduling a redraw.
    for (const node of previous) if (!next.has(node)) clear(node);
    for (const { node, u, v, strength } of nearby) {
      if (node instanceof HTMLCanvasElement) {
        models.get(node)?.(u, v, strength, speed);
        continue;
      }
      if (node.classList.contains("branch-map")) {
        node.style.setProperty("--flow-speed", speed.toFixed(3));
        continue;
      }
      node.style.setProperty("--near", strength.toFixed(3));
      node.style.setProperty("--drift", (u * strength).toFixed(3));
    }
    previous = next;
  };

  return {
    move(clientX: number, clientY: number, intensity: number) {
      x = clientX;
      y = clientY;
      speed = intensity;
      if (!frame) frame = requestAnimationFrame(update);
    },
    reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous.forEach(clear);
      previous.clear();
    },
  };
}
