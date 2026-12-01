'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

type Clip = { src: string; poster: string };

/**
 * The pool the hero rotates through. Every clip is 1600x900, silent, and dark
 * with a bright subject, so the headline sits on roughly the same tonal ground
 * whichever one is playing. Sources and licensing are in IMAGE_SOURCES.md.
 */
const CLIPS: Clip[] = [
  { src: '/video/hero-terminal.mp4', poster: '/video/hero-terminal-poster.jpg' },
  { src: '/video/hero-code-editor.mp4', poster: '/video/hero-code-editor-poster.jpg' },
  { src: '/video/hero-code-typing.mp4', poster: '/video/hero-code-typing-poster.jpg' },
  { src: '/video/hero-code-js.mp4', poster: '/video/hero-code-js-poster.jpg' },
  { src: '/video/hero-workspace.mp4', poster: '/video/hero-workspace-poster.jpg' },
  { src: '/video/hero-network-mesh.mp4', poster: '/video/hero-network-mesh-poster.jpg' },
  { src: '/video/hero-network-nodes.mp4', poster: '/video/hero-network-nodes-poster.jpg' },
  { src: '/video/hero-processor.mp4', poster: '/video/hero-processor-poster.jpg' },
  { src: '/video/hero-server.mp4', poster: '/video/hero-server-poster.jpg' },
  { src: '/video/hero-cpu.mp4', poster: '/video/hero-cpu-poster.jpg' },
  { src: '/video/hero-cables.mp4', poster: '/video/hero-cables-poster.jpg' },
];

/** Crossfade length, and how early the outgoing clip starts handing over. */
const FADE_MS = 1400;
/** How long before the end the next clip is mounted and started. */
const PRELOAD_S = 3;

/** Remembers which clip opened last time, so the next visit opens on another. */
const LAST_OPENER_KEY = 'maxora-hero-opener';

/** Fisher-Yates, so each visit walks the pool in its own order with no repeats. */
function shuffled<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * A shuffled run that never opens on the clip the last one opened with.
 *
 * Shuffling alone already varies the opener, but a fair draw out of eleven
 * still repeats about one refresh in eleven, which is exactly often enough to
 * look broken. Remembering the previous opener and swapping it out of first
 * place makes a repeat impossible; the clip stays in the run, just not first.
 * Storage is best-effort - private mode throws, and a random order is a fine
 * answer when it does.
 */
function runOrder(): Clip[] {
  const picks = shuffled(CLIPS);
  let previous: string | null = null;
  try {
    previous = window.localStorage.getItem(LAST_OPENER_KEY);
  } catch {
    previous = null;
  }
  if (previous && picks.length > 1 && picks[0].src === previous) {
    const swap = 1 + Math.floor(Math.random() * (picks.length - 1));
    [picks[0], picks[swap]] = [picks[swap], picks[0]];
  }
  try {
    window.localStorage.setItem(LAST_OPENER_KEY, picks[0].src);
  } catch {
    // Nothing to do: the next visit just draws freely.
  }
  return picks;
}

/**
 * Ambient footage behind the hero headline. Plays a clip end to end, dissolves
 * into the next one, and keeps going for as long as the page is open, in an
 * order shuffled per visit.
 *
 * Two <video> layers alternate. The next clip is mounted and already playing
 * underneath at zero opacity before the current one runs out, so the handover
 * is a pure opacity dissolve with no stall on the seam. Three details make it
 * pass unnoticed:
 *
 * - The swap is armed shortly *before* the end, not on `ended`. Swapping on
 *   `ended` would hold the last frame frozen for the length of the fade.
 * - Only the incoming layer animates, on top, from 0 to 1. The outgoing one
 *   stays fully opaque underneath until it is dropped. Fading both at once
 *   would let the page background show through the middle of the dissolve and
 *   read as a dip.
 * - The outgoing layer is released a beat after the fade, never during it; a
 *   src swap mid-dissolve would blank it.
 *
 * Nothing renders until the first draw lands, after mount. Every page here is
 * statically generated, so a clip chosen during render would be whichever one
 * came up on the build machine, baked into the HTML, and would not match what
 * the client picked, which is a hydration mismatch. The layer is decorative and
 * sits behind two scrims, so arriving a frame late costs nothing.
 *
 * Under `prefers-reduced-motion` or Save-Data no <video> is mounted at all:
 * nothing rotates, the poster frame stands in, and the clips are never
 * downloaded.
 *
 * Everything is scrimmed in `HeroBackground`; this component only supplies the
 * imagery.
 */
