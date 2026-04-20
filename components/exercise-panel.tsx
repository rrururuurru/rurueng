"use client";

import { useMemo, useRef, useState } from "react";
import { recordFixedMistakeLesson, recordPerfectLesson } from "@/lib/progress";
import type { Exercise } from "@/types/lesson";

type ExercisePanelProps = {
  lessonSlug: string;
  exercises: Exercise[];
  onSummaryChange?: (summary: { checked: boolean; correct: number; total: number }) => void;
};

type ResultsMap = Record<string, boolean>;
type FeedbackMode = "check-all" | "instant";

function hashText(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function shuffleOptions(exercise: Exercise) {
  if (!exercise.options) {
    return exercise;
  }

  const keyed = exercise.options.map((option) => ({
    option,
    sortKey: hashText(`${exercise.id}:${option}`)
  }));

  return {
    ...exercise,
    options: keyed.sort((first, second) => first.sortKey - second.sortKey).map((item) => item.option)
  };
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function getExerciseExplanation(exercise: Exercise) {
  if (exercise.explanation?.trim()) {
    return exercise.explanation.trim();
  }

  if (exercise.type === "multiple-choice") {
    return `The correct sentence is "${exercise.answer}". Choose the option that uses the right grammar form for this lesson.`;
  }

  return `The correct word is "${exercise.answer}". Use the form that completes the sentence correctly.`;
}

function buildResultsMap(exercises: Exercise[], answers: Record<string, string>) {
  return exercises.reduce<ResultsMap>((accumulator, exercise) => {
    accumulator[exercise.id] = normalize(answers[exercise.id] ?? "") === normalize(exercise.answer);
    return accumulator;
  }, {});
}

export function ExercisePanel({ lessonSlug, exercises, onSummaryChange }: ExercisePanelProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<ResultsMap>({});
  const [hasChecked, setHasChecked] = useState(false);
  const [feedbackMode, setFeedbackMode] = useState<FeedbackMode>("check-all");
  const [hadIncorrectAttempt, setHadIncorrectAttempt] = useState(false);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const preparedExercises = useMemo(() => exercises.map(shuffleOptions), [exercises]);
  const unansweredCount = preparedExercises.filter((exercise) => normalize(answers[exercise.id] ?? "").length === 0).length;

  const score = useMemo(() => {
    const correct = Object.values(results).filter(Boolean).length;
    return { correct, total: preparedExercises.length };
  }, [preparedExercises.length, results]);
  const correctionCount = hasChecked ? score.total - score.correct : 0;

  const pushSummary = (checked: boolean, nextResults: ResultsMap) => {
    onSummaryChange?.({
      checked,
      correct: Object.values(nextResults).filter(Boolean).length,
      total: preparedExercises.length
    });
  };

  const resetCheckedState = () => {
    setHasChecked(false);
    setResults({});
    pushSummary(false, {});
  };

  const handleCheckAll = () => {
    const nextResults = buildResultsMap(preparedExercises, answers);
    setResults(nextResults);
    setHasChecked(true);
    pushSummary(true, nextResults);

     const perfect = Object.values(nextResults).every(Boolean);
     if (perfect) {
       recordPerfectLesson(lessonSlug);
       if (hadIncorrectAttempt) {
         recordFixedMistakeLesson(lessonSlug);
       }
     } else {
       setHadIncorrectAttempt(true);
     }
  };

  const updateAnswer = (exerciseId: string, value: string) => {
    setAnswers((current) => {
      const nextAnswers = {
        ...current,
        [exerciseId]: value
      };

      if (feedbackMode === "instant") {
        const nextResults = buildResultsMap(preparedExercises, nextAnswers);
        const allAnswered = preparedExercises.every((exercise) => normalize(nextAnswers[exercise.id] ?? "").length > 0);
        const perfect = allAnswered && Object.values(nextResults).every(Boolean);

        setResults(nextResults);
        setHasChecked(allAnswered);
        pushSummary(allAnswered, nextResults);
        if (perfect) {
          recordPerfectLesson(lessonSlug);
          if (hadIncorrectAttempt) {
            recordFixedMistakeLesson(lessonSlug);
          }
        } else if (allAnswered) {
          setHadIncorrectAttempt(true);
        }
      } else if (hasChecked) {
        resetCheckedState();
      }

      return nextAnswers;
    });
  };

  const handleTryAgain = () => {
    resetCheckedState();
  };

  const handleRetryWrongAnswers = () => {
    const wrongIds = preparedExercises
      .filter((exercise) => results[exercise.id] === false)
      .map((exercise) => exercise.id);

    setAnswers((current) => {
      const nextAnswers = { ...current };
      wrongIds.forEach((id) => {
        delete nextAnswers[id];
      });
      return nextAnswers;
    });

    resetCheckedState();

    window.setTimeout(() => {
      const firstWrongId = wrongIds[0];
      if (firstWrongId) {
        cardRefs.current[firstWrongId]?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[1.25rem] bg-[var(--accent-soft)] px-4 py-4 text-sm text-slate-700">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            Answer every question first. Then use <span className="font-semibold">Check answers</span> or switch to
            instant feedback.
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <span>Instant feedback</span>
            <input
              type="checkbox"
              checked={feedbackMode === "instant"}
              onChange={(event) => {
                setFeedbackMode(event.target.checked ? "instant" : "check-all");
                resetCheckedState();
              }}
            />
          </label>
        </div>
      </div>

      {hasChecked && (
        <div className="rounded-[1.5rem] border border-[var(--line)] bg-white px-5 py-4">
          <div className="eyebrow">Lesson result</div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-2 text-sm font-medium ${
                score.correct === score.total ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
              }`}
            >
              {score.correct === score.total ? "Perfect score" : "Not correct yet"}
            </span>
            {score.correct !== score.total && (
              <span className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600">
                {correctionCount} need correction
              </span>
            )}
            {unansweredCount > 0 && feedbackMode !== "instant" && (
              <span className="rounded-full bg-white px-3 py-2 text-sm font-medium text-slate-600">
                {unansweredCount} unanswered
              </span>
            )}
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-900">
            {score.correct} / {score.total} correct
          </div>
          <p className="mt-2 text-slate-600">You answered {score.correct} questions correctly.</p>
        </div>
      )}

      {preparedExercises.map((exercise, index) => {
        const result = results[exercise.id];
        const selectedAnswer = answers[exercise.id];
        const showFeedback = feedbackMode === "instant" ? normalize(selectedAnswer ?? "").length > 0 : hasChecked;
        const cardTone = !showFeedback
          ? "border-[var(--line)] bg-slate-50/70"
          : result
            ? "border-emerald-200 bg-emerald-50/70"
            : "border-rose-200 bg-rose-50/60";

        return (
          <div
            key={exercise.id}
            ref={(node) => {
              cardRefs.current[exercise.id] = node;
            }}
            className={`rounded-[1.5rem] border p-4 transition ${cardTone}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="eyebrow">Question {index + 1} of {preparedExercises.length}</div>
              <span className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-500">
                {exercise.type === "multiple-choice" ? "Choose one" : "Type the word"}
              </span>
            </div>
            <p className="mt-2 text-lg font-semibold tracking-[-0.02em] text-slate-900">{exercise.prompt}</p>

            {exercise.type === "multiple-choice" ? (
              <div className="mt-4 grid gap-3">
                {exercise.options?.map((option) => (
                  <label
                    key={option}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border bg-white px-4 py-3 shadow-sm transition ${
                      showFeedback && option === exercise.answer
                        ? "border-emerald-300 bg-emerald-50"
                        : showFeedback && selectedAnswer === option && option !== exercise.answer
                          ? "border-rose-300 bg-rose-50"
                          : "border-transparent hover:border-[var(--line)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name={exercise.id}
                      value={option}
                      checked={selectedAnswer === option}
                      onChange={(event) => updateAnswer(exercise.id, event.target.value)}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                <input
                  value={selectedAnswer ?? ""}
                  onChange={(event) => updateAnswer(exercise.id, event.target.value)}
                  className={`answer-input ${showFeedback ? (result ? "border-emerald-300 bg-emerald-50" : "border-rose-300 bg-rose-50") : ""}`}
                  placeholder="Type your answer"
                />
                <div className="text-xs text-slate-400">Use one short answer only.</div>
              </div>
            )}

            {showFeedback && (
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                {result ? (
                  <span className="rounded-full bg-emerald-100 px-3 py-2 font-medium text-emerald-700">Correct</span>
                ) : (
                  <>
                    {exercise.hint && (
                      <div className="rounded-[1rem] border border-sky-200 bg-sky-50/70 px-4 py-3 leading-7 text-sky-900">
                        <span className="font-semibold">Hint:</span> {exercise.hint}
                      </div>
                    )}
                    <span className="inline-flex rounded-full bg-rose-100 px-3 py-2 font-medium text-rose-700">
                      Correct answer: {exercise.answer}
                    </span>
                    <div className="rounded-[1rem] border border-amber-200 bg-amber-50/80 px-4 py-3 leading-7 text-amber-900">
                      <span className="font-semibold">Explanation:</span> {getExerciseExplanation(exercise)}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCheckAll} className="primary-button" disabled={feedbackMode === "instant"}>
          Check answers
        </button>
        {(hasChecked || feedbackMode === "instant") && (
          <button type="button" onClick={handleTryAgain} className="secondary-button">
            Try again
          </button>
        )}
        {hasChecked && score.correct !== score.total && (
          <button type="button" onClick={handleRetryWrongAnswers} className="secondary-button">
            Retry only wrong answers
          </button>
        )}
        <span className="text-sm text-slate-500">
          {feedbackMode === "instant" ? "Answers are checked while you work." : "You can change answers and check again."}
        </span>
        {feedbackMode !== "instant" && <span className="text-sm text-slate-500">{unansweredCount} unanswered</span>}
      </div>
    </div>
  );
}
