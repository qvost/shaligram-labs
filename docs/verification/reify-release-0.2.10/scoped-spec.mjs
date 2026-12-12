import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";
import { isAction } from "@antithesishq/bombadil/actions";
import { clicks } from "@antithesishq/bombadil/browser/defaults/actions";

export { noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults/properties";
export { scroll } from "@antithesishq/bombadil/browser/defaults/actions";

const observed = extract((state) => {
  const document = state.document;
  const root = document.documentElement;
  const release = document.querySelector("#release");
  const clientTabs = document.querySelector('[aria-label="Agent integration"]');
  const selected = clientTabs?.querySelector('[aria-selected="true"]');
  const panel = selected && document.getElementById(selected.getAttribute("aria-controls"));
  const label = selected?.textContent;
  const expected = {
    "Claude Code": "--agent claude --local",
    Cursor: "--agent cursor --local",
    Windsurf: "--agent windsurf --global",
    OpenCode: "--agent opencode --local",
    Codex: "[mcp_servers.reify]",
  };
  return {
    fits: !root || root.scrollWidth <= root.clientWidth,
    releaseValid: !release || release.textContent.includes("Reify v0.2.10") && release.textContent.includes("19/21"),
    clientValid: !selected || panel?.textContent.includes(expected[label]),
    tabsValid: [...document.querySelectorAll('#quickstart [role="tab"]')].every((tab) => document.getElementById(tab.getAttribute("aria-controls"))?.getAttribute("role") === "tabpanel"),
  };
});
export const noPageOverflow = always(() => observed.current.fits);
export const releaseVersionAndLimit = always(() => observed.current.releaseValid);
export const selectedClientSnippet = always(() => observed.current.clientValid);
export const validTabPanels = always(() => observed.current.tabsValid);

const allowed = extract((state) => [...state.document.querySelectorAll('#quickstart [role="tab"], #quickstart .copy')]
  .filter((element) => {
    const rect = element.getBoundingClientRect();
    const hit = state.document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return hit !== null && element.contains(hit);
  })
  .map((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return { left, right, top, bottom };
  }));
export const setupControls = clicks.filter((action) => {
  if (!isAction(action, "Click")) return false;
  const { x, y } = action.Click.point;
  return typeof x === "number" && typeof y === "number" && allowed.current.some((rect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom);
});
