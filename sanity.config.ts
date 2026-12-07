"use client";

/**
 * Sanity Studio configuration. The Studio is mounted at /studio (src/app/studio)
 * and only people invited to the Sanity project can sign in.
 */
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

const SINGLETONS = new Set(["siteSettings"]);

export default defineConfig({
  name: "asri-archive",
  title: "Asri's Archive",
  basePath: "/studio",
  projectId,
  dataset,
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    // Site settings is a single document: hide it from "Create new".
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.has(schemaType)),
  },
  document: {
    // No duplicate/delete for the single settings document.
    actions: (actions, { schemaType }) =>
      SINGLETONS.has(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
  apiVersion,
});
