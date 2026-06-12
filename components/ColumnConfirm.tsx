'use client';

import type { ColumnInfo, Row } from '@/lib/parse';
import type { Messages } from '@/lib/i18n';
import { GlossaryTerm } from './GlossaryTerm';

export function ColumnConfirm({
  t,
  rows,
  columns,
  metric,
  periodCol,
  onMetricChange,
  onPeriodChange,
  onConfirm,
  onBack,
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
  onBack: () => void;
  /** locale para tooltips de glosario — default 'es' hasta que page.tsx pase la prop real */
  locale?: 'es' | 'en';
}) {
  const headers = columns.all;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-stone-800">{t.previewTitle}</h2>

      {/* Tabla con scroll vertical y sticky header */}
      <div className="max-h-[420px] overflow-y-auto overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="sticky top-0 z-10 border-b border-stone-200 bg-stone-50 text-left">
              {headers.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-3 py-2 font-medium text-stone-600"
                >
                  <GlossaryTerm term={h} locale={locale}>
                    {h}
                  </GlossaryTerm>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className="border-b border-stone-100 last:border-0 even:bg-stone-50/50 hover:bg-emerald-50/40 transition-colors"
              >
                {headers.map((h) => (
                  <td
                    key={h}
                    className={`whitespace-nowrap px-3 py-2 text-stone-700 ${
                      typeof row[h] === 'number'
                        ? 'text-right tabular-nums'
                        : ''
                    }`}
                  >
                    {row[h] == null ? '' : String(row[h])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-stone-700">{t.metricLabel}</span>
          <select
            value={metric}
            onChange={(e) => onMetricChange(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          >
            {columns.numeric.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-stone-700">{t.periodLabel}</span>
          <select
            value={periodCol}
            onChange={(e) => onPeriodChange(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          >
            {headers.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onConfirm}
          disabled={!metric || !periodCol}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t.analyze}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          {t.back}
        </button>
      </div>
    </div>
  );
}
