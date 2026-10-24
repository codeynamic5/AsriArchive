"use client";

import { use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { notFound } from "next/navigation";
import { GALLERY } from "@/lib/gallery-data";

interface Props {
  params: Promise<{ country: string }>;
}

export default function GalleryCountryPage({ params }: Props) {
  const { country: slug } = use(params);
  const data = GALLERY[slug];
  if (!data) notFound();

  return (
    <div
      className="min-h-screen bg-surface flex flex-col items-center pt-16 pb-24 px-8"
      role="main"
    >
      {/* Back */}
      <div className="w-full max-w-3xl mb-10">
        <Link
          href="/gallery"
          className="font-mono text-muted/50 hover:text-ink transition-colors duration-200 focus-visible:outline-none"
          style={{ fontSize: "10px", letterSpacing: "0.18em" }}
        >
          ← Gallery
        </Link>
      </div>

      {/* Heading */}
      <motion.h1
        className="font-display font-black text-ink text-center mb-16"
        style={{ fontSize: "clamp(36px, 6vw, 64px)" }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {data.name}
      </motion.h1>

      {/* City cards */}
      <div className="flex flex-wrap justify-center gap-6">
        {data.cities.map((city, i) => (
          <motion.div
            key={city.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 + i * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Link
              href={`/gallery/${slug}/${city.slug}`}
              className="
                block bg-white rounded-xl overflow-hidden
                shadow-[0_2px_16px_rgba(0,0,0,0.09)]
                hover:shadow-[0_4px_28px_rgba(0,0,0,0.15)]
                transition-shadow duration-300
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-ink/30 focus-visible:rounded-xl
              "
              style={{ width: 210 }}
            >
              {/* Photo placeholder */}
              <div style={{ width: 210, height: 155, backgroundColor: city.coverBg }} />

              {/* Label */}
              <div className="px-4 py-3">
                <p className="font-body text-ink text-center" style={{ fontSize: "13px" }}>
                  {city.name}
                </p>
                <p className="font-mono text-muted/45 text-center mt-0.5" style={{ fontSize: "9px", letterSpacing: "0.08em" }}>
                  {city.photoCount} photos · {city.year}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
