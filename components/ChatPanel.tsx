'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { ArrowUp, Square } from 'lucide-react';
import type { Locale, Messages } from '@/lib/i18n';
import { AiAvatar } from './AiAvatar';

function messageText(parts: { type: string; text?: string }[]): string {
  return parts
    .filter((p) => p.type === 'text')
    .map((p) => p.text ?? '')
    .join('');
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-stone-100 px-3 py-2.5">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400" />
    </div>
  );
}

export function ChatPanel({
  t,
  locale,
  context,
  suggestions,
  expanded,
  onExpand,
  analyzing = false,
  onStopAnalysis,
}: {
  t: Messages;
  locale: Locale;
  context: string;
  suggestions: string[];
  /** Si el asistente está expandido (muestra la conversación). */
  expanded: boolean;
  /** Pedir al contenedor que expanda el asistente (p. ej. al enfocar el input). */
  onExpand: () => void;
  /** El análisis principal se está generando (streaming de useObject). */
  analyzing?: boolean;
  /** Detener el análisis principal. */
  onStopAnalysis?: () => void;
}) {
  const [transport] = useState(() => new DefaultChatTransport({ api: '/api/chat' }));
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, error, stop } = useChat({ transport });

  const chatBusy = status === 'submitted' || status === 'streaming';
  // Mientras se genera el análisis o se transmite una respuesta del chat, el
  // botón de acción del composer es "Detener" (como en los chats de LLM).
  const actionBusy = analyzing || chatBusy;

  function send(text: string) {
    const value = text.trim();
    if (!value || actionBusy) return;
    sendMessage({ text: value }, { body: { context, locale } });
    setInput('');
    onExpand();
  }

  function handleAction() {
    if (analyzing) {
      onStopAnalysis?.();
      return;
    }
    if (chatBusy) {
      stop();
      return;
    }
    send(input);
  }

  const showSuggestions =
    expanded && !analyzing && messages.length === 0 && suggestions.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Conversación (solo cuando está expandido) */}
      {expanded && (
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
          {!analyzing && messages.length === 0 && (
            <p className="text-sm text-stone-400">{t.chat.empty}</p>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={m.role === 'user' ? 'flex justify-end' : 'flex items-end gap-2'}
            >
              {m.role !== 'user' && <AiAvatar size="sm" className="shrink-0" />}
              <div
                className={
                  m.role === 'user'
                    ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-stone-900 px-3 py-2 text-sm text-white'
                    : 'max-w-[90%] rounded-2xl rounded-bl-sm bg-stone-100 px-3 py-2 text-sm text-stone-800'
                }
              >
                {messageText(m.parts)}
              </div>
            </div>
          ))}

          {/* Indicador de "generando" (análisis o respuesta del chat) */}
          {actionBusy && (
            <div className="flex items-end gap-2" aria-live="polite">
              <AiAvatar size="sm" className="shrink-0" />
              <TypingDots />
            </div>
          )}

          {error && <p className="text-sm text-red-600">{t.chat.error}</p>}
        </div>
      )}

      {/* Preguntas sugeridas */}
      {showSuggestions && (
        <div className="space-y-2 px-4 pb-2">
          <p className="text-xs font-medium text-stone-500">{t.chat.suggested}</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => send(q)}
                className="rounded-full border border-stone-300 px-3 py-1.5 text-left text-xs text-stone-700 hover:bg-stone-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Composer (siempre visible) — estilo chat de LLM */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!actionBusy) send(input);
        }}
        className="p-3"
      >
        <div className="flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-3 py-1.5 transition-colors focus-within:border-emerald-500">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={onExpand}
            disabled={analyzing}
            placeholder={analyzing ? t.analyzing : t.chat.placeholder}
            className="flex-1 bg-transparent py-1.5 text-sm focus:outline-none disabled:text-stone-400"
          />
          <button
            type="button"
            onClick={handleAction}
            disabled={!actionBusy && !input.trim()}
            aria-label={actionBusy ? t.stop : t.chat.send}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
          >
            {actionBusy ? (
              <Square size={14} fill="currentColor" aria-hidden="true" />
            ) : (
              <ArrowUp size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
