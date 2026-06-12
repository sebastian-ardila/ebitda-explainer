'use client';

import { useEffect, useMemo, useState } from 'react';
import { experimental_useObject as useObject } from '@ai-sdk/react';
import { MessageCircle, Square, ThumbsDown, ThumbsUp, X } from 'lucide-react';

import { analisisSchema } from '@/lib/schema';
import { detectLocale, messages, type Locale } from '@/lib/i18n';
import {
  detectColumns,
  parseFile,
  tableToMarkdown,
  type ColumnInfo,
  type Row,
} from '@/lib/parse';
import {
  downloadSampleXlsx,
  sampleRows,
  SAMPLE_METRIC,
  SAMPLE_PERIOD_COL,
} from '@/lib/sample-data';
import { track } from '@/lib/analytics';

import { FileDrop } from '@/components/FileDrop';
import { ColumnConfirm } from '@/components/ColumnConfirm';
import { AnalysisChart, type ChartPoint } from '@/components/AnalysisChart';
import { DriverCard } from '@/components/DriverCard';
import { SuggestionCard } from '@/components/SuggestionCard';
import { AppHeader } from '@/components/AppHeader';
import { Breadcrumb } from '@/components/Breadcrumb';
import { SampleFileCard } from '@/components/SampleFileCard';
import { AiBadge } from '@/components/AiBadge';
import { AiAvatar } from '@/components/AiAvatar';
import { ChatPanel } from '@/components/ChatPanel';

type Stage = 'upload' | 'confirm' | 'result';

const IMPACT_ORDER: Record<string, number> = { alto: 0, medio: 1, bajo: 2 };

function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-lg bg-stone-200 ${className}`} />;
}

export default function Home() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(detectLocale()), []);
  const t = messages[locale];

  const [stage, setStage] = useState<Stage>('upload');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [columns, setColumns] = useState<ColumnInfo | null>(null);
  const [metric, setMetric] = useState('');
  const [periodCol, setPeriodCol] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [stopped, setStopped] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [lastPayload, setLastPayload] = useState<{
    tablaMarkdown: string;
    metrica: string;
  } | null>(null);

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
    setStage('result');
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
      setRows(parsed);
      setColumns(cols);
      setMetric(cols.numeric[0]);
      setPeriodCol(cols.period ?? cols.all[0]);
      if (!cols.period) setUploadError(t.errors.noPeriod);
      setStage('confirm');
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      if (code === 'TOO_MANY_ROWS') setUploadError(t.errors.tooManyRows);
      else if (code === 'EMPTY_FILE') setUploadError(t.errors.empty);
      else setUploadError(t.errors.badFile);
    }
  }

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
    if (stage === 'result' && lastPayload && !isLoading) {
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
    setLastPayload(null);
    setStage('upload');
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

  const chatReady = !isLoading && !error && Boolean(object?.headline);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <AppHeader
        t={t}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        onHome={handleReset}
        onTemplate={downloadSampleXlsx}
      />
      <Breadcrumb t={t} stage={stage} onHome={handleReset} />

      {stage === 'upload' && (
        <div className="space-y-4">
          <FileDrop t={t} onFile={handleFile} onError={setUploadError} />
          {uploadError && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {uploadError}
            </p>
          )}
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
          <p className="pt-4 text-center text-xs text-stone-400">{t.privacyNote}</p>
        </div>
      )}

      {stage === 'confirm' && rows && columns && (
        <>
          {uploadError && (
            <p role="alert" className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {uploadError}
            </p>
          )}
          <ColumnConfirm
            t={t}
            rows={rows}
            columns={columns}
            metric={metric}
            periodCol={periodCol}
            onMetricChange={setMetric}
            onPeriodChange={setPeriodCol}
            onConfirm={() => startAnalysis(rows, metric, periodCol)}
            onBack={handleReset}
            locale={locale}
          />
        </>
      )}

      {stage === 'result' && (
        <div className="lg:flex lg:gap-8">
          <div className="min-w-0 flex-1 space-y-8">
          {/* Headline — presentado como mensaje de la IA */}
          {object?.headline ? (
            <div className="flex items-start gap-3">
              <AiAvatar size="md" className="mt-0.5 shrink-0" />
              <div className="rounded-2xl rounded-tl-sm bg-emerald-50/60 px-4 py-3 ring-1 ring-emerald-100">
                <h2 className="text-xl font-bold leading-snug text-stone-900 sm:text-2xl">
                  {object.headline}
                </h2>
              </div>
            </div>
          ) : (
            isLoading && <Skeleton className="h-8 w-3/4" />
          )}

          {/* Chart */}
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

          {/* Drivers */}
          {(drivers.length > 0 || isLoading) && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-stone-800">
                {t.whyMoved} <AiBadge t={t} />
              </h2>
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
                {isLoading && drivers.length === 0 && <Skeleton className="h-24 w-full" />}
              </div>
            </section>
          )}

          {/* Suggestions */}
          {(suggestions.length > 0 || isLoading) && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-stone-800">
                {t.whatToDo} <AiBadge t={t} />
              </h2>
              <div className="space-y-3">
                {suggestions.map((s, i) => (
                  <SuggestionCard
                    key={i}
                    t={t}
                    title={s?.title}
                    rationale={s?.rationale}
                    impact={s?.impact}
                    effort={s?.effort}
                    horizon={s?.horizon}
                    expectedEffect={s?.expectedEffect}
                  />
                ))}
                {isLoading && suggestions.length === 0 && <Skeleton className="h-24 w-full" />}
              </div>
            </section>
          )}

          {isLoading && (
            <div className="flex items-center gap-3" aria-live="polite">
              <p className="text-sm text-stone-500">{t.analyzing}</p>
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                <Square size={14} aria-hidden="true" /> {t.stop}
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
                      className="inline-flex items-center rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-emerald-50"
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
                      className="inline-flex items-center rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-red-50"
                    >
                      <ThumbsDown size={15} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700"
              >
                {t.analyzeAnother}
              </button>
            </div>
          )}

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
      {/* Chat móvil/tablet: botón flotante + panel deslizante */}
      {stage === 'result' && chatReady && (
        <div className="lg:hidden">
          {!chatOpen && (
            <button
              type="button"
              aria-label={t.chat.open}
              onClick={() => setChatOpen(true)}
              className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700"
            >
              <MessageCircle size={24} aria-hidden="true" />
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
                    <X size={24} aria-hidden="true" />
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
    </main>
  );
}
