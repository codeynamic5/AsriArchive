import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-svh w-full bg-lobby flex flex-col items-center justify-center text-center px-6">
      <p className="mb-4 text-small text-ink/60">Error 404</p>
      <h1 className="font-display font-bold text-title text-ink">Page not found</h1>
      <p className="mt-4 mb-10 max-w-xs text-small leading-relaxed text-ink/70">
        This page doesn&apos;t exist, or it has moved.
      </p>
      <Link
        href="/menu"
        className="
          inline-flex min-h-12 items-center px-10 text-small text-ink
          border border-ink/30 rounded-full
          hover:bg-ink/5 hover:border-ink/50
          transition-colors duration-300
        "
      >
        Back to menu
      </Link>
    </div>
  );
}
