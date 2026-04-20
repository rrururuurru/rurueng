"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LessonAccessLink } from "@/components/lesson-access-link";
import { getRecommendedLesson, getReviewLesson } from "@/lib/learning-path";
import { PROGRESS_EVENT, readCompletedLessons, readCurrentLesson } from "@/lib/progress";
import type { Lesson } from "@/types/lesson";

type HomeActionBoardProps = {
  lessons: Lesson[];
  allowLessonAccess: boolean;
};

export function HomeActionBoard({ lessons, allowLessonAccess }: HomeActionBoardProps) {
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
  const startLesson = lessons[0];

  return (
    <section className="page-shell surface-card rounded-[2rem] p-6 md:p-7">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="eyebrow">Quick actions</div>
          <h2 className="section-title mt-3 text-slate-900">Choose the next useful step.</h2>
          {!allowLessonAccess ? (
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
              You are exploring as a guest. Sign in to open lessons and save progress.
            </p>
          ) : null}
        </div>
        <Link href="/progress" className="secondary-button">
          Review completed lessons
        </Link>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <LessonAccessLink href={startLesson ? `/lessons/${startLesson.slug}` : "/topics"} allowAccess={allowLessonAccess} className="surface-card rounded-[1.5rem] p-5 transition hover:-translate-y-1 text-left">
          <div className="eyebrow">Start here</div>
          <div className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-slate-900">{startLesson?.title ?? "First lesson"}</div>
          <p className="mt-2 text-slate-600">Begin with the first lesson if you are new to the course.</p>
        </LessonAccessLink>
        <LessonAccessLink href={recommendedLesson ? `/lessons/${recommendedLesson.slug}` : "/topics"} allowAccess={allowLessonAccess} className="surface-card rounded-[1.5rem] p-5 transition hover:-translate-y-1 text-left">
          <div className="eyebrow">Recommended lesson</div>
          <div className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-slate-900">{recommendedLesson?.title ?? "Next lesson"}</div>
          <p className="mt-2 text-slate-600">Continue with the next useful lesson based on your progress.</p>
        </LessonAccessLink>
        {reviewLesson ? (
          <LessonAccessLink href={`/lessons/${reviewLesson.slug}`} allowAccess={allowLessonAccess} className="surface-card rounded-[1.5rem] p-5 transition hover:-translate-y-1 text-left">
            <div className="eyebrow">Review completed lessons</div>
            <div className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-slate-900">{reviewLesson.title}</div>
            <p className="mt-2 text-slate-600">Go back to a completed lesson and refresh the grammar pattern.</p>
          </LessonAccessLink>
        ) : (
          <Link href="/progress" className="surface-card rounded-[1.5rem] p-5 transition hover:-translate-y-1 text-left">
            <div className="eyebrow">Review completed lessons</div>
            <div className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-slate-900">Open progress</div>
            <p className="mt-2 text-slate-600">View the progress page and sign in when you are ready to save your learning.</p>
          </Link>
        )}
      </div>
    </section>
  );
}
