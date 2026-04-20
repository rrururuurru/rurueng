type ProgressSummaryProps = {
  completedCount: number;
  totalLessons: number;
  lastActivityLabel?: string;
  streakDays?: number;
};

export function ProgressSummary({ completedCount, totalLessons, lastActivityLabel, streakDays = 0 }: ProgressSummaryProps) {
  const percentage = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  return (
    <section className="surface-card rounded-[1.75rem] p-6">
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <div className="eyebrow">Progress summary</div>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-slate-900">{percentage}% complete</h1>
          <p className="mt-3 max-w-xl text-lg leading-8 text-slate-600">
            You have completed {completedCount} of {totalLessons} lessons. Keep the pace gentle and steady.
          </p>
          <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-[var(--brand)] transition-all duration-500" style={{ width: `${percentage}%` }} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-[1.25rem] bg-[var(--card-soft)] p-4">
            <div className="eyebrow">Lessons</div>
            <div className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-900">
              {completedCount} / {totalLessons}
            </div>
            <p className="mt-1 text-sm text-slate-500">Completed so far</p>
          </div>
          <div className="rounded-[1.25rem] bg-[var(--card-soft)] p-4">
            <div className="eyebrow">Streak</div>
            <div className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-900">{streakDays} days</div>
            <p className="mt-1 text-sm text-slate-500">Learning rhythm</p>
          </div>
          <div className="rounded-[1.25rem] bg-[var(--card-soft)] p-4 sm:col-span-2">
            <div className="eyebrow">Last activity</div>
            <div className="mt-2 text-xl font-semibold tracking-[-0.03em] text-slate-900">
              {lastActivityLabel ?? "No lesson opened yet"}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
