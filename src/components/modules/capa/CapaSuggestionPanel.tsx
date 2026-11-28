// ============================================================================
// CapaSuggestionPanel: Grounded, Non-Auto-Approving Assistive HSE Suggestions
// دستیار پیشنهاددهی تکمیل اقدام اصلاحی (با قابلیت پذیرش، ویرایش یا رد و پرسش‌های روشن‌کننده)
// ============================================================================

import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  HelpCircle,
  Lightbulb,
  ShieldAlert,
  X
} from 'lucide-react';
import { CAPASuggestionBundle, CAPASuggestionOption } from '../../../types';
import { toPersianDigits } from '../../../utils/persianDate';

export interface CapaSuggestionApplyHandlers {
  onApplyImmediateContainment?: (text: string) => void;
  onApplyRootCause?: (text: string) => void;
  onApplyProposedAction?: (text: string) => void;
  onApplyOwnerAndUnit?: (ownerName: string, unitName: string) => void;
  onApplyDueDate?: (isoDate: string) => void;
  onApplyVerificationMethod?: (text: string) => void;
  onApplyEvidenceHint?: (text: string) => void;
}

interface CapaSuggestionPanelProps {
  bundle: CAPASuggestionBundle;
  handlers: CapaSuggestionApplyHandlers;
  onClose: () => void;
}

