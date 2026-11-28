// ============================================================================
// Executive SVG Data Visualizations (Algorithmic Charts & Diagrams)
// نمودارها و اشکال مهندسی تعاملی برای داشبورد مدیریتی و هوش تجاری (BI)
// ============================================================================

import React, { useState } from 'react';
import { toPersianDigits } from '../../utils/persianDate';
import {
  ExecutivePillarScore,
  ParetoCategoryItem,
  RiskMitigationPair,
  UnitAlgorithmicScorecard,
  YoYUnitShiftItem
} from '../../utils/executiveAnalytics';

// ---------------- 1. COMPOSITE ALGORITHMIC GAUGE ARC ----------------
export const ExecutiveGaugeArc: React.FC<{
  score: number;
  grade: 'A' | 'B' | 'C' | 'D';
  statusFa: string;
}> = ({ score, grade, statusFa }) => {
  const clamped = Math.max(0, Math.min(100, score));
  const r = 68;
  const cx = 90;
  const cy = 84;
  const circumference = Math.PI * r;
  const filledLen = (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 80 ? '#0D9488' : clamped >= 65 ? '#D97706' : '#DC2626';
  const gradeColorClass =
    clamped >= 80
      ? 'text-teal-700'
      : clamped >= 65
      ? 'text-amber-700'
      : 'text-rose-700';

  return (
    <div className="flex flex-col items-center justify-center">
      <svg viewBox="0 0 180 106" className="w-44 h-28 overflow-visible">
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={strokeColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${filledLen} ${circumference}`}
        />
        <text
          x={cx}
          y={cy - 18}
          textAnchor="middle"
          className="fill-slate-900 font-black"
          style={{ fontSize: '26px', fontVariantNumeric: 'tabular-nums' }}
        >
          {toPersianDigits(clamped)}
        </text>
        <text
          x={cx}
          y={cy - 1}
          textAnchor="middle"
          className="fill-slate-400 font-bold"
          style={{ fontSize: '9.5px' }}
        >
          از ۱۰۰ · رتبه {grade}
        </text>
      </svg>
      <div className={`text-xs font-bold text-center -mt-1 ${gradeColorClass}`}>
        {statusFa}
      </div>
    </div>
  );
};

// ---------------- 2. 5-AXIS HSE PILLAR RADAR CHART ----------------
export const PillarRadarChart: React.FC<{
  pillars: ExecutivePillarScore[];
}> = ({ pillars }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const cx = 160;
  const cy = 128;
  const maxR = 82;
  const count = pillars.length;

  const pointAt = (idx: number, ratio: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio
    };
  };

  const levels = [0.25, 0.5, 0.75, 1];
  const dataPoints = pillars.map((p, i) => pointAt(i, Math.max(0.1, p.score / 100)));
  const dataPolygon = dataPoints.map(pt => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');

  const activePillar = hoveredIdx !== null ? pillars[hoveredIdx] : null;

  return (
    <div className="space-y-3">
      <div className="relative flex justify-center">
        <svg viewBox="0 0 320 256" className="w-full max-w-[330px] h-auto select-none">
          {/* Concentric Web Rings */}
          {levels.map(lvl => {
            const pts = pillars
              .map((_, i) => {
                const p = pointAt(i, lvl);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <polygon
                key={lvl}
                points={pts}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            );
          })}

          {/* Axis Spokes */}
          {pillars.map((_, i) => {
            const outer = pointAt(i, 1);
            return (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="#CBD5E1"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Filled Radar Polygon */}
          <polygon
            points={dataPolygon}
            fill="rgba(13, 148, 136, 0.18)"
            stroke="#0D9488"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Interactive Vertices & Labels */}
          {pillars.map((p, i) => {
            const pt = dataPoints[i];
            const labelPos = pointAt(i, 1.24);
            const isHovered = hoveredIdx === i;
            return (
              <g
                key={p.key}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : 4.5}
                  fill={p.score >= 80 ? '#0D9488' : p.score >= 65 ? '#D97706' : '#DC2626'}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-700 font-bold"
                  style={{ fontSize: '10px' }}
                >
                  {p.labelFa}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Compact Pillar Breakdown Bar */}
      <div className="space-y-1.5 pt-2 border-t border-slate-100">
        {activePillar ? (
          <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
            <span className="font-bold text-slate-900">
              {activePillar.labelFa} (وزن {toPersianDigits(activePillar.weightPct)}٪)
            </span>
            <span className="text-slate-600 truncate">{activePillar.detailFa}</span>
            <span className="font-mono font-black text-teal-700 tabular-nums shrink-0">
              {toPersianDigits(activePillar.score)}/۱۰۰
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {pillars.map((p, idx) => (
              <button
                key={p.key}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-colors"
              >
                <div className="text-[10px] text-slate-500 truncate">{p.labelFa}</div>
                <div
                  className={`text-xs font-black font-mono tabular-nums mt-0.5 ${
                    p.score >= 80 ? 'text-teal-700' : p.score >= 65 ? 'text-amber-700' : 'text-rose-700'
                  }`}
                >
                  {toPersianDigits(p.score)}٪
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ---------------- 3. UNIT ALGORITHMIC EXPOSURE & RISK MATRIX ----------------
export const UnitRiskComparisonChart: React.FC<{
  units: UnitAlgorithmicScorecard[];
  onSelectUnit?: (unit: UnitAlgorithmicScorecard) => void;
}> = ({ units, onSelectUnit }) => {
  const [selectedName, setSelectedName] = useState<string | null>(units[0]?.unitName || null);
  const activeUnit = units.find(u => u.unitName === selectedName) || units[0];

  if (units.length === 0) {
    return (
      <div className="text-xs text-slate-500 py-8 text-center">
        داده‌ای برای محاسبه کارنامه واحدها یافت نشد.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2.5">
        {units.slice(0, 6).map(u => {
          const chemW = Math.min(45, u.chemicalDefects * 11);
          const physW = Math.min(30, u.physicalDefects * 10);
          const safetyW = Math.min(30, (u.highRisks + u.equipmentIssues) * 10);
          const isSelected = activeUnit?.unitName === u.unitName;

          return (
            <button
              key={u.unitName}
              type="button"
              onClick={() => {
                setSelectedName(u.unitName);
                onSelectUnit?.(u);
              }}
              className={`w-full text-right p-2.5 rounded-xl border transition-colors ${
                isSelected
                  ? 'bg-slate-50 border-slate-400'
                  : 'bg-white border-slate-200 hover:bg-slate-50/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                <span className="font-bold text-slate-900 truncate">{u.unitName}</span>
                <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums shrink-0">
                  <span className="text-slate-500">
                    {toPersianDigits(u.employeeCount)} نفر
                  </span>
                  <span
                    className={`font-black ${
                      u.grade === 'A'
                        ? 'text-emerald-700'
                        : u.grade === 'B'
                        ? 'text-teal-700'
                        : u.grade === 'C'
                        ? 'text-amber-700'
                        : 'text-rose-700'
                    }`}
                  >
                    شاخص {toPersianDigits(u.healthScore)} ({u.grade})
                  </span>
                </div>
              </div>

              {/* Stacked Risk & Hazard Composition Bar */}
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                {chemW > 0 && (
                  <div
                    style={{ width: `${chemW}%` }}
                    className="bg-rose-600 h-full"
                    title={`نواقص شیمیایی: ${u.chemicalDefects}`}
                  />
                )}
                {physW > 0 && (
                  <div
                    style={{ width: `${physW}%` }}
                    className="bg-amber-500 h-full"
                    title={`نواقص فیزیکی/ارگونومی: ${u.physicalDefects}`}
                  />
                )}
                {safetyW > 0 && (
                  <div
                    style={{ width: `${safetyW}%` }}
                    className="bg-slate-700 h-full"
                    title={`ریسک بالا و تجهیز: ${u.highRisks + u.equipmentIssues}`}
                  />
                )}
                {chemW + physW + safetyW === 0 && (
                  <div className="bg-emerald-500 h-full w-full" title="منطبق و ایمن" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Legend + Active Unit Insight */}
      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-3 text-slate-600">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-600 inline-block" />
            شیمیایی
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
            فیزیکی/ارگونومی
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-700 inline-block" />
            ریسک و تجهیزات
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
            منطبق
          </span>
        </div>
        {activeUnit && (
          <div className="text-slate-700 font-semibold truncate max-w-xs">
            اولویت واحد: {activeUnit.topIssueFa}
          </div>
        )}
      </div>
    </div>
  );
};

// ---------------- 4. MULTI-SERIES DONUT CHART ----------------
export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export const MultiSeriesDonutChart: React.FC<{
  slices: DonutSlice[];
  centerValue: string;
  centerLabel: string;
}> = ({ slices, centerValue, centerLabel }) => {
  const total = Math.max(
    1,
    slices.reduce((sum, s) => sum + s.value, 0)
  );
  const r = 46;
  const cx = 64;
  const cy = 64;
  const circumference = 2 * Math.PI * r;
  let cumulativePct = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative shrink-0">
        <svg viewBox="0 0 128 128" className="w-32 h-32 -rotate-90">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F1F5F9" strokeWidth="14" />
          {slices.map(slice => {
            if (slice.value <= 0) return null;
            const pct = slice.value / total;
            const dash = pct * circumference;
            const offset = -cumulativePct * circumference;
            cumulativePct += pct;
            return (
              <circle
                key={slice.label}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={slice.color}
                strokeWidth="14"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-lg font-black text-slate-900 font-mono tabular-nums">
            {centerValue}
          </span>
          <span className="text-[10px] text-slate-500 font-bold">{centerLabel}</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {slices.map(slice => {
          const pct = Math.round((slice.value / total) * 100);
          return (
            <div key={slice.label} className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="text-slate-700 font-medium truncate">{slice.label}</span>
              </div>
              <div className="font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap shrink-0">
                {toPersianDigits(slice.value)}{' '}
                <span className="text-[11px] text-slate-400">({toPersianDigits(pct)}٪)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------------- 5. PARETO 80/20 HAZARD & DEFECT CHART ----------------
export const ParetoHazardChart: React.FC<{
  items: ParetoCategoryItem[];
}> = ({ items }) => {
  if (items.length === 0) {
    return (
      <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center font-bold">
        در دوره جاری هیچ تخطی از حدود مجاز OEL برای رسم نمودار پارتو ثبت نشده است.
      </div>
    );
  }

  const maxCount = Math.max(1, ...items.map(i => i.count));
  const chartW = 540;
  const chartH = 220;
  const padL = 36;
  const padR = 36;
  const padT = 20;
  const padB = 54;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const stepX = plotW / items.length;
  const barW = Math.min(44, stepX * 0.56);

  const curvePoints = items
    .map((item, idx) => {
      const x = padL + stepX * idx + stepX / 2;
      const y = padT + plotH - (item.cumulativePct / 100) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[440px] h-auto">
        {/* 80% Pareto Reference Line */}
        <line
          x1={padL}
          y1={padT + plotH * 0.2}
          x2={chartW - padR}
          y2={padT + plotH * 0.2}
          stroke="#F59E0B"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <text
          x={chartW - padR + 4}
          y={padT + plotH * 0.2 + 3}
          className="fill-amber-700 font-mono font-bold"
          style={{ fontSize: '9px' }}
        >
          ۸۰٪
        </text>

        {/* Baseline */}
        <line
          x1={padL}
          y1={padT + plotH}
          x2={chartW - padR}
          y2={padT + plotH}
          stroke="#CBD5E1"
          strokeWidth="1"
        />

        {/* Bars */}
        {items.map((item, idx) => {
          const x = padL + stepX * idx + (stepX - barW) / 2;
          const h = (item.count / maxCount) * plotH;
          const y = padT + plotH - h;
          const fill = item.domain === 'chemical' ? '#E11D48' : '#0D9488';
          return (
            <g key={item.key}>
              <rect x={x} y={y} width={barW} height={h} rx="4" fill={fill} opacity="0.88" />
              <text
                x={x + barW / 2}
                y={y - 5}
                textAnchor="middle"
                className="fill-slate-800 font-mono font-bold"
                style={{ fontSize: '10px' }}
              >
                {toPersianDigits(item.count)}
              </text>
              <text
                x={x + barW / 2}
                y={padT + plotH + 16}
                textAnchor="middle"
                className="fill-slate-600 font-bold"
                style={{ fontSize: '9px' }}
              >
                {item.labelFa.length > 14 ? `${item.labelFa.slice(0, 13)}…` : item.labelFa}
              </text>
            </g>
          );
        })}

        {/* Cumulative Pareto Line */}
        <polyline
          fill="none"
          stroke="#0F172A"
          strokeWidth="2"
          points={curvePoints}
        />
        {items.map((item, idx) => {
          const x = padL + stepX * idx + stepX / 2;
          const y = padT + plotH - (item.cumulativePct / 100) * plotH;
          return (
            <g key={`pt_${item.key}`}>
              <circle cx={x} cy={y} r="3.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// ---------------- 6. INITIAL VS RESIDUAL RISK REDUCTION BARS ----------------
export const RiskMitigationComparisonChart: React.FC<{
  pairs: RiskMitigationPair[];
}> = ({ pairs }) => {
  if (pairs.length === 0) {
    return <div className="text-xs text-slate-500 text-center py-6">ارزیابی ریسک ثبت نشده است.</div>;
  }

  return (
    <div className="space-y-3">
      {pairs.map(p => {
        const initPct = Math.min(100, Math.round((p.initialScore / 25) * 100));
        const resPct = Math.min(100, Math.round((p.residualScore / 25) * 100));
        return (
          <div key={p.id} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-800 truncate">{p.labelFa}</span>
              <span className="font-mono text-[11px] tabular-nums text-emerald-700 font-bold shrink-0">
                -{toPersianDigits(p.reductionPct)}٪ کاهش ({toPersianDigits(p.initialScore)} → {toPersianDigits(p.residualScore)})
              </span>
            </div>
            <div className="space-y-1">
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${initPct}%` }} />
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-teal-600 rounded-full" style={{ width: `${resPct}%` }} />
              </div>
            </div>
          </div>
        );
      })}
      <div className="pt-2 border-t border-slate-100 flex items-center gap-4 text-[11px] text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
          ریسک اولیه (پیش از کنترل)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-teal-600 inline-block" />
          ریسک باقیمانده (پس از کنترل مهندسی)
        </span>
      </div>
    </div>
  );
};

// ---------------- 7. YEAR-OVER-YEAR DELTA VISUALIZATION ----------------
export const YoYTrendComparisonChart: React.FC<{
  items: YoYUnitShiftItem[];
}> = ({ items }) => {
  if (items.length === 0) {
    return (
      <div className="text-xs text-slate-500 text-center py-6">
        برای مقایسه روند سالانه، حداقل دو دوره پایش ثبت‌شده نیاز است.
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {items.map(item => {
        const maxVal = Math.max(item.prevVal, item.currVal, 0.001);
        const prevW = Math.round((item.prevVal / maxVal) * 100);
        const currW = Math.round((item.currVal / maxVal) * 100);
        return (
          <div key={item.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="truncate">
                <span className="font-bold text-slate-900">{item.parameterFa}</span>
                <span className="text-slate-400 mx-1.5">·</span>
                <span className="text-slate-600">{item.unitName}</span>
              </div>
              <span
                className={`font-mono font-bold text-[11px] tabular-nums shrink-0 ${
                  item.improved ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {item.deltaPct > 0 ? '+' : ''}
                {toPersianDigits(item.deltaPct)}٪ ({item.improved ? 'بهبود' : 'تشدید'})
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono tabular-nums text-slate-600">
              <div className="flex items-center gap-2">
                <span className="shrink-0">دوره قبل: {toPersianDigits(item.prevVal)}</span>
                <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-500 rounded-full" style={{ width: `${prevW}%` }} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="shrink-0">دوره فعلی: {toPersianDigits(item.currVal)}</span>
                <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.improved ? 'bg-emerald-600' : 'bg-rose-600'}`}
                    style={{ width: `${currW}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
