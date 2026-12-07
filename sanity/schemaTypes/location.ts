import { defineArrayMember, defineField, defineType } from "sanity";

interface Item {
  _type?: string;
  photos?: unknown[];
}

/** Counts images across single photos and collections (spec: at least 5 per location). */
function countImages(items: Item[] | undefined) {
  return (items ?? []).reduce((n, item) => n + (item._type === "collection" ? item.photos?.length ?? 0 : 1), 0);
}

export const location = defineType({
  name: "location",
  title: "Place",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "URL slug",
      type: "slug",
      description: "Used in the address, for example /gallery/italy/rome.",
      options: { source: "name", maxLength: 64 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "country",
      title: "Country",
      type: "reference",
      to: [{ type: "country" }],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "year", title: "Year visited", type: "string", description: 'For example "2023".' }),
    defineField({ name: "cover", title: "Cover photo", type: "photo", description: "Optional. Falls back to the first photo." }),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 3 }),
    defineField({ name: "order", title: "Manual order", type: "number" }),
    defineField({
      name: "items",
      title: "Photos",
      description: "Add single photos or collections. Drag to reorder.",
      type: "array",
      of: [defineArrayMember({ type: "photoItem" }), defineArrayMember({ type: "collection" })],
      validation: (rule) =>
        rule.custom((items) => {
          const n = countImages(items as Item[] | undefined);
          return n >= 5 ? true : { message: `${n} of the 5 photos a place needs before launch.`, level: "warning" };
        }),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "country.name", media: "cover.image" },
  },
});
