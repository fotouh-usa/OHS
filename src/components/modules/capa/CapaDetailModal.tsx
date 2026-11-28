// ============================================================================
// CapaDetailModal: Complete 7-Stage CAPA Dossier, RCA, Evidence, Verification,
// Closure Gate (with RBAC Exception Protocol), Broken-Link Guard & Audit Trail
// پرونده کامل اقدام اصلاحی و پیشگیرانه از ایجاد تا راستی‌آزمایی و بستن
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpLeft,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  GitCommit,
  History,
  Lightbulb,
  Link2Off,
  Lock,
  Paperclip,
  Save,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X
} from 'lucide-react';
import { db } from '../../../services/storage';
import {
  CAPA_MAIN_STAGES,
  checkSourceRecordIntegrity,
  generateCapaSuggestions,
  getCapaPermissions,
  getEffectivenessLabelFa,
  getRiskLabelFa,
  getSourceLabelFa,
  getStageMeta,
  isCapaOverdue,
  resolveCapaWorkflowStage
} from '../../../services/capaEngine';
import {
  CAPAAttachment,
  CAPAEffectivenessResult,
  CAPAItem,
  CAPASuggestionBundle,
  CAPAWorkflowStage,
  UserProfile
} from '../../../types';
import { toPersianDigits } from '../../../utils/persianDate';
import { CapaSuggestionPanel } from './CapaSuggestionPanel';

interface CapaDetailModalProps {
  capa: CAPAItem;
  currentUser: UserProfile;
  onClose: () => void;
  onUpdated: (updated: CAPAItem) => void;
  onNavigateToSource?: (moduleKey: string) => void;
}

type DetailTab = 'analysis' | 'plan_approval' | 'execution' | 'verification' | 'history';

