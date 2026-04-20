import Link from "next/link";

type GuestLockedStateProps = {
  title?: string;
  description?: string;
};

export function GuestLockedState({
  title = "Sign in or create an account to open lessons and save progress.",
  description = "Guest mode is available for exploring the public pages, but lesson content and synced progress require an account."
}: GuestLockedStateProps) {
  return (
    <section className="surface-card rounded-[1.75rem] p-6 text-center">
      <div className="eyebrow">Authentication required</div>
      <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-slate-900">{title}</h2>
      <p className="mt-3 text-slate-600">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/sign-in" className="primary-button">
          Sign in
        </Link>
        <Link href="/sign-up" className="secondary-button">
          Sign up
        </Link>
      </div>
    </section>
  );
}
