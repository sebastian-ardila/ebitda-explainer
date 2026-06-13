'use client';

import { useState } from 'react';
import { Menu, TrendingUp, X } from 'lucide-react';
import type { Locale, Messages } from '@/lib/i18n';
import { LanguageToggle } from './LanguageToggle';

export function AppHeader({
  t,
  locale,
  onLocaleChange,
  onHome,
  onTemplate,
}: {
  t: Messages;
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  onHome: () => void;
  onTemplate: () => void;
}) {
  const [open, setOpen] = useState(false);

  const links = (
    <>
      <button
        type="button"
        onClick={() => {
          onHome();
          setOpen(false);
        }}
        className="text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        {t.menu.home}
      </button>
      <button
        type="button"
        onClick={() => {
          onTemplate();
          setOpen(false);
        }}
        className="text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        {t.menu.template}
      </button>
      <LanguageToggle locale={locale} onChange={onLocaleChange} />
    </>
  );

  return (
    <header className="sticky top-0 z-30 -mx-4 mb-6 border-b border-stone-200/70 bg-[#fafaf9]/85 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onHome}
          className="inline-flex items-center gap-2 text-left text-xl font-bold tracking-tight text-stone-900"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm"
          >
            <TrendingUp size={15} strokeWidth={2.5} />
          </span>
          {t.appName}
        </button>

        {/* Escritorio */}
        <nav className="hidden items-center gap-5 sm:flex">{links}</nav>

        {/* Móvil: hamburguesa */}
        <button
          type="button"
          aria-label={open ? t.menu.close : t.menu.open}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-stone-700 hover:bg-stone-100 sm:hidden"
        >
          {open ? <X size={24} strokeWidth={1.8} /> : <Menu size={24} strokeWidth={1.8} />}
        </button>
      </div>

      {/* Panel móvil desplegable */}
      {open && (
        <nav
          id="mobile-menu"
          className="mt-3 flex flex-col items-start gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:hidden"
        >
          {links}
        </nav>
      )}
    </header>
  );
}
