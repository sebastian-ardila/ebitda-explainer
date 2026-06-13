'use client';

import { Check, LoaderCircle } from 'lucide-react';
import type { Messages } from '@/lib/i18n';

/**
 * Progreso del análisis como pills horizontales que reaccionan a las partes
 * del objeto que llegan por streaming (gráfica → causas → sugerencias).
 */
export function AnalysisProgress({
  t,
  hasChart,
  hasDrivers,
  hasSuggestions,
}: {
  t: Messages;
  hasChart: boolean;
  hasDrivers: boolean;
  hasSuggestions: boolean;
}) {
  const steps = [
    { label: t.progress.reading, done: true },
    { label: t.progress.chart, done: hasChart },
    { label: t.progress.drivers, done: hasDrivers },
    { label: t.progress.suggestions, done: hasSuggestions },
  ];
  const activeIdx = steps.findIndex((s) => !s.done);

  return (
    <div role="status" aria-live="polite" className="fade-rise flex flex-wrap items-center gap-2">
      {steps.map((step, i) => {
        const active = i === activeIdx;
        return (
          <span
            key={i}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              step.done
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : active
                  ? 'soft-pulse bg-white text-stone-800 ring-1 ring-stone-300'
                  : 'bg-stone-100 text-stone-400'
            }`}
          >
            {step.done ? (
              <Check size={12} strokeWidth={3} aria-hidden="true" />
            ) : active ? (
              <LoaderCircle size={12} className="animate-spin" aria-hidden="true" />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-stone-300" aria-hidden="true" />
            )}
            {step.label}
          </span>
        );
      })}
    </div>
  );
}
