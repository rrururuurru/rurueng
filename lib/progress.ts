import { readClientUser } from "@/lib/client-auth";

export const PROGRESS_STORAGE_KEY = "bright-english-progress";
export const PROGRESS_EVENT = "bright-english-progress-updated";
export const CURRENT_LESSON_STORAGE_KEY = "bright-english-current-lesson";
export const LESSON_STEP_STORAGE_KEY = "bright-english-lesson-steps";
export const LAST_ACTIVITY_STORAGE_KEY = "bright-english-last-activity";
export const ACTIVITY_DAYS_STORAGE_KEY = "bright-english-activity-days";
export const PERFECT_LESSONS_STORAGE_KEY = "bright-english-perfect-lessons";
export const REVIEWED_LESSONS_STORAGE_KEY = "bright-english-reviewed-lessons";
export const FIXED_MISTAKES_STORAGE_KEY = "bright-english-fixed-mistakes";
export const WEEKLY_GOAL_STORAGE_KEY = "bright-english-weekly-goal";

export type LessonStepsMap = Record<string, number>;

export type LastActivity = {
  slug: string;
  openedAt: string;
};

function dispatchProgressEvent() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
}

function readJsonValue<T>(storageKey: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) {
      return fallback;
    }

    return JSON.parse(stored) as T;
  } catch {
    return fallback;
  }
}

function writeJsonValue<T>(storageKey: string, value: T) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(storageKey, JSON.stringify(value));
  dispatchProgressEvent();
}

function clearJsonValue(storageKey: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(storageKey);
  dispatchProgressEvent();
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function scheduleProgressSync() {
  if (typeof window === "undefined") {
    return;
  }

  const user = readClientUser();
  if (!user) {
    return;
  }

  const snapshot = readProgressSnapshot();
  window.fetch("/api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(snapshot)
  }).catch(() => {
    return undefined;
  });
}

