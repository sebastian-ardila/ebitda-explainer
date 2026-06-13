'use client';

import { ChevronDown, Play } from 'lucide-react';
import type { ColumnInfo, Row } from '@/lib/parse';
import type { Messages } from '@/lib/i18n';
import { GlossaryTerm } from './GlossaryTerm';
import { Sparkline } from './Sparkline';

/**
 * Panel compacto de configuración del análisis (pensado para columna lateral):
 * selección de métrica/periodo, resumen con sparkline y vista previa plegable.
 */
export function ColumnConfirm({
  t,
  rows,
  columns,
  metric,
  periodCol,
  onMetricChange,
  onPeriodChange,
  onConfirm,
  analyzing = false,
  locale = 'es',
}: {
  t: Messages;
  rows: Row[];
  columns: ColumnInfo;
  metric: string;
  periodCol: string;
  onMetricChange: (value: string) => void;
  onPeriodChange: (value: string) => void;
  onConfirm: () => void;
  /** Hay un análisis generándose; deshabilita el botón. */
  analyzing?: boolean;
  locale?: 'es' | 'en';
}) {
  const headers = columns.all;
  // El periodo va primero (columna fija) y la métrica justo después,
  // para que lo importante se vea sin necesidad de hacer scroll.
  const orderedHeaders = [
    ...new Set([periodCol, metric, ...headers].filter((h) => headers.includes(h))),
  ];
  const metricValues = rows
    .map((r) => Number(r[metric]))
    .filter((v) => Number.isFinite(v));

  function colHighlight(h: string): string {
    if (h === metric) return 'bg-emerald-50/80';
    return '';
  }

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="mb-1 flex items-center gap-2 text-xs font-medium text-stone-600">
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
          {t.metricLabel}
        </span>
        <select
          value={metric}
          onChange={(e) => onMetricChange(e.target.value)}
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm shadow-sm transition-colors focus:border-emerald-500 focus:outline-none"
        >
          {columns.numeric.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1 flex items-center gap-2 text-xs font-medium text-stone-600">
          <span className="h-2 w-2 rounded-full bg-sky-400" aria-hidden="true" />
          {t.periodLabel}
        </span>
        <select
          value={periodCol}
          onChange={(e) => onPeriodChange(e.target.value)}
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm shadow-sm transition-colors focus:border-emerald-500 focus:outline-none"
        >
          {headers.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      {/* Resumen con vista previa de la serie */}
      {metricValues.length >= 2 && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
          <p className="text-xs text-stone-600">{t.analyzeSummary(metric, metricValues.length)}</p>
          <Sparkline values={metricValues} className="mt-2 h-7 w-full" />
        </div>
      )}

      {/* Vista previa de la tabla, plegable */}
      <details className="group rounded-lg border border-stone-200 bg-white">
        <summary className="flex items-center justify-between px-3 py-2 text-xs font-medium text-stone-600 transition-colors hover:text-stone-900 [&::-webkit-details-marker]:hidden">
          {t.viewData}
          <ChevronDown
            size={14}
            className="transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="scroll-thin max-h-56 overflow-auto overscroll-x-contain border-t border-stone-100">
          <table className="w-full border-separate border-spacing-0 text-xs">
            <thead>
              <tr className="text-left">
                {orderedHeaders.map((h) => {
                  const isPeriod = h === periodCol;
                  return (
                    <th
                      key={h}
                      className={`sticky top-0 whitespace-nowrap border-b border-stone-200 px-2.5 py-1.5 font-medium text-stone-600 ${
                        isPeriod
                          ? 'left-0 z-30 bg-sky-50 shadow-[1px_0_0_0_#e7e5e4]'
                          : `z-20 bg-stone-50 ${colHighlight(h)}`
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        <GlossaryTerm term={h} locale={locale}>
                          {h}
                        </GlossaryTerm>
                        {h === metric && (
                          <span className="rounded bg-emerald-100 px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-emerald-700">
                            {t.metricTag}
                          </span>
                        )}
                        {isPeriod && h !== metric && (
                          <span className="rounded bg-sky-100 px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-sky-700">
                            {t.periodTag}
                          </span>
                        )}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {orderedHeaders.map((h) => {
                    const isPeriod = h === periodCol;
                    return (
                      <td
                        key={h}
                        className={`whitespace-nowrap border-b border-stone-100 px-2.5 py-1.5 text-stone-700 ${
                          typeof row[h] === 'number' ? 'text-right tabular-nums' : ''
                        } ${
                          isPeriod
                            ? 'sticky left-0 z-10 bg-sky-50/95 shadow-[1px_0_0_0_#e7e5e4]'
                            : colHighlight(h)
                        }`}
                      >
                        {row[h] == null ? '' : String(row[h])}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <button
        type="button"
        onClick={onConfirm}
        disabled={!metric || !periodCol || analyzing}
        className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Play size={15} aria-hidden="true" />
        {analyzing ? t.analyzing : t.analyze}
      </button>
    </div>
  );
}
