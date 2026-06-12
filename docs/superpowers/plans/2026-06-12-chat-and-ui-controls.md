# Chat, controles de UI y badges de IA — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir a la app Tendencia un chat sobre el análisis, un menú/breadcrumb responsive, botón de detener streaming, el dato de ejemplo como archivo adjunto y badges de "generado con IA".

**Architecture:** Componentes React aislados (uno por responsabilidad) compuestos en `app/page.tsx`. El chat es un módulo con su ruta de backend (`/api/chat`) usando la AI SDK v6 (`useChat` + `streamText`). Las preguntas sugeridas se añaden al schema del análisis para llegar sin llamada extra.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, AI SDK v6 (`ai`, `@ai-sdk/react`, `@ai-sdk/anthropic`), Zod.

**Nota de verificación:** el repo no tiene framework de tests. Cada tarea se verifica con `npm run build` (chequeo de tipos) y, donde aplique, comprobación manual en el navegador con `npm run dev`. Commits frecuentes.

---

### Task 1: Strings i18n

**Files:**
- Modify: `lib/i18n.ts`

- [ ] **Step 1: Añadir las claves nuevas al objeto `es`**

Dentro del objeto `es` (antes del cierre `};` de la línea 48), tras la clave `disclaimer`, añade:

```ts
    menu: { home: 'Inicio', template: 'Plantilla', open: 'Abrir menú', close: 'Cerrar menú' },
    crumb: { home: 'Inicio', preview: 'Vista previa', result: 'Análisis' },
    sampleData: 'Datos de ejemplo',
    sampleFileName: 'ejemplo-ebitda.xlsx',
    viewData: 'Ver datos',
    rowsLabel: (n: number) => `${n} filas`,
    stop: 'Detener',
    stopped: 'Análisis detenido.',
    resume: 'Reanudar',
    aiBadge: 'IA',
    chat: {
      title: 'Pregunta sobre tu análisis',
      placeholder: 'Escribe tu pregunta…',
      send: 'Enviar',
      suggested: 'Preguntas sugeridas',
      open: 'Abrir chat',
      close: 'Cerrar chat',
      error: 'No se pudo responder. Inténtalo de nuevo.',
      empty: 'Hazme una pregunta sobre el análisis.',
    },
```

(Recuerda añadir la coma tras `disclaimer: '...'` si no la tiene.)

- [ ] **Step 2: Añadir las mismas claves al objeto `en`**

Dentro del objeto `en` (antes del cierre `};` de la línea 89), tras `disclaimer`, añade:

```ts
    menu: { home: 'Home', template: 'Template', open: 'Open menu', close: 'Close menu' },
    crumb: { home: 'Home', preview: 'Preview', result: 'Analysis' },
    sampleData: 'Sample data',
    sampleFileName: 'ejemplo-ebitda.xlsx',
    viewData: 'View data',
    rowsLabel: (n: number) => `${n} rows`,
    stop: 'Stop',
    stopped: 'Analysis stopped.',
    resume: 'Resume',
    aiBadge: 'AI',
    chat: {
      title: 'Ask about your analysis',
      placeholder: 'Type your question…',
      send: 'Send',
      suggested: 'Suggested questions',
      open: 'Open chat',
      close: 'Close chat',
      error: "Couldn't answer. Try again.",
      empty: 'Ask me a question about the analysis.',
    },
```

- [ ] **Step 3: Verificar tipos**

Run: `npm run build`
Expected: build OK. (El tipo `Messages = typeof es` recoge automáticamente las claves nuevas, incluida `rowsLabel: (n: number) => string`.)

- [ ] **Step 4: Commit**

```bash
git add lib/i18n.ts
git commit -m "feat(i18n): strings de menú, breadcrumb, chat, detener y badge"
```

---

### Task 2: Componente AiBadge

**Files:**
- Create: `components/AiBadge.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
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
```

- [ ] **Step 2: Verificar tipos**

Run: `npm run build`
Expected: build OK.

- [ ] **Step 3: Commit**

```bash
git add components/AiBadge.tsx
git commit -m "feat: componente AiBadge"
```

---

### Task 3: Preguntas de seguimiento en el schema y prompt

**Files:**
- Modify: `lib/schema.ts`
- Modify: `app/api/analyze/route.ts:32-40`

- [ ] **Step 1: Añadir `followUpQuestions` al schema**

En `lib/schema.ts`, dentro de `z.object({ ... })`, tras el bloque `suggestions` (línea 49, antes del `})` de cierre del objeto en la línea 50), añade:

