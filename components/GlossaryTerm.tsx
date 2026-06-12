import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import { Tooltip } from './Tooltip';
import { lookupGlossary } from '@/lib/glossary';

/**
 * Envuelve un término financiero con un Tooltip de glosario si existe definición.
 * Si no existe, renderiza el texto plano.
 */
export function GlossaryTerm({
  term,
  locale,
  children,
}: {
  term: string;
  locale: 'es' | 'en';
  children?: ReactNode;
}) {
  const entry = lookupGlossary(term);
  const label = children ?? term;

  if (!entry) {
    return <>{label}</>;
  }

  return (
    <Tooltip content={entry[locale]}>
      <span className="underline decoration-dotted underline-offset-2 cursor-help text-stone-700 inline-flex items-center gap-0.5">
        {label}
        <Info size={12} className="shrink-0 text-stone-400" />
      </span>
    </Tooltip>
  );
}
