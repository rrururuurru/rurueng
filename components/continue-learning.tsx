"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LessonAccessLink } from "@/components/lesson-access-link";
import { getLessonProgressPercentage, PROGRESS_EVENT, readCompletedLessons, readCurrentLesson } from "@/lib/progress";
import type { Lesson } from "@/types/lesson";

type ContinueLearningProps = {
  lessons: Lesson[];
  allowLessonAccess: boolean;
};

const LESSON_STEP_COUNT = 6;

export function ContinueLearning({ lessons, allowLessonAccess }: ContinueLearningProps) {
  const [currentSlug, setCurrentSlug] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  useEffect(() => {
    const syncProgress = () => {
      setCurrentSlug(readCurrentLesson());
      setCompletedLessons(readCompletedLessons());
    };

    syncProgress();
    window.addEventListener("storage", syncProgress);
    window.addEventListener(PROGRESS_EVENT, syncProgress);

    return () => {
      window.removeEventListener("storage", syncProgress);
      window.removeEventListener(PROGRESS_EVENT, syncProgress);
    };
  }, []);

  const nextLesson = useMemo(() => {
    const currentLesson = lessons.find((lesson) => lesson.slug === currentSlug);
    if (currentLesson) {
      return currentLesson;
    }

    return lessons.find((lesson) => !completedLessons.includes(lesson.slug)) ?? lessons[0];
  }, [completedLessons, currentSlug, lessons]);

  if (!nextLesson) {
    return null;
  }

  const progress = getLessonProgressPercentage(nextLesson.slug, LESSON_STEP_COUNT);
  const allCompleted = completedLessons.length === lessons.length && lessons.length > 0;
  const hasNoProgress = !currentSlug && completedLessons.length === 0;
  const isCompleted = completedLessons.includes(nextLesson.slug);
  const displayProgress = hasNoProgress ? 0 : allCompleted && isCompleted ? 100 : progress;

  return (
    <section className="page-shell">
      <div className="surface-card rounded-[2.2rem] p-6 md:p-8">
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr] xl:items-stretch">
          <div className="rounded-[1.9rem] bg-[linear-gradient(160deg,rgba(255,255,255,0.82),rgba(236,244,255,0.88))] p-6 md:p-7">
            <span className="pill bg-[var(--warm)] text-[var(--brand-dark)]">Continue learning</span>
            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.05em] text-slate-900 md:text-[2.7rem]">
              {allCompleted
                ? "You have completed every lesson"
                : hasNoProgress
                  ? "Start your first lesson"
                  : "Continue your lesson"}
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-8 text-slate-600">
              {allCompleted
                ? "Open any lesson again for review."
                : hasNoProgress
                  ? "Begin with the first lesson."
                  : "Open the last lesson from the same step."}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              {[
                { label: "Lesson", value: nextLesson.title },
                { label: "Progress", value: `${displayProgress}% complete` },
                { label: "Status", value: allCompleted ? "Review" : hasNoProgress ? "Start" : "Resume" }
              ].map((item) => (
                <div key={item.label} className="rounded-[1.3rem] border border-white/75 bg-white/78 px-4 py-4 backdrop-blur-sm">
                  <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{item.label}</div>
                  <div className="mt-2 text-base font-semibold tracking-[-0.02em] text-slate-900">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.9rem] border border-[var(--line)] bg-white/78 p-6 md:p-7">
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="max-w-2xl">
                <div className="eyebrow">Lesson</div>
                <h3 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-900">{nextLesson.title}</h3>
                <p className="mt-3 max-w-2xl text-base leading-8 text-slate-600">{nextLesson.shortDescription}</p>
              </div>
              <div className="whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--brand-soft)] px-4 py-2 text-sm font-semibold text-[var(--brand-dark)]">
                {displayProgress}% progress
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>Lesson progress</span>
                <span>{displayProgress}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[var(--track)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--brand)] to-[var(--brand-strong)] transition-all duration-500"
                  style={{ width: `${displayProgress}%` }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <LessonAccessLink href={`/lessons/${nextLesson.slug}`} allowAccess={allowLessonAccess} className="primary-button">
                {hasNoProgress ? "Start lesson" : allCompleted ? "Review lesson" : "Resume"}
              </LessonAccessLink>
              <Link href="/topics" className="secondary-button">
                Browse topics
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
