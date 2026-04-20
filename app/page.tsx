import { ContinueLearning } from "@/components/continue-learning";
import { HomeActionBoard } from "@/components/home-action-board";
import { LessonAccessLink } from "@/components/lesson-access-link";
import Link from "next/link";
import { HomeHero } from "@/components/home-hero";
import { getAccessState } from "@/lib/access";
import { groupLessonsByCategory, getLessons } from "@/lib/lessons";

export default async function HomePage() {
  const lessons = await getLessons();
  const categories = groupLessonsByCategory(lessons);
  const access = await getAccessState();

  return (
    <div className="flex flex-col gap-14 pb-6 lg:gap-[4.5rem] lg:pb-8">
      <HomeHero lessonCount={lessons.length} categoryCount={categories.length} />
      <ContinueLearning lessons={lessons} allowLessonAccess={access.canOpenLessons} />
      <HomeActionBoard lessons={lessons} allowLessonAccess={access.canOpenLessons} />

      <section className="page-shell grid gap-5 xl:grid-cols-[0.94fr_1.06fr]">
        <div className="surface-card rounded-[2.2rem] p-6 md:p-8">
          <span className="pill bg-[var(--accent-soft)] text-[var(--brand-dark)]">Lesson structure</span>
          <h2 className="section-title mt-5 max-w-2xl text-slate-900">Each lesson follows the same order.</h2>
          <p className="section-copy mt-4 max-w-xl">
            Students always see the same pattern: title, explanation, examples, reading, vocabulary, and exercises.
          </p>

          <div className="mt-8 space-y-4 rounded-[1.7rem] border border-[var(--line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.82),rgba(237,248,245,0.72))] p-5 md:p-6">
            {[
              "Short explanations",
              "Reading linked to grammar",
              "One result screen"
            ].map((item, index) => (
              <div key={item} className="flex items-start gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-sm font-semibold text-[var(--brand-dark)]">
                  {index + 1}
                </div>
                <div className="pt-1 text-base leading-7 text-slate-700">{item}</div>
              </div>
            ))}
          </div>

        </div>

        <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-3">
          {[
            { title: "Learn", copy: "Read a short grammar note in simple English." },
            { title: "Read", copy: "Follow a short elementary text linked to the grammar." },
            { title: "Review", copy: "Check the full set of answers with one button." }
          ].map((step, index) => (
            <div key={step.title} className="surface-card flex h-full flex-col justify-between rounded-[1.9rem] p-5 md:p-6">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-[1rem] bg-[var(--brand-soft)] text-base font-semibold text-[var(--brand-dark)]">
                  {index + 1}
                </div>
                <div className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-slate-900">{step.title}</div>
                <p className="mt-3 text-base leading-7 text-slate-600">{step.copy}</p>
              </div>
              <div className="mt-8 text-sm font-medium text-[var(--brand-dark)]">Every lesson</div>
            </div>
          ))}
        </div>
      </section>

      <section className="page-shell">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="pill bg-[var(--warm)] text-[var(--brand-dark)]">Lesson library</span>
            <h2 className="section-title mt-4 text-slate-900">Grammar topics by category.</h2>
          </div>
          <Link href="/topics" className="secondary-button">
            See all topics
          </Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {categories.slice(0, 3).map(({ category, lessons: categoryLessons }) => (
            <div key={category.id} className="surface-card rounded-[2rem] p-6 md:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="eyebrow">{category.title}</div>
                  <h3 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-900">{category.description}</h3>
                </div>
                <div className="rounded-full bg-[var(--brand-soft)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-dark)]">
                  {categoryLessons.length} lessons
                </div>
              </div>
              <div className="mt-6 space-y-2.5">
                {categoryLessons.slice(0, 4).map((lesson) => (
                  <LessonAccessLink
                    key={lesson.slug}
                    href={`/lessons/${lesson.slug}`}
                    allowAccess={access.canOpenLessons}
                    className="block rounded-[1.1rem] border border-transparent bg-[var(--card-soft)] px-4 py-3.5 text-slate-700 transition hover:border-[var(--line)] hover:bg-white hover:translate-x-1"
                  >
                    {lesson.title}
                  </LessonAccessLink>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
