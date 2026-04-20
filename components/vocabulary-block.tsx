import type { VocabularyItem } from "@/types/lesson";

type VocabularyBlockProps = {
  vocabulary: VocabularyItem[];
  keyWords?: string[];
};

export function VocabularyBlock({ vocabulary, keyWords = [] }: VocabularyBlockProps) {
  return (
    <article className="lesson-section">
      <div className="step-title">Vocabulary</div>
      {keyWords.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {keyWords.map((word) => (
            <span key={word} className="rounded-full bg-[var(--warm-strong)] px-3 py-2 text-xs font-semibold text-slate-700">
              Key word: {word}
            </span>
          ))}
        </div>
      )}
      <div className="mt-4 grid gap-3">
        {vocabulary.map((item) => (
          <div key={item.word} className="rounded-[1rem] bg-[var(--card-soft)] px-4 py-3">
            <div className="flex items-center justify-between gap-4">
              <span className="font-medium text-slate-900">{item.word}</span>
              <span className="text-slate-500">{item.translation}</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">{item.example}</p>
          </div>
        ))}
      </div>
    </article>
  );
}
