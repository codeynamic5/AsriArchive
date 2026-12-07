import PageHeader from "@/components/shared/PageHeader";

// Placeholder for v1 (spec §4.6): the photo + notes layout entries will use, shown empty.
export default function CookingPage() {
  return (
    <div className="pb-24">
      <PageHeader title="Cooking" description="Recipes and kitchen notes, coming soon." />

      <article className="page-x mx-auto max-w-4xl">
        <div className="grid overflow-hidden rounded-card bg-white shadow-card md:grid-cols-[1.1fr_1fr]">
          <div className="aspect-[4/3] bg-card/60 md:aspect-auto md:min-h-80" aria-hidden="true" />
          <div className="flex flex-col justify-center gap-3 p-8 md:p-10">
            <h2 className="font-display text-2xl font-bold text-ink">The first recipe goes here</h2>
            <p className="max-w-prose text-small leading-relaxed text-muted">
              Each entry pairs a photo of the dish with notes from the kitchen. Entries will appear here once they
              are added in the Studio.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