export function HeroVideo() {
  const reduceMotion = useReducedMotion();
  const [order, setOrder] = useState<Clip[] | null>(null);
  const [saveData, setSaveData] = useState(false);
  // What each layer holds. The slot not in play is null between handovers, so
  // a clip is never fetched before it is nearly needed.
  const [layers, setLayers] = useState<[Clip | null, Clip | null]>([null, null]);
  const [active, setActive] = useState(0);
  // The slot that is warming up out of sight. The only one held at zero opacity.
  const [pending, setPending] = useState<number | null>(null);
  const [firstFrame, setFirstFrame] = useState(false);

  // False once the hero is scrolled past or the tab goes to the background.
  // A rotation nobody can see still downloads a clip a minute, which is the
  // single cheapest thing to stop: most visitors scroll off the hero within
  // seconds and never look at it again.
  const [watching, setWatching] = useState(true);

  const stepRef = useRef(0);
  const swappingRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([null, null]);

  useEffect(() => {
    const picks = runOrder();
    setOrder(picks);
    setLayers([picks[0], null]);
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) setSaveData(true);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onVisibility = () => setWatching(!document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => setWatching(entry.isIntersecting && !document.hidden),
      // Any sliver on screen counts; this is about the hero being gone, not
      // about how much of it shows.
      { threshold: 0 },
    );
    observer.observe(el);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [order]);

  // Pause where it stands when the hero leaves, pick up again when it returns.
  useEffect(() => {
    videoRefs.current.forEach((el) => {
      if (!el) return;
      if (watching) {
        const attempt = el.play();
        if (attempt) attempt.catch(() => {});
      } else {
        el.pause();
      }
    });
  }, [watching, layers]);

  const motionOk = order !== null && !reduceMotion && !saveData;

  const release = useCallback((slot: number) => {
    window.setTimeout(() => {
      setLayers((prev) => {
        const copy: [Clip | null, Clip | null] = [...prev];
        copy[slot] = null;
        return copy;
      });
      swappingRef.current = false;
    }, FADE_MS + 150);
  }, []);

  const handOver = useCallback(
    (from: number) => {
      swappingRef.current = true;
      stepRef.current += 1;
      setPending(null);
      setActive(1 - from);
      release(from);
    },
    [release],
  );

  const handleTimeUpdate = useCallback(
    (slot: number) => {
      if (slot !== active || !order || swappingRef.current) return;
      const el = videoRefs.current[slot];
      if (!el || !Number.isFinite(el.duration)) return;
      const remaining = el.duration - el.currentTime;

      // Never pull the next clip down for a hero that is off screen.
      if (remaining <= PRELOAD_S && watching && layers[1 - slot] === null) {
        const next = order[(stepRef.current + 1) % order.length];
        setPending(1 - slot);
        setLayers((prev) => {
          const copy: [Clip | null, Clip | null] = [...prev];
          copy[1 - slot] = next;
          return copy;
        });
        return;
      }

      // A little earlier than the fade is long: `timeupdate` only fires about
      // four times a second, and starting late would leave the outgoing clip
      // frozen on its last frame for the tail of the dissolve.
      if (remaining <= FADE_MS / 1000 + 0.4 && layers[1 - slot] !== null) handOver(slot);
    },
    [active, handOver, layers, order, watching],
  );

  // Backstop: if the next clip was not ready in time, the current one runs out.
  // Hand over the moment it does rather than sit on a frozen frame.
  const handleEnded = useCallback(
    (slot: number) => {
      if (slot !== active || swappingRef.current || layers[1 - slot] === null) return;
      handOver(slot);
    },
    [active, handOver, layers],
  );

  // Autoplay can still be refused (iOS low power mode, data saver). If it is,
  // the poster stays up and nothing rotates.
  const play = useCallback((slot: number) => {
    const attempt = videoRefs.current[slot]?.play();
    if (attempt) attempt.catch(() => {});
  }, []);

  if (!order) return null;

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- next/image would
          add a second decode for a frame the <video> already carries, and this
          is a pure decorative backdrop with a known intrinsic size. */}
      <img
        src={order[0].poster}
        alt=""
        aria-hidden
        className={`absolute inset-0 size-full object-cover object-[50%_42%] transition-opacity duration-1000 [transition-timing-function:var(--ease-out-expo)] sm:object-center ${
          firstFrame ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {motionOk &&
        layers.map((clip, slot) =>
          clip ? (
            <video
              key={clip.src}
              ref={(el) => {
                // React applies `muted` as a property after insertion, which
                // can lose the race with the browser's autoplay check and get
                // the clip refused for having sound it does not have. Setting
                // it here lands before the element is live.
                if (el) el.muted = true;
                videoRefs.current[slot] = el;
              }}
              className={`absolute inset-0 size-full object-cover object-[50%_42%] transition-opacity sm:object-center ${
                slot === pending ? 'opacity-0' : 'opacity-100'
              }`}
              style={{
                zIndex: slot === active ? 2 : 1,
                transitionDuration: `${FADE_MS}ms`,
                transitionTimingFunction: 'linear',
              }}
              src={clip.src}
              poster={clip.poster}
              muted
              playsInline
              autoPlay
              preload="auto"
              aria-hidden
              tabIndex={-1}
              onLoadedData={() => play(slot)}
              onPlaying={() => slot === active && setFirstFrame(true)}
              onTimeUpdate={() => handleTimeUpdate(slot)}
              onEnded={() => handleEnded(slot)}
            />
          ) : null,
        )}
    </div>
  );
}
