"use client";

import NextImage, { type ImageLoaderProps, type ImageProps } from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { art, contact, filmRows, photos, type Film, type Still } from "../data/portfolio";
import styles from "./portfolio.module.css";

type Open = { set: Still[]; index: number };
type OnOpen = (open: Open) => void;

const ratioStyle = (ratio: number) => ({ "--r": ratio }) as CSSProperties;
/** Two ready-made sizes, so nothing is resized while a visitor waits. Every webp needs a copy, 828px wide, in /portfolio-page/small. */
const loader = ({ src, width }: ImageLoaderProps) => (width <= 828 ? src.replace("/portfolio-page/", "/portfolio-page/small/") : src);
const Image = ({ alt, ...props }: ImageProps) => <NextImage {...props} alt={alt} loader={props.unoptimized ? undefined : loader} />;

/** A silent looping video. The still shows straight away; the video downloads only once it is on screen, and pauses off screen. */
function Loop({ name, first }: { name: "clouds" | "wall"; first?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = video.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return element.pause();
      if (!element.src) element.src = `/portfolio-page/video/${name}${window.innerWidth <= 700 ? "-small" : ""}.mp4`;
      element.muted = true;
      element.play().catch(() => {}); // Some phones block autoplay in low power mode. The still stays in place.
    }, { rootMargin: "200px" });
    watch.observe(element);
    return () => watch.disconnect();
  }, [name]);

  return (
    <div className={styles.loop} aria-hidden="true">
      <Image src={`/portfolio-page/${name}.webp`} alt="" fill sizes="100vw" priority={first} decoding={first ? "sync" : "async"} />
      <video ref={video} muted loop playsInline preload="none" tabIndex={-1} onPlaying={(event) => { event.currentTarget.dataset.playing = "true"; }} />
    </div>
  );
}

function FilmCard({ film, wide }: { film: Film; wide: boolean }) {
  return (
    <a className={styles.item} style={ratioStyle(film.ratio)} href={film.drive} target="_blank" rel="noreferrer">
      <span className={styles.frame}>
        <Image src={film.poster} alt="" fill sizes={wide ? "100vw" : "(max-width: 700px) 100vw, 55vw"} />
        <svg className={styles.play} viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" /><path d="M19.5 15.5v17l14-8.5z" /></svg>
      </span>
      <span className={styles.caption}>
        <span className={styles.title}><span className={styles.srOnly}>Watch </span>{film.title}<span className={styles.srOnly}> on Google Drive (opens in a new tab)</span></span>
        <span className={styles.note}>{film.note}</span>
      </span>
    </a>
  );
}

type Spread = { widths: [wide: number, landscape: number, upright: number]; gap: number; step: number; edge: number };
/** Measured in hundredths of the screen width. A smaller step brings more images on screen at once. */
const desktop: Spread = { widths: [51, 40, 28], gap: 4, step: 14, edge: 7 };
const phone: Spread = { widths: [91, 78, 58], gap: 8, step: 38, edge: 4 };

/** Hand-placed art, one [left, width] per piece in order, so it never settles into columns. */
type Spot = [left: number, width: number];
const artDesktop: Spot[] = [
  [9, 26], [47, 43], [31, 21], [66, 27], [8, 48], [61, 30], [24, 45], [74, 20], [10, 24],
  [41, 40], [63, 28], [29, 25], [52, 42], [7, 36], [59, 24], [22, 42], [50, 43],
];
const artPhone: Spot[] = [
  [5, 58], [13, 83], [44, 46], [10, 60], [6, 88], [36, 56], [4, 88], [26, 48], [42, 54],
  [8, 80], [30, 60], [6, 58], [12, 84], [4, 72], [42, 52], [14, 80], [5, 86],
];

/** Scatters images down the page without overlaps: each takes the emptiest spot that is away from the one before it. */
function scatter(set: Still[], { widths, gap, step, edge }: Spread, hand?: Spot[]) {
  const placed: { x: number; y: number; w: number; end: number }[] = [];
  set.forEach((still, index) => {
    const ratio = still.w / still.h;
    const w = hand?.[index]?.[1] ?? widths[ratio > 2 ? 0 : ratio > 1.2 ? 1 : 2];
    const last = placed[index - 1];
    const spots = [0, 0.22, 0.45, 0.7, 1].map((spot) => {
      const drift = (((index * 7) % 5) / 5) * 0.12;
      const x = hand?.[index]?.[0] ?? edge + (100 - 2 * edge - w) * Math.abs(spot - drift);
      const above = placed.filter((other) => other.x < x + w + 1.5 && x < other.x + other.w + 1.5).map((other) => other.end + gap);
      const y = Math.max(0, ...above, last ? last.y + step : 0);
      const near = last ? Math.max(0, 45 - Math.abs(x + w / 2 - last.x - last.w / 2)) * 0.35 : 0;
      return { x, y, w, end: y + w / ratio, cost: y + near };
    });
    placed.push(spots.reduce((best, spot) => (spot.cost < best.cost ? spot : best)));
  });
  return { placed, height: Math.max(...placed.map((item) => item.end)) };
}

