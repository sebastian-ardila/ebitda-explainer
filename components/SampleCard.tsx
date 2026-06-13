import { Eye, Play, Download, FileUp } from 'lucide-react';
import type { Messages } from '@/lib/i18n';
import { Sparkline } from './Sparkline';

/**
 * Tarjeta de un dataset de ejemplo ejecutable (panel lateral). Muestra título,
 * un resumen muy breve de cómo se verá la gráfica + mini-sparkline, y permite
 * verlo, analizarlo o descargar su plantilla.
 */
export function SampleCard({
  t,
  title,
  summary,
  rowCount,
  values,
  onView,
  onAnalyze,
  onDownload,
  highlighted = false,
}: {
  t: Messages;
  title: string;
  summary: string;
  rowCount: number;
  values: number[];
  onView: () => void;
  onAnalyze: () => void;
  onDownload?: () => void;
  /** Resalta la tarjeta (p. ej. el archivo subido por el usuario). */
  highlighted?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3 ${
        highlighted
          ? 'border-emerald-300 bg-emerald-50/50 ring-1 ring-emerald-200'
          : 'border-stone-200 bg-stone-50/60'
      }`}
    >
      <div className="mb-2.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-medium text-stone-800">
            {highlighted && (
              <FileUp size={14} className="shrink-0 text-emerald-600" aria-hidden="true" />
            )}
            <span className="truncate">{title}</span>
          </p>
          <p className="mt-0.5 text-xs leading-snug text-stone-500">{summary}</p>
          <p className="mt-1 text-[11px] text-stone-400">{t.rowsLabel(rowCount)}</p>
        </div>
        <Sparkline values={values} className="h-9 w-16 shrink-0" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onView}
          className="btn-press inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50"
        >
          <Eye size={14} aria-hidden="true" />
          {t.viewData}
        </button>
        <button
          type="button"
          onClick={onAnalyze}
          className="btn-press inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-stone-700"
        >
          <Play size={14} aria-hidden="true" />
          {t.analyze}
        </button>
      </div>
      {onDownload && (
        <button
          type="button"
          onClick={onDownload}
          className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-stone-500 underline-offset-2 transition-colors hover:text-stone-800 hover:underline"
        >
          <Download size={12} aria-hidden="true" />
          {t.downloadTemplate}
        </button>
      )}
    </div>
  );
}
