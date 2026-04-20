"use client";

import { useEffect, useState } from "react";
import { isLessonComplete, toggleLessonCompletion } from "@/lib/progress";

type LessonProgressToggleProps = {
  slug: string;
  onCompleted?: () => void;
  disabled?: boolean;
};

export function LessonProgressToggle({ slug, onCompleted, disabled = false }: LessonProgressToggleProps) {
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    setComplete(isLessonComplete(slug));
  }, [slug]);

  const isBlocked = disabled && !complete;

  const handleClick = () => {
    if (isBlocked) {
      return;
    }

    const updated = toggleLessonCompletion(slug);
    const nextComplete = updated.includes(slug);
    setComplete(nextComplete);

    if (nextComplete && !complete) {
      onCompleted?.();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isBlocked}
      className={complete ? "secondary-button" : "primary-button"}
    >
      {complete ? "Lesson completed" : isBlocked ? "Locked until all answers are correct" : "Mark as completed"}
    </button>
  );
}