```ts
  followUpQuestions: z
    .array(z.string())
    .describe('3-4 preguntas de seguimiento, cortas y accionables, que el usuario podría querer hacer sobre este análisis'),
```

- [ ] **Step 2: Ampliar el system prompt del análisis**

En `app/api/analyze/route.ts`, en la cadena `system` (línea 33-40), añade una frase antes de la última línea (`Redacta TODO el contenido...`):

```ts
      'Incluye además en followUpQuestions entre 3 y 4 preguntas de seguimiento, cortas y accionables, ' +
      'que el usuario podría querer hacerle a un analista sobre este análisis. ' +
```

- [ ] **Step 3: Verificar tipos y arranque**

Run: `npm run build`
Expected: build OK. El tipo `Analisis` ahora incluye `followUpQuestions: string[]`.

- [ ] **Step 4: Commit**

```bash
git add lib/schema.ts app/api/analyze/route.ts
git commit -m "feat: followUpQuestions generadas con el análisis"
```

---

### Task 4: Componente AppHeader (menú responsive)

**Files:**
- Create: `components/AppHeader.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
'use client';

import { useState } from 'react';
import type { Locale, Messages } from '@/lib/i18n';
import { LanguageToggle } from './LanguageToggle';

export function AppHeader({
  t,
  locale,
  onLocaleChange,
  onHome,
  onTemplate,
}: {
  t: Messages;
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  onHome: () => void;
  onTemplate: () => void;
}) {
  const [open, setOpen] = useState(false);

  const links = (
    <>
      <button
        type="button"
        onClick={() => {
          onHome();
          setOpen(false);
        }}
        className="text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        {t.menu.home}
      </button>
      <button
        type="button"
        onClick={() => {
          onTemplate();
          setOpen(false);
        }}
        className="text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        {t.menu.template}
      </button>
      <LanguageToggle locale={locale} onChange={onLocaleChange} />
    </>
  );

  return (
    <header className="mb-4">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onHome}
          className="text-left text-xl font-bold tracking-tight text-stone-900"
        >
          {t.appName}
        </button>

        {/* Escritorio */}
        <nav className="hidden items-center gap-5 sm:flex">{links}</nav>

        {/* Móvil: hamburguesa */}
        <button
          type="button"
          aria-label={open ? t.menu.close : t.menu.open}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-stone-700 hover:bg-stone-100 sm:hidden"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Panel móvil desplegable */}
      {open && (
        <nav
          id="mobile-menu"
          className="mt-3 flex flex-col items-start gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:hidden"
        >
          {links}
        </nav>
      )}
    </header>
  );
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npm run build`
Expected: build OK.

- [ ] **Step 3: Commit**

```bash
git add components/AppHeader.tsx
git commit -m "feat: AppHeader con menú responsive"
```

---

### Task 5: Componente Breadcrumb

**Files:**
- Create: `components/Breadcrumb.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
import type { Messages } from '@/lib/i18n';

export type Stage = 'upload' | 'confirm' | 'result';

export function Breadcrumb({
  t,
  stage,
  onHome,
}: {
  t: Messages;
  stage: Stage;
  onHome: () => void;
}) {
  const current =
    stage === 'confirm' ? t.crumb.preview : stage === 'result' ? t.crumb.result : null;

  return (
    <nav aria-label="breadcrumb" className="mb-6">
      <ol className="flex items-center gap-2 text-sm text-stone-500">
        <li>
          {current ? (
            <button
              type="button"
              onClick={onHome}
              className="text-stone-500 underline-offset-2 hover:text-stone-800 hover:underline"
            >
              {t.crumb.home}
            </button>
          ) : (
            <span aria-current="page" className="font-medium text-stone-800">
              {t.crumb.home}
            </span>
          )}
        </li>
        {current && (
          <li className="flex items-center gap-2">
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="font-medium text-stone-800">
              {current}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npm run build`
Expected: build OK.

- [ ] **Step 3: Commit**

```bash
git add components/Breadcrumb.tsx
git commit -m "feat: componente Breadcrumb por etapa"
```

---

### Task 6: Componente SampleFileCard

