import { getAccessState } from "@/lib/access";
import { GuestLockedState } from "@/components/guest-locked-state";
import { notFound } from "next/navigation";
import { LessonStepFlow } from "@/components/lesson-step-flow";
import { lessonCategoryMap } from "@/lib/lesson-categories";
import { getNextLessonAfterCurrent, getNextLessonInCategory } from "@/lib/learning-path";
import { getLessons } from "@/lib/lessons";

type LessonPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const lessons = await getLessons();
  return lessons.map((lesson) => ({ slug: lesson.slug }));
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug } = await params;
  const lessons = await getLessons();
  const lesson = lessons.find((item) => item.slug === slug);
  const access = await getAccessState();

  if (!lesson) {
    notFound();
  }

  if (!access.isAuthenticated) {
    return (
      <div className="page-shell">
        <GuestLockedState />
      </div>
    );
  }

  const category = lessonCategoryMap.get(lesson.category);
  const nextLesson = getNextLessonAfterCurrent(lessons, lesson.slug);
  const practiceLesson = getNextLessonInCategory(lessons, lesson.slug, lesson.category);

  return (
    <div className="page-shell">
      <LessonStepFlow
        lesson={lesson}
        categoryTitle={category?.title}
        nextLesson={nextLesson ? { slug: nextLesson.slug, title: nextLesson.title } : undefined}
        practiceLesson={practiceLesson ? { slug: practiceLesson.slug, title: practiceLesson.title } : undefined}
      />
    </div>
  );
}
