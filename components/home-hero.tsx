import Link from "next/link";

type HomeHeroProps = {
  lessonCount: number;
  categoryCount: number;
};

export function HomeHero({ lessonCount, categoryCount }: HomeHeroProps) {
  return (
    <section className="page-shell grid gap-6 xl:grid-cols-[1fr_1fr] xl:items-stretch">
      <div className="flex flex-col justify-between rounded-[2.4rem] border border-[var(--line)] bg-[linear-gradient(160deg,rgba(255,255,255,0.94),rgba(239,241,255,0.9))] p-7 shadow-[0_18px_50px_rgba(117,123,168,0.12)] md:p-9">
        <div className="space-y-7">
          <div className="flex flex-wrap items-center gap-3">
            <span className="pill bg-[var(--brand-soft)] text-[var(--brand-dark)]">English grammar and reading</span>
          </div>

          <div className="space-y-5">
            <h1 className="max-w-4xl text-5xl font-semibold leading-[1] tracking-[-0.03em] text-slate-900 md:text-[5rem]">
              English lessons
              <br />
              for grammar,
              <br />
              reading, and practice.
            </h1>
            <p className="max-w-xl text-lg leading-8 text-slate-600 md:text-[1.15rem]">
              Short lessons with reading and exercises for beginners.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/topics" className="primary-button">
              Explore lessons
            </Link>
            <Link href="/progress" className="secondary-button">
              View progress
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            { label: `${lessonCount} lessons`, detail: "Available now" },
            { label: `${categoryCount} categories`, detail: "Grouped by topic" },
            { label: "3 steps", detail: "Learn, read, review" }
          ].map((item) => (
            <div key={item.label} className="rounded-[1.55rem] border border-white/75 bg-white/76 px-4 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-sm">
              <div className="eyebrow">Workbook</div>
              <div className="mt-2 text-xl font-semibold tracking-[-0.015em] text-slate-900">{item.label}</div>
              <div className="mt-1 text-sm text-slate-500">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.05fr_0.95fr] xl:grid-cols-1">
        <div className="surface-card rounded-[2.4rem] p-6 md:p-7">
          <div className="rounded-[1.9rem] bg-[linear-gradient(150deg,rgba(233,239,255,0.95),rgba(239,248,245,0.88))] p-6 md:p-7">
            <div className="eyebrow">Today&apos;s lesson flow</div>
            <div className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.02em] text-slate-900">
              One lesson. Three steps.
            </div>
            <p className="mt-3 max-w-lg text-base leading-8 text-slate-600">
              Each lesson uses the same order from start to finish.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { title: "Read", copy: "Short notes in simple English" },
                { title: "Practice", copy: "Exercises with one answer check" },
                { title: "Track", copy: "Progress saved in the browser" }
              ].map((item) => (
                <div key={item.title} className="rounded-[1.4rem] border border-white/75 bg-white/80 p-4 backdrop-blur-sm">
                  <div className="text-sm font-semibold tracking-[-0.01em] text-[var(--brand-dark)]">{item.title}</div>
                  <div className="mt-2 text-sm leading-6 text-slate-600">{item.copy}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
          <div className="surface-card rounded-[2rem] p-6">
            <div className="eyebrow">Reading</div>
              <div className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.02em] text-slate-900">
              Clear text and spacing
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Lessons stay easy to read on desktop and mobile.
            </p>
          </div>
          <div className="surface-card rounded-[2rem] p-6">
            <div className="eyebrow">Practice</div>
              <div className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.02em] text-slate-900">
              Simple steps in order
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Students move from explanation to reading and then to exercises.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
