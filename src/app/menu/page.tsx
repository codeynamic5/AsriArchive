"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

interface Section {
  label: string;
  href: string;
  /** Cover photo from Sanity (siteSettings.menuCovers). Without one, the dusty-rose card shows (spec §4.2). */
  cover?: string;
}

const sections: Section[] = [
  { label: "Travels", href: "/travels" },
  { label: "Gallery", href: "/gallery" },
  { label: "Cooking", href: "/cooking" },
  { label: "Asri's Book Club", href: "/book-club" },
];

export default function MenuPage() {
  return (
    <main className="flex min-h-svh flex-col bg-lobby" aria-labelledby="menu-title">
      <motion.h1
        id="menu-title"
        className="page-x pt-8 pb-6 text-center font-display text-3xl font-bold text-ink md:pt-10 md:text-4xl"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        Asri&apos;s Archive
      </motion.h1>

      <motion.ul
        className="page-x mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-4 pb-6 md:grid-cols-2 md:grid-rows-2 md:gap-5 md:pb-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
      >
        {sections.map((s) => (
          <li key={s.href} className="min-h-40">
            <Link
              href={s.href}
              className="group relative flex h-full items-center justify-center overflow-hidden rounded-card border border-card-border/60 bg-card shadow-card transition-[box-shadow,translate] duration-300 ease-out-soft hover:-translate-y-1 hover:shadow-card-hover"
            >
              {s.cover && (
                <>
                  <Image
                    src={s.cover}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03]"
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                </>
              )}
              <span
                className={`relative font-display text-heading font-bold ${s.cover ? "text-white" : "text-ink"}`}
              >
                {s.label}
              </span>
            </Link>
          </li>
        ))}
      </motion.ul>
    </main>
  );
}
