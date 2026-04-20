"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { PublicUser } from "@/lib/auth-types";
import { clearClientUser } from "@/lib/client-auth";
import { clearProgressSnapshot } from "@/lib/progress";

type ProfileStats = {
  lessonsCompleted: number;
  streak: number;
  totalStudyTime: number;
  achievementsCount: number;
  currentLesson?: { slug: string; title: string } | null;
  nextRecommendedLesson?: { slug: string; title: string } | null;
};

type ProfilePageClientProps = {
  user: PublicUser;
  stats: ProfileStats;
};

export function ProfilePageClient({ user, stats }: ProfilePageClientProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio ?? "");
  const [learningGoal, setLearningGoal] = useState(user.learningGoal ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const router = useRouter();

  const initials = useMemo(
    () =>
      user.name
        .split(" ")
        .map((part) => part[0]?.toUpperCase())
        .slice(0, 2)
        .join(""),
    [user.name]
  );

  const saveProfile = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, bio, learningGoal })
    });
    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error ?? "Unable to save profile.");
      setSaving(false);
      return;
    }

    setSuccess(payload.message ?? "Profile updated.");
    setEditing(false);
    router.refresh();
    setSaving(false);
  };

  const changePassword = async () => {
    setPasswordSaving(true);
    setError(null);
    setPasswordSuccess(null);

    const response = await fetch("/api/profile/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
    });
    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error ?? "Unable to change password.");
      setPasswordSaving(false);
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordSuccess(payload.message ?? "Password changed.");
    setPasswordSaving(false);
  };

  const signOut = async () => {
    await fetch("/api/auth/sign-out", { method: "POST" });
    clearClientUser();
    clearProgressSnapshot();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <section className="surface-card rounded-[2rem] p-6 md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--brand-soft)] text-2xl font-bold text-[var(--brand-dark)]">
              {initials}
            </div>
            <div>
              <div className="eyebrow">Account</div>
              <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em] text-slate-900">{user.name}</h1>
              <p className="mt-2 text-slate-600">{user.email}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-500">
                <span className="rounded-full bg-[var(--card-soft)] px-3 py-2">Joined {new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                <span className="rounded-full bg-[var(--card-soft)] px-3 py-2">Elementary</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setEditing((value) => !value)} className="secondary-button">
              {editing ? "Cancel" : "Edit profile"}
            </button>
            <button type="button" onClick={signOut} className="secondary-button">
              Log out
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <article className="surface-card rounded-[1.75rem] p-6">
          <div className="eyebrow">Profile details</div>
          <div className="mt-5 space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-600">Name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} className="answer-input" disabled={!editing} />
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-600">Short bio</span>
              <textarea value={bio} onChange={(event) => setBio(event.target.value)} className="answer-input min-h-24" disabled={!editing} placeholder="A short note about your learning." />
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-600">Learning goal</span>
              <textarea value={learningGoal} onChange={(event) => setLearningGoal(event.target.value)} className="answer-input min-h-24" disabled={!editing} placeholder="For example: I want to improve speaking confidence." />
            </label>
            {editing && (
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={saveProfile} className="primary-button" disabled={saving}>
                  {saving ? "Saving..." : "Save changes"}
                </button>
                <button type="button" onClick={() => setEditing(false)} className="secondary-button">
                  Cancel
                </button>
              </div>
            )}
          </div>
        </article>

        <article className="surface-card rounded-[1.75rem] p-6">
          <div className="eyebrow">Learning stats</div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              { label: "Lessons completed", value: `${stats.lessonsCompleted}` },
              { label: "Streak", value: `${stats.streak} days` },
              { label: "Study time", value: `${stats.totalStudyTime} min` },
              { label: "Achievements", value: `${stats.achievementsCount}` }
            ].map((item) => (
              <div key={item.label} className="rounded-[1rem] bg-[var(--card-soft)] px-4 py-4">
                <div className="text-sm text-slate-500">{item.label}</div>
                <div className="mt-2 text-2xl font-semibold text-slate-900">{item.value}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-3 rounded-[1rem] bg-[var(--card-soft)] p-4">
            <div>
              <div className="text-sm text-slate-500">Current lesson</div>
              <div className="mt-1 font-semibold text-slate-900">{stats.currentLesson?.title ?? "No lesson in progress"}</div>
            </div>
            <div>
              <div className="text-sm text-slate-500">Next recommended lesson</div>
              <div className="mt-1 font-semibold text-slate-900">{stats.nextRecommendedLesson?.title ?? "Open topics to continue"}</div>
            </div>
            <div className="flex flex-wrap gap-3">
              {stats.currentLesson ? <Link href={`/lessons/${stats.currentLesson.slug}`} className="primary-button">Continue learning</Link> : <Link href="/topics" className="primary-button">Browse topics</Link>}
            </div>
          </div>
        </article>
      </section>

      <section className="surface-card rounded-[1.75rem] p-6">
        <div className="eyebrow">Change password</div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-600">Current password</span>
            <input value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="answer-input" type="password" />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-600">New password</span>
            <input value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="answer-input" type="password" />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-600">Confirm new password</span>
            <input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="answer-input" type="password" />
          </label>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={changePassword} className="primary-button" disabled={passwordSaving}>
            {passwordSaving ? "Saving..." : "Change password"}
          </button>
        </div>
      </section>

      {error && <div className="rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {success && <div className="rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}
      {passwordSuccess && <div className="rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{passwordSuccess}</div>}
    </div>
  );
}