export const CapaDetailModal: React.FC<CapaDetailModalProps> = ({
  capa,
  currentUser,
  onClose,
  onUpdated,
  onNavigateToSource
}) => {
  const perms = useMemo(() => getCapaPermissions(currentUser), [currentUser]);
  const currentStage = resolveCapaWorkflowStage(capa);
  const stageMeta = getStageMeta(currentStage);
  const overdue = isCapaOverdue(capa);
  const integrity = useMemo(() => checkSourceRecordIntegrity(capa), [capa]);

  const isMedicalMasked =
    Boolean(capa.sourceRef?.isConfidentialMedical) && !perms.canViewConfidentialMedical;

  const [activeTab, setActiveTab] = useState<DetailTab>('analysis');
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [suggestionBundle, setSuggestionBundle] = useState<CAPASuggestionBundle | null>(null);

  // Editable Analysis & RCA state
  const [immediateContainment, setImmediateContainment] = useState(capa.immediateContainment || '');
  const [rootCauseMethod, setRootCauseMethod] = useState<NonNullable<CAPAItem['rootCauseMethod']>>(
    capa.rootCauseMethod || '5why'
  );
  const [rootCauseSummary, setRootCauseSummary] = useState(capa.rootCauseSummary || '');
  const [whys, setWhys] = useState<string[]>(
    capa.rootCauses5Why && capa.rootCauses5Why.length > 0
      ? [...capa.rootCauses5Why, '', '', '', ''].slice(0, 5)
      : ['', '', '', '', '']
  );
  const [fishbone, setFishbone] = useState(
    capa.rootCauseFishbone || {
      people: '',
      machine: '',
      method: '',
      material: '',
      environment: ''
    }
  );

  // Plan & Approval state
  const [proposedAction, setProposedAction] = useState(capa.proposedAction || capa.description || '');
  const [approvedFinalAction, setApprovedFinalAction] = useState(
    capa.approvedFinalAction || capa.proposedAction || capa.description || ''
  );
  const [assignedToName, setAssignedToName] = useState(capa.assignedToName);
  const [assignedUnit, setAssignedUnit] = useState(capa.assignedUnit || '');
  const [dueDate, setDueDate] = useState(capa.dueDate);
  const [estimatedResourcesOrCost, setEstimatedResourcesOrCost] = useState(
    capa.estimatedResourcesOrCost || ''
  );
  const [stageNote, setStageNote] = useState('');

  // Execution & Evidence state
  const [completionPct, setCompletionPct] = useState(capa.completionPercentage);
  const [executionSummary, setExecutionSummary] = useState(capa.executionSummary || '');
  const [evidences, setEvidences] = useState<CAPAAttachment[]>(capa.implementationEvidences || []);
  const [evidenceNote, setEvidenceNote] = useState('');

  // Verification & Closure state
  const [effectivenessResult, setEffectivenessResult] = useState<CAPAEffectivenessResult>(
    capa.effectivenessResult || 'pending'
  );
  const [verificationMethod, setVerificationMethod] = useState(capa.verificationMethod || '');
  const [verificationNotes, setVerificationNotes] = useState(capa.verificationNotes || '');
  const [useClosureException, setUseClosureException] = useState(false);
  const [closureExceptionReason, setClosureExceptionReason] = useState('');

  const showOk = (text: string) => setFeedbackMsg({ type: 'ok', text });
  const showErr = (text: string) => setFeedbackMsg({ type: 'err', text });

  const handleSaveAnalysis = () => {
    if (!perms.canEditDetails) {
      showErr('نقش کاربری شما مجوز ویرایش تحلیل علت ریشه‌ای را ندارد.');
      return;
    }
    const cleanWhys = whys.map(w => w.trim()).filter(Boolean);
    const updated = db.updateCAPA(
      capa.id,
      {
        immediateContainment: immediateContainment.trim() || undefined,
        rootCauseMethod,
        rootCauseSummary: rootCauseSummary.trim() || undefined,
        rootCauses5Why: cleanWhys.length > 0 ? cleanWhys : undefined,
        rootCauseFishbone:
          rootCauseMethod === 'fishbone' || rootCauseMethod === 'both' ? fishbone : undefined
      },
      {
        actionType: 'updated',
        fieldChanged: 'مهار فوری و تحلیل علت ریشه‌ای',
        note: `به‌روزرسانی مهار فوری و تحلیل علت ریشه‌ای (${rootCauseMethod})`
      }
    );
    if (updated) {
      onUpdated(updated);
      showOk('تحلیل علت ریشه‌ای و اقدام مهار فوری ذخیره و در تاریخچه ثبت شد.');
    }
  };

  const handleSavePlan = () => {
    if (!perms.canEditDetails) {
      showErr('نقش کاربری شما مجوز ویرایش برنامه اقدام را ندارد.');
      return;
    }
    const updated = db.updateCAPA(
      capa.id,
      {
        proposedAction: proposedAction.trim(),
        approvedFinalAction: approvedFinalAction.trim() || undefined,
        description: approvedFinalAction.trim() || proposedAction.trim() || capa.description,
        assignedToName: assignedToName.trim() || capa.assignedToName,
        assignedUnit: assignedUnit.trim() || undefined,
        dueDate,
        estimatedResourcesOrCost: estimatedResourcesOrCost.trim() || undefined
      },
      {
        actionType: 'updated',
        fieldChanged: 'برنامه اقدام و منابع',
        note: 'به‌روزرسانی شرح اقدام اصلاحی، مسئول، مهلت یا منابع مورد نیاز'
      }
    );
    if (updated) {
      onUpdated(updated);
      showOk('تغییرات برنامه اقدام ذخیره شد و تغییر مسئول/مهلت در تاریخچه ممیزی ثبت گردید.');
    }
  };

  const handleTransition = (nextStage: CAPAWorkflowStage, customNote?: string) => {
    setFeedbackMsg(null);

    if (nextStage === 'in_progress' && currentStage === 'pending_approval' && !perms.canApproveAction) {
      showErr('تأیید نهایی اقدام اصلاحی صرفاً توسط مدیر HSE، مهندس بهداشت حرفه‌ای یا مدیر مجاز امکان‌پذیر است.');
      return;
    }
    if (nextStage === 'closed' && !perms.canVerifyAndClose) {
      showErr('راستی‌آزمایی اثربخشی و بستن اقدام اصلاحی صرفاً توسط نقش‌های مجاز تأییدکننده امکان‌پذیر است.');
      return;
    }
    if (nextStage === 'closed' && useClosureException && !perms.canCloseWithException) {
      showErr('ثبت استثنای بستن بدون شواهد کامل فقط برای مدیر HSE، مدیر کارخانه، مدیرعامل یا مدیر سیستم مجاز است.');
      return;
    }

    const res = db.transitionCAPAStage(capa.id, nextStage, {
      note: customNote || stageNote.trim() || undefined,
      approvedFinalAction: approvedFinalAction.trim() || undefined,
      executionSummary: executionSummary.trim() || undefined,
      effectivenessResult,
      verificationMethod: verificationMethod.trim() || undefined,
      verificationNotes: verificationNotes.trim() || undefined,
      completionPercentage: nextStage === 'closed' ? 100 : completionPct,
      closureException:
        nextStage === 'closed' && useClosureException
          ? {
              isException: true,
              reason: closureExceptionReason.trim(),
              approvedByName: currentUser.name,
              approvedByRole: currentUser.role,
              approvedAt: new Date().toLocaleString('fa-IR')
            }
          : undefined
    });

    if (!res.ok) {
      showErr(res.errorFa || 'تغییر وضعیت با خطا مواجه شد.');
      return;
    }
    if (res.item) {
      setStageNote('');
      onUpdated(res.item);
      showOk(`وضعیت اقدام به «${getStageMeta(nextStage).labelFa}» تغییر یافت و در تاریخچه ممیزی ثبت شد.`);
    }
  };

  const handleUploadEvidence = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!perms.canSubmitExecution) {
      showErr('نقش کاربری شما مجوز بارگذاری شواهد اجرا را ندارد.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const att: CAPAAttachment = {
        id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        name: file.name,
        type: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        note: evidenceNote.trim() || undefined,
        uploadedBy: currentUser.name,
        uploadedAt: new Date().toLocaleString('fa-IR')
      };
      const nextEvs = [att, ...evidences];
      setEvidences(nextEvs);
      setEvidenceNote('');
      const updated = db.updateCAPA(
        capa.id,
        {
          implementationEvidences: nextEvs,
          executionSummary: executionSummary.trim() || capa.executionSummary,
          completionPercentage: completionPct
        },
        {
          actionType: 'evidence_added',
          fieldChanged: 'شواهد اجرا',
          note: `بارگذاری مدرک شواهد اجرای اقدام: ${att.name}`
        }
      );
      if (updated) {
        onUpdated(updated);
        showOk(`مدرک شواهد «${att.name}» با موفقیت ثبت شد.`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveExecutionProgress = () => {
    if (!perms.canSubmitExecution) {
      showErr('نقش کاربری شما مجوز ثبت پیشرفت اجرا را ندارد.');
      return;
    }
    const updated = db.updateCAPA(
      capa.id,
      {
        completionPercentage: completionPct,
        executionSummary: executionSummary.trim(),
        implementedByName: currentUser.name,
        implementedAt: new Date().toLocaleDateString('fa-IR')
      },
      {
        actionType: 'updated',
        fieldChanged: 'پیشرفت اجرا',
        newValue: `${completionPct}%`,
        note: `ثبت پیشرفت اجرای اقدام (${completionPct}٪) توسط ${currentUser.name}`
      }
    );
    if (updated) {
      onUpdated(updated);
      showOk('گزارش پیشرفت اجرا ذخیره شد.');
    }
  };

  const handleRequestSuggestions = () => {
    const bundle = generateCapaSuggestions(
      {
        sourceType: capa.origin,
        title: capa.title,
        deficiencyDescription: capa.deficiencyDescription || capa.description,
        locationOrUnit: capa.locationOrUnit,
        equipmentName: capa.equipmentName,
        riskLevel: capa.riskLevel || capa.priority,
        existingRootCause: rootCauseSummary || whys[0],
        isConfidentialMedical: capa.sourceRef?.isConfidentialMedical
      },
      currentUser
    );
    setSuggestionBundle(bundle);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-start justify-between gap-3 shrink-0">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                {capa.code}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-semibold text-slate-600">{getSourceLabelFa(capa.origin)}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span
                className={`font-bold ${
                  currentStage === 'closed'
                    ? 'text-emerald-700'
                    : overdue
                    ? 'text-rose-700'
                    : 'text-amber-700'
                }`}
              >
                {stageMeta.labelFa}
                {overdue ? ' (سررسیدگذشته)' : ''}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-600">
                اولویت: <strong>{getRiskLabelFa(capa.priority)}</strong>
              </span>
            </div>
            <h3 className="font-extrabold text-slate-900 text-base leading-snug">{capa.title}</h3>
            <div className="text-[11px] text-slate-500">
              محل/واحد: {capa.locationOrUnit || 'ثبت نشده'} · مسئول اجرا: {capa.assignedToName} · مهلت:{' '}
              <span className="font-mono tabular-nums">{capa.dueDate}</span> · ثبت‌کننده:{' '}
              {capa.createdByName || 'سیستم'}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 7-Stage Workflow Stepper */}
        <div className="px-5 py-3 border-b border-slate-200 bg-white overflow-x-auto shrink-0">
          <div className="flex items-center gap-1.5 min-w-[680px]">
            {CAPA_MAIN_STAGES.map((st, idx) => {
              const isCurrent = currentStage === st.key;
              const isDone =
                !stageMeta.isException && stageMeta.stepOrder > st.stepOrder;
              return (
                <React.Fragment key={st.key}>
                  <div
                    className={`flex-1 px-2.5 py-1.5 rounded-lg border text-center text-[11px] font-bold whitespace-nowrap transition-colors ${
                      isCurrent
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : isDone
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {toPersianDigits(idx + 1)}. {st.shortLabelFa}
                  </div>
                  {idx < CAPA_MAIN_STAGES.length - 1 && (
                    <span className="text-slate-300 text-xs shrink-0">←</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
          {stageMeta.isException && (
            <div className="mt-2 text-xs font-bold text-amber-800">
              وضعیت ویژه فعلی: {stageMeta.labelFa}
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 border-b border-slate-200 bg-white flex items-center gap-1 overflow-x-auto shrink-0 text-xs font-bold">
          {(
            [
              { id: 'analysis', label: '۱. نقص، مهار فوری و علت ریشه‌ای', icon: GitCommit },
              { id: 'plan_approval', label: '۲. اقدام اصلاحی، منابع و تأیید', icon: ClipboardCheck },
              { id: 'execution', label: `۳. اجرا و شواهد (${toPersianDigits(evidences.length)})`, icon: FileCheck2 },
              { id: 'verification', label: '۴. راستی‌آزمایی اثربخشی و بستن', icon: ShieldCheck },
              { id: 'history', label: `۵. تاریخچه ممیزی (${toPersianDigits(capa.history?.length || 0)})`, icon: History }
            ] as const
          ).map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? 'border-emerald-600 text-emerald-700'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Source Traceability & Broken Link Guard */}
          {capa.sourceRef && (
            <div
              className={`p-3.5 rounded-lg border flex flex-wrap items-center justify-between gap-3 ${
                integrity.isIntact
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-rose-50 border-rose-300'
              }`}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  {!integrity.isIntact && <Link2Off className="w-4 h-4 text-rose-600 shrink-0" />}
                  <span>
                    رکورد مبدأ: {capa.sourceRef.sourceModuleLabelFa} ({capa.sourceRef.sourceRecordCode})
                  </span>
                </div>
                {integrity.isIntact ? (
                  <div className="text-[11px] text-slate-600">
                    {capa.sourceRef.sourceRecordTitle}
                    {capa.sourceRef.duplicateOverrideReason && (
                      <span className="text-amber-800 font-semibold">
                        {' '}
                        · دلیل ثبت اقدام تکمیلی: {capa.sourceRef.duplicateOverrideReason}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] font-bold text-rose-800">{integrity.warningFa}</div>
                )}
              </div>

              {integrity.isIntact && onNavigateToSource && (
                <button
                  type="button"
                  onClick={() => onNavigateToSource(capa.sourceRef!.sourceModuleKey)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>بازگشت به رکورد مبدأ</span>
                  <ArrowUpLeft className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Medical Confidentiality Notice */}
          {isMedicalMasked && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                این اقدام مرتبط با واحد طب کار است. مطابق سیاست محرمانگی پرونده‌های سلامت، تنها اطلاعات اداری و محیطی لازم برای پیگیری نمایش داده می‌شود و جزئیات بالینی در دسترس نقش فعلی نیست.
              </span>
            </div>
          )}

          {/* Inline Feedback Message */}
          {feedbackMsg && (
            <div
              className={`p-3 rounded-lg border font-bold flex items-center justify-between gap-2 ${
                feedbackMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2">
                {feedbackMsg.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{feedbackMsg.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackMsg(null)}
                className="text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* TAB 1: DEFICIENCY + CONTAINMENT + RCA + SUGGESTIONS */}
          {activeTab === 'analysis' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">شرح نقص و تحلیل علت ریشه‌ای</span>
                <button
                  type="button"
                  onClick={handleRequestSuggestions}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>دریافت پیشنهاد برای تکمیل اقدام</span>
                </button>
              </div>

              {suggestionBundle && (
                <CapaSuggestionPanel
                  bundle={suggestionBundle}
                  onClose={() => setSuggestionBundle(null)}
                  handlers={{
                    onApplyImmediateContainment: text => setImmediateContainment(text),
                    onApplyRootCause: text => {
                      setRootCauseSummary(prev => (prev ? `${prev}\n${text}` : text));
                      setWhys(prev => (prev[0] ? prev : [text, ...prev.slice(1)]));
                    },
                    onApplyProposedAction: text => {
                      setProposedAction(prev => (prev ? `${prev}\n- ${text}` : text));
                      showOk('پیشنهاد در بخش «اقدام اصلاحی پیشنهادی» (تب ۲) درج شد.');
                    },
                    onApplyOwnerAndUnit: (o, u) => {
                      setAssignedToName(o);
                      setAssignedUnit(u);
                      showOk('مسئول و واحد پیشنهادی در تب ۲ درج شد.');
                    },
                    onApplyDueDate: iso => {
                      setDueDate(iso);
                      showOk('مهلت پیشنهادی در تب ۲ تنظیم شد.');
                    },
                    onApplyVerificationMethod: text => {
                      setVerificationMethod(text);
                      showOk('روش راستی‌آزمایی پیشنهادی در تب ۴ درج شد.');
                    }
                  }}
                />
              )}

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-700">شرح دقیق نقص یا عدم انطباق:</div>
                <p className="text-slate-800 leading-relaxed">
                  {capa.deficiencyDescription || capa.description}
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  اقدام فوری / مهار موقت خطر (Containment)
                </label>
                <textarea
                  rows={2}
                  disabled={!perms.canEditDetails}
                  value={immediateContainment}
                  onChange={e => setImmediateContainment(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                />
              </div>

              <div className="p-4 rounded-lg border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">تحلیل علت ریشه‌ای (Root Cause Analysis)</span>
                  <select
                    disabled={!perms.canEditDetails}
                    value={rootCauseMethod}
                    onChange={e => setRootCauseMethod(e.target.value as any)}
                    className="px-2.5 py-1 rounded border border-slate-200 bg-white text-[11px] font-semibold"
                  >
                    <option value="5why">روش ۵ چرا (5-Why)</option>
                    <option value="fishbone">نمودار استخوان ماهی (Ishikawa)</option>
                    <option value="both">ترکیبی (5-Why + استخوان ماهی)</option>
                    <option value="none">ثبت خلاصه متنی</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    جمع‌بندی علت ریشه‌ای نهایی
                  </label>
                  <textarea
                    rows={2}
                    disabled={!perms.canEditDetails}
                    value={rootCauseSummary}
                    onChange={e => setRootCauseSummary(e.target.value)}
                    placeholder="علت ریشه‌ای اثبات‌شده پس از بررسی میدانی..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                  />
                </div>

                {(rootCauseMethod === '5why' || rootCauseMethod === 'both') && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-slate-700">مراحل ۵ چرا (5-Why):</div>
                    {whys.map((w, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="w-14 text-[11px] font-bold text-slate-500 shrink-0">
                          چرای {toPersianDigits(idx + 1)}:
                        </span>
                        <input
                          type="text"
                          disabled={!perms.canEditDetails}
                          value={w}
                          onChange={e => {
                            const next = [...whys];
                            next[idx] = e.target.value;
                            setWhys(next);
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded border border-slate-200 disabled:bg-slate-50"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {(rootCauseMethod === 'fishbone' || rootCauseMethod === 'both') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
                    {(
                      [
                        { key: 'people', label: 'عامل انسانی (People)' },
                        { key: 'machine', label: 'تجهیزات و ماشین (Machine)' },
                        { key: 'method', label: 'روش کار و دستورالعمل (Method)' },
                        { key: 'material', label: 'مواد و قطعات (Material)' },
                        { key: 'environment', label: 'محیط کار (Environment)' }
                      ] as const
                    ).map(item => (
                      <div key={item.key}>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          {item.label}
                        </label>
                        <input
                          type="text"
                          disabled={!perms.canEditDetails}
                          value={fishbone[item.key]}
                          onChange={e =>
                            setFishbone(prev => ({ ...prev, [item.key]: e.target.value }))
                          }
                          className="w-full px-2.5 py-1.5 rounded border border-slate-200 disabled:bg-slate-50"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {perms.canEditDetails && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap gap-2">
                      {currentStage === 'new' && (
                        <button
                          type="button"
                          onClick={() => handleTransition('under_review', 'شروع بررسی اولیه پرونده')}
                          className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer"
                        >
                          انتقال به «در حال بررسی»
                        </button>
                      )}
                      {(currentStage === 'new' || currentStage === 'under_review' || currentStage === 'needs_revision') && (
                        <button
                          type="button"
                          onClick={() => handleTransition('root_cause_analysis', 'ورود به مرحله تحلیل علت ریشه‌ای')}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                        >
                          انتقال به «تعیین علت ریشه‌ای»
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveAnalysis}
                      className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>ذخیره تحلیل علت ریشه‌ای</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ACTION PLAN, RESOURCES & APPROVAL */}
          {activeTab === 'plan_approval' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    اقدام اصلاحی پیشنهادی
                  </label>
                  <textarea
                    rows={3}
                    disabled={!perms.canEditDetails}
                    value={proposedAction}
                    onChange={e => setProposedAction(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    اقدام اصلاحی نهاییِ تأییدشده
                  </label>
                  <textarea
                    rows={3}
                    disabled={!perms.canApproveAction}
                    value={approvedFinalAction}
                    onChange={e => setApprovedFinalAction(e.target.value)}
                    placeholder="پس از بررسی و تأیید مسئول مجاز، اقدام نهایی ابلاغی در این فیلد ثبت می‌شود..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">مسئول اجرا</label>
                  <input
                    type="text"
                    disabled={!perms.canEditDetails}
                    value={assignedToName}
                    onChange={e => setAssignedToName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">واحد مسئول</label>
                  <input
                    type="text"
                    disabled={!perms.canEditDetails}
                    value={assignedUnit}
                    onChange={e => setAssignedUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">مهلت انجام</label>
                  <input
                    type="date"
                    disabled={!perms.canEditDetails}
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-center disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">منابع یا هزینه مورد نیاز</label>
                  <input
                    type="text"
                    disabled={!perms.canEditDetails}
                    value={estimatedResourcesOrCost}
                    onChange={e => setEstimatedResourcesOrCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                  />
                </div>
              </div>

              {capa.approvedByName && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                  تأییدکننده اقدام: <strong>{capa.approvedByName}</strong> · تاریخ تأیید:{' '}
                  <span className="font-mono">{capa.approvedAt}</span>
                </div>
              )}

              {/* Workflow Approval Controls */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-slate-900">کنترل گردش‌کار و تأیید اقدام</div>
                <input
                  type="text"
                  value={stageNote}
                  onChange={e => setStageNote(e.target.value)}
                  placeholder="توضیح یا دستور ممیزی هنگام تغییر وضعیت (ثبت در تاریخچه)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    {perms.canEditDetails && currentStage !== 'pending_approval' && currentStage !== 'closed' && (
                      <button
                        type="button"
                        onClick={() => handleTransition('pending_approval')}
                        className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                      >
                        ارسال به «در انتظار تأیید اقدام»
                      </button>
                    )}
                    {perms.canApproveAction && currentStage !== 'closed' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleTransition('in_progress')}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                        >
                          تأیید نهایی و ابلاغ جهت اجرا
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTransition('needs_revision')}
                          className="px-3 py-1.5 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold cursor-pointer"
                        >
                          بازگشت جهت اصلاح
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTransition('on_hold')}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold cursor-pointer"
                        >
                          توقف موقت
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTransition('rejected')}
                          className="px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold cursor-pointer"
                        >
                          رد اقدام
                        </button>
                      </>
                    )}
                  </div>

                  {perms.canEditDetails && (
                    <button
                      type="button"
                      onClick={handleSavePlan}
                      className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>ذخیره تغییرات برنامه</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EXECUTION & EVIDENCE */}
          {activeTab === 'execution' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">درصد پیشرفت فیزیکی اجرا</span>
                  <span className="font-mono font-extrabold text-emerald-700 tabular-nums">
                    ٪{toPersianDigits(completionPct)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  disabled={!perms.canSubmitExecution || currentStage === 'closed'}
                  value={completionPct}
                  onChange={e => setCompletionPct(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    گزارش انجام اقدام توسط مجری
                  </label>
                  <textarea
                    rows={3}
                    disabled={!perms.canSubmitExecution || currentStage === 'closed'}
                    value={executionSummary}
                    onChange={e => setExecutionSummary(e.target.value)}
                    placeholder="شرح دقیق کار انجام‌شده، قطعات تعویض‌شده یا اصلاحات اجراشده..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                  />
                </div>
                {capa.implementedByName && (
                  <div className="text-[11px] text-slate-600">
                    آخرین ثبت توسط انجام‌دهنده: <strong>{capa.implementedByName}</strong> در تاریخ{' '}
                    <span className="font-mono">{capa.implementedAt}</span>
                  </div>
                )}
              </div>

              {/* Evidence Upload */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-slate-900">
                  شواهد اجرای اقدام (عکس قبل/بعد، گزارش فنی، فاکتور یا فرم تست — الزامی پیش از بستن)
                </div>

                {perms.canSubmitExecution && currentStage !== 'closed' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={evidenceNote}
                      onChange={e => setEvidenceNote(e.target.value)}
                      placeholder="توضیح مختصر مدرک شواهد پیش از بارگذاری..."
                      className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                    <label className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>بارگذاری شواهد اجرا</span>
                      <input
                        type="file"
                        accept="image/*,.pdf,.doc,.docx,.xlsx"
                        onChange={handleUploadEvidence}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                {evidences.length === 0 ? (
                  <div className="p-3 rounded-lg bg-white border border-dashed border-slate-300 text-slate-500 text-center">
                    هنوز مدرک شواهدی برای اجرا بارگذاری نشده است.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {evidences.map(ev => (
                      <div
                        key={ev.id}
                        className="p-3 rounded-lg bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Paperclip className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{ev.name}</div>
                            <div className="text-[11px] text-slate-500">
                              {ev.note ? `${ev.note} · ` : ''}
                              ثبت‌کننده: {ev.uploadedBy} · {ev.uploadedAt}
                            </div>
                          </div>
                        </div>
                        {ev.dataUrl && ev.type.startsWith('image/') && (
                          <img
                            src={ev.dataUrl}
                            alt={ev.name}
                            referrerPolicy="no-referrer"
                            className="w-16 h-12 object-cover rounded border border-slate-200"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {perms.canSubmitExecution && currentStage !== 'closed' && (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleSaveExecutionProgress}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-800 font-bold hover:bg-slate-50 cursor-pointer"
                  >
                    ذخیره گزارش پیشرفت
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleTransition(
                        'pending_verification',
                        'تکمیل اجرا و ارسال پرونده به مرحله راستی‌آزمایی اثربخشی'
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold cursor-pointer"
                  >
                    ارسال جهت راستی‌آزمایی اثربخشی
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: EFFECTIVENESS VERIFICATION & CLOSURE GATE */}
          {activeTab === 'verification' && (
            <div className="space-y-4">
              {/* Gate Checklist */}
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2 font-bold">
                  {evidences.length > 0 || executionSummary.trim() ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span
                    className={
                      evidences.length > 0 || executionSummary.trim()
                        ? 'text-emerald-800'
                        : 'text-rose-800'
                    }
                  >
                    شرط ۱: ثبت شواهد اجرای اقدام ({toPersianDigits(evidences.length)} فایل)
                  </span>
                </div>
                <div className="flex items-center gap-2 font-bold">
                  {effectivenessResult !== 'pending' &&
                  effectivenessResult !== 'ineffective' &&
                  verificationNotes.trim().length >= 5 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span
                    className={
                      effectivenessResult !== 'pending' &&
                      effectivenessResult !== 'ineffective' &&
                      verificationNotes.trim().length >= 5
                        ? 'text-emerald-800'
                        : 'text-rose-800'
                    }
                  >
                    شرط ۲: تأیید نتیجه راستی‌آزمایی اثربخشی
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    نتیجه راستی‌آزمایی اثربخشی
                  </label>
                  <select
                    disabled={!perms.canVerifyAndClose || currentStage === 'closed'}
                    value={effectivenessResult}
                    onChange={e =>
                      setEffectivenessResult(e.target.value as CAPAEffectivenessResult)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white disabled:bg-slate-50"
                  >
                    <option value="pending">در انتظار راستی‌آزمایی</option>
                    <option value="effective">اثربخش (نقص کاملاً برطرف و تکرار کنترل شد)</option>
                    <option value="partially_effective">اثربخشی نسبی (قابل قبول با پایش دوره‌ای)</option>
                    <option value="ineffective">غیراثربخش (نیازمند بازگشت و اصلاح مجدد)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    روش راستی‌آزمایی انجام‌شده
                  </label>
                  <input
                    type="text"
                    disabled={!perms.canVerifyAndClose || currentStage === 'closed'}
                    value={verificationMethod}
                    onChange={e => setVerificationMethod(e.target.value)}
                    placeholder="بازدید میدانی، اندازه‌گیری مجدد، آزمون عملکرد..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  گزارش و مستندات راستی‌آزمایی اثربخشی
                </label>
                <textarea
                  rows={3}
                  disabled={!perms.canVerifyAndClose || currentStage === 'closed'}
                  value={verificationNotes}
                  onChange={e => setVerificationNotes(e.target.value)}
                  placeholder="شرح نتایج ممیزی اثربخشی، مقادیر اندازه‌گیری پس از اصلاح و تأیید نهایی کارشناس..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 disabled:bg-slate-50"
                />
              </div>

              {capa.verifiedByName && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                  تأییدکننده نهایی: <strong>{capa.verifiedByName}</strong> · تاریخ تأیید:{' '}
                  <span className="font-mono">{capa.verifiedAt}</span> · نتیجه:{' '}
                  <strong>{getEffectivenessLabelFa(capa.effectivenessResult)}</strong>
                </div>
              )}

              {capa.closureException?.isException && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-950">
                  <strong>بسته‌شده با استثنای مجاز:</strong> {capa.closureException.reason} (تأییدکننده:{' '}
                  {capa.closureException.approvedByName} در {capa.closureException.approvedAt})
                </div>
              )}

              {/* Controlled Exception Option (Authorized Management Only) */}
              {perms.canCloseWithException && currentStage !== 'closed' && (
                <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 space-y-2">
                  <label className="flex items-center gap-2 font-bold text-amber-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useClosureException}
                      onChange={e => setUseClosureException(e.target.checked)}
                      className="rounded text-amber-600"
                    />
                    <span>
                      بستن استثنایی اقدام بدون تکمیل کامل شواهد/راستی‌آزمایی (ویژه سطح دسترسی مجاز — ثبت در تاریخچه ممیزی)
                    </span>
                  </label>
                  {useClosureException && (
                    <textarea
                      rows={2}
                      value={closureExceptionReason}
                      onChange={e => setClosureExceptionReason(e.target.value)}
                      placeholder="دلیل رسمی و مستند استفاده از استثنای سازمانی را بنویسید (حداقل ۱۰ کاراکتر)..."
                      className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white"
                    />
                  )}
                </div>
              )}

              {perms.canVerifyAndClose && currentStage !== 'closed' && (
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() =>
                      handleTransition(
                        'needs_revision',
                        'عدم تأیید در راستی‌آزمایی اثربخشی و بازگشت جهت اصلاح مجدد'
                      )
                    }
                    className="px-4 py-2 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold cursor-pointer"
                  >
                    غیراثربخش — بازگشت جهت اصلاح
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTransition('closed')}
                    className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>تأیید اثربخشی و بستن رسمی CAPA</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: AUDIT HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900">
                تاریخچه ممیزی و تغییرات غیرقابل حذف (Audit Trail)
              </div>
              {(!capa.history || capa.history.length === 0) ? (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 text-center">
                  سابقه‌ای در تاریخچه ثبت نشده است.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                  {capa.history.map(entry => (
                    <div key={entry.id} className="p-3 bg-white space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-slate-900">
                          {entry.actorName}{' '}
                          <span className="font-normal text-slate-500">({entry.actorRole})</span>
                        </span>
                        <span className="font-mono text-slate-500 tabular-nums">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{entry.note}</p>
                      {entry.fieldChanged && (entry.oldValue || entry.newValue) && (
                        <div className="text-[11px] text-slate-500">
                          فیلد «{entry.fieldChanged}»: {entry.oldValue || '—'} ←{' '}
                          <strong className="text-slate-800">{entry.newValue || '—'}</strong>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Role Notice */}
        <div className="px-5 py-2.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 shrink-0">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
            <span>سطح دسترسی نقش فعلی ({currentUser.roleTitleFa}): {perms.roleSummaryFa}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold cursor-pointer"
          >
            بستن پنجره
          </button>
        </div>
      </div>
    </div>
  );
};
