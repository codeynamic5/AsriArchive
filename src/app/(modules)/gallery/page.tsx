import Link from "next/link";
import PageHeader from "@/components/shared/PageHeader";
import { getCountryIndex } from "@/lib/content";

export const revalidate = 60;

export default async function GalleryPage() {
  const countries = await getCountryIndex();
  return (
    <div className="pb-24">
      <PageHeader title="Gallery of Places" description="Choose a country to see the places in it." />

      {/* flex-wrap (not grid) so a partly filled last row stays centred */}
      {countries.length === 0 && (
        <p className="page-x text-center text-small text-muted">No places yet. Add a country and a place in the Studio.</p>
      )}
      <ul className="page-x mx-auto flex max-w-5xl flex-wrap justify-center gap-y-10 text-center md:gap-y-14">
        {countries.map((c) => (
          <li key={c.slug} className="basis-full px-4 sm:basis-1/2 lg:basis-1/3">
            <Link href={`/gallery/${c.slug}`} className="group inline-block rounded-sm px-2 py-1">
              <span className="block font-display font-bold text-heading text-ink transition-opacity duration-200 group-hover:opacity-50">
                {c.name}
              </span>
              <span className="mt-1.5 block text-caption text-muted">{c.places.join(", ")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
