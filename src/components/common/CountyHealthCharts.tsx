// ============================================================================
// County Health Center Interactive, Readable & Color-Coded Charts
// نمودارهای خوانا، رنگی و تعاملی داشبورد مرکز بهداشت شهرستان
// ============================================================================

import React, { useState } from 'react';
import { Activity, BarChart3, Flame, HeartPulse, ShieldCheck } from 'lucide-react';
import {
  CountyDashboardSnapshot,
  CountyEnterpriseRecord,
  CountyMonthlyTrendPoint
} from '../../services/countyHealthEngine';
import { formatPersianNumber, toPersianDigits } from '../../utils/persianDate';

interface CountyMonthlyTrendChartProps {
  trends: CountyMonthlyTrendPoint[];
}

export const CountyMonthlyTrendChart: React.FC<CountyMonthlyTrendChartProps> = ({ trends }) => {
  const [mode, setMode] = useState<'chronic' | 'incidents' | 'exams'>('chronic');

  const chartW = 540;
  const chartH = 215;
  const padL = 42;
  const padR = 24;
  const padT = 24;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const stepX = trends.length > 1 ? plotW / (trends.length - 1) : plotW;
  const getX = (idx: number) => padL + idx * stepX;

  const maxY =
    mode === 'chronic'
      ? Math.max(45, ...trends.map(t => Math.max(t.hypertensionIdentified, t.diabetesIdentified)))
      : mode === 'incidents'
      ? Math.max(6, ...trends.map(t => t.incidentsCount))
      : 100;

  const getY = (val: number) => padT + plotH - (Math.max(0, val) / Math.max(1, maxY)) * plotH;

  const buildPolyline = (values: number[]) =>
    values.map((v, i) => `${getX(i).toFixed(1)},${getY(v).toFixed(1)}`).join(' ');

  const buildAreaPath = (values: number[]) => {
    if (values.length === 0) return '';
    const linePoints = values.map((v, i) => `L ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`).join(' ');
    const firstX = getX(0).toFixed(1);
    const lastX = getX(values.length - 1).toFixed(1);
    const baseY = (padT + plotH).toFixed(1);
    return `M ${firstX} ${baseY} ${linePoints} L ${lastX} ${baseY} Z`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">
              نمودار روند ماهانه سلامت شغلی و حوادث شهرستان
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              رصد پویا برای تشخیص روند بهبود یا هشدار افزایش بیماری‌های مزمن و حوادث
            </p>
          </div>
        </div>

        {/* Interactive Mode Switcher */}
        <div className="inline-flex items-center bg-slate-100 rounded-xl p-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setMode('chronic')}
            className={`px-3 py-1 rounded-lg transition-colors whitespace-nowrap ${
              mode === 'chronic' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            فشار خون و دیابت
          </button>
          <button
            type="button"
            onClick={() => setMode('incidents')}
            className={`px-3 py-1 rounded-lg transition-colors whitespace-nowrap ${
              mode === 'incidents' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            حوادث و LTI
          </button>
          <button
            type="button"
            onClick={() => setMode('exams')}
            className={`px-3 py-1 rounded-lg transition-colors whitespace-nowrap ${
              mode === 'exams' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            پوشش معاینات ٪
          </button>
        </div>
      </div>

      {/* Color Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-600">
        {mode === 'chronic' && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-rose-600" />
              <span>موارد فشار خون بالا شناسایی‌شده (نفر در ماه)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-500" />
              <span>موارد دیابت شناسایی‌شده (نفر در ماه)</span>
            </span>
          </>
        )}
        {mode === 'incidents' && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-sky-500" />
              <span>کل حوادث ثبت‌شده در شهرستان</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-rose-600" />
              <span>حوادث منجر به غیبت از کار (LTI)</span>
            </span>
          </>
        )}
        {mode === 'exams' && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-600" />
              <span>درصد تحقق برنامه معاینات ادواری شهرستان</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 bg-teal-700" />
              <span>هدف وزارتی (۹۵٪)</span>
            </span>
          </>
        )}
      </div>

      {/* SVG Line / Bar Chart */}
      <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3">
        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-56 overflow-visible">
          <defs>
            <linearGradient id="countyRoseArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="countyAmberArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D97706" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#D97706" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="countyEmeraldArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((f, idx) => {
            const y = padT + plotH - f * plotH;
            const v = Math.round(f * maxY);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={chartW - padR}
                  y2={y}
                  stroke={idx === 0 ? '#CBD5E1' : '#E2E8F0'}
                  strokeDasharray={idx === 0 ? undefined : '4 4'}
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  fontSize="10"
                  fill="#64748B"
                  textAnchor="end"
                  className="font-mono"
                >
                  {toPersianDigits(v)}
                  {mode === 'exams' ? '٪' : ''}
                </text>
              </g>
            );
          })}

          {/* Mode 1: Chronic Diseases Dual Line + Area */}
          {mode === 'chronic' && (
            <>
              <path
                d={buildAreaPath(trends.map(t => t.hypertensionIdentified))}
                fill="url(#countyRoseArea)"
              />
              <path
                d={buildAreaPath(trends.map(t => t.diabetesIdentified))}
                fill="url(#countyAmberArea)"
              />
              <polyline
                fill="none"
                stroke="#E11D48"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={buildPolyline(trends.map(t => t.hypertensionIdentified))}
              />
              <polyline
                fill="none"
                stroke="#D97706"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={buildPolyline(trends.map(t => t.diabetesIdentified))}
              />
              {trends.map((t, i) => {
                const cx = getX(i);
                const yBp = getY(t.hypertensionIdentified);
                const yDm = getY(t.diabetesIdentified);
                return (
                  <g key={t.monthLabelFa}>
                    <circle cx={cx} cy={yBp} r="4.5" fill="#E11D48" stroke="#FFFFFF" strokeWidth="2" />
                    <text
                      x={cx}
                      y={yBp - 9}
                      fontSize="10"
                      fontWeight="800"
                      fill="#BE123C"
                      textAnchor="middle"
                      className="font-mono"
                    >
                      {toPersianDigits(t.hypertensionIdentified)}
                    </text>

                    <circle cx={cx} cy={yDm} r="4.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
                    <text
                      x={cx}
                      y={yDm + 15}
                      fontSize="10"
                      fontWeight="800"
                      fill="#B45309"
                      textAnchor="middle"
                      className="font-mono"
                    >
                      {toPersianDigits(t.diabetesIdentified)}
                    </text>
                  </g>
                );
              })}
            </>
          )}

          {/* Mode 2: Incidents Grouped Column Chart */}
          {mode === 'incidents' &&
            trends.map((t, i) => {
              const slotW = plotW / Math.max(1, trends.length);
              const cx = padL + slotW * i + slotW / 2;
              const hAll = Math.max(6, (t.incidentsCount / maxY) * plotH);
              const hLti = Math.max(4, (t.ltiCount / maxY) * plotH);
              const barW = Math.min(18, slotW * 0.3);
              return (
                <g key={t.monthLabelFa}>
                  <rect
                    x={cx - barW - 2}
                    y={padT + plotH - hAll}
                    width={barW}
                    height={hAll}
                    rx="4"
                    fill="#0EA5E9"
                  />
                  <text
                    x={cx - barW / 2 - 2}
                    y={padT + plotH - hAll - 5}
                    fontSize="10"
                    fontWeight="800"
                    fill="#0369A1"
                    textAnchor="middle"
                    className="font-mono"
                  >
                    {toPersianDigits(t.incidentsCount)}
                  </text>
                  <rect
                    x={cx + 2}
                    y={padT + plotH - hLti}
                    width={barW}
                    height={hLti}
                    rx="4"
                    fill="#E11D48"
                  />
                  <text
                    x={cx + barW / 2 + 2}
                    y={padT + plotH - hLti - 5}
                    fontSize="10"
                    fontWeight="800"
                    fill="#BE123C"
                    textAnchor="middle"
                    className="font-mono"
                  >
                    {toPersianDigits(t.ltiCount)}
                  </text>
                </g>
              );
            })}

          {/* Mode 3: Periodic Exam Coverage Curve + 95% Target Line */}
          {mode === 'exams' && (
            <>
              <line
                x1={padL}
                y1={getY(95)}
                x2={chartW - padR}
                y2={getY(95)}
                stroke="#0F766E"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text
                x={chartW - padR}
                y={getY(95) - 5}
                fontSize="9.5"
                fontWeight="800"
                fill="#0F766E"
                textAnchor="end"
              >
                هدف وزارتی (۹۵٪)
              </text>
              <path
                d={buildAreaPath(trends.map(t => t.examCoveragePct))}
                fill="url(#countyEmeraldArea)"
              />
              <polyline
                fill="none"
                stroke="#059669"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={buildPolyline(trends.map(t => t.examCoveragePct))}
              />
              {trends.map((t, i) => {
                const cx = getX(i);
                const cy = getY(t.examCoveragePct);
                return (
                  <g key={t.monthLabelFa}>
                    <circle cx={cx} cy={cy} r="4.5" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />
                    <text
                      x={cx}
                      y={cy - 9}
                      fontSize="10"
                      fontWeight="800"
                      fill="#047857"
                      textAnchor="middle"
                      className="font-mono"
                    >
                      ٪{toPersianDigits(t.examCoveragePct)}
                    </text>
                  </g>
                );
              })}
            </>
          )}

          {/* Month X-Axis Labels */}
          {trends.map((t, i) => {
            const xPos =
              mode === 'incidents'
                ? padL + (plotW / Math.max(1, trends.length)) * i + plotW / (2 * Math.max(1, trends.length))
                : getX(i);
            return (
              <text
                key={t.monthLabelFa}
                x={xPos}
                y={chartH - 10}
                fontSize="10.5"
                fontWeight="700"
                fill="#334155"
                textAnchor="middle"
              >
                {t.monthLabelFa}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

interface CountyBenchmarkBarChartProps {
  enterprises: CountyEnterpriseRecord[];
  onSelectEnterprise: (companyId: string) => void;
}

export const CountyBenchmarkBarChart: React.FC<CountyBenchmarkBarChartProps> = ({
  enterprises,
  onSelectEnterprise
}) => {
  const [metric, setMetric] = useState<'score' | 'exams' | 'bp' | 'drills'>('score');

  const sorted = [...enterprises].sort((a, b) => {
    if (metric === 'score') return b.compositeHealthSafetyScore - a.compositeHealthSafetyScore;
    if (metric === 'exams') return b.periodicExamCoveragePct - a.periodicExamCoveragePct;
    if (metric === 'bp') return b.hypertensionRatePer1000 - a.hypertensionRatePer1000;
    return b.drillReadinessScorePct - a.drillReadinessScorePct;
  });

  const maxVal =
    metric === 'bp'
      ? Math.max(120, ...sorted.map(e => e.hypertensionRatePer1000))
      : 100;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">
              نمودار مقایسه منصفانه شرکت‌های شهرستان
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              نرمال‌سازی‌شده برای مقایسه عادلانه · روی هر شرکت کلیک کنید تا پرونده تخصصی باز شود
            </p>
          </div>
        </div>

        <div className="inline-flex flex-wrap items-center bg-slate-100 rounded-xl p-1 text-[11px] font-bold">
          {(
            [
              { id: 'score', label: 'امتیاز کل' },
              { id: 'exams', label: 'پوشش معاینات' },
              { id: 'bp', label: 'نرخ فشار خون (در ۱۰۰۰)' },
              { id: 'drills', label: 'آمادگی مانور' }
            ] as const
          ).map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMetric(opt.id)}
              className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap ${
                metric === opt.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {sorted.map(ent => {
          const val =
            metric === 'score'
              ? ent.compositeHealthSafetyScore
              : metric === 'exams'
              ? ent.periodicExamCoveragePct
              : metric === 'bp'
              ? ent.hypertensionRatePer1000
              : ent.drillReadinessScorePct;

          const widthPct = Math.max(8, Math.min(100, Math.round((val / maxVal) * 100)));

          const barColor =
            metric === 'bp'
              ? val >= 95
                ? '#E11D48'
                : val >= 65
                ? '#D97706'
                : '#10B981'
              : val >= 80
              ? '#10B981'
              : val >= 65
              ? '#D97706'
              : '#E11D48';

          return (
            <button
              key={ent.id}
              type="button"
              onClick={() => onSelectEnterprise(ent.id)}
              className="w-full text-right group p-2 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-bold text-slate-800 group-hover:text-teal-700 truncate">
                    {ent.nameFa}
                  </span>
                  <span className="text-[10px] text-slate-400 shrink-0 hidden sm:inline">
                    ({toPersianDigits(ent.employeeCount)} نفر)
                  </span>
                </div>
                <span
                  className="font-mono tabular-nums font-black shrink-0"
                  style={{ color: barColor }}
                >
                  {metric === 'bp'
                    ? `${toPersianDigits(val)} در ۱۰۰۰`
                    : `٪${toPersianDigits(val)}`}
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${widthPct}%`, backgroundColor: barColor }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface CountyDrillCadenceRingsProps {
  snapshot: CountyDashboardSnapshot;
}

export const CountyDrillCadenceRings: React.FC<CountyDrillCadenceRingsProps> = ({ snapshot }) => {
  const total = Math.max(1, snapshot.totalConnectedEnterprises);
  const items = [
    {
      key: 'tabletop',
      titleFa: 'مانورهای رومیزی (Tabletop)',
      cadenceFa: 'الزام استاندارد: هر ۳ ماه یکبار (فصلی)',
      doneCount: snapshot.tabletopCompletedQuarter,
      compliantCount: snapshot.tabletopCompliantEnterprises,
      pct: Math.round((snapshot.tabletopCompliantEnterprises / total) * 100),
      hex: '#0284C7',
      bgClass: 'bg-sky-50/70 border-sky-200',
      textClass: 'text-sky-800'
    },
    {
      key: 'functional',
      titleFa: 'مانورهای عملیاتی محلی (Functional)',
      cadenceFa: 'الزام استاندارد: هر ۶ ماه یکبار (نیم‌سالانه)',
      doneCount: snapshot.functionalCompletedHalf,
      compliantCount: snapshot.functionalCompliantEnterprises,
      pct: Math.round((snapshot.functionalCompliantEnterprises / total) * 100),
      hex: '#D97706',
      bgClass: 'bg-amber-50/70 border-amber-200',
      textClass: 'text-amber-800'
    },
    {
      key: 'full_scale',
      titleFa: 'مانورهای جامع سراسری (Full-Scale)',
      cadenceFa: 'الزام استاندارد: هر ۱۲ ماه یکبار (سالانه)',
      doneCount: snapshot.fullScaleCompletedYear,
      compliantCount: snapshot.fullScaleCompliantEnterprises,
      pct: Math.round((snapshot.fullScaleCompliantEnterprises / total) * 100),
      hex: '#059669',
      bgClass: 'bg-emerald-50/70 border-emerald-200',
      textClass: 'text-emerald-800'
    }
  ];

  const circ = 2 * Math.PI * 34;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map(item => (
        <div
          key={item.key}
          className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4"
        >
          <div className="relative w-24 h-24 shrink-0">
            <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90">
              <circle cx="44" cy="44" r="34" fill="none" stroke="#F1F5F9" strokeWidth="9" />
              <circle
                cx="44"
                cy="44"
                r="34"
                fill="none"
                stroke={item.hex}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={`${(item.pct / 100) * circ} ${circ}`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono tabular-nums">
              <span className="text-lg font-black text-slate-900">٪{toPersianDigits(item.pct)}</span>
              <span className="text-[9px] font-sans text-slate-500 font-bold">انطباق</span>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="text-xs font-black text-slate-900">{item.titleFa}</div>
            <div className={`text-[11px] font-bold ${item.textClass}`}>{item.cadenceFa}</div>
            <div className="text-[11px] text-slate-600 font-mono tabular-nums pt-1 border-t border-slate-100 flex items-center justify-between">
              <span>اجراشده: {formatPersianNumber(item.doneCount)} مانور</span>
              <span>
                {toPersianDigits(item.compliantCount)} از {toPersianDigits(total)} شرکت
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
