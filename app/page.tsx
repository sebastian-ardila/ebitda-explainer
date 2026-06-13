'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { experimental_useObject as useObject } from '@ai-sdk/react';
import {
  Activity,
  ChevronDown,
  Lightbulb,
  Play,
  Sparkles,
  Table,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
} from 'lucide-react';

import { analisisSchema } from '@/lib/schema';
import { detectLocale, messages, type Locale } from '@/lib/i18n';
import {
  detectColumns,
  parseFile,
  tableToMarkdown,
  type ColumnInfo,
  type Row,
} from '@/lib/parse';
import { downloadSampleXlsx } from '@/lib/sample-data';
import {
  SAMPLE_DATASETS,
  downloadDatasetXlsx,
  type SampleDataset,
} from '@/lib/mock-results';
import { trendSummary } from '@/lib/trend';
import { track } from '@/lib/analytics';

import { FileDrop } from '@/components/FileDrop';
import { ColumnConfirm } from '@/components/ColumnConfirm';
import { AnalysisChart, type ChartPoint } from '@/components/AnalysisChart';
import { AnalysisProgress } from '@/components/AnalysisProgress';
import { DriverCard } from '@/components/DriverCard';
import { SuggestionCard } from '@/components/SuggestionCard';
import { AppHeader } from '@/components/AppHeader';
import { SampleCard } from '@/components/SampleCard';
import { AiAvatar } from '@/components/AiAvatar';
import { ChatPanel } from '@/components/ChatPanel';

const IMPACT_ORDER: Record<string, number> = { alto: 0, medio: 1, bajo: 2 };

function Skeleton({ className }: { className: string }) {
  return <div className={`skeleton-shimmer rounded-lg ${className}`} />;
}

function StepBadge({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-stone-900 text-[11px] font-bold text-white"
    >
      {n}
    </span>
  );
}

