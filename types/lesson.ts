export type LessonLevel = "Elementary";

export type LessonCategoryId =
  | "present"
  | "past"
  | "present-perfect"
  | "core-structures"
  | "future"
  | "modals"
  | "there-and-basic";

export type VocabularyItem = {
  word: string;
  translation: string;
  example?: string;
};

export type Exercise = {
  id: string;
  type: "multiple-choice" | "fill-in";
  prompt: string;
  options?: string[];
  answer: string;
  explanation?: string;
  hint?: string;
};

export type GrammarBlock = {
  focus: string;
  summary: string;
  goal?: string;
};

export type ReadingBlock = {
  title: string;
  text: string;
};

export type Lesson = {
  order: number;
  unit: number;
  category: LessonCategoryId;
  slug: string;
  title: string;
  shortDescription: string;
  level: LessonLevel;
  grammar: GrammarBlock;
  examples: string[];
  reading: ReadingBlock;
  vocabulary: VocabularyItem[];
  exercises: Exercise[];
  remember?: string[];
  keyWords?: string[];
};
