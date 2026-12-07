import { defineField, defineType } from "sanity";

type PhotoValue = { image?: { asset?: unknown }; [key: string]: unknown };

/** True once anything other than Sanity's own _keys is filled in, so an untouched optional photo stays valid. */
const hasContent = (photo: PhotoValue | undefined) =>
  !!photo && Object.entries(photo).some(([k, v]) => !k.startsWith("_") && v !== undefined && v !== "" && v !== false);

/**
 * One photo, reused by locations, collections and the menu.
 * PRIVACY (spec §9): `privateCoords` must never be selected by a public query.
 */
export const photo = defineType({
  name: "photo",
  title: "Photo",
  type: "object",
  fields: [
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      // Only these extras are extracted. Never add "exif" or "location": they would copy GPS data into the dataset.
      options: { hotspot: true, metadata: ["lqip", "blurhash", "palette"] },
      validation: (rule) =>
        rule.custom((value: { asset?: unknown } | undefined, ctx) =>
          !value?.asset && hasContent(ctx.parent as PhotoValue) ? "Add the image, or clear this photo's other fields." : true,
        ),
    }),
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe what is in the photo for people who can't see it. Required.",
      validation: (rule) =>
        rule.custom((value: string | undefined, ctx) => {
          if (!(ctx.parent as PhotoValue | undefined)?.image?.asset) return true; // no image yet, nothing to describe
          if (!value || value.trim().length < 3) return "Required: describe the photo in a few words.";
          return true;
        }),
    }),
    defineField({ name: "caption", title: "Caption", type: "string" }),
    defineField({
      name: "placeLabel",
      title: "Place label (public)",
      type: "string",
      description: 'Shown on the site, for example "Merton College, Oxford".',
    }),
    defineField({
      name: "showOnTravels",
      title: "Also show on the Travels canvas",
      type: "boolean",
      initialValue: false,
    }),
    defineField({ name: "takenAt", title: "Taken on", type: "datetime" }),
    defineField({
      name: "privateCoords",
      title: "Exact location (private)",
      type: "geopoint",
      description: "Only visible here in the Studio. Never shown on the website.",
    }),
  ],
  preview: {
    select: { title: "alt", subtitle: "placeLabel", media: "image" },
  },
});