**Files:**
- Create: `components/SampleFileCard.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
import type { Messages } from '@/lib/i18n';

export function SampleFileCard({
  t,
  rowCount,
  onView,
  onAnalyze,
}: {
  t: Messages;
  rowCount: number;
  onView: () => void;
  onAnalyze: () => void;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-medium text-stone-500">{t.sampleData}</h2>
      <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="text-2xl">📄</span>
          <div>
            <p className="text-sm font-medium text-stone-800">{t.sampleFileName}</p>
            <p className="text-xs text-stone-500">{t.rowsLabel(rowCount)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onView}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            👁 {t.viewData}
          </button>
          <button
            type="button"
            onClick={onAnalyze}
            className="rounded-lg bg-stone-900 px-3 py-2 text-sm font-semibold text-white hover:bg-stone-700"
          >
            ▶ {t.analyze}
          </button>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npm run build`
Expected: build OK.

- [ ] **Step 3: Commit**

```bash
git add components/SampleFileCard.tsx
git commit -m "feat: SampleFileCard (ejemplo como archivo adjunto)"
```

---

### Task 7: Integrar header, breadcrumb, ejemplo y detener/reanudar en page.tsx

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Actualizar imports y extraer `stop` del hook**

En `app/page.tsx`, reemplaza el bloque de imports de componentes (líneas 23-28) por:

```tsx
import { FileDrop } from '@/components/FileDrop';
import { ColumnConfirm } from '@/components/ColumnConfirm';
import { AnalysisChart, type ChartPoint } from '@/components/AnalysisChart';
import { DriverCard } from '@/components/DriverCard';
import { SuggestionCard } from '@/components/SuggestionCard';
import { AppHeader } from '@/components/AppHeader';
import { Breadcrumb } from '@/components/Breadcrumb';
import { SampleFileCard } from '@/components/SampleFileCard';
import { AiBadge } from '@/components/AiBadge';
```

(Se elimina el import de `LanguageToggle`: ahora se usa dentro de `AppHeader`.)

- [ ] **Step 2: Añadir estado `stopped` y exponer `stop`**

Cambia la desestructuración de `useObject` (línea 55) para incluir `stop`:

```tsx
  const { object, submit, isLoading, error, clear, stop } = useObject({
```

Añade el estado `stopped` junto a los demás `useState` (tras la línea 49 `const [feedback...]`):

```tsx
  const [stopped, setStopped] = useState(false);
```

- [ ] **Step 3: Resetear `stopped` en `startAnalysis` y `handleReset`**

En `startAnalysis` (tras `setFeedback(null);`, línea 74) añade:

```tsx
    setStopped(false);
```

En `handleReset` (tras `setFeedback(null);`, línea 133) añade:

```tsx
    setStopped(false);
```

- [ ] **Step 4: Dividir `handleExample` en `verEjemplo` y `analizarEjemplo`**

Reemplaza la función `handleExample` (líneas 105-113) por:

```tsx
  function loadSample() {
    setUploadError(null);
    setRows(sampleRows);
    setColumns(detectColumns(sampleRows));
    setMetric(SAMPLE_METRIC);
    setPeriodCol(SAMPLE_PERIOD_COL);
  }

  function verEjemplo() {
    track('example_loaded', { mode: 'preview' });
    loadSample();
    setStage('confirm');
  }

  function analizarEjemplo() {
    track('example_loaded', { mode: 'direct' });
    loadSample();
    startAnalysis(sampleRows, SAMPLE_METRIC, SAMPLE_PERIOD_COL);
  }
```

- [ ] **Step 5: Añadir handler `handleStop`**

Tras `analizarEjemplo`, añade:

```tsx
  function handleStop() {
    stop();
    setStopped(true);
    track('analysis_stopped');
  }

  function handleResume() {
    if (!lastPayload) return;
    setStopped(false);
    clear();
    track('analysis_started', { metric: lastPayload.metrica, resume: true });
    submit({ ...lastPayload, locale });
  }
```

- [ ] **Step 6: Reemplazar el `<header>` por `AppHeader` + `Breadcrumb`**

Reemplaza el bloque `<header>...</header>` (líneas 157-163) por:

```tsx
      <AppHeader
        t={t}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        onHome={handleReset}
        onTemplate={downloadSampleXlsx}
      />
      <Breadcrumb t={t} stage={stage} onHome={handleReset} />
```

- [ ] **Step 7: Reemplazar el botón de ejemplo por `SampleFileCard` en la etapa upload**

En el bloque `stage === 'upload'`, reemplaza el `<div className="flex flex-col items-center gap-3 pt-2">...</div>` (líneas 173-188, los dos botones) por:

```tsx
          <SampleFileCard
            t={t}
            rowCount={sampleRows.length}
            onView={verEjemplo}
            onAnalyze={analizarEjemplo}
          />
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={downloadSampleXlsx}
              className="text-sm text-stone-500 underline-offset-2 hover:text-stone-800 hover:underline"
            >
              {t.downloadTemplate}
            </button>
          </div>
```

- [ ] **Step 8: Añadir botón Detener / aviso Reanudar en la etapa result**

Reemplaza el bloque del indicador de carga (líneas 282-286, el `{isLoading && (<p ...>{t.analyzing}</p>)}`) por:

```tsx
          {isLoading && (
            <div className="flex items-center gap-3" aria-live="polite">
              <p className="text-sm text-stone-500">{t.analyzing}</p>
              <button
                type="button"
                onClick={handleStop}
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                ■ {t.stop}
              </button>
            </div>
          )}

          {stopped && !isLoading && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <span>{t.stopped}</span>
              <button
                type="button"
                onClick={handleResume}
                className="font-semibold underline underline-offset-2"
              >
                {t.resume}
              </button>
            </div>
          )}
```

- [ ] **Step 9: Verificar build**

Run: `npm run build`
Expected: build OK, sin referencias a `LanguageToggle` ni `handleExample`.

- [ ] **Step 10: Verificación manual**

Run: `npm run dev` y abre la URL.
Expected:
- Cabecera con Inicio/Plantilla/Idioma; en móvil (DevTools responsive) sale hamburguesa que abre/cierra.
- Breadcrumb cambia: `Inicio` → `Inicio › Análisis` al analizar.
- Tarjeta de ejemplo: "Ver datos" lleva a la tabla de vista previa; "Analizar" va directo al resultado.
- Durante el análisis aparece "Detener"; al pulsarlo, se conserva lo parcial y aparece "Análisis detenido" + "Reanudar".

- [ ] **Step 11: Commit**

```bash
git add app/page.tsx
git commit -m "feat: integrar header, breadcrumb, ejemplo adjunto y detener/reanudar"
```

---

### Task 8: Badges de IA en las secciones del resultado

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Badge junto al titular**

En la etapa result, reemplaza el bloque del headline (líneas ~217-223) por:

```tsx
          {object?.headline ? (
            <div className="flex items-start gap-2">
              <h2 className="text-xl font-bold leading-snug text-stone-900 sm:text-2xl">
                {object.headline}
              </h2>
              <AiBadge t={t} className="mt-1 shrink-0" />
            </div>
          ) : (
            isLoading && <Skeleton className="h-8 w-3/4" />
          )}
```

- [ ] **Step 2: Badge en la cabecera de "¿Por qué se movió?"**

Reemplaza `<h2 className="mb-3 text-lg font-semibold text-stone-800">{t.whyMoved}</h2>` por:

```tsx
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-stone-800">
                {t.whyMoved} <AiBadge t={t} />
              </h2>
```

- [ ] **Step 3: Badge en la cabecera de "Qué hacer a futuro"**

Reemplaza `<h2 className="mb-3 text-lg font-semibold text-stone-800">{t.whatToDo}</h2>` por:

```tsx
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-stone-800">
                {t.whatToDo} <AiBadge t={t} />
              </h2>
```

- [ ] **Step 4: Badge en el gráfico**

En el bloque del gráfico, envuelve `<AnalysisChart .../>` para añadir el badge encima:

```tsx
          {series.length >= 2 ? (
            <div className="space-y-2">
              <div className="flex justify-end">
                <AiBadge t={t} />
              </div>
              <AnalysisChart
                series={series}
                meta={{
                  title: object?.chart?.title,
                  unit: object?.chart?.unit,
                  yLabel: object?.chart?.yLabel,
                }}
              />
            </div>
          ) : (
            isLoading && <Skeleton className="h-72 w-full" />
          )}
```

- [ ] **Step 5: Verificar build y vista**

Run: `npm run build`
Expected: build OK. En `npm run dev`, el resultado muestra la píldora `✨ IA` en titular, gráfico y ambas secciones.

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx
git commit -m "feat: badges de IA en las secciones generadas"
```

---

### Task 9: Ruta de backend del chat

**Files:**
- Create: `app/api/chat/route.ts`

- [ ] **Step 1: Crear la ruta**

```ts
import { streamText, convertToModelMessages, type UIMessage } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';

export const maxDuration = 60;

