import { promises as fs } from "fs";
import path from "path";
import { LESSON_CATEGORIES } from "@/lib/lesson-categories";
import type { Lesson } from "@/types/lesson";

const lessonsDirectory = path.join(process.cwd(), "data", "lessons");

async function collectLessonFiles(directory: string): Promise<string[]> {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const resolvedPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        return collectLessonFiles(resolvedPath);
      }

      return resolvedPath.endsWith(".json") ? [resolvedPath] : [];
    })
  );

  return files.flat();
}

function sentenceCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function buildLessonGoal(lesson: Lesson) {
  const title = lesson.title.toLowerCase();

  if (title.includes("question")) {
    return `After this lesson, you can ask simple questions with ${lesson.title}.`;
  }

  if (title.includes("was / were") || title.includes("past")) {
    return "After this lesson, you can talk about yesterday and other past situations.";
  }

  if (title.includes("can") || title.includes("could")) {
    return "After this lesson, you can talk about ability in simple English.";
  }

  if (title.includes("am / is / are")) {
    return "After this lesson, you can say who you are and describe people or things.";
  }

  return `After this lesson, you can use ${lesson.title} in short beginner sentences.`;
}

function buildVocabularyExample(word: string) {
  return `${sentenceCase(word)} is used in today's reading.`;
}

function buildRememberPoints(lesson: Lesson) {
  const title = lesson.title.toLowerCase();

  if (title.includes("am / is / are")) {
    return [
      'Use "is" with he, she, and it.',
      'Use "are" with you, we, and they.',
      'Use "am" with I.'
    ];
  }

  if (title.includes("was / were")) {
    return [
      'Use "was" with I, he, she, and it.',
      'Use "were" with you, we, and they.',
      'Use these forms for past time.'
    ];
  }

  if (title.includes("can") || title.includes("could")) {
    return [
      'Use can and could with the base verb.',
      'Do not add "to" after can or could.',
      'Could is often used for past ability.'
    ];
  }

  return [
    `Follow this pattern: ${lesson.grammar.focus}`,
    'Keep the sentence short and clear.',
    'Check the subject before you choose the verb form.'
  ];
}

function buildKeyWords(vocabulary: Lesson["vocabulary"]) {
  return vocabulary.slice(0, 2).map((item) => item.word);
}

function buildExerciseHint(lesson: Lesson, prompt: string, answer: string, type: Lesson["exercises"][number]["type"]) {
  const lowerAnswer = answer.toLowerCase();

  if (["is", "was"].includes(lowerAnswer)) {
    return "This subject is singular. Use the be-form for one person or one thing.";
  }

  if (["are", "were"].includes(lowerAnswer)) {
    return "This subject is plural, or it is you. Use the be-form for more than one.";
  }

  if (lowerAnswer === "am") {
    return 'This sentence uses "I". Choose the be-form that only works with "I".';
  }

  if (lesson.title.toLowerCase().includes("can") || lesson.title.toLowerCase().includes("could")) {
    return "After can or could, use the base form of the verb.";
  }

  if (type === "multiple-choice") {
    return `Look for the option that matches this lesson pattern: ${lesson.grammar.focus}`;
  }

  if (/\(([^)]+)\)/.test(prompt)) {
    return `Use the base word in brackets and change it only if this lesson needs a different form.`;
  }

  return `Think about the grammar focus in this lesson before you type the missing word.`;
}

function buildExerciseExplanation(lesson: Lesson, prompt: string, answer: string, type: Lesson["exercises"][number]["type"]) {
  const normalizedAnswer = answer.trim();
  const lowerAnswer = normalizedAnswer.toLowerCase();
  const focus = lesson.grammar.focus.replace(/\.$/, "");

  if (lowerAnswer === "is") {
    return 'Correct answer: is. We use "is" with he, she, or it. We do not use "are" with one person or one thing.';
  }

  if (lowerAnswer === "are") {
    return 'Correct answer: are. We use "are" with you, we, or they. We do not use "is" with plural subjects.';
  }

  if (lowerAnswer === "am") {
    return 'Correct answer: am. We use "am" only with I. We do not use "is" or "are" with I in this pattern.';
  }

  if (lowerAnswer === "was") {
    return 'Correct answer: was. We use "was" with I, he, she, and it in the past. We do not use "were" with one person here.';
  }

  if (lowerAnswer === "were") {
    return 'Correct answer: were. We use "were" with you, we, and they in the past. We do not use "was" with plural subjects here.';
  }

  if (lesson.title.toLowerCase().includes("can") || lesson.title.toLowerCase().includes("could")) {
    return `Correct answer: ${normalizedAnswer}. After can or could, use the base verb. Do not change the verb form after the modal.`;
  }

  if (type === "multiple-choice") {
    return `Correct answer: ${normalizedAnswer}. Use the pattern from this lesson: ${focus}. The other option does not match the grammar rule in this sentence.`;
  }

  if (/question/i.test(prompt)) {
    return `Correct answer: ${normalizedAnswer}. This sentence follows the lesson rule: ${focus}. The wrong form does not match the subject or sentence pattern.`;
  }

  return `Correct answer: ${normalizedAnswer}. It matches the rule for ${lesson.title}: ${focus}. The wrong answer does not fit this sentence pattern.`;
}

function enrichLesson(lesson: Lesson): Lesson {
  return {
    ...lesson,
    grammar: {
      ...lesson.grammar,
      goal: lesson.grammar.goal?.trim() || buildLessonGoal(lesson)
    },
    vocabulary: lesson.vocabulary.map((item) => ({
      ...item,
      example: item.example?.trim() || buildVocabularyExample(item.word)
    })),
    keyWords: lesson.keyWords?.length ? lesson.keyWords : buildKeyWords(lesson.vocabulary),
    remember: lesson.remember?.length ? lesson.remember : buildRememberPoints(lesson),
    exercises: lesson.exercises.map((exercise) => ({
      ...exercise,
      hint: exercise.hint?.trim() || buildExerciseHint(lesson, exercise.prompt, exercise.answer, exercise.type),
      explanation:
        exercise.explanation?.trim() || buildExerciseExplanation(lesson, exercise.prompt, exercise.answer, exercise.type)
    }))
  };
}

export async function getLessons(): Promise<Lesson[]> {
  const files = await collectLessonFiles(lessonsDirectory);
  const lessons = await Promise.all(
    files.map(async (filePath) => {
      const fileContent = await fs.readFile(filePath, "utf8");
      return enrichLesson(JSON.parse(fileContent) as Lesson);
    })
  );

  return lessons.sort((first, second) => first.order - second.order);
}

export async function getLessonBySlug(slug: string): Promise<Lesson | undefined> {
  const lessons = await getLessons();
  return lessons.find((lesson) => lesson.slug === slug);
}

export function groupLessonsByCategory(lessons: Lesson[]) {
  return LESSON_CATEGORIES.map((category) => ({
    category,
    lessons: lessons.filter((lesson) => lesson.category === category.id)
  })).filter((entry) => entry.lessons.length > 0);
}
