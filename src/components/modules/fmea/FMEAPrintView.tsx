// ============================================================================
// FMEAPrintView: Official Persian RTL A4 Landscape Archive-Ready FMEA Worksheet
// فرم چاپی رسمی و قابل بایگانی ارزیابی ریسک به روش FMEA
// ============================================================================

import React from 'react';
import { Printer, X } from 'lucide-react';
import { FMEAAssessment, FMEAConfig } from '../../../types';
import {
  evaluateFmeaRowRisk,
  FMEA_ACTION_STATUS_LABELS,
  FMEA_ASSESSMENT_TYPE_LABELS,
  FMEA_CONTROL_HIERARCHY,
  FMEA_STATUS_LABELS
} from '../../../services/fmeaEngine';
import { toPersianDigits } from '../../../utils/persianDate';

interface FMEAPrintViewProps {
  assessment: FMEAAssessment;
  config: FMEAConfig;
  onClose: () => void;
}

export const FMEAPrintView: React.FC<FMEAPrintViewProps> = ({
  assessment,
  config,
  onClose
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[80] bg-slate-900/75 overflow-y-auto p-4 print:p-0 print:bg-white print:static print:inset-auto">
      {/* Screen Toolbar */}
      <div className="no-print max-w-[1240px] mx-auto mb-3 flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-lg">
        <div>
          <div className="text-sm font-bold text-slate-900">
            پیش‌نمایش چاپی رسمی کاربرگ ارزیابی ریسک FMEA (قطع A4 افقی)
          </div>
          <div className="text-xs text-slate-500">
            شماره سند: {assessment.assessmentNumber} · نسخه {toPersianDigits(assessment.versionNumber)} · آماده چاپ یا ذخیره PDF
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>چاپ / ذخیره PDF رسمی</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>بستن</span>
          </button>
        </div>
      </div>

      {/* Printable Official Document */}
      <div
        dir="rtl"
        className="fmea-print-landscape max-w-[1240px] mx-auto bg-white text-slate-900 p-6 print:p-0 rounded-xl print:rounded-none shadow-2xl print:shadow-none border border-slate-300 print:border-0 space-y-4"
      >
        {/* Formal Header Box */}
        <table className="w-full border-collapse border border-slate-900 text-[11px]">
          <tbody>
            <tr>
              <td className="border border-slate-900 p-2.5 w-1/4 font-bold text-center bg-slate-50">
                <div>{assessment.organizationName}</div>
                <div className="text-[10px] font-normal text-slate-600 mt-0.5">
                  واحد ایمنی، بهداشت حرفه‌ای و محیط‌زیست (HSE)
                </div>
              </td>
              <td className="border border-slate-900 p-2.5 text-center w-2/4">
                <div className="text-sm font-black">
                  کاربرگ رسمی ارزیابی ریسک به روش FMEA
                </div>
                <div className="text-[11px] font-semibold mt-0.5">
                  تجزیه‌وتحلیل حالات بالقوه شکست و آثار آن (Failure Mode and Effects Analysis)
                </div>
                <div className="text-[10px] text-slate-600 mt-1">{assessment.title}</div>
              </td>
              <td className="border border-slate-900 p-2 w-1/4 text-[10px] space-y-1">
                <div>
                  <strong>شماره ارزیابی:</strong>{' '}
                  <span className="font-mono">{assessment.assessmentNumber}</span>
                </div>
                <div>
                  <strong>نسخه سند:</strong>{' '}
                  <span className="font-mono">{toPersianDigits(assessment.versionNumber)}</span>
                </div>
                <div>
                  <strong>وضعیت:</strong> {FMEA_STATUS_LABELS[assessment.status]}
                </div>
                <div>
                  <strong>بازنگری بعدی:</strong>{' '}
                  <span className="font-mono">{toPersianDigits(assessment.nextReviewDate || '—')}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Identification Metadata Grid */}
        <table className="w-full border-collapse border border-slate-800 text-[10px]">
          <tbody>
            <tr>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold w-[14%]">نوع ارزیابی:</td>
              <td className="border border-slate-400 p-1.5 w-[19%]">{FMEA_ASSESSMENT_TYPE_LABELS[assessment.assessmentType]}</td>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold w-[14%]">واحد سازمانی:</td>
              <td className="border border-slate-400 p-1.5 w-[19%]">{assessment.departmentName}</td>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold w-[14%]">کارگاه / ناحیه:</td>
              <td className="border border-slate-400 p-1.5 w-[20%]">{assessment.workshopOrArea}</td>
            </tr>
            <tr>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold">نام فرایند:</td>
              <td className="border border-slate-400 p-1.5">{assessment.processName}</td>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold">فعالیت / تجهیز:</td>
              <td className="border border-slate-400 p-1.5">{assessment.activityOrEquipmentName}</td>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold">کد تجهیز / فرایند:</td>
              <td className="border border-slate-400 p-1.5 font-mono">{assessment.equipmentOrProcessCode || '—'}</td>
            </tr>
            <tr>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold">سایت / محل:</td>
              <td className="border border-slate-400 p-1.5">{assessment.siteName || '—'}</td>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold">تاریخ شروع / پایان:</td>
              <td className="border border-slate-400 p-1.5 font-mono">
                {toPersianDigits(assessment.startDate)} تا {toPersianDigits(assessment.endDate)}
              </td>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold">اعضای تیم ارزیابی:</td>
              <td className="border border-slate-400 p-1.5">{assessment.teamMembers.join('، ') || '—'}</td>
            </tr>
            <tr>
              <td className="border border-slate-400 p-1.5 bg-slate-50 font-bold">هدف و محدوده:</td>
              <td colSpan={5} className="border border-slate-400 p-1.5 leading-relaxed">
                <strong>هدف:</strong> {assessment.objective || '—'} | <strong>محدوده:</strong> {assessment.scope || '—'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Process Steps Summary */}
        {assessment.steps.length > 0 && (
          <div className="space-y-1">
            <div className="text-[11px] font-bold text-slate-900">
              بخش دوم: مراحل فرایند و شرایط عملیاتی شناسایی‌شده
            </div>
            <table className="fmea-print-table border border-slate-800 text-[9.5px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-500 p-1 w-8">شماره</th>
                  <th className="border border-slate-500 p-1">نام مرحله</th>
                  <th className="border border-slate-500 p-1">تجهیزات و مواد</th>
                  <th className="border border-slate-500 p-1">افراد در معرض</th>
                  <th className="border border-slate-500 p-1">شرایط غیرعادی / اضطراری</th>
                  <th className="border border-slate-500 p-1">استانداردهای مرتبط</th>
                </tr>
              </thead>
              <tbody>
                {assessment.steps.map(st => (
                  <tr key={st.id}>
                    <td className="border border-slate-400 p-1 text-center font-mono font-bold">
                      {toPersianDigits(st.stepNumber)}
                    </td>
                    <td className="border border-slate-400 p-1 font-semibold">
                      {st.name}
                      {st.description && <div className="font-normal text-slate-600">{st.description}</div>}
                    </td>
                    <td className="border border-slate-400 p-1">
                      {st.equipmentUsed} {st.materialsUsed ? `| مواد: ${st.materialsUsed}` : ''}
                    </td>
                    <td className="border border-slate-400 p-1">{st.exposedPeople}</td>
                    <td className="border border-slate-400 p-1">
                      {st.abnormalConditions} {st.emergencyConditions ? `| اضطراری: ${st.emergencyConditions}` : ''}
                    </td>
                    <td className="border border-slate-400 p-1">{st.relatedStandards}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Main FMEA Worksheet Table */}
        <div className="space-y-1">
          <div className="text-[11px] font-bold text-slate-900">
            بخش سوم: جدول جامع تجزیه‌وتحلیل حالات شکست، امتیازدهی RPN و اقدامات اصلاحی
          </div>
          <table className="fmea-print-table border border-slate-900 text-[9px]">
            <thead>
              <tr className="bg-slate-200 text-slate-900">
                <th className="border border-slate-600 p-1">ردیف</th>
                <th className="border border-slate-600 p-1">مرحله / تجهیز و عملکرد</th>
                <th className="border border-slate-600 p-1">حالت شکست بالقوه</th>
                <th className="border border-slate-600 p-1">اثر / پیامد بالقوه</th>
                <th className="border border-slate-600 p-1">علت بالقوه</th>
                <th className="border border-slate-600 p-1">کنترل‌های موجود (پیشگیرانه / کشف‌کننده)</th>
                <th className="border border-slate-600 p-1 text-center">S</th>
                <th className="border border-slate-600 p-1 text-center">O</th>
                <th className="border border-slate-600 p-1 text-center">D</th>
                <th className="border border-slate-600 p-1 text-center">RPN اولیه</th>
                <th className="border border-slate-600 p-1">اقدام اصلاحی / نوع کنترل</th>
                <th className="border border-slate-600 p-1">مسئول / مهلت / وضعیت</th>
                <th className="border border-slate-600 p-1">شواهد اجرا</th>
                <th className="border border-slate-600 p-1 text-center">S&apos; / O&apos; / D&apos;</th>
                <th className="border border-slate-600 p-1 text-center">RPN نهایی</th>
                <th className="border border-slate-600 p-1 text-center">اثربخشی</th>
              </tr>
            </thead>
            <tbody>
              {assessment.rows.map(row => {
                const ev = evaluateFmeaRowRisk(row, config);
                const ctrlLabel =
                  FMEA_CONTROL_HIERARCHY.find(c => c.key === row.controlType)?.shortFa || '';
                return (
                  <tr key={row.id}>
                    <td className="border border-slate-500 p-1 text-center font-mono font-bold">
                      {toPersianDigits(row.rowNumber)}
                    </td>
                    <td className="border border-slate-500 p-1">
                      <div className="font-bold">{row.stepName}</div>
                      <div className="text-slate-700">{row.componentOrProcess}</div>
                      <div className="text-slate-500">عملکرد: {row.expectedFunction}</div>
                    </td>
                    <td className="border border-slate-500 p-1 font-semibold">
                      {row.failureMode}
                      {row.failureDescription && (
                        <div className="font-normal text-slate-600">{row.failureDescription}</div>
                      )}
                    </td>
                    <td className="border border-slate-500 p-1">{row.potentialEffect}</td>
                    <td className="border border-slate-500 p-1">{row.potentialCause}</td>
                    <td className="border border-slate-500 p-1">
                      <div><strong>پیشگیرانه:</strong> {row.existingPreventiveControls || '—'}</div>
                      <div><strong>کشف‌کننده:</strong> {row.existingDetectiveControls || '—'}</div>
                    </td>
                    <td className="border border-slate-500 p-1 text-center font-mono font-bold">
                      {row.initialSeverity ?? '—'}
                      {ev.highSeverityAlert && <div className="text-[8px] text-rose-700">ویژه</div>}
                    </td>
                    <td className="border border-slate-500 p-1 text-center font-mono font-bold">
                      {row.initialOccurrence ?? '—'}
                    </td>
                    <td className="border border-slate-500 p-1 text-center font-mono font-bold">
                      {row.initialDetection ?? '—'}
                      {ev.weakDetectionAlert && <div className="text-[8px] text-amber-800">ضعیف</div>}
                    </td>
                    <td className="border border-slate-500 p-1 text-center font-mono font-black">
                      <div>{ev.initialRpn ?? '—'}</div>
                      <div className="text-[8px] font-semibold">{ev.initialLevel?.labelFa || ''}</div>
                    </td>
                    <td className="border border-slate-500 p-1">
                      <div>{row.recommendedAction || '—'}</div>
                      {ctrlLabel && <div className="text-slate-600">نوع: {ctrlLabel}</div>}
                    </td>
                    <td className="border border-slate-500 p-1">
                      <div>{row.actionOwner || '—'}</div>
                      <div className="font-mono">{row.actionDueDate || '—'}</div>
                      <div>{FMEA_ACTION_STATUS_LABELS[row.actionStatus]}</div>
                      {row.linkedCapaCode && <div className="font-mono font-bold">{row.linkedCapaCode}</div>}
                    </td>
                    <td className="border border-slate-500 p-1">
                      {row.executionEvidence || '—'}
                      {row.executionDate && <div className="font-mono">({row.executionDate})</div>}
                    </td>
                    <td className="border border-slate-500 p-1 text-center font-mono">
                      {row.residualSeverity ?? '-'} / {row.residualOccurrence ?? '-'} / {row.residualDetection ?? '-'}
                    </td>
                    <td className="border border-slate-500 p-1 text-center font-mono font-bold">
                      <div>{ev.residualRpn ?? '—'}</div>
                      {ev.rpnReductionPct !== null && (
                        <div className="text-[8px]">({ev.rpnReductionPct}% کاهش)</div>
                      )}
                    </td>
                    <td className="border border-slate-500 p-1 text-center">
                      {row.effectivenessVerified ? 'تأییدشده' : 'در انتظار'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* RPN Scale Legend & Formal Signatures */}
        <div className="committee-print-avoid-break grid grid-cols-4 gap-3 pt-2 text-[10px]">
          <div className="border border-slate-600 p-2.5 min-h-[76px] flex flex-col justify-between">
            <div className="font-bold border-b border-slate-300 pb-1">تهیه‌کننده / ارزیاب FMEA</div>
            <div className="text-slate-700 mt-1">{assessment.preparerName}</div>
            <div className="text-[9px] text-slate-500 pt-3">نام، تاریخ و امضا:</div>
          </div>
          <div className="border border-slate-600 p-2.5 min-h-[76px] flex flex-col justify-between">
            <div className="font-bold border-b border-slate-300 pb-1">سرپرست / مسئول فرایند</div>
            <div className="text-slate-700 mt-1">{assessment.processOwnerName || '—'}</div>
            <div className="text-[9px] text-slate-500 pt-3">نام، تاریخ و امضا:</div>
          </div>
          <div className="border border-slate-600 p-2.5 min-h-[76px] flex flex-col justify-between">
            <div className="font-bold border-b border-slate-300 pb-1">بررسی‌کننده تخصصی HSE</div>
            <div className="text-slate-700 mt-1">
              {assessment.hseReviewedBy ? `${assessment.hseReviewedBy} (${assessment.hseReviewedAt})` : 'در انتظار بررسی'}
            </div>
            <div className="text-[9px] text-slate-500 pt-3">تأیید فنی و امضا:</div>
          </div>
          <div className="border border-slate-600 p-2.5 min-h-[76px] flex flex-col justify-between">
            <div className="font-bold border-b border-slate-300 pb-1">تأییدکننده نهایی / مدیریت HSE</div>
            <div className="text-slate-700 mt-1">
              {assessment.approvedBy
                ? `${assessment.approvedBy} (${assessment.approvedAt})`
                : assessment.finalApproverName}
            </div>
            <div className="text-[9px] text-slate-500 pt-3">مهر، تاریخ و امضای مدیریت:</div>
          </div>
        </div>
      </div>
    </div>
  );
};
