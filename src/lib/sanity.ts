import { createClient, type SanityClient } from "next-sanity";
import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../../sanity/env";

/**
 * Read-only client for the public site. `null` until .env.local is filled in,
 * so pages can keep showing placeholder data during development.
 */
export const sanity: SanityClient | null = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      perspective: "published",
      // The dataset is private (so `privateCoords` can't be read through the public API).
      // This token is server-only: no NEXT_PUBLIC_ prefix, so it never reaches the browser.
      // Query Sanity from server components only.
      token: process.env.SANITY_API_READ_TOKEN,
    })
  : null;

const builder = isSanityConfigured ? createImageUrlBuilder({ projectId, dataset }) : null;

/**
 * Image URL helper. Always returns a transformed URL (auto format), never the raw
 * original upload, so delivered files go through Sanity's image pipeline (spec §9).
 */
export function imageUrl(source: SanityImageSource) {
  if (!builder) throw new Error("Sanity is not configured: set NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local");
  return builder.image(source).auto("format").fit("max");
}
