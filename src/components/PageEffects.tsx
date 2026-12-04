"use client";

import { useEffect } from "react";
import {
  initPlankCharacter,
  initShowcaseCarousel,
} from "@/lib/plank-character";

const ROTATING_WORDS = [
  "Research",
  "Modeling",
  "Reasoning",
  "Analysis",
  "Trading",
  "Payments",
  "Insights",
  "Strategy",
  "Inference",
  "Building",
];

export function PageEffects() {
  useEffect(() => {
    const pageRoot = document.getElementById("plank-page");
    if (!pageRoot) return;

    const revealElements = pageRoot.querySelectorAll<HTMLElement>(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    revealElements.forEach((el) => {
      el.classList.remove("is-visible");
      observer.observe(el);
    });

    const visibleSpan = pageRoot.querySelector<HTMLElement>(
      "h1 .hero-rotate__word",
    );

    let interval: number | undefined;
    if (visibleSpan) {
      let wordIndex = ROTATING_WORDS.indexOf(visibleSpan.textContent ?? "");
      if (wordIndex < 0) wordIndex = 0;

      interval = window.setInterval(() => {
        visibleSpan.style.opacity = "0";
        window.setTimeout(() => {
          wordIndex = (wordIndex + 1) % ROTATING_WORDS.length;
          visibleSpan.textContent = ROTATING_WORDS[wordIndex];
          visibleSpan.style.opacity = "1";
        }, 300);
      }, 2800);
    }

    const cleanupPlank = initPlankCharacter(pageRoot);
    const cleanupCarousel = initShowcaseCarousel(pageRoot);

    pageRoot.querySelectorAll<HTMLAnchorElement>("a.cta").forEach((cta) => {
      const duplicate = cta.querySelector('[aria-hidden="true"]');
      if (duplicate || cta.querySelector(".cta-label")) {
        const text =
          cta.querySelector(".cta-label-track span:not([aria-hidden])")
            ?.textContent ?? cta.textContent;
        cta.textContent = text?.trim() ?? "";
      }
    });

    return () => {
      observer.disconnect();
      if (interval !== undefined) window.clearInterval(interval);
      cleanupPlank();
      cleanupCarousel();
    };
  }, []);

  return null;
}
