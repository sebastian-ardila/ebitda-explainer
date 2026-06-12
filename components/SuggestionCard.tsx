'use client';

import type { Messages } from '@/lib/i18n';

const LEVEL_STYLES: Record<string, string> = {
  alto: 'bg-emerald-100 text-emerald-800',
  medio: 'bg-amber-100 text-amber-800',
  bajo: 'bg-stone-200 text-stone-600',
};

function Badge({ label, level, t }: { label: string; level?: string; t: Messages }) {
  if (!level) return null;
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${LEVEL_STYLES[level] ?? 'bg-stone-100 text-stone-600'}`}
    >
      {label}: {t.level[level] ?? level}
    </span>
  );
}

export function SuggestionCard({
  t,
  title,
  rationale,
  impact,
  effort,
  horizon,
  expectedEffect,
}: {
  t: Messages;
  title?: string;
  rationale?: string;
  impact?: 'alto' | 'medio' | 'bajo';
  effort?: 'alto' | 'medio' | 'bajo';
  horizon?: string;
  expectedEffect?: string;
}) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      {title && <h3 className="mb-1 text-sm font-semibold text-stone-900">{title}</h3>}
      {rationale && <p className="text-sm leading-relaxed text-stone-700">{rationale}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Badge label={t.impact} level={impact} t={t} />
        <Badge label={t.effort} level={effort} t={t} />
        {horizon && (
          <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-800">
            {t.horizon}: {horizon}
          </span>
        )}
      </div>
      {expectedEffect && (
        <p className="mt-2 text-xs text-stone-500">
          {t.expectedEffect}: <span className="font-medium text-stone-700">{expectedEffect}</span>
        </p>
      )}
    </div>
  );
}
