import { defineArrayMember, defineField, defineType } from "sanity";

/** Placeholder content type for v1 (spec §4.6): a photo and notes. */
export const cookingEntry = defineType({
  name: "cookingEntry",
  title: "Cooking entry",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "photo", title: "Photo", type: "photo" }),
    defineField({ name: "notes", title: "Notes", type: "array", of: [defineArrayMember({ type: "block" })] }),
    defineField({ name: "date", title: "Date", type: "date" }),
  ],
  preview: { select: { title: "title", subtitle: "date", media: "photo.image" } },
});
