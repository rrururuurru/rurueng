import { TopicsBrowser } from "@/components/topics-browser";
import { getAccessState } from "@/lib/access";
import { getLessons } from "@/lib/lessons";

export default async function TopicsPage() {
  const lessons = await getLessons();
  const access = await getAccessState();

  return (
    <div className="page-shell space-y-8">
      <section className="surface-card rounded-[2rem] p-6 md:p-8">
        <span className="pill bg-[var(--accent-soft)] text-[var(--brand-dark)]">Topics</span>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-slate-900 md:text-5xl">Choose the next lesson on your learning path</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-700">
          Filter the course by status, continue the current lesson, or open the next recommended topic.
        </p>
      </section>
      <TopicsBrowser lessons={lessons} allowLessonAccess={access.canOpenLessons} />
    </div>
  );
}
