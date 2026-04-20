"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthWelcomeCard() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const continueAsGuest = async () => {
    setLoading(true);
    await fetch("/api/auth/guest", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <section className="surface-card mx-auto w-full max-w-2xl rounded-[2rem] p-6 md:p-8">
      <div className="eyebrow">Welcome</div>
      <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-slate-900 md:text-5xl">Choose how you want to enter</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
        Sign in to save progress and open all lessons, or just explore the public parts of the app as a guest.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/sign-in" className="primary-button">
          Sign in
        </Link>
        <Link href="/sign-up" className="secondary-button">
          Sign up
        </Link>
        <button type="button" onClick={continueAsGuest} className="secondary-button" disabled={loading}>
          {loading ? "Opening..." : "Just explore"}
        </button>
      </div>
    </section>
  );
}
