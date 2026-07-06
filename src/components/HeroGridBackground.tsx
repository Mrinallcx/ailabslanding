"use client";

import { useEffect } from "react";
import { initHeroGrid } from "@/lib/hero-grid";

export function HeroGridBackground() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>("#plank-page #top");
    if (!section) return;

    const wrapper = document.createElement("div");
    wrapper.className = "hero-grid";
    wrapper.setAttribute("aria-hidden", "true");

    const canvas = document.createElement("canvas");
    canvas.className = "hero-grid__canvas";
    wrapper.appendChild(canvas);

    section.insertBefore(wrapper, section.firstChild);

    const cleanup = initHeroGrid(section, canvas);

    return () => {
      cleanup();
      wrapper.remove();
    };
  }, []);

  return null;
}
