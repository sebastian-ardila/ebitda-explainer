'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Send } from 'lucide-react';
import type { Locale, Messages } from '@/lib/i18n';
import { AiBadge } from './AiBadge';
import { AiAvatar } from './AiAvatar';

function messageText(parts: { type: string; text?: string }[]): string {
  return parts
    .filter((p) => p.type === 'text')
    .map((p) => p.text ?? '')
    .join('');
}

export function ChatPanel({
  t,
  locale,
  context,
  suggestions,
}: {
  t: Messages;
  locale: Locale;
  context: string;
  suggestions: string[];
}) {
  const [transport] = useState(() => new DefaultChatTransport({ api: '/api/chat' }));
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, error } = useChat({ transport });

  const busy = status === 'submitted' || status === 'streaming';

  function send(text: string) {
    const value = text.trim();
    if (!value || busy) return;
    sendMessage({ text: value }, { body: { context, locale } });
    setInput('');
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-base font-semibold text-stone-800">{t.chat.title}</h2>
        <AiBadge t={t} />
      </div>

      {/* Mensajes */}
      <div className="flex-1 space-y-3 overflow-y-auto">
        {messages.length === 0 && (
          <p className="text-sm text-stone-400">{t.chat.empty}</p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={
              m.role === 'user'
                ? 'ml-auto flex justify-end'
                : 'flex items-end gap-2'
            }
          >
            {/* Avatar IA (solo mensajes del asistente) */}
            {m.role !== 'user' && <AiAvatar size="sm" />}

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

        {/* Indicador de "escribiendo" */}
        {busy && (
          <div className="flex items-end gap-2" aria-live="polite" aria-label={t.chat.placeholder}>
            <AiAvatar size="sm" />
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-stone-100 px-3 py-2.5">
              <span
                className="h-1.5 w-1.5 rounded-full bg-stone-400 animate-bounce"
                style={{ animationDelay: '0ms' }}
              />
              <span
                className="h-1.5 w-1.5 rounded-full bg-stone-400 animate-bounce"
                style={{ animationDelay: '150ms' }}
              />
              <span
                className="h-1.5 w-1.5 rounded-full bg-stone-400 animate-bounce"
                style={{ animationDelay: '300ms' }}
              />
            </div>
          </div>
        )}

        {error && <p className="text-sm text-red-600">{t.chat.error}</p>}
      </div>

      {/* Preguntas sugeridas */}
      {messages.length === 0 && suggestions.length > 0 && (
        <div className="mt-3 space-y-2">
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

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-3 flex items-center gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chat.placeholder}
          className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label={t.chat.send}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send size={15} aria-hidden="true" />
          {t.chat.send}
        </button>
      </form>
    </div>
  );
}
