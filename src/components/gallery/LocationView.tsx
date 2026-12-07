"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { DepthFadeStrip, type DepthFadeItem } from "@/components/gallery/DepthFadeStrip";
import type { LocationPage } from "@/lib/content";

/** Size of the viewer's photo frame. The photo fits inside it; the controls below never move. */
const FRAME_W = "min(90vw, 760px)";
const FRAME_H = "min(560px, 65vh)";

/** Location page body: the scroll-driven strip plus the close-up viewer (spec §4.5). */
export default function LocationView({ location }: { location: LocationPage }) {
  const { photos, country, next } = location;
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const items: DepthFadeItem[] = photos.map((p) => ({
    id: p.id,
    alt: p.alt,
    aspect: p.aspect,
    src: p.src,
    placeholder: p.placeholder,
  }));

  // Keyboard navigation for the viewer
  useEffect(() => {
    if (viewerIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") setViewerIndex((i) => (i !== null ? Math.min(i + 1, photos.length - 1) : null));
      if (e.key === "ArrowLeft") setViewerIndex((i) => (i !== null ? Math.max(i - 1, 0) : null));
      if (e.key === "Escape") setViewerIndex(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewerIndex, photos.length]);

  // Lock body scroll while the viewer is open
  useEffect(() => {
    document.body.style.overflow = viewerIndex !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [viewerIndex]);

  const header = (
    <div className="page-x grid grid-cols-[1fr_auto_1fr] items-center gap-4 pt-6 pb-2 md:pt-8">
      <Link
        href={`/gallery/${country.slug}`}
        className="inline-flex min-h-11 items-center gap-1.5 justify-self-start text-small text-muted transition-colors hover:text-ink"
      >
        <span aria-hidden="true">←</span> {country.name}
      </Link>

      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-ink md:text-4xl">{location.name}</h1>
        <p className="mt-1 text-caption text-muted">
          {country.name}
          {location.year && `, ${location.year}`}
        </p>
      </div>

      {next ? (
        <Link
          href={`/gallery/${country.slug}/${next.slug}`}
          className="inline-flex min-h-11 items-center gap-1.5 justify-self-end text-right text-small text-muted transition-colors hover:text-ink"
        >
          <span className="hidden sm:inline">Next:</span> {next.name} <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span />
      )}
    </div>
  );

  if (photos.length === 0) {
    return (
      <div className="bg-surface pb-24">
        {header}
        <p className="page-x mt-16 text-center text-small text-muted">No photos here yet.</p>
      </div>
    );
  }

  const current = viewerIndex !== null ? photos[viewerIndex] : null;

  return (
    <div className="bg-surface">
      <DepthFadeStrip items={items} label={location.name} onOpen={setViewerIndex} header={header} />

      {/* ── Close-up viewer ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {current && viewerIndex !== null && (
          <motion.div
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            onClick={() => setViewerIndex(null)}
          >
            {/* Blurred background in the photo's own colour */}
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: current.placeholder,
                filter: "blur(80px) saturate(0.6)",
                transform: "scale(1.2)",
                opacity: 0.6,
              }}
            />
            <div className="absolute inset-0 bg-white/55" />

            <button
              onClick={() => setViewerIndex(null)}
              className="absolute top-4 right-4 z-10 inline-flex min-h-11 items-center rounded-full px-4 text-small text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink md:top-6 md:right-6"
              aria-label="Close viewer"
            >
              Close ×
            </button>

            {/* Fixed frame: the photo changes size inside it, the arrows and caption never move. */}
            <div className="relative z-10 flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-center" style={{ width: FRAME_W, height: FRAME_H }}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    className="relative overflow-hidden rounded-photo shadow-card-hover"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                    style={{
                      // As large as fits the frame at the photo's own proportions.
                      width: `min(${FRAME_W}, calc(${FRAME_H} * ${current.aspect}))`,
                      aspectRatio: current.aspect,
                      backgroundColor: current.placeholder,
                    }}
                  >
                    {current.src && (
                      <Image src={current.src} alt={current.alt} fill sizes="760px" priority className="object-cover" />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Caption + counter, in a fixed-width row so the arrows stay put */}
              <div className="mt-3 grid grid-cols-[2.75rem_1fr_2.75rem] items-start gap-4" style={{ width: FRAME_W }}>
                <button
                  onClick={() => setViewerIndex((i) => Math.max((i ?? 0) - 1, 0))}
                  disabled={viewerIndex === 0}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-lg text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink disabled:pointer-events-none disabled:opacity-25"
                  aria-label="Previous photo"
                >
                  ←
                </button>

                <div className="flex min-h-11 flex-col justify-center text-center">
                  {current.caption && <p className="mb-1 text-small text-ink/80">{current.caption}</p>}
                  <p className="text-caption text-muted">
                    {location.name}, {viewerIndex + 1} of {photos.length}
                  </p>
                </div>

                <button
                  onClick={() => setViewerIndex((i) => Math.min((i ?? 0) + 1, photos.length - 1))}
                  disabled={viewerIndex === photos.length - 1}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-lg text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink disabled:pointer-events-none disabled:opacity-25"
                  aria-label="Next photo"
                >
                  →
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
