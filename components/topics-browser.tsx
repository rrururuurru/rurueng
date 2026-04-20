"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LessonAccessLink } from "@/components/lesson-access-link";
import { TopicCard } from "@/components/topic-card";
import { LESSON_CATEGORIES } from "@/lib/lesson-categories";
import { getRecommendedLesson, getReviewLesson } from "@/lib/learning-path";
import { PROGRESS_EVENT, readCompletedLessons, readCurrentLesson } from "@/lib/progress";
import type { Lesson } from "@/types/lesson";

type TopicsBrowserProps = {
  lessons: Lesson[];
  allowLessonAccess: boolean;
};

type FilterMode = "all" | "completed" | "in-progress" | "not-started";

export function TopicsBrowser({ lessons, allowLessonAccess }: TopicsBrowserProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [currentLesson, setCurrentLesson] = useState<string | null>(null);

  useEffect(() => {
    const syncProgress = () => {
      setCompletedLessons(readCompletedLessons());
      setCurrentLesson(readCurrentLesson());
    };

    syncProgress();
    window.addEventListener("storage", syncProgress);
    window.addEventListener(PROGRESS_EVENT, syncProgress);

    return () => {
      window.removeEventListener("storage", syncProgress);
      window.removeEventListener(PROGRESS_EVENT, syncProgress);
    };
  }, []);

  const recommendedLesson = useMemo(
    () => getRecommendedLesson(lessons, completedLessons, currentLesson),
    [completedLessons, currentLesson, lessons]
  );
  const reviewLesson = useMemo(() => getReviewLesson(lessons, completedLessons), [completedLessons, lessons]);

  const unlockedThreshold = recommendedLesson?.order ?? lessons.length;

  const filteredLessons = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return lessons.filter((lesson) => {
      const matchesSearch =
        normalizedSearch.length === 0 || lesson.title.toLowerCase().includes(normalizedSearch);

      const isCompleted = completedLessons.includes(lesson.slug);
      const isCurrent = currentLesson === lesson.slug;
      const matchesFilter =
        filterMode === "all"
          ? true
          : filterMode === "completed"
            ? isCompleted
            : filterMode === "in-progress"
              ? isCurrent
              : !isCompleted && !isCurrent;

      return matchesSearch && matchesFilter;
    });
  }, [completedLessons, filterMode, lessons, searchTerm]);

  const groupedLessons = useMemo(
    () =>
      LESSON_CATEGORIES.map((category) => {
        const categoryLessons = filteredLessons
          .filter((lesson) => lesson.category === category.id)
          .sort((first, second) => {
            const firstRecommended = recommendedLesson?.slug === first.slug ? 1 : 0;
            const secondRecommended = recommendedLesson?.slug === second.slug ? 1 : 0;

            if (firstRecommended !== secondRecommended) {
              return secondRecommended - firstRecommended;
            }

            const firstCurrent = currentLesson === first.slug ? 1 : 0;
            const secondCurrent = currentLesson === second.slug ? 1 : 0;

            if (firstCurrent !== secondCurrent) {
              return secondCurrent - firstCurrent;
            }

            return first.order - second.order;
          });

        return {
          category,
          lessons: categoryLessons
        };
      }).filter((entry) => entry.lessons.length > 0),
    [currentLesson, filteredLessons, recommendedLesson]
  );

  const allCompleted = lessons.length > 0 && completedLessons.length === lessons.length;
  const hasNoResults = groupedLessons.length === 0;

  return (
    <div className="space-y-8">
      <section className="surface-card rounded-[1.6rem] p-4 md:p-5">
        <div className="grid gap-4 md:grid-cols-[1.1fr_0.5fr_0.6fr]">
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="answer-input"
            placeholder="Search by lesson title"
          />
          <select
            value={filterMode}
            onChange={(event) => setFilterMode(event.target.value as FilterMode)}
            className="answer-input"
          >
            <option value="all">All lessons</option>
            <option value="completed">Completed</option>
            <option value="in-progress">In progress</option>
            <option value="not-started">Not started</option>
          </select>
          <LessonAccessLink
            href={recommendedLesson ? `/lessons/${recommendedLesson.slug}` : "/topics"}
            allowAccess={allowLessonAccess}
            className="block rounded-[1rem] bg-[var(--card-soft)] px-4 py-3 text-sm text-slate-600 transition hover:bg-white hover:shadow-[0_12px_28px_rgba(102,125,160,0.12)]"
          >
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Recommended next lesson</div>
            <div className="mt-1 truncate font-semibold text-slate-800">{recommendedLesson?.title ?? "No lesson"}</div>
          </LessonAccessLink>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <LessonAccessLink href={recommendedLesson ? `/lessons/${recommendedLesson.slug}` : "/topics"} allowAccess={allowLessonAccess} className="secondary-button">
            Start here
          </LessonAccessLink>
          {reviewLesson ? (
            <LessonAccessLink href={`/lessons/${reviewLesson.slug}`} allowAccess={allowLessonAccess} className="secondary-button">
              Review mistakes
            </LessonAccessLink>
          ) : null}
        </div>
        {!allowLessonAccess ? (
          <div className="mt-4 rounded-[1rem] bg-[var(--card-soft)] px-4 py-3 text-sm text-slate-600">
            You are exploring as a guest. Sign in to open lessons and save progress.
          </div>
        ) : null}
      </section>

      {allCompleted && filterMode !== "not-started" && searchTerm.trim().length === 0 && (
        <section className="surface-card rounded-[1.6rem] p-5 text-center">
          <div className="text-2xl font-semibold tracking-[-0.03em] text-slate-900">All lessons completed</div>
          <p className="mt-2 text-slate-600">You can revisit any lesson to review grammar and reading practice.</p>
        </section>
      )}

      {hasNoResults ? (
        <section className="surface-card rounded-[1.6rem] p-6 text-center">
          <div className="text-2xl font-semibold tracking-[-0.03em] text-slate-900">No lessons match this search</div>
          <p className="mt-2 text-slate-600">Try a different word or switch the filter to see more topics.</p>
        </section>
      ) : (
        groupedLessons.map(({ category, lessons: categoryLessons }) => (
          <section key={category.id} className="surface-card rounded-[1.8rem] p-5 md:p-6">
            <div className="flex flex-col gap-2">
              <div className="eyebrow">{category.title}</div>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-slate-900">{category.description}</h2>
              <p className="text-slate-500">{categoryLessons.length} lessons</p>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-2">
              {categoryLessons.map((lesson) => {
                const completed = completedLessons.includes(lesson.slug);
                const current = currentLesson === lesson.slug;
                const recommended = recommendedLesson?.slug === lesson.slug;
                const locked = !completed && !current && lesson.order > unlockedThreshold;

                return (
                  <TopicCard
                    key={lesson.slug}
                    lesson={lesson}
                    completed={completed}
                    current={current}
                    recommended={recommended}
                    locked={locked}
                    allowLessonAccess={allowLessonAccess}
                  />
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
