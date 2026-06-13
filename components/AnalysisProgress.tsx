'use client';

import { Check, LoaderCircle } from 'lucide-react';
import type { Messages } from '@/lib/i18n';

/**
 * Checklist de progreso del análisis: reacciona a las partes del objeto
 * que van llegando por streaming (gráfica → causas → sugerencias).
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
    <div
      role="status"
      aria-live="polite"
      className="fade-rise rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
    >
      <ol className="space-y-2.5">
        {steps.map((step, i) => {
          const active = i === activeIdx;
          const pending = !step.done && !active;
          return (
            <li key={i} className="flex items-center gap-2.5 text-sm">
              {step.done ? (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
              ) : active ? (
                <LoaderCircle
                  size={20}
                  className="animate-spin text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center">
                  <span className="h-1.5 w-1.5 rounded-full bg-stone-300" />
                </span>
              )}
              <span
                className={
                  step.done
                    ? 'text-stone-500 line-through decoration-stone-300'
                    : active
                      ? 'soft-pulse font-medium text-stone-800'
                      : pending
                        ? 'text-stone-400'
                        : ''
                }
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
