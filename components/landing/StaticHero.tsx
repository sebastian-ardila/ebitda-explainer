/**
 * Fallback 2D ligero del hero para móvil, `prefers-reduced-motion`
 * o dispositivos sin WebGL. Protege el LCP: solo SVG inline.
 */
export function StaticHero() {
  const values = [24, 23, 17, 27, 30, 24, 33, 30, 32, 35, 40, 40];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values
    .map((v, i) => {
      const x = 16 + (i / (values.length - 1)) * 288;
      const y = 116 - ((v - min) / (max - min)) * 88;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-2/3 bg-gradient-to-b from-emerald-100/70 via-emerald-50/30 to-transparent" />
      <svg
        viewBox="0 0 320 140"
        className="absolute bottom-[12%] left-1/2 w-[min(92vw,560px)] -translate-x-1/2 opacity-90"
      >
        <defs>
          <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>
        {values.map((v, i) => {
          const h = 8 + ((v - min) / (max - min)) * 56;
          return (
            <rect
              key={i}
              x={12 + (i / (values.length - 1)) * 288}
              y={124 - h}
              width="8"
              height={h}
              rx="2"
              fill="#0f766e"
              opacity={0.18 + (i / values.length) * 0.3}
            />
          );
        })}
        <polygon points={`${pts} 304,124 16,124`} fill="url(#heroFill)" />
        <polyline
          points={pts}
          fill="none"
          stroke="#047857"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="304" cy={116 - ((values[11] - min) / (max - min)) * 88} r="5" fill="#34d399" stroke="#fff" strokeWidth="2" />
      </svg>
    </div>
  );
}
