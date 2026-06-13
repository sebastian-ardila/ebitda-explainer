'use client';

import { useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { ArrowUp, MessageCircleQuestion, Square } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Locale, Messages } from '@/lib/i18n';
import { AiAvatar } from './AiAvatar';

function messageText(parts: { type: string; text?: string }[]): string {
  return parts
    .filter((p) => p.type === 'text')
    .map((p) => p.text ?? '')
    .join('');
}

/** Respuesta del asistente con Markdown renderizado y estilos compactos. */
function AssistantMarkdown({ text }: { text: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
        ul: ({ children }) => (
          <ul className="mb-2 list-disc space-y-0.5 pl-4 last:mb-0">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="mb-2 list-decimal space-y-0.5 pl-4 last:mb-0">{children}</ol>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold text-stone-900">{children}</strong>
        ),
        a: ({ children, href }) => (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-emerald-700 underline underline-offset-2"
          >
            {children}
          </a>
        ),
        code: ({ children }) => (
          <code className="rounded bg-stone-200/70 px-1 py-0.5 font-mono text-[12px]">
            {children}
          </code>
        ),
        h1: ({ children }) => <p className="mb-1 font-semibold">{children}</p>,
        h2: ({ children }) => <p className="mb-1 font-semibold">{children}</p>,
        h3: ({ children }) => <p className="mb-1 font-semibold">{children}</p>,
        hr: () => <hr className="my-2 border-stone-200" />,
        blockquote: ({ children }) => (
          <blockquote className="mb-2 border-l-2 border-stone-300 pl-2 text-stone-600 last:mb-0">
            {children}
          </blockquote>
        ),
        table: ({ children }) => (
          <div className="scroll-thin mb-2 overflow-x-auto last:mb-0">
            <table className="w-full border-collapse text-xs">{children}</table>
          </div>
        ),
        th: ({ children }) => (
          <th className="border-b border-stone-200 px-2 py-1 text-left font-semibold">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border-b border-stone-100 px-2 py-1 align-top">{children}</td>
        ),
      }}
    >
      {text}
    </Markdown>
  );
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
  ask = null,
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
  /** Pregunta enviada desde fuera (p. ej. al tocar una sugerencia). */
  ask?: { id: number; text: string } | null;
}) {
  const [transport] = useState(() => new DefaultChatTransport({ api: '/api/chat' }));
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, error, stop } = useChat({ transport });
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Mantener la conversación pegada al fondo mientras llegan mensajes.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, status, expanded]);

  const chatBusy = status === 'submitted' || status === 'streaming';
  // Mientras se genera el análisis o se transmite una respuesta del chat, el
  // botón de acción del composer es "Detener" (como en los chats de LLM).
  const actionBusy = analyzing || chatBusy;

  // Pregunta entrante desde fuera (clic en una sugerencia del análisis).
  const lastAskId = useRef(0);
  useEffect(() => {
    if (!ask || ask.id === lastAskId.current) return;
    lastAskId.current = ask.id;
    if (!actionBusy) send(ask.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);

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
        <div ref={scrollRef} className="scroll-thin min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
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
                    ? 'max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-stone-900 px-3 py-2 text-sm text-white'
                    : 'max-w-[90%] break-words rounded-2xl rounded-bl-sm bg-stone-100 px-3 py-2 text-sm leading-relaxed text-stone-800'
                }
              >
                {m.role === 'user' ? (
                  messageText(m.parts)
                ) : (
                  <AssistantMarkdown text={messageText(m.parts)} />
                )}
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
        <div className="space-y-1.5 px-4 pb-2">
          <p className="text-xs font-medium text-stone-500">{t.chat.suggested}</p>
          {suggestions.map((q, i) => (
            <button
              key={i}
              type="button"
              onClick={() => send(q)}
              className="group flex w-full items-start gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-left text-xs leading-snug text-stone-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-stone-800"
            >
              <MessageCircleQuestion
                size={14}
                className="mt-0.5 shrink-0 text-stone-400 transition-colors group-hover:text-emerald-500"
                aria-hidden="true"
              />
              <span>{q}</span>
            </button>
          ))}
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
        <div className="flex items-center gap-2 rounded-full border border-stone-300 bg-white py-1.5 pl-4 pr-1.5 transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/20">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={onExpand}
            disabled={analyzing}
            placeholder={analyzing ? t.analyzing : t.chat.placeholder}
            style={{ outline: 'none', boxShadow: 'none' }}
            className="min-w-0 flex-1 border-0 bg-transparent py-1 text-base text-stone-800 placeholder:text-stone-400 disabled:text-stone-400 sm:text-sm"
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
