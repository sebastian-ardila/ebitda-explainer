'use client';

import { useEffect, useMemo, useState } from 'react';
import { experimental_useObject as useObject } from '@ai-sdk/react';
import {
  Activity,
  ArrowLeft,
  Check,
  ChevronDown,
  Lightbulb,
  MessageCircle,
  Minus,
  Play,
  SlidersHorizontal,
  ThumbsDown,
  ThumbsUp,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';

import { analisisSchema } from '@/lib/schema';
import { detectLocale, messages, storeLocale, type Locale, type Messages } from '@/lib/i18n';
import {
  detectColumns,
  parseFile,
  tableToMarkdown,
  type ColumnInfo,
  type Row,
} from '@/lib/parse';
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
import { AppHeader } from '@/components/AppHeader';
import { SampleCard } from '@/components/SampleCard';
import { AiAvatar } from '@/components/AiAvatar';
import { Sparkline } from '@/components/Sparkline';
import { ChatPanel } from '@/components/ChatPanel';

const IMPACT_ORDER: Record<string, number> = { alto: 0, medio: 1, bajo: 2 };

const DIRECTION_STYLES: Record<string, { Icon: LucideIcon; cls: string }> = {
  up: { Icon: TrendingUp, cls: 'bg-emerald-100 text-emerald-700' },
  down: { Icon: TrendingDown, cls: 'bg-red-100 text-red-700' },
  flat: { Icon: Minus, cls: 'bg-stone-200 text-stone-600' },
};

/** '2025-03' → 'Mar 2025' (legible por humanos, en el idioma activo). */
function formatPeriod(period: string, locale: Locale): string {
  return period.replace(/\b(\d{4})-(\d{2})\b/g, (match, y: string, m: string) => {
    const month = Number(m);
    if (month < 1 || month > 12) return match;
    const label = new Date(Number(y), month - 1, 1).toLocaleDateString(
      locale === 'es' ? 'es' : 'en',
      { month: 'short', year: 'numeric' },
    );
    return label.charAt(0).toUpperCase() + label.slice(1);
  });
}

/** '−26% vs Jan baseline' → '−26%' (quita la jerga de comparación). */
function shortMagnitude(magnitude: string): string {
  return magnitude.split(/\s+(?:vs|vs\.|respecto|frente)\s+/i)[0].trim();
}

/**
 * Flujo en 3 etapas secuenciales, cada una con un único propósito:
 *  1. start  — elegir datos (subir archivo o ejemplo). Pantalla completa.
 *  2. config — revisar la tabla y confirmar métrica/periodo. Pantalla completa.
 *  3. result — el análisis, con un rail de contexto para ajustar o cambiar datos.
 */
type Stage = 'start' | 'config' | 'result';

function Skeleton({ className }: { className: string }) {
  return <div className={`skeleton-shimmer rounded-lg ${className}`} />;
}

/** Indicador del flujo: pasos completados clicables para volver atrás. */
function FlowSteps({
  t,
  stage,
  canGoConfig,
  onGo,
}: {
  t: Messages;
  stage: Stage;
  canGoConfig: boolean;
  onGo: (s: Stage) => void;
}) {
  const items: { key: Stage; label: string }[] = [
    { key: 'start', label: t.steps.upload },
    { key: 'config', label: t.steps.confirm },
    { key: 'result', label: t.steps.result },
  ];
  const idx = items.findIndex((i) => i.key === stage);

  return (
    <nav aria-label={t.steps.aria} className="mb-6">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {items.map((item, i) => {
          const done = i < idx;
          const active = i === idx;
          const clickable = done && (item.key === 'start' || canGoConfig);
          const badge = (
            <span
              aria-hidden="true"
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                done
                  ? 'bg-emerald-600 text-white'
                  : active
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-200 text-stone-500'
              }`}
            >
              {done ? <Check size={11} strokeWidth={3} /> : i + 1}
            </span>
          );
          return (
            <li key={item.key} className="flex items-center gap-2">
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onGo(item.key)}
                  className="inline-flex items-center gap-1.5 rounded-full py-0.5 pr-1 transition-opacity hover:opacity-70"
                >
                  {badge}
                  <span className="font-medium text-stone-600">{item.label}</span>
                </button>
              ) : (
                <span
                  aria-current={active ? 'step' : undefined}
                  className="inline-flex items-center gap-1.5"
                >
                  {badge}
                  <span
                    className={active ? 'font-semibold text-stone-900' : 'text-stone-400'}
                  >
                    {item.label}
                  </span>
                </span>
              )}
              {i < items.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-px w-5 sm:w-8 ${i < idx ? 'bg-emerald-500' : 'bg-stone-300'}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function Home() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(detectLocale()), []);
  const t = messages[locale];

  const [stage, setStage] = useState<Stage>('start');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [columns, setColumns] = useState<ColumnInfo | null>(null);
  const [metric, setMetric] = useState('');
  const [periodCol, setPeriodCol] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [stopped, setStopped] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [userDataset, setUserDataset] = useState<SampleDataset | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lastPayload, setLastPayload] = useState<{
    tablaMarkdown: string;
    metrica: string;
  } | null>(null);
  // Pregunta lanzada al chat al tocar una sugerencia.
  const [chatAsk, setChatAsk] = useState<{ id: number; text: string } | null>(null);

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

  function scrollTop() {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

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
    // El asistente queda abierto solo durante la generación; al terminar se
    // colapsa a una pastilla para no tapar el resultado.
    setChatOpen(false);
    setChatAsk(null);
    setStage('result');
    scrollTop();
  }

  function askSuggestion(title: string) {
    setChatOpen(true);
    setChatAsk({ id: Date.now(), text: t.suggestionQuestion(title) });
  }

  function askDriver(period: string, magnitude: string) {
    setChatOpen(true);
    setChatAsk({
      id: Date.now(),
      text: t.driverQuestion(lastPayload?.metrica ?? metric, period, magnitude),
    });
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
      // Flujo directo: subir → confirmar columnas.
      setRows(parsed);
      setColumns(cols);
      setMetric(metricCol);
      setPeriodCol(period);
      setSelectedId('user');
      setStage('config');
      scrollTop();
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
    setSelectedId(d.id);
  }

  function verDataset(d: SampleDataset) {
    track('example_loaded', { mode: 'preview', id: d.id });
    loadDataset(d);
    setStage('config');
    scrollTop();
  }

  function analizarDataset(d: SampleDataset) {
    track('example_loaded', { mode: 'direct', id: d.id });
    loadDataset(d);
    startAnalysis(d.rows, d.metric, d.periodCol);
  }

  function goTo(target: Stage) {
    if (target === 'config' && !(rows && columns)) return;
    setStage(target);
    scrollTop();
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
    storeLocale(next);
    setLocale(next);
    // RF-8: re-genera el análisis solo si el usuario lo está viendo;
    // en otras etapas regenerar en segundo plano sería invisible y costoso.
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
    setChatOpen(false);
    setUserDataset(null);
    setSelectedId(null);
    setLastPayload(null);
    setChatAsk(null);
    setStage('start');
    scrollTop();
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
  const assistantOpen = isLoading || chatOpen;

  const activeDatasetName =
    selectedId === 'user'
      ? userDataset?.name[locale]
      : SAMPLE_DATASETS.find((d) => d.id === selectedId)?.name[locale];

  const metricValues = rows ? rows.map((r) => Number(r[metric]) || 0) : [];

  return (
    <>
      <AppHeader
        t={t}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        onNewAnalysis={handleReset}
        showNewAnalysis={stage !== 'start'}
      />

      <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6">
      <FlowSteps
        t={t}
        stage={stage}
        canGoConfig={Boolean(rows && columns)}
        onGo={goTo}
      />

      {/* ════ Etapa 1: elegir datos ════ */}
      {stage === 'start' && (
        <div className="fade-rise mx-auto max-w-2xl space-y-6">
          <div className="space-y-1 text-center">
            <h1 className="text-balance text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
              {t.heroTitle}
            </h1>
            <p className="text-pretty text-sm text-stone-500">{t.heroSubtitle}</p>
          </div>

          <FileDrop t={t} onFile={handleFile} onError={setUploadError} />
          {uploadError && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {uploadError}
            </p>
          )}

          <section className="space-y-2.5">
            <h2 className="text-sm font-medium text-stone-500">{t.examplesTitle}</h2>
            {userDataset && (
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
            )}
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
          </section>

          <p className="text-center text-xs leading-relaxed text-stone-500">{t.privacyNote}</p>
        </div>
      )}

      {/* ════ Etapa 2: confirmar columnas ════ */}
      {stage === 'config' && rows && columns && (
        <div className="fade-rise space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => goTo('start')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              {t.changeData}
            </button>
            {activeDatasetName && (
              <span className="inline-flex max-w-[60%] items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                <span className="truncate">{activeDatasetName}</span>
                <span className="shrink-0 text-stone-400">· {t.rowsLabel(rows.length)}</span>
              </span>
            )}
          </div>

          {uploadError && (
            <p role="alert" className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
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
            analyzing={isLoading}
            onGoToAnalysis={() => goTo('result')}
            locale={locale}
          />
        </div>
      )}

      {/* ════ Etapa 3: resultado con rail de contexto ════ */}
      {stage === 'result' && (
        <div className="grid gap-5 md:grid-cols-[minmax(250px,300px)_minmax(0,1fr)] md:items-start lg:gap-6">
          {/* Rail: contexto del análisis + acciones */}
          <aside className="fade-rise space-y-3 md:sticky md:top-20">
            <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
                {t.yourData}
              </h2>
              {activeDatasetName && (
                <p className="truncate text-sm font-semibold text-stone-800">
                  {activeDatasetName}
                </p>
              )}
              {rows && (
                <p className="text-xs text-stone-500">{t.rowsLabel(rows.length)}</p>
              )}
              {metricValues.length >= 2 && (
                <Sparkline values={metricValues} className="mt-2 h-8 w-full" />
              )}
              <dl className="mt-3 space-y-1.5 border-t border-stone-100 pt-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-stone-500">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                    {t.metricTag}
                  </dt>
                  <dd className="truncate font-semibold text-stone-800">{metric}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-stone-500">
                    <span className="h-2 w-2 rounded-full bg-sky-400" aria-hidden="true" />
                    {t.periodTag}
                  </dt>
                  <dd className="truncate font-semibold text-stone-800">{periodCol}</dd>
                </div>
              </dl>
              <div className="mt-3 grid gap-2 border-t border-stone-100 pt-3">
                <button
                  type="button"
                  onClick={() => goTo('config')}
                  disabled={isLoading}
                  className="btn-press inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:opacity-50"
                >
                  <SlidersHorizontal size={13} aria-hidden="true" />
                  {t.adjustColumns}
                </button>
                {rows && !isLoading && (
                  <button
                    type="button"
                    onClick={() => startAnalysis(rows, metric, periodCol)}
                    className="btn-press inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50"
                  >
                    <Play size={13} aria-hidden="true" />
                    {t.reanalyze}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => goTo('start')}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center gap-1.5 py-1 text-xs font-medium text-stone-500 transition-colors hover:text-stone-800 disabled:opacity-50"
                >
                  <ArrowLeft size={12} aria-hidden="true" />
                  {t.changeData}
                </button>
              </div>
            </section>
          </aside>

          {/* Resultado */}
          <section className="min-w-0">
            <div className="space-y-6">
              {/* Headline */}
              {object?.headline ? (
                <h1 className="fade-rise text-lg font-bold leading-snug text-stone-900 sm:text-xl">
                  {object.headline}
                </h1>
              ) : (
                isLoading && <Skeleton className="h-7 w-3/4" />
              )}

              {/* Progreso del streaming */}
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

              {/* Causas: lista limpia y alineada bajo la gráfica.
                  Cada fila abre el detalle en el chat. */}
              {(drivers.length > 0 || isLoading) && (
                <section>
                  <h2 className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                    <Activity size={15} className="text-stone-400" aria-hidden="true" />
                    {t.whyMoved}
                  </h2>
                  <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
                    {drivers.map((d, i) => {
                      if (!d?.period) return null;
                      const dir = DIRECTION_STYLES[d.direction ?? 'flat'];
                      const isUp = d.direction === 'up';
                      const isDown = d.direction === 'down';
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => askDriver(d.period!, d.magnitude ?? '')}
                          disabled={isLoading}
                          className="btn-press fade-rise group flex w-full items-center gap-3 border-b border-stone-100 px-3.5 py-3 text-left transition-colors last:border-b-0 hover:bg-stone-50 disabled:opacity-60"
                        >
                          <span
                            aria-hidden="true"
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${dir.cls}`}
                          >
                            <dir.Icon size={14} strokeWidth={2.5} />
                          </span>
                          <span className="w-24 shrink-0 text-sm font-medium text-stone-700">
                            {formatPeriod(d.period, locale)}
                          </span>
                          {d.magnitude && (
                            <span
                              className={`text-sm font-bold tabular-nums ${
                                isUp
                                  ? 'text-emerald-700'
                                  : isDown
                                    ? 'text-red-600'
                                    : 'text-stone-700'
                              }`}
                            >
                              {shortMagnitude(d.magnitude)}
                            </span>
                          )}
                          <span className="ml-auto inline-flex items-center gap-1 text-xs text-stone-300 transition-colors group-hover:text-emerald-600">
                            <MessageCircle size={14} aria-hidden="true" />
                          </span>
                        </button>
                      );
                    })}
                    {isLoading && drivers.length === 0 && (
                      <div className="p-3">
                        <Skeleton className="h-6 w-full" />
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Sugerencias: títulos clicables que abren el detalle en el chat */}
              {(suggestions.length > 0 || isLoading) && (
                <section>
                  <h2 className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                    <Lightbulb size={15} className="text-stone-400" aria-hidden="true" />
                    {t.whatToDo}
                  </h2>
                  <ol className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
                    {suggestions.map(
                      (s, i) =>
                        s?.title && (
                          <li key={i} className="fade-rise">
                            <button
                              type="button"
                              onClick={() => askSuggestion(s.title!)}
                              disabled={isLoading}
                              className="btn-press group flex w-full items-center gap-3 border-b border-stone-100 px-3.5 py-3 text-left transition-colors last:border-b-0 hover:bg-stone-50 disabled:opacity-60"
                            >
                              <span
                                aria-hidden="true"
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-100 text-[11px] font-bold text-stone-500 transition-colors group-hover:bg-emerald-100 group-hover:text-emerald-700"
                              >
                                {i + 1}
                              </span>
                              <span className="min-w-0 flex-1 text-sm text-stone-700 group-hover:text-stone-900">
                                {s.title}
                              </span>
                              <MessageCircle
                                size={14}
                                aria-hidden="true"
                                className="shrink-0 text-stone-300 transition-colors group-hover:text-emerald-600"
                              />
                            </button>
                          </li>
                        ),
                    )}
                    {isLoading && suggestions.length === 0 && (
                      <li className="p-3">
                        <Skeleton className="h-6 w-full" />
                      </li>
                    )}
                  </ol>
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
              <p className="text-xs leading-relaxed text-stone-500">{t.disclaimer}</p>
            </div>
          </section>
        </div>
      )}

      {/* Asistente: panel mientras genera o si el usuario lo abre;
          colapsado es una pastilla que no tapa el contenido. */}
      {stage === 'result' &&
        (isLoading || chatReady) &&
        (assistantOpen ? (
          <div className="fixed bottom-4 left-1/2 z-40 w-[min(94vw,40rem)] -translate-x-1/2 lg:left-auto lg:right-6 lg:w-[24rem] lg:translate-x-0">
            <div className="fade-rise flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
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
              <ChatPanel
                t={t}
                locale={locale}
                context={chatContext}
                suggestions={followUps}
                expanded
                onExpand={() => setChatOpen(true)}
                analyzing={isLoading}
                onStopAnalysis={handleStop}
                ask={chatAsk}
              />
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="btn-press fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white py-2 pl-2 pr-4 text-sm font-semibold text-stone-800 shadow-lg transition-shadow hover:shadow-xl lg:right-6"
          >
            <AiAvatar size="sm" />
            {t.chat.title}
          </button>
        ))}
      </main>
    </>
  );
}
