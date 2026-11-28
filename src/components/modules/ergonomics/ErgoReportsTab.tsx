// ============================================================================
// Section 6: Comprehensive Ergonomic Assessment Reports (گزارش‌ها — PDF / Excel)
// شامل مشخصات کار، روش و نسخه، ورودی‌ها، نتایج، محدودیت‌ها، تصاویر منتخب، اقدامات، تأییدها و ممیزی
// ============================================================================

import React, { useMemo, useState } from 'react';
import { Download, Printer, ShieldCheck } from 'lucide-react';
import { ErgoAssessmentRecord } from '../../../types';
import {
  BODY_REGIONS_ORDER,
  CONTROL_HIERARCHY_META,
  DATA_PROVENANCE_LABELS,
  EXPOSURE_TYPE_LABELS,
  exportErgoAssessmentsToExcelCsv,
  RISK_TIER_LABELS,
  WORKFLOW_STAGES
} from '../../../services/ergonomicsEngine';
import { toPersianDigits } from '../../../utils/persianDate';

interface ErgoReportsTabProps {
  assessments: ErgoAssessmentRecord[];
  initialRecord?: ErgoAssessmentRecord | null;
}

export const ErgoReportsTab: React.FC<ErgoReportsTabProps> = ({
  assessments,
  initialRecord
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialRecord?.id || assessments[0]?.id || ''
  );

  const record = useMemo(
    () => assessments.find(a => a.id === selectedId) || initialRecord || assessments[0] || null,
    [assessments, selectedId, initialRecord]
  );

  if (!record) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
        پرونده‌ای برای گزارش‌گیری وجود ندارد.
      </div>
    );
  }

  const stageMeta = WORKFLOW_STAGES.find(w => w.key === record.workflowStage);
  const riskMeta = RISK_TIER_LABELS[record.result.riskTier];
  const selectedPhotos = record.media.filter(m => m.type !== 'video' && m.dataUrl);

  return (
    <div className="space-y-4">
      {/* Report Action Bar (hidden in print) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700">انتخاب پرونده گزارش:</span>
          <select
            value={record.id}
            onChange={e => setSelectedId(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 font-semibold text-slate-900 max-w-md"
          >
            {assessments.map(a => (
              <option key={a.id} value={a.id}>
                {a.assessmentNumber} (v{toPersianDigits(a.versionNumber)}) — {a.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportErgoAssessmentsToExcelCsv([record], `${record.assessmentNumber}.csv`)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی Excel این پرونده</span>
          </button>
          <button
            type="button"
            onClick={() => exportErgoAssessmentsToExcelCsv(assessments, 'ergonomics_all_assessments.csv')}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی Excel کل پرونده‌ها</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>چاپ / ذخیره PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Official Report Document */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 print:p-0 print:border-0 space-y-6 text-xs text-slate-800">
        {/* Document Header */}
        <div className="border-b-2 border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="text-[11px] text-slate-500 font-semibold">
              گزارش فنی ارزیابی ارگونومی و اختلالات اسکلتی-عضلانی — {record.organizationName}
            </div>
            <h2 className="text-lg font-bold text-slate-950 mt-1">{record.title}</h2>
            <div className="text-slate-600 mt-1">
              روش ارزیابی: <strong className="font-mono">{record.methodCode}</strong> ({record.result.methodVersion}) · نوع ورود داده:{' '}
              <strong>
                {record.inputs.dataEntryMode === 'media_assisted'
                  ? 'تحلیل تصویر / ویدئو (با تأیید انسانی)'
                  : 'ثبت دستی (مشاهده / ابزار اندازه‌گیری)'}
              </strong>
            </div>
          </div>
          <div className="text-left font-mono text-[11px] space-y-0.5 shrink-0 tabular-nums">
            <div>شماره سند: <strong>{record.assessmentNumber}</strong></div>
            <div>نسخه: <strong>v{toPersianDigits(record.versionNumber)}</strong></div>
            <div>تاریخ ارزیابی: <strong>{record.assessmentDate}</strong></div>
            <div>بازنگری بعدی: <strong>{record.nextReviewDate || '—'}</strong></div>
          </div>
        </div>

        {/* Section A: Job & Activity Specifications */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-1">
            ۱. مشخصات محل کار، شغل و فعالیت
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div><span className="text-slate-500">سایت: </span><strong>{record.siteName}</strong></div>
            <div><span className="text-slate-500">واحد: </span><strong>{record.departmentName}</strong></div>
            <div><span className="text-slate-500">ایستگاه کار: </span><strong>{record.workstationLocation}</strong></div>
            <div><span className="text-slate-500">شغل: </span><strong>{record.jobTitle}</strong></div>
            <div className="col-span-2"><span className="text-slate-500">فعالیت: </span><strong>{record.activityName}</strong></div>
            <div className="col-span-2"><span className="text-slate-500">گروه در معرض: </span><strong>{record.exposedGroupDescription || '—'}</strong></div>
            <div className="col-span-2 md:col-span-4">
              <span className="text-slate-500">نوع مواجهه‌ها: </span>
              <strong>{record.exposureTypes.map(e => EXPOSURE_TYPE_LABELS[e]).join('، ')}</strong>
            </div>
            <div className="col-span-2 md:col-span-4">
              <span className="text-slate-500">شرح وظیفه: </span>
              <span>{record.taskDescription || '—'}</span>
            </div>
          </div>
        </div>

        {/* Section B: Calculation Result & Rule Trace */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-1">
            ۲. نتیجه ارزیابی، قواعد محاسبه و محدودیت‌ها
          </h3>
          <div className="p-3.5 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="font-bold text-slate-900">{record.result.stateLabelFa}</div>
              <div className="text-slate-700">{record.result.actionLevelLabelFa || '—'}</div>
              {record.result.isoReferenceUsed && (
                <div className="text-slate-600">
                  استاندارد مرجع: {record.result.isoReferenceUsed.standardName} ({record.result.isoReferenceUsed.edition}) — {record.result.isoReferenceUsed.clause}
                </div>
              )}
            </div>
            <div className="text-left">
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900">
                {record.result.finalScore !== null && record.result.finalScore !== undefined
                  ? `${record.result.finalScore} ${record.result.scoreScaleLabel || ''}`
                  : 'محاسبه‌نشده'}
              </div>
              <div className="text-xs font-semibold text-slate-700">{riskMeta.labelFa}</div>
            </div>
          </div>

          {/* RULA Separate Right & Left Side Report Breakdown */}
          {record.methodCode === 'RULA' && record.inputs.rulaSeparateSides && record.result.rulaBreakdown && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <strong>سمت راست (RULA Right):</strong>{' '}
                  <span className="font-mono">
                    Table A={record.result.rulaBreakdown.right?.postureScoreA ?? '—'} · Score C={record.result.rulaBreakdown.right?.scoreC ?? '—'}
                  </span>
                </div>
                <strong className="font-mono text-sm">
                  {record.result.rulaBreakdown.right?.complete ? `${record.result.rulaBreakdown.right.finalScore} / 7` : 'ناقص'}
                </strong>
              </div>
              <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <strong>سمت چپ (RULA Left):</strong>{' '}
                  <span className="font-mono">
                    Table A={record.result.rulaBreakdown.left?.postureScoreA ?? '—'} · Score C={record.result.rulaBreakdown.left?.scoreC ?? '—'}
                  </span>
                </div>
                <strong className="font-mono text-sm">
                  {record.result.rulaBreakdown.left?.complete ? `${record.result.rulaBreakdown.left.finalScore} / 7` : 'ناقص'}
                </strong>
              </div>
            </div>
          )}

          {/* Intermediate Scores Strip */}
          {record.result.intermediateValues && Object.keys(record.result.intermediateValues).length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
              {Object.entries(record.result.intermediateValues).map(([k, v]) => (
                <div key={k} className="p-2 rounded border border-slate-200 bg-slate-50/70 text-center">
                  <div className="text-[10px] text-slate-500">{k}</div>
                  <div className="font-mono font-bold tabular-nums text-slate-900">{v}</div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="border border-slate-200 rounded-lg p-3 space-y-1.5">
              <div className="font-bold text-slate-900">ورودی‌های استفاده‌شده، منبع داده و وضعیت تأیید</div>
              {record.result.usedInputs.length === 0 ? (
                <div className="text-slate-500">موردی ثبت نشده است.</div>
              ) : (
                <ul className="space-y-1">
                  {record.result.usedInputs.map((u, i) => (
                    <li key={i} className="flex justify-between gap-2 border-b border-slate-100 pb-1">
                      <span>{u.labelFa}: <strong className="font-mono">{u.valueLabel}</strong></span>
                      <span className="text-slate-500">
                        {DATA_PROVENANCE_LABELS[u.provenance]}
                        {typeof u.confidencePct === 'number' ? ` (${u.confidencePct}%)` : ''}
                        {u.humanVerified ? ' · تأیید انسانی' : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {record.result.missingInputs.length > 0 && (
                <div className="pt-2 text-rose-800">
                  <strong>ورودی‌های ناموجود: </strong>
                  {record.result.missingInputs.map(m => `${m.labelFa} (${m.reasonFa})`).join(' ؛ ')}
                </div>
              )}
            </div>

            <div className="border border-slate-200 rounded-lg p-3 space-y-1.5">
              <div className="font-bold text-slate-900">گام‌های محاسبه و محدودیت‌های تحلیل</div>
              <ol className="list-decimal pr-4 space-y-1 text-slate-700">
                {record.result.ruleTraceSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              {record.result.limitations.length > 0 && (
                <div className="pt-2 border-t border-slate-100 text-amber-900">
                  <strong>محدودیت‌ها: </strong>
                  {record.result.limitations.join(' | ')}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section C: Body Regions Assessed */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-1">
            ۳. نتایج تفکیکی نواحی بدن و شاخص‌های زمانی
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {record.result.bodyRegions.map(r => (
              <div key={r.regionKey} className="p-2 rounded-lg border border-slate-200 bg-slate-50/50">
                <div className="font-bold text-slate-900">{r.labelFa}</div>
                <div className="text-[11px] text-slate-700">
                  {r.assessed ? `${RISK_TIER_LABELS[r.riskTier].labelFa} (${r.scoreLabel || ''})` : 'ارزیابی‌نشده'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section D: Selected Annotated Frames */}
        {selectedPhotos.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-1">
              ۴. تصاویر و فریم‌های کلیدی منتخب
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedPhotos.map(img => (
                <div key={img.id} className="border border-slate-200 rounded-lg p-2.5 space-y-1.5">
                  <div className="font-bold text-slate-900">
                    {img.title} ({img.stageTag === 'before' ? 'قبل از اصلاح' : img.stageTag === 'after' ? 'بعد از اصلاح' : 'عمومی'})
                  </div>
                  <img
                    src={img.dataUrl}
                    alt={img.title}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-52 object-contain rounded bg-slate-50"
                  />
                  {img.evaluatorNote && <p className="text-[11px] text-slate-600">{img.evaluatorNote}</p>}
                  {img.annotations.length > 0 && (
                    <div className="text-[11px] text-slate-600">
                      علامت‌گذاری‌های دستی: {img.annotations.map(a => `${a.labelFa} (${a.note})`).join(' ؛ ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section E: Corrective Actions */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-1">
            ۵. اقدامات اصلاحی، مسئولان و ریسک باقیمانده
          </h3>
          {record.correctiveActions.length === 0 ? (
            <div className="text-slate-500">اقدام اصلاحی ثبت نشده است.</div>
          ) : (
            <table className="w-full border border-slate-200 text-right text-[11px]">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-2 border border-slate-200">ناحیه / یافته</th>
                  <th className="p-2 border border-slate-200">نوع کنترل</th>
                  <th className="p-2 border border-slate-200">اقدام اصلاحی</th>
                  <th className="p-2 border border-slate-200">مسئول / مهلت</th>
                  <th className="p-2 border border-slate-200">کد CAPA / ریسک باقیمانده</th>
                </tr>
              </thead>
              <tbody>
                {record.correctiveActions.map(ca => (
                  <tr key={ca.id}>
                    <td className="p-2 border border-slate-200">
                      <strong>
                        {ca.bodyRegion === 'whole_body'
                          ? 'کل بدن'
                          : BODY_REGIONS_ORDER.find(r => r.key === ca.bodyRegion)?.labelFa || ca.bodyRegion}
                      </strong>
                      <div className="text-slate-600">{ca.findingOrRiskFactor}</div>
                    </td>
                    <td className="p-2 border border-slate-200">{CONTROL_HIERARCHY_META[ca.controlHierarchy].labelFa}</td>
                    <td className="p-2 border border-slate-200">{ca.proposedAction}</td>
                    <td className="p-2 border border-slate-200 font-mono">
                      {ca.responsibleName}
                      <div className="text-slate-500">{ca.dueDate}</div>
                    </td>
                    <td className="p-2 border border-slate-200">
                      {ca.linkedCapaCode || '—'}
                      <div className="text-slate-600">{ca.residualRiskSummary || 'در انتظار ارزیابی مجدد'}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Section F: Approvals & Non-Medical Disclaimer */}
        <div className="pt-3 border-t border-slate-200 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-lg border border-slate-200">
              <div className="text-[11px] text-slate-500">ارزیاب ارگونومی</div>
              <div className="font-bold text-slate-900 mt-1">{record.evaluatorName}</div>
            </div>
            <div className="p-3 rounded-lg border border-slate-200">
              <div className="text-[11px] text-slate-500">مرحله گردش‌کار</div>
              <div className="font-bold text-slate-900 mt-1">
                {stageMeta ? `${toPersianDigits(stageMeta.stepNum)}. ${stageMeta.labelFa}` : record.workflowStage}
              </div>
            </div>
            <div className="p-3 rounded-lg border border-slate-200">
              <div className="text-[11px] text-slate-500">تأیید نهایی کارشناس / مدیریت HSE</div>
              <div className="font-bold text-slate-900 mt-1">
                {record.result.approvalStatus === 'approved'
                  ? `${record.result.approvedBy || 'تأییدشده'} (${record.result.approvedAt || ''})`
                  : 'در انتظار تأیید'}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-slate-600" />
            <span>{record.result.nonMedicalDisclaimerFa}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
