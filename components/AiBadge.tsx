import type { Messages } from '@/lib/i18n';
import { AiAvatar } from './AiAvatar';
import { Tooltip } from './Tooltip';

/** Marcador sutil reutilizable que indica contenido generado por IA.
 *  Renderiza solo el avatar con destellos envuelto en un tooltip accesible.
 *  Sin texto visible ni emoji — más discreto que la píldora anterior.
 */
export function AiBadge({ t, className = '' }: { t: Messages; className?: string }) {
  return (
    <Tooltip content={t.aiGenerated}>
      <span className={`inline-flex ${className}`}>
        <AiAvatar size="sm" />
      </span>
    </Tooltip>
  );
}
