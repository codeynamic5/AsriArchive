import PageHeader from "@/components/shared/PageHeader";

// Empty state until feat/book-club wires up Sanity books (spec §4.7: cover left, text right).
export default function BookClubPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Asri's Book Club" description="What I'm reading, and notes on what I've read." />

      <section className="page-x mx-auto max-w-4xl" aria-labelledby="current-book">
        <div className="flex flex-col items-center gap-8 rounded-card bg-white p-8 shadow-card sm:flex-row sm:items-center md:gap-10 md:p-10">
          <div
            className="aspect-[2/3] w-36 shrink-0 rounded-photo border border-card-border/50 bg-card md:w-44"
            aria-hidden="true"
          />
          <div className="text-center sm:text-left">
            <p className="text-caption text-muted">Currently reading</p>
            <h2 id="current-book" className="mt-1 font-display text-2xl font-bold text-ink md:text-3xl">
              No book picked yet
            </h2>
            <p className="mt-3 max-w-prose text-small leading-relaxed text-muted">
              The current book and its notes will show here, with past reads listed below.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
