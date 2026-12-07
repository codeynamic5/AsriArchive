"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/**
 * Travels canvas (spec §4.3): an endless, gallery-like wall of photos.
 * Photos keep their own proportions at mixed sizes with square corners, scattered
 * with generous white space. The layout is one "tile" repeated 3×3; when the view
 * drifts out of the middle tile it jumps back by one tile, which is invisible
 * because the tiles are identical, so the wall never ends.
 */

export interface CanvasItem {
  key: string;
  href: string;
  place: string;
  country: string;
  alt: string;
  /** width / height of the photo */
  aspect: number;
  /** Sanity image URL. Omit during development to render `placeholder` as a colour block. */
  src?: string;
  placeholder?: string;
}

interface Placed {
  item: CanvasItem;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Layout {
  placed: Placed[];
  tileW: number;
  tileH: number;
}

/* ─── Layout ────────────────────────────────────────────────────────────── */

const BAND_W = 1400; // one column band at desktop scale
const BANDS = 2; // side-by-side bands per tile, so horizontal repeats are far apart
const ROW_GAP = 56; // space between rows
const EDGE = 40; // breathing room at the top of each band
/** Space between the two photos of a pair, as a fraction of the band: 3–6%. */
const PAIR_GAP_MIN = 0.03;
const PAIR_GAP_SPREAD = 0.03;

// Width pairs (fractions of a band) for two-photo rows: always unequal or spaced, like a hung wall.
const PAIRS: [number, number][] = [
  [0.4, 0.52],
  [0.52, 0.38],
  [0.45, 0.45],
  [0.36, 0.54],
  [0.5, 0.4],
];
/** Margin inside each band (fraction of the band), so photos in neighbouring bands never touch. */
const BAND_INSET = 0.02;

/** Small seeded random, so the layout is identical on every visit. */
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Portraits get narrower so a tall photo doesn't tower over its row. */
const widthFor = (fraction: number, aspect: number) => fraction * (aspect < 1 ? 0.72 : 1);

function buildLayout(items: CanvasItem[], scale: number): Layout {
  const rand = seeded(20261206);
  const bandW = BAND_W * scale;
  const bands: Placed[][] = Array.from({ length: BANDS }, () => []);
  const heights = Array.from({ length: BANDS }, () => EDGE * scale);

  // Deal photos to bands in turn, then lay each band out as rows of one or two photos.
  const queues: CanvasItem[][] = Array.from({ length: BANDS }, () => []);
  items.forEach((item, i) => queues[i % BANDS].push(item));

  queues.forEach((queue, b) => {
    const x0 = b * bandW + BAND_INSET * bandW;
    const innerW = bandW * (1 - 2 * BAND_INSET);
    let i = 0;
    while (i < queue.length) {
      const solo = queue.length - i === 1 || rand() < 0.2;
      if (solo) {
        const item = queue[i++];
        const fw = widthFor(0.55 + rand() * 0.2, item.aspect);
        const w = fw * innerW;
        const h = w / item.aspect;
        // Off-centre, but kept away from the far edges so it stays close to its neighbours.
        bands[b].push({ item, x: x0 + (1 - fw) * (0.2 + rand() * 0.6) * innerW, y: heights[b], w, h });
        heights[b] += h + ROW_GAP * scale;
      } else {
        const [a, c] = [queue[i++], queue[i++]];
        const [pa, pc] = PAIRS[Math.floor(rand() * PAIRS.length)];
        const fa = widthFor(pa, a.aspect);
        const fc = widthFor(pc, c.aspect);
        // The pair sits together with a small gap; the leftover space goes to either side of it.
        const gap = PAIR_GAP_MIN + rand() * PAIR_GAP_SPREAD;
        const xa = Math.max(0, 1 - fa - fc - gap) * rand();
        const xc = xa + fa + gap;
        const wa = fa * innerW;
        const wc = fc * innerW;
        const ha = wa / a.aspect;
        const hc = wc / c.aspect;
        const rowH = Math.max(ha, hc);
        // The shorter photo sits somewhere within the row's height, not top-aligned.
        bands[b].push({ item: a, x: x0 + xa * innerW, y: heights[b] + (rowH - ha) * rand(), w: wa, h: ha });
        bands[b].push({ item: c, x: x0 + xc * innerW, y: heights[b] + (rowH - hc) * rand(), w: wc, h: hc });
        heights[b] += rowH + ROW_GAP * scale;
      }
    }
  });

  return { placed: bands.flat(), tileW: BANDS * bandW, tileH: Math.max(...heights) };
}

/* ─── Component ─────────────────────────────────────────────────────────── */

export default function EndlessCanvas({ items, label }: { items: CanvasItem[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  const keyboardFocus = useRef(false); // pause wrapping while tabbing, so the focused photo stays on screen
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);

  // Lightbox: the photo that is open, and the wall photo that opened it (focus returns there on close).
  const [open, setOpen] = useState<CanvasItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog || dialog.open) return;
    dialog.showModal();
    // showModal() focuses the first link; start on Close instead so Enter never navigates away by accident.
    closeRef.current?.focus();
  }, [open]);

  const closeLightbox = () => dialogRef.current?.close();

  // Scale the wall with the viewport: full size from 1440px wide, half size on phones.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, Math.max(0.5, el.clientWidth / 1440)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(() => (scale ? buildLayout(items, scale) : null), [items, scale]);

  // Start in the middle tile, centred horizontally.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !layout) return;
    el.scrollTo({ left: layout.tileW + (layout.tileW - el.clientWidth) / 2, top: layout.tileH, behavior: "instant" });
  }, [layout]);

  /** Keep the view inside the middle tile by jumping one tile when it drifts out. */
  const wrap = useCallback(() => {
    const el = ref.current;
    if (!el || !layout || keyboardFocus.current) return;
    const { tileW, tileH } = layout;
    let dx = 0;
    let dy = 0;
    if (el.scrollLeft < tileW * 0.5) dx = tileW;
    else if (el.scrollLeft > tileW * 1.5) dx = -tileW;
    if (el.scrollTop < tileH * 0.5) dy = tileH;
    else if (el.scrollTop > tileH * 1.5) dy = -tileH;
    if (!dx && !dy) return;
    el.scrollTo({ left: el.scrollLeft + dx, top: el.scrollTop + dy, behavior: "instant" });
    if (drag.current) {
      drag.current.left += dx;
      drag.current.top += dy;
    }
  }, [layout]);

  // Mouse drag to pan (touch and trackpads already pan natively).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const resumeWrapping = () => {
      keyboardFocus.current = false;
    };
    const onDown = (e: PointerEvent) => {
      resumeWrapping();
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false };
    };
    const onMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.moved && Math.abs(dx) + Math.abs(dy) > 5) {
        d.moved = true;
        el.dataset.dragging = "";
      }
      if (d.moved) el.scrollTo({ left: d.left - dx, top: d.top - dy, behavior: "instant" });
    };
    const onUp = () => {
      const d = drag.current;
      drag.current = null;
      delete el.dataset.dragging;
      // A drag that ends on a photo must not open it.
      if (d?.moved) {
        const swallow = (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation(); // also stops the photo's own click handler (the lightbox)
        };
        el.addEventListener("click", swallow, { capture: true, once: true });
        // If the release produced no click (e.g. it ended off the wall), don't eat the next real click.
        setTimeout(() => el.removeEventListener("click", swallow, { capture: true }), 0);
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("wheel", resumeWrapping, { passive: true });
    el.addEventListener("touchstart", resumeWrapping, { passive: true });
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("wheel", resumeWrapping);
      el.removeEventListener("touchstart", resumeWrapping);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <>
    <div
      ref={ref}
      onScroll={wrap}
      tabIndex={0}
      role="region"
      aria-label={label}
      className="scrollbar-none h-[calc(100svh-3.5rem)] w-full cursor-grab overflow-scroll overscroll-none bg-surface select-none data-dragging:cursor-grabbing focus-visible:outline-offset-[-4px]"
    >
      {layout && (
        <div
          className="relative animate-[canvas-in_700ms_ease-out_both]"
          style={{ width: layout.tileW * 3, height: layout.tileH * 3 }}
        >
          {[0, 1, 2].flatMap((ty) =>
            [0, 1, 2].map((tx) => {
              // Only the middle tile is reachable by keyboard and screen readers; the
              // other eight are visual copies (still clickable with a mouse or finger).
              const copy = !(tx === 1 && ty === 1);
              return layout.placed.map((p) => (
                <Link
                  key={`${tx}-${ty}-${p.item.key}`}
                  href={p.item.href}
                  draggable={false}
                  tabIndex={copy ? -1 : undefined}
                  aria-hidden={copy || undefined}
                  aria-label={copy ? undefined : `${p.item.place}, ${p.item.country}`}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(":focus-visible")) keyboardFocus.current = true;
                  }}
                  onClick={(e) => {
                    // Plain clicks open the lightbox; cmd/ctrl/shift/middle clicks keep normal link behaviour.
                    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    trigger.current = e.currentTarget;
                    setOpen(p.item);
                  }}
                  className="group absolute block"
                  style={{ left: tx * layout.tileW + p.x, top: ty * layout.tileH + p.y, width: p.w }}
                >
                  <div className="relative" style={{ height: p.h, backgroundColor: p.item.placeholder }}>
                    {p.item.src && (
                      <Image
                        src={p.item.src}
                        alt={copy ? "" : p.item.alt}
                        fill
                        sizes={`${Math.round(p.w)}px`}
                        draggable={false}
                        className="object-cover"
                      />
                    )}
                  </div>
                  {/* Caption: revealed on hover/focus where hover exists, always shown on touch screens. */}
                  <div className="mt-2 flex items-baseline justify-between gap-3 text-caption transition-opacity duration-200 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="text-ink">{p.item.place}</span>
                    <span className="text-muted">{p.item.country}</span>
                  </div>
                </Link>
              ));
            }),
          )}
        </div>
      )}
    </div>

    {/* Lightbox (spec §4.3): the photo large, the wall faded to near-white behind it.
        Native <dialog>: showModal() makes the page behind inert, traps focus, and closes on Esc. */}
    <dialog
      ref={dialogRef}
      aria-label={open ? `${open.place}, ${open.country}` : undefined}
      onClose={() => {
        setOpen(null);
        trigger.current?.focus({ preventScroll: true });
      }}
      className="lightbox fixed inset-0 m-0 h-svh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-surface/90 backdrop:backdrop-blur-[2px]"
    >
      {open && (
        <div
          className="page-x flex h-full w-full flex-col items-center justify-center py-16"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox(); // click on the faded wall closes
          }}
        >
          <figure className="lightbox-figure flex flex-col items-stretch">
            <div
              className="relative shadow-[0_24px_60px_-30px_rgb(51_51_51/0.45)]"
              style={{
                aspectRatio: open.aspect,
                width: `min(88vw, calc((100svh - 11rem) * ${open.aspect}), 1400px)`,
                backgroundColor: open.placeholder,
              }}
            >
              {open.src && (
                <Image src={open.src} alt={open.alt} fill sizes="88vw" priority className="object-contain" />
              )}
            </div>
            <figcaption className="mt-4 flex items-baseline justify-between gap-6 text-small">
              <span>
                <span className="text-ink">{open.place}</span>
                <span className="text-muted">, {open.country}</span>
              </span>
              <Link
                href={open.href}
                className="inline-flex min-h-11 items-center text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
              >
                Open {open.place} in the Gallery
              </Link>
            </figcaption>
          </figure>

          <button
            ref={closeRef}
            type="button"
            onClick={closeLightbox}
            className="absolute top-3 right-3 inline-flex min-h-11 items-center rounded-full px-4 text-small text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink md:top-5 md:right-5"
          >
            Close
          </button>
        </div>
      )}
    </dialog>
    </>
  );
}