export async function POST(req: Request) {
  const { messages, context, locale } = (await req.json()) as {
    messages?: UIMessage[];
    context?: string;
    locale?: 'es' | 'en';
  };

  if (!messages || !context) {
    return Response.json(
      { error: 'messages y context son requeridos' },
      { status: 400 },
    );
  }

  const idioma = locale === 'es' ? 'español' : 'inglés';

  const result = streamText({
    model: anthropic(process.env.ANALYSIS_MODEL ?? 'claude-sonnet-4-6'),
    maxOutputTokens: Number(process.env.MAX_OUTPUT_TOKENS ?? 2048),
    system:
      'Eres un analista financiero que responde preguntas sobre un análisis ya generado. ' +
      'Usa EXCLUSIVAMENTE el contexto proporcionado (la tabla de datos y el análisis). ' +
      'No inventes datos que no estén en el contexto; si algo no se puede responder con él, dilo. ' +
      'Sé conciso y concreto. ' +
      `Responde SIEMPRE en ${idioma}.\n\n` +
      `--- CONTEXTO ---\n${context}\n--- FIN DEL CONTEXTO ---`,
    messages: convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
```

- [ ] **Step 2: Verificar build**

Run: `npm run build`
Expected: build OK.

- [ ] **Step 3: Commit**

```bash
git add app/api/chat/route.ts
git commit -m "feat: ruta /api/chat con streaming sobre el contexto del análisis"
```

---

### Task 10: Componente ChatPanel

**Files:**
- Create: `components/ChatPanel.tsx`

- [ ] **Step 1: Crear el componente**

```tsx
'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import type { Locale, Messages } from '@/lib/i18n';
import { AiBadge } from './AiBadge';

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
                ? 'ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-stone-900 px-3 py-2 text-sm text-white'
                : 'mr-auto max-w-[90%] rounded-2xl rounded-bl-sm bg-stone-100 px-3 py-2 text-sm text-stone-800'
            }
          >
            {messageText(m.parts)}
          </div>
        ))}
        {busy && (
          <p className="text-sm text-stone-400" aria-live="polite">
            …
          </p>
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
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t.chat.send}
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 2: Verificar build**

Run: `npm run build`
Expected: build OK.

- [ ] **Step 3: Commit**

```bash
git add components/ChatPanel.tsx
git commit -m "feat: componente ChatPanel con sugeridas y streaming"
```

---

### Task 11: Integrar el chat en el resultado con layout responsive

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Importar ChatPanel y añadir estado `chatOpen`**

Añade el import junto a los demás componentes:

```tsx
import { ChatPanel } from '@/components/ChatPanel';
```

Añade el estado junto a los otros `useState`:

```tsx
  const [chatOpen, setChatOpen] = useState(false);
```

- [ ] **Step 2: Construir el contexto y las sugeridas del chat**

Tras el cálculo de `suggestions` (línea ~148-153), añade:

```tsx
  const followUps = (object?.followUpQuestions ?? []).filter(
    (q): q is string => typeof q === 'string' && q.length > 0,
  );

  const chatContext = useMemo(() => {
    if (!object) return '';
    return [
      lastPayload?.tablaMarkdown ?? '',
      '',
      object.headline ? `Conclusión: ${object.headline}` : '',
      drivers.length
        ? 'Drivers:\n' + drivers.map((d) => `- ${d?.period}: ${d?.cause}`).join('\n')
        : '',
      suggestions.length
        ? 'Sugerencias:\n' + suggestions.map((s) => `- ${s?.title}: ${s?.rationale}`).join('\n')
        : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [object, lastPayload, drivers, suggestions]);

  const chatReady = !isLoading && !error && Boolean(object?.headline);
```

- [ ] **Step 3: Envolver el contenido de result en un layout de dos columnas**

En la etapa `result`, cambia el contenedor. Reemplaza la apertura:

```tsx
      {stage === 'result' && (
        <div className="space-y-8">
```

por:

```tsx
      {stage === 'result' && (
        <div className="lg:flex lg:gap-8">
          <div className="min-w-0 flex-1 space-y-8">
```

Y el cierre de ese `<div className="space-y-8">` (la línea `</div>` que precede al cierre de `{stage === 'result' && (`, justo después del disclaimer en la línea ~352-353) ciérralo y añade la columna del chat. Reemplaza:

```tsx
          {/* Disclaimer (RF-9) */}
          <p className="text-xs leading-relaxed text-stone-400">{t.disclaimer}</p>
        </div>
      )}
```

por:

```tsx
            {/* Disclaimer (RF-9) */}
            <p className="text-xs leading-relaxed text-stone-400">{t.disclaimer}</p>
          </div>

          {/* Chat: columna fija en escritorio */}
          {chatReady && (
            <aside className="hidden w-96 shrink-0 lg:block">
              <div className="sticky top-6 max-h-[calc(100vh-3rem)] rounded-2xl border border-stone-200 bg-white p-4">
                <ChatPanel t={t} locale={locale} context={chatContext} suggestions={followUps} />
              </div>
            </aside>
          )}
        </div>
      )}
```

- [ ] **Step 4: Botón flotante + drawer del chat en móvil/tablet**

Justo antes del cierre `</main>` (línea ~355), añade:

```tsx
      {/* Chat móvil/tablet: botón flotante + panel deslizante */}
      {stage === 'result' && chatReady && (
        <div className="lg:hidden">
          {!chatOpen && (
            <button
              type="button"
              aria-label={t.chat.open}
              onClick={() => setChatOpen(true)}
              className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-2xl text-white shadow-lg hover:bg-emerald-700"
            >
              💬
            </button>
          )}
          {chatOpen && (
            <div className="fixed inset-0 z-40 flex flex-col bg-black/30">
              <button
                type="button"
                aria-label={t.chat.close}
                onClick={() => setChatOpen(false)}
                className="flex-1"
              />
              <div className="max-h-[85vh] rounded-t-2xl bg-white p-4">
                <div className="mb-2 flex justify-end">
                  <button
                    type="button"
                    aria-label={t.chat.close}
                    onClick={() => setChatOpen(false)}
                    className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
                  >
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="h-[65vh]">
                  <ChatPanel t={t} locale={locale} context={chatContext} suggestions={followUps} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
```

- [ ] **Step 5: Verificar build**

Run: `npm run build`
Expected: build OK.

- [ ] **Step 6: Verificación manual (responsive)**

Run: `npm run dev`. Genera un análisis (botón Analizar del ejemplo) y comprueba:
- Escritorio (ancho ≥1024px): el chat aparece como columna fija a la derecha; las preguntas sugeridas son chips; al pulsarlas o escribir, responde en streaming; cada respuesta lleva badge IA.
- Tablet/móvil (DevTools responsive <1024px): no hay columna; aparece botón flotante 💬 que abre el chat como panel inferior; se cierra con la X o tocando fuera.
- El análisis sigue legible en ambos tamaños.

- [ ] **Step 7: Commit**

```bash
git add app/page.tsx
git commit -m "feat: integrar ChatPanel con layout responsive (sidebar + drawer)"
```

---

### Task 12: Verificación final

**Files:** ninguno (solo verificación)

- [ ] **Step 1: Build completo**

Run: `npm run build`
Expected: build OK sin errores ni warnings de tipos.

- [ ] **Step 2: Repaso manual integral**

Run: `npm run dev`. Recorre el flujo completo en escritorio y en móvil:
1. Cabecera responsive (menú hamburguesa en móvil), Inicio y Plantilla funcionan.
2. Breadcrumb correcto en cada etapa.
3. Tarjeta de ejemplo: "Ver datos" → vista previa; "Analizar" → resultado.
4. Subida de archivo real sigue funcionando (drag/click → vista previa → analizar).
5. Detener durante el streaming conserva lo parcial; Reanudar relanza.
6. Badges ✨ IA en titular, gráfico, secciones y respuestas del chat.
7. Chat: sugeridas, preguntar, streaming, responsive (sidebar/drawer).
8. Cambio de idioma re-genera y traduce toda la UI nueva.

- [ ] **Step 3: Commit final (si hubo ajustes)**

```bash
git add -A
git commit -m "chore: verificación final del feature"
```

---

## Self-Review (completado)

- **Cobertura del spec:** §1 AppHeader→Task 4/7; §2 Breadcrumb→Task 5/7; §3 Detener→Task 7; §4 SampleFileCard→Task 6/7; §5 Chat→Task 9/10/11; §6 AiBadge→Task 2/8/10; §7 followUpQuestions→Task 3; strings i18n→Task 1. Sin huecos.
- **Placeholders:** ninguno; todo el código está completo.
- **Consistencia de tipos:** `Stage` se define en `Breadcrumb.tsx` y coincide con el `Stage` local de `page.tsx` (mismo union `'upload'|'confirm'|'result'`); `followUpQuestions: string[]` usado en Task 3 y consumido en Task 11; props de cada componente coinciden con su uso en `page.tsx`.
