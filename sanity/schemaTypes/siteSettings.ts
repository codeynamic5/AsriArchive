import { defineField, defineType } from "sanity";

/** Single document for site-wide settings (one copy only; see sanity/structure.ts). */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "lobbyTitle", title: "Lobby title", type: "string", initialValue: "Asri's Archive" }),
    defineField({
      name: "menuCovers",
      title: "Menu cover photos",
      description: "Optional. A menu card without a photo shows the dusty-rose card.",
      type: "object",
      fields: [
        defineField({ name: "travels", title: "Travels", type: "photo" }),
        defineField({ name: "gallery", title: "Gallery", type: "photo" }),
        defineField({ name: "cooking", title: "Cooking", type: "photo" }),
        defineField({ name: "bookClub", title: "Asri's Book Club", type: "photo" }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
