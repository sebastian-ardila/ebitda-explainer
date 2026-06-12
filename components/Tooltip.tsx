import type { ReactNode } from 'react';

/**
 * Tooltip accesible custom, sin librería externa.
 * Se muestra al hover y al focus (teclado).
 */
export function Tooltip({
  content,
  children,
}: {
  content: ReactNode;
  children: ReactNode;
}) {
  return (
    <span className="relative inline-flex group">
      {/* Disparador accesible */}
      <span tabIndex={0} className="inline-flex items-center">
        {children}
      </span>

      {/* Tooltip: oculto por defecto, visible en hover/focus */}
      <span
        role="tooltip"
        className={[
          'pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2',
          'w-max max-w-[220px] whitespace-normal rounded-lg px-2.5 py-1.5',
          'bg-stone-900 text-xs text-white shadow-lg',
          'opacity-0 invisible transition-opacity duration-150',
          'group-hover:opacity-100 group-hover:visible',
          'group-focus-within:opacity-100 group-focus-within:visible',
        ].join(' ')}
      >
        {content}
        {/* Flechita */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-stone-900"
        />
      </span>
    </span>
  );
}
