import { defineArrayMember, defineField, defineType } from "sanity";

/** A card that groups several photos (shows an "N photos" badge). */
export const collection = defineType({
  name: "collection",
  title: "Collection",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "URL slug",
      type: "slug",
      options: { source: (_doc, ctx) => (ctx.parent as { title?: string })?.title ?? "", maxLength: 64 },
    }),
    defineField({ name: "date", title: "Date", type: "date" }),
    defineField({ name: "cover", title: "Cover photo", type: "photo", description: "Optional. Falls back to the first photo." }),
    defineField({
      name: "photos",
      title: "Photos",
      type: "array",
      of: [defineArrayMember({ type: "photo" })],
      options: { layout: "grid" },
      validation: (rule) =>
        rule
          .required()
          .min(2)
          .custom((photos: { image?: { asset?: unknown } }[] | undefined) =>
            photos?.every((p) => p.image?.asset) ?? true ? true : "Every photo needs its image.",
          ),
    }),
  ],
  preview: {
    select: { title: "title", photos: "photos", media: "photos.0.image" },
    prepare: ({ title, photos, media }) => ({
      title,
      subtitle: `${Array.isArray(photos) ? photos.length : 0} photos`,
      media,
    }),
  },
});
