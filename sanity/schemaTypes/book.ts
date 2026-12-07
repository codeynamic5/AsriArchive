import { defineArrayMember, defineField, defineType } from "sanity";

export const book = defineType({
  name: "book",
  title: "Book",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "URL slug",
      type: "slug",
      options: { source: "title", maxLength: 80 },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "author", title: "Author", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "cover", title: "Cover", type: "photo" }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "Reading", value: "reading" },
          { title: "Finished", value: "finished" },
          { title: "Up next", value: "up-next" },
        ],
        layout: "radio",
      },
      initialValue: "up-next",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "notes", title: "Notes", type: "array", of: [defineArrayMember({ type: "block" })] }),
    defineField({ name: "finishedAt", title: "Finished on", type: "date" }),
  ],
  preview: { select: { title: "title", subtitle: "author", media: "cover.image" } },
});
