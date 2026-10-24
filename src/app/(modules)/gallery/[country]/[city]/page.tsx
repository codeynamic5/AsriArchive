"use client";

import { use, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { notFound } from "next/navigation";
import useEmblaCarousel from "embla-carousel-react";
import { GALLERY, generatePhotos } from "@/lib/gallery-data";

interface Props {
  params: Promise<{ country: string; city: string }>;
}

export default function GalleryCityPage({ params }: Props) {
  const { country: countrySlug, city: citySlug } = use(params);

  const countryData = GALLERY[countrySlug];
  if (!countryData) notFound();

  const cityIndex = countryData.cities.findIndex((c) => c.slug === citySlug);
  if (cityIndex === -1) notFound();

  const city = countryData.cities[cityIndex];
  const nextCity = countryData.cities[cityIndex + 1] ?? null;
  const photos = generatePhotos(city.photoCount);

  // Viewer state
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  // Embla carousel
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    dragFree: false,
  });

  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi]);

  // Keyboard navigation for viewer
  useEffect(() => {
    if (viewerIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") setViewerIndex((i) => (i !== null ? Math.min(i + 1, photos.length - 1) : null));
      if (e.key === "ArrowLeft")  setViewerIndex((i) => (i !== null ? Math.max(i - 1, 0) : null));
      if (e.key === "Escape")     setViewerIndex(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewerIndex, photos.length]);

  // Lock body scroll when viewer open
  useEffect(() => {
    document.body.style.overflow = viewerIndex !== null ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [viewerIndex]);

  return (
    <div className="min-h-screen bg-surface" role="main">

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-6 pt-8 pb-6">
        {/* Back */}
        <Link
          href={`/gallery/${countrySlug}`}
          className="font-mono text-muted/50 hover:text-ink transition-colors duration-200 focus-visible:outline-none"
          style={{ fontSize: "10px", letterSpacing: "0.14em" }}
        >
          ← Canvas
        </Link>

        {/* Metadata */}
        <div className="hidden md:flex items-center gap-10">
          {[
            { label: "CITY",    value: city.name },
            { label: "COUNTRY", value: countryData.name },
            { label: "YEAR",    value: city.year },
            { label: "PHOTOS",  value: String(city.photoCount) },
          ].map((m) => (
            <div key={m.label} className="text-center">
              <p className="font-mono text-muted/35" style={{ fontSize: "8px", letterSpacing: "0.18em" }}>{m.label}</p>
              <p className="font-body text-ink mt-0.5" style={{ fontSize: "12px" }}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Next city */}
        {nextCity ? (
          <Link
            href={`/gallery/${countrySlug}/${nextCity.slug}`}
            className="font-mono text-muted/50 hover:text-ink transition-colors duration-200 focus-visible:outline-none"
            style={{ fontSize: "10px", letterSpacing: "0.14em" }}
          >
            Next: {nextCity.name} →
          </Link>
        ) : (
          <div />
        )}
      </div>

      {/* ── Embla Carousel ──────────────────────────────────────────────── */}
      <div className="overflow-hidden py-6" ref={emblaRef}>
        <div className="flex gap-4" style={{ paddingLeft: "8vw", paddingRight: "8vw" }}>
          {photos.map((photo, i) => (
            <motion.div
              key={photo.id}
              className="shrink-0 cursor-pointer"
              style={{ width: photo.portrait ? 240 : 340 }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.04, ease: [0.25, 0.46, 0.45, 0.94] }}
              whileHover={{ scale: 1.02, transition: { duration: 0.25 } }}
              onClick={() => { scrollTo(i); setViewerIndex(i); }}
            >
              <div
                className="rounded-lg overflow-hidden shadow-[0_2px_16px_rgba(0,0,0,0.1)]"
                style={{
                  width: "100%",
                  height: photo.portrait ? 340 : 220,
                  backgroundColor: photo.bg,
                }}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Closeup Viewer ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {viewerIndex !== null && (
          <motion.div
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            onClick={() => setViewerIndex(null)}
          >
            {/* Blurred background */}
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: photos[viewerIndex].bg,
                filter: "blur(80px) saturate(0.6)",
                transform: "scale(1.2)",
                opacity: 0.6,
              }}
            />
            <div className="absolute inset-0 bg-white/55" />

            {/* Close button */}
            <button
              onClick={() => setViewerIndex(null)}
              className="absolute top-5 right-6 font-mono text-ink/60 hover:text-ink transition-colors duration-200 z-10"
              style={{ fontSize: "10px", letterSpacing: "0.15em" }}
              aria-label="Close viewer"
            >
              Close ×
            </button>

            {/* Image */}
            <motion.div
              key={viewerIndex}
              className="relative z-10"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="rounded-lg overflow-hidden shadow-[0_8px_48px_rgba(0,0,0,0.18)]"
                style={{
                  width: photos[viewerIndex].portrait ? 400 : 580,
                  height: photos[viewerIndex].portrait ? 560 : 360,
                  backgroundColor: photos[viewerIndex].bg,
                  maxWidth: "90vw",
                  maxHeight: "65vh",
                }}
              />

              {/* Caption + counter */}
              <div className="mt-4 flex items-center justify-between px-1">
                <button
                  onClick={() => setViewerIndex((i) => Math.max((i ?? 0) - 1, 0))}
                  disabled={viewerIndex === 0}
                  className="font-mono text-ink/40 hover:text-ink disabled:opacity-20 transition-colors duration-200"
                  style={{ fontSize: "10px", letterSpacing: "0.1em" }}
                  aria-label="Previous photo"
                >
                  ←
                </button>

                <div className="text-center">
                  {photos[viewerIndex].caption && (
                    <p className="font-body text-ink/70 text-sm mb-1">{photos[viewerIndex].caption}</p>
                  )}
                  <p className="font-mono text-muted/45" style={{ fontSize: "9px", letterSpacing: "0.12em" }}>
                    {city.name} — {viewerIndex + 1}/{photos.length}
                  </p>
                </div>

                <button
                  onClick={() => setViewerIndex((i) => Math.min((i ?? 0) + 1, photos.length - 1))}
                  disabled={viewerIndex === photos.length - 1}
                  className="font-mono text-ink/40 hover:text-ink disabled:opacity-20 transition-colors duration-200"
                  style={{ fontSize: "10px", letterSpacing: "0.1em" }}
                  aria-label="Next photo"
                >
                  →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
