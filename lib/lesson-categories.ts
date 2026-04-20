import type { LessonCategoryId } from "@/types/lesson";

export type LessonCategoryMeta = {
  id: LessonCategoryId;
  title: string;
  description: string;
  order: number;
};

export const LESSON_CATEGORIES: LessonCategoryMeta[] = [
  {
    id: "present",
    title: "Present",
    description: "Start with who people are, daily routines, and actions happening now.",
    order: 1
  },
  {
    id: "past",
    title: "Past",
    description: "Talk about yesterday, last week, and actions that finished before now.",
    order: 2
  },
  {
    id: "present-perfect",
    title: "Present Perfect",
    description: "Connect past actions to now with simple beginner-friendly patterns.",
    order: 3
  },
  {
    id: "core-structures",
    title: "Passive and Core Structures",
    description: "Practice useful sentence patterns often seen in reading texts.",
    order: 4
  },
  {
    id: "future",
    title: "Future",
    description: "Speak about plans, arrangements, and predictions in a clear way.",
    order: 5
  },
  {
    id: "modals",
    title: "Modals",
    description: "Use can, could, and similar helpers for ability and polite meaning.",
    order: 6
  },
  {
    id: "there-and-basic",
    title: "There and Basic Structures",
    description: "Describe what exists in places with simple classroom and home examples.",
    order: 7
  }
];

export const lessonCategoryMap = new Map(LESSON_CATEGORIES.map((category) => [category.id, category]));
