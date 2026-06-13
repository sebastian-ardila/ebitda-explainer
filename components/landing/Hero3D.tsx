'use client';

import dynamic from 'next/dynamic';
import { StaticHero } from './StaticHero';

/**
 * Punto de entrada del hero: decide entre la escena 3D (code-split,
 * solo cliente) y el fallback 2D estático. La escena se carga perezosamente
 * con un skeleton mientras llega el bundle de three.js.
 */

const Scene = dynamic(() => import('./Scene'), {
  ssr: false,
  loading: () => (
    <div aria-hidden="true" className="absolute inset-0">
      <div className="skeleton-shimmer absolute bottom-[14%] left-1/2 h-40 w-[min(88vw,540px)] -translate-x-1/2 rounded-3xl opacity-50" />
    </div>
  ),
});

export function Hero3D({
  progressRef,
  lite,
}: {
  progressRef: { current: number };
  /** true → fallback 2D (móvil, reduced-motion o sin WebGL). */
  lite: boolean;
}) {
  if (lite) return <StaticHero />;
  return <Scene progressRef={progressRef} />;
}
