type ExamplesBlockProps = {
  examples: string[];
};

export function ExamplesBlock({ examples }: ExamplesBlockProps) {
  return (
    <article className="lesson-section">
      <div className="step-title">Examples</div>
      <div className="mt-4 space-y-3">
        {examples.map((example) => (
          <div key={example} className="rounded-[1rem] bg-[var(--card-soft)] px-4 py-3 text-base text-slate-800">
            {example}
          </div>
        ))}
      </div>
    </article>
  );
}
