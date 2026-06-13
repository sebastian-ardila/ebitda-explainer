'use client';

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface ChartPoint {
  date: string;
  value: number;
  annotation?: string;
}

interface ChartMeta {
  title?: string;
  unit?: string;
  yLabel?: string;
}

function AnnotatedDot(props: {
  cx?: number;
  cy?: number;
  payload?: ChartPoint;
}) {
  const { cx, cy, payload } = props;
  if (cx == null || cy == null) return null;
  if (payload?.annotation) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={6} fill="#059669" stroke="#ffffff" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={10} fill="none" stroke="#059669" strokeOpacity={0.35} />
      </g>
    );
  }
  return <circle cx={cx} cy={cy} r={3} fill="#047857" />;
}

function ChartTooltip({
  active,
  payload,
  unit,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
  unit?: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="max-w-60 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-stone-800">{point.date}</p>
      <p className="font-semibold tabular-nums text-emerald-700">
        {point.value.toLocaleString()} <span className="font-normal text-stone-500">{unit ?? ''}</span>
      </p>
      {point.annotation && (
        <p className="mt-1 border-t border-stone-100 pt-1 text-xs text-emerald-700">
          {point.annotation}
        </p>
      )}
    </div>
  );
}

export function AnalysisChart({
  series,
  meta,
}: {
  series: ChartPoint[];
  meta: ChartMeta;
}) {
  return (
    <div
      role="img"
      aria-label={meta.title ?? meta.yLabel ?? 'Chart'}
      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6"
    >
      {(meta.title || meta.unit) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {meta.title && (
            <h2 className="text-base font-semibold text-stone-800">{meta.title}</h2>
          )}
          {meta.unit && (
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-500">
              {meta.unit}
            </span>
          )}
        </div>
      )}
      <div className="h-56 w-full sm:h-72 lg:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={series} margin={{ top: 10, right: 16, bottom: 4, left: 4 }}>
            <defs>
              <linearGradient id="serieFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: '#57534e' }}
              tickMargin={8}
              axisLine={{ stroke: '#e7e5e4' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#57534e' }}
              width={44}
              axisLine={false}
              tickLine={false}
              label={
                meta.yLabel
                  ? {
                      value: meta.yLabel,
                      angle: -90,
                      position: 'insideLeft',
                      style: { fontSize: 12, fill: '#78716c' },
                    }
                  : undefined
              }
            />
            <Tooltip
              content={<ChartTooltip unit={meta.unit} />}
              cursor={{ stroke: '#a8a29e', strokeDasharray: '4 4' }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="none"
              fill="url(#serieFill)"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#047857"
              strokeWidth={2.5}
              dot={<AnnotatedDot />}
              activeDot={{ r: 5, fill: '#047857' }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
