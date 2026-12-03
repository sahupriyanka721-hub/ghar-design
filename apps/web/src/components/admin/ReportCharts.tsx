import React, { useState } from 'react';
import { BarChart3, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';

export interface ChartDatum {
  label: string;
  value: number;
  displayValue?: string;
  color?: string;
}

const DEFAULT_COLORS = [
  '#2563eb', // blue-600
  '#059669', // emerald-600
  '#d97706', // amber-600
  '#7c3aed', // violet-600
  '#0284c7', // sky-600
  '#e11d48', // rose-600
  '#0d9488', // teal-600
  '#ea580c', // orange-600
];

interface BarChartCardProps {
  title: string;
  subtitle?: string;
  data: ChartDatum[];
  valueFormatter?: (val: number) => string;
  emptyText?: string;
}

export const BarChartCard: React.FC<BarChartCardProps> = ({
  title,
  subtitle,
  data,
  valueFormatter = (v) => v.toLocaleString('en-IN'),
  emptyText = 'No chart data available for this selection.',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const items = data.slice(0, 8);
  const maxVal = Math.max(...items.map((d) => d.value), 1);

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-navy-950 font-display flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <span>{title}</span>
          </h3>
          {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-100">
          Bar Graph
        </span>
      </div>

      {items.length === 0 ? (
        <div className="h-52 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          {emptyText}
        </div>
      ) : (
        <div className="relative h-56 flex items-end gap-2 sm:gap-3 pt-8 pb-2 px-2 bg-slate-50/60 rounded-xl border border-slate-100">
          {/* Horizontal guide lines */}
          <div className="absolute inset-x-3 top-8 bottom-8 flex flex-col justify-between pointer-events-none">
            {[0, 1, 2, 3].map((line) => (
              <div key={line} className="border-b border-dashed border-slate-200/80 w-full" />
            ))}
          </div>

          {items.map((item, idx) => {
            const pct = Math.max(6, Math.round((item.value / maxVal) * 100));
            const color = item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={`${item.label}-${idx}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative flex-1 flex flex-col items-center justify-end h-full min-w-0 group cursor-pointer z-10"
              >
                {/* Value label above bar */}
                <div
                  className={`text-[10px] font-bold mb-1 transition-all truncate max-w-full px-1 rounded ${
                    isHovered ? 'bg-navy-950 text-white py-0.5 shadow-xs scale-105' : 'text-slate-600'
                  }`}
                >
                  {item.displayValue || valueFormatter(item.value)}
                </div>

                {/* Bar column */}
                <div className="w-full max-w-[44px] flex-1 flex items-end justify-center pb-1">
                  <div
                    className="w-full rounded-t-lg transition-all duration-500 shadow-2xs"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: color,
                      opacity: hoveredIdx === null || isHovered ? 1 : 0.65,
                      transform: isHovered ? 'scaleY(1.03)' : 'scaleY(1)',
                      transformOrigin: 'bottom',
                    }}
                  />
                </div>

                {/* X-axis label */}
                <div
                  className="text-[10px] font-semibold text-slate-600 truncate w-full text-center mt-1"
                  title={item.label}
                >
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface DonutChartCardProps {
  title: string;
  subtitle?: string;
  data: ChartDatum[];
  centerLabel?: string;
  valueFormatter?: (val: number) => string;
  emptyText?: string;
}

export const DonutChartCard: React.FC<DonutChartCardProps> = ({
  title,
  subtitle,
  data,
  centerLabel = 'Total',
  valueFormatter = (v) => v.toLocaleString('en-IN'),
  emptyText = 'No distribution data available.',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const items = data.filter((d) => d.value > 0);
  const total = items.reduce((sum, d) => sum + d.value, 0);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-navy-950 font-display flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-emerald-600" />
            <span>{title}</span>
          </h3>
          {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-100">
          Distribution
        </span>
      </div>

      {items.length === 0 || total === 0 ? (
        <div className="h-52 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          {emptyText}
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
          {/* SVG Donut */}
          <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="18"
              />
              {items.map((item, idx) => {
                const pct = item.value / total;
                const strokeDasharray = `${pct * circumference} ${circumference}`;
                const strokeDashoffset = -cumulativePct * circumference;
                cumulativePct += pct;
                const color = item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
                const isHovered = hoveredIdx === idx;
                return (
                  <circle
                    key={`${item.label}-${idx}`}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth={isHovered ? 22 : 18}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="transition-all duration-300 cursor-pointer"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {hoveredIdx !== null && items[hoveredIdx] ? items[hoveredIdx].label : centerLabel}
              </span>
              <span className="text-base font-black font-display text-navy-950 truncate max-w-[96px]">
                {hoveredIdx !== null && items[hoveredIdx]
                  ? items[hoveredIdx].displayValue || valueFormatter(items[hoveredIdx].value)
                  : valueFormatter(total)}
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex-1 w-full space-y-2">
            {items.map((item, idx) => {
              const color = item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
              const pct = Math.round((item.value / total) * 100);
              return (
                <div
                  key={`${item.label}-${idx}`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border transition cursor-pointer ${
                    hoveredIdx === idx
                      ? 'bg-slate-50 border-slate-300'
                      : 'bg-white border-slate-100 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs font-semibold text-slate-700 truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs">
                    <span className="font-bold text-navy-950">
                      {item.displayValue || valueFormatter(item.value)}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface TrendLineChartCardProps {
  title: string;
  subtitle?: string;
  data: ChartDatum[];
  color?: string;
  valueFormatter?: (val: number) => string;
  emptyText?: string;
}

export const TrendLineChartCard: React.FC<TrendLineChartCardProps> = ({
  title,
  subtitle,
  data,
  color = '#2563eb',
  valueFormatter = (v) => v.toLocaleString('en-IN'),
  emptyText = 'No trend data available.',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const items = data.slice(0, 10);
  const maxVal = Math.max(...items.map((d) => d.value), 1);

  const width = 460;
  const height = 160;
  const padX = 24;
  const padY = 20;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const points = items.map((item, idx) => {
    const x = items.length === 1 ? padX + plotW / 2 : padX + (idx / (items.length - 1)) * plotW;
    const y = padY + plotH - (item.value / maxVal) * plotH;
    return { x, y, item };
  });

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`
      : '';

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-navy-950 font-display flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-sky-600" />
            <span>{title}</span>
          </h3>
          {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <span className="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-700 text-[10px] font-bold border border-sky-100">
          Trend Line
        </span>
      </div>

      {items.length === 0 ? (
        <div className="h-52 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          {emptyText}
        </div>
      ) : (
        <div className="bg-slate-50/60 rounded-xl border border-slate-100 p-3">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
            <defs>
              <linearGradient id="reportAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.28" />
                <stop offset="100%" stopColor={color} stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
              const y = padY + plotH * t;
              return (
                <line
                  key={i}
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              );
            })}

            {points.length > 1 && (
              <>
                <path d={areaPath} fill="url(#reportAreaGrad)" />
                <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
              </>
            )}

            {points.map((pt, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <g
                  key={idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 6 : 4}
                    fill="#ffffff"
                    stroke={color}
                    strokeWidth="2.5"
                  />
                  {isHovered && (
                    <g>
                      <rect
                        x={Math.min(Math.max(pt.x - 42, 4), width - 88)}
                        y={Math.max(pt.y - 30, 2)}
                        width="84"
                        height="20"
                        rx="6"
                        fill="#0f172a"
                      />
                      <text
                        x={Math.min(Math.max(pt.x, 46), width - 46)}
                        y={Math.max(pt.y - 17, 15)}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="10"
                        fontWeight="bold"
                      >
                        {pt.item.displayValue || valueFormatter(pt.item.value)}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="flex items-center justify-between gap-2 mt-1 px-2">
            {items.map((item, idx) => (
              <span
                key={idx}
                className="text-[10px] font-semibold text-slate-500 truncate text-center flex-1"
                title={item.label}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
