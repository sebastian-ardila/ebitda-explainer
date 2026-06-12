import type { Messages } from '@/lib/i18n';

/** Píldora reutilizable que marca contenido generado por IA. */
export function AiBadge({ t, className = '' }: { t: Messages; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 ${className}`}
      title="AI-generated"
    >
      <span aria-hidden="true">✨</span>
      {t.aiBadge}
    </span>
  );
}
