import { groq } from "next-sanity";

/*
 * Public GROQ queries. PRIVACY (spec §9): every photo is projected through PHOTO,
 * which lists allowed fields explicitly. Never use `...` on a photo, and never
 * select `privateCoords`.
 */
const PHOTO_FIELDS = `
  alt,
  caption,
  placeLabel,
  takenAt,
  "image": image{ asset, hotspot, crop },
  "width": image.asset->metadata.dimensions.width,
  "height": image.asset->metadata.dimensions.height,
  "lqip": image.asset->metadata.lqip,
  "color": image.asset->metadata.palette.dominant.background
`;
const PHOTO = `{${PHOTO_FIELDS}}`;

/** A cover that was opened in the Studio but left without an image counts as no cover. */
const COVER = `coalesce(select(defined(cover.image.asset) => cover), items[0].photo, items[0].photos[0])`;

export const countriesQuery = groq`*[_type == "country"] | order(coalesce(order, 999) asc, name asc){
  name,
  "slug": slug.current,
  "places": *[_type == "location" && references(^._id)] | order(coalesce(order, 999) asc, name asc).name
}`;

export const countryQuery = groq`*[_type == "country" && slug.current == $country][0]{
  name,
  "slug": slug.current,
  summary,
  "places": *[_type == "location" && references(^._id)] | order(coalesce(order, 999) asc, name asc){
    name,
    "slug": slug.current,
    year,
    "cover": ${COVER}${PHOTO},
    "itemSizes": items[]{ _type, "n": count(photos) }
  }
}`;

export const locationQuery = groq`*[_type == "location" && slug.current == $location && country->slug.current == $country][0]{
  name,
  "slug": slug.current,
  year,
  summary,
  "country": country->{ name, "slug": slug.current },
  "siblings": *[_type == "location" && country._ref == ^.country._ref] | order(coalesce(order, 999) asc, name asc){ name, "slug": slug.current },
  items[]{
    _key,
    _type,
    _type == "photoItem" => { title, date, photo${PHOTO} },
    _type == "collection" => {
      title,
      "slug": slug.current,
      date,
      "cover": coalesce(select(defined(cover.image.asset) => cover), photos[0])${PHOTO},
      photos[]${PHOTO}
    }
  }
}`;

/** Every location's cover plus its photos, each with its showOnTravels flag; content.ts picks what goes on the wall. */
export const travelsCanvasQuery = groq`*[_type == "location" && defined(slug.current)] | order(coalesce(order, 999) asc, name asc){
  name,
  "slug": slug.current,
  "country": country->{ name, "slug": slug.current },
  "cover": ${COVER}${PHOTO},
  "singles": items[_type == "photoItem"]{ "showOnTravels": photo.showOnTravels == true, "photo": photo${PHOTO} },
  "grouped": items[_type == "collection"]{ "photos": photos[]{ "showOnTravels": showOnTravels == true, ${PHOTO_FIELDS} } }
}`;

export const siteSettingsQuery = groq`*[_type == "siteSettings"][0]{
  lobbyTitle,
  menuCovers{ travels${PHOTO}, gallery${PHOTO}, cooking${PHOTO}, bookClub${PHOTO} }
}`;

export const booksQuery = groq`*[_type == "book"] | order(status asc, finishedAt desc){
  title, "slug": slug.current, author, status, finishedAt, cover${PHOTO}
}`;

export const bookQuery = groq`*[_type == "book" && slug.current == $book][0]{
  title, "slug": slug.current, author, status, finishedAt, notes, cover${PHOTO}
}`;
