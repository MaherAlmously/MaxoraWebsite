'use client';

import { motion, useReducedMotion } from 'motion/react';
import { HeroVideo } from '@/components/home/hero-video';

// Deterministic pseudo-random generator (fixed seed) so the star field is
// identical between server and client renders - real Math.random() here
// would cause a hydration mismatch.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each star travels along `angle` (degrees, 0 = left-to-right) for `travel`
// viewport-widths, so the streak always crosses the full screen edge to
// edge regardless of device size, then fades and loops after `repeatDelay`.
const rand = mulberry32(7);
const SHOOTING_STARS = Array.from({ length: 22 }, () => ({
  x: Math.round(rand() * 100),
  y: Math.round(rand() * 100),
  angle: (rand() < 0.5 ? -1 : 1) * (12 + rand() * 16) + (rand() < 0.5 ? 0 : 180),
  delay: +(rand() * 10).toFixed(2),
  duration: +(1.1 + rand() * 0.7).toFixed(2),
  travel: +(130 + rand() * 40).toFixed(0),
  length: Math.round(70 + rand() * 50),
  repeatDelay: +(3 + rand() * 5).toFixed(2),
}));

// Small ambient dots (unrelated to the shooting stars) that gently drift and
// shimmer in place, giving the field some depth behind the streaks.
const PARTICLES = [
  { x: 18, y: 24, delay: 0.1, duration: 2.8, size: 5 },
  { x: 82, y: 20, delay: 0.4, duration: 3.2, size: 4 },
  { x: 12, y: 62, delay: 0.75, duration: 2.9, size: 6 },
  { x: 88, y: 58, delay: 0.2, duration: 3.4, size: 5 },
  { x: 50, y: 12, delay: 0.95, duration: 3, size: 4 },
  { x: 30, y: 78, delay: 0.55, duration: 3.3, size: 5 },
  { x: 70, y: 74, delay: 0.3, duration: 3, size: 4 },
  { x: 60, y: 30, delay: 0.85, duration: 3.2, size: 6 },
];

/**
 * Ambient hero backdrop: a soft static glow behind the headline plus a field
 * of streaking "shooting star" particles and small drifting dots. No longer
 * tracks the pointer - the motion is fully ambient so it reads the same on
 * touch devices and doesn't fight with the text for attention.
 */
export function HeroBackground() {
  const reduceForEntrance = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Footage sits at the very back, carrying the hero rather than hinting
          at it: you are meant to read it as real footage, and the scrim below
          keeps the headline off it.

          Light mode runs it harder than dark. The clips are bright subjects on
          near-black, so against a near-white page they lose far more of
          themselves than they do against a dark one; matching dark mode's
          number there leaves nothing visible. */}
      <div className="absolute inset-0 opacity-65 dark:opacity-50">
        <HeroVideo />
      </div>

      {/* Scrim. Two passes: a vertical wash that ties the footage into the page
          background at the top and bottom seams, and an ellipse that clears a
          darker pocket behind the headline so the type keeps its contrast
          wherever the drawn clip happens to be bright. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, var(--background) 0%, transparent 28%, transparent 62%, var(--background) 100%)',
        }}
      />
      {/* Lighter in light mode: the footage is already giving up more of itself
          there, so the pocket only has to hold the type, not bury the clip. */}
      <div
        className="absolute inset-0 opacity-[0.88] dark:opacity-95"
        style={{
          background:
            'radial-gradient(72% 62% at 50% 46%, var(--background) 0%, var(--background) 18%, transparent 100%)',
        }}
      />

      {/* The cyan wash the footage replaced, kept at a trace so the brand colour
          still touches the hero on clips that have none of it. */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(48rem circle at 50% 38%, var(--grad-a) 0%, transparent 65%)',
          opacity: 0.1,
        }}
      />
      {!reduceForEntrance && (
        <>
          {SHOOTING_STARS.map((s, i) => (
            // Outer element only positions and rotates (never animated), so
            // the inner span's x-translation always runs along the rotated
            // ray - this is what makes the streak travel straight along its
            // own tail instead of drifting sideways off its angle.
            <div
              key={i}
              className="absolute"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                transform: `rotate(${s.angle}deg)`,
                transformOrigin: '0 0',
              }}
            >
              <motion.span
                className="shooting-star"
                style={{ width: s.length, willChange: 'transform, opacity' }}
                initial={{ opacity: 0, x: '0vw', scaleX: 0.4 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scaleX: [0.4, 1, 1, 0.7],
                  x: [
                    '0vw',
                    `${s.travel * 0.5}vw`,
                    `${s.travel * 0.85}vw`,
                    `${s.travel}vw`,
                  ],
                }}
                transition={{
                  duration: s.duration,
                  delay: s.delay,
                  times: [0, 0.5, 0.85, 1],
                  ease: [0.22, 0.61, 0.36, 1],
                  repeat: Infinity,
                  repeatDelay: s.repeatDelay,
                }}
              />
            </div>
          ))}
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full bg-[var(--grad-a)]"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: p.size,
                height: p.size,
                boxShadow: '0 0 10px 2px var(--grad-a)',
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: [0, 0.85, 0.85, 0], y: [10, -6, -18, -30] }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: 'easeInOut',
                repeat: Infinity,
                repeatType: 'loop',
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}
