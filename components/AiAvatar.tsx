import { Sparkles } from 'lucide-react';

/**
 * Avatar circular decorativo que representa a la IA.
 * Usa un degradado emerald→teal→cyan con un icono Sparkles centrado.
 */
export function AiAvatar({
  size = 'md',
  className = '',
}: {
  size?: 'sm' | 'md';
  className?: string;
}) {
  const sizeClasses = size === 'sm' ? 'h-6 w-6' : 'h-8 w-8';
  const iconSize = size === 'sm' ? 13 : 16;

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 shadow ring-1 ring-white/40 ${sizeClasses} ${className}`}
    >
      <Sparkles size={iconSize} className="text-white" />
    </span>
  );
}
