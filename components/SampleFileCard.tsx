import { FileText, Eye, Play } from 'lucide-react';
import type { Messages } from '@/lib/i18n';

export function SampleFileCard({
  t,
  rowCount,
  onView,
  onAnalyze,
}: {
  t: Messages;
  rowCount: number;
  onView: () => void;
  onAnalyze: () => void;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-medium text-stone-500">{t.sampleData}</h2>
      <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <FileText size={28} className="shrink-0 text-stone-400" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-stone-800">{t.sampleFileName}</p>
            <p className="text-xs text-stone-500">{t.rowsLabel(rowCount)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onView}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            <Eye size={16} aria-hidden="true" />
            {t.viewData}
          </button>
          <button
            type="button"
            onClick={onAnalyze}
            className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-3 py-2 text-sm font-semibold text-white hover:bg-stone-700"
          >
            <Play size={16} aria-hidden="true" />
            {t.analyze}
          </button>
        </div>
      </div>
    </section>
  );
}
