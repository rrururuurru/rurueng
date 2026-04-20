"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { PublicUser } from "@/lib/auth-types";
import { clearClientUser } from "@/lib/client-auth";
import { clearProgressSnapshot } from "@/lib/progress";

type AccountMenuProps = {
  user: PublicUser | null;
  guestMode?: boolean;
};

export function AccountMenu({ user, guestMode = false }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const initials = useMemo(() => {
    if (!user) {
      return "";
    }

    return user.name
      .split(" ")
      .map((part) => part[0]?.toUpperCase())
      .slice(0, 2)
      .join("");
  }, [user]);

  const signOut = async () => {
    setLoading(true);
    await fetch("/api/auth/sign-out", { method: "POST" });
    clearClientUser();
    clearProgressSnapshot();
    router.push("/");
    router.refresh();
  };

  if (!user) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        {guestMode ? (
          <div className="rounded-[1rem] border border-[var(--line)] bg-white/70 px-3 py-2 leading-tight shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Guest mode</div>
            <div className="mt-1 text-xs text-slate-400">Lessons are locked</div>
          </div>
        ) : null}
        <Link href="/sign-in" className="secondary-button">
          Account
        </Link>
      </div>
    );
  }

  return (
    <div className="relative">
      <button type="button" className="flex items-center gap-3 rounded-full border border-[var(--line)] bg-white/75 px-3 py-2 shadow-sm" onClick={() => setOpen((value) => !value)}>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand-soft)] text-sm font-bold text-[var(--brand-dark)]">
          {initials}
        </div>
        <div className="hidden text-left md:block">
          <div className="text-sm font-semibold text-slate-900">{user.name}</div>
          <div className="text-xs text-slate-500">Account</div>
        </div>
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-3 w-64 rounded-[1.25rem] border border-[var(--line)] bg-white/95 p-3 shadow-[0_18px_40px_rgba(117,123,168,0.14)] backdrop-blur-md">
          <div className="rounded-[1rem] bg-[var(--card-soft)] px-4 py-3">
            <div className="font-semibold text-slate-900">{user.name}</div>
            <div className="mt-1 text-sm text-slate-500">{user.email}</div>
          </div>
          <div className="mt-3 space-y-2">
            <Link href="/profile" className="block rounded-[1rem] px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-[var(--card-soft)]">
              Profile
            </Link>
            <Link href="/progress" className="block rounded-[1rem] px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-[var(--card-soft)]">
              Learning stats
            </Link>
            <button type="button" onClick={signOut} disabled={loading} className="block w-full rounded-[1rem] px-4 py-3 text-left text-sm font-medium text-rose-700 transition hover:bg-rose-50">
              {loading ? "Signing out..." : "Log out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
