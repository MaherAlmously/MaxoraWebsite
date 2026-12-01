'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

type Clip = { src: string; poster: string };

/**
 * The pool the hero draws from. Every clip is 1600x900, silent, and dark with
 * a bright subject, so whichever one comes up the headline sits on roughly the
 * same tonal ground. Sources and licensing are recorded in IMAGE_SOURCES.md.
 */
const CLIPS: Clip[] = [
  { src: '/video/hero-terminal.mp4', poster: '/video/hero-terminal-poster.jpg' },
  { src: '/video/hero-code-editor.mp4', poster: '/video/hero-code-editor-poster.jpg' },
  { src: '/video/hero-code-typing.mp4', poster: '/video/hero-code-typing-poster.jpg' },
  { src: '/video/hero-network-mesh.mp4', poster: '/video/hero-network-mesh-poster.jpg' },
  { src: '/video/hero-network-nodes.mp4', poster: '/video/hero-network-nodes-poster.jpg' },
  { src: '/video/hero-processor.mp4', poster: '/video/hero-processor-poster.jpg' },
  { src: '/video/hero-server.mp4', poster: '/video/hero-server-poster.jpg' },
];

/**
 * Ambient footage behind the hero headline: one clip out of `CLIPS`, drawn at
 * random on every visit.
 *
 * The draw has to happen after mount, never during render. Every page here is
 * statically generated, so a clip chosen while rendering would be whichever one
 * came up on the build machine, baked into the HTML forever - and it would not
 * match what the client then picked, which is a hydration mismatch. Nothing is
 * rendered until the draw lands; the layer is decorative and sits behind two
 * scrims, so arriving a frame late costs nothing.
 *
 * The poster is the base layer: a failed load and `prefers-reduced-motion` both
 * end on a still frame of the same clip. The <video> only mounts when motion is
 * welcome, so the download never happens for people who asked not to see
 * animation - pausing it after the fact would still have cost them the bytes.
 *
 * Everything is scrimmed in `HeroBackground`; this component only supplies the
 * imagery.
 */
export function HeroVideo() {
  const reduceMotion = useReducedMotion();
  const [clip, setClip] = useState<Clip | null>(null);
  const [playing, setPlaying] = useState(false);
  const [saveData, setSaveData] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setClip(CLIPS[Math.floor(Math.random() * CLIPS.length)]);
    // Decorative, and up to a megabyte of it. Skip the download entirely for
    // anyone on an explicitly metered connection.
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) setSaveData(true);
  }, []);

  const wantsVideo = clip !== null && !reduceMotion && !saveData;

  useEffect(() => {
    if (!wantsVideo) return;
    const el = videoRef.current;
    if (!el) return;
    // Autoplay can still be refused (iOS low-power mode, data saver). If it is,
    // we simply never fade the poster out.
    const attempt = el.play();
    if (attempt) attempt.then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [wantsVideo, clip]);

  if (!clip) return null;

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- next/image would
          add a second decode for a frame the <video> already carries, and this
          is a pure decorative backdrop with a known intrinsic size. */}
      <img
        src={clip.poster}
        alt=""
        aria-hidden
        className="absolute inset-0 size-full object-cover object-[50%_42%] transition-opacity duration-700 [transition-timing-function:var(--ease-out-expo)] starting:opacity-0 sm:object-center"
      />

      {wantsVideo && (
        <video
          ref={videoRef}
          className={`absolute inset-0 size-full object-cover object-[50%_42%] transition-opacity duration-1000 [transition-timing-function:var(--ease-out-expo)] sm:object-center ${
            playing ? 'opacity-100' : 'opacity-0'
          }`}
          src={clip.src}
          poster={clip.poster}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-hidden
          tabIndex={-1}
        />
      )}
    </div>
  );
}