export default function Home() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(detectLocale()), []);
  const t = messages[locale];

  const [rows, setRows] = useState<Row[] | null>(null);
  const [columns, setColumns] = useState<ColumnInfo | null>(null);
  const [metric, setMetric] = useState('');
  const [periodCol, setPeriodCol] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [stopped, setStopped] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'data' | 'analysis'>('analysis');
  const [userDataset, setUserDataset] = useState<SampleDataset | null>(null);
  const [lastPayload, setLastPayload] = useState<{
    tablaMarkdown: string;
    metrica: string;
  } | null>(null);

  const resultRef = useRef<HTMLElement | null>(null);

  const { object, submit, isLoading, error, clear, stop } = useObject({
    api: '/api/analyze',
    schema: analisisSchema,
    onFinish({ object }) {
      if (object) track('analysis_completed');
    },
    onError() {
      track('analysis_failed');
    },
  });

  function startAnalysis(
    tableRows: Row[],
    metrica: string,
    periodo: string,
    localeOverride?: Locale,
  ) {
    const tablaMarkdown = tableToMarkdown(tableRows, periodo);
    setLastPayload({ tablaMarkdown, metrica });
    setFeedback(null);
    setStopped(false);
    clear();
    track('analysis_started', { metric: metrica });
    submit({ tablaMarkdown, metrica, locale: localeOverride ?? locale });
    setChatOpen(true);
    setActiveTab('analysis');
    // En móvil (una columna) lleva al usuario hasta el resultado.
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() =>
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      );
    }
  }

  async function handleFile(file: File) {
    setUploadError(null);
    try {
      const parsed = await parseFile(file);
      const cols = detectColumns(parsed);
      if (cols.numeric.length === 0) {
        setUploadError(t.errors.noNumeric);
        return;
      }
      track('file_uploaded', { rows: parsed.length });
      // Preview tipo "ejemplo": tarjeta con título, resumen de tendencia y
      // mini-gráfico, derivados de forma determinista del archivo. El usuario
      // luego pulsa "Ver datos" o "Analizar".
      const metricCol = cols.numeric[0];
      const period = cols.period ?? cols.all[0];
      const values = parsed.map((r) => Number(r[metricCol]) || 0);
      const baseName = file.name.replace(/\.[^./\\]+$/, '') || file.name;
      setUserDataset({
        id: 'user',
        name: { es: baseName, en: baseName },
        summary: trendSummary(values),
        rows: parsed,
        metric: metricCol,
        periodCol: period,
      });
      if (!cols.period) setUploadError(t.errors.noPeriod);
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      if (code === 'TOO_MANY_ROWS') setUploadError(t.errors.tooManyRows);
      else if (code === 'EMPTY_FILE') setUploadError(t.errors.empty);
      else setUploadError(t.errors.badFile);
    }
  }

  function loadDataset(d: SampleDataset) {
    setUploadError(null);
    setRows(d.rows);
    setColumns(detectColumns(d.rows));
    setMetric(d.metric);
    setPeriodCol(d.periodCol);
  }

  function verDataset(d: SampleDataset) {
    track('example_loaded', { mode: 'preview', id: d.id });
    loadDataset(d);
    setActiveTab('data');
  }

  function analizarDataset(d: SampleDataset) {
    track('example_loaded', { mode: 'direct', id: d.id });
    loadDataset(d);
    startAnalysis(d.rows, d.metric, d.periodCol);
  }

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

  function handleLocaleChange(next: Locale) {
    setLocale(next);
    // RF-8: cambiar idioma re-genera el análisis en el idioma elegido
    if (lastPayload && !isLoading) {
      setFeedback(null);
      clear();
      submit({ ...lastPayload, locale: next });
    }
  }

  function handleReset() {
    track('analyze_another_clicked');
    clear();
    setRows(null);
    setColumns(null);
    setMetric('');
    setPeriodCol('');
    setUploadError(null);
    setFeedback(null);
    setStopped(false);
    setChatOpen(false);
    setUserDataset(null);
    setActiveTab('analysis');
    setLastPayload(null);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const series: ChartPoint[] = useMemo(
    () =>
      (object?.chart?.series ?? []).filter(
        (p): p is ChartPoint =>
          Boolean(p && typeof p.date === 'string' && typeof p.value === 'number'),
      ),
    [object?.chart?.series],
  );

  const drivers = (object?.drivers ?? []).filter(Boolean);
  const suggestions = [...(object?.suggestions ?? [])]
    .filter(Boolean)
    .sort(
      (a, b) =>
        (IMPACT_ORDER[a?.impact ?? ''] ?? 9) - (IMPACT_ORDER[b?.impact ?? ''] ?? 9),
    );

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

  const hasAnalysis = Boolean(lastPayload);
  const chatReady = !isLoading && !error && Boolean(object?.headline);
  // El asistente flotante se abre solo mientras se genera y permanece abierto al
  // terminar; el usuario puede cerrarlo (se colapsa a un botón).
  const assistantOpen = isLoading || chatOpen;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-40 pt-2 sm:px-6">
      <AppHeader
        t={t}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        onHome={handleReset}
        onTemplate={downloadSampleXlsx}
      />

      {/* Hero compacto (solo antes del primer análisis) */}
      {!hasAnalysis && (
        <div className="mb-6 space-y-1">
          <h1 className="text-balance text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
            {t.heroTitle}
          </h1>
          <p className="max-w-2xl text-pretty text-sm text-stone-500">{t.heroSubtitle}</p>
        </div>
      )}

      {/* Layout de una sola página: datos a la izquierda, análisis a la derecha */}
      <div className="grid gap-5 md:grid-cols-[minmax(280px,330px)_minmax(0,1fr)] md:items-start lg:gap-6 lg:grid-cols-[minmax(300px,360px)_minmax(0,1fr)]">
        {/* ── Columna izquierda: subir + configurar ── */}
        <aside className="scroll-thin space-y-4 md:sticky md:top-20 md:max-h-[calc(100vh-6rem)] md:overflow-y-auto md:pb-2 md:pr-1">
          <section className="fade-rise rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-stone-800">
              <StepBadge n={1} />
              {t.steps.upload}
            </h2>
            <FileDrop t={t} compact onFile={handleFile} onError={setUploadError} />
            {uploadError && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {uploadError}
              </p>
            )}
            {userDataset && (
              <div className="mt-3 space-y-2.5">
                <h3 className="text-xs font-medium text-stone-500">{t.yourFile}</h3>
                <SampleCard
                  t={t}
                  title={userDataset.name[locale]}
                  summary={userDataset.summary[locale]}
                  rowCount={userDataset.rows.length}
                  values={userDataset.rows.map((r) => Number(r[userDataset.metric]) || 0)}
                  onView={() => verDataset(userDataset)}
                  onAnalyze={() => analizarDataset(userDataset)}
                  highlighted
                />
              </div>
            )}

            <div className="mt-3 space-y-2.5">
              <h3 className="text-xs font-medium text-stone-500">{t.examplesTitle}</h3>
              {SAMPLE_DATASETS.map((d) => (
                <SampleCard
                  key={d.id}
                  t={t}
                  title={d.name[locale]}
                  summary={d.summary[locale]}
                  rowCount={d.rows.length}
                  values={d.rows.map((r) => Number(r[d.metric]) || 0)}
                  onView={() => verDataset(d)}
                  onAnalyze={() => analizarDataset(d)}
                  onDownload={() => downloadDatasetXlsx(d)}
                />
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-stone-400">{t.privacyNote}</p>
          </section>

        </aside>

        {/* ── Columna derecha: resultado ── */}
        <section ref={resultRef} className="min-w-0 scroll-mt-20">
          {/* Pestañas: Datos / Análisis */}
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-stone-200">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('data')}
                className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'data'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                {t.tabs.data}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('analysis')}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'analysis'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                {t.tabs.analysis}
                {isLoading && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500"
                  />
                )}
              </button>
            </div>
            {lastPayload && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                <Sparkles size={12} aria-hidden="true" />
                {lastPayload.metrica}
              </span>
            )}
          </div>

          {activeTab === 'data' ? (
            rows && columns ? (
              <ColumnConfirm
                t={t}
                rows={rows}
                columns={columns}
                metric={metric}
                periodCol={periodCol}
                onMetricChange={setMetric}
                onPeriodChange={setPeriodCol}
                onConfirm={() => startAnalysis(rows, metric, periodCol)}
                analyzing={isLoading}
                locale={locale}
              />
            ) : (
              <div className="flex min-h-[380px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-stone-200 bg-white/60 p-8 text-center">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-400"
                >
                  <Table size={22} />
                </span>
                <p className="max-w-sm text-sm text-stone-500">{t.dataHint}</p>
              </div>
            )
          ) : !hasAnalysis && !isLoading ? (
            /* Estado vacío */
            <div className="flex min-h-[380px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-stone-200 bg-white/60 p-8 text-center">
              <span
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-400"
              >
                <TrendingUp size={22} />
              </span>
              <p className="font-semibold text-stone-700">{t.emptyTitle}</p>
              <p className="max-w-sm text-sm text-stone-500">{t.emptySubtitle}</p>
              <button
                type="button"
                onClick={() => analizarDataset(SAMPLE_DATASETS[0])}
                className="btn-press mt-1 inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-stone-700"
              >
                <Play size={14} aria-hidden="true" />
                {t.tryExample}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Headline */}
              {object?.headline ? (
                <h3 className="fade-rise text-lg font-bold leading-snug text-stone-900 sm:text-xl">
                  {object.headline}
                </h3>
              ) : (
                isLoading && <Skeleton className="h-7 w-3/4" />
              )}

              {/* Checklist de progreso del streaming */}
              {isLoading && (
                <AnalysisProgress
                  t={t}
                  hasChart={series.length >= 2}
                  hasDrivers={drivers.length > 0}
                  hasSuggestions={suggestions.length > 0}
                />
              )}

              {/* Chart */}
              {series.length >= 2 ? (
                <div className="fade-rise">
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
                isLoading && <Skeleton className="h-64 w-full" />
              )}

              {/* Drivers */}
              {(drivers.length > 0 || isLoading) && (
                <section>
                  <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-stone-800">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-50 text-red-500">
                      <Activity size={15} aria-hidden="true" />
                    </span>
                    {t.whyMoved}
                  </h3>
                  <div className="space-y-3">
                    {drivers.map((d, i) => (
                      <DriverCard
                        key={i}
                        t={t}
                        period={d?.period}
                        direction={d?.direction}
                        magnitude={d?.magnitude}
                        cause={d?.cause}
                        evidence={d?.evidence}
                      />
                    ))}
                    {isLoading && drivers.length === 0 && <Skeleton className="h-20 w-full" />}
                  </div>
                </section>
              )}

              {/* Suggestions */}
              {(suggestions.length > 0 || isLoading) && (
                <section>
                  <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-stone-800">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-500">
                      <Lightbulb size={15} aria-hidden="true" />
                    </span>
                    {t.whatToDo}
                  </h3>
                  <div className="space-y-3">
                    {suggestions.map((s, i) => (
                      <SuggestionCard
                        key={i}
                        t={t}
                        index={i + 1}
                        title={s?.title}
                        rationale={s?.rationale}
                        impact={s?.impact}
                        effort={s?.effort}
                        horizon={s?.horizon}
                        expectedEffect={s?.expectedEffect}
                      />
                    ))}
                    {isLoading && suggestions.length === 0 && (
                      <Skeleton className="h-20 w-full" />
                    )}
                  </div>
                </section>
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

              {error && (
                <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  <p>{t.errors.generic}</p>
                  {lastPayload && (
                    <button
                      type="button"
                      onClick={() => {
                        clear();
                        track('analysis_started', { metric: lastPayload.metrica, retry: true });
                        submit({ ...lastPayload, locale });
                      }}
                      className="mt-2 font-semibold underline underline-offset-2"
                    >
                      {t.retry}
                    </button>
                  )}
                </div>
              )}

              {/* Feedback + reset */}
              {!isLoading && !error && object?.headline && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-5">
                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    {feedback ? (
                      <span>{t.feedbackThanks}</span>
                    ) : (
                      <>
                        <span>{t.feedbackQuestion}</span>
                        <button
                          type="button"
                          aria-label={t.feedbackQuestion + ' — Sí'}
                          onClick={() => {
                            setFeedback('up');
                            track('feedback_thumb', { value: 'up' });
                          }}
                          className="btn-press inline-flex items-center rounded-lg border border-stone-300 px-3 py-1.5 transition-colors hover:bg-emerald-50"
                        >
                          <ThumbsUp size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={t.feedbackQuestion + ' — No'}
                          onClick={() => {
                            setFeedback('down');
                            track('feedback_thumb', { value: 'down' });
                          }}
                          className="btn-press inline-flex items-center rounded-lg border border-stone-300 px-3 py-1.5 transition-colors hover:bg-red-50"
                        >
                          <ThumbsDown size={15} aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-press rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-stone-700"
                  >
                    {t.analyzeAnother}
                  </button>
                </div>
              )}

              {/* Disclaimer (RF-9) */}
              <p className="text-xs leading-relaxed text-stone-400">{t.disclaimer}</p>
            </div>
          )}
        </section>
      </div>

      {/* Asistente flotante: centrado en móvil, anclado a la derecha en escritorio */}
      {(isLoading || chatReady) && (
        <div className="fixed bottom-4 left-1/2 z-40 w-[min(94vw,40rem)] -translate-x-1/2 lg:left-auto lg:right-6 lg:w-[24rem] lg:translate-x-0">
          <div className="flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
            {assistantOpen && (
              <div className="flex items-center justify-between border-b border-stone-100 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <AiAvatar size="sm" />
                  <span className="text-sm font-semibold text-stone-800">{t.chat.title}</span>
                </div>
                {!isLoading && (
                  <button
                    type="button"
                    aria-label={t.chat.close}
                    onClick={() => setChatOpen(false)}
                    className="rounded-lg p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                  >
                    <ChevronDown size={20} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
            <ChatPanel
              t={t}
              locale={locale}
              context={chatContext}
              suggestions={followUps}
              expanded={assistantOpen}
              onExpand={() => setChatOpen(true)}
              analyzing={isLoading}
              onStopAnalysis={handleStop}
            />
          </div>
        </div>
      )}
    </main>
  );
}
