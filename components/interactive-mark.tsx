"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { LabMark, markPath } from "./lab-mark";

const AsciiLogo = lazy(() => import("./ui/ascii-logo"));

export function InteractiveMark() {
  const mark = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!mark.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100px" },
    );
    observer.observe(mark.current);
    return () => observer.disconnect();
  }, []);
  return (
    <figure ref={mark} className="ascii-brand">
      <LabMark className="ascii-brand-fallback" />
      {visible && (
        <Suspense>
          <AsciiLogo
            src={markPath}
            background="transparent"
            gridColor="transparent"
            charColor="#111214"
            chars="*#%@0369"
            threshold={0.12}
            sampleMode="ink"
            cellSize={4}
            cellGap={0}
            mobileCellSize={4}
            mobileCellGap={0}
            pushRadius={7}
            pushForce={8}
            spring={0.045}
            damping={0.62}
          />
        </Suspense>
      )}
      <figcaption>
        <span className="ascii-brand-hint" aria-hidden="true">
          Move across the mark
        </span>
      </figcaption>
    </figure>
  );
}
