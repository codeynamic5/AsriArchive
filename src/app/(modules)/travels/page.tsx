import EndlessCanvas from "@/components/travels/EndlessCanvas";
import { getTravelsItems } from "@/lib/content";

export const revalidate = 60;

export default async function TravelsPage() {
  const items = await getTravelsItems();

  if (items.length === 0) {
    return <p className="page-x pt-32 text-center text-small text-muted">No photos yet. Add a place with photos in the Studio.</p>;
  }

  return (
    <>
      <EndlessCanvas items={items} label="Travel photos. Scroll or drag to explore; each photo opens its place in the Gallery." />
      <p className="pointer-events-none fixed bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full border border-line bg-nav/90 px-4 py-2 text-caption text-muted backdrop-blur-md">
        Scroll or drag to explore
      </p>
    </>
  );
}
