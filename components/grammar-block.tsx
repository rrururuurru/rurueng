import type { GrammarBlock as GrammarContent } from "@/types/lesson";

type GrammarBlockProps = {
  grammar: GrammarContent;
};

export function GrammarBlock({ grammar }: GrammarBlockProps) {
  return (
    <article className="lesson-section">
      <div className="step-title">Grammar explanation</div>
      <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-900">{grammar.focus}</h2>
      <p className="step-copy mt-3 text-lg">{grammar.summary}</p>
      <div className="mt-5 rounded-[1rem] bg-[var(--brand-soft)] px-4 py-4">
        <div className="eyebrow">Lesson goal</div>
        <p className="mt-2 text-slate-700">{grammar.goal}</p>
      </div>
    </article>
  );
}
