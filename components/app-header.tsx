"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

type AppHeaderProps = {
  title: string;
  leftHref?: string;
  leftIcon?: "home" | "back";
  showProfileMenu?: boolean;
};

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3 4.5-5 8-5s6.5 2 8 5" />
    </svg>
  );
}

export function AppHeader({
  title,
  leftHref = "/app",
  leftIcon = "home",
  showProfileMenu = true
}: AppHeaderProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-20 bg-blue-600 text-white shadow-sm">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link
          href={leftHref}
          className="rounded-full p-2 transition hover:bg-blue-500"
          aria-label={leftIcon === "home" ? "Go to dashboard" : "Go back"}
        >
          {leftIcon === "home" ? <HomeIcon /> : <BackIcon />}
        </Link>

        <h1 className="truncate text-base font-semibold">{title}</h1>

        {showProfileMenu ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="rounded-full p-2 transition hover:bg-blue-500"
              aria-label="Open profile menu"
            >
              <UserIcon />
            </button>

            {open ? (
              <div className="absolute right-0 mt-2 w-36 rounded-xl bg-white p-1 text-slate-900 shadow-lg">
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition hover:bg-slate-100 disabled:opacity-60"
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <span className="h-9 w-9" />
        )}
      </div>
    </header>
  );
}
