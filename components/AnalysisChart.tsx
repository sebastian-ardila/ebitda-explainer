'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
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
  return <circle cx={cx} cy={cy} r={3} fill="#1c1917" />;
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
      <p className="text-stone-600">
        {point.value.toLocaleString()} {unit ?? ''}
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
    <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6">
      {meta.title && (
        <h2 className="mb-4 text-base font-semibold text-stone-800">{meta.title}</h2>
      )}
      <div className="h-72 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series} margin={{ top: 10, right: 16, bottom: 4, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
            <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#78716c' }} tickMargin={8} />
            <YAxis
              tick={{ fontSize: 12, fill: '#78716c' }}
              width={56}
              label={
                meta.yLabel
                  ? { value: meta.yLabel, angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#78716c' } }
                  : undefined
              }
            />
            <Tooltip content={<ChartTooltip unit={meta.unit} />} />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#1c1917"
              strokeWidth={2}
              dot={<AnnotatedDot />}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
