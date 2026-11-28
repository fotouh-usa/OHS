// ============================================================================
// CountySchematicDashboard: Colorful Schematic Executive Overview (All Companies)
// داشبورد مدیریتی شماتیک، رنگی و در یک نگاه سامانه مرکزی شبکه بهداشت
// ============================================================================

import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowUpLeft,
  Building2,
  ClipboardCheck,
  FileCheck2,
  Flame,
  FlaskConical,
  GraduationCap,
  HardHat,
  HeartPulse,
  Mail,
  ShieldCheck,
  Users
} from 'lucide-react';
import {
  CountyDashboardSnapshot,
  CountyInspectorNotice
} from '../../../services/countyHealthEngine';
import {
  CompanyCommitteeSubmission,
  CountyExecutiveAggregation,
  CountyInspectorInspection,
  CountyInspectorTrainingDirective
} from '../../../services/countyPortalDataEngine';
import { formatPersianNumber, toPersianDigits } from '../../../utils/persianDate';

interface CountySchematicDashboardProps {
  snapshot: CountyDashboardSnapshot;
  aggregation: CountyExecutiveAggregation;
  notices: CountyInspectorNotice[];
  inspections: CountyInspectorInspection[];
  trainingDirectives: CountyInspectorTrainingDirective[];
  committeeSubmissions: CompanyCommitteeSubmission[];
  onSelectEnterprise: (companyId: string) => void;
  onOpenCompaniesList: () => void;
}

