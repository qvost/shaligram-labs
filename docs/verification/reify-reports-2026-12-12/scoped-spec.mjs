import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";
import { isAction } from "@antithesishq/bombadil/actions";
import { clicks } from "@antithesishq/bombadil/browser/defaults/actions";

export { noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults/properties";
export { scroll } from "@antithesishq/bombadil/browser/defaults/actions";

const observed = extract((state) => {
  const document = state.document;
  const root = document.documentElement;
  const selected = document.querySelector('.measurement-metrics [aria-selected="true"]');
  const panel = document.querySelector('.measurement-metrics [role="tabpanel"]');
  const metricValid = !panel || selected?.textContent === "Gateway CPU"
    ? !panel || panel.textContent.includes("0.345") && panel.textContent.includes("0.285") && panel.textContent.includes("17.4%")
    : selected?.textContent === "Complete-call p50" && panel.textContent.includes("0.625") && panel.textContent.includes("0.550") && panel.textContent.includes("12.0%");
  const range = document.querySelector('.measurement-run-control input');
  const chart = document.querySelector('.measurement-chart');
  const pairs = [["250.771", "4.153"], ["296.588", "6.090"], ["363.096", "6.077"], ["342.278", "5.374"], ["361.259", "5.899"]];
  const pair = range ? pairs[Number(range.value) - 1] : null;
  return {
    fits: !root || root.scrollWidth <= root.clientWidth,
    metricValid,
    runValid: !range || pair !== undefined && pair.every((value) => chart?.textContent.includes(value)),
    tabsValid: [...document.querySelectorAll('.measurement-page [role="tab"]')].every((tab) => document.getElementById(tab.getAttribute("aria-controls"))?.getAttribute("role") === "tabpanel"),
  };
});
export const noPageOverflow = always(() => observed.current.fits);
export const recordedMetrics = always(() => observed.current.metricValid);
export const recordedRunPairs = always(() => observed.current.runValid);
export const validTabPanels = always(() => observed.current.tabsValid);

const allowed = extract((state) => [...state.document.querySelectorAll('.measurement-page [role="tab"], .measurement-page summary, .measurement-run-control input, .measurement-navigation a')]
  .filter((element) => {
    const rect = element.getBoundingClientRect();
    const hit = state.document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return hit !== null && element.contains(hit);
  })
  .map((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return { left, right, top, bottom };
  }));
export const reportControls = clicks.filter((action) => {
  if (!isAction(action, "Click")) return false;
  const { x, y } = action.Click.point;
  return typeof x === "number" && typeof y === "number" && allowed.current.some((rect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom);
});