export const CapaSuggestionPanel: React.FC<CapaSuggestionPanelProps> = ({
  bundle,
  handlers,
  onClose
}) => {
  const [acceptedIds, setAcceptedIds] = useState<string[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const markAccepted = (id: string) => {
    setAcceptedIds(prev => (prev.includes(id) ? prev : [...prev, id]));
  };

  const markDismissed = (id: string) => {
    setDismissedIds(prev => (prev.includes(id) ? prev : [...prev, id]));
  };

  const renderOptionCard = (
    opt: CAPASuggestionOption,
    onAccept: () => void,
    acceptLabel = 'پذیرش و درج در فرم'
  ) => {
    if (dismissedIds.includes(opt.id)) return null;
    const accepted = acceptedIds.includes(opt.id);

    return (
      <div
        key={opt.id}
        className={`p-3 rounded-lg border text-xs space-y-2 transition-colors ${
          accepted
            ? 'bg-emerald-50/70 border-emerald-300'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="font-bold text-slate-900">{opt.title}</div>
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            {opt.controlTierFa && <span>{opt.controlTierFa}</span>}
            {opt.controlTierFa && opt.needsExpertApproval && <span aria-hidden="true">·</span>}
            {opt.needsExpertApproval && (
              <span className="text-amber-700 font-semibold">نیازمند تأیید کارشناس</span>
            )}
          </div>
        </div>

        <p className="text-slate-700 leading-relaxed">{opt.text}</p>

        <div className="text-[11px] text-slate-500 border-t border-slate-100 pt-1.5">
          <span className="font-semibold text-slate-600">دلیل پیشنهاد: </span>
          {opt.rationale}
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => markDismissed(opt.id)}
            className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px] font-semibold cursor-pointer"
          >
            رد پیشنهاد
          </button>
          <button
            type="button"
            onClick={() => {
              onAccept();
              markAccepted(opt.id);
            }}
            className={`px-3 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              accepted
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{accepted ? 'درج شد (قابل ویرایش در فرم)' : acceptLabel}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-4 text-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-indigo-200/70 pb-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 text-sm">
              پیشنهادهای کمکی تکمیل اقدام اصلاحی (بر پایه داده‌های همین رکورد)
            </h4>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
              {bundle.disclaimerFa}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 cursor-pointer shrink-0"
          title="بستن پنل پیشنهادها"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Insufficient Data Guard: Ask Clarifying Questions Instead of Guessing */}
      {!bundle.isDataSufficient && (
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 space-y-2.5">
          <div className="flex items-center gap-2 font-bold text-amber-950">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>داده کافی برای پیشنهاددهی دقیق ثبت نشده است</span>
          </div>
          <p className="text-amber-900 leading-relaxed">{bundle.insufficientDataReasonFa}</p>
          {bundle.clarifyingQuestions.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="font-bold text-slate-800 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span>سؤال‌های روشن‌کننده پیشنهادی:</span>
              </div>
              <ul className="list-disc pr-5 space-y-1 text-slate-800">
                {bundle.clarifyingQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Sufficient Data Suggestions */}
      {bundle.isDataSufficient && (
        <div className="space-y-4">
          {/* Clarifying Questions if any optional context is missing */}
          {bundle.clarifyingQuestions.length > 0 && (
            <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span>نکات تکمیلی برای افزایش دقت تحلیل کارشناس:</span>
              </div>
              <ul className="list-disc pr-5 text-[11px] text-slate-600 space-y-0.5">
                {bundle.clarifyingQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          )}

          {/* 1. Immediate Containment */}
          {bundle.immediateContainment && handlers.onApplyImmediateContainment && (
            <div className="space-y-1.5">
              <div className="font-bold text-slate-800">
                ۱. پیشنهاد اقدام فوری و مهار موقت خطر
              </div>
              {renderOptionCard(bundle.immediateContainment, () =>
                handlers.onApplyImmediateContainment?.(bundle.immediateContainment!.text)
              )}
            </div>
          )}

          {/* 2. Probable Root Causes */}
          {bundle.probableRootCauses.length > 0 && handlers.onApplyRootCause && (
            <div className="space-y-1.5">
              <div className="font-bold text-slate-800 flex items-center justify-between">
                <span>۲. علت‌های ریشه‌ای احتمالی (صرفاً فرضیه اولیه جهت بررسی میدانی)</span>
                <span className="text-[11px] font-normal text-amber-700">
                  علت قطعی پس از بررسی میدانی تأیید شود
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {bundle.probableRootCauses.map(rc =>
                  renderOptionCard(rc, () => handlers.onApplyRootCause?.(rc.text), 'درج در علت ریشه‌ای')
                )}
              </div>
            </div>
          )}

          {/* 3. Candidate Corrective Actions */}
          {bundle.proposedActions.length > 0 && handlers.onApplyProposedAction && (
            <div className="space-y-1.5">
              <div className="font-bold text-slate-800">
                ۳. گزینه‌های اقدام اصلاحی پیشنهادی (قابل انتخاب و ویرایش)
              </div>
              <div className="space-y-2">
                {bundle.proposedActions.map(act =>
                  renderOptionCard(
                    act,
                    () => handlers.onApplyProposedAction?.(act.text),
                    'درج به‌عنوان اقدام پیشنهادی'
                  )
                )}
              </div>
            </div>
          )}

          {/* 4. Suggested Owner/Unit & Risk-Based Due Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {bundle.suggestedOwner &&
              !dismissedIds.includes('sug_owner') &&
              handlers.onApplyOwnerAndUnit && (
                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">۴. مسئول و واحد پیشنهادی</span>
                    <span className="text-[11px] text-amber-700 font-semibold">
                      نیازمند تأیید مدیر
                    </span>
                  </div>
                  <div className="text-slate-800 font-semibold">
                    {bundle.suggestedOwner.ownerName} · {bundle.suggestedOwner.unitName}
                  </div>
                  <p className="text-[11px] text-slate-500">{bundle.suggestedOwner.rationale}</p>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => markDismissed('sug_owner')}
                      className="px-2.5 py-1 rounded border border-slate-200 text-slate-600 text-[11px] cursor-pointer"
                    >
                      رد
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handlers.onApplyOwnerAndUnit?.(
                          bundle.suggestedOwner!.ownerName,
                          bundle.suggestedOwner!.unitName
                        );
                        markAccepted('sug_owner');
                      }}
                      className={`px-3 py-1 rounded text-[11px] font-bold text-white cursor-pointer ${
                        acceptedIds.includes('sug_owner') ? 'bg-emerald-600' : 'bg-slate-900'
                      }`}
                    >
                      {acceptedIds.includes('sug_owner') ? 'اعمال شد' : 'پذیرش مسئول و واحد'}
                    </button>
                  </div>
                </div>
              )}

            {bundle.suggestedDueDate &&
              !dismissedIds.includes('sug_due') &&
              handlers.onApplyDueDate && (
                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">۵. مهلت پیشنهادی متناسب با ریسک</span>
                    <span className="text-[11px] text-amber-700 font-semibold">
                      نیازمند تأیید
                    </span>
                  </div>
                  <div className="font-mono font-bold text-slate-900 tabular-nums">
                    {bundle.suggestedDueDate.isoDate} ({toPersianDigits(bundle.suggestedDueDate.daysFromNow)} روز آینده)
                  </div>
                  <p className="text-[11px] text-slate-500">{bundle.suggestedDueDate.rationale}</p>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => markDismissed('sug_due')}
                      className="px-2.5 py-1 rounded border border-slate-200 text-slate-600 text-[11px] cursor-pointer"
                    >
                      رد
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handlers.onApplyDueDate?.(bundle.suggestedDueDate!.isoDate);
                        markAccepted('sug_due');
                      }}
                      className={`px-3 py-1 rounded text-[11px] font-bold text-white cursor-pointer ${
                        acceptedIds.includes('sug_due') ? 'bg-emerald-600' : 'bg-slate-900'
                      }`}
                    >
                      {acceptedIds.includes('sug_due') ? 'اعمال شد' : 'تنظیم مهلت پیشنهادی'}
                    </button>
                  </div>
                </div>
              )}
          </div>

          {/* 5. Required Evidences & Verification Method */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {bundle.requiredEvidences.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-bold text-slate-800">۶. شواهد لازم برای اثبات اجرا</div>
                <div className="space-y-2">
                  {bundle.requiredEvidences.map(ev =>
                    renderOptionCard(
                      ev,
                      () => handlers.onApplyEvidenceHint?.(`${ev.title}: ${ev.text}`),
                      'درج در یادداشت شواهد مورد نیاز'
                    )
                  )}
                </div>
              </div>
            )}

            {bundle.verificationMethod && handlers.onApplyVerificationMethod && (
              <div className="space-y-1.5">
                <div className="font-bold text-slate-800">۷. روش پیشنهادی راستی‌آزمایی اثربخشی</div>
                {renderOptionCard(
                  bundle.verificationMethod,
                  () => handlers.onApplyVerificationMethod?.(bundle.verificationMethod!.text),
                  'درج در روش راستی‌آزمایی'
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Safety Notice Footer */}
      <div className="flex items-center gap-2 text-[11px] text-slate-600 pt-2 border-t border-indigo-200/70">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          پیشنهادهای ایمنی صرفاً جنبه کمکی دارند و پس از درج در فرم، کاربر می‌تواند متن را ویرایش کند؛ ثبت نهایی، تأیید و بستن صرفاً با اقدام صریح نقش مجاز انجام می‌شود.
        </span>
      </div>
    </div>
  );
};
