import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/shared/PageHeader";
import { getCountry, getCountryIndex } from "@/lib/content";

interface Props {
  params: Promise<{ country: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getCountryIndex()).map((c) => ({ country: c.slug }));
}

export default async function GalleryCountryPage({ params }: Props) {
  const { country: slug } = await params;
  const data = await getCountry(slug);
  if (!data) notFound();

  const photoTotal = data.places.reduce((n, p) => n + p.photoCount, 0);
  const places = data.places.length === 1 ? "1 place" : `${data.places.length} places`;
  const photos = photoTotal === 1 ? "1 photo" : `${photoTotal} photos`;

  return (
    <div className="pb-24">
      <PageHeader title={data.name} description={`${places}, ${photos}`} back={{ href: "/gallery", label: "Gallery" }} />

      {/* flex-wrap (not grid) so a partly filled last row stays centred */}
      <ul className="page-x mx-auto flex max-w-6xl flex-wrap justify-center gap-6 md:gap-8">
        {data.places.map((place, i) => (
          <li key={place.slug} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1.375rem)] max-w-sm">
            <Link
              href={`/gallery/${slug}/${place.slug}`}
              className="group block overflow-hidden rounded-card bg-white shadow-card transition-[box-shadow,translate] duration-300 ease-out-soft hover:-translate-y-1 hover:shadow-card-hover"
            >
              <div
                className="relative aspect-[4/3] overflow-hidden"
                style={{ backgroundColor: place.cover?.placeholder }}
              >
                {place.cover?.src && (
                  <Image
                    src={place.cover.src}
                    alt={place.cover.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 384px"
                    priority={i === 0}
                    className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div className="px-5 py-4">
                <p className="font-display text-xl font-bold text-ink">{place.name}</p>
                <p className="mt-0.5 text-caption text-muted">
                  {place.photoCount === 1 ? "1 photo" : `${place.photoCount} photos`}
                  {place.year && `, ${place.year}`}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
