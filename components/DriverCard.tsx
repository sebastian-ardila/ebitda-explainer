'use client';

import { TrendingUp, TrendingDown, Minus, type LucideIcon } from 'lucide-react';

import type { Messages } from '@/lib/i18n';

const DIRECTION_STYLES: Record<
  string,
  { Icon: LucideIcon; classes: string; accent: string }
> = {
  up: { Icon: TrendingUp, classes: 'bg-emerald-100 text-emerald-700', accent: 'bg-emerald-400' },
  down: { Icon: TrendingDown, classes: 'bg-red-100 text-red-700', accent: 'bg-red-400' },
  flat: { Icon: Minus, classes: 'bg-stone-200 text-stone-600', accent: 'bg-stone-300' },
};

export function DriverCard({
  t,
  period,
  direction,
  magnitude,
  cause,
  evidence,
}: {
  t: Messages;
  period?: string;
  direction?: 'up' | 'down' | 'flat';
  magnitude?: string;
  cause?: string;
  evidence?: (string | undefined)[];
}) {
  const dir = DIRECTION_STYLES[direction ?? 'flat'];
  const chips = (evidence ?? []).filter((e): e is string => Boolean(e));

  return (
    <div className="fade-rise relative overflow-hidden rounded-xl border border-stone-200 bg-white p-4 pl-5 shadow-sm transition-shadow hover:shadow-md">
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${dir.accent}`} />
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span
          aria-hidden="true"
          className={`flex h-7 w-7 items-center justify-center rounded-full ${dir.classes}`}
        >
          <dir.Icon size={16} strokeWidth={2.5} />
        </span>
        {period && <span className="text-sm font-medium text-stone-500">{period}</span>}
        {magnitude && <span className="text-base font-bold text-stone-900">{magnitude}</span>}
      </div>
      {cause && <p className="text-sm leading-relaxed text-stone-700">{cause}</p>}
      {chips.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-stone-500">
            {t.evidence}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {chips.map((e, i) => (
              <span
                key={i}
                className="max-w-full break-words rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-600"
              >
                {e}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
