"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { writeClientUser } from "@/lib/client-auth";
import { readProgressSnapshot } from "@/lib/progress";

type AuthMode = "sign-in" | "sign-up";

type AuthFormProps = {
  mode: AuthMode;
};

async function migrateGuestProgress() {
  const snapshot = readProgressSnapshot();
  await fetch("/api/progress/migrate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(snapshot)
  }).catch(() => undefined);
}

export function AuthForm({ mode }: AuthFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/profile";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch(`/api/auth/${mode === "sign-in" ? "sign-in" : "sign-up"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "sign-in"
            ? { email, password }
            : { name, email, password, confirmPassword }
        )
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Something went wrong.");
        return;
      }

      writeClientUser(payload.user);
      await migrateGuestProgress();
      setSuccess(mode === "sign-in" ? "Signed in successfully." : "Account created successfully.");
      router.push(next);
      router.refresh();
    } catch {
      setError("Unable to continue right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="surface-card mx-auto w-full max-w-lg rounded-[2rem] p-6 md:p-8">
      <div className="eyebrow">{mode === "sign-in" ? "Sign in" : "Create account"}</div>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-slate-900">
        {mode === "sign-in" ? "Welcome back" : "Start your account"}
      </h1>
      <p className="mt-3 text-slate-600">
        {mode === "sign-in" ? "Sign in to keep your progress, stats, and achievements connected to your account." : "Create an account to save your lessons, achievements, and study history."}
      </p>

      <div className="mt-6 space-y-4">
        {mode === "sign-up" && (
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-600">Name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} className="answer-input" placeholder="Your name" />
          </label>
        )}
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-600">Email</span>
          <input value={email} onChange={(event) => setEmail(event.target.value)} className="answer-input" placeholder="you@example.com" type="email" />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-600">Password</span>
          <input value={password} onChange={(event) => setPassword(event.target.value)} className="answer-input" placeholder="Minimum 8 characters" type="password" />
        </label>
        {mode === "sign-up" && (
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-600">Confirm password</span>
            <input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="answer-input" placeholder="Repeat password" type="password" />
          </label>
        )}
      </div>

      {error && <div className="mt-5 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {success && <div className="mt-5 rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? "Please wait..." : mode === "sign-in" ? "Sign in" : "Create account"}
        </button>
        <Link href={mode === "sign-in" ? "/sign-up" : "/sign-in"} className="secondary-button">
          {mode === "sign-in" ? "Need an account?" : "Already have an account?"}
        </Link>
      </div>
    </form>
  );
}
