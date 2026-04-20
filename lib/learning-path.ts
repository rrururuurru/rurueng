import type { Lesson } from "@/types/lesson";

export function getRecommendedLesson(lessons: Lesson[], completedLessons: string[], currentLessonSlug?: string | null) {
  const currentLesson = lessons.find((lesson) => lesson.slug === currentLessonSlug);
  if (currentLesson) {
    return currentLesson;
  }

  return lessons.find((lesson) => !completedLessons.includes(lesson.slug)) ?? lessons[0];
}

export function getReviewLesson(lessons: Lesson[], completedLessons: string[]) {
  const completed = lessons.filter((lesson) => completedLessons.includes(lesson.slug));
  if (completed.length === 0) {
    return null;
  }

  const reviewIndex = Math.max(0, completed.length - 1 - (completed.length % 4));
  return completed[reviewIndex] ?? completed[0];
}

export function getNextLessonAfterCurrent(lessons: Lesson[], currentLessonSlug?: string | null) {
  if (!currentLessonSlug) {
    return null;
  }

  const currentIndex = lessons.findIndex((lesson) => lesson.slug === currentLessonSlug);
  if (currentIndex === -1 || currentIndex === lessons.length - 1) {
    return null;
  }

  return lessons[currentIndex + 1];
}

export function getCategoryPracticeLesson(lessons: Lesson[], categoryId: Lesson["category"], completedLessons: string[]) {
  const categoryLessons = lessons.filter((lesson) => lesson.category === categoryId);
  return categoryLessons.find((lesson) => !completedLessons.includes(lesson.slug)) ?? categoryLessons[0] ?? null;
}

export function getNextLessonInCategory(lessons: Lesson[], slug: string, categoryId: Lesson["category"]) {
  const categoryLessons = lessons.filter((lesson) => lesson.category === categoryId);
  const currentIndex = categoryLessons.findIndex((lesson) => lesson.slug === slug);
  if (currentIndex === -1 || currentIndex === categoryLessons.length - 1) {
    return categoryLessons[0] ?? null;
  }

  return categoryLessons[currentIndex + 1];
}
