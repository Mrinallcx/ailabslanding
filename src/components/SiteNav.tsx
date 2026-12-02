"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

const MENU_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/#showcase", label: "Showcase" },
  { href: "/lcx-ai-labs", label: "LCX AI Labs" },
  { href: "/lcx-chat-app", label: "LCX Chat" },
] as const;

const PRODUCT_LINKS = [
  { href: "/lcx-exchange-ai-trading", label: "AI Trading" },
  { href: "/lcx-liberty-dex", label: "Liberty DEX" },
  { href: "/lcx-liberty-swap-api", label: "Swap API" },
  { href: "/lcx-liberty-dex-agent-mcp", label: "DEX Agent MCP" },
  { href: "/libertyclaws", label: "LibertyClaws" },
  { href: "/payagent", label: "PayAgent" },
  { href: "/payagent-merchant-api", label: "PayAgent API" },
] as const;

const SOCIALS = [
  { href: "https://x.com/lcx", label: "X", Icon: XIcon },
  { href: "https://www.linkedin.com/company/lcx", label: "LinkedIn", Icon: LinkedInIcon },
  { href: "https://t.me/JoinLCX", label: "Telegram", Icon: TelegramIcon },
] as const;

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M4 4.5h4.3l3.5 4.8L16.2 4.5H20l-5.8 7.2L20.5 19.5h-4.3l-3.8-5.2-4.3 5.2H4l6.2-7.6L4 4.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M6.5 8.5h3v11h-3v-11Zm1.5-5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM10 8.5h2.9v1.5h.04c.4-.75 1.4-1.55 2.88-1.55 3.08 0 3.65 2.03 3.65 4.67v6.43H16.4v-5.7c0-1.36-.03-3.1-1.9-3.1-1.9 0-2.19 1.48-2.19 3.01v5.79H10V8.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M20.5 4.5 4.8 11.2c-.9.35-.88 1.7.04 2.02l3.9 1.22 1.5 4.62c.34 1.04 1.72 1.26 2.37.4l2.22-2.9 4.38 3.24c.78.58 1.9.14 2.12-.84l2.28-13.28c.24-1.22-1.02-2.2-2.16-1.64ZM9.2 13.3l7.45-4.58-5.95 5.68-.28 2.8-1.22-3.9Z"
        fill="currentColor"
      />
    </svg>
  );
}

function FlipLink({
  href,
  label,
  index,
  onClick,
}: {
  href: string;
  label: string;
  index: number;
  onClick: () => void;
}) {
  const className = "nav-flip";
  const style = { "--i": index } as CSSProperties;
  const content = (
    <>
      <span className="nav-flip-word" aria-hidden>
        {Array.from(label).map((ch, letter) => (
          <span
            key={`${label}-${letter}-${ch}`}
            className="nav-flip-letter"
            style={{ "--l": letter } as CSSProperties}
          >
            <span className="nav-flip-stack">
              <span>{ch === " " ? "\u00a0" : ch}</span>
              <span>{ch === " " ? "\u00a0" : ch}</span>
            </span>
          </span>
        ))}
      </span>
      <span className="sr-only">{label}</span>
      <span className="nav-flip-line" aria-hidden />
    </>
  );

  if (href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={className} style={style} onClick={onClick}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={className} style={style} onClick={onClick}>
      {content}
    </Link>
  );
}

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    const inPanel = (node: EventTarget | null) => {
      const el = rootRef.current?.querySelector(".site-nav-panel");
      return el instanceof HTMLElement && node instanceof Node && el.contains(node);
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onWheel = (event: WheelEvent) => {
      if (inPanel(event.target)) return;
      event.preventDefault();
    };
    const onTouchMove = (event: TouchEvent) => {
      if (inPanel(event.target)) return;
      event.preventDefault();
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("wheel", onWheel, { passive: false });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    root.style.setProperty("--nav-sbw", `${window.innerWidth - root.clientWidth}px`);
    root.classList.add("nav-open");
    window.dispatchEvent(new CustomEvent("lcx-labs:nav-lock", { detail: true }));

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("wheel", onWheel);
      document.removeEventListener("touchmove", onTouchMove);
      root.classList.remove("nav-open");
      root.style.removeProperty("--nav-sbw");
      window.dispatchEvent(new CustomEvent("lcx-labs:nav-lock", { detail: false }));
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        className={`site-nav-scrim${open ? " is-open" : ""}`}
        aria-label="Close menu"
        tabIndex={-1}
        onClick={() => setOpen(false)}
      />
      <nav className={`site-nav${open ? " is-open" : ""}`} ref={rootRef} aria-label="Site">
        <div className="site-nav-bar container-site">
          <Link
            href="/"
            className="site-logo flex shrink-0 items-center gap-2"
            aria-label="LCX AI Labs home"
            onClick={close}
          >
            <span className="site-logo__inner">
              <img
                src="/assets/lcx-logo.png"
                alt=""
                aria-hidden
                className="site-logo__mark"
                width={40}
                height={40}
              />
              <img
                src="/assets/lcx-logo-full.png"
                alt="LCX"
                className="site-logo__full"
                width={91}
                height={47}
              />
            </span>
            <span className="site-logo__suffix">| AI Labs</span>
          </Link>

          <div className="site-nav-actions">
            <Link
              href="/lcx-chat"
              className="cta cta-primary cta-primary--sm hidden md:inline-flex"
              onClick={close}
            >
              Chat
            </Link>
            <button
              type="button"
              className={`site-nav-menu${open ? " is-on" : ""}`}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="site-nav-menu-line" />
              <span className="site-nav-menu-line" />
            </button>
          </div>
        </div>

        <div
          id={panelId}
          className={`site-nav-panel${open ? " is-open" : ""}`}
          aria-hidden={!open}
        >
          <div className="site-nav-panel-main">
            <div className="site-nav-panel-col">
              <p className="site-nav-kicker">Menu</p>
              <div className="site-nav-panel-links">
                {MENU_LINKS.map((item, index) => (
                  <FlipLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    index={index}
                    onClick={close}
                  />
                ))}
              </div>
              <div className="site-nav-panel-ctas">
                <Link href="/lcx-chat" className="site-nav-cta" onClick={close}>
                  Open LCX Chat
                </Link>
                <a
                  href="mailto:support@lcx.com"
                  className="site-nav-cta site-nav-cta-secondary"
                  onClick={close}
                >
                  support@lcx.com
                </a>
              </div>
            </div>

            <div className="site-nav-panel-col">
              <p className="site-nav-kicker">Products</p>
              <div className="site-nav-panel-links">
                {PRODUCT_LINKS.map((item, index) => (
                  <FlipLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    index={MENU_LINKS.length + index}
                    onClick={close}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="site-nav-panel-col site-nav-panel-social">
            <p className="site-nav-kicker">Social</p>
            <div className="site-nav-socials">
              {SOCIALS.map((item) => {
                const { Icon } = item;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className="site-nav-social"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}