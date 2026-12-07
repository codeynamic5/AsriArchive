"use client";

import Image from "next/image";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/** Height of the fixed navbar (Tailwind `h-14`). The stage pins just below it. */
const NAV_H = 56;
/** Cards are at most 640px tall, so their width is at most 640 × aspect; on narrow screens they can fill the width. */
const stripSizes = (aspect: number) => `(max-width: 768px) 100vw, ${Math.round(640 * aspect)}px`;
/** Extra scroll distance per photo, in svh. Lower = faster travel. */
const SCROLL_PER_ITEM_SVH = 40;

export interface DepthFadeItem {
  id: string | number;
  alt: string;
  /** width / height */
  aspect: number;
  /** Sanity image URL. Omit during development to render `placeholder` as a colour block. */
  src?: string;
  /** Background colour used while loading and for dev placeholders. */
  placeholder?: string;
}

interface Metrics {
  /** Centre of each card, measured from the track's left edge. */
  centers: number[];
  viewportW: number;
}

interface DepthFadeStripProps {
  items: DepthFadeItem[];
  /** Short name shown in the counter, e.g. the location name. */
  label: string;
  /** Rendered at the top of the pinned stage (back link, metadata, next link). */
  header?: ReactNode;
  onOpen: (index: number) => void;
}

/**
 * Scroll-driven horizontal photo strip (spec §4.5, Decision 12).
 * Scrolling the page moves the row sideways; the photo nearest the centre is
 * sharp and full colour, the rest shrink, desaturate and fade toward the page.
 */
export function DepthFadeStrip(props: DepthFadeStripProps) {
  const reduced = useReducedMotion();
  return reduced ? <StaticStrip {...props} /> : <ScrollStrip {...props} />;
}

/* ─── Scroll-driven version ─────────────────────────────────────────────── */

function ScrollStrip({ items, label, header, onOpen }: DepthFadeStripProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const metrics = useRef<Metrics>({ centers: [], viewportW: 0 });

  const [active, setActive] = useState(0);
  const x = useMotionValue(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: [`start ${NAV_H}px`, "end end"],
  });

  const hintOpacity = useTransform(scrollYProgress, [0, 0.04], [1, 0]);

  /** Progress (0–1) at which card `i` sits in the centre of the stage. */
  const progressFor = useCallback((i: number) => {
    const { centers } = metrics.current;
    const span = centers[centers.length - 1] - centers[0];
    return span > 0 ? (centers[i] - centers[0]) / span : 0;
  }, []);

  const applyProgress = useCallback(
    (p: number) => {
      const { centers, viewportW } = metrics.current;
      if (centers.length === 0) return;
      const first = centers[0];
      const span = centers[centers.length - 1] - first;
      x.set(viewportW / 2 - first - p * span);
    },
    [x],
  );

  useMotionValueEvent(scrollYProgress, "change", applyProgress);

  // Track which card is nearest the centre, for the counter.
  useMotionValueEvent(x, "change", (v) => {
    const { centers, viewportW } = metrics.current;
    let best = 0;
    let bestDist = Infinity;
    centers.forEach((c, i) => {
      const d = Math.abs(v + c - viewportW / 2);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setActive((prev) => (prev === best ? prev : best));
  });

  // Measure card positions; re-measure on resize.
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const measure = () => {
      metrics.current = {
        viewportW: viewport.clientWidth,
        centers: cardRefs.current.map((el) => (el ? el.offsetLeft + el.offsetWidth / 2 : 0)),
      };
      applyProgress(scrollYProgress.get());
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(track);
    return () => ro.disconnect();
  }, [items, applyProgress, scrollYProgress]);

  /** Keyboard focus: scroll the page so the focused card is centred. */
  const scrollCardIntoFocus = useCallback(
    (i: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY - NAV_H;
      const travel = section.offsetHeight - (window.innerHeight - NAV_H);
      window.scrollTo({ top: top + progressFor(i) * travel, behavior: "smooth" });
    },
    [progressFor],
  );

  return (
    <section
      ref={sectionRef}
      aria-label={`${label} photos`}
      className="relative"
      style={{ height: `calc(100svh - ${NAV_H}px + ${(items.length - 1) * SCROLL_PER_ITEM_SVH}svh)` }}
    >
      <div
        ref={viewportRef}
        // overflow-clip (not hidden): a hidden box can still be scrolled by focus(),
        // which would shift the strip on top of our own transform.
        className="sticky flex flex-col overflow-clip"
        style={{ top: NAV_H, height: `calc(100svh - ${NAV_H}px)` }}
      >
        {header}

        <div className="relative flex flex-1 items-center">
          <motion.div ref={trackRef} className="flex items-center gap-6 md:gap-10" style={{ x }}>
            {items.map((item, i) => (
              <StripCard
                key={item.id}
                item={item}
                index={i}
                total={items.length}
                x={x}
                metrics={metrics}
                priority={i === 0}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                onFocus={() => scrollCardIntoFocus(i)}
                onOpen={() => onOpen(i)}
              />
            ))}
          </motion.div>
        </div>

        <div className="relative pb-8 pt-4 text-center">
          <p className="text-small text-ink" aria-live="polite">
            {label}, {active + 1} of {items.length}
          </p>
          <motion.p
            className="mt-1 text-caption text-muted"
            style={{ opacity: hintOpacity }}
            aria-hidden="true"
          >
            Scroll to move through the photos
          </motion.p>
        </div>
      </div>
    </section>
  );
}

