"use client";

import Link from "next/link";
import { useState } from "react";

type LessonAccessLinkProps = {
  href: string;
  allowAccess: boolean;
  className: string;
  children: React.ReactNode;
};

export function LessonAccessLink({ href, allowAccess, className, children }: LessonAccessLinkProps) {
  const [open, setOpen] = useState(false);

  if (allowAccess) {
    return <Link href={href} className={className}>{children}</Link>;
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4 backdrop-blur-sm">
          <div className="surface-card w-full max-w-lg rounded-[1.75rem] p-6">
            <div className="eyebrow">Lessons are locked in guest mode</div>
            <h3 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-slate-900">Sign in or create an account to open lessons and save progress.</h3>
            <p className="mt-3 text-slate-600">You can explore the public pages as a guest, but lesson content requires an account.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/sign-in" className="primary-button">Sign in</Link>
              <Link href="/sign-up" className="secondary-button">Sign up</Link>
              <button type="button" onClick={() => setOpen(false)} className="secondary-button">Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
