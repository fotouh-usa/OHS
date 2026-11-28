// ============================================================================
// Colorful Schematic Occupational Incident Charts & SVG Telemetry Gauges
// نمودارها و گیج‌های شماتیک و رنگی شاخص‌های حوادث (ACGIH / ILO / OSHA / ماده ۶۰)
// متصل مستقیم به موتور زنده محاسبات حوادث برای داشبورد کلان و ماژول حوادث
// ============================================================================

import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Compass,
  Scale,
  ShieldCheck,
  TrendingUp,
  Users
} from 'lucide-react';
import { IncidentMetricsResult, SafetyBenchmarkTone } from '../../types';
import { formatPersianNumber, toPersianDigits } from '../../utils/persianDate';

export type StandardDisplayMode = 'all' | 'ilo' | 'osha';

interface SafetyIndexGaugeCardsProps {
  metrics: IncidentMetricsResult;
  standardMode: StandardDisplayMode;
}

interface IncidentMetricsLiveChartProps {
  metrics: IncidentMetricsResult;
  onOpenIncidents?: () => void;
}

function getTonePalette(tone: SafetyBenchmarkTone) {
  if (tone === 'good') {
    return {
      text: 'text-emerald-700',
      strongText: 'text-emerald-600',
      softBg: 'bg-emerald-50/80 border-emerald-200',
      bar: '#059669',
      hex: '#059669'
    };
  }
  if (tone === 'warning') {
    return {
      text: 'text-amber-700',
      strongText: 'text-amber-600',
      softBg: 'bg-amber-50/80 border-amber-200',
      bar: '#D97706',
      hex: '#D97706'
    };
  }
  return {
    text: 'text-rose-700',
    strongText: 'text-rose-600',
    softBg: 'bg-rose-50/80 border-rose-200',
    bar: '#E11D48',
    hex: '#E11D48'
  };
}

/**
 * نیم‌دایره شماتیک (Speedometer SVG Gauge) با زون‌بندی رنگی سبز / زرد / قرمز و عقربه زنده
 */
const SchematicArcGauge: React.FC<{
  value: number;
  maxScale: number;
  zones: { to: number; color: string }[];
  accentHex: string;
  unitLabel: string;
}> = ({ value, maxScale, zones, accentHex, unitLabel }) => {
  const clamped = Math.max(0, Math.min(value, maxScale));
  const ratio = maxScale > 0 ? clamped / maxScale : 0;

  // Semi-circle geometry: center (80, 74), radius 56, from 180deg (left) to 0deg (right)
  const cx = 80;
  const cy = 74;
  const r = 54;

  const polar = (pct: number, radius = r) => {
    const angle = Math.PI * (1 - pct); // pct=0 => 180deg (left), pct=1 => 0deg (right)
    return {
      x: cx + radius * Math.cos(angle),
      y: cy - radius * Math.sin(angle)
    };
  };

  const arcPath = (startPct: number, endPct: number) => {
    const p1 = polar(startPct);
    const p2 = polar(endPct);
    const largeArc = endPct - startPct > 0.5 ? 1 : 0;
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  };

  // Build colored segments
  let prevPct = 0;
  const segments = zones.map(z => {
    const nextPct = Math.min(1, z.to / maxScale);
    const seg = {
      d: arcPath(prevPct, nextPct),
      color: z.color
    };
    prevPct = nextPct;
    return seg;
  });

  const needleTip = polar(ratio, r - 9);
  const dotPos = polar(ratio, r);

  return (
    <svg viewBox="0 0 160 92" className="w-full max-w-[175px] h-auto mx-auto overflow-visible">
      {/* Soft background track */}
      <path
        d={arcPath(0, 1)}
        fill="none"
        stroke="#E2E8F0"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {/* Colored Zone Arcs */}
      {segments.map((seg, idx) => (
        <path
          key={idx}
          d={seg.d}
          fill="none"
          stroke={seg.color}
          strokeWidth="12"
          strokeLinecap="butt"
          opacity={0.85}
        />
      ))}
      {/* Subtle Inner Guide Arc */}
      <path
        d={`M ${cx - (r - 12)} ${cy} A ${r - 12} ${r - 12} 0 0 1 ${cx + (r - 12)} ${cy}`}
        fill="none"
        stroke="#F1F5F9"
        strokeWidth="2"
        strokeDasharray="3 3"
      />
      {/* Needle Line */}
      <line
        x1={cx}
        y1={cy}
        x2={needleTip.x}
        y2={needleTip.y}
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Center Hub */}
      <circle cx={cx} cy={cy} r="5.5" fill="#0F172A" />
      <circle cx={cx} cy={cy} r="2.2" fill="#FFFFFF" />
      {/* Active Marker on Arc */}
      <circle
        cx={dotPos.x}
        cy={dotPos.y}
        r="5"
        fill="#FFFFFF"
        stroke={accentHex}
        strokeWidth="3"
      />
      {/* Scale End Labels */}
      <text x="16" y="88" fontSize="9" fill="#64748B" textAnchor="middle" className="font-mono">
        ۰
      </text>
      <text x="144" y="88" fontSize="9" fill="#64748B" textAnchor="middle" className="font-mono">
        {toPersianDigits(maxScale)}+
      </text>
      <text x={cx} y="90" fontSize="9" fill="#475569" textAnchor="middle" fontWeight="700">
        {unitLabel}
      </text>
    </svg>
  );
};

