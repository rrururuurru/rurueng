import Link from "next/link";
import { LessonAccessLink } from "@/components/lesson-access-link";
import { lessonCategoryMap } from "@/lib/lesson-categories";
import type { Lesson } from "@/types/lesson";

type TopicCardProps = {
  lesson: Lesson;
  completed?: boolean;
  current?: boolean;
  locked?: boolean;
  recommended?: boolean;
  allowLessonAccess?: boolean;
};

export function TopicCard({ lesson, completed = false, current = false, locked = false, recommended = false, allowLessonAccess = true }: TopicCardProps) {
  const category = lessonCategoryMap.get(lesson.category);
  const statusLabel = completed ? "Completed" : current ? "In progress" : locked ? "Locked" : recommended ? "Recommended start" : "Not started";
  const cardClasses = current
    ? "border-[var(--brand)] bg-[var(--brand-soft)]/70 shadow-[0_16px_32px_rgba(88,122,113,0.12)]"
    : locked
      ? "border-[var(--line)] bg-white/55 opacity-80"
      : "border-[var(--line)] bg-white/80 shadow-[0_10px_24px_rgba(86,80,70,0.05)]";

  return (
    <article className={`topic-card flex h-full flex-col rounded-[1.4rem] border p-5 ${cardClasses}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="eyebrow">
            Unit {lesson.unit} / {lesson.level}
          </div>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-900">{lesson.title}</h3>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {recommended && (
            <span className="rounded-full bg-[var(--warm-strong)] px-3 py-2 text-xs font-medium text-slate-700">
              Recommended
            </span>
          )}
          {current && (
            <span className="rounded-full bg-[var(--brand-soft)] px-3 py-2 text-xs font-medium text-[var(--brand-dark)]">
              In progress
            </span>
          )}
          {completed && (
            <span className="rounded-full bg-emerald-100 px-3 py-2 text-xs font-medium text-emerald-700">
              Completed
            </span>
          )}
          {locked && (
            <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-500">
              Locked
            </span>
          )}
          <span className="rounded-full bg-[var(--brand-soft)] px-3 py-2 text-xs font-medium text-[var(--brand-dark)]">
            {category?.title ?? "Lesson"}
          </span>
        </div>
      </div>
      <p className="mt-4 flex-1 text-base leading-7 text-slate-600">{lesson.shortDescription}</p>
      <div className="mt-5 flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-slate-500">
          {locked ? "Open more lessons to unlock" : `${statusLabel} • ${lesson.exercises.length} exercises`}
        </span>
        {locked ? (
          <span className="secondary-button px-5 py-3 text-sm">Locked</span>
        ) : (
          <LessonAccessLink href={`/lessons/${lesson.slug}`} allowAccess={allowLessonAccess} className="primary-button px-5 py-3 text-sm">
            {current ? "Resume" : "Open lesson"}
          </LessonAccessLink>
        )}
      </div>
    </article>
  );
}
