import { GuestLockedState } from "@/components/guest-locked-state";
import { getAccessState } from "@/lib/access";
import { ProgressOverview } from "@/components/progress-overview";
import { getLessons } from "@/lib/lessons";

export default async function ProgressPage() {
  const lessons = await getLessons();
  const access = await getAccessState();

  return (
    <div className="page-shell space-y-6">
      <section className="surface-card rounded-[2rem] p-6 md:p-8">
        <span className="pill bg-[var(--brand-soft)] text-[var(--brand-dark)]">Progress</span>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-slate-900 md:text-5xl">Track what you finished and what to do next</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
          See your current lesson, revision targets, weekly goal, achievements, and category progress in one place.
        </p>
      </section>
      {access.isAuthenticated ? (
        <ProgressOverview lessons={lessons} />
      ) : (
        <GuestLockedState
          title="Guest mode keeps progress in view-only mode."
          description="Sign in or create an account to save progress, sync achievements, and use your full learning history."
        />
      )}
    </div>
  );
}
