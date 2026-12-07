import type { StructureResolver } from "sanity/structure";

/** Studio sidebar: places first, a single Site settings document, then the other sections. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Asri's Archive")
    .items([
      S.documentTypeListItem("country").title("Countries"),
      S.documentTypeListItem("location").title("Places"),
      S.divider(),
      S.documentTypeListItem("book").title("Book Club"),
      S.documentTypeListItem("cookingEntry").title("Cooking"),
      S.divider(),
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
    ]);