const OUTCOME_COLORS: Record<string, { bar: string; text: string; bg: string }> = {
  hypertension: { bar: 'bg-rose-500', text: 'text-rose-700', bg: 'bg-rose-50/70 border-rose-200' },
  diabetes: { bar: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50/70 border-amber-200' },
  audiometry: { bar: 'bg-indigo-500', text: 'text-indigo-700', bg: 'bg-indigo-50/70 border-indigo-200' },
  vision: { bar: 'bg-sky-500', text: 'text-sky-700', bg: 'bg-sky-50/70 border-sky-200' },
  msd: { bar: 'bg-violet-500', text: 'text-violet-700', bg: 'bg-violet-50/70 border-violet-200' },
  obesity: { bar: 'bg-orange-500', text: 'text-orange-700', bg: 'bg-orange-50/70 border-orange-200' },
  spirometry: { bar: 'bg-cyan-500', text: 'text-cyan-700', bg: 'bg-cyan-50/70 border-cyan-200' },
  special_diseases: { bar: 'bg-fuchsia-500', text: 'text-fuchsia-700', bg: 'bg-fuchsia-50/70 border-fuchsia-200' },
  addiction: { bar: 'bg-red-600', text: 'text-red-700', bg: 'bg-red-50/70 border-red-200' },
  cancer: { bar: 'bg-pink-600', text: 'text-pink-700', bg: 'bg-pink-50/70 border-pink-200' }
};

export const CountySchematicDashboard: React.FC<CountySchematicDashboardProps> = ({
  snapshot,
  aggregation,
  notices,
  inspections,
  trainingDirectives,
  committeeSubmissions,
  onSelectEnterprise,
  onOpenCompaniesList
}) => {
  const [riskFilter, setRiskFilter] = useState<'all' | 'safe' | 'monitoring' | 'critical'>('all');

  const med = aggregation.aggregatedMedical;
  const totalFitBase = Math.max(1, med.fitCount + med.conditionalCount + med.unfitCount);
  const fitPct = Math.round((med.fitCount / totalFitBase) * 100);
  const condPct = Math.round((med.conditionalCount / totalFitBase) * 100);
  const unfitPct = Math.max(0, 100 - fitPct - condPct);

  // SVG Donut Geometry (radius 54, circumference ~339.29)
  const R = 54;
  const C = 2 * Math.PI * R;
  const fitLen = (fitPct / 100) * C;
  const condLen = (condPct / 100) * C;
  const unfitLen = (unfitPct / 100) * C;

  const visibleEnterprises = snapshot.enterprises.filter(
    e => riskFilter === 'all' || e.riskTier === riskFilter
  );

  const maxOutcomeCount = Math.max(1, ...med.outcomes.map(o => o.count));
  const capaTotal = aggregation.totalCapasClosed + aggregation.totalCapasOpen;
  const capaClosurePct = Math.round((aggregation.totalCapasClosed / Math.max(1, capaTotal)) * 100);

  return (
    <div className="space-y-5">
      {/* ==================================================================== */}
      {/* ROW 1: 6 COLORFUL SCHEMATIC MACRO KPI TILES (ALL COMPANIES COMBINED) */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {/* Tile 1: Enterprises & Workforce */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
          <div className="h-1.5 bg-gradient-to-l from-teal-500 to-emerald-500" />
          <div className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">شرکت‌ها و شاغلین کل</span>
              <Building2 className="w-4 h-4 text-teal-600 shrink-0" />
            </div>
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-2xl font-black text-slate-900">
                {toPersianDigits(snapshot.totalConnectedEnterprises)}
              </span>
              <span className="text-xs font-extrabold text-teal-700">
                {formatPersianNumber(snapshot.totalCoveredWorkforce)} نفر
              </span>
            </div>
            <div className="text-[11px] font-bold flex items-center justify-between pt-1.5 border-t border-slate-100 font-mono tabular-nums">
              <span className="text-emerald-700">ایمن {toPersianDigits(snapshot.safeEnterprisesCount)}</span>
              <span className="text-amber-700">پایش {toPersianDigits(snapshot.monitoringEnterprisesCount)}</span>
              <span className="text-rose-700">بحرانی {toPersianDigits(snapshot.criticalEnterprisesCount)}</span>
            </div>
          </div>
        </div>

        {/* Tile 2: Total Incidents & LTI (Explicitly Requested) */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
          <div className="h-1.5 bg-gradient-to-l from-rose-600 to-orange-500" />
          <div className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">کل حوادث و CAPA</span>
              <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
            </div>
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-2xl font-black text-rose-700">
                {toPersianDigits(aggregation.totalIncidents)}
              </span>
              <span className="text-xs font-extrabold text-orange-700">
                {toPersianDigits(aggregation.totalLti)} حادثه LTI
              </span>
            </div>
            <div className="text-[11px] font-bold flex items-center justify-between pt-1.5 border-t border-slate-100 font-mono tabular-nums">
              <span className="text-emerald-700">CAPA بسته: {toPersianDigits(aggregation.totalCapasClosed)}</span>
              <span className="text-amber-700">باز: {toPersianDigits(aggregation.totalCapasOpen)}</span>
            </div>
          </div>
        </div>

        {/* Tile 3: Harmful Occupational Factors (9 Axes) */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
          <div className="h-1.5 bg-gradient-to-l from-indigo-600 to-sky-500" />
          <div className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">سنجش عوامل زیان‌آور</span>
              <Activity className="w-4 h-4 text-indigo-600 shrink-0" />
            </div>
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-2xl font-black text-indigo-800">
                {formatPersianNumber(aggregation.totalMeasurementsDone)}
              </span>
              <span className="text-xs font-extrabold text-emerald-700">
                ٪{toPersianDigits(aggregation.overallPermittedPct)} مجاز
              </span>
            </div>
            <div className="text-[11px] font-bold flex items-center justify-between pt-1.5 border-t border-slate-100 font-mono tabular-nums">
              <span className="text-emerald-700">مجاز: {formatPersianNumber(aggregation.totalPermittedMeasurements)}</span>
              <span className="text-rose-700">غیرمجاز: {formatPersianNumber(aggregation.totalNonPermittedMeasurements)}</span>
            </div>
          </div>
        </div>

        {/* Tile 4: Occupational Medicine & Job Fitness */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
          <div className="h-1.5 bg-gradient-to-l from-emerald-600 to-teal-500" />
          <div className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">پرونده‌های طب کار کل</span>
              <HeartPulse className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-2xl font-black text-emerald-700">
                {formatPersianNumber(med.totalFilesCompleted)}
              </span>
              <span className="text-xs font-extrabold text-teal-700">
                پوشش ٪{toPersianDigits(snapshot.countyExamCoveragePct)}
              </span>
            </div>
            <div className="text-[11px] font-bold flex items-center justify-between pt-1.5 border-t border-slate-100 font-mono tabular-nums">
              <span className="text-emerald-700">مناسب ٪{toPersianDigits(fitPct)}</span>
              <span className="text-rose-700">نامناسب/ارجاع: {toPersianDigits(med.unfitCount)}</span>
            </div>
          </div>
        </div>

        {/* Tile 5: Hard Jobs, Trainings, Drills & SDS */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
          <div className="h-1.5 bg-gradient-to-l from-violet-600 to-fuchsia-500" />
          <div className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">مشاغل سخت و ایمنی</span>
              <HardHat className="w-4 h-4 text-violet-600 shrink-0" />
            </div>
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-2xl font-black text-violet-800">
                {formatPersianNumber(aggregation.totalHardJobPersonnel)}
              </span>
              <span className="text-xs font-extrabold text-cyan-700">
                {toPersianDigits(aggregation.totalSdsCount)} برگه SDS
              </span>
            </div>
            <div className="text-[11px] font-bold flex items-center justify-between pt-1.5 border-t border-slate-100 font-mono tabular-nums">
              <span className="text-violet-700">دوره: {toPersianDigits(aggregation.totalTrainingCourses)}</span>
              <span className="text-teal-700">مانور: {toPersianDigits(aggregation.totalDrillsExecuted)}</span>
            </div>
          </div>
        </div>

        {/* Tile 6: Inspector Visits, Letters, Trainings & Committees */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
          <div className="h-1.5 bg-gradient-to-l from-sky-600 to-cyan-500" />
          <div className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">اقدامات بازرسان شبکه</span>
              <ClipboardCheck className="w-4 h-4 text-sky-600 shrink-0" />
            </div>
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-2xl font-black text-sky-800">
                {toPersianDigits(aggregation.inspectorInteractions.totalInspections)}
              </span>
              <span className="text-xs font-extrabold text-rose-700">
                {toPersianDigits(aggregation.inspectorInteractions.totalNotices)} اخطاریه/نامه
              </span>
            </div>
            <div className="text-[11px] font-bold flex items-center justify-between pt-1.5 border-t border-slate-100 font-mono tabular-nums">
              <span className="text-sky-700">
                آموزش: {toPersianDigits(aggregation.inspectorInteractions.totalTrainingsSent)}
              </span>
              <span className="text-emerald-700">
                کمیته: {toPersianDigits(aggregation.inspectorInteractions.totalCommitteeSubmissions)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* ROW 2: DUAL SCHEMATIC INFOGRAPHIC HERO (9 HAZARDS + MEDICAL DONUT)   */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Schematic Visual 1 (7 Cols): 9 Harmful Occupational Factors Aggregated */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-black text-slate-900">
                نمودار شماتیک عوامل زیان‌آور شغلی در کل شرکت‌های شهرستان (۹ محور تخصصی)
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                مقایسه تجمیعی سنجش‌های مجاز (سبز) در برابر غیرمجاز (قرمز) در کلیه صنایع تحت پوشش
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                <span>مجاز ({formatPersianNumber(aggregation.totalPermittedMeasurements)})</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-700">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                <span>غیرمجاز ({formatPersianNumber(aggregation.totalNonPermittedMeasurements)})</span>
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {aggregation.aggregatedFactors.map(factor => {
              const nonPct = Math.max(0, 100 - factor.permittedPct);
              return (
                <div key={factor.factorKey} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-slate-800 truncate">{factor.labelFa}</span>
                    <div className="flex items-center gap-2.5 font-mono tabular-nums text-[11px] shrink-0">
                      <span className="text-slate-500">
                        کل: <strong className="text-slate-800">{toPersianDigits(factor.totalDone)}</strong>
                      </span>
                      <span className="text-emerald-700 font-bold">
                        مجاز: {toPersianDigits(factor.permittedCount)}
                      </span>
                      <span
                        className={`font-black ${
                          factor.nonPermittedCount > 0 ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        غیرمجاز: {toPersianDigits(factor.nonPermittedCount)} (٪{toPersianDigits(nonPct)})
                      </span>
                    </div>
                  </div>
                  <div className="h-3 w-full bg-slate-100 rounded-md overflow-hidden flex">
                    <div
                      className="h-full bg-gradient-to-l from-emerald-500 to-teal-500 transition-all"
                      style={{ width: `${factor.permittedPct}%` }}
                    />
                    {nonPct > 0 && (
                      <div
                        className="h-full bg-gradient-to-l from-rose-600 to-orange-500 transition-all"
                        style={{ width: `${nonPct}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Schematic Visual 2 (5 Cols): Medical Fitness Donut + 10 Outcomes Schematic Grid */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-sm font-black text-slate-900">
              شماتیک آمار خروجی طب کار و تناسب شغلی کل شهرستان
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              توزیع تناسب شرایط بدنی شاغلین و فراوانی تجمیعی بیماری‌ها و غربالگری‌های شغلی
            </p>
          </div>

          {/* Multi-Color SVG Donut Ring for Job Fitness */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5">
            <div className="relative w-32 h-32 shrink-0">
              <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90">
                <circle cx="66" cy="66" r={R} fill="none" stroke="#E2E8F0" strokeWidth="14" />
                <circle
                  cx="66"
                  cy="66"
                  r={R}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="14"
                  strokeDasharray={`${fitLen} ${C}`}
                  strokeDashoffset={0}
                />
                <circle
                  cx="66"
                  cy="66"
                  r={R}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="14"
                  strokeDasharray={`${condLen} ${C}`}
                  strokeDashoffset={-fitLen}
                />
                <circle
                  cx="66"
                  cy="66"
                  r={R}
                  fill="none"
                  stroke="#E11D48"
                  strokeWidth="14"
                  strokeDasharray={`${Math.max(6, unfitLen)} ${C}`}
                  strokeDashoffset={-(fitLen + condLen)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center font-mono tabular-nums">
                <span className="text-lg font-black text-slate-900">
                  {formatPersianNumber(med.totalFilesCompleted)}
                </span>
                <span className="text-[10px] font-sans font-bold text-slate-500">پرونده طب کار</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                  <span>مناسب با شغل (بلامانع)</span>
                </span>
                <span className="font-mono tabular-nums font-black text-emerald-700">
                  {formatPersianNumber(med.fitCount)} (٪{toPersianDigits(fitPct)})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-800 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                  <span>مناسب با شرط / محدودیت</span>
                </span>
                <span className="font-mono tabular-nums font-black text-amber-700">
                  {formatPersianNumber(med.conditionalCount)} (٪{toPersianDigits(condPct)})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-rose-800 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-rose-600" />
                  <span>نامناسب / نیازمند ارجاع</span>
                </span>
                <span className="font-mono tabular-nums font-black text-rose-700">
                  {formatPersianNumber(med.unfitCount)} (٪{toPersianDigits(unfitPct)})
                </span>
              </div>
            </div>
          </div>

          {/* 10 Colorful Medical Outcomes Schematic Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {med.outcomes.map(out => {
              const palette = OUTCOME_COLORS[out.key] || {
                bar: 'bg-slate-600',
                text: 'text-slate-700',
                bg: 'bg-slate-50 border-slate-200'
              };
              const relWidth = Math.max(8, Math.round((out.count / maxOutcomeCount) * 100));
              return (
                <div
                  key={out.key}
                  className={`p-2.5 rounded-xl border ${palette.bg} space-y-1.5`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-slate-800 truncate">
                      {out.labelFa}
                    </span>
                    <span className={`font-mono tabular-nums font-black text-xs shrink-0 ${palette.text}`}>
                      {toPersianDigits(out.count)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-white/80 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${palette.bar}`}
                      style={{ width: `${relWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* ROW 3: INTERACTIVE COLORFUL SCHEMATIC COMPANY MAP (CLICK ANY COMPANY)*/}
      {/* ==================================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-black text-slate-900">
              نقشه شماتیک مقایسه‌ای شرکت‌های تحت پوشش — کلیک روی هر شرکت برای پرونده جامع ۸ محوره
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              تمامی اطلاعات شرکت‌ها برای بازرس به‌صورت فقط‌خواندنی نمایش داده شده و ثبت بازرسی، اخطاریه و آموزش در پرونده هر شرکت فعال است
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            {(
              [
                { id: 'all', label: `همه (${toPersianDigits(snapshot.totalConnectedEnterprises)})` },
                { id: 'safe', label: `ایمن (${toPersianDigits(snapshot.safeEnterprisesCount)})` },
                { id: 'monitoring', label: `پایش (${toPersianDigits(snapshot.monitoringEnterprisesCount)})` },
                { id: 'critical', label: `بحرانی (${toPersianDigits(snapshot.criticalEnterprisesCount)})` }
              ] as const
            ).map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRiskFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  riskFilter === f.id
                    ? f.id === 'critical'
                      ? 'bg-rose-600 text-white'
                      : f.id === 'monitoring'
                      ? 'bg-amber-500 text-white'
                      : f.id === 'safe'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenCompaniesList}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>نمای جدولی کامل</span>
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {visibleEnterprises.map(ent => {
            const prof = aggregation.profilesByCompanyId[ent.id];
            const compInspections = inspections.filter(i => i.companyId === ent.id).length;
            const compOpenNotices = notices.filter(
              n => n.companyId === ent.id && n.capaStatus !== 'verified_closed'
            ).length;
            const compTrainingsSent = trainingDirectives.filter(t => t.companyId === ent.id).length;
            const compCommittees = committeeSubmissions.filter(c => c.companyId === ent.id).length;

            const topStripe =
              ent.riskTier === 'safe'
                ? 'from-emerald-500 to-teal-500'
                : ent.riskTier === 'monitoring'
                ? 'from-amber-500 to-orange-500'
                : 'from-rose-600 to-red-500';

            const scoreColor =
              ent.riskTier === 'safe'
                ? 'text-emerald-700'
                : ent.riskTier === 'monitoring'
                ? 'text-amber-700'
                : 'text-rose-700';

            const tierLabel =
              ent.riskTier === 'safe'
                ? 'ایمن و استاندارد'
                : ent.riskTier === 'monitoring'
                ? 'نیازمند پایش'
                : 'پرخطر و بحرانی';

            return (
              <button
                key={ent.id}
                type="button"
                onClick={() => onSelectEnterprise(ent.id)}
                className="text-right bg-white hover:bg-slate-50/90 rounded-2xl border border-slate-200 hover:border-teal-400 overflow-hidden transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div className={`h-1.5 w-full bg-gradient-to-l ${topStripe}`} />
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-black text-sm text-slate-900 group-hover:text-teal-800 truncate">
                        {ent.nameFa}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <span className="truncate">{ent.industry}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums shrink-0">
                          {formatPersianNumber(ent.employeeCount)} نفر
                        </span>
                      </div>
                    </div>
                    <div className="text-left shrink-0 font-mono tabular-nums">
                      <div className={`text-lg font-black leading-none ${scoreColor}`}>
                        {toPersianDigits(ent.compositeHealthSafetyScore)}
                        <span className="text-[10px] text-slate-400">/۱۰۰</span>
                      </div>
                      <div className={`text-[10px] font-sans font-bold mt-0.5 ${scoreColor}`}>
                        {tierLabel}
                      </div>
                    </div>
                  </div>

                  {/* Schematic 4-Metric Mini Grid */}
                  <div className="grid grid-cols-4 gap-1.5 text-center font-mono tabular-nums">
                    <div className="p-2 rounded-lg bg-rose-50/80 border border-rose-100">
                      <div className="text-[10px] font-sans text-rose-700 font-bold">غیرمجاز</div>
                      <div className="text-sm font-black text-rose-800 mt-0.5">
                        {toPersianDigits(prof?.totalNonPermittedMeasurements ?? 0)}
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-orange-50/80 border border-orange-100">
                      <div className="text-[10px] font-sans text-orange-700 font-bold">حوادث</div>
                      <div className="text-sm font-black text-orange-800 mt-0.5">
                        {toPersianDigits(ent.incidentsThisYear)}
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-indigo-50/80 border border-indigo-100">
                      <div className="text-[10px] font-sans text-indigo-700 font-bold">ارجاع طب‌کار</div>
                      <div className="text-sm font-black text-indigo-800 mt-0.5">
                        {toPersianDigits(ent.unfitOrReferralCount)}
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-teal-50/80 border border-teal-100">
                      <div className="text-[10px] font-sans text-teal-700 font-bold">مانور / SDS</div>
                      <div className="text-sm font-black text-teal-800 mt-0.5">
                        {toPersianDigits(prof?.drills.totalExecuted ?? 0)}/{toPersianDigits(prof?.chemicals.totalSdsCount ?? 0)}
                      </div>
                    </div>
                  </div>

                  {/* Footer Inspector Counters + Open Dossier Hint */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <div className="flex items-center gap-2 font-sans text-slate-600">
                      <span>بازرسی: <strong className="font-mono text-sky-700">{toPersianDigits(compInspections)}</strong></span>
                      <span>·</span>
                      <span>اخطار باز: <strong className={`font-mono ${compOpenNotices > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>{toPersianDigits(compOpenNotices)}</strong></span>
                      <span>·</span>
                      <span>آموزش/کمیته: <strong className="font-mono text-indigo-700">{toPersianDigits(compTrainingsSent + compCommittees)}</strong></span>
                    </div>
                    <span className="font-sans font-black text-teal-700 group-hover:text-teal-900 inline-flex items-center gap-0.5 shrink-0">
                      <span>پرونده</span>
                      <ArrowUpLeft className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* ROW 4: 4 COLORFUL COUNTY-WIDE OPERATIONAL & INSPECTOR SUMMARY PANELS */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 text-xs">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-black text-slate-900">حوادث و نرخ بسته‌شدن CAPA کل</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline justify-between font-mono tabular-nums">
            <span className="text-xl font-black text-emerald-700">٪{toPersianDigits(capaClosurePct)}</span>
            <span className="text-[11px] text-slate-500 font-sans">
              {toPersianDigits(aggregation.totalCapasClosed)} بسته از {toPersianDigits(capaTotal)} اقدام
            </span>
          </div>
          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-emerald-500 to-teal-500 rounded-full"
              style={{ width: `${capaClosurePct}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 font-mono tabular-nums">
            روزهای ازدست‌رفته کل: <strong className="text-rose-700">{toPersianDigits(snapshot.totalLostWorkDays)} روز</strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-black text-slate-900">آموزش‌های ایمنی و مشاغل سخت</span>
            <GraduationCap className="w-4 h-4 text-violet-600" />
          </div>
          <div className="flex items-baseline justify-between font-mono tabular-nums">
            <span className="text-xl font-black text-violet-700">
              {formatPersianNumber(aggregation.totalTrainingPersonHours)}
            </span>
            <span className="text-[11px] text-slate-500 font-sans">نفر-ساعت آموزش ثبت‌شده</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono tabular-nums">
            <div className="p-2 rounded-lg bg-violet-50 text-violet-800 font-bold">
              دوره‌ها: {toPersianDigits(aggregation.totalTrainingCourses)}
            </div>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-800 font-bold">
              مشاغل سخت: {formatPersianNumber(aggregation.totalHardJobPersonnel)} نفر
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-black text-slate-900">مانورها و ایمنی شیمیایی (SDS)</span>
            <FlaskConical className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="flex items-baseline justify-between font-mono tabular-nums">
            <span className="text-xl font-black text-cyan-700">
              {toPersianDigits(aggregation.totalDrillsExecuted)} مانور
            </span>
            <span className="text-[11px] text-teal-700 font-bold">
              آمادگی ٪{toPersianDigits(snapshot.avgDrillReadinessPct)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono tabular-nums">
            <div className="p-2 rounded-lg bg-cyan-50 text-cyan-800 font-bold">
              کل SDS: {toPersianDigits(aggregation.totalSdsCount)}
            </div>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-800 font-bold">
              مواد پرخطر: {toPersianDigits(aggregation.totalHazardousChemicals)}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-black text-slate-900">ارتباط دوطرفه با مرکز بهداشت شرکت‌ها</span>
            <Mail className="w-4 h-4 text-sky-600" />
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums">
            <div className="p-2 rounded-lg bg-sky-50 text-sky-800 font-bold">
              پاسخ نامه‌ها: {toPersianDigits(aggregation.inspectorInteractions.repliedNotices)}/{toPersianDigits(aggregation.inspectorInteractions.totalNotices)}
            </div>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 font-bold">
              آموزش انجام‌شده: {toPersianDigits(aggregation.inspectorInteractions.completedTrainingsSent)}/{toPersianDigits(aggregation.inspectorInteractions.totalTrainingsSent)}
            </div>
          </div>
          <div className="text-[11px] text-slate-600 flex items-center justify-between pt-1 border-t border-slate-100">
            <span className="inline-flex items-center gap-1">
              <FileCheck2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>صورتجلسات کمیته دریافتی:</span>
            </span>
            <strong className="font-mono tabular-nums text-indigo-700">
              {toPersianDigits(aggregation.inspectorInteractions.totalCommitteeSubmissions)} جلسه ({toPersianDigits(aggregation.inspectorInteractions.pendingCommitteeSubmissions)} جدید)
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};
