import type { ReadingBlock as ReadingContent } from "@/types/lesson";

type ReadingBlockProps = {
  reading: ReadingContent;
  grammarFocus?: string;
};

export function ReadingBlock({ reading, grammarFocus }: ReadingBlockProps) {
  return (
    <article className="lesson-section">
      <div className="step-title">Reading text</div>
      <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-900">{reading.title}</h2>
      {grammarFocus && (
        <div className="mt-4 rounded-[1rem] bg-[var(--card-soft)] px-4 py-3 text-sm text-slate-600">
          Look for this pattern in the text: <span className="font-semibold text-slate-800">{grammarFocus}</span>
        </div>
      )}
      <p className="step-copy mt-4 text-lg">{reading.text}</p>
    </article>
  );
}
