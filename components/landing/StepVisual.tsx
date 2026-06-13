/**
 * Visuales de producto para la sección "Cómo funciona". Cada paso muestra una
 * pieza real de la herramienta (subir → analizar → decidir) como SVG inline,
 * sin texto: la copy vive al lado. Decorativos (aria-hidden).
 */

const FRAME =
  'relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_24px_60px_-24px_rgba(15,118,86,0.25)] ring-1 ring-stone-900/[0.03]';

/** Paso 1 — subir el archivo. */
export function StepUpload() {
  return (
    <div className={FRAME} aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/60 to-transparent" />
      <div className="absolute inset-0 flex items-center justify-center p-7">
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-emerald-300/80 bg-white/70">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </span>
          <div className="h-2 w-28 rounded-full bg-stone-200" />
          <div className="flex gap-1.5">
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">.xlsx</span>
            <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200">.csv</span>
          </div>
        </div>
      </div>
      {/* Tira de celdas tipo hoja de cálculo en la base */}
      <div className="absolute inset-x-5 bottom-4 grid grid-cols-6 gap-1 opacity-50">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-3 rounded-sm bg-stone-100 ring-1 ring-stone-200/70" />
        ))}
      </div>
    </div>
  );
}

/** Paso 2 — la IA analiza (pills de progreso + línea formándose). */
export function StepAnalyze() {
  const pills = [
    { label: 'Leyendo', done: true },
    { label: 'Gráfica', done: true },
    { label: 'Causas', active: true },
  ];
  return (
    <div className={FRAME} aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-br from-stone-50 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-center gap-4 p-7">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 5.6L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.6-1.4z" /></svg>
          </span>
          <div className="h-2.5 w-32 rounded-full bg-stone-200" />
        </div>
        <div className="flex flex-wrap gap-2">
          {pills.map((p, i) => (
            <span
              key={i}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                p.done
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-white text-stone-700 ring-1 ring-stone-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${p.done ? 'bg-emerald-500' : 'bg-emerald-400 animate-pulse'}`}
              />
              {p.label}
            </span>
          ))}
        </div>
        <svg viewBox="0 0 240 60" className="mt-1 w-full">
          <defs>
            <linearGradient id="stepFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polyline points="6,46 40,42 74,50 108,30 142,34 176,18 210,24 234,12" fill="none" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="320" strokeDashoffset="0" />
          <polygon points="6,46 40,42 74,50 108,30 142,34 176,18 210,24 234,12 234,58 6,58" fill="url(#stepFill)" />
        </svg>
      </div>
    </div>
  );
}

/** Paso 3 — decidir con evidencia (gráfica + callout del insight). */
export function StepDecide() {
  return (
    <div className={FRAME} aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-center gap-3 p-7">
        <div className="flex items-center justify-between">
          <div className="h-2.5 w-24 rounded-full bg-stone-300" />
          <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            +67%
          </span>
        </div>
        <svg viewBox="0 0 240 84" className="w-full">
          <defs>
            <linearGradient id="decideFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polyline points="8,60 36,64 64,70 92,46 120,40 148,58 176,30 204,36 232,18" fill="none" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="8,60 36,64 64,70 92,46 120,40 148,58 176,30 204,36 232,18 232,80 8,80" fill="url(#decideFill)" />
          <circle cx="64" cy="70" r="4" fill="#059669" stroke="#fff" strokeWidth="2" />
          <circle cx="176" cy="30" r="4" fill="#059669" stroke="#fff" strokeWidth="2" />
        </svg>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2 py-1 text-[10px] font-medium text-stone-600 shadow-sm">
            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-100 text-red-600">
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M3 7l6 6 4-4 8 8" /></svg>
            </span>
            Mar 2025 · −26%
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2 py-1 text-[10px] font-medium text-stone-600 shadow-sm">
            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-6 4 4 8-8" /></svg>
            </span>
            Jul 2025 · +37%
          </span>
        </div>
      </div>
    </div>
  );
}

export const STEP_VISUALS = [StepUpload, StepAnalyze, StepDecide];
