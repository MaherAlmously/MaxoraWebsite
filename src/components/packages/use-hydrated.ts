'use client';

import { useEffect, useState } from 'react';

/**
 * False during SSR and the first client render, true afterwards.
 *
 * Anything that depends on client-only state - localStorage, the current time -
 * has to wait for this. These pages are statically generated, so a value read
 * during render would be whatever was true at build time, baked into the HTML.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
