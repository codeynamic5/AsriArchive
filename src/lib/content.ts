/**
 * Content for the public pages. Server components only: the Sanity client carries the
 * read token. Reads Sanity when it is configured (.env.local), otherwise falls back to
 * the development placeholders in gallery-data.ts so the site still runs without it.
 */
import type { CanvasItem } from "@/components/travels/EndlessCanvas";
import { GALLERY, generatePhotos } from "./gallery-data";
import { countriesQuery, countryQuery, locationQuery, travelsCanvasQuery } from "./queries";
import { imageUrl, sanity } from "./sanity";

/** Re-fetch from Sanity at most once a minute, so new uploads appear without a redeploy. */
const FETCH = { next: { revalidate: 60 } };

/* ─── Shapes the pages use ───────────────────────────────────────────────── */

export interface ViewPhoto {
  id: string;
  alt: string;
  caption?: string;
  /** width / height, after any crop set in the Studio */
  aspect: number;
  /** Sanity CDN URL; missing for development placeholders */
  src?: string;
  /** Dominant colour of the photo (or a placeholder grey), shown while it loads */
  placeholder: string;
}

export interface CountryIndexEntry {
  slug: string;
  name: string;
  places: string[];
}

export interface PlaceCard {
  slug: string;
  name: string;
  year?: string;
  photoCount: number;
  cover?: ViewPhoto;
}

export interface CountryPage {
  slug: string;
  name: string;
  places: PlaceCard[];
}

export interface LocationPage {
  slug: string;
  name: string;
  year?: string;
  country: { slug: string; name: string };
  next: { slug: string; name: string } | null;
  photos: ViewPhoto[];
}

/* ─── Sanity result types (see queries.ts) ───────────────────────────────── */

interface SanityPhoto {
  alt: string | null;
  caption: string | null;
  image: {
    asset?: { _ref: string };
    crop?: { top: number; bottom: number; left: number; right: number } | null;
    hotspot?: unknown;
  } | null;
  width: number | null;
  height: number | null;
  color: string | null;
}

const FALLBACK_GREY = "#C8CDCA";

function toPhoto(p: SanityPhoto | null | undefined, id: string, width: number, fallbackAlt: string): ViewPhoto | undefined {
  if (!p?.image?.asset || !p.width || !p.height) return undefined;
  const c = p.image.crop;
  const w = p.width * (c ? 1 - c.left - c.right : 1);
  const h = p.height * (c ? 1 - c.top - c.bottom : 1);
  return {
    id,
    alt: p.alt?.trim() || fallbackAlt,
    caption: p.caption ?? undefined,
    aspect: w / h,
    src: imageUrl(p.image as Parameters<typeof imageUrl>[0]).width(width).url(),
    placeholder: p.color ?? FALLBACK_GREY,
  };
}

/* ─── Gallery ────────────────────────────────────────────────────────────── */

