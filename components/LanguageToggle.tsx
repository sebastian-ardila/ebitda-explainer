'use client';

import type { Locale } from '@/lib/i18n';

export function LanguageToggle({
  locale,
  onChange,
}: {
  locale: Locale;
  onChange: (locale: Locale) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Idioma / Language"
      className="inline-flex rounded-full border border-stone-300 bg-white p-0.5 text-sm"
    >
      {(['es', 'en'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => onChange(l)}
          aria-pressed={locale === l}
          className={`rounded-full px-3 py-1 font-medium transition-colors ${
            locale === l
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
