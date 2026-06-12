'use client';

import type { ColumnInfo, Row } from '@/lib/parse';
import type { Messages } from '@/lib/i18n';

const PREVIEW_ROWS = 6;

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
}) {
  const headers = columns.all;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-stone-800">{t.previewTitle}</h2>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50 text-left">
              {headers.map((h) => (
                <th key={h} className="whitespace-nowrap px-3 py-2 font-medium text-stone-600">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, PREVIEW_ROWS).map((row, i) => (
              <tr key={i} className="border-b border-stone-100 last:border-0">
                {headers.map((h) => (
                  <td key={h} className="whitespace-nowrap px-3 py-2 text-stone-700">
                    {row[h] == null ? '' : String(row[h])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length > PREVIEW_ROWS && (
          <p className="px-3 py-2 text-xs text-stone-400">
            +{rows.length - PREVIEW_ROWS} …
          </p>
        )}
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
