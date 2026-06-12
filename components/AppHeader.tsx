'use client';

import { useState } from 'react';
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
    <header className="mb-4">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onHome}
          className="text-left text-xl font-bold tracking-tight text-stone-900"
        >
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
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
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
