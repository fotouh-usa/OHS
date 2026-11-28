// ============================================================================
// Colorful Schematic Charts for County OH Officer 44-Item Supervision Dashboard
// نمودارها و دیاگرام‌های شماتیک و رنگی تجمیع خودکار، امتیاز ۴ حوزه و آنالیز علل ضعف شهرستان
// ============================================================================

import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FlaskConical,
  Gauge,
  HeartPulse,
  Layers,
  ShieldCheck,
  Users
} from 'lucide-react';
import {
  AUDIT_DOMAINS,
  AUTO_FILL_SOURCES_META,
  AutoFillSourceModule,
  CountyOfficerAuditSnapshot,
  RootCauseWeaknessItem
} from '../../services/ohOfficerAuditEngine';
import { formatPersianNumber, toPersianDigits } from '../../utils/persianDate';

// ----------------------------------------------------------------------------
// 1. Interactive Schematic Data Ingestion & Auto-Fill Pipeline Diagram
// ----------------------------------------------------------------------------
interface AutoFillPipelineProps {
  auditSnapshot: CountyOfficerAuditSnapshot;
  selectedSource: AutoFillSourceModule | null;
  onSelectSource: (src: AutoFillSourceModule | null) => void;
}

function sourceIcon(src: AutoFillSourceModule) {
  if (src === 'occupational_medicine') return <HeartPulse className="w-4 h-4" />;
  if (src === 'ergonomics_risk') return <Activity className="w-4 h-4" />;
  if (src === 'safety_committee') return <Users className="w-4 h-4" />;
  if (src === 'chemical_sds') return <FlaskConical className="w-4 h-4" />;
  return <Gauge className="w-4 h-4" />;
}

