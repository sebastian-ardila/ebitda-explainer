import { Download, FileUp, Play } from 'lucide-react';
import type { Messages } from '@/lib/i18n';
import { Sparkline } from './Sparkline';

/**
 * Fila compacta de un dataset (panel lateral). Toda la tarjeta abre la vista
 * de datos; el botón ▶ lanza el análisis directamente y ⬇ descarga la plantilla.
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
  /** Dataset actualmente cargado. */
  highlighted?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl border p-2 pl-2.5 transition-colors ${
        highlighted
          ? 'border-emerald-300 bg-emerald-50/60 ring-1 ring-emerald-200'
          : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50/60'
      }`}
    >
      <button
        type="button"
        onClick={onView}
        title={t.viewData}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
      >
        <Sparkline values={values} className="h-7 w-12 shrink-0" />
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-[13px] font-medium text-stone-800">
            {highlighted && (
              <FileUp size={12} className="shrink-0 text-emerald-600" aria-hidden="true" />
            )}
            <span className="truncate">{title}</span>
          </span>
          <span className="block truncate text-[11px] leading-snug text-stone-500">
            {summary} · {t.rowsLabel(rowCount)}
          </span>
        </span>
      </button>
      <div className="flex shrink-0 items-center gap-1">
        {onDownload && (
          <button
            type="button"
            onClick={onDownload}
            aria-label={t.downloadTemplate}
            title={t.downloadTemplate}
            className="btn-press grid h-8 w-8 place-items-center rounded-lg text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
          >
            <Download size={14} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={onAnalyze}
          aria-label={t.analyze}
          title={t.analyze}
          className="btn-press grid h-8 w-8 place-items-center rounded-lg bg-emerald-600 text-white transition-colors hover:bg-emerald-700"
        >
          <Play size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
