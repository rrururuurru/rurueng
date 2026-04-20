"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ProgressSummary } from "@/components/progress-summary";
import { LESSON_CATEGORIES } from "@/lib/lesson-categories";
import { getNextLessonAfterCurrent, getRecommendedLesson, getReviewLesson } from "@/lib/learning-path";
import { PROGRESS_EVENT, calculateStreakDays, readActivityDays, readCompletedLessons, readCurrentLesson, readFixedMistakeLessons, readLastActivity, readPerfectLessons, readReviewedLessons, readWeeklyGoalDays, writeWeeklyGoalDays } from "@/lib/progress";
import type { Lesson } from "@/types/lesson";

type ProgressOverviewProps = {
  lessons: Lesson[];
};

export function ProgressOverview({ lessons }: ProgressOverviewProps) {
  const [completed, setCompleted] = useState<string[]>([]);
  const [currentLessonSlug, setCurrentLessonSlug] = useState<string | null>(null);
  const [lastActivityLabel, setLastActivityLabel] = useState<string>();
  const [streakDays, setStreakDays] = useState(0);
  const [activityDays, setActivityDays] = useState<string[]>([]);
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const [celebratingAchievementId, setCelebratingAchievementId] = useState<string | null>(null);
  const [achievementHistory, setAchievementHistory] = useState<Record<string, string>>({});
  const [perfectLessons, setPerfectLessons] = useState<string[]>([]);
  const [reviewedLessons, setReviewedLessons] = useState<string[]>([]);
  const [fixedMistakeLessons, setFixedMistakeLessons] = useState<string[]>([]);
  const [weeklyGoalDays, setWeeklyGoalDays] = useState(3);

  useEffect(() => {
    const syncProgress = () => {
      const nextCompleted = readCompletedLessons();
      const nextCurrentLesson = readCurrentLesson();
      const lastActivity = readLastActivity();
      const nextActivityDays = readActivityDays();
      const nextPerfectLessons = readPerfectLessons();
      const nextReviewedLessons = readReviewedLessons();
      const nextFixedLessons = readFixedMistakeLessons();
      const activityLesson = lessons.find((lesson) => lesson.slug === lastActivity?.slug);
      const activityDate = lastActivity?.openedAt
        ? new Date(lastActivity.openedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric"
          })
        : null;

      setCompleted(nextCompleted);
      setCurrentLessonSlug(nextCurrentLesson);
      setActivityDays(nextActivityDays);
      setPerfectLessons(nextPerfectLessons);
      setReviewedLessons(nextReviewedLessons);
      setFixedMistakeLessons(nextFixedLessons);
      setWeeklyGoalDays(readWeeklyGoalDays());
      setStreakDays(calculateStreakDays(nextActivityDays));
      setLastActivityLabel(
        activityLesson ? `${activityLesson.title}${activityDate ? ` on ${activityDate}` : ""}` : undefined
      );
    };

    syncProgress();
    window.addEventListener("storage", syncProgress);
    window.addEventListener(PROGRESS_EVENT, syncProgress);

    return () => {
      window.removeEventListener("storage", syncProgress);
      window.removeEventListener(PROGRESS_EVENT, syncProgress);
    };
  }, [lessons]);

  const completedCount = lessons.filter((lesson) => completed.includes(lesson.slug)).length;
  const currentLesson = lessons.find((lesson) => lesson.slug === currentLessonSlug) ?? null;
  const nextRecommendedLesson = getRecommendedLesson(lessons, completed, currentLessonSlug);
  const nextLessonAfterCurrent = getNextLessonAfterCurrent(lessons, currentLessonSlug);
  const reviewLesson = getReviewLesson(lessons, completed);
  const categoryProgress = useMemo(
    () =>
      LESSON_CATEGORIES.map((category) => {
        const categoryLessons = lessons.filter((lesson) => lesson.category === category.id);
        const doneCount = categoryLessons.filter((lesson) => completed.includes(lesson.slug)).length;

        return {
          category,
          lessons: categoryLessons,
          total: categoryLessons.length,
          done: doneCount,
          percentage: categoryLessons.length === 0 ? 0 : Math.round((doneCount / categoryLessons.length) * 100)
        };
      }).filter((item) => item.total > 0),
    [completed, lessons]
  );
  const achievementItems = useMemo(() => {
    const halfwayTarget = Math.max(1, Math.ceil(lessons.length / 2));
    const fullyCompletedCategory = categoryProgress.find((item) => item.total > 0 && item.done === item.total);

    return [
      {
        id: "first-perfect",
        title: "First Perfect Lesson",
        rarity: "Common",
        description: "Finish one lesson with every answer correct.",
        detail: `${perfectLessons.length} / 1 perfect lesson`,
        unlocked: perfectLessons.length >= 1,
        theme: "achievement-indigo"
      },
      {
        id: "five-perfect",
        title: "5 Perfect Lessons",
        rarity: "Common",
        description: "Finish five lessons with every answer correct.",
        detail: `${perfectLessons.length} / 5 perfect lessons`,
        unlocked: perfectLessons.length >= 5,
        theme: "achievement-mint"
      },
      {
        id: "streak-3",
        title: "3-Day Streak",
        rarity: "Uncommon",
        description: "Study for three days in a row.",
        detail: `${streakDays} / 3 days`,
        unlocked: streakDays >= 3,
        theme: "achievement-sun"
      },
      {
        id: "three-lessons",
        title: "Lesson Trio",
        rarity: "Uncommon",
        description: "Complete three lessons.",
        detail: `${completedCount} / 3 lessons`,
        unlocked: completedCount >= 3,
        theme: "achievement-coral"
      },
      {
        id: "category-complete",
        title: "Completed Category",
        rarity: "Rare",
        description: "Finish every lesson in one category.",
        detail: fullyCompletedCategory ? fullyCompletedCategory.category.title : "No category finished yet",
        unlocked: Boolean(fullyCompletedCategory),
        theme: "achievement-violet"
      },
      {
        id: "halfway",
        title: "Halfway",
        rarity: "Rare",
        description: "Complete half of the course.",
        detail: `${completedCount} / ${halfwayTarget} lessons`,
        unlocked: completedCount >= halfwayTarget,
        theme: "achievement-pink"
      },
      {
        id: "reviewed-lesson",
        title: "Reviewed Lesson",
        rarity: "Epic",
        description: "Open a completed lesson again for revision.",
        detail: `${reviewedLessons.length} reviewed lessons`,
        unlocked: reviewedLessons.length >= 1,
        theme: "achievement-emerald"
      },
      {
        id: "fixed-all-mistakes",
        title: "Fixed All Mistakes",
        rarity: "Special",
        description: "Retry a lesson and correct every wrong answer.",
        detail: `${fixedMistakeLessons.length} lessons corrected`,
        unlocked: fixedMistakeLessons.length >= 1,
        theme: "achievement-blue"
      }
    ];
  }, [categoryProgress, completedCount, fixedMistakeLessons.length, perfectLessons.length, reviewedLessons.length, streakDays]);

  useEffect(() => {
    const storageKey = "rurueng-achievement-history";
    const unlockedIds = achievementItems.filter((item) => item.unlocked).map((item) => item.id);

    try {
      const savedRaw = window.localStorage.getItem(storageKey);
      const savedHistory = savedRaw ? (JSON.parse(savedRaw) as Record<string, string>) : {};
      const nextHistory = { ...savedHistory };
      const newUnlockedId = unlockedIds.find((id) => !savedHistory[id]);

      if (newUnlockedId) {
        setCelebratingAchievementId(newUnlockedId);
        nextHistory[newUnlockedId] = new Date().toISOString();
      }

      unlockedIds.forEach((id) => {
        if (!nextHistory[id]) {
          nextHistory[id] = new Date().toISOString();
        }
      });

      setAchievementHistory(nextHistory);
      window.localStorage.setItem(storageKey, JSON.stringify(nextHistory));
    } catch {
      const fallbackHistory = unlockedIds.reduce<Record<string, string>>((accumulator, id) => {
        accumulator[id] = new Date().toISOString();
        return accumulator;
      }, {});
      setAchievementHistory(fallbackHistory);
      window.localStorage.setItem(storageKey, JSON.stringify(fallbackHistory));
    }
  }, [achievementItems]);

  useEffect(() => {
    if (!celebratingAchievementId) {
      return;
    }

    const timer = window.setTimeout(() => setCelebratingAchievementId(null), 2600);
    return () => window.clearTimeout(timer);
  }, [celebratingAchievementId]);

  const specialAchievements = achievementItems.filter((item) => item.rarity === "Epic" || item.rarity === "Special");
  const mainAchievements = achievementItems.filter((item) => item.rarity !== "Epic" && item.rarity !== "Special");
  const weeklyActivityCount = countRecentActivityDays(activityDays, 7);
  const weeklyGoalPercentage = Math.min(100, Math.round((weeklyActivityCount / weeklyGoalDays) * 100));
  const categoryBadges = categoryProgress.filter((item) => item.done === item.total);
  const recentAchievements = achievementItems
    .filter((item) => achievementHistory[item.id])
    .sort((first, second) => (achievementHistory[second.id] ?? "").localeCompare(achievementHistory[first.id] ?? ""))
    .slice(0, 3);
  const heatmapDays = buildHeatmap(activityDays, 28);

  return (
    <div className="space-y-6">
      <ProgressSummary
        completedCount={completedCount}
        totalLessons={lessons.length}
        lastActivityLabel={lastActivityLabel}
        streakDays={streakDays}
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="surface-card rounded-[1.75rem] p-6">
          <div className="eyebrow">Current lesson</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-slate-900">{currentLesson?.title ?? "No lesson in progress"}</h2>
          <p className="mt-2 text-slate-600">{currentLesson ? "Continue from your last open lesson." : "Start a lesson to see it here."}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {currentLesson ? <Link href={`/lessons/${currentLesson.slug}`} className="primary-button">Continue lesson</Link> : <Link href="/topics" className="primary-button">Start here</Link>}
            {nextLessonAfterCurrent ? <Link href={`/lessons/${nextLessonAfterCurrent.slug}`} className="secondary-button">Next recommended</Link> : null}
          </div>
        </article>

        <article className="surface-card rounded-[1.75rem] p-6">
          <div className="eyebrow">Revision</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-slate-900">{reviewLesson?.title ?? nextRecommendedLesson?.title ?? "Open topics"}</h2>
          <p className="mt-2 text-slate-600">Review a completed lesson or move to the next recommended step.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {reviewLesson ? <Link href={`/lessons/${reviewLesson.slug}`} className="primary-button">Review lesson</Link> : null}
            {nextRecommendedLesson ? <Link href={`/lessons/${nextRecommendedLesson.slug}`} className="secondary-button">Next recommended</Link> : <Link href="/topics" className="secondary-button">Browse topics</Link>}
          </div>
        </article>
      </section>

      <section className="surface-card rounded-[1.9rem] p-6 md:p-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="eyebrow">Achievements</div>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-slate-900">Progress milestones</h2>
          </div>
          <div className="rounded-full bg-[var(--brand-soft)] px-4 py-2 text-sm font-semibold text-[var(--brand-dark)]">
            {achievementItems.filter((item) => item.unlocked).length} unlocked
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {mainAchievements.map((item, index) => (
            <article
              key={item.id}
              className={`achievement-card ${item.theme} ${item.unlocked ? "achievement-card-unlocked" : "achievement-card-locked"} ${celebratingAchievementId === item.id ? "achievement-card-celebrating" : ""} flex min-h-[18rem] flex-col`}
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              {celebratingAchievementId === item.id && (
                <div className="achievement-confetti-layer" aria-hidden="true">
                  {Array.from({ length: 16 }).map((_, confettiIndex) => (
                    <span
                      key={confettiIndex}
                      className="achievement-confetti-piece"
                      style={{
                        left: `${5 + ((confettiIndex * 6) % 88)}%`,
                        animationDelay: `${(confettiIndex % 6) * 0.06}s`
                      }}
                    />
                  ))}
                </div>
              )}
              <div className="achievement-shine" aria-hidden="true" />
              <div className="achievement-orb" aria-hidden="true" />
              <div className="flex items-start justify-end gap-3">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    item.unlocked ? "bg-emerald-100 text-emerald-800" : "bg-white/50 text-slate-500"
                  }`}
                >
                  {item.unlocked ? "Received" : "Not received"}
                </span>
              </div>
              <div className="achievement-title mt-5 min-h-[4.75rem] text-2xl font-bold tracking-[-0.02em] text-slate-900">{item.title}</div>
              <div className="mt-2 text-xs font-semibold uppercase tracking-[0.08em] text-slate-600/70">{item.rarity}</div>
              <p className="mt-2 min-h-[5.5rem] text-sm leading-7 text-slate-700">{item.description}</p>
              <div className="mt-auto rounded-[1rem] bg-white/55 px-4 py-3 text-sm font-semibold text-slate-700 backdrop-blur-sm">
                {item.detail}
                {item.unlocked && achievementHistory[item.id] && (
                  <div className="mt-1 text-xs font-medium text-slate-500">Received {formatShortDate(achievementHistory[item.id])}</div>
                )}
              </div>
            </article>
          ))}
        </div>

        {specialAchievements.length > 0 && (
          <div className="mt-6 rounded-[1.6rem] border border-[var(--line)] bg-white/55 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="eyebrow">Special achievements</div>
                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-slate-900">Epic milestones</h3>
              </div>
              <div className="rounded-full bg-[var(--warm-strong)] px-4 py-2 text-sm font-semibold text-slate-700">
                {specialAchievements.filter((item) => item.unlocked).length} unlocked
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {specialAchievements.map((item, index) => (
                <article
                  key={item.id}
                  className={`achievement-card ${item.theme} ${item.unlocked ? "achievement-card-unlocked" : "achievement-card-locked"} ${celebratingAchievementId === item.id ? "achievement-card-celebrating" : ""} flex min-h-[18rem] flex-col`}
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  {celebratingAchievementId === item.id && (
                    <div className="achievement-confetti-layer" aria-hidden="true">
                      {Array.from({ length: 20 }).map((_, confettiIndex) => (
                        <span
                          key={confettiIndex}
                          className="achievement-confetti-piece"
                          style={{
                            left: `${3 + ((confettiIndex * 5) % 92)}%`,
                            animationDelay: `${(confettiIndex % 7) * 0.06}s`
                          }}
                        />
                      ))}
                    </div>
                  )}
                  <div className="achievement-shine" aria-hidden="true" />
                  <div className="achievement-orb" aria-hidden="true" />
                  <div className="flex items-start justify-end gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        item.unlocked ? "bg-emerald-100 text-emerald-800" : "bg-white/50 text-slate-500"
                      }`}
                    >
                      {item.unlocked ? "Received" : "Not received"}
                    </span>
                  </div>
                  <div className="achievement-title mt-5 min-h-[4.75rem] text-2xl font-bold tracking-[-0.02em] text-slate-900">{item.title}</div>
                  <div className="mt-2 text-xs font-semibold uppercase tracking-[0.08em] text-slate-600/70">{item.rarity}</div>
                  <p className="mt-2 min-h-[5.5rem] text-sm leading-7 text-slate-700">{item.description}</p>
                  <div className="mt-auto rounded-[1rem] bg-white/55 px-4 py-3 text-sm font-semibold text-slate-700 backdrop-blur-sm">
                    {item.detail}
                    {item.unlocked && achievementHistory[item.id] && (
                      <div className="mt-1 text-xs font-medium text-slate-500">Received {formatShortDate(achievementHistory[item.id])}</div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <article className="surface-card rounded-[1.75rem] p-6">
          <div className="eyebrow">Weekly goal</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-slate-900">{weeklyGoalDays} study days this week</h2>
          <p className="mt-2 text-slate-600">A small weekly target keeps progress steady without too much pressure.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[2, 3, 5].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => {
                  setWeeklyGoalDays(days);
                  writeWeeklyGoalDays(days);
                }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${weeklyGoalDays === days ? "bg-[var(--brand-soft)] text-[var(--brand-dark)]" : "bg-white text-slate-500"}`}
              >
                {days} days
              </button>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
            <span>{weeklyActivityCount} / {weeklyGoalDays} days</span>
            <span>{weeklyGoalPercentage}%</span>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-[var(--track)]">
            <div className="h-full rounded-full bg-gradient-to-r from-[var(--brand)] to-[var(--brand-strong)]" style={{ width: `${weeklyGoalPercentage}%` }} />
          </div>
          <div className="mt-5 grid grid-cols-7 gap-2">
            {heatmapDays.map((day) => (
              <div key={day.date} className="flex flex-col items-center gap-1">
                <div
                  title={`${day.active ? "Active" : "No activity"} on ${formatHeatmapDate(day.date)}`}
                  className={`h-8 w-8 rounded-[0.8rem] border border-white/60 ${day.active ? "bg-[var(--brand)]/85" : "bg-[var(--card-soft)]"}`}
                />
                <span className="text-[0.68rem] text-slate-400">{day.label}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="surface-card rounded-[1.75rem] p-6">
          <div className="eyebrow">Recognition</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-slate-900">Badges and recent wins</h2>
          <div className="mt-5">
            <div className="text-sm font-semibold text-slate-600">Category badges</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {categoryBadges.length > 0 ? (
                categoryBadges.map((item) => (
                  <span key={item.category.id} className="rounded-full bg-[var(--brand-soft)] px-4 py-2 text-sm font-semibold text-[var(--brand-dark)]">
                    {item.category.title} completed
                  </span>
                ))
              ) : (
                <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600">No category badges yet</span>
              )}
            </div>
          </div>
          <div className="mt-6">
            <div className="text-sm font-semibold text-slate-600">Recent achievements</div>
            <div className="mt-3 space-y-3">
              {recentAchievements.length > 0 ? (
                recentAchievements.map((item) => (
                  <div key={item.id} className="rounded-[1rem] bg-[var(--card-soft)] px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold text-slate-900">{item.title}</div>
                      <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-800">Received</span>
                    </div>
                    <div className="mt-1 text-sm text-slate-500">{formatShortDate(achievementHistory[item.id])}</div>
                  </div>
                ))
              ) : (
                <div className="rounded-[1rem] bg-slate-50 px-4 py-3 text-sm text-slate-600">Unlock your first achievement to see it here.</div>
              )}
            </div>
          </div>
        </article>
      </section>

      {completedCount === 0 && (
        <section className="surface-card rounded-[1.6rem] p-6 text-center">
          <div className="text-2xl font-semibold tracking-[-0.03em] text-slate-900">No progress yet</div>
          <p className="mt-2 text-slate-600">Open your first lesson to start building progress here.</p>
          <Link href="/topics" className="primary-button mt-5">
            Start learning
          </Link>
        </section>
      )}

      {completedCount === lessons.length && lessons.length > 0 && (
        <section className="surface-card rounded-[1.6rem] p-6 text-center">
          <div className="text-2xl font-semibold tracking-[-0.03em] text-slate-900">All lessons completed</div>
          <p className="mt-2 text-slate-600">You can revisit any lesson, review the examples, or practice again.</p>
        </section>
      )}

      <section className="space-y-4">
        <article className="surface-card rounded-[1.75rem] p-6">
          <div className="eyebrow">Category progress</div>
          <div className="mt-4 space-y-4">
            {categoryProgress.map((item) => (
              <div key={item.category.id} className="rounded-[1.25rem] bg-[var(--card-soft)] px-4 py-4">
                <button
                  type="button"
                  onClick={() => setOpenCategoryId((current) => (current === item.category.id ? null : item.category.id))}
                  className="w-full text-left"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold tracking-[-0.02em] text-slate-900">{item.category.title}</h2>
                      <p className="mt-1 text-sm text-slate-500">
                        {item.done} of {item.total} lessons completed
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-white px-3 py-2 text-sm font-medium text-slate-700">{item.percentage}%</span>
                      <span className="text-lg text-slate-400">{openCategoryId === item.category.id ? "-" : "+"}</span>
                    </div>
                  </div>
                </button>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-[var(--brand)]" style={{ width: `${item.percentage}%` }} />
                </div>

                {openCategoryId === item.category.id && (
                  <div className="progress-expand-panel mt-4 space-y-2 border-t border-[var(--line)] pt-4">
                    {item.lessons.map((lesson) => {
                      const done = completed.includes(lesson.slug);
                      const inProgress = !done && currentLessonSlug === lesson.slug;
                      const statusClass = done
                        ? "bg-emerald-100 text-emerald-700"
                        : inProgress
                          ? "bg-[var(--brand-soft)] text-[var(--brand-dark)]"
                          : "bg-slate-100 text-slate-600";
                      const statusLabel = done ? "Completed" : inProgress ? "In progress" : "Not started";

                      return (
                        <Link
                          key={lesson.slug}
                          href={`/lessons/${lesson.slug}`}
                          className="flex items-center justify-between gap-4 rounded-[1rem] bg-white/80 px-4 py-3 transition hover:bg-white"
                        >
                          <div>
                            <div className="text-sm font-semibold text-slate-800">{lesson.title}</div>
                            <div className="mt-1 text-sm text-slate-500">Unit {lesson.unit}</div>
                          </div>
                          <span className={`rounded-full px-3 py-2 text-xs font-medium ${statusClass}`}>{statusLabel}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
          <Link href="/topics" className="primary-button mt-6">
            Continue learning
          </Link>
        </article>
      </section>
    </div>
  );
}

function countRecentActivityDays(days: string[], range: number) {
  const today = new Date();
  const validDays = new Set(days);
  let count = 0;

  for (let offset = 0; offset < range; offset += 1) {
    const cursor = new Date(today);
    cursor.setDate(today.getDate() - offset);
    const key = cursor.toISOString().slice(0, 10);
    if (validDays.has(key)) {
      count += 1;
    }
  }

  return count;
}

function buildHeatmap(days: string[], range: number) {
  const today = new Date();
  const validDays = new Set(days);

  return Array.from({ length: range }).map((_, index) => {
    const cursor = new Date(today);
    cursor.setDate(today.getDate() - (range - index - 1));
    const key = cursor.toISOString().slice(0, 10);

    return {
      date: key,
      active: validDays.has(key),
      label: cursor.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 1)
    };
  });
}

function formatShortDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

function formatHeatmapDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}
