import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-shell">
      <section className="surface-card rounded-[2rem] p-8 text-center">
        <div className="eyebrow">404</div>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.03em] text-slate-900">Lesson not found</h1>
        <p className="mt-4 text-lg text-slate-600">This page is missing. Let&apos;s go back to the lesson list.</p>
        <Link href="/topics" className="primary-button mt-6">
          Go to topics
        </Link>
      </section>
    </div>
  );
}