/**
 * ۴ کارت گیج شماتیک رنگی برای شاخص‌های اصلی (FR، SR، FSI، IR)
 * قابل استفاده در ماژول حوادث (IncidentView)
 */
export const SafetyIndexGaugeCards: React.FC<SafetyIndexGaugeCardsProps> = ({
  metrics,
  standardMode
}) => {
  const frPal = getTonePalette(metrics.evaluation.frTone);
  const srPal = getTonePalette(metrics.evaluation.srTone);

  const fsiTone: SafetyBenchmarkTone =
    metrics.evaluation.frTone === 'critical' || metrics.evaluation.srTone === 'critical'
      ? 'critical'
      : metrics.evaluation.frTone === 'warning' || metrics.fsi >= 0.25
      ? 'warning'
      : 'good';
  const fsiPal = getTonePalette(fsiTone);

  const totalDaysDenom = Math.max(1, metrics.totalDaysLost);
  const calPct = Math.round((metrics.calendarLostDays / totalDaysDenom) * 100);
  const fatPct = Math.round((metrics.fatalityChargeDays / totalDaysDenom) * 100);
  const disPct = Math.round((metrics.permanentDisabilityDays / totalDaysDenom) * 100);

  // Worker silhouettes (10 figures representing incidence intensity)
  const highlightedWorkers = Math.min(10, Math.max(metrics.ir > 0 ? 1 : 0, Math.round(metrics.ir / 5)));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Card 1: FR Speedometer Gauge */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
        <div
          className="h-1.5 w-full"
          style={{ background: 'linear-gradient(90deg, #10B981 0%, #F59E0B 55%, #E11D48 100%)' }}
        />
        <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-black text-slate-900">ضریب تکرار حادثه (FR)</div>
              <div className="text-[11px] text-slate-500">Frequency Rate</div>
            </div>
            <span className={`text-[11px] font-black text-left ${frPal.text}`}>
              {metrics.evaluation.frStatusFa}
            </span>
          </div>

          <SchematicArcGauge
            value={metrics.frIlo}
            maxScale={30}
            zones={[
              { to: 10, color: '#10B981' },
              { to: 20, color: '#F59E0B' },
              { to: 30, color: '#E11D48' }
            ]}
            accentHex={frPal.hex}
            unitLabel="مقیاس ILO (≤۱۰ عالی)"
          />

          <div className="grid grid-cols-2 gap-2 pt-1 font-mono tabular-nums">
            {standardMode !== 'osha' && (
              <div
                className={`p-2 rounded-xl border ${frPal.softBg} ${
                  standardMode === 'ilo' ? 'col-span-2 flex items-center justify-between' : ''
                }`}
              >
                <div className="text-[10px] font-sans font-bold text-slate-600">ILO (۱ میلیون)</div>
                <div className={`text-xl font-black ${frPal.strongText}`}>
                  {toPersianDigits(metrics.frIlo)}
                </div>
              </div>
            )}
            {standardMode !== 'ilo' && (
              <div
                className={`p-2 rounded-xl border border-sky-200 bg-sky-50/70 ${
                  standardMode === 'osha' ? 'col-span-2 flex items-center justify-between' : ''
                }`}
              >
                <div className="text-[10px] font-sans font-bold text-sky-800">OSHA (۲۰۰ هزار)</div>
                <div className="text-xl font-black text-sky-700">
                  {toPersianDigits(metrics.frOsha)}
                </div>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between font-mono tabular-nums">
            <span>حوادث LTI (≥۲۴h):</span>
            <span className="font-black text-slate-900">
              {toPersianDigits(metrics.qualifyingLtiCount)} مورد
            </span>
          </div>
        </div>
      </div>

      {/* Card 2: SR Speedometer Gauge */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
        <div
          className="h-1.5 w-full"
          style={{ background: 'linear-gradient(90deg, #0D9488 0%, #F59E0B 45%, #E11D48 100%)' }}
        />
        <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-black text-slate-900">ضریب شدت حادثه (SR)</div>
              <div className="text-[11px] text-slate-500">Severity Rate</div>
            </div>
            <span className={`text-[11px] font-black text-left ${srPal.text}`}>
              {metrics.evaluation.srStatusFa}
            </span>
          </div>

          <SchematicArcGauge
            value={metrics.srIlo}
            maxScale={3}
            zones={[
              { to: 1, color: '#10B981' },
              { to: 2, color: '#F59E0B' },
              { to: 3, color: '#E11D48' }
            ]}
            accentHex={srPal.hex}
            unitLabel="مقیاس ILO (<۱ خوب)"
          />

          <div className="grid grid-cols-2 gap-2 pt-1 font-mono tabular-nums">
            {standardMode !== 'osha' && (
              <div
                className={`p-2 rounded-xl border ${srPal.softBg} ${
                  standardMode === 'ilo' ? 'col-span-2 flex items-center justify-between' : ''
                }`}
              >
                <div className="text-[10px] font-sans font-bold text-slate-600">ILO (۱۰۰۰h)</div>
                <div className={`text-xl font-black ${srPal.strongText}`}>
                  {toPersianDigits(metrics.srIlo)}
                </div>
              </div>
            )}
            {standardMode !== 'ilo' && (
              <div
                className={`p-2 rounded-xl border border-violet-200 bg-violet-50/70 ${
                  standardMode === 'osha' ? 'col-span-2 flex items-center justify-between' : ''
                }`}
              >
                <div className="text-[10px] font-sans font-bold text-violet-800">OSHA (۲۰۰K)</div>
                <div className="text-xl font-black text-violet-700">
                  {toPersianDigits(metrics.srOsha)}
                </div>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between font-mono tabular-nums">
            <span>استاندارد آمریکا (US 1M):</span>
            <span className="font-black text-indigo-700">{toPersianDigits(metrics.srUs)}</span>
          </div>
        </div>
      </div>

      {/* Card 3: FSI Schematic Formula & Radial Ring */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
        <div
          className="h-1.5 w-full"
          style={{ background: 'linear-gradient(90deg, #0284C7 0%, #6366F1 50%, #EC4899 100%)' }}
        />
        <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-black text-slate-900">شاخص ترکیبی (FSI)</div>
              <div className="text-[11px] text-slate-500">تلفیق تکرار و شدت</div>
            </div>
            <span className={`text-[11px] font-black text-left ${fsiPal.text}`}>
              {metrics.evaluation.fsiDriver === 'none'
                ? 'صفر (ایمن)'
                : metrics.evaluation.fsiDriver === 'severity'
                ? 'محرک: شدت'
                : metrics.evaluation.fsiDriver === 'frequency'
                ? 'محرک: تکرار'
                : 'متوازن'}
            </span>
          </div>

          {/* Schematic Visual Formula Flow */}
          <div className="py-1 flex flex-col items-center gap-2">
            <div className="flex items-center justify-center gap-1.5 w-full font-mono tabular-nums text-[11px]">
              <div className="px-2 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 font-black">
                FR {toPersianDigits(metrics.frIlo)}
              </div>
              <span className="font-black text-slate-400">×</span>
              <div className="px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-black">
                SR {toPersianDigits(metrics.srIlo)}
              </div>
              <span className="font-black text-slate-400">→ √</span>
            </div>

            {/* Radial Display Badge */}
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#EEF2FF"
                  strokeWidth="9"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={fsiTone === 'good' ? '#4F46E5' : fsiPal.hex}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.min(251, Math.max(18, (metrics.fsi / 1.5) * 251))} 251`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center font-mono tabular-nums">
                <span className="text-xl font-black text-indigo-700">
                  {toPersianDigits(metrics.fsi)}
                </span>
                <span className="text-[9px] font-sans font-bold text-slate-500">شاخص FSI</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-600 pt-2 border-t border-slate-100 flex items-center justify-between font-mono tabular-nums">
            <span>کل رویدادها: {toPersianDigits(metrics.totalIncidents)}</span>
            <span className="text-amber-700 font-bold">
              شبه‌حادثه: {toPersianDigits(metrics.nearMissAndUnsafeCount)}
            </span>
          </div>
        </div>
      </div>

      {/* Card 4: IR Worker Silhouette Schematic + Stacked Lost Days Composition */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
        <div
          className="h-1.5 w-full"
          style={{ background: 'linear-gradient(90deg, #0D9488 0%, #0284C7 55%, #F97316 100%)' }}
        />
        <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-black text-slate-900">ضریب بروز (IR) و روز کاری</div>
              <div className="text-[11px] text-slate-500">نرخ در هر ۱٬۰۰۰ کارگر</div>
            </div>
            <span className="text-[11px] font-mono tabular-nums font-black text-teal-700">
              {formatPersianNumber(metrics.totalDaysLost)} روز کل
            </span>
          </div>

          {/* Big IR Number + Schematic 10-Worker Pictogram */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <div>
                <span className="text-3xl font-black text-teal-700">
                  {toPersianDigits(metrics.ir)}
                </span>
                <span className="text-[11px] font-sans text-slate-500 mr-1.5">LTI در ۱۰۰۰ نفر</span>
              </div>
              <span className="text-[11px] font-bold text-sky-700">
                کل: {toPersianDigits(metrics.irAllEvents)}
              </span>
            </div>

            {/* 10-Worker Pictogram Bar */}
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-1">
              {Array.from({ length: 10 }).map((_, idx) => {
                const isHit = idx < highlightedWorkers;
                return (
                  <div
                    key={idx}
                    className={`flex flex-col items-center ${
                      isHit ? 'text-rose-600' : 'text-teal-600/35'
                    }`}
                    title={isHit ? 'نسبت بروز حادثه' : 'پرسنل ایمن'}
                  >
                    <Users className="w-3.5 h-3.5" />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3-Color Stacked Lost Days Breakdown */}
          <div className="space-y-1.5">
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
              {metrics.totalDaysLost > 0 ? (
                <>
                  {metrics.calendarLostDays > 0 && (
                    <div
                      className="h-full bg-sky-500"
                      style={{ width: `${Math.max(12, calPct)}%` }}
                      title={`روز تقویمی استراحت: ${metrics.calendarLostDays}`}
                    />
                  )}
                  {metrics.fatalityChargeDays > 0 && (
                    <div
                      className="h-full bg-rose-600"
                      style={{ width: `${Math.max(12, fatPct)}%` }}
                      title={`معادل فوت (×۷۵۰۰): ${metrics.fatalityChargeDays}`}
                    />
                  )}
                  {metrics.permanentDisabilityDays > 0 && (
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${Math.max(12, disPct)}%` }}
                      title={`نقص عضو: ${metrics.permanentDisabilityDays}`}
                    />
                  )}
                </>
              ) : (
                <div className="h-full w-full bg-emerald-500/40" />
              )}
            </div>

            <div className="text-[10px] pt-1 border-t border-slate-100 flex items-center justify-between font-mono tabular-nums">
              <span className="text-sky-700 font-bold">
                تقویمی: {formatPersianNumber(metrics.calendarLostDays)}
              </span>
              <span className={metrics.fatalityCount > 0 ? 'text-rose-700 font-black' : 'text-slate-500'}>
                فوت×۷۵۰۰: {formatPersianNumber(metrics.fatalityChargeDays)}
              </span>
              <span className="text-amber-700 font-bold">
                نقص: {formatPersianNumber(metrics.permanentDisabilityDays)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * مجموعه نمودارهای زنده، شماتیک و رنگی شاخص‌های حوادث (مشترک در داشبورد کلان و ماژول حوادث)
 */
export const IncidentMetricsLiveChart: React.FC<IncidentMetricsLiveChartProps> = ({
  metrics,
  onOpenIncidents
}) => {
  const [chartTab, setChartTab] = useState<'events' | 'indices'>('events');

  const frPal = getTonePalette(metrics.evaluation.frTone);
  const srPal = getTonePalette(metrics.evaluation.srTone);

  const overallTone: SafetyBenchmarkTone =
    metrics.evaluation.frTone === 'critical' || metrics.evaluation.srTone === 'critical'
      ? 'critical'
      : metrics.evaluation.frTone === 'warning'
      ? 'warning'
      : 'good';
  const overallPal = getTonePalette(overallTone);

  // Monthly chart geometry
  const series = metrics.monthlySeries;
  const maxEvents = Math.max(2, ...series.map(p => Math.max(p.totalEvents, p.ltiCount)));
  const maxFr = Math.max(15, ...series.map(p => p.frIlo));

  // FR x SR 2D Quadrant Map coordinates (plot box: x in [38..278], y in [20..150])
  // X-axis (FR): 0..25 (threshold at 10 and 20)
  // Y-axis (SR): 0..2.5 (threshold at 1.0)
  const plotLeft = 40;
  const plotRight = 278;
  const plotTop = 18;
  const plotBottom = 148;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  const mapFrX = (fr: number) => plotLeft + (Math.min(25, Math.max(0, fr)) / 25) * plotW;
  const mapSrY = (sr: number) => plotBottom - (Math.min(2.5, Math.max(0, sr)) / 2.5) * plotH;

  const fr10X = mapFrX(10);
  const fr20X = mapFrX(20);
  const sr1Y = mapSrY(1);
  const dotX = mapFrX(metrics.frIlo);
  const dotY = mapSrY(metrics.srIlo);

  // Article 60 Donut Ring Geometry
  const totalScopeEvents = metrics.scopeBreakdown.reduce((sum, s) => sum + s.totalCount, 0);
  const scopeColors: Record<string, { hex: string; bg: string; text: string }> = {
    inside_workshop: { hex: '#0D9488', bg: 'bg-teal-50 border-teal-200', text: 'text-teal-800' },
    mission: { hex: '#D97706', bg: 'bg-amber-50 border-amber-200', text: 'text-amber-800' },
    commuting: { hex: '#4F46E5', bg: 'bg-indigo-50 border-indigo-200', text: 'text-indigo-800' }
  };

  const donutCircumference = 2 * Math.PI * 36;
  let donutOffset = 0;
  const donutSlices = metrics.scopeBreakdown.map(item => {
    const share = totalScopeEvents > 0 ? item.totalCount / totalScopeEvents : 0;
    const length = share * donutCircumference;
    const slice = {
      ...item,
      pct: Math.round(share * 100),
      length,
      offset: donutOffset,
      style: scopeColors[item.scopeType] || scopeColors.inside_workshop
    };
    donutOffset += length;
    return slice;
  });

  // Visual bar scales for Multi-Standard Comparison Strip
  const frBarPct = Math.min(100, Math.round((metrics.frIlo / 25) * 100));
  const frOshaBarPct = Math.min(100, Math.round((metrics.frOsha / 5) * 100));
  const srBarPct = Math.min(100, Math.round((metrics.srIlo / 2.5) * 100));
  const srOshaBarPct = Math.min(100, Math.round((metrics.srOsha / 500) * 100));

  return (
    <div className="space-y-5">
      {/* Row 1: Monthly Schematic SVG Column/Trend Chart + 2D Risk Position Map (FR vs SR) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Interactive Schematic Monthly Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  نمودار شماتیک روند ماهانه حوادث و شاخص‌ها (داده زنده)
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                  مبنا: {formatPersianNumber(metrics.exposure.totalManHours)} نفر-ساعت ·{' '}
                  {toPersianDigits(metrics.exposure.averageActiveWorkers)} پرسنل فعال
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center bg-slate-100 rounded-lg p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setChartTab('events')}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                    chartTab === 'events'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  رویداد و LTI
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab('indices')}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                    chartTab === 'indices'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  روند FR و FSI
                </button>
              </div>
              {onOpenIncidents && (
                <button
                  type="button"
                  onClick={onOpenIncidents}
                  className="text-xs font-bold text-teal-700 hover:underline whitespace-nowrap shrink-0"
                >
                  ماژول حوادث
                </button>
              )}
            </div>
          </div>

          {series.length === 0 ? (
            <div className="py-12 text-center space-y-2 bg-emerald-50/50 rounded-xl border border-emerald-200">
              <ShieldCheck className="w-9 h-9 text-emerald-600 mx-auto" />
              <div className="text-xs font-black text-emerald-900">
                بدون رویداد یا حادثه ثبت‌شده در دوره جاری
              </div>
              <div className="text-[11px] text-emerald-700">
                کلیه شاخص‌های FR، SR و FSI در نقطه صفر (وضعیت ایمن کامل) قرار دارند.
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Color Legend */}
              <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-600">
                {chartTab === 'events' ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-sky-500" />
                      <span>کل رویدادها</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-rose-600" />
                      <span>حادثه رسمی LTI (استراحت ≥ ۲۴h)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-1 rounded-full bg-amber-500" />
                      <span>روز کاری ازدست‌رفته</span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-indigo-600" />
                      <span>ضریب تکرار ماهانه (FR ILO)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0.5 bg-emerald-600" />
                      <span>حد مطلوب FR (۱۰)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-teal-500" />
                      <span>شاخص ترکیبی FSI ماه</span>
                    </span>
                  </>
                )}
              </div>

              {/* Crisp Interactive SVG Chart */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3">
                <svg
                  viewBox="0 0 460 190"
                  className="w-full h-48 overflow-visible"
                  role="img"
                  aria-label="نمودار روند ماهانه حوادث و شاخص‌ها"
                >
                  <defs>
                    <linearGradient id="gradSkyBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0EA5E9" />
                      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.75" />
                    </linearGradient>
                    <linearGradient id="gradRoseBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E11D48" />
                      <stop offset="100%" stopColor="#FB7185" stopOpacity="0.85" />
                    </linearGradient>
                    <linearGradient id="gradIndigoBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F46E5" />
                      <stop offset="100%" stopColor="#818CF8" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Dashed Grid Lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                    const y = 152 - frac * 124;
                    const labelVal =
                      chartTab === 'events'
                        ? Math.round(frac * maxEvents)
                        : Math.round(frac * maxFr);
                    return (
                      <g key={idx}>
                        <line
                          x1="34"
                          y1={y}
                          x2="446"
                          y2={y}
                          stroke={idx === 0 ? '#CBD5E1' : '#E2E8F0'}
                          strokeDasharray={idx === 0 ? undefined : '4 4'}
                        />
                        <text
                          x="26"
                          y={y + 3}
                          fontSize="9.5"
                          fill="#64748B"
                          textAnchor="end"
                          className="font-mono"
                        >
                          {toPersianDigits(labelVal)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Threshold Reference Line for FR=10 in Indices Mode */}
                  {chartTab === 'indices' && (
                    <g>
                      <line
                        x1="34"
                        y1={152 - (Math.min(maxFr, 10) / maxFr) * 124}
                        x2="446"
                        y2={152 - (Math.min(maxFr, 10) / maxFr) * 124}
                        stroke="#059669"
                        strokeWidth="1.5"
                        strokeDasharray="6 4"
                      />
                      <text
                        x="444"
                        y={152 - (Math.min(maxFr, 10) / maxFr) * 124 - 4}
                        fontSize="9"
                        fontWeight="700"
                        fill="#059669"
                        textAnchor="end"
                      >
                        مرز خیلی خوب (FR=۱۰)
                      </text>
                    </g>
                  )}

                  {/* Bars & Trend Nodes */}
                  {series.map((pt, idx) => {
                    const slotW = 404 / Math.max(1, series.length);
                    const centerX = 40 + slotW * idx + slotW / 2;

                    if (chartTab === 'events') {
                      const totalH = Math.max(8, (pt.totalEvents / maxEvents) * 120);
                      const ltiH = pt.ltiCount > 0 ? Math.max(8, (pt.ltiCount / maxEvents) * 120) : 4;
                      const barW = Math.min(28, slotW * 0.24);
                      return (
                        <g key={pt.monthKey}>
                          {/* Total Events Bar */}
                          <rect
                            x={centerX - barW - 3}
                            y={152 - totalH}
                            width={barW}
                            height={totalH}
                            rx="5"
                            fill="url(#gradSkyBar)"
                          />
                          <text
                            x={centerX - barW / 2 - 3}
                            y={152 - totalH - 5}
                            fontSize="10"
                            fontWeight="800"
                            fill="#0369A1"
                            textAnchor="middle"
                            className="font-mono"
                          >
                            {toPersianDigits(pt.totalEvents)}
                          </text>

                          {/* LTI Bar */}
                          <rect
                            x={centerX + 3}
                            y={152 - ltiH}
                            width={barW}
                            height={ltiH}
                            rx="5"
                            fill={pt.ltiCount > 0 ? 'url(#gradRoseBar)' : '#CBD5E1'}
                          />
                          <text
                            x={centerX + barW / 2 + 3}
                            y={152 - ltiH - 5}
                            fontSize="10"
                            fontWeight="800"
                            fill={pt.ltiCount > 0 ? '#BE123C' : '#64748B'}
                            textAnchor="middle"
                            className="font-mono"
                          >
                            {toPersianDigits(pt.ltiCount)}
                          </text>

                          {/* Month X-Label + Lost Days Sublabel */}
                          <text
                            x={centerX}
                            y="168"
                            fontSize="10"
                            fontWeight="700"
                            fill="#0F172A"
                            textAnchor="middle"
                          >
                            {pt.labelFa}
                          </text>
                          <text
                            x={centerX}
                            y="182"
                            fontSize="9.5"
                            fontWeight="700"
                            fill="#B45309"
                            textAnchor="middle"
                            className="font-mono"
                          >
                            {formatPersianNumber(pt.lostDays)} روز
                          </text>
                        </g>
                      );
                    }

                    // Indices Mode: FR column + FSI callout
                    const frH = Math.max(6, (pt.frIlo / maxFr) * 120);
                    const barW = Math.min(36, slotW * 0.34);
                    const barFill =
                      pt.frIlo <= 10
                        ? '#10B981'
                        : pt.frIlo <= 20
                        ? '#F59E0B'
                        : '#E11D48';

                    return (
                      <g key={pt.monthKey}>
                        <rect
                          x={centerX - barW / 2}
                          y={152 - frH}
                          width={barW}
                          height={frH}
                          rx="6"
                          fill={barFill}
                          opacity="0.9"
                        />
                        <text
                          x={centerX}
                          y={152 - frH - 6}
                          fontSize="10"
                          fontWeight="800"
                          fill="#0F172A"
                          textAnchor="middle"
                          className="font-mono"
                        >
                          FR {toPersianDigits(pt.frIlo)}
                        </text>
                        <text
                          x={centerX}
                          y="168"
                          fontSize="10"
                          fontWeight="700"
                          fill="#0F172A"
                          textAnchor="middle"
                        >
                          {pt.labelFa}
                        </text>
                        <text
                          x={centerX}
                          y="182"
                          fontSize="9.5"
                          fontWeight="800"
                          fill="#0F766E"
                          textAnchor="middle"
                          className="font-mono"
                        >
                          FSI {toPersianDigits(pt.fsi)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Connecting Polyline Trend for Indices Mode */}
                  {chartTab === 'indices' && series.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#4F46E5"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={series
                        .map((pt, idx) => {
                          const slotW = 404 / Math.max(1, series.length);
                          const cx = 40 + slotW * idx + slotW / 2;
                          const cy = 152 - Math.max(6, (pt.frIlo / maxFr) * 120);
                          return `${cx},${cy}`;
                        })
                        .join(' ')}
                    />
                  )}
                </svg>
              </div>
            </div>
          )}

          {/* Smart Color-Coded FSI Verdict Callout */}
          <div
            className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${overallPal.softBg}`}
          >
            {overallTone === 'good' ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  overallTone === 'warning' ? 'text-amber-600' : 'text-rose-600'
                }`}
              />
            )}
            <div className="space-y-0.5">
              <div className={`font-black ${overallPal.text}`}>
                تحلیل و قضاوت هوشمند شاخص ترکیبی (FSI = {toPersianDigits(metrics.fsi)})
              </div>
              <p className="text-slate-700">{metrics.evaluation.fsiAnalysisFa}</p>
            </div>
          </div>
        </div>

        {/* Right: 2D Schematic Risk Position Quadrant Map (FR vs SR) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  نقشه شماتیک موقعیت ایمنی کارگاه (FR × SR)
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  تعیین فوری منطقه ایمن، تکرار بالا، شدت بالا یا بحرانی
                </p>
              </div>
            </div>
          </div>

          {/* 2D Quadrant SVG Map */}
          <div className="bg-slate-50/60 rounded-xl border border-slate-200 p-2.5">
            <svg viewBox="0 0 300 180" className="w-full h-auto overflow-visible">
              {/* Zone 1: Safe Zone (FR <= 10, SR < 1) */}
              <rect
                x={plotLeft}
                y={sr1Y}
                width={fr10X - plotLeft}
                height={plotBottom - sr1Y}
                fill="#ECFDF5"
              />
              {/* Zone 2: Warning Frequency Zone (10 < FR <= 20, SR < 1) */}
              <rect
                x={fr10X}
                y={sr1Y}
                width={fr20X - fr10X}
                height={plotBottom - sr1Y}
                fill="#FFFBEB"
              />
              {/* Zone 3: Critical Frequency Zone (FR > 20, SR < 1) */}
              <rect
                x={fr20X}
                y={sr1Y}
                width={plotRight - fr20X}
                height={plotBottom - sr1Y}
                fill="#FFF1F2"
              />
              {/* Zone 4: High Severity Zone (FR <= 10, SR >= 1) */}
              <rect
                x={plotLeft}
                y={plotTop}
                width={fr10X - plotLeft}
                height={sr1Y - plotTop}
                fill="#FFEDD5"
              />
              {/* Zone 5: Critical Dual Zone (FR > 10, SR >= 1) */}
              <rect
                x={fr10X}
                y={plotTop}
                width={plotRight - fr10X}
                height={sr1Y - plotTop}
                fill="#FFE4E6"
              />

              {/* Outer Plot Border */}
              <rect
                x={plotLeft}
                y={plotTop}
                width={plotW}
                height={plotH}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="1"
              />

              {/* Threshold Lines */}
              <line
                x1={fr10X}
                y1={plotTop}
                x2={fr10X}
                y2={plotBottom}
                stroke="#059669"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <line
                x1={fr20X}
                y1={plotTop}
                x2={fr20X}
                y2={plotBottom}
                stroke="#E11D48"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <line
                x1={plotLeft}
                y1={sr1Y}
                x2={plotRight}
                y2={sr1Y}
                stroke="#D97706"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />

              {/* Quadrant Labels */}
              <text
                x={(plotLeft + fr10X) / 2}
                y={plotBottom - 10}
                fontSize="9"
                fontWeight="800"
                fill="#047857"
                textAnchor="middle"
              >
                منطقه ایمن
              </text>
              <text
                x={(fr10X + plotRight) / 2}
                y={plotBottom - 10}
                fontSize="9"
                fontWeight="800"
                fill="#B45309"
                textAnchor="middle"
              >
                تکرار بالا (FR)
              </text>
              <text
                x={(plotLeft + fr10X) / 2}
                y={plotTop + 14}
                fontSize="9"
                fontWeight="800"
                fill="#C2410C"
                textAnchor="middle"
              >
                شدت بالا (SR)
              </text>
              <text
                x={(fr10X + plotRight) / 2}
                y={plotTop + 14}
                fontSize="9"
                fontWeight="800"
                fill="#BE123C"
                textAnchor="middle"
              >
                بحرانی (اقدام فوری)
              </text>

              {/* Crosshair Lines to Current Company Point */}
              <line
                x1={dotX}
                y1={plotBottom}
                x2={dotX}
                y2={dotY}
                stroke="#0F172A"
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity="0.55"
              />
              <line
                x1={plotLeft}
                y1={dotY}
                x2={dotX}
                y2={dotY}
                stroke="#0F172A"
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity="0.55"
              />

              {/* Company Current Position Marker */}
              <circle cx={dotX} cy={dotY} r="11" fill={overallPal.hex} opacity="0.2" />
              <circle
                cx={dotX}
                cy={dotY}
                r="6"
                fill={overallPal.hex}
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />

              {/* Axis Ticks */}
              <text x={plotLeft} y="162" fontSize="9" fill="#64748B" textAnchor="middle" className="font-mono">
                ۰
              </text>
              <text x={fr10X} y="162" fontSize="9" fontWeight="700" fill="#059669" textAnchor="middle" className="font-mono">
                ۱۰
              </text>
              <text x={fr20X} y="162" fontSize="9" fontWeight="700" fill="#E11D48" textAnchor="middle" className="font-mono">
                ۲۰
              </text>
              <text x={plotRight} y="162" fontSize="9" fill="#64748B" textAnchor="middle" className="font-mono">
                ۲۵+
              </text>
              <text x={(plotLeft + plotRight) / 2} y="175" fontSize="9.5" fontWeight="800" fill="#334155" textAnchor="middle">
                ضریب تکرار حادثه (FR ILO) ←
              </text>

              {/* Y-Axis Ticks */}
              <text x="34" y={plotBottom + 3} fontSize="9" fill="#64748B" textAnchor="end" className="font-mono">
                ۰
              </text>
              <text x="34" y={sr1Y + 3} fontSize="9" fontWeight="700" fill="#D97706" textAnchor="end" className="font-mono">
                ۱٫۰
              </text>
              <text x="34" y={plotTop + 5} fontSize="9" fill="#64748B" textAnchor="end" className="font-mono">
                ۲٫۵+
              </text>
              <text
                x="11"
                y={(plotTop + plotBottom) / 2}
                fontSize="9"
                fontWeight="800"
                fill="#334155"
                textAnchor="middle"
                transform={`rotate(-90, 11, ${(plotTop + plotBottom) / 2})`}
              >
                شدت (SR)
              </text>
            </svg>
          </div>

          {/* Current Coordinates Summary */}
          <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums text-xs">
            <div className={`p-2 rounded-xl border ${frPal.softBg}`}>
              <div className="text-[10px] font-sans font-bold text-slate-600">مختصات FR</div>
              <div className={`text-base font-black ${frPal.strongText}`}>
                {toPersianDigits(metrics.frIlo)}
              </div>
            </div>
            <div className={`p-2 rounded-xl border ${srPal.softBg}`}>
              <div className="text-[10px] font-sans font-bold text-slate-600">مختصات SR</div>
              <div className={`text-base font-black ${srPal.strongText}`}>
                {toPersianDigits(metrics.srIlo)}
              </div>
            </div>
            <div className="p-2 rounded-xl border border-indigo-200 bg-indigo-50/70">
              <div className="text-[10px] font-sans font-bold text-indigo-800">امتیاز FSI</div>
              <div className="text-base font-black text-indigo-700">
                {toPersianDigits(metrics.fsi)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Article 60 Colorful Donut Ring + Multi-Standard Visual Comparison Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Article 60 Legal Scope Donut Chart */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  تفکیک قلمرو حقوقی (ماده ۶۰ تأمین اجتماعی)
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  سهم حوادث درون‌کارگاهی، مأموریت و رفت‌وآمد
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            {/* Colorful Donut SVG */}
            <div className="relative w-32 h-32 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="36"
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="14"
                />
                {totalScopeEvents > 0 ? (
                  donutSlices.map(s =>
                    s.length > 0 ? (
                      <circle
                        key={s.scopeType}
                        cx="50"
                        cy="50"
                        r="36"
                        fill="none"
                        stroke={s.style.hex}
                        strokeWidth="14"
                        strokeDasharray={`${s.length} ${donutCircumference}`}
                        strokeDashoffset={-s.offset}
                      />
                    ) : null
                  )
                ) : (
                  <circle
                    cx="50"
                    cy="50"
                    r="36"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="14"
                    opacity="0.35"
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black font-mono tabular-nums text-slate-900">
                  {toPersianDigits(totalScopeEvents)}
                </span>
                <span className="text-[10px] font-bold text-slate-500">کل رویدادها</span>
              </div>
            </div>

            {/* Colored Scope Breakdown List */}
            <div className="flex-1 w-full space-y-2.5">
              {donutSlices.map(item => (
                <div
                  key={item.scopeType}
                  className={`p-2.5 rounded-xl border ${item.style.bg} space-y-1`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-black flex items-center gap-1.5 ${item.style.text}`}>
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: item.style.hex }}
                      />
                      <span>{item.shortLabelFa}</span>
                    </span>
                    <span className="font-mono tabular-nums font-black text-slate-900">
                      ٪{toPersianDigits(item.pct)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600">
                    <span>
                      {toPersianDigits(item.totalCount)} کل · {toPersianDigits(item.ltiCount)} رسمی LTI
                    </span>
                    <span className="font-bold text-slate-800">
                      {formatPersianNumber(item.lostDays)} روز
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Visual Multi-Standard Comparison Bars (ILO vs OSHA vs US/ANSI) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  مقایسه بصری استانداردهای جهانی (ILO / OSHA / ANSI)
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  نمایش همزمان شاخص‌ها بر مبنای ۱٬۰۰۰٬۰۰۰ و ۲۰۰٬۰۰۰ نفر-ساعت همراه با خط آستانه استاندارد
                </p>
              </div>
            </div>
            <Activity className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          <div className="space-y-3.5 text-xs">
            {/* Bar 1: FR ILO */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">
                  ضریب تکرار ILO / ANSI <span className="text-slate-400 font-normal">(۱٬۰۰۰٬۰۰۰ نفر-ساعت)</span>
                </span>
                <div className="flex items-center gap-2 font-mono tabular-nums">
                  <span className={`font-sans text-[11px] font-black ${frPal.text}`}>
                    {metrics.evaluation.frStatusFa}
                  </span>
                  <span className={`text-base font-black ${frPal.strongText}`}>
                    {toPersianDigits(metrics.frIlo)}
                  </span>
                </div>
              </div>
              <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${metrics.frIlo > 0 ? Math.max(6, frBarPct) : 0}%`,
                    backgroundColor: frPal.hex
                  }}
                />
                {/* Threshold marker at FR=10 (40% of 25) */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-slate-900/60"
                  style={{ right: '40%' }}
                  title="آستانه خیلی خوب (FR = 10)"
                />
              </div>
            </div>

            {/* Bar 2: FR OSHA */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">
                  ضریب تکرار OSHA <span className="text-slate-400 font-normal">(۲۰۰٬۰۰۰ نفر-ساعت / کارگاه کوچک)</span>
                </span>
                <span className="text-base font-black font-mono tabular-nums text-sky-700">
                  {toPersianDigits(metrics.frOsha)}
                </span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all"
                  style={{ width: `${metrics.frOsha > 0 ? Math.max(6, frOshaBarPct) : 0}%` }}
                />
              </div>
            </div>

            {/* Bar 3: SR ILO */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">
                  ضریب شدت ILO <span className="text-slate-400 font-normal">(۱٬۰۰۰ نفر-ساعت · آستانه &lt; ۱)</span>
                </span>
                <div className="flex items-center gap-2 font-mono tabular-nums">
                  <span className={`font-sans text-[11px] font-black ${srPal.text}`}>
                    {metrics.evaluation.srStatusFa}
                  </span>
                  <span className={`text-base font-black ${srPal.strongText}`}>
                    {toPersianDigits(metrics.srIlo)}
                  </span>
                </div>
              </div>
              <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${metrics.srIlo > 0 ? Math.max(6, srBarPct) : 0}%`,
                    backgroundColor: srPal.hex
                  }}
                />
                {/* Threshold marker at SR=1 (40% of 2.5) */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-slate-900/60"
                  style={{ right: '40%' }}
                  title="آستانه خوب (SR = 1)"
                />
              </div>
            </div>

            {/* Bar 4: SR OSHA & SR US */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">
                  ضریب شدت OSHA / آمریکا <span className="text-slate-400 font-normal">(۲۰۰K و ۱M نفر-ساعت)</span>
                </span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span className="text-sm font-black text-violet-700">
                    OSHA: {toPersianDigits(metrics.srOsha)}
                  </span>
                  <span className="text-sm font-black text-indigo-700">
                    US: {toPersianDigits(metrics.srUs)}
                  </span>
                </div>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-violet-500 transition-all"
                  style={{ width: `${metrics.srOsha > 0 ? Math.max(6, srOshaBarPct) : 0}%` }}
                />
              </div>
            </div>
          </div>

          {/* Bottom Quick Summary Strip */}
          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-600">
            <span>
              روزهای محاسباتی کل:{' '}
              <strong className="text-slate-900">{formatPersianNumber(metrics.totalDaysLost)} روز</strong>
            </span>
            <span>
              ضریب بروز (IR):{' '}
              <strong className="text-teal-700">{toPersianDigits(metrics.ir)} در ۱۰۰۰ کارگر</strong>
            </span>
            <span>
              فوت ثبت‌شده:{' '}
              <strong className={metrics.fatalityCount > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                {toPersianDigits(metrics.fatalityCount)} مورد
              </strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