export async function getCountryIndex(): Promise<CountryIndexEntry[]> {
  if (!sanity) {
    return Object.entries(GALLERY)
      .map(([slug, c]) => ({ slug, name: c.name, places: c.cities.map((city) => city.name) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  const rows = await sanity.fetch<{ slug: string | null; name: string; places: string[] | null }[]>(countriesQuery, {}, FETCH);
  // A country only appears once it has at least one place, so no link leads to an empty page.
  return rows
    .filter((r) => r.slug && r.places?.length)
    .map((r) => ({ slug: r.slug!, name: r.name, places: r.places! }));
}

export async function getCountry(slug: string): Promise<CountryPage | null> {
  if (!sanity) {
    const c = GALLERY[slug];
    if (!c) return null;
    return {
      slug,
      name: c.name,
      places: c.cities.map((city) => ({
        slug: city.slug,
        name: city.name,
        year: city.year,
        photoCount: city.photoCount,
        cover: { id: city.slug, alt: city.name, aspect: 4 / 3, placeholder: city.coverBg },
      })),
    };
  }

  const row = await sanity.fetch<{
    slug: string;
    name: string;
    places: {
      slug: string | null;
      name: string;
      year: string | null;
      cover: SanityPhoto | null;
      itemSizes: { _type: string; n: number | null }[] | null;
    }[];
  } | null>(countryQuery, { country: slug }, FETCH);
  if (!row) return null;

  return {
    slug: row.slug,
    name: row.name,
    places: row.places
      .filter((p) => p.slug)
      .map((p) => ({
        slug: p.slug!,
        name: p.name,
        year: p.year ?? undefined,
        photoCount: (p.itemSizes ?? []).reduce((n, i) => n + (i._type === "collection" ? i.n ?? 0 : 1), 0),
        cover: toPhoto(p.cover, p.slug!, 900, p.name),
      })),
  };
}

export async function getLocation(countrySlug: string, locationSlug: string): Promise<LocationPage | null> {
  if (!sanity) {
    const c = GALLERY[countrySlug];
    const i = c?.cities.findIndex((city) => city.slug === locationSlug) ?? -1;
    if (!c || i === -1) return null;
    const city = c.cities[i];
    const next = c.cities[i + 1];
    return {
      slug: city.slug,
      name: city.name,
      year: city.year,
      country: { slug: countrySlug, name: c.name },
      next: next ? { slug: next.slug, name: next.name } : null,
      photos: generatePhotos(city.photoCount).map((p) => ({
        id: String(p.id),
        alt: `${city.name}, photo ${p.id + 1}`,
        aspect: p.portrait ? 240 / 340 : 340 / 220,
        placeholder: p.bg,
      })),
    };
  }

  const row = await sanity.fetch<{
    slug: string;
    name: string;
    year: string | null;
    country: { slug: string; name: string };
    siblings: { slug: string | null; name: string }[];
    items:
      | ({ _key: string } & ({ _type: "photoItem"; photo: SanityPhoto } | { _type: "collection"; photos: SanityPhoto[] | null }))[]
      | null;
  } | null>(locationQuery, { country: countrySlug, location: locationSlug }, FETCH);
  if (!row) return null;

  // Collections are laid out photo by photo in the strip for now.
  const photos = (row.items ?? []).flatMap((item) =>
    item._type === "photoItem"
      ? [toPhoto(item.photo, item._key, 2000, row.name)]
      : (item.photos ?? []).map((p, i) => toPhoto(p, `${item._key}-${i}`, 2000, row.name)),
  );

  const siblings = row.siblings.filter((s) => s.slug);
  const at = siblings.findIndex((s) => s.slug === row.slug);
  const next = at >= 0 ? siblings[at + 1] : undefined;

  return {
    slug: row.slug,
    name: row.name,
    year: row.year ?? undefined,
    country: row.country,
    next: next ? { slug: next.slug!, name: next.name } : null,
    photos: photos.filter((p): p is ViewPhoto => !!p),
  };
}

/** Every [country, location] pair, for generateStaticParams. */
export async function getLocationParams(): Promise<{ country: string; city: string }[]> {
  const countries = await getCountryIndex();
  const pages = await Promise.all(countries.map((c) => getCountry(c.slug)));
  return pages.flatMap((p) => (p ? p.places.map((place) => ({ country: p.slug, city: place.slug })) : []));
}

/* ─── Travels ────────────────────────────────────────────────────────────── */

/** Below this many photos the endless wall looks sparse, so it is topped up with other photos of each place. */
const MIN_WALL = 12;

export async function getTravelsItems(): Promise<CanvasItem[]> {
  if (!sanity) return PLACEHOLDER_WALL;

  const rows = await sanity.fetch<{
    slug: string | null;
    name: string;
    country: { slug: string | null; name: string } | null;
    cover: SanityPhoto | null;
    singles: { showOnTravels: boolean; photo: SanityPhoto | null }[] | null;
    grouped: { photos: ({ showOnTravels: boolean } & SanityPhoto)[] | null }[] | null;
  }[]>(travelsCanvasQuery, {}, FETCH);

  const places = rows
    .filter((r) => r.slug && r.country?.slug)
    .map((r) => {
      const all = [
        ...(r.singles ?? []).map((s) => ({ show: s.showOnTravels, photo: s.photo })),
        ...(r.grouped ?? []).flatMap((g) => (g.photos ?? []).map((p) => ({ show: p.showOnTravels, photo: p as SanityPhoto }))),
      ];
      // The cover first, then every photo marked "Also show on the Travels canvas"; the rest are spares.
      const chosen = [r.cover, ...all.filter((a) => a.show).map((a) => a.photo)];
      const spares = all.filter((a) => !a.show).map((a) => a.photo);
      return { row: r, chosen, spares };
    });

  const seen = new Set<string>();
  const items: CanvasItem[] = [];
  const add = (r: (typeof places)[number]["row"], p: SanityPhoto | null) => {
    const ref = p?.image?.asset?._ref;
    if (!ref || seen.has(ref)) return false;
    const photo = toPhoto(p, `${r.slug}-${ref}`, 1600, `${r.name}, ${r.country!.name}`);
    if (!photo) return false;
    seen.add(ref);
    items.push({
      key: photo.id,
      href: `/gallery/${r.country!.slug}/${r.slug}`,
      place: r.name,
      country: r.country!.name,
      alt: photo.alt,
      aspect: photo.aspect,
      src: photo.src,
      placeholder: photo.placeholder,
    });
    return true;
  };

  for (const p of places) p.chosen.forEach((photo) => add(p.row, photo));
  // Top up round-robin across places, so one place doesn't fill the whole wall.
  for (let i = 0; items.length < MIN_WALL && places.some((p) => i < p.spares.length); i++) {
    for (const p of places) {
      if (items.length >= MIN_WALL) break;
      if (i < p.spares.length) add(p.row, p.spares[i]);
    }
  }
  return items;
}

/* ─── Development placeholders for the Travels wall ──────────────────────── */

// [country slug, country, place, width/height, colour]
const PLACEHOLDER_PHOTOS: [string, string, string, number, string][] = [
  ["greece", "Greece", "Santorini", 1.5, "#C8CDCA"],
  ["italy", "Italy", "Rome", 0.7, "#BEB8B2"],
  ["turkey", "Turkey", "Istanbul", 1.49, "#C4C0BC"],
  ["netherlands", "Netherlands", "Amsterdam", 0.75, "#BCC4CA"],
  ["uk", "UK", "London", 1.51, "#B8BCBE"],
  ["czechia", "Czech Republic", "Prague", 1.49, "#BEC6CA"],
  ["spain", "Spain", "Seville", 1.49, "#C4C0BA"],
  ["korea", "South Korea", "Seoul", 1, "#B6C2C8"],
  ["indonesia", "Indonesia", "Bali", 0.71, "#B2BCBA"],
  ["spain", "Spain", "Barcelona", 1.5, "#C0BCBA"],
  ["germany", "Germany", "Munich", 1, "#C6C4C0"],
  ["croatia", "Croatia", "Dubrovnik", 1.49, "#B6C0C6"],
  ["serbia", "Serbia", "Belgrade", 0.71, "#C4C0BC"],
  ["austria", "Austria", "Vienna", 0.74, "#C0BEBC"],
  ["egypt", "Egypt", "Cairo", 1.52, "#CCBEB6"],
  ["hungary", "Hungary", "Budapest", 1.51, "#C8BCBA"],
  ["bosnia", "Bosnia", "Mostar", 0.72, "#BABEB8"],
  ["indonesia", "Indonesia", "Lombok", 0.71, "#B8C4BE"],
  ["uk", "UK", "Edinburgh", 1.51, "#B4BABC"],
  ["germany", "Germany", "Berlin", 0.72, "#C4C2BE"],
  ["greece", "Greece", "Athens", 1.5, "#C8CDCA"],
  ["italy", "Italy", "Florence", 0.7, "#BEB8B2"],
  ["turkey", "Turkey", "Cappadocia", 1.49, "#C4C0BC"],
  ["netherlands", "Netherlands", "Utrecht", 0.74, "#BCC4CA"],
];

function placeholderHref(slug: string, place: string) {
  const country = GALLERY[slug];
  if (!country) return "/gallery";
  const city = country.cities.find((c) => c.name === place);
  return city ? `/gallery/${slug}/${city.slug}` : `/gallery/${slug}`;
}

const PLACEHOLDER_WALL: CanvasItem[] = PLACEHOLDER_PHOTOS.map(([slug, country, place, aspect, placeholder], i) => ({
  key: `${slug}-${place}-${i}`,
  href: placeholderHref(slug, place),
  place,
  country,
  alt: `${place}, ${country}`,
  aspect,
  placeholder,
}));