export const CountyAutoFillPipelineDiagram: React.FC<AutoFillPipelineProps> = ({
  auditSnapshot,
  selectedSource,
  onSelectSource
}) => {
  const sources = auditSnapshot.autoFillPipeline;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            یکپارچه‌سازی و تغذیه خودکار داده‌های نظارتی از سامانه‌های شرکت‌ها
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            بدون نیاز به ثبت تکراری دستی — داده‌های ۵ ماژول عملیاتی کارگاه‌ها به‌صورت خودکار شاخص‌های ارزیابی عملکرد بهداشت حرفه‌ای را تکمیل می‌کنند
          </p>
        </div>
        {selectedSource && (
          <button
            type="button"
            onClick={() => onSelectSource(null)}
            className="text-xs font-bold text-teal-700 hover:text-teal-900 whitespace-nowrap"
          >
            نمایش همه ماژول‌ها
          </button>
        )}
      </div>

      {/* Schematic Flow Layout: 5 Source Nodes -> SVG Connector -> 44-Band Engine -> County Aggregator -> Inspector Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
        {/* Right Column (RTL Start): 5 Feeding Modules */}
        <div className="xl:col-span-5 space-y-2">
          {sources.map(mod => {
            const isSelected = selectedSource === mod.source;
            return (
              <button
                key={mod.source}
                type="button"
                onClick={() => onSelectSource(isSelected ? null : mod.source)}
                className={`w-full text-right rounded-xl border p-2.5 transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50/80 hover:bg-white border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white"
                    style={{ backgroundColor: mod.colorHex }}
                  >
                    {sourceIcon(mod.source)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">{mod.labelFa}</div>
                    <div
                      className={`text-[11px] font-bold ${
                        isSelected ? 'text-teal-300' : 'text-slate-500'
                      }`}
                    >
                      {mod.bandsRangeFa} · {toPersianDigits(mod.itemCount)} بند خودکار
                    </div>
                  </div>
                </div>

                <div className="text-left shrink-0 font-mono tabular-nums">
                  <div
                    className="text-sm font-black"
                    style={{ color: isSelected ? '#5EEAD4' : mod.colorHex }}
                  >
                    ٪{toPersianDigits(mod.avgScorePct)}
                  </div>
                  <div
                    className={`text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}
                  >
                    {formatPersianNumber(mod.liveRecordsCount)} رکورد
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Center Connector SVG (Visible on xl+) */}
        <div className="hidden xl:flex xl:col-span-1 items-center justify-center">
          <svg viewBox="0 0 70 280" className="w-full h-64 overflow-visible" aria-hidden="true">
            {sources.map((mod, idx) => {
              const startY = 26 + idx * 57;
              const endY = 140;
              const isSelected = !selectedSource || selectedSource === mod.source;
              return (
                <g key={mod.source} opacity={isSelected ? 1 : 0.22}>
                  <path
                    d={`M 68 ${startY} C 38 ${startY}, 34 ${endY}, 6 ${endY}`}
                    fill="none"
                    stroke={mod.colorHex}
                    strokeWidth={selectedSource === mod.source ? 3 : 2}
                    strokeLinecap="round"
                  />
                  <circle cx={68} cy={startY} r={3.5} fill={mod.colorHex} />
                  <circle cx={6} cy={endY} r={3.5} fill="#0F766E" />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Left Column (RTL End): 3 Processing Stages */}
        <div className="xl:col-span-6 grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
          {/* Stage 1: 44-Item Engine */}
          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div className="text-xs font-black text-teal-950 leading-snug">
                موتور ارزیابی استاندارد وزارت بهداشت
              </div>
            </div>
            <div className="space-y-1.5 text-[11px] text-teal-900">
              <div>پیش‌نویس خودکار شاخص‌های کلیدی از ۵ ماژول عملیاتی کارگاه</div>
              <div className="font-mono tabular-nums font-bold text-teal-700">
                سقف وزن داینامیک: {toPersianDigits(auditSnapshot.baseDenominator)} امتیاز
              </div>
            </div>
            <div className="pt-2 border-t border-teal-200/80 text-[11px] font-bold text-teal-800">
              فرمول رسمی N/A فعال
            </div>
          </div>

          {/* Stage 2: County Aggregator */}
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div className="text-xs font-black text-sky-950 leading-snug">
                موتور تجمیع شهرستان
              </div>
            </div>
            <div className="space-y-1.5 text-[11px] text-sky-900">
              <div>
                یکپارچه‌سازی کارنامه {toPersianDigits(auditSnapshot.records.length)} کارگاه متصل با
                استاندارد JSON وزارتی
              </div>
              <div className="font-mono tabular-nums font-bold text-sky-700">
                میانگین کل: ٪{toPersianDigits(auditSnapshot.avgOfficerScorePct)}
              </div>
            </div>
            <div className="pt-2 border-t border-sky-200/80 text-[11px] font-bold text-sky-800">
              بدون افشای هویت بیماران
            </div>
          </div>

          {/* Stage 3: Inspector Dashboard */}
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="text-xs font-black text-indigo-950 leading-snug">
                داشبورد جامع نظارتی بازرس
              </div>
            </div>
            <div className="space-y-1.5 text-[11px] text-indigo-900">
              <div>رتبه‌بندی تأیید صلاحیت، آنالیز ضعف‌ها و صدور گواهی/اخطار</div>
              <div className="font-mono tabular-nums font-bold text-indigo-700 flex items-center gap-2">
                <span className="text-emerald-700">سبز: {toPersianDigits(auditSnapshot.greenCount)}</span>
                <span>·</span>
                <span className="text-amber-700">زرد: {toPersianDigits(auditSnapshot.amberCount)}</span>
                <span>·</span>
                <span className="text-rose-700">قرمز: {toPersianDigits(auditSnapshot.redCount)}</span>
              </div>
            </div>
            <div className="pt-2 border-t border-indigo-200/80 text-[11px] font-bold text-indigo-800">
              خروجی رسمی JSON / PDF
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 2. 4-Domain Schematic Radial Rings + Official Ministry Formula Card
// ----------------------------------------------------------------------------
interface FourDomainsProps {
  auditSnapshot: CountyOfficerAuditSnapshot;
  baseDenominator: 100 | 98;
  onChangeDenominator: (d: 100 | 98) => void;
}

export const CountyFourDomainsScoreboard: React.FC<FourDomainsProps> = ({
  auditSnapshot,
  baseDenominator,
  onChangeDenominator
}) => {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            محورهای چهارگانه ارزیابی عملکرد واحدهای بهداشت حرفه‌ای شهرستان
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            عمومی و ساختاری (۲۱ امتیاز) · آموزش و فرهنگ‌سازی (۹ امتیاز) · طب کار و سلامت (۱۶ امتیاز) · تخصصی و کنترل عوامل زیان‌آور (۵۴ امتیاز)
          </p>
        </div>

        {/* Dynamic Denominator Toggle (100 approved formula vs 98 raw sum) */}
        <div className="inline-flex items-center bg-slate-100 rounded-xl p-1 text-[11px] font-bold shrink-0">
          <button
            type="button"
            onClick={() => onChangeDenominator(100)}
            className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              baseDenominator === 100
                ? 'bg-teal-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            مخرج مصوب ۱۰۰ (وزن داینامیک)
          </button>
          <button
            type="button"
            onClick={() => onChangeDenominator(98)}
            className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              baseDenominator === 98
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            جمع جبری فرم اصلی (۹۸)
          </button>
        </div>
      </div>

      {/* 4 Colorful Radial Rings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {auditSnapshot.domainAverages.map(({ domain, avgEarned, avgPct }) => {
          const offset = circumference - (Math.min(100, avgPct) / 100) * circumference;
          return (
            <div
              key={domain.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 flex items-center gap-3.5"
            >
              <div className="relative w-20 h-20 shrink-0">
                <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="7"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke={domain.colorHex}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center font-mono tabular-nums">
                  <span className="text-sm font-black" style={{ color: domain.colorHex }}>
                    ٪{toPersianDigits(Math.round(avgPct))}
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-black text-slate-900 leading-snug">
                  {domain.shortTitleFa}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-600">
                  میانگین:{' '}
                  <strong className="text-slate-900">{toPersianDigits(avgEarned)}</strong> از{' '}
                  {toPersianDigits(domain.maxPoints)} امتیاز
                </div>
                <div className="text-[10px] font-bold text-slate-500">
                  شامل {toPersianDigits(domain.itemCount)} گویه استاندارد
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Ministry Scoring Formula Banner */}
      <div className="rounded-xl bg-slate-900 text-white p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <ShieldCheck className="w-5 h-5 text-teal-400 shrink-0" />
          <div>
            <div className="font-black text-white">فرمول مصوب محاسبه درصد عملکرد نهایی وزارت بهداشت:</div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              امکان علامت‌گذاری بندهای غیرمرتبط به‌عنوان عدم کاربرد (N/A) و تعدیل خودکار مخرج کسر
            </div>
          </div>
        </div>
        <div
          dir="ltr"
          className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 font-mono text-xs font-bold text-teal-300 text-center shrink-0"
        >
          Score(%) = [ Σ Earned / ({baseDenominator} − Σ N/A) ] × 100
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 3. Layer 3: Root-Cause County Weaknesses Schematic Horizontal Bar Chart
// ----------------------------------------------------------------------------
interface RootCauseChartProps {
  weaknesses: RootCauseWeaknessItem[];
  activeBandFilter: number | null;
  onSelectBand: (itemId: number | null) => void;
}

export const CountyRootCauseWeaknessChart: React.FC<RootCauseChartProps> = ({
  weaknesses,
  activeBandFilter,
  onSelectBand
}) => {
  const [domainFilter, setDomainFilter] = useState<'all' | string>('all');

  const filtered = weaknesses
    .filter(w => domainFilter === 'all' || w.domain === domainFilter)
    .slice(0, 10);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>تحلیل موضوعی بیشترین نقاط ضعف و عدم‌انطباق‌های شهرستان</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            رتبه‌بندی شاخص‌هایی که بیشترین درصد کارگاه‌ها در آن‌ها امتیاز کامل کسب نکرده‌اند · با کلیک روی هر ردیف، فهرست شرکت‌های دارای نقص باز می‌شود
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setDomainFilter('all')}
            className={`px-2.5 py-1.5 rounded-lg transition-colors ${
              domainFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            همه محورها
          </button>
          {AUDIT_DOMAINS.map(d => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDomainFilter(d.id)}
              className={`px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                domainFilter === d.id
                  ? 'text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              style={domainFilter === d.id ? { backgroundColor: d.colorHex } : undefined}
            >
              {d.shortTitleFa}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-8 text-center text-xs text-emerald-700 font-bold flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>در این سرفصل هیچ عدم‌انطباقی در سطح شهرستان ثبت نشده است.</span>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(item => {
            const isSelected = activeBandFilter === item.itemId;
            const barColor =
              item.nonCompliancePct >= 50
                ? '#E11D48'
                : item.nonCompliancePct >= 25
                ? '#D97706'
                : '#0284C7';
            const srcMeta = AUTO_FILL_SOURCES_META[item.autoFillSource];
            const domainMeta = AUDIT_DOMAINS.find(d => d.id === item.domain);

            return (
              <button
                key={item.itemId}
                type="button"
                onClick={() => onSelectBand(isSelected ? null : item.itemId)}
                className={`w-full text-right rounded-xl border p-3 transition-all ${
                  isSelected
                    ? 'border-rose-400 bg-rose-50/70'
                    : 'border-slate-100 bg-slate-50/60 hover:bg-white hover:border-slate-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="px-2 py-0.5 rounded-md text-[11px] font-black font-mono tabular-nums text-white shrink-0"
                      style={{ backgroundColor: barColor }}
                    >
                      بند {toPersianDigits(item.itemId)}
                    </span>
                    <span className="text-xs font-black text-slate-900 truncate">
                      {item.titleFa}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums shrink-0">
                    <span className="font-sans text-slate-500">
                      {domainMeta?.shortTitleFa} · {srcMeta.labelFa}
                    </span>
                    <span className="font-black" style={{ color: barColor }}>
                      ٪{toPersianDigits(item.nonCompliancePct)} عدم انطباق ({toPersianDigits(item.nonCompliantCount)} از {toPersianDigits(item.applicableCount)} شرکت)
                    </span>
                  </div>
                </div>

                {/* Schematic Colored Bar */}
                <div className="h-3 w-full bg-slate-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(6, item.nonCompliancePct)}%`,
                      background: `linear-gradient(90deg, ${barColor}CC 0%, ${barColor} 100%)`
                    }}
                  />
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
                  <span>
                    کارگاه‌های دارای نقص: <strong className="text-slate-700">{item.affectedWorkshopNames.join('، ')}</strong>
                  </span>
                  <span className="font-mono tabular-nums">
                    سقف امتیاز بند: {toPersianDigits(item.maxScore)} · میانگین کسب‌شده: ٪{toPersianDigits(item.avgEarnedRatioPct)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
