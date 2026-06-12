'use client';

import { useState } from 'react';
import {
  ChevronDown,
  Download,
  TrendingUp,
  TrendingDown,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import { MOCK_SCENARIOS, downloadScenarioXlsx, type MockScenario } from '@/lib/mock-results';
import { Sparkline } from '@/components/Sparkline';
import { AnalysisChart, type ChartPoint } from '@/components/AnalysisChart';
import type { Messages } from '@/lib/i18n';

type Locale = 'es' | 'en';

function scenarioIcon(id: string) {
  if (id === 'growth') return <TrendingUp className="h-4 w-4 text-emerald-600" aria-hidden="true" />;
  if (id === 'margin') return <TrendingDown className="h-4 w-4 text-red-500" aria-hidden="true" />;
  return <Activity className="h-4 w-4 text-amber-500" aria-hidden="true" />;
}

function ScenarioCard({
  scenario,
  locale,
  isExpanded,
  onToggle,
  t,
}: {
  scenario: MockScenario;
  locale: Locale;
  isExpanded: boolean;
  onToggle: () => void;
  t: Messages;
}) {
  const sparklineValues = scenario.rows.map((r) => Number(r[scenario.metric]));
  const chartSeries: ChartPoint[] = scenario.rows.map((r) => ({
    date: String(r[scenario.periodCol]),
    value: Number(r[scenario.metric]),
    annotation: r['Eventos'] ? String(r['Eventos']) : undefined,
  }));

  const cardId = `scenario-card-${scenario.id}`;
  const panelId = `scenario-panel-${scenario.id}`;

  return (
    <div
      className={`flex flex-col rounded-2xl border bg-white transition-shadow ${
        isExpanded
          ? 'border-emerald-300 shadow-lg col-span-full'
          : 'border-stone-200 shadow-sm hover:shadow-md cursor-pointer'
      }`}
    >
      {/* ── Header (always visible) ── */}
      <button
        id={cardId}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full flex-col gap-3 rounded-t-2xl p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {scenarioIcon(scenario.id)}
            <span className="text-sm font-semibold text-stone-800">
              {scenario.name[locale]}
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-stone-400 transition-transform duration-200 ${
              isExpanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>

        <Sparkline
          values={sparklineValues}
          className="h-8 w-full"
        />

        <p className="line-clamp-2 text-xs text-stone-500">
          {scenario.description[locale]}
        </p>
      </button>

      {/* ── Expanded panel ── */}
      {isExpanded && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={cardId}
          className="flex flex-col gap-6 border-t border-stone-100 px-5 pb-6 pt-5"
        >
          {/* Headline */}
          <p className="text-sm font-medium text-stone-700">
            {scenario.headline[locale]}
          </p>

          {/* Chart */}
          <AnalysisChart
            series={chartSeries}
            meta={{
              title: scenario.name[locale],
              unit: 'COP mm',
              yLabel: scenario.metric,
            }}
          />

          {/* Bullets */}
          <ul className="flex flex-col gap-2">
            {scenario.bullets[locale].map((bullet, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-stone-700">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                  aria-hidden="true"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          {/* Download button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => downloadScenarioXlsx(scenario)}
              className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {t.downloadTemplate}
            </button>

            <button
              onClick={onToggle}
              className="inline-flex items-center gap-1 text-sm text-stone-400 hover:text-stone-600 focus-visible:outline-none"
            >
              <ChevronDown className="h-4 w-4 rotate-180" aria-hidden="true" />
              {locale === 'es' ? 'Colapsar' : 'Collapse'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ExampleGallery({
  t,
  locale,
}: {
  t: Messages;
  locale: Locale;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function toggle(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  return (
    <section className="flex flex-col gap-6">
      {/* Section header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-stone-800">{t.examplesTitle}</h2>
        {t.examplesSubtitle && (
          <p className="text-sm text-stone-500">{t.examplesSubtitle}</p>
        )}
      </div>

      {/* Card grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOCK_SCENARIOS.map((scenario) => (
          <ScenarioCard
            key={scenario.id}
            scenario={scenario}
            locale={locale}
            isExpanded={expandedId === scenario.id}
            onToggle={() => toggle(scenario.id)}
            t={t}
          />
        ))}
      </div>
    </section>
  );
}
