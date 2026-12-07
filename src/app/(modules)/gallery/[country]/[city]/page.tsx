import { notFound } from "next/navigation";
import LocationView from "@/components/gallery/LocationView";
import { getLocation, getLocationParams } from "@/lib/content";

interface Props {
  params: Promise<{ country: string; city: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  return getLocationParams();
}

export default async function GalleryLocationPage({ params }: Props) {
  const { country, city } = await params;
  const location = await getLocation(country, city);
  if (!location) notFound();
  return <LocationView location={location} />;
}
