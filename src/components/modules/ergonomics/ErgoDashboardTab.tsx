// ============================================================================
// Section 1: Ergonomics & MSDs Dashboard (داشبورد ارگونومی)
// فیلتر ۷معیاره + تعداد ارزیابی برحسب روش + نیازمند تکمیل/تأیید + اولویت بالا + مقایسه واقعی قبل و بعد
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  Plus,
  RotateCcw
} from 'lucide-react';
import { ErgoAssessmentRecord, ErgoMethodDefinition } from '../../../types';
import { RISK_TIER_LABELS, WORKFLOW_STAGES } from '../../../services/ergonomicsEngine';
import { toPersianDigits } from '../../../utils/persianDate';

interface ErgoDashboardTabProps {
  assessments: ErgoAssessmentRecord[];
  methods: ErgoMethodDefinition[];
  onStartNew: () => void;
  onOpenAssessment: (id: string) => void;
  onOpenActionsTab: () => void;
}

export const ErgoDashboardTab: React.FC<ErgoDashboardTabProps> = ({
  assessments,
  methods,
  onStartNew,
  onOpenAssessment,
  onOpenActionsTab
}) => {
  const [siteFilter, setSiteFilter] = useState('');
  const [unitFilter, setUnitFilter] = useState('');
  const [jobFilter, setJobFilter] = useState('');
  const [activityFilter, setActivityFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const uniqueSites = useMemo(() => Array.from(new Set(assessments.map(a => a.siteName).filter(Boolean))), [assessments]);
  const uniqueUnits = useMemo(() => Array.from(new Set(assessments.map(a => a.departmentName).filter(Boolean))), [assessments]);
  const uniqueJobs = useMemo(() => Array.from(new Set(assessments.map(a => a.jobTitle).filter(Boolean))), [assessments]);
  const uniqueActivities = useMemo(() => Array.from(new Set(assessments.map(a => a.activityName).filter(Boolean))), [assessments]);

  const filtered = useMemo(() => {
    return assessments.filter(a => {
      if (siteFilter && a.siteName !== siteFilter) return false;
      if (unitFilter && a.departmentName !== unitFilter) return false;
      if (jobFilter && a.jobTitle !== jobFilter) return false;
      if (activityFilter && a.activityName !== activityFilter) return false;
      if (methodFilter && a.methodCode !== methodFilter) return false;
      if (statusFilter && a.workflowStage !== statusFilter) return false;
      if (dateFrom && a.assessmentDate < dateFrom) return false;
      if (dateTo && a.assessmentDate > dateTo) return false;
      return true;
    });
  }, [assessments, siteFilter, unitFilter, jobFilter, activityFilter, methodFilter, statusFilter, dateFrom, dateTo]);

  const todayIso = new Date().toISOString().substring(0, 10);

  // Metrics
  const needsCompletionOrApproval = useMemo(
    () =>
      filtered.filter(
        a =>
          a.result.state === 'needs_data' ||
          a.result.state === 'not_calculable' ||
          a.result.state === 'unconfigured' ||
          a.result.approvalStatus !== 'approved'
      ),
    [filtered]
  );

  const highPriorityFindings = useMemo(
    () =>
      filtered.filter(
        a =>
          (a.result.state === 'valid' || a.result.state === 'estimated') &&
          (a.result.riskTier === 'high' || a.result.riskTier === 'very_high')
      ),
    [filtered]
  );

  const allActions = useMemo(
    () =>
      filtered.flatMap(a =>
        a.correctiveActions.map(ca => ({
          ...ca,
          assessmentNumber: a.assessmentNumber,
          methodCode: a.methodCode,
          isOverdue: ca.status !== 'verified' && ca.status !== 'implemented' && ca.dueDate < todayIso
        }))
      ),
    [filtered, todayIso]
  );

  const openActionsCount = allActions.filter(a => a.status !== 'verified' && a.status !== 'implemented').length;
  const overdueActionsCount = allActions.filter(a => a.isOverdue).length;

  const dueForReview = useMemo(
    () => filtered.filter(a => a.nextReviewDate && a.nextReviewDate <= todayIso),
    [filtered, todayIso]
  );

  // Method distribution (independent per method)
  const countsByMethod = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach(a => map.set(a.methodCode, (map.get(a.methodCode) || 0) + 1));
    return methods
      .map(m => ({
        code: m.code,
        shortName: m.shortName,
        configStatus: m.configStatus,
        count: map.get(m.code) || 0
      }))
      .sort((a, b) => b.count - a.count);
  }, [filtered, methods]);

  const maxMethodCount = Math.max(1, ...countsByMethod.map(c => c.count));

  // Real Before / After Comparison Pairs ONLY (never fabricated!)
  const beforeAfterPairs = useMemo(() => {
    const byId = new Map(assessments.map(a => [a.id, a]));
    return filtered
      .filter(a => a.baselineAssessmentId && byId.has(a.baselineAssessmentId))
      .map(after => ({
        before: byId.get(after.baselineAssessmentId!)!,
        after
      }));
  }, [filtered, assessments]);

  const activeFilterCount = [
    siteFilter,
    unitFilter,
    jobFilter,
    activityFilter,
    methodFilter,
    statusFilter,
    dateFrom,
    dateTo
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSiteFilter('');
    setUnitFilter('');
    setJobFilter('');
    setActivityFilter('');
    setMethodFilter('');
    setStatusFilter('');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="space-y-5">
      {/* Top Filter Toggle & Quick CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          نمایش <strong className="text-slate-900 tabular-nums">{toPersianDigits(filtered.length)}</strong> از{' '}
          <strong className="text-slate-900 tabular-nums">{toPersianDigits(assessments.length)}</strong> پرونده ارزیابی ارگونومی
          <span className="mx-2 text-slate-300">|</span>
          <span>هر روش به‌صورت مستقل گزارش می‌شود (بدون امتیاز ترکیبی ساختگی)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters(v => !v)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              showFilters || activeFilterCount > 0
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>فیلترهای تحلیلی{activeFilterCount > 0 ? ` (${toPersianDigits(activeFilterCount)})` : ''}</span>
          </button>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-2.5 py-2 rounded-lg text-xs text-slate-600 hover:text-slate-900 border border-slate-200 bg-white inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>حذف فیلتر</span>
            </button>
          )}
          <button
            type="button"
            onClick={onStartNew}
            className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>ارزیابی جدید</span>
          </button>
        </div>
      </div>

      {/* 7-Criteria Filter Panel */}
      {showFilters && (
        <div className="p-4 rounded-xl bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">سایت</label>
            <select
              value={siteFilter}
              onChange={e => setSiteFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
            >
              <option value="">همه سایت‌ها</option>
              {uniqueSites.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">واحد سازمانی</label>
            <select
              value={unitFilter}
              onChange={e => setUnitFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
            >
              <option value="">همه واحدها</option>
              {uniqueUnits.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">شغل</label>
            <select
              value={jobFilter}
              onChange={e => setJobFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
            >
              <option value="">همه مشاغل</option>
              {uniqueJobs.map(j => (
                <option key={j} value={j}>{j}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">فعالیت</label>
            <select
              value={activityFilter}
              onChange={e => setActivityFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
            >
              <option value="">همه فعالیت‌ها</option>
              {uniqueActivities.map(act => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">روش ارزیابی</label>
            <select
              value={methodFilter}
              onChange={e => setMethodFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
            >
              <option value="">همه روش‌ها</option>
              {methods.map(m => (
                <option key={m.code} value={m.code}>{m.shortName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">وضعیت گردش‌کار</label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
            >
              <option value="">همه وضعیت‌ها</option>
              {WORKFLOW_STAGES.map(st => (
                <option key={st.key} value={st.key}>{st.stepNum}. {st.labelFa}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">از تاریخ (میلادی ISO)</label>
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">تا تاریخ (میلادی ISO)</label>
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 font-mono text-xs"
            />
          </div>
        </div>
      )}

      {/* Unified Calm KPI Strip */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200">
        <div className="p-4">
          <div className="text-xs text-slate-500 font-medium">کل ارزیابی‌های ثبت‌شده</div>
          <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {toPersianDigits(filtered.length)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            در {toPersianDigits(countsByMethod.filter(c => c.count > 0).length)} روش فعال
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs text-slate-500 font-medium">نیازمند تکمیل یا تأیید</div>
          <div className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
            {toPersianDigits(needsCompletionOrApproval.length)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            در انتظار داده، پیکربندی یا تأیید کارشناس
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs text-slate-500 font-medium">یافته‌های دارای اولویت بالا</div>
          <div className="text-2xl font-bold text-rose-700 mt-1 tabular-nums">
            {toPersianDigits(highPriorityFindings.length)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            طبق آستانه مستقل همان روش
          </div>
        </div>

        <div
          className="p-4 cursor-pointer hover:bg-slate-50 transition-colors"
          onClick={onOpenActionsTab}
        >
          <div className="text-xs text-slate-500 font-medium">اقدامات باز / عقب‌افتاده</div>
          <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {toPersianDigits(openActionsCount)}{' '}
            <span className="text-sm font-semibold text-rose-700">
              ({toPersianDigits(overdueActionsCount)} معوق)
            </span>
          </div>
          <div className="text-[11px] text-emerald-700 mt-0.5 font-medium">مشاهده اقدامات و CAPA ←</div>
        </div>

        <div className="p-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-slate-500 font-medium">سررسیدشده برای بازنگری</div>
          <div className="text-2xl font-bold text-orange-700 mt-1 tabular-nums">
            {toPersianDigits(dueForReview.length)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            نیازمند ارزیابی دوره‌ای مجدد
          </div>
        </div>
      </div>

      {/* Middle Split: Distribution by Method + High Priority Findings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Assessments by Method */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900">تعداد ارزیابی‌ها برحسب روش</h3>
            <span className="text-[11px] text-slate-500">{toPersianDigits(methods.length)} روش مستقل</span>
          </div>

          <div className="space-y-2.5">
            {countsByMethod.map(item => (
              <div key={item.code} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-bold text-slate-800">{item.shortName}</span>
                    {item.configStatus !== 'validated_configured' && (
                      <span className="text-[10px] text-slate-500">· پیکربندی‌نشده</span>
                    )}
                  </div>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {toPersianDigits(item.count)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${(item.count / maxMethodCount) * 100}%` }}
                    className={`h-full rounded-full ${
                      item.configStatus === 'validated_configured' ? 'bg-emerald-600' : 'bg-slate-400'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* High Priority Findings per Method */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <h3 className="text-sm font-bold text-slate-900">
                یافته‌های دارای اولویت بالا (طبق آستانه مستقل هر روش)
              </h3>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {toPersianDigits(highPriorityFindings.length)} مورد
            </span>
          </div>

          {highPriorityFindings.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              در محدوده فیلتر فعلی، یافته معتبر با ریسک بالا یا بسیار بالا ثبت نشده است.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 flex-1">
              {highPriorityFindings.map(item => {
                const riskMeta = RISK_TIER_LABELS[item.result.riskTier];
                return (
                  <div
                    key={item.id}
                    onClick={() => onOpenAssessment(item.id)}
                    className="p-3.5 hover:bg-slate-50 cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {item.assessmentNumber} · {item.departmentName} · {item.jobTitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-xs">
                      <span className="font-mono font-bold text-slate-800">{item.methodCode}</span>
                      <span className="font-mono font-bold text-rose-700 tabular-nums">
                        {item.result.finalScore} {item.result.scoreScaleLabel || ''}
                      </span>
                      <span className="text-[11px] font-semibold text-rose-800">
                        {riskMeta.labelFa}
                        {item.result.state === 'estimated' ? ' (تخمینی)' : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Split: Verified Before vs After Comparison + Due for Review / Pending Approval */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Real Before vs After Comparison */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-emerald-700" />
              <h3 className="text-sm font-bold text-slate-900">
                مقایسه نتایج پیش و پس از اصلاح (بر اساس ارزیابی‌های ثبت‌شده)
              </h3>
            </div>
            <span className="text-[11px] text-slate-500 tabular-nums">
              {toPersianDigits(beforeAfterPairs.length)} جفت مقایسه واقعی
            </span>
          </div>

          {beforeAfterPairs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 space-y-1">
              <div>هنوز ارزیابی مجدد پس از اصلاح (متصل به ارزیابی پایه) ثبت نشده است.</div>
              <div className="text-[11px] text-slate-400">
                برای مقایسه واقعی، از داخل فرم ارزیابی جدید گزینه «ارزیابی مجدد پس از اصلاح» را به پرونده پایه متصل کنید.
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {beforeAfterPairs.map(({ before, after }) => (
                <div key={after.id} className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{after.activityName}</div>
                      <div className="text-[11px] text-slate-500">
                        {after.departmentName} · {after.jobTitle} · روش {after.methodCode}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenAssessment(after.id)}
                      className="text-xs font-medium text-emerald-700 hover:text-emerald-900 cursor-pointer"
                    >
                      مشاهده ارزیابی مجدد ←
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500">
                        پیش از اصلاح ({before.assessmentNumber} · {before.assessmentDate})
                      </div>
                      <div className="mt-1 font-bold text-rose-800 font-mono tabular-nums">
                        {before.result.finalScore ?? 'نامشخص'} {before.result.scoreScaleLabel || ''}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        {RISK_TIER_LABELS[before.result.riskTier].labelFa}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200">
                      <div className="text-[11px] text-emerald-800">
                        پس از اصلاح ({after.assessmentNumber} · {after.assessmentDate})
                      </div>
                      <div className="mt-1 font-bold text-emerald-900 font-mono tabular-nums flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>
                          {after.result.finalScore ?? 'نامشخص'} {after.result.scoreScaleLabel || ''}
                        </span>
                      </div>
                      <div className="text-[11px] text-emerald-800 mt-0.5">
                        {RISK_TIER_LABELS[after.result.riskTier].labelFa}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Review Queue & Pending Approval */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">سررسید بازنگری و صف تأیید</h3>
            </div>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {dueForReview.map(item => (
              <div
                key={`rev_${item.id}`}
                onClick={() => onOpenAssessment(item.id)}
                className="p-3 hover:bg-slate-50 cursor-pointer flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{item.title}</div>
                  <div className="text-[11px] text-orange-700 mt-0.5 tabular-nums">
                    سررسید بازنگری: {item.nextReviewDate}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-slate-600 shrink-0">{item.methodCode}</span>
              </div>
            ))}
            {needsCompletionOrApproval.slice(0, 5).map(item => (
              <div
                key={`pend_${item.id}`}
                onClick={() => onOpenAssessment(item.id)}
                className="p-3 hover:bg-slate-50 cursor-pointer flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{item.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                    <ClipboardCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span className="truncate">{item.result.stateLabelFa}</span>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-slate-600 shrink-0">{item.methodCode}</span>
              </div>
            ))}
            {dueForReview.length === 0 && needsCompletionOrApproval.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                همه پرونده‌های فعلی تکمیل و تأیید شده و مورد سررسیدشده‌ای وجود ندارد.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
