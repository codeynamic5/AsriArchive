"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GALLERY } from "@/lib/gallery-data";

const COUNTRIES = Object.entries(GALLERY).map(([slug, d]) => ({ slug, name: d.name }));

export default function GalleryPage() {
  return (
    <div
      className="min-h-screen bg-surface flex flex-col items-center pt-16 pb-24 px-8"
      role="main"
    >
      <motion.h1
        className="font-display font-black text-ink text-center mb-20"
        style={{ fontSize: "clamp(32px, 5vw, 56px)" }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        Gallery of Places
      </motion.h1>

      <div className="grid grid-cols-3 gap-x-16 gap-y-14 w-full max-w-2xl">
        {COUNTRIES.map((c, i) => (
          <motion.div
            key={c.slug}
            className="flex justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.08 + i * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Link
              href={`/gallery/${c.slug}`}
              className="
                font-display font-black text-ink text-center leading-tight
                hover:opacity-50 transition-opacity duration-200
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-ink/40 focus-visible:rounded-sm
              "
              style={{ fontSize: "clamp(22px, 3vw, 40px)" }}
            >
              {c.name}
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
