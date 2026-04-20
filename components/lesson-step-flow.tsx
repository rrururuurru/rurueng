"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ExamplesBlock } from "@/components/examples-block";
import { ExercisePanel } from "@/components/exercise-panel";
import { GrammarBlock } from "@/components/grammar-block";
import { LessonProgressToggle } from "@/components/lesson-progress-toggle";
import { ReadingBlock } from "@/components/reading-block";
import { VocabularyBlock } from "@/components/vocabulary-block";
import { isLessonComplete, readLessonStep, recordLessonOpened, recordReviewedLesson, writeLessonStep } from "@/lib/progress";
import type { Lesson } from "@/types/lesson";

type LessonStepFlowProps = {
  lesson: Lesson;
  categoryTitle?: string;
  nextLesson?: { slug: string; title: string };
  practiceLesson?: { slug: string; title: string };
};

type ExerciseSummary = {
  checked: boolean;
  correct: number;
  total: number;
};

const stepLabels = ["Grammar", "Examples", "Reading", "Vocabulary", "Exercises", "Result"];

export function LessonStepFlow({ lesson, categoryTitle, nextLesson, practiceLesson }: LessonStepFlowProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [exerciseSummary, setExerciseSummary] = useState<ExerciseSummary>({
    checked: false,
    correct: 0,
    total: lesson.exercises.length
  });

  useEffect(() => {
    setCurrentStep(readLessonStep(lesson.slug));
    recordLessonOpened(lesson.slug);
    if (isLessonComplete(lesson.slug)) {
      recordReviewedLesson(lesson.slug);
    }
  }, [lesson.slug]);

  useEffect(() => {
    writeLessonStep(lesson.slug, currentStep);
    recordLessonOpened(lesson.slug);
  }, [currentStep, lesson.slug]);

  useEffect(() => {
    if (!showCelebration) {
      return;
    }

    const timer = window.setTimeout(() => setShowCelebration(false), 2600);
    return () => window.clearTimeout(timer);
  }, [showCelebration]);

  const progressPercentage = useMemo(
    () => ((currentStep + 1) / stepLabels.length) * 100,
    [currentStep]
  );

  const canGoNext =
    currentStep < stepLabels.length - 1 && (currentStep !== 4 || exerciseSummary.checked);
  const canCompleteLesson = exerciseSummary.checked && exerciseSummary.correct === exerciseSummary.total;

  return (
    <section className="mx-auto w-full max-w-4xl space-y-5">
      <div className="surface-card rounded-[1.7rem] p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <Link href="/" className="hover:text-slate-700">Home</Link>
              <span>/</span>
              <Link href="/topics" className="hover:text-slate-700">Topics</Link>
              <span>/</span>
              <span>{categoryTitle ?? "Lesson"}</span>
            </div>
            <span className="pill bg-[var(--brand-soft)] text-[var(--brand-dark)]">
              {categoryTitle ?? "Lesson"} / Unit {lesson.unit} / {lesson.level}
            </span>
            <div>
              <p className="text-sm font-medium text-[var(--muted)]">
                Step {currentStep + 1} of {stepLabels.length}
              </p>
              <h1 className="mt-2 text-4xl font-semibold tracking-[-0.05em] text-slate-900 md:text-5xl">
                {lesson.title}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                {lesson.shortDescription}
              </p>
            </div>
          </div>
          <div className="rounded-[1.2rem] bg-[var(--warm-strong)] px-4 py-3 text-sm font-medium text-slate-600">
            {lesson.exercises.length} exercise tasks
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-medium text-slate-600">{stepLabels[currentStep]}</div>
            <div className="text-sm text-slate-500">{Math.round(progressPercentage)}%</div>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--track)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--brand)] to-[var(--brand-strong)] transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
            {stepLabels.map((label, index) => {
              const isActive = index === currentStep;
              const isDone = index < currentStep;

              return (
                <div
                  key={label}
                  className={`rounded-full px-3 py-2 text-center text-sm transition ${
                    isActive
                      ? "bg-[var(--brand)] font-semibold text-white shadow-[0_10px_22px_rgba(105,121,210,0.18)]"
                      : isDone
                        ? "bg-white text-slate-600"
                        : index > currentStep + 1
                          ? "bg-[var(--track-soft)] text-slate-400"
                          : "bg-[var(--warm)] text-slate-500"
                  }`}
                >
                  {isDone ? `✓ ${label}` : index > currentStep + 1 ? `• ${label}` : label}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="surface-card rounded-[1.8rem] p-4 md:p-6">
        {currentStep === 0 && <GrammarBlock grammar={lesson.grammar} />}
        {currentStep === 1 && <ExamplesBlock examples={lesson.examples} />}
        {currentStep === 2 && <ReadingBlock reading={lesson.reading} grammarFocus={lesson.grammar.focus} />}
        {currentStep === 3 && <VocabularyBlock vocabulary={lesson.vocabulary} keyWords={lesson.keyWords} />}
        {currentStep === 4 && (
          <article className="lesson-section">
            <div className="step-title">Exercises</div>
            <p className="step-copy mt-3">
              Finish all questions, then check your answers. You can retry only the incorrect ones after each result.
            </p>
            <div className="mt-5">
              <ExercisePanel
                lessonSlug={lesson.slug}
                exercises={lesson.exercises}
                onSummaryChange={(summary) => setExerciseSummary(summary)}
              />
            </div>
          </article>
        )}
        {currentStep === 5 && (
          <article className="lesson-section relative overflow-hidden">
            {showCelebration && (
              <>
                <div className="celebration-banner">
                  <div className="text-lg font-semibold text-slate-900">Congratulations!</div>
                  <div className="mt-1 text-sm text-slate-600">Lesson saved to your progress.</div>
                </div>
                <div className="confetti-layer" aria-hidden="true">
                  {Array.from({ length: 28 }).map((_, index) => (
                    <span
                      key={index}
                      className="confetti-piece"
                      style={{
                        left: `${2 + ((index * 3.6) % 96)}%`,
                        animationDelay: `${(index % 8) * 0.06}s`
                      }}
                    />
                  ))}
                </div>
              </>
            )}
            <div className="step-title">Result and completion</div>
            <p className="step-copy mt-3">
              Review your score, then mark the lesson as completed when you are ready.
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-[0.95fr_1.05fr]">
              <div className="rounded-[1.4rem] bg-[var(--brand-soft)] p-5">
                <div className="eyebrow">Lesson result</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-2 text-sm font-medium ${
                      canCompleteLesson ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {canCompleteLesson ? "Ready to complete" : "Not completed yet"}
                  </span>
                </div>
                <div className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-900">
                  {exerciseSummary.checked ? `${exerciseSummary.correct} / ${exerciseSummary.total}` : "Not checked yet"}
                </div>
                <p className="mt-2 text-slate-600">
                  {canCompleteLesson
                    ? "All answers are correct. You can complete the lesson now."
                    : exerciseSummary.checked
                      ? "Go back, fix the incorrect answers, and check again."
                      : "Go back to the exercise step and press Check answers to see your result."}
                </p>
                {lesson.remember?.length ? (
                  <div className="mt-5 rounded-[1rem] bg-white/70 p-4">
                    <div className="eyebrow">Remember these rules</div>
                    <ul className="mt-2 space-y-2 text-sm leading-7 text-slate-700">
                      {lesson.remember.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
              <div className="rounded-[1.4rem] border border-[var(--line)] bg-white p-5">
                <div className="eyebrow">Completion</div>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-900">
                  Save this lesson in your progress
                </h2>
                <p className="mt-3 text-slate-600">
                  Your completed lessons appear on the progress page and inside each category summary.
                </p>
                <div className="mt-5">
                  <LessonProgressToggle
                    slug={lesson.slug}
                    disabled={!canCompleteLesson}
                    onCompleted={() => setShowCelebration(true)}
                  />
                  {!canCompleteLesson && (
                    <p className="mt-3 text-sm leading-7 text-amber-800">
                      Mark as completed becomes available only after all answers are correct.
                    </p>
                  )}
                </div>
                <div className="mt-6 grid gap-3 lg:grid-cols-2">
                  {nextLesson ? (
                    <Link href={`/lessons/${nextLesson.slug}`} className="secondary-button w-full px-4 text-base whitespace-normal text-center leading-5 sm:text-sm">
                      Next recommended lesson
                    </Link>
                  ) : null}
                  <Link href="/topics" className="secondary-button w-full px-4 text-base whitespace-normal text-center leading-5 sm:text-sm">
                    Review this category
                  </Link>
                  {practiceLesson ? (
                    <Link href={`/lessons/${practiceLesson.slug}`} className="secondary-button w-full px-4 text-base whitespace-normal text-center leading-5 sm:text-sm lg:col-span-2">
                      Practice this category
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </article>
        )}
      </div>

      <div className="surface-card flex flex-col gap-4 rounded-[1.5rem] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setCurrentStep((step) => Math.max(0, step - 1))}
            className="secondary-button"
            disabled={currentStep === 0}
          >
            Back
          </button>
          <Link href="/topics" className="secondary-button">
            Back to category
          </Link>
        </div>
        <div className="text-center text-sm leading-7 text-slate-500">
          {currentStep === 4 && !exerciseSummary.checked
            ? "Check the exercises before moving to the result step."
            : "Move through the lesson one calm step at a time."}
        </div>
        <button
          type="button"
          onClick={() => setCurrentStep((step) => Math.min(stepLabels.length - 1, step + 1))}
          className="primary-button"
          disabled={!canGoNext}
        >
          {currentStep === stepLabels.length - 1 ? "Final step" : "Next"}
        </button>
      </div>
    </section>
  );
}
