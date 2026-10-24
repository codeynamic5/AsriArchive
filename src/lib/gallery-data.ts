// Placeholder data — will be replaced by Sanity queries

export interface CityMeta {
  slug: string;
  name: string;
  year: string;
  photoCount: number;
  coverBg: string;
}

export interface CountryMeta {
  name: string;
  cities: CityMeta[];
}

export const GALLERY: Record<string, CountryMeta> = {
  austria:     { name: "Austria",      cities: [{ slug: "vienna",     name: "Vienna",     year: "2023", photoCount: 8,  coverBg: "#C0BEBC" }, { slug: "salzburg",   name: "Salzburg",   year: "2023", photoCount: 5,  coverBg: "#BEC6CA" }] },
  bosnia:      { name: "Bosnia",       cities: [{ slug: "mostar",     name: "Mostar",     year: "2022", photoCount: 7,  coverBg: "#BABEB8" }] },
  croatia:     { name: "Croatia",      cities: [{ slug: "dubrovnik",  name: "Dubrovnik",  year: "2022", photoCount: 10, coverBg: "#B6C0C6" }] },
  egypt:       { name: "Egypt",        cities: [{ slug: "cairo",      name: "Cairo",      year: "2020", photoCount: 12, coverBg: "#CCBEB6" }] },
  germany:     { name: "Germany",      cities: [{ slug: "munich",     name: "Munich",     year: "2021", photoCount: 6,  coverBg: "#C6C4C0" }, { slug: "berlin",     name: "Berlin",     year: "2021", photoCount: 9,  coverBg: "#C4C2BE" }] },
  greece:      { name: "Greece",       cities: [{ slug: "athens",     name: "Athens",     year: "2023", photoCount: 7,  coverBg: "#C8CDCA" }, { slug: "santorini",  name: "Santorini",  year: "2023", photoCount: 11, coverBg: "#C4C0BC" }] },
  indonesia:   { name: "Indonesia",    cities: [{ slug: "bali",       name: "Bali",       year: "2019", photoCount: 14, coverBg: "#B2BCBA" }, { slug: "lombok",     name: "Lombok",     year: "2019", photoCount: 5,  coverBg: "#B8C4BE" }] },
  italy:       { name: "Italy",        cities: [{ slug: "rome",       name: "Rome",       year: "2022", photoCount: 9,  coverBg: "#BEB8B2" }, { slug: "florence",   name: "Florence",   year: "2022", photoCount: 7,  coverBg: "#BEB8B2" }] },
  korea:       { name: "South Korea",  cities: [{ slug: "seoul",      name: "Seoul",      year: "2024", photoCount: 11, coverBg: "#B6C2C8" }] },
  netherlands: { name: "Netherlands",  cities: [{ slug: "amsterdam",  name: "Amsterdam",  year: "2021", photoCount: 8,  coverBg: "#BCC4CA" }, { slug: "utrecht",    name: "Utrecht",    year: "2021", photoCount: 4,  coverBg: "#BEC6CA" }] },
  spain:       { name: "Spain",        cities: [{ slug: "barcelona",  name: "Barcelona",  year: "2023", photoCount: 10, coverBg: "#C0BCBA" }, { slug: "seville",    name: "Seville",    year: "2023", photoCount: 6,  coverBg: "#C4C0BA" }] },
  turkey:      { name: "Turkey",       cities: [{ slug: "istanbul",   name: "Istanbul",   year: "2022", photoCount: 8,  coverBg: "#C4C0BC" }, { slug: "cappadocia", name: "Cappadocia", year: "2022", photoCount: 7,  coverBg: "#C8CDCA" }] },
};

const PHOTO_BGS = [
  "#C8CDCA","#BEB8B2","#C4C0BC","#BCC4CA","#B8BCBE",
  "#C0BCBA","#C6C4C0","#B6C0C6","#C0BEBC","#CCBEB6",
  "#B6C2C8","#BABEB8","#C8BCBA","#BEC6CA","#C4C0BA",
];

export interface Photo {
  id: number;
  bg: string;
  portrait: boolean;
  caption: string;
}

export function generatePhotos(count: number): Photo[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    bg: PHOTO_BGS[i % PHOTO_BGS.length],
    portrait: i % 3 !== 1, // 2/3 portrait, 1/3 landscape
    caption: "",
  }));
}
