// ============================================================================
// Module Compliance Banner & Universal Inline Red Warning Components
// نمایش دستورالعمل‌های تاییدشده، پایش نواقص ماژول و هشدار قرمز تخلف از قوانین + یادآوری روش صحیح
// ============================================================================

import React, { useState } from 'react';
import {
  AlertOctagon,
  Archive,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Lightbulb,
  ShieldAlert,
  X
} from 'lucide-react';
import { SystemComplianceViolation } from '../../types';
import { ModuleComplianceReport, evaluateLiveFieldInput } from '../../services/systemGuideEngine';
import { getModuleTitleFa } from '../../data/systemGuideSeeds';
import { toPersianDigits } from '../../utils/persianDate';

interface ModuleComplianceBannerProps {
  moduleKey: string;
  report: ModuleComplianceReport;
  liveFieldViolations: SystemComplianceViolation[];
  onNavigate?: (moduleKey: string) => void;
  onDismissLiveViolation?: (id: string) => void;
}

export const ModuleComplianceBanner: React.FC<ModuleComplianceBannerProps> = ({
  moduleKey,
  report,
  liveFieldViolations,
  onNavigate,
  onDismissLiveViolation
}) => {
  const [showInstructions, setShowInstructions] = useState(false);
  const [showAllViolations, setShowAllViolations] = useState(true);

  const moduleTitle = getModuleTitleFa(moduleKey);
  const allViolations = [...liveFieldViolations, ...report.violations];
  const hasInstructions = report.issuedInstructions.length > 0 || report.approvedAttachments.length > 0;

  if (!hasInstructions && allViolations.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3 mt-6">
      {/* 1. Approved Issued Instructions Strip (ONLY verified_approved rules) */}
      {hasInstructions && (
        <div className="bg-white rounded-2xl border border-emerald-200 shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setShowInstructions(!showInstructions)}
            className="w-full px-4 py-3 bg-emerald-50/70 hover:bg-emerald-50 transition-colors flex items-center justify-between gap-3 text-right cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-emerald-950 flex flex-wrap items-center gap-2">
                  <span>دستورالعمل‌های لازم‌الاجرای صادره برای «{moduleTitle}»</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-600 text-white font-bold">
                    {toPersianDigits(report.issuedInstructions.length)} بند تاییدشده
                  </span>
                  {allViolations.length === 0 ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>منطبق با قوانین</span>
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-600 text-white font-bold flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" />
                      <span>{toPersianDigits(allViolations.length)} مورد مغایرت / هشدار قرمز</span>
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-emerald-800 truncate mt-0.5">
                  متصل به مخزن «مدیریت اسناد و مستندات» — صرفاً بر اساس اسناد معتبر و جدید تاییدشده توسط سیستم
                </div>
              </div>
            </div>

            <div className="text-emerald-800 shrink-0 flex items-center gap-1 text-[11px] font-bold">
              <span>{showInstructions ? 'بستن دستورالعمل' : 'مشاهده دستورالعمل‌ها'}</span>
              {showInstructions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          {showInstructions && (
            <div className="p-4 border-t border-emerald-100 space-y-3 bg-white">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {report.issuedInstructions.map((item, idx) => (
                  <div
                    key={`${item.entryId}_${idx}`}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        {item.entryTitle}
                      </span>
                      {item.referenceCode && (
                        <span className="text-[10px] font-mono text-slate-500">{item.referenceCode}</span>
                      )}
                    </div>
                    <div className="text-slate-800 font-medium leading-relaxed">{item.instruction}</div>
                  </div>
                ))}
              </div>

              {/* Approved Media Attachments (images, videos, files) */}
              {report.approvedAttachments.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-bold text-slate-700 mb-2">
                    مستندات، تصاویر و فیلم‌های آموزشی تاییدشده برای این بخش:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {report.approvedAttachments.map(({ entryId, attachment }) => (
                      <div key={`${entryId}_${attachment.id}`} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-1.5">
                        {attachment.mediaType === 'image' && attachment.dataUrl && (
                          <img
                            src={attachment.dataUrl}
                            alt={attachment.name}
                            className="w-full h-32 object-cover rounded-lg border border-slate-200"
                          />
                        )}
                        {attachment.mediaType === 'video' && attachment.dataUrl && (
                          <video src={attachment.dataUrl} controls className="w-full h-32 rounded-lg bg-black" />
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-bold text-slate-800 text-[11px] flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="truncate">{attachment.name}</span>
                          </span>
                          <a
                            href={attachment.dataUrl}
                            download={attachment.name}
                            className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-0.5 shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>دریافت</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {/* Direct Link to Unified Documents Repository */}
              {onNavigate && moduleKey !== 'mod-doc' && (
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500">
                    تمامی این بندها به‌صورت مستقیم از مخزن مرکزی اسناد و استانداردهای معتبر سامانه خوانده می‌شوند.
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('mod-doc')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-emerald-700 text-white font-bold transition-colors cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5 text-emerald-300" />
                    <span>مشاهده کامل در مدیریت اسناد و مستندات</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. Prominent RED Compliance Violations & Corrective Reminders */}
      {allViolations.length > 0 && (
        <div className="rounded-2xl border-2 border-rose-500 bg-rose-50 shadow-md overflow-hidden">
          <div className="px-4 py-3 bg-rose-600 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 shrink-0" />
              <div>
                <h3 className="text-xs sm:text-sm font-black">
                  هشدار قرمز: مغایرت با قوانین و دستورالعمل‌های مصوب «{moduleTitle}» ({toPersianDigits(allViolations.length)} مورد)
                </h3>
                <p className="text-[11px] text-rose-100">
                  سیستم بر اساس قوانین تاییدشده در راهنمای سیستم، موارد خلاف مقررات را شناسایی و روش صحیح را یادآوری می‌کند:
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAllViolations(!showAllViolations)}
              className="text-xs font-bold bg-rose-700 hover:bg-rose-800 px-2.5 py-1 rounded-lg shrink-0 cursor-pointer"
            >
              {showAllViolations ? 'بستن جزئیات' : 'نمایش هشدارها'}
            </button>
          </div>

          {showAllViolations && (
            <div className="p-3.5 space-y-2.5 max-h-80 overflow-y-auto">
              {allViolations.map(v => {
                const isLive = v.id.startsWith('live_');
                return (
                  <div
                    key={v.id}
                    className="p-3 rounded-xl bg-white border-2 border-rose-400 text-xs space-y-1.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black">
                          {isLive ? 'تخطی لحظه‌ای در فیلد' : 'نقص پرونده / رکورد'}
                        </span>
                        <span className="font-black text-rose-900">{v.fieldLabelFa}</span>
                        {v.recordLabel && (
                          <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                            {v.recordLabel}
                          </span>
                        )}
                        <span className="text-[11px] font-mono font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                          مقدار فعلی: {v.detectedValue}
                        </span>
                      </div>

                      {isLive && onDismissLiveViolation && (
                        <button
                          type="button"
                          onClick={() => onDismissLiveViolation(v.id)}
                          className="text-rose-400 hover:text-rose-700 p-0.5 cursor-pointer"
                          title="بستن اعلان"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="font-bold text-rose-700 leading-relaxed">{v.redWarningMessage}</div>

                    <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-1.5">
                      <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <div className="text-[11px] font-bold leading-relaxed">{v.correctReminder}</div>
                    </div>

                    <div className="text-[10px] text-slate-400">
                      مستند قانونی: {v.entryTitle} {v.referenceCode ? `(${v.referenceCode})` : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Reusable Inline Field Red Warning component to place directly inside any modal or form field.
 */
interface InlineFieldRuleAlertProps {
  moduleKey: string;
  fieldLabel: string;
  value: string | number | boolean;
  isCheckbox?: boolean;
}

export const InlineFieldRuleAlert: React.FC<InlineFieldRuleAlertProps> = ({
  moduleKey,
  fieldLabel,
  value,
  isCheckbox = false
}) => {
  const violations = evaluateLiveFieldInput(moduleKey, {
    label: fieldLabel,
    value: typeof value === 'boolean' ? '' : String(value ?? ''),
    isCheckbox,
    checked: typeof value === 'boolean' ? value : undefined
  });

  if (violations.length === 0) return null;

  return (
    <div className="mt-1.5 space-y-1.5">
      {violations.map(v => (
        <div
          key={v.ruleId}
          className="p-2.5 rounded-xl bg-rose-50 border-2 border-rose-500 text-[11px] space-y-1 shadow-xs"
          role="alert"
        >
          <div className="font-black text-rose-700 flex items-start gap-1.5">
            <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{v.redWarningMessage}</span>
          </div>
          <div className="text-emerald-900 bg-white/90 border border-emerald-200 rounded-lg px-2 py-1 font-bold flex items-start gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
            <span>{v.correctReminder}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Helper to extract human-readable label/descriptor for any DOM form element inside <main>.
 */
export function extractElementFieldMeta(el: HTMLElement): {
  label: string;
  name: string;
  placeholder: string;
  value: string;
  inputType: string;
  isCheckbox: boolean;
  checked?: boolean;
} | null {
  if (
    !(
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement
    )
  ) {
    return null;
  }

  // Skip hidden, file, or sidebar/panel search inputs
  const inputType = el instanceof HTMLInputElement ? el.type : el.tagName.toLowerCase();
  if (inputType === 'file' || inputType === 'hidden') return null;

  let labelText = el.getAttribute('aria-label') || el.getAttribute('data-field-label') || '';

  if (!labelText && el.id) {
    const forLabel = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (forLabel) labelText = forLabel.textContent?.trim() || '';
  }

  if (!labelText) {
    const parentLabel = el.closest('label');
    if (parentLabel) {
      labelText = parentLabel.textContent?.trim() || '';
    }
  }

  if (!labelText) {
    // Only check immediate parent container if it wraps a single input control (avoid grabbing distant section titles)
    const parent = el.parentElement;
    if (parent && parent.querySelectorAll('input,select,textarea').length <= 1) {
      const lbl = parent.querySelector('label');
      if (lbl && !lbl.contains(el)) {
        labelText = lbl.textContent?.trim() || '';
      }
    }
  }

  const placeholder = 'placeholder' in el ? (el.placeholder || '') : '';
  const name = el.name || '';
  const isCheckbox = el instanceof HTMLInputElement && el.type === 'checkbox';

  return {
    label: labelText || placeholder || name || 'فیلد ورودی',
    name,
    placeholder,
    value: el.value,
    inputType,
    isCheckbox,
    checked: el instanceof HTMLInputElement ? el.checked : undefined
  };
}
