import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";

export { noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults/properties";
export { scroll } from "@antithesishq/bombadil/browser/defaults/actions";

const observed = extract((state) => {
  const document = state.document;
  const github = [...document.querySelectorAll("header nav a")].find((link) => link.textContent === "GitHub");
  return {
    correctLink: !document.querySelector("header") || github?.href === "https://github.com/qvost/shaligram-labs",
    fits: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  };
});
export const labRepositoryLink = always(() => observed.current.correctLink);
export const noPageOverflow = always(() => observed.current.fits);
