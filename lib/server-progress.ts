import type { StoredUserProgress, UserAchievement, UserLessonProgress } from "@/lib/auth-types";
import { replaceUserProgressRecord } from "@/lib/auth-store";
import { getLessons } from "@/lib/lessons";
import { calculateStreakDays, type LastActivity, type LessonStepsMap } from "@/lib/progress";

export type ProgressSnapshotInput = {
  completedLessons: string[];
  currentLesson: string | null;
  lessonSteps: LessonStepsMap;
  lastActivity: LastActivity | null;
  activityDays: string[];
  perfectLessons: string[];
  reviewedLessons: string[];
  fixedMistakeLessons: string[];
  weeklyGoalDays: number;
};

function buildAchievements(snapshot: ProgressSnapshotInput, totalLessons: number): UserAchievement[] {
  const now = new Date().toISOString();
  const achievements: UserAchievement[] = [];

  if (snapshot.perfectLessons.length >= 1) {
    achievements.push({ key: "first-perfect", title: "First Perfect Lesson", unlockedAt: now });
  }
  if (snapshot.perfectLessons.length >= 5) {
    achievements.push({ key: "five-perfect", title: "5 Perfect Lessons", unlockedAt: now });
  }
  if (calculateStreakDays(snapshot.activityDays) >= 3) {
    achievements.push({ key: "streak-3", title: "3-Day Streak", unlockedAt: now });
  }
  if (snapshot.completedLessons.length >= Math.max(1, Math.ceil(totalLessons / 2))) {
    achievements.push({ key: "halfway", title: "Halfway", unlockedAt: now });
  }
  if (snapshot.reviewedLessons.length >= 1) {
    achievements.push({ key: "reviewed-lesson", title: "Reviewed Lesson", unlockedAt: now });
  }
  if (snapshot.fixedMistakeLessons.length >= 1) {
    achievements.push({ key: "fixed-all-mistakes", title: "Fixed All Mistakes", unlockedAt: now });
  }

  return achievements;
}

export async function saveSnapshotForUser(userId: string, snapshot: ProgressSnapshotInput) {
  const lessons = await getLessons();

  const lessonProgressMap = new Map<string, UserLessonProgress>();
  lessons.forEach((lesson) => {
    const completed = snapshot.completedLessons.includes(lesson.slug);
    lessonProgressMap.set(lesson.slug, {
      lessonSlug: lesson.slug,
      completed,
      score: snapshot.perfectLessons.includes(lesson.slug) ? lesson.exercises.length : completed ? lesson.exercises.length : 0,
      totalQuestions: lesson.exercises.length,
      lastOpenedAt: snapshot.lastActivity?.slug === lesson.slug ? snapshot.lastActivity.openedAt : undefined,
      completedAt: completed ? snapshot.lastActivity?.openedAt ?? new Date().toISOString() : undefined,
      step: snapshot.lessonSteps[lesson.slug] ?? 0,
      perfect: snapshot.perfectLessons.includes(lesson.slug),
      fixedMistakes: snapshot.fixedMistakeLessons.includes(lesson.slug),
      reviewed: snapshot.reviewedLessons.includes(lesson.slug)
    });
  });

  return replaceUserProgressRecord(userId, {
    userId,
    lessons: Array.from(lessonProgressMap.values()),
    activityDays: snapshot.activityDays,
    weeklyGoalDays: snapshot.weeklyGoalDays === 2 || snapshot.weeklyGoalDays === 5 ? snapshot.weeklyGoalDays : 3,
    achievements: buildAchievements(snapshot, lessons.length),
    stats: {
      streak: calculateStreakDays(snapshot.activityDays),
      totalStudyTime: Array.from(lessonProgressMap.values()).filter((item) => item.completed).length * 8,
      achievementsCount: buildAchievements(snapshot, lessons.length).length,
      lastActivityAt: snapshot.lastActivity?.openedAt
    }
  });
}

export function progressRecordToSnapshot(record: StoredUserProgress) {
  const completedLessons = record.lessons.filter((lesson) => lesson.completed).map((lesson) => lesson.lessonSlug);
  const perfectLessons = record.lessons.filter((lesson) => lesson.perfect).map((lesson) => lesson.lessonSlug);
  const reviewedLessons = record.lessons.filter((lesson) => lesson.reviewed).map((lesson) => lesson.lessonSlug);
  const fixedMistakeLessons = record.lessons.filter((lesson) => lesson.fixedMistakes).map((lesson) => lesson.lessonSlug);
  const currentLessonRecord = [...record.lessons]
    .filter((lesson) => lesson.lastOpenedAt)
    .sort((first, second) => (second.lastOpenedAt ?? "").localeCompare(first.lastOpenedAt ?? ""))[0];

  return {
    completedLessons,
    currentLesson: currentLessonRecord?.lessonSlug ?? null,
    lessonSteps: record.lessons.reduce<LessonStepsMap>((accumulator, lesson) => {
      accumulator[lesson.lessonSlug] = lesson.step ?? 0;
      return accumulator;
    }, {}),
    lastActivity: currentLessonRecord?.lastOpenedAt
      ? {
          slug: currentLessonRecord.lessonSlug,
          openedAt: currentLessonRecord.lastOpenedAt
        }
      : null,
    activityDays: record.activityDays,
    perfectLessons,
    reviewedLessons,
    fixedMistakeLessons,
    weeklyGoalDays: record.weeklyGoalDays
  } satisfies ProgressSnapshotInput;
}
