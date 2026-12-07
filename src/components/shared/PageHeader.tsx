import Link from "next/link";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  /** One short line under the title (e.g. "2 places, 13 photos"). */
  description?: ReactNode;
  /** Optional link back up the hierarchy. */
  back?: { href: string; label: string };
}

/** The one page heading used by every module page, so titles sit at the same place everywhere. */
export default function PageHeader({ title, description, back }: PageHeaderProps) {
  return (
    <header className="page-x pt-10 pb-12 md:pt-14 md:pb-16 text-center">
      {back && (
        <Link
          href={back.href}
          className="inline-flex min-h-11 items-center gap-1.5 text-small text-muted transition-colors hover:text-ink"
        >
          <span aria-hidden="true">←</span> {back.label}
        </Link>
      )}
      <h1 className={`font-display font-bold text-title text-ink ${back ? "mt-2" : ""}`}>{title}</h1>
      {description && <p className="mt-4 text-small text-muted">{description}</p>}
    </header>
  );
}
