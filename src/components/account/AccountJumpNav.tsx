"use client";

import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "billing", label: "Credits & billing" },
  { id: "security", label: "Security" },
  { id: "danger", label: "Delete account", danger: true },
] as const;

export function AccountJumpNav() {
  const [activeId, setActiveId] = useState<string>("billing");

  useEffect(() => {
    const ids = SECTIONS.map((s) => s.id);
    const targets = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        root: null,
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0, 0.15, 0.35, 0.6],
      },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="account-jump" aria-label="On this page">
      {SECTIONS.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className={[
            section.id === "danger" ? "account-jump__danger" : "",
            activeId === section.id ? "is-active" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <span>{section.label}</span>
          <span className="account-jump__chev" aria-hidden>
            →
          </span>
        </a>
      ))}
    </nav>
  );
}