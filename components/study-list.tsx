"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

type StudyFocus = { href: string; heading: boolean; timeOrigin: number };

export function StudyList({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const studies = list.current;
    if (!studies) return;

    const rememberLink = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = event.target instanceof Element && event.target.closest("a");
      if (!link) return;

      // A later navigation from elsewhere on the homepage supersedes this one.
      const studyFocus: StudyFocus | null =
        event.detail === 0 && studies.contains(link)
          ? {
              href: link.href,
              heading: link.classList.contains("study-link"),
              timeOrigin: performance.timeOrigin,
            }
          : null;
      if (studyFocus || history.state?.studyFocus)
        history.replaceState({ ...history.state, studyFocus }, "");
    };

    const origin: StudyFocus | null | undefined = history.state?.studyFocus;
    // History state can survive a reload. Only restore within the same document.
    let frame: number | undefined;
    if (origin?.timeOrigin === performance.timeOrigin) {
      // Back to a fragment can clear focus as the browser restores the scroll.
      frame = requestAnimationFrame(() => {
        if (document.activeElement !== document.body) return;
        const selector = origin.heading ? ".study-link" : ".link-pair a";
        const links = studies.querySelectorAll<HTMLAnchorElement>(selector);
        Array.from(links)
          .find((link) => link.href === origin.href)
          ?.focus({ preventScroll: true });
      });
    }

    document.addEventListener("click", rememberLink, true);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      document.removeEventListener("click", rememberLink, true);
    };
  }, []);

  return (
    <div className="studies" ref={list}>
      {children}
    </div>
  );
}