export function readCompletedLessons(): string[] {
  const parsed = readJsonValue<string[] | unknown>(PROGRESS_STORAGE_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function readPerfectLessons(): string[] {
  const parsed = readJsonValue<string[] | unknown>(PERFECT_LESSONS_STORAGE_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function recordPerfectLesson(slug: string) {
  const current = readPerfectLessons();
  if (!current.includes(slug)) {
    writeJsonValue(PERFECT_LESSONS_STORAGE_KEY, [...current, slug]);
    scheduleProgressSync();
  }
}

export function readReviewedLessons(): string[] {
  const parsed = readJsonValue<string[] | unknown>(REVIEWED_LESSONS_STORAGE_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function recordReviewedLesson(slug: string) {
  const current = readReviewedLessons();
  if (!current.includes(slug)) {
    writeJsonValue(REVIEWED_LESSONS_STORAGE_KEY, [...current, slug]);
    scheduleProgressSync();
  }
}

export function readFixedMistakeLessons(): string[] {
  const parsed = readJsonValue<string[] | unknown>(FIXED_MISTAKES_STORAGE_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function recordFixedMistakeLesson(slug: string) {
  const current = readFixedMistakeLessons();
  if (!current.includes(slug)) {
    writeJsonValue(FIXED_MISTAKES_STORAGE_KEY, [...current, slug]);
    scheduleProgressSync();
  }
}

export function readWeeklyGoalDays() {
  const parsed = readJsonValue<number | unknown>(WEEKLY_GOAL_STORAGE_KEY, 3);
  return parsed === 2 || parsed === 3 || parsed === 5 ? parsed : 3;
}

export function writeWeeklyGoalDays(days: number) {
  if (days === 2 || days === 3 || days === 5) {
    writeJsonValue(WEEKLY_GOAL_STORAGE_KEY, days);
    scheduleProgressSync();
  }
}

export function writeCompletedLessons(lessons: string[]) {
  writeJsonValue(PROGRESS_STORAGE_KEY, lessons);
  scheduleProgressSync();
}

export function isLessonComplete(slug: string) {
  return readCompletedLessons().includes(slug);
}

export function toggleLessonCompletion(slug: string) {
  const current = readCompletedLessons();
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];

  writeCompletedLessons(next);
  return next;
}

export function readCurrentLesson() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(CURRENT_LESSON_STORAGE_KEY);
}

export function writeCurrentLesson(slug: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(CURRENT_LESSON_STORAGE_KEY, slug);
  dispatchProgressEvent();
  scheduleProgressSync();
}

export function readLessonSteps(): LessonStepsMap {
  const parsed = readJsonValue<LessonStepsMap | unknown>(LESSON_STEP_STORAGE_KEY, {});
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as LessonStepsMap) : {};
}

export function readLessonStep(slug: string) {
  const lessonSteps = readLessonSteps();
  return typeof lessonSteps[slug] === "number" ? lessonSteps[slug] : 0;
}

export function writeLessonStep(slug: string, step: number) {
  const currentSteps = readLessonSteps();
  writeJsonValue(LESSON_STEP_STORAGE_KEY, {
    ...currentSteps,
    [slug]: step
  });
  scheduleProgressSync();
}

export function readLastActivity(): LastActivity | null {
  const parsed = readJsonValue<LastActivity | null>(LAST_ACTIVITY_STORAGE_KEY, null);
  if (!parsed || typeof parsed !== "object" || typeof parsed.slug !== "string" || typeof parsed.openedAt !== "string") {
    return null;
  }

  return parsed;
}

export function readActivityDays(): string[] {
  const parsed = readJsonValue<string[] | unknown>(ACTIVITY_DAYS_STORAGE_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function recordLessonOpened(slug: string) {
  const openedAt = new Date().toISOString();
  writeCurrentLesson(slug);
  writeJsonValue(LAST_ACTIVITY_STORAGE_KEY, { slug, openedAt });

  const today = getTodayKey();
  const existingDays = readActivityDays();
  const nextDays = existingDays.includes(today) ? existingDays : [...existingDays, today];
  writeJsonValue(ACTIVITY_DAYS_STORAGE_KEY, nextDays);
  scheduleProgressSync();
}

export function getCourseProgressPercentage(totalLessons: number) {
  if (totalLessons === 0) {
    return 0;
  }

  return Math.round((readCompletedLessons().length / totalLessons) * 100);
}

export function getLessonProgressPercentage(slug: string, totalSteps: number) {
  if (isLessonComplete(slug)) {
    return 100;
  }

  if (totalSteps <= 0) {
    return 0;
  }

  const currentStep = readLessonStep(slug);
  return Math.round(((currentStep + 1) / totalSteps) * 100);
}

export function calculateStreakDays(days: string[]) {
  if (days.length === 0) {
    return 0;
  }

  const uniqueDays = [...new Set(days)].sort((first, second) => second.localeCompare(first));
  let streak = 0;
  let cursor = new Date();

  for (const day of uniqueDays) {
    const expected = cursor.toISOString().slice(0, 10);
    if (day === expected) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }

    if (streak === 0) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      if (day === yesterday.toISOString().slice(0, 10)) {
        streak += 1;
        cursor = yesterday;
      }
    }
    break;
  }

  return streak;
}

export function readProgressSnapshot() {
  return {
    completedLessons: readCompletedLessons(),
    currentLesson: readCurrentLesson(),
    lessonSteps: readLessonSteps(),
    lastActivity: readLastActivity(),
    activityDays: readActivityDays(),
    perfectLessons: readPerfectLessons(),
    reviewedLessons: readReviewedLessons(),
    fixedMistakeLessons: readFixedMistakeLessons(),
    weeklyGoalDays: readWeeklyGoalDays()
  };
}

export function hydrateProgressSnapshot(snapshot: Partial<ReturnType<typeof readProgressSnapshot>>) {
  if (typeof window === "undefined") {
    return;
  }

  if (snapshot.completedLessons) {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(snapshot.completedLessons));
  }
  if (snapshot.currentLesson !== undefined) {
    if (snapshot.currentLesson) {
      window.localStorage.setItem(CURRENT_LESSON_STORAGE_KEY, snapshot.currentLesson);
    } else {
      window.localStorage.removeItem(CURRENT_LESSON_STORAGE_KEY);
    }
  }
  if (snapshot.lessonSteps) {
    window.localStorage.setItem(LESSON_STEP_STORAGE_KEY, JSON.stringify(snapshot.lessonSteps));
  }
  if (snapshot.lastActivity) {
    window.localStorage.setItem(LAST_ACTIVITY_STORAGE_KEY, JSON.stringify(snapshot.lastActivity));
  }
  if (snapshot.activityDays) {
    window.localStorage.setItem(ACTIVITY_DAYS_STORAGE_KEY, JSON.stringify(snapshot.activityDays));
  }
  if (snapshot.perfectLessons) {
    window.localStorage.setItem(PERFECT_LESSONS_STORAGE_KEY, JSON.stringify(snapshot.perfectLessons));
  }
  if (snapshot.reviewedLessons) {
    window.localStorage.setItem(REVIEWED_LESSONS_STORAGE_KEY, JSON.stringify(snapshot.reviewedLessons));
  }
  if (snapshot.fixedMistakeLessons) {
    window.localStorage.setItem(FIXED_MISTAKES_STORAGE_KEY, JSON.stringify(snapshot.fixedMistakeLessons));
  }
  if (snapshot.weeklyGoalDays) {
    window.localStorage.setItem(WEEKLY_GOAL_STORAGE_KEY, JSON.stringify(snapshot.weeklyGoalDays));
  }

  dispatchProgressEvent();
}

export function clearProgressSnapshot() {
  clearJsonValue(PROGRESS_STORAGE_KEY);
  clearJsonValue(CURRENT_LESSON_STORAGE_KEY);
  clearJsonValue(LESSON_STEP_STORAGE_KEY);
  clearJsonValue(LAST_ACTIVITY_STORAGE_KEY);
  clearJsonValue(ACTIVITY_DAYS_STORAGE_KEY);
  clearJsonValue(PERFECT_LESSONS_STORAGE_KEY);
  clearJsonValue(REVIEWED_LESSONS_STORAGE_KEY);
  clearJsonValue(FIXED_MISTAKES_STORAGE_KEY);
  clearJsonValue(WEEKLY_GOAL_STORAGE_KEY);
}
