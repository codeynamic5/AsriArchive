import { defineField, defineType } from "sanity";

/** A single-photo card on a place page. */
export const photoItem = defineType({
  name: "photoItem",
  title: "Single photo",
  type: "object",
  fields: [
    defineField({ name: "photo", title: "Photo", type: "photo",
      validation: (rule) =>
        rule.required().custom((p: { image?: { asset?: unknown } } | undefined) => (p?.image?.asset ? true : "Add the image.")) }),
    defineField({ name: "title", title: "Title", type: "string" }),
    defineField({ name: "date", title: "Date", type: "date" }),
  ],
  preview: {
    select: { title: "title", alt: "photo.alt", media: "photo.image" },
    prepare: ({ title, alt, media }) => ({ title: title || alt || "Photo", media }),
  },
});
