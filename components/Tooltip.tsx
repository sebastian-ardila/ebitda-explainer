'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * Tooltip accesible custom, sin librería externa.
 * Se muestra al hover y al focus (teclado). El contenido se renderiza en un
 * PORTAL a document.body con posición `fixed` calculada desde el rect del
 * disparador, de modo que nunca lo recorta un contenedor con `overflow`
 * (p. ej. la tabla con scroll) ni queda atrapado en un contexto de apilamiento.
 */
export function Tooltip({
  content,
  children,
}: {
  content: ReactNode;
  children: ReactNode;
}) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    placement: 'top' | 'bottom';
  }>({ top: 0, left: 0, placement: 'top' });

  // Evita llamar a createPortal durante el render del servidor.
  useEffect(() => setMounted(true), []);

  function updatePosition() {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const gap = 8;
    // Si no hay espacio arriba, se voltea hacia abajo.
    const placement = r.top < 60 ? 'bottom' : 'top';
    setPos({
      top: placement === 'top' ? r.top - gap : r.bottom + gap,
      left: r.left + r.width / 2,
      placement,
    });
  }

  function show() {
    updatePosition();
    setOpen(true);
  }

  function hide() {
    setOpen(false);
  }

  // Mientras está visible, recalcula la posición si el usuario hace scroll
  // (incluido el scroll interno de la tabla, por eso captura en fase de captura)
  // o redimensiona la ventana.
  useEffect(() => {
    if (!open) return;
    const handler = () => updatePosition();
    window.addEventListener('scroll', handler, true);
    window.addEventListener('resize', handler);
    return () => {
      window.removeEventListener('scroll', handler, true);
      window.removeEventListener('resize', handler);
    };
  }, [open]);

  return (
    <>
      <span
        ref={triggerRef}
        tabIndex={0}
        className="inline-flex items-center"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children}
      </span>

      {mounted &&
        open &&
        createPortal(
          <span
            role="tooltip"
            style={{
              position: 'fixed',
              top: pos.top,
              left: pos.left,
              transform:
                pos.placement === 'top'
                  ? 'translate(-50%, -100%)'
                  : 'translate(-50%, 0)',
            }}
            className="pointer-events-none z-[9999] w-max max-w-[220px] whitespace-normal rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs text-white shadow-lg"
          >
            {content}
            <span
              aria-hidden="true"
              className={
                pos.placement === 'top'
                  ? 'absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-stone-900'
                  : 'absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-stone-900'
              }
            />
          </span>,
          document.body,
        )}
    </>
  );
}
