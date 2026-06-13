'use client';

import { ChevronDown, Play } from 'lucide-react';
import type { ColumnInfo, Row } from '@/lib/parse';
import type { Messages } from '@/lib/i18n';
import { GlossaryTerm } from './GlossaryTerm';
import { AnalysisChart, type ChartPoint } from './AnalysisChart';

/**
 * Panel de configuración del análisis: gráfico de la métrica a la izquierda y
 * los selectores (métrica/periodo) + acción a la derecha; debajo, la tabla
 * completa plegable.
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
  onGoToAnalysis,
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
  /** Ir a la pestaña de análisis (visible mientras se genera). */
  onGoToAnalysis?: () => void;
  locale?: 'es' | 'en';
}) {
  const headers = columns.all;
  // El periodo va primero (columna fija) y la métrica justo después,
  // para que lo importante se vea sin necesidad de hacer scroll.
  const orderedHeaders = [
    ...new Set([periodCol, metric, ...headers].filter((h) => headers.includes(h))),
  ];

  const series: ChartPoint[] = rows
    .map((r) => ({ date: String(r[periodCol] ?? ''), value: Number(r[metric]) }))
    .filter((p) => p.date !== '' && Number.isFinite(p.value));

  function colHighlight(h: string): string {
    if (h === metric) return 'bg-emerald-50/80';
    return '';
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        {/* ── Izquierda: gráfico de la métrica seleccionada ── */}
        <div className="rounded-xl border border-stone-200 bg-white p-3">
          {series.length >= 2 ? (
            <AnalysisChart series={series} meta={{ title: metric, yLabel: metric }} />
          ) : (
            <div className="flex h-44 items-center justify-center text-center text-sm text-stone-400">
              {t.dataHint}
            </div>
          )}
          <p className="mt-2 text-xs text-stone-600">
            {t.analyzeSummary(metric, series.length)}
          </p>
        </div>

        {/* ── Derecha: selección de columnas + acción ── */}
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

          <button
            type="button"
            onClick={onConfirm}
            disabled={!metric || !periodCol || analyzing}
            className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play size={15} aria-hidden="true" />
            {analyzing ? t.analyzing : t.analyze}
          </button>
          {analyzing && onGoToAnalysis && (
            <button
              type="button"
              onClick={onGoToAnalysis}
              className="w-full text-center text-xs font-semibold text-emerald-700 underline-offset-2 hover:underline"
            >
              {t.viewProgress} →
            </button>
          )}
        </div>
      </div>

      {/* ── Vista previa de la tabla, plegable (ancho completo) ── */}
      <details open className="group rounded-lg border border-stone-200 bg-white">
        <summary className="flex items-center justify-between px-3 py-2 text-xs font-medium text-stone-600 transition-colors hover:text-stone-900 [&::-webkit-details-marker]:hidden">
          {t.viewData}
          <ChevronDown
            size={14}
            className="transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="scroll-thin max-h-64 overflow-auto overscroll-x-contain border-t border-stone-100">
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
    </div>
  );
}
