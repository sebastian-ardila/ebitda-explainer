'use client';

import Link from 'next/link';
import { Plus, TrendingUp } from 'lucide-react';
import type { Locale, Messages } from '@/lib/i18n';
import { LanguageToggle } from './LanguageToggle';

/**
 * Cabecera de la herramienta. Misma estructura que la cabecera de la landing
 * (barra full-width, inner max-w-6xl, mismo padding) para que ambas se sientan
 * el mismo producto. Acción contextual única: Nuevo análisis.
 */
export function AppHeader({
  t,
  locale,
  onLocaleChange,
  onNewAnalysis,
  showNewAnalysis = false,
}: {
  t: Messages;
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  onNewAnalysis: () => void;
  showNewAnalysis?: boolean;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/60 bg-[#fafaf9]/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label={`${t.appName} — ${t.menu.home}`}
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm"
          >
            <TrendingUp size={15} strokeWidth={2.5} />
          </span>
          {t.appName}
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {showNewAnalysis && (
            <button
              type="button"
              onClick={onNewAnalysis}
              className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-stone-700"
            >
              <Plus size={15} strokeWidth={2.5} aria-hidden="true" />
              <span className="hidden sm:inline">{t.menu.newAnalysis}</span>
              <span className="sm:hidden">{t.menu.newAnalysisShort}</span>
            </button>
          )}
          <LanguageToggle locale={locale} onChange={onLocaleChange} />
        </div>
      </div>
    </header>
  );
}
