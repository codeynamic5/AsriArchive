import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";
import { isSanityConfigured } from "../../../../sanity/env";

export const dynamic = "force-static";
// Sets noindex and the viewport the Studio needs.
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main className="page-x flex min-h-svh flex-col items-center justify-center gap-3 bg-lobby text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Studio not connected yet</h1>
        <p className="max-w-md text-small text-ink/70">
          Add <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> to <code>.env.local</code> (see <code>.env.example</code>), then
          restart the dev server.
        </p>
      </main>
    );
  }
  return <NextStudio config={config} />;
}