/** A line of words holds still while the images rise over it. */
function Drift({ id, word, rest, count, set, hand, onOpen }: { id: string; word: string; rest: string; count: string; set: Still[]; hand?: { desktop: Spot[]; phone: Spot[] }; onOpen: OnOpen }) {
  const large = scatter(set, desktop, hand?.desktop);
  const small = scatter(set, phone, hand?.phone);
  return (
    <section id={id} className={styles.drift} aria-labelledby={`${id}-title`}>
      <div className={styles.words}>
        <h2 id={`${id}-title`}>{word} <span>{rest}</span></h2>
        <p>{count}</p>
      </div>
      <div className={styles.pieces} style={{ "--tall": large.height.toFixed(2), "--tall-s": small.height.toFixed(2) } as CSSProperties}>
        {set.map((still, index) => {
          const [a, b] = [large.placed[index], small.placed[index]];
          const place = {
            "--r": still.w / still.h,
            "--x": a.x.toFixed(2), "--y": a.y.toFixed(2), "--w": a.w,
            "--x-s": b.x.toFixed(2), "--y-s": b.y.toFixed(2), "--w-s": b.w,
            "--depth": [0.4, 1.6, 0.9, 2.2, 0.6][index % 5],
            "--tilt": still.print ? `${[-2, 1.4, 2.2, -1.2][index % 4]}deg` : "0deg",
          } as CSSProperties;
          return (
            <button key={still.src} type="button" className={styles.piece} data-print={still.print} style={place} aria-label={`View larger: ${still.alt}`} onClick={() => onOpen({ set, index })}>
              <Image src={still.src} alt="" fill sizes={`(max-width: 700px) ${b.w}vw, ${a.w}vw`} />
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Viewer({ open, setOpen }: { open: Open | null; setOpen: (open: Open | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open && dialog.current?.open) dialog.current.close();
  }, [open]);

  const step = useCallback((by: number) => {
    if (open) setOpen({ ...open, index: (open.index + by + open.set.length) % open.set.length });
  }, [open, setOpen]);

  const still = open?.set[open.index];

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label={still?.alt ?? "Viewer"}
      onClose={() => setOpen(null)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") step(1);
        if (event.key === "ArrowLeft") step(-1);
      }}
    >
      {open && still && (
        <>
          <div className={styles.stage} onClick={() => setOpen(null)}>
            <Image key={still.src} src={still.src} alt={still.alt} width={still.w} height={still.h} sizes="100vw" />
          </div>
          <div className={styles.viewerBar}>
            <p>{open.index + 1} of {open.set.length}</p>
            <button type="button" onClick={() => step(-1)}>Previous</button>
            <button type="button" onClick={() => step(1)}>Next</button>
            <button type="button" onClick={() => setOpen(null)}>Close</button>
          </div>
        </>
      )}
    </dialog>
  );
}

export default function Portfolio() {
  const [open, setOpen] = useState<Open | null>(null);

  return (
    <div id="top" className={styles.site}>
      <header className={styles.header}>
        <nav aria-label="Portfolio">
          <a href="#film">Film</a>
          <a href="#photography">Photography</a>
          <a href="#art">Art</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="name">
          <Loop name="clouds" first />
          <div className={styles.nameRow}>
            <div>
              <h1 id="name">Sujal Nepal</h1>
              <p className={styles.role}>Creative Engineer and Cinematographer</p>
            </div>
            <div className={styles.links}>
              <a href={contact.instagram} target="_blank" rel="noreferrer" aria-label={`Instagram ${contact.handle}`} title={contact.handle}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5.5" /><circle cx="12" cy="12" r="4.6" /><circle className={styles.dot} cx="17.4" cy="6.6" r="1.4" /></svg>
              </a>
              <a href={contact.site} target="_blank" rel="noreferrer" aria-label="meowkun.art website" title="meowkun.art">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><ellipse cx="12" cy="12" rx="4.4" ry="10" /><path d="M2.6 8.6h18.8M2.6 15.4h18.8" /></svg>
              </a>
            </div>
          </div>
        </section>

        <section id="film" className={styles.section} aria-labelledby="film-title">
          <h2 id="film-title">Film</h2>
          <div className={`${styles.rows} ${styles.filmRows}`}>
            {filmRows.map((row) => (
              <div key={row[0].drive} className={styles.row}>{row.map((film) => <FilmCard key={film.drive} film={film} wide={row.length === 1} />)}</div>
            ))}
          </div>
        </section>

        <Drift id="photography" word="Seen" rest="along the way" count={`${photos.length} photographs`} set={photos} onOpen={setOpen} />
        <Drift id="art" word="Drawn" rest="by hand" count={`${art.length} pieces of art`} set={art} hand={{ desktop: artDesktop, phone: artPhone }} onOpen={setOpen} />
      </main>

      <footer id="contact" className={styles.contact}>
        <Loop name="wall" />
        <div className={styles.contactCard}>
          <h2>Always curious.<br />Always creating.</h2>
          <a className={styles.email} href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.instagram} target="_blank" rel="noreferrer">Instagram {contact.handle}</a>
        </div>
      </footer>

      <Viewer open={open} setOpen={setOpen} />
    </div>
  );
}
