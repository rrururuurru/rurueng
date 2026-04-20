import { ProfilePageClient } from "@/components/profile-page-client";
import { requireCurrentUser, getUserProgressRecord } from "@/lib/auth-store";
import { getRecommendedLesson } from "@/lib/learning-path";
import { getLessons } from "@/lib/lessons";

export default async function ProfilePage() {
  const user = await requireCurrentUser();
  const lessons = await getLessons();
  const progress = await getUserProgressRecord(user.id);

  const completedLessons = progress?.lessons.filter((item) => item.completed).map((item) => item.lessonSlug) ?? [];
  const currentLesson = progress?.lessons
    ?.filter((item) => item.lastOpenedAt)
    .sort((first, second) => (second.lastOpenedAt ?? "").localeCompare(first.lastOpenedAt ?? ""))[0];
  const currentLessonData = lessons.find((lesson) => lesson.slug === currentLesson?.lessonSlug) ?? null;
  const nextRecommended = getRecommendedLesson(lessons, completedLessons, currentLesson?.lessonSlug);

  return (
    <div className="page-shell space-y-6">
      <section className="surface-card rounded-[2rem] p-6 md:p-8">
        <span className="pill bg-[var(--brand-soft)] text-[var(--brand-dark)]">Profile</span>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-slate-900 md:text-5xl">Your account and learning profile</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
          Update your account details, keep your password secure, and see your learning stats in one place.
        </p>
      </section>

      <ProfilePageClient
        user={user}
        stats={{
          lessonsCompleted: completedLessons.length,
          streak: progress?.stats.streak ?? 0,
          totalStudyTime: progress?.stats.totalStudyTime ?? 0,
          achievementsCount: progress?.stats.achievementsCount ?? 0,
          currentLesson: currentLessonData ? { slug: currentLessonData.slug, title: currentLessonData.title } : null,
          nextRecommendedLesson: nextRecommended ? { slug: nextRecommended.slug, title: nextRecommended.title } : null
        }}
      />
    </div>
  );
}