interface StripCardProps {
  item: DepthFadeItem;
  index: number;
  total: number;
  x: MotionValue<number>;
  metrics: RefObject<Metrics>;
  priority: boolean;
  ref: (el: HTMLButtonElement | null) => void;
  onFocus: () => void;
  onOpen: () => void;
}

function StripCard({ item, index, total, x, metrics, priority, ref, onFocus, onOpen }: StripCardProps) {
  // 0 = centred, 1 = roughly half a viewport away or more.
  const distance = useTransform(x, (v) => {
    const { centers, viewportW } = metrics.current;
    const c = centers[index];
    if (c === undefined || viewportW === 0) return index === 0 ? 0 : 1;
    return Math.min(1, Math.abs(v + c - viewportW / 2) / (viewportW * 0.5));
  });

  const scale = useTransform(distance, [0, 1], [1, 0.9]);
  const wash = useTransform(distance, [0, 1], [0, 0.6]);
  // Grayscale throughout; blur only on the far half, capped at 3px.
  const filter = useTransform(
    distance,
    (d) => `grayscale(${d}) blur(${Math.max(0, d - 0.5) * 6}px)`,
  );

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onOpen}
      onFocus={onFocus}
      aria-label={`Open photo ${index + 1} of ${total}: ${item.alt}`}
      className="relative shrink-0 cursor-zoom-in overflow-hidden rounded-photo"
      style={{
        height: "clamp(240px, 58svh, 640px)",
        aspectRatio: item.aspect,
        scale,
        filter,
        backgroundColor: item.placeholder,
        willChange: "transform, filter",
      }}
    >
      {item.src && (
        <Image
          src={item.src}
          alt={item.alt}
          fill
          sizes={stripSizes(item.aspect)}
          priority={priority}
          className="object-cover"
        />
      )}
      {/* Fades distant photos toward the page background. */}
      <motion.span aria-hidden="true" className="absolute inset-0 bg-surface" style={{ opacity: wash }} />
    </motion.button>
  );
}

/* ─── Reduced-motion version ────────────────────────────────────────────── */

function StaticStrip({ items, label, header, onOpen }: DepthFadeStripProps) {
  return (
    <section aria-label={`${label} photos`}>
      {header}
      <div className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-[8vw] py-8">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpen(i)}
            aria-label={`Open photo ${i + 1} of ${items.length}: ${item.alt}`}
            className="relative shrink-0 snap-center overflow-hidden rounded-photo"
            style={{ height: "clamp(240px, 58svh, 640px)", aspectRatio: item.aspect, backgroundColor: item.placeholder }}
          >
            {item.src && (
              <Image src={item.src} alt={item.alt} fill sizes={stripSizes(item.aspect)} priority={i === 0} className="object-cover" />
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
