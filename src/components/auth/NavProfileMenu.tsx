"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

function initialsFromUser(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "?";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function NavProfileMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  if (status === "loading") {
    return <span className="nav-profile nav-profile--loading" aria-hidden />;
  }

  if (!session?.user) {
    return (
      <Link
        href="/sign-in"
        className="cta cta-secondary cta-secondary--ghost hidden sm:inline-flex"
        onClick={onNavigate}
      >
        Sign in
      </Link>
    );
  }

  const initials = initialsFromUser(session.user.name, session.user.email);

  return (
    <div
      ref={rootRef}
      className={`nav-profile${open ? " is-open" : ""}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="nav-profile__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {session.user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={session.user.image}
            alt=""
            className="nav-profile__avatar-img"
            onError={(event) => {
              event.currentTarget.style.display = "none";
              const fallback =
                event.currentTarget.nextElementSibling as HTMLElement | null;
              if (fallback) fallback.hidden = false;
            }}
          />
        ) : null}
        <span
          className="nav-profile__avatar"
          aria-hidden
          hidden={Boolean(session.user.image)}
        >
          {initials}
        </span>
        <span className="sr-only">Account menu</span>
      </button>

      <div className="nav-profile__menu" role="menu">
        <Link
          href="/account"
          className="nav-profile__item"
          role="menuitem"
          onClick={() => {
            setOpen(false);
            onNavigate?.();
          }}
        >
          Profile
        </Link>
        <button
          type="button"
          className="nav-profile__item nav-profile__item--danger"
          role="menuitem"
          onClick={() => {
            setOpen(false);
            onNavigate?.();
            void signOut({ callbackUrl: "/" });
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}