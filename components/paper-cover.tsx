"use client";

import type { PointerEvent } from "react";
import { LabMark } from "./lab-mark";

type CoverProps = {
  slug: string;
  name: string;
  artwork?: string;
};

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (
    event.pointerType !== "mouse" ||
    !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)")
      .matches
  )
    return;
  const cover = event.currentTarget;
  const rect = cover.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  cover.style.setProperty("--tilt-x", String(-y * 24) + "deg");
  cover.style.setProperty("--tilt-y", String(x * 30) + "deg");
  cover.style.setProperty("--reflection", String(x * 95) + "%");
}

export function PaperCover({ slug, name, artwork }: CoverProps) {
  return (
    <div
      className="cover"
      data-paper={slug}
      aria-hidden="true"
      onPointerMove={tilt}
    >
      <div className="volume">
        <img
          className={artwork ? "volume-art" : "volume-model"}
          src={artwork ?? "/" + slug + ".webp"}
          loading="lazy"
          alt=""
        />
        <span>{name}</span>
        <LabMark />
      </div>
    </div>
  );
}
