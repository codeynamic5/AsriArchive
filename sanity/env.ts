// Sanity connection settings, read from .env.local (see .env.example).
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
// Pin the API version so Sanity changes never alter query results unexpectedly.
export const apiVersion = "2026-12-01";

/** False until the owner creates a Sanity project and fills in .env.local. */
export const isSanityConfigured = projectId.length > 0;
