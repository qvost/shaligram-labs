import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";
import { isAction } from "@antithesishq/bombadil/actions";
import { clicks } from "@antithesishq/bombadil/browser/defaults/actions";

export {
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
  noConsoleErrors,
} from "@antithesishq/bombadil/browser/defaults/properties";

export { scroll } from "@antithesishq/bombadil/browser/defaults/actions";

const layout = extract((state) => {
  const root = state.document.documentElement;
  const tabs = [...state.document.querySelectorAll('.latency-bench [role="tab"]')];
  return {
    fits: !root || root.scrollWidth <= root.clientWidth,
    validTabs: tabs.every((tab) => {
      const panel = state.document.getElementById(tab.getAttribute("aria-controls"));
      return panel?.getAttribute("role") === "tabpanel";
    }),
  };
});

export const noPageOverflow = always(() => layout.current.fits);
export const validBenchmarkTabs = always(() => layout.current.validTabs);

const allowedControls = extract((state) =>
  [...state.document.querySelectorAll('.latency-bench [role="tab"], .bench-reproduce summary')]
    .filter((element) => {
      const rect = element.getBoundingClientRect();
      const hit = state.document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
      return hit !== null && element.contains(hit);
    })
    .map((element) => {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      return { left, right, top, bottom };
    }),
);

export const benchmarkClicks = clicks.filter((action) => {
  if (!isAction(action, "Click")) return false;
  const { x, y } = action.Click.point;
  return typeof x === "number" && typeof y === "number" &&
    allowedControls.current.some((rect) =>
      x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom,
    );
});
