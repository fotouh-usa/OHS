// ============================================================================
// Section 2: Guided Ergonomic Assessment Form & Editor (ارزیابی جدید / ویرایش پرونده)
// ۵ گام شفاف: ۱.مشخصات و پیوندهای سیستمی | ۲.انتخاب روش و تطابق | ۳.ورودی‌های روش و منبع داده
// ۴.تصویر/ویدئو و فریم کلیدی | ۵.نتیجه، نقشه بدن، گردش‌کار ۱۰ مرحله‌ای و تأیید/نسخه‌بندی
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CopyPlus,
  Edit3,
  History,
  Lightbulb,
  Link2,
  Lock,
  Save,
  ShieldCheck,
  X
} from 'lucide-react';
import {
  Company,
  ErgoActivityCatalogItem,
  ErgoAISuggestion,
  ErgoAssessmentRecord,
  ErgoCorrectiveAction,
  ErgoDataProvenance,
  ErgoExposureType,
  ErgoFieldInputMeta,
  ErgoMethodCode,
  ErgoMethodDefinition,
  ErgoMethodInputs,
  ErgoRulaSideInputs,
  ErgoWorkflowStage,
  UserProfile
} from '../../../types';
import { db } from '../../../services/storage';
import {
  BODY_REGIONS_ORDER,
  calculateErgoAssessment,
  checkMethodExposureCompatibility,
  CONTROL_HIERARCHY_META,
  DATA_PROVENANCE_LABELS,
  EXPOSURE_TYPE_LABELS,
  generateNonDefinitiveSuggestions,
  NON_MEDICAL_DISCLAIMER_FA,
  RISK_TIER_LABELS,
  WORKFLOW_STAGES
} from '../../../services/ergonomicsEngine';
import { ErgoMediaAnnotator } from './ErgoMediaAnnotator';
import { ErgoBodyMap } from './ErgoBodyMap';
import { ErgoMethodWorksheets } from './ErgoMethodWorksheets';
import { ErgoInteractiveTables } from './ErgoInteractiveTables';
import { toPersianDigits } from '../../../utils/persianDate';

interface ErgoAssessmentWizardProps {
  initialRecord?: ErgoAssessmentRecord | null;
  prefillActivity?: ErgoActivityCatalogItem | null;
  allAssessments: ErgoAssessmentRecord[];
  methods: ErgoMethodDefinition[];
  currentCompany: Company;
  currentUser: UserProfile;
  onSaved: (saved: ErgoAssessmentRecord) => void;
  onCreateRevision: (sourceId: string) => void;
  onOpenReport: (record: ErgoAssessmentRecord) => void;
  onOpenActions: (assessmentId: string) => void;
}

const EXPOSURE_KEYS = Object.keys(EXPOSURE_TYPE_LABELS) as ErgoExposureType[];
const PROVENANCE_KEYS = Object.keys(DATA_PROVENANCE_LABELS) as ErgoDataProvenance[];

function buildEmptyRecord(
  company: Company,
  user: UserProfile,
  existingCount: number,
  prefill?: ErgoActivityCatalogItem | null
): ErgoAssessmentRecord {
  const todayIso = new Date().toISOString().substring(0, 10);
  const nextYear = new Date(Date.now() + 180 * 86400000).toISOString().substring(0, 10);
  const seq = String(existingCount + 1).padStart(3, '0');
  const defaultMethod: ErgoMethodCode = prefill?.recommendedMethods?.[0] || 'REBA';
  const defaultExposures: ErgoExposureType[] =
    prefill?.exposureTypes && prefill.exposureTypes.length > 0
      ? [...prefill.exposureTypes]
      : ['awkward_posture'];

  const emptyInputs: ErgoMethodInputs = {
    assessedSide: 'right',
    nioshTwoHandedStable: true,
    fieldMeta: {}
  };

  return {
    id: `ergv2_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    companyId: company.id,
    assessmentNumber: `ERG-1405-${seq}`,
    versionNumber: 1,
    isLockedApproved: false,
    title: prefill ? `ارزیابی ارگونومی: ${prefill.activityName}` : '',
    organizationName: company.nameFa,
    siteName: prefill?.siteName || company.city || 'سایت اصلی تولید',
    departmentName: prefill?.departmentName || '',
    workstationLocation: prefill?.workstationLocation || '',
    jobTitle: prefill?.jobTitle || '',
    activityName: prefill?.activityName || '',
    taskDescription: prefill?.taskDescription || '',
    exposedEmployeeIds: [],
    exposedGroupDescription: prefill ? `${prefill.exposedWorkersCount} نفر شاغل در فعالیت` : '',
    equipmentAndTools: prefill?.equipmentAndTools ? [...prefill.equipmentAndTools] : [],
    exposureTypes: defaultExposures,
    assessmentDate: todayIso,
    nextReviewDate: nextYear,
    evaluatorName: user.name,
    teamMembers: [],
    methodCode: defaultMethod,
    workflowStage: 'created',
    inputs: emptyInputs,
    result: {
      methodCode: defaultMethod,
      methodVersion: '',
      state: 'needs_data',
      stateLabelFa: 'نیازمند تکمیل اطلاعات',
      riskTier: 'unassessed',
      usedInputs: [],
      missingInputs: [],
      ruleTraceSteps: [],
      bodyRegions: [],
      temporalMetrics: [],
      limitations: [],
      compatibilityWarnings: [],
      calculatedAt: new Date().toLocaleDateString('fa-IR'),
      evaluatorName: user.name,
      approvalStatus: 'pending',
      nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
    },
    media: [],
    systemLinks: {
      incidentIds: [],
      inspectionIds: [],
      hazardIds: [],
      permitIds: [],
      equipmentIds: [],
      capaIds: []
    },
    suggestions: [],
    correctiveActions: [],
    auditTrail: [],
    createdAt: new Date().toLocaleDateString('fa-IR'),
    updatedAt: new Date().toLocaleDateString('fa-IR')
  };
}

export const ErgoAssessmentWizard: React.FC<ErgoAssessmentWizardProps> = ({
  initialRecord,
  prefillActivity,
  allAssessments,
  methods,
  currentCompany,
  currentUser,
  onSaved,
  onCreateRevision,
  onOpenReport,
  onOpenActions
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(initialRecord ? 5 : 1);
  const [draft, setDraft] = useState<ErgoAssessmentRecord>(() =>
    initialRecord
      ? JSON.parse(JSON.stringify(initialRecord))
      : buildEmptyRecord(currentCompany, currentUser, allAssessments.length, prefillActivity)
  );
  const [equipmentInput, setEquipmentInput] = useState('');
  const [teamMemberInput, setTeamMemberInput] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [editingSuggestionId, setEditingSuggestionId] = useState<string | null>(null);
  const [editingSuggestionText, setEditingSuggestionText] = useState('');

  // Pull live cross-module records from existing storage
  const employees = useMemo(() => db.getEmployees(), []);
  const departments = useMemo(() => db.getDepartments(), []);
  const incidents = useMemo(() => db.getIncidents(), []);
  const inspections = useMemo(() => db.getInspectionRecords(), []);
  const hazards = useMemo(() => db.getHazards(), []);
  const permits = useMemo(() => db.getPermits(), []);
  const equipmentList = useMemo(() => db.getEquipment(), []);
  const capas = useMemo(() => db.getCAPAs(), []);

  const readOnly = draft.isLockedApproved;
  const selectedMethodDef = useMemo(
    () => methods.find(m => m.code === draft.methodCode),
    [methods, draft.methodCode]
  );

  const compatibility = useMemo(
    () => checkMethodExposureCompatibility(selectedMethodDef, draft.exposureTypes),
    [selectedMethodDef, draft.exposureTypes]
  );

  const worstFrameSec = useMemo(() => {
    const wf = draft.media.find(m => m.isWorstFrame && m.capturedTimestampSec !== undefined);
    return wf?.capturedTimestampSec;
  }, [draft.media]);

  // Live deterministic calculation (NEVER mixes methods, NEVER fabricates unconfigured scores)
  const liveResult = useMemo(
    () =>
      calculateErgoAssessment({
        methodDef: selectedMethodDef,
        exposureTypes: draft.exposureTypes,
        inputs: draft.inputs,
        evaluatorName: draft.evaluatorName,
        worstFrameSec,
        approvalStatus: draft.result.approvalStatus,
        approvedBy: draft.result.approvedBy,
        approvedAt: draft.result.approvedAt
      }),
    [
      selectedMethodDef,
      draft.exposureTypes,
      draft.inputs,
      draft.evaluatorName,
      worstFrameSec,
      draft.result.approvalStatus,
      draft.result.approvedBy,
      draft.result.approvedAt
    ]
  );

  const updateInput = <K extends keyof ErgoMethodInputs>(key: K, val: ErgoMethodInputs[K]) => {
    if (readOnly) return;
    setDraft(prev => ({
      ...prev,
      inputs: {
        ...prev.inputs,
        [key]: val
      }
    }));
  };

  const updateLeftSide = <K extends keyof ErgoRulaSideInputs>(key: K, val: ErgoRulaSideInputs[K]) => {
    if (readOnly) return;
    setDraft(prev => ({
      ...prev,
      inputs: {
        ...prev.inputs,
        rulaLeftSide: {
          ...(prev.inputs.rulaLeftSide || {}),
          [key]: val
        }
      }
    }));
  };

  const updateFieldMeta = (fieldKey: string, patch: Partial<ErgoFieldInputMeta>) => {
    if (readOnly) return;
    setDraft(prev => {
      const existing = prev.inputs.fieldMeta?.[fieldKey] || { provenance: 'evaluator_recorded' as ErgoDataProvenance };
      return {
        ...prev,
        inputs: {
          ...prev.inputs,
          fieldMeta: {
            ...prev.inputs.fieldMeta,
            [fieldKey]: {
              ...existing,
              ...patch,
              recordedBy: currentUser.name
            }
          }
        }
      };
    });
  };

  const updateFieldProvenance = (fieldKey: string, provenance: ErgoDataProvenance) => {
    updateFieldMeta(fieldKey, { provenance });
  };

  // Inline specialist decision on initial ergonomic recommendations + direct CAPA referral
  const activeStep5Suggestions = useMemo<ErgoAISuggestion[]>(() => {
    if (draft.suggestions.length > 0) return draft.suggestions;
    return generateNonDefinitiveSuggestions({
      methodCode: draft.methodCode,
      exposureTypes: draft.exposureTypes,
      inputs: draft.inputs,
      result: liveResult
    });
  }, [draft.suggestions, draft.methodCode, draft.exposureTypes, draft.inputs, liveResult]);

  const handleWizardSuggestionDecision = (
    sug: ErgoAISuggestion,
    decision: 'accepted' | 'edited' | 'rejected',
    opts?: { editedText?: string; sendToCapa?: boolean }
  ) => {
    if (readOnly) return;
    const finalActionText =
      decision === 'edited' && opts?.editedText?.trim() ? opts.editedText.trim() : sug.proposedAction;

    const baseSuggestions = draft.suggestions.length > 0 ? draft.suggestions : activeStep5Suggestions;
    const nextSuggestions = baseSuggestions.map(s =>
      s.id === sug.id
        ? {
            ...s,
            decision,
            editedActionText: decision === 'edited' ? finalActionText : s.editedActionText,
            decidedBy: currentUser.name,
            decidedAt: new Date().toLocaleDateString('fa-IR')
          }
        : s
    );

    let nextActions = [...draft.correctiveActions];
    let nextLinks = { ...draft.systemLinks };
    let feedbackMsg = 'پیشنهاد اولیه توسط کارشناس رد شد.';

    if (decision === 'accepted' || decision === 'edited') {
      const dueDate = new Date(Date.now() + 30 * 86400000).toISOString().substring(0, 10);
      const priority: ErgoCorrectiveAction['priority'] =
        liveResult.riskTier === 'very_high'
          ? 'critical'
          : liveResult.riskTier === 'high'
          ? 'high'
          : 'medium';

      let linkedCapaId: string | undefined;
      let linkedCapaCode: string | undefined;

      if (opts?.sendToCapa) {
        const regionLabel =
          !sug.bodyRegion
            ? 'کل بدن'
            : BODY_REGIONS_ORDER.find(r => r.key === sug.bodyRegion)?.labelFa || sug.bodyRegion;
        const createdCapa = db.addCAPA({
          code: `CAPA-ERG-${Date.now().toString().slice(-4)}`,
          origin: 'ergonomics',
          sourceRef: {
            sourceType: 'ergonomics',
            sourceModuleKey: 'mod-erg',
            sourceModuleLabelFa: 'ارگونومی و اختلالات اسکلتی-عضلانی',
            sourceRecordId: draft.id,
            sourceRecordCode: draft.assessmentNumber,
            sourceRecordTitle: `${draft.title || draft.activityName} (${draft.methodCode})`,
            sourceDetectedAt: draft.assessmentDate,
            sourceLocation: `${draft.departmentName} — ${draft.workstationLocation}`,
            sourceReporterName: draft.evaluatorName,
            sourceRiskLevel: priority
          },
          title: `اصلاح ارگونومی (${regionLabel}) — ${draft.activityName || draft.title}`,
          description: `یافته: ${sug.rationaleFa} | نوع کنترل: ${CONTROL_HIERARCHY_META[sug.controlHierarchy].labelFa} | اقدام: ${finalActionText}`,
          assignedToName: 'سرپرست واحد / مهندسی صنایع',
          priority,
          createdDate: new Date().toISOString().substring(0, 10),
          dueDate,
          status: 'open',
          completionPercentage: 0
        });
        linkedCapaId = createdCapa.id;
        linkedCapaCode = createdCapa.code;
        nextLinks = {
          ...nextLinks,
          capaIds: Array.from(new Set([...nextLinks.capaIds, createdCapa.id]))
        };
      }

      const newAct: ErgoCorrectiveAction = {
        id: `eact_ca_${Date.now()}`,
        assessmentId: draft.id,
        findingOrRiskFactor: sug.rationaleFa,
        bodyRegion: sug.bodyRegion || 'whole_body',
        activityName: draft.activityName || draft.title,
        proposedAction: finalActionText,
        controlHierarchy: sug.controlHierarchy,
        responsibleName: 'سرپرست واحد و مهندسی تولید',
        priority,
        dueDate,
        status: 'open',
        executionEvidence: '',
        effectivenessCriteria: `کاهش سطح ریسک در ارزیابی مجدد با روش ${draft.methodCode}`,
        linkedCapaId,
        linkedCapaCode,
        fromNonDefinitiveSuggestion: true,
        createdAt: new Date().toLocaleDateString('fa-IR'),
        createdBy: currentUser.name
      };

      nextActions = [newAct, ...nextActions];
      feedbackMsg = linkedCapaCode
        ? `توصیه اصلاحی پس از تأیید کارشناس به اقدام تبدیل و با کد ${linkedCapaCode} در ماژول CAPA ثبت شد.`
        : 'توصیه اصلاحی پس از تأیید کارشناس به فهرست اقدامات اصلاحی اضافه شد.';
    }

    setDraft(prev => ({
      ...prev,
      suggestions: nextSuggestions,
      correctiveActions: nextActions,
      systemLinks: nextLinks
    }));
    setEditingSuggestionId(null);
    setSaveFeedback(feedbackMsg);
  };

  const toggleExposure = (ex: ErgoExposureType) => {
    if (readOnly) return;
    setDraft(prev => {
      const exists = prev.exposureTypes.includes(ex);
      return {
        ...prev,
        exposureTypes: exists
          ? prev.exposureTypes.filter(x => x !== ex)
          : [...prev.exposureTypes, ex]
      };
    });
  };

  const toggleSystemLink = (
    bucket: keyof ErgoAssessmentRecord['systemLinks'],
    id: string
  ) => {
    if (readOnly) return;
    setDraft(prev => {
      const cur = prev.systemLinks[bucket];
      const next = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id];
      return {
        ...prev,
        systemLinks: { ...prev.systemLinks, [bucket]: next }
      };
    });
  };

  const handleSave = (opts?: { approveAndLock?: boolean; markReviewed?: boolean }) => {
    if (readOnly) return;
    if (!draft.title.trim() || !draft.jobTitle.trim() || !draft.activityName.trim()) {
      setSaveFeedback('لطفاً در مرحله ۱ حداقل عنوان ارزیابی، شغل و نام فعالیت را تکمیل نمایید.');
      setStep(1);
      return;
    }

    const canApprove = ['system_admin', 'hse_manager', 'oh_expert'].includes(currentUser.role);
    const shouldLock = Boolean(opts?.approveAndLock && canApprove);
    const nextApprovalStatus = shouldLock
      ? 'approved'
      : opts?.markReviewed
      ? 'reviewed'
      : liveResult.approvalStatus;

    let nextStage: ErgoWorkflowStage = draft.workflowStage;
    if (shouldLock) nextStage = 'approved_closed';
    else if (opts?.markReviewed) nextStage = 'expert_review';
    else if (liveResult.state === 'valid' || liveResult.state === 'estimated') {
      if (nextStage === 'created' || nextStage === 'activity_recorded' || nextStage === 'method_selected') {
        nextStage = 'result_recorded';
      }
    } else if (liveResult.state === 'needs_data') {
      nextStage = 'inputs_completed';
    }

    const finalResult = {
      ...liveResult,
      approvalStatus: nextApprovalStatus,
      approvedBy: shouldLock ? currentUser.name : liveResult.approvedBy,
      approvedAt: shouldLock ? new Date().toLocaleDateString('fa-IR') : liveResult.approvedAt
    };

    const nextSuggestions =
      draft.suggestions.length > 0
        ? draft.suggestions
        : generateNonDefinitiveSuggestions({
            methodCode: draft.methodCode,
            exposureTypes: draft.exposureTypes,
            inputs: draft.inputs,
            result: finalResult
          });

    const recordToSave: ErgoAssessmentRecord = {
      ...draft,
      workflowStage: nextStage,
      isLockedApproved: shouldLock,
      result: finalResult,
      suggestions: nextSuggestions
    };

    const prevScoreText = initialRecord
      ? `${initialRecord.methodCode}: ${initialRecord.result.finalScore ?? initialRecord.result.stateLabelFa}`
      : 'پرونده جدید';
    const newScoreText = `${recordToSave.methodCode}: ${finalResult.finalScore ?? finalResult.stateLabelFa}`;

    const saved = db.saveErgoV2Assessment(recordToSave, {
      sectionFa: shouldLock
        ? 'تأیید نهایی و قفل ارزیابی'
        : opts?.markReviewed
        ? 'بازبینی کارشناس ارگونومی'
        : 'ثبت / به‌روزرسانی ورودی‌ها و نتایج',
      previousValue: prevScoreText,
      newValue: newScoreText,
      summaryFa: shouldLock
        ? `ارزیابی ${recordToSave.assessmentNumber} (نسخه ${recordToSave.versionNumber}) توسط ${currentUser.name} تأیید و قفل شد.`
        : `ذخیره ارزیابی ${recordToSave.assessmentNumber} — وضعیت محاسبه: ${finalResult.stateLabelFa}`
    });

    setDraft(saved);
    setSaveFeedback(
      shouldLock
        ? 'ارزیابی تأیید و قفل شد. برای هرگونه بازنگری آتی، نسخه جدید ساخته خواهد شد تا نتیجه تأییدشده بازنویسی نشود.'
        : 'ارزیابی ارگونومی همراه با ثبت در تاریخچه ممیزی ذخیره شد.'
    );
    onSaved(saved);
  };

  // Compact helper for rendering provenance dropdown next to every input
  const ProvenanceSelect = ({ fieldKey }: { fieldKey: string }) => {
    const val = draft.inputs.fieldMeta?.[fieldKey]?.provenance || 'evaluator_recorded';
    return (
      <select
        disabled={readOnly}
        value={val}
        onChange={e => updateFieldProvenance(fieldKey, e.target.value as ErgoDataProvenance)}
        title="منبع داده این فیلد"
        className={`text-[11px] border rounded-md px-1.5 py-1 shrink-0 ${
          val === 'unavailable'
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : val === 'estimated'
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        {PROVENANCE_KEYS.map(pk => (
          <option key={pk} value={pk}>
            {DATA_PROVENANCE_LABELS[pk]}
          </option>
        ))}
      </select>
    );
  };

  const baselineCandidates = useMemo(
    () =>
      allAssessments.filter(
        a => a.id !== draft.id && a.methodCode === draft.methodCode && !a.isPostCorrectionReassessment
      ),
    [allAssessments, draft.id, draft.methodCode]
  );

  return (
    <div className="space-y-4">
      {/* Top Status & Lock Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-bold text-slate-800">{draft.assessmentNumber}</span>
              <span>·</span>
              <span className="tabular-nums">نسخه {toPersianDigits(draft.versionNumber)}</span>
              <span>·</span>
              <span>روش: <strong className="font-mono text-slate-800">{draft.methodCode}</strong></span>
              {draft.isLockedApproved && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                    <Lock className="w-3.5 h-3.5" />
                    تأیید و قفل‌شده (غیرقابل بازنویسی)
                  </span>
                </>
              )}
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-1">
              {draft.title || 'ایجاد ارزیابی ارگونومی جدید'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {draft.auditTrail.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAuditModal(v => !v)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>تاریخچه تغییرات ({toPersianDigits(draft.auditTrail.length)})</span>
              </button>
            )}
            {draft.isLockedApproved ? (
              <button
                type="button"
                onClick={() => onCreateRevision(draft.id)}
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CopyPlus className="w-4 h-4" />
                <span>ایجاد نسخه بازنگری جدید (v{toPersianDigits(draft.versionNumber + 1)})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSave()}
                className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>ذخیره ارزیابی</span>
              </button>
            )}
          </div>
        </div>

        {/* 5 Guided Steps Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-2 border-t border-slate-100">
          {[
            { num: 1 as const, label: '۱. مشخصات و پیوندها' },
            { num: 2 as const, label: '۲. انتخاب روش و تطابق' },
            { num: 3 as const, label: '۳. ورودی‌ها و منبع داده' },
            { num: 4 as const, label: '۴. عکس، ویدئو و فریم' },
            { num: 5 as const, label: '۵. نتیجه، نقشه بدن و تأیید' }
          ].map(s => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                step === s.num
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {saveFeedback && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center justify-between gap-2">
            <span>{saveFeedback}</span>
            <button
              type="button"
              onClick={() => setSaveFeedback(null)}
              className="text-emerald-700 hover:text-emerald-950 text-[11px] cursor-pointer"
            >
              بستن
            </button>
          </div>
        )}

        {showAuditModal && (
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="font-bold text-slate-900">گزارش ممیزی و تاریخچه تغییرات این ارزیابی</div>
            <div className="divide-y divide-slate-200 max-h-52 overflow-y-auto">
              {draft.auditTrail.map(log => (
                <div key={log.id} className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="font-semibold text-slate-900">{log.sectionFa}: </span>
                    <span className="text-slate-700">{log.summaryFa}</span>
                    {(log.previousValue || log.newValue) && (
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        قبلی: {log.previousValue || '—'} ← جدید: {log.newValue || '—'}
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 shrink-0 tabular-nums">
                    {log.actorName} · {log.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* STEP 1: General Info, Exposure Types & System Module Linkages       */}
      {/* =================================================================== */}
      {step === 1 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">شماره ارزیابی *</label>
              <input
                type="text"
                readOnly={readOnly}
                value={draft.assessmentNumber}
                onChange={e => setDraft({ ...draft, assessmentNumber: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 font-mono"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">عنوان ارزیابی *</label>
              <input
                type="text"
                readOnly={readOnly}
                value={draft.title}
                onChange={e => setDraft({ ...draft, title: e.target.value })}
                placeholder="مثلاً ارزیابی ارگونومیک بلند کردن کارتن در خط بسته‌بندی B"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">سازمان / شرکت</label>
              <input
                type="text"
                readOnly={readOnly}
                value={draft.organizationName}
                onChange={e => setDraft({ ...draft, organizationName: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">سایت</label>
              <input
                type="text"
                readOnly={readOnly}
                value={draft.siteName}
                onChange={e => setDraft({ ...draft, siteName: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">واحد سازمانی</label>
              <input
                type="text"
                list="ergo-departments-list"
                readOnly={readOnly}
                value={draft.departmentName}
                onChange={e => setDraft({ ...draft, departmentName: e.target.value })}
                placeholder="انتخاب یا تایپ واحد..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
              <datalist id="ergo-departments-list">
                {departments.map(d => (
                  <option key={d.id} value={d.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">محل کار / ایستگاه</label>
              <input
                type="text"
                readOnly={readOnly}
                value={draft.workstationLocation}
                onChange={e => setDraft({ ...draft, workstationLocation: e.target.value })}
                placeholder="مثلاً ایستگاه ۲ خط مونتاژ"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">شغل *</label>
              <input
                type="text"
                readOnly={readOnly}
                value={draft.jobTitle}
                onChange={e => setDraft({ ...draft, jobTitle: e.target.value })}
                placeholder="مثلاً اپراتور بسته‌بندی"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">فعالیت *</label>
              <input
                type="text"
                readOnly={readOnly}
                value={draft.activityName}
                onChange={e => setDraft({ ...draft, activityName: e.target.value })}
                placeholder="مثلاً چیدمان کارتن روی پالت"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block font-semibold text-slate-700 mb-1">شرح وظیفه و شرایط انجام کار</label>
              <textarea
                rows={2}
                readOnly={readOnly}
                value={draft.taskDescription}
                onChange={e => setDraft({ ...draft, taskDescription: e.target.value })}
                placeholder="شرح دقیق گام‌های کار، وزن بار، ابزار، ارتفاع سطوح، ریتم کار و وضعیت بدن..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">تاریخ ارزیابی</label>
              <input
                type="date"
                readOnly={readOnly}
                value={draft.assessmentDate}
                onChange={e => setDraft({ ...draft, assessmentDate: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">تاریخ بازنگری بعدی</label>
              <input
                type="date"
                readOnly={readOnly}
                value={draft.nextReviewDate}
                onChange={e => setDraft({ ...draft, nextReviewDate: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">ارزیاب اصلی</label>
              <input
                type="text"
                readOnly={readOnly}
                value={draft.evaluatorName}
                onChange={e => setDraft({ ...draft, evaluatorName: e.target.value })}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>
          </div>

          {/* Exposure Types Multi-select */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-900">
              نوع مواجهه ارگونومیکی فعالیت * (مبنای بررسی تطابق روش ارزیابی)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {EXPOSURE_KEYS.map(ex => {
                const selected = draft.exposureTypes.includes(ex);
                return (
                  <label
                    key={ex}
                    className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                      selected
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={selected}
                      onChange={() => toggleExposure(ex)}
                      className="accent-emerald-700"
                    />
                    <span>{EXPOSURE_TYPE_LABELS[ex]}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Exposed Workers, Team Members & Equipment */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-2">
              <label className="block font-semibold text-slate-700">کارکنان یا گروه در معرض (از HR)</label>
              <input
                type="text"
                readOnly={readOnly}
                value={draft.exposedGroupDescription}
                onChange={e => setDraft({ ...draft, exposedGroupDescription: e.target.value })}
                placeholder="مثلاً ۱۰ اپراتور شیفت صبح و عصر"
                className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
              />
              <div className="max-h-28 overflow-y-auto border border-slate-200 rounded-lg p-2 space-y-1 bg-slate-50/50">
                {employees.map(emp => (
                  <label key={emp.id} className="flex items-center gap-2 text-[11px] text-slate-700">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={draft.exposedEmployeeIds.includes(emp.id)}
                      onChange={() =>
                        setDraft(prev => ({
                          ...prev,
                          exposedEmployeeIds: prev.exposedEmployeeIds.includes(emp.id)
                            ? prev.exposedEmployeeIds.filter(x => x !== emp.id)
                            : [...prev.exposedEmployeeIds, emp.id]
                        }))
                      }
                      className="accent-emerald-700"
                    />
                    <span>
                      {emp.firstName} {emp.lastName} — {emp.jobTitle}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-semibold text-slate-700">تجهیزات و ابزار مورد استفاده</label>
              {!readOnly && (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={equipmentInput}
                    onChange={e => setEquipmentInput(e.target.value)}
                    placeholder="افزودن ابزار یا تجهیز..."
                    className="flex-1 border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!equipmentInput.trim()) return;
                      setDraft(prev => ({
                        ...prev,
                        equipmentAndTools: [...prev.equipmentAndTools, equipmentInput.trim()]
                      }));
                      setEquipmentInput('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    افزودن
                  </button>
                </div>
              )}
              <div className="space-y-1 text-[11px] text-slate-700">
                {draft.equipmentAndTools.length === 0 ? (
                  <span className="text-slate-400">موردی ثبت نشده است</span>
                ) : (
                  draft.equipmentAndTools.map((eq, i) => (
                    <div key={i} className="flex items-center justify-between py-1 border-b border-slate-100">
                      <span>{eq}</span>
                      {!readOnly && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft(prev => ({
                              ...prev,
                              equipmentAndTools: prev.equipmentAndTools.filter((_, idx) => idx !== i)
                            }))
                          }
                          className="text-rose-600 cursor-pointer"
                        >
                          حذف
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-semibold text-slate-700">اعضای تیم ارزیابی</label>
              {!readOnly && (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={teamMemberInput}
                    onChange={e => setTeamMemberInput(e.target.value)}
                    placeholder="نام عضو تیم..."
                    className="flex-1 border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!teamMemberInput.trim()) return;
                      setDraft(prev => ({
                        ...prev,
                        teamMembers: [...prev.teamMembers, teamMemberInput.trim()]
                      }));
                      setTeamMemberInput('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    افزودن
                  </button>
                </div>
              )}
              <div className="space-y-1 text-[11px] text-slate-700">
                {draft.teamMembers.length === 0 ? (
                  <span className="text-slate-400">عضو اضافی ثبت نشده است</span>
                ) : (
                  draft.teamMembers.map((tm, i) => (
                    <div key={i} className="flex items-center justify-between py-1 border-b border-slate-100">
                      <span>{tm}</span>
                      {!readOnly && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft(prev => ({
                              ...prev,
                              teamMembers: prev.teamMembers.filter((_, idx) => idx !== i)
                            }))
                          }
                          className="text-rose-600 cursor-pointer"
                        >
                          حذف
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Post-Correction Reassessment Link */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs items-center">
            <label className="flex items-center gap-2 font-semibold text-slate-800">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={Boolean(draft.isPostCorrectionReassessment)}
                onChange={e =>
                  setDraft(prev => ({
                    ...prev,
                    isPostCorrectionReassessment: e.target.checked,
                    baselineAssessmentId: e.target.checked ? prev.baselineAssessmentId : undefined
                  }))
                }
                className="accent-emerald-700"
              />
              <span>این پرونده «ارزیابی مجدد پس از اصلاح» است (جهت مقایسه واقعی پیش و پس از اصلاح)</span>
            </label>
            {draft.isPostCorrectionReassessment && (
              <select
                disabled={readOnly}
                value={draft.baselineAssessmentId || ''}
                onChange={e => setDraft({ ...draft, baselineAssessmentId: e.target.value || undefined })}
                className="border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              >
                <option value="">انتخاب ارزیابی پایه (هم‌روش)...</option>
                {baselineCandidates.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.assessmentNumber} — {b.title} ({b.methodCode})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Cross-Module Linkages (Incident, Inspection, Hazard, Permit, Equipment, CAPA) */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Link2 className="w-4 h-4 text-emerald-700" />
              <span>پیوند به رکوردهای موجود سامانه (حادثه/شبه‌حادثه، بازرسی، عامل زیان‌آور، مجوز کار، تجهیز و CAPA)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[11px]">
              {/* Incidents & Near-misses */}
              <div className="border border-slate-200 rounded-lg p-2.5 space-y-1.5">
                <div className="font-bold text-slate-800">حوادث و شبه‌حوادث ({toPersianDigits(draft.systemLinks.incidentIds.length)})</div>
                <div className="max-h-24 overflow-y-auto space-y-1">
                  {incidents.slice(0, 8).map(inc => (
                    <label key={inc.id} className="flex items-center gap-1.5 text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={draft.systemLinks.incidentIds.includes(inc.id)}
                        onChange={() => toggleSystemLink('incidentIds', inc.id)}
                        className="accent-emerald-700"
                      />
                      <span className="truncate">{inc.incidentNumber} — {inc.title}</span>
                    </label>
                  ))}
                  {incidents.length === 0 && <span className="text-slate-400">موردی موجود نیست</span>}
                </div>
              </div>

              {/* Inspections & Checklists */}
              <div className="border border-slate-200 rounded-lg p-2.5 space-y-1.5">
                <div className="font-bold text-slate-800">چک‌لیست‌های بازرسی ({toPersianDigits(draft.systemLinks.inspectionIds.length)})</div>
                <div className="max-h-24 overflow-y-auto space-y-1">
                  {inspections.slice(0, 8).map(ins => (
                    <label key={ins.id} className="flex items-center gap-1.5 text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={draft.systemLinks.inspectionIds.includes(ins.id)}
                        onChange={() => toggleSystemLink('inspectionIds', ins.id)}
                        className="accent-emerald-700"
                      />
                      <span className="truncate">{ins.checklistTitle} ({ins.workshopName})</span>
                    </label>
                  ))}
                  {inspections.length === 0 && <span className="text-slate-400">موردی موجود نیست</span>}
                </div>
              </div>

              {/* Occupational Hazards */}
              <div className="border border-slate-200 rounded-lg p-2.5 space-y-1.5">
                <div className="font-bold text-slate-800">عوامل زیان‌آور محیط کار ({toPersianDigits(draft.systemLinks.hazardIds.length)})</div>
                <div className="max-h-24 overflow-y-auto space-y-1">
                  {hazards.slice(0, 8).map(h => (
                    <label key={h.id} className="flex items-center gap-1.5 text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={draft.systemLinks.hazardIds.includes(h.id)}
                        onChange={() => toggleSystemLink('hazardIds', h.id)}
                        className="accent-emerald-700"
                      />
                      <span className="truncate">{h.hazardNameFa} — {h.workshopName}</span>
                    </label>
                  ))}
                  {hazards.length === 0 && <span className="text-slate-400">موردی موجود نیست</span>}
                </div>
              </div>

              {/* Work Permits */}
              <div className="border border-slate-200 rounded-lg p-2.5 space-y-1.5">
                <div className="font-bold text-slate-800">مجوزهای کار PTW ({toPersianDigits(draft.systemLinks.permitIds.length)})</div>
                <div className="max-h-24 overflow-y-auto space-y-1">
                  {permits.slice(0, 8).map(p => (
                    <label key={p.id} className="flex items-center gap-1.5 text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={draft.systemLinks.permitIds.includes(p.id)}
                        onChange={() => toggleSystemLink('permitIds', p.id)}
                        className="accent-emerald-700"
                      />
                      <span className="truncate">{p.permitNumber} — {p.title}</span>
                    </label>
                  ))}
                  {permits.length === 0 && <span className="text-slate-400">موردی موجود نیست</span>}
                </div>
              </div>

              {/* Equipment */}
              <div className="border border-slate-200 rounded-lg p-2.5 space-y-1.5">
                <div className="font-bold text-slate-800">تجهیزات و دارایی‌ها ({toPersianDigits(draft.systemLinks.equipmentIds.length)})</div>
                <div className="max-h-24 overflow-y-auto space-y-1">
                  {equipmentList.slice(0, 8).map(eq => (
                    <label key={eq.id} className="flex items-center gap-1.5 text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={draft.systemLinks.equipmentIds.includes(eq.id)}
                        onChange={() => toggleSystemLink('equipmentIds', eq.id)}
                        className="accent-emerald-700"
                      />
                      <span className="truncate">{eq.code} — {eq.typeNameFa} ({eq.location})</span>
                    </label>
                  ))}
                  {equipmentList.length === 0 && <span className="text-slate-400">موردی موجود نیست</span>}
                </div>
              </div>

              {/* CAPA */}
              <div className="border border-slate-200 rounded-lg p-2.5 space-y-1.5">
                <div className="font-bold text-slate-800">اقدامات اصلاحی CAPA ({toPersianDigits(draft.systemLinks.capaIds.length)})</div>
                <div className="max-h-24 overflow-y-auto space-y-1">
                  {capas.slice(0, 8).map(c => (
                    <label key={c.id} className="flex items-center gap-1.5 text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={draft.systemLinks.capaIds.includes(c.id)}
                        onChange={() => toggleSystemLink('capaIds', c.id)}
                        className="accent-emerald-700"
                      />
                      <span className="truncate">{c.code} — {c.title}</span>
                    </label>
                  ))}
                  {capas.length === 0 && <span className="text-slate-400">موردی موجود نیست</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* STEP 2: Independent Method Selection & Activity Compatibility Check */}
      {/* =================================================================== */}
      {step === 2 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                انتخاب روش مستقل ارزیابی ارگونومی و بررسی تطابق با فعالیت
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                هر روش منطق، ورودی‌ها، امتیازدهی و خروجی مستقل خود را دارد و با سایر روش‌ها ترکیب نمی‌شود.
              </p>
            </div>
            <div className="text-xs text-slate-600">
              مواجهه‌های انتخاب‌شده: <strong>{draft.exposureTypes.map(e => EXPOSURE_TYPE_LABELS[e]).join('، ') || 'هیچ'}</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {methods.map(m => {
              const selected = draft.methodCode === m.code;
              const mCompat = checkMethodExposureCompatibility(m, draft.exposureTypes);
              const isConfigured = m.configStatus === 'validated_configured';
              return (
                <button
                  key={m.code}
                  type="button"
                  disabled={readOnly}
                  onClick={() => setDraft(prev => ({ ...prev, methodCode: m.code }))}
                  className={`p-3.5 rounded-xl border text-right transition-colors cursor-pointer space-y-1.5 ${
                    selected
                      ? 'bg-emerald-50/70 border-emerald-600 ring-1 ring-emerald-600'
                      : 'bg-white border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-sm text-slate-900">{m.shortName}</span>
                    <span
                      className={`text-[11px] font-semibold ${
                        isConfigured ? 'text-emerald-700' : 'text-amber-800'
                      }`}
                    >
                      {isConfigured ? 'پیکربندی و اعتبارسنجی‌شده' : 'پیکربندی‌نشده (بدون امتیاز خودکار)'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-800">{m.fullNameFa}</div>
                  <div className="text-[11px] text-slate-500">{m.editionOrYear}</div>
                  <div className="text-[11px] pt-1">
                    {mCompat.compatible ? (
                      <span className="text-emerald-700 font-medium">سازگار با مواجهه‌های فعالیت</span>
                    ) : (
                      <span className="text-rose-700 font-medium">عدم تطابق با مواجهه فعلی</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Compatibility Warning */}
          {compatibility.warnings.length > 0 && (
            <div
              className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                compatibility.compatible
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{compatibility.compatible ? 'هشدار دامنه کاربرد روش' : 'عدم تطابق روش با فعالیت — نتیجه قطعی تولید نخواهد شد'}</span>
              </div>
              {compatibility.warnings.map((w, idx) => (
                <p key={idx} className="leading-relaxed">{w}</p>
              ))}
            </div>
          )}

          {/* Selected Method Full Reference Card */}
          {selectedMethodDef && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <div>
                  <div className="font-bold text-slate-900">
                    {selectedMethodDef.fullNameFa} ({selectedMethodDef.fullNameEn})
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    نسخه / سال انتشار: {selectedMethodDef.editionOrYear} · نسخه جدول: {selectedMethodDef.scoringTableVersion}
                  </div>
                </div>
              </div>
              <p className="text-slate-700 leading-relaxed">
                <strong>دامنه کاربرد: </strong>
                {selectedMethodDef.scopeFa}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="font-bold text-slate-800 mb-1">ورودی‌های لازم:</div>
                  <ul className="list-disc pr-4 space-y-0.5 text-slate-600">
                    {selectedMethodDef.requiredInputsFa.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-bold text-slate-800 mb-1">محدودیت‌ها و موارد عدم کاربرد:</div>
                  <ul className="list-disc pr-4 space-y-0.5 text-slate-600">
                    {[...selectedMethodDef.limitationsFa, ...selectedMethodDef.nonApplicabilityFa].map((lim, i) => (
                      <li key={i}>{lim}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                <strong>منبع علمی و مستندات: </strong>
                {selectedMethodDef.referenceSourceFa}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* STEP 3: Method-Dedicated Visual Worksheet, Schematic & Data Source  */}
      {/* =================================================================== */}
      {step === 3 && (
        <div className="space-y-5 text-xs">
          <ErgoMethodWorksheets
            draft={draft}
            methodDef={selectedMethodDef}
            liveResult={liveResult}
            readOnly={readOnly}
            currentUser={currentUser}
            onUpdateInput={updateInput}
            onUpdateLeftSide={updateLeftSide}
            onUpdateFieldMeta={updateFieldMeta}
            onJumpToMediaStep={() => setStep(4)}
          />

          {/* Shared Temporal, Recovery & Sensor/Instrument Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="font-bold text-slate-900">پارامترهای زمانی، تکرار، بازیابی و ابزار اندازه‌گیری</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label className="font-medium text-slate-700">مدت مواجهه در شیفت (دقیقه)</label>
                  <ProvenanceSelect fieldKey="totalExposureMinutesPerShift" />
                </div>
                <input
                  type="number"
                  min={0}
                  disabled={readOnly}
                  value={draft.inputs.totalExposureMinutesPerShift ?? ''}
                  onChange={e =>
                    updateInput(
                      'totalExposureMinutesPerShift',
                      e.target.value === '' ? null : Number(e.target.value)
                    )
                  }
                  className="w-full border border-slate-200 rounded-md px-2 py-1 bg-white font-mono"
                />
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label className="font-medium text-slate-700">زمان در وضعیت نامناسب (دقیقه)</label>
                  <ProvenanceSelect fieldKey="timeInAwkwardPostureMinutes" />
                </div>
                <input
                  type="number"
                  min={0}
                  disabled={readOnly}
                  value={draft.inputs.timeInAwkwardPostureMinutes ?? ''}
                  onChange={e =>
                    updateInput(
                      'timeInAwkwardPostureMinutes',
                      e.target.value === '' ? null : Number(e.target.value)
                    )
                  }
                  className="w-full border border-slate-200 rounded-md px-2 py-1 bg-white font-mono"
                />
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label className="font-medium text-slate-700">تعداد دفعات در دقیقه</label>
                  <ProvenanceSelect fieldKey="actionsPerMinute" />
                </div>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  disabled={readOnly}
                  value={draft.inputs.actionsPerMinute ?? ''}
                  onChange={e =>
                    updateInput('actionsPerMinute', e.target.value === '' ? null : Number(e.target.value))
                  }
                  className="w-full border border-slate-200 rounded-md px-2 py-1 bg-white font-mono"
                />
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label className="font-medium text-slate-700">مدت استراحت و بازیابی (دقیقه)</label>
                  <ProvenanceSelect fieldKey="recoveryMinutesPerShift" />
                </div>
                <input
                  type="number"
                  min={0}
                  disabled={readOnly}
                  value={draft.inputs.recoveryMinutesPerShift ?? ''}
                  onChange={e =>
                    updateInput(
                      'recoveryMinutesPerShift',
                      e.target.value === '' ? null : Number(e.target.value)
                    )
                  }
                  className="w-full border border-slate-200 rounded-md px-2 py-1 bg-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                اطلاعات حسگر یا ابزار اندازه‌گیری استفاده‌شده (گونیامتر، متر، ترازو، دینامومتر، کالیبراسیون)
              </label>
              <input
                type="text"
                disabled={readOnly}
                value={draft.inputs.sensorOrInstrumentSummary || ''}
                onChange={e => updateInput('sensorOrInstrumentSummary', e.target.value)}
                placeholder="مثلاً گونیامتر دیجیتال کالیبره‌شده + باسکول ۱۰۰ کیلویی انبار"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* STEP 4: Photo & Video Evidence, Keyframes & Manual Annotation       */}
      {/* =================================================================== */}
      {step === 4 && (
        <ErgoMediaAnnotator
          media={draft.media}
          onChange={nextMedia => setDraft(prev => ({ ...prev, media: nextMedia }))}
          currentUser={currentUser}
          readOnly={readOnly}
        />
      )}

      {/* =================================================================== */}
      {/* STEP 5: Calculation Result, Body Map, Workflow & Approval           */}
      {/* =================================================================== */}
      {step === 5 && (
        <div className="space-y-5">
          {/* Primary Result Summary Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="space-y-1">
                <div className="text-xs text-slate-500">
                  روش: <strong className="font-mono text-slate-900">{liveResult.methodCode}</strong> · نسخه:{' '}
                  {liveResult.methodVersion} · ارزیاب: {liveResult.evaluatorName}
                </div>
                <div className="text-sm font-bold text-slate-900">{liveResult.stateLabelFa}</div>
                {liveResult.actionLevelLabelFa && (
                  <p className="text-xs text-slate-700 leading-relaxed">{liveResult.actionLevelLabelFa}</p>
                )}
              </div>

              <div className="flex flex-col items-end shrink-0">
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                  {liveResult.finalScore !== null && liveResult.finalScore !== undefined
                    ? `${liveResult.finalScore} ${liveResult.scoreScaleLabel || ''}`
                    : 'محاسبه‌نشده'}
                </div>
                <div
                  className={`mt-1 px-2.5 py-1 rounded-md border text-xs font-semibold ${
                    RISK_TIER_LABELS[liveResult.riskTier].toneClass
                  }`}
                >
                  {RISK_TIER_LABELS[liveResult.riskTier].labelFa}
                </div>
              </div>
            </div>

            {/* ISO Standard Citation if ISO method */}
            {liveResult.isoReferenceUsed && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <strong>مرجع استاندارد ثبت‌شده: </strong>
                {liveResult.isoReferenceUsed.standardName} ({liveResult.isoReferenceUsed.edition}) — بند/معیار:{' '}
                {liveResult.isoReferenceUsed.clause}
              </div>
            )}

            {/* Dual-Side RULA Right & Left Breakdown */}
            {draft.methodCode === 'RULA' && draft.inputs.rulaSeparateSides && liveResult.rulaBreakdown && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900">سمت راست (RULA Right)</div>
                    <div className="text-[11px] text-slate-600 font-mono tabular-nums mt-0.5">
                      Posture A: {liveResult.rulaBreakdown.right?.postureScoreA ?? '—'} · Score C: {liveResult.rulaBreakdown.right?.scoreC ?? '—'}
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-lg font-bold font-mono tabular-nums text-slate-950">
                      {liveResult.rulaBreakdown.right?.complete ? `${liveResult.rulaBreakdown.right.finalScore} / 7` : 'ناقص'}
                    </div>
                    {liveResult.rulaBreakdown.right?.complete && (
                      <div className="text-[11px] text-slate-600">
                        {RISK_TIER_LABELS[liveResult.rulaBreakdown.right.riskTier].labelFa}
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900">سمت چپ (RULA Left)</div>
                    <div className="text-[11px] text-slate-600 font-mono tabular-nums mt-0.5">
                      Posture A: {liveResult.rulaBreakdown.left?.postureScoreA ?? '—'} · Score C: {liveResult.rulaBreakdown.left?.scoreC ?? '—'}
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-lg font-bold font-mono tabular-nums text-slate-950">
                      {liveResult.rulaBreakdown.left?.complete ? `${liveResult.rulaBreakdown.left.finalScore} / 7` : 'ناقص'}
                    </div>
                    {liveResult.rulaBreakdown.left?.complete && (
                      <div className="text-[11px] text-slate-600">
                        {RISK_TIER_LABELS[liveResult.rulaBreakdown.left.riskTier].labelFa}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Intermediate values */}
            {liveResult.intermediateValues && Object.keys(liveResult.intermediateValues).length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {Object.entries(liveResult.intermediateValues).map(([k, v]) => (
                  <div key={k} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <div className="text-[11px] text-slate-500">{k}</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">{v}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Used Inputs, Missing Inputs & Rule Trace */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="border border-slate-200 rounded-lg p-3.5 space-y-2">
                <div className="font-bold text-slate-900">مراحل و قواعد منجر به نتیجه</div>
                <ul className="space-y-1 text-slate-700 list-decimal pr-4 leading-relaxed">
                  {liveResult.ruleTraceSteps.map((st, idx) => (
                    <li key={idx}>{st}</li>
                  ))}
                </ul>
                {liveResult.limitations.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    <div className="font-bold text-amber-900">محدودیت‌های تحلیل:</div>
                    <ul className="list-disc pr-4 text-slate-600 space-y-0.5">
                      {liveResult.limitations.map((lim, i) => (
                        <li key={i}>{lim}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="border border-slate-200 rounded-lg p-3.5 space-y-2">
                <div className="font-bold text-slate-900">
                  ورودی‌های استفاده‌شده ({toPersianDigits(liveResult.usedInputs.length)}) و ناموجود (
                  {toPersianDigits(liveResult.missingInputs.length)})
                </div>
                {liveResult.missingInputs.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 space-y-1">
                    <div className="font-bold">ورودی‌های ناموجود یا نامعتبر:</div>
                    {liveResult.missingInputs.map((m, i) => (
                      <div key={i}>
                        • <strong>{m.labelFa}:</strong> {m.reasonFa}
                      </div>
                    ))}
                  </div>
                )}
                <div className="divide-y divide-slate-100 max-h-44 overflow-y-auto">
                  {liveResult.usedInputs.map((u, i) => (
                    <div key={i} className="py-1.5 flex items-center justify-between gap-2">
                      <span className="text-slate-800">
                        {u.labelFa}: <strong className="font-mono">{u.valueLabel}</strong>
                      </span>
                      <span className="text-[11px] text-slate-500 shrink-0 flex items-center gap-1.5">
                        <span>{DATA_PROVENANCE_LABELS[u.provenance]}</span>
                        {typeof u.confidencePct === 'number' && (
                          <span className="font-mono text-sky-800">({u.confidencePct}%)</span>
                        )}
                        {u.humanVerified && (
                          <span className="text-emerald-700 font-semibold">· تأیید انسانی</span>
                        )}
                      </span>
                    </div>
                  ))}
                  {liveResult.usedInputs.length === 0 && (
                    <div className="text-slate-400 py-2">ورودی محاسباتی ثبت نشده است.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Non-Medical Disclaimer */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
              <span>{liveResult.nonMedicalDisclaimerFa}</span>
            </div>
          </div>

          {/* Method-Specific Interactive Calculation Tables */}
          {selectedMethodDef?.configStatus === 'validated_configured' && (
            <ErgoInteractiveTables
              methodCode={draft.methodCode}
              inputs={draft.inputs}
              result={liveResult}
            />
          )}

          {/* Body-Region Exposure Map & Temporal Metrics */}
          <ErgoBodyMap
            methodCode={liveResult.methodCode}
            bodyRegions={liveResult.bodyRegions}
            temporalMetrics={liveResult.temporalMetrics}
          />

          {/* Initial Corrective Recommendations (Specialist Review & Direct CAPA Creation) */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden text-xs">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    توصیه‌های اصلاحی اولیه (پیشنهاد کمک‌تصمیم — نیازمند بررسی متخصص HSE/ارگونومی)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    هر توصیه را می‌توانید بپذیرید، ویرایش کنید، رد نمایید یا مستقیماً به ماژول CAPA ارجاع دهید.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenActions(draft.id)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                مدیریت کامل اقدامات ({toPersianDigits(draft.correctiveActions.length)})
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {activeStep5Suggestions.length === 0 ? (
                <div className="p-5 text-center text-slate-500">
                  پس از تکمیل ورودی‌های روش، توصیه‌های اولیه کنترلی اینجا نمایش داده می‌شوند.
                </div>
              ) : (
                activeStep5Suggestions.map(sug => {
                  const isEditing = editingSuggestionId === sug.id;
                  return (
                    <div key={sug.id} className="p-4 flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="text-[11px] text-slate-500">
                          <strong className="text-emerald-800">{CONTROL_HIERARCHY_META[sug.controlHierarchy].labelFa}</strong>
                          <span> · پیشنهاد اولیه غیرقطعی</span>
                        </div>
                        {isEditing ? (
                          <div className="space-y-2 pt-1">
                            <textarea
                              rows={2}
                              value={editingSuggestionText}
                              onChange={e => setEditingSuggestionText(e.target.value)}
                              className="w-full border border-emerald-400 rounded-lg p-2 bg-white text-xs"
                            />
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleWizardSuggestionDecision(sug, 'edited', { editedText: editingSuggestionText })
                                }
                                className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer"
                              >
                                ثبت به‌عنوان اقدام
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleWizardSuggestionDecision(sug, 'edited', {
                                    editedText: editingSuggestionText,
                                    sendToCapa: true
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer"
                              >
                                ثبت و ارجاع مستقیم به CAPA
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingSuggestionId(null)}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 cursor-pointer"
                              >
                                انصراف
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="font-semibold text-slate-900 leading-relaxed">
                            {sug.editedActionText || sug.proposedAction}
                          </div>
                        )}
                        <div className="text-[11px] text-slate-600">
                          <strong>علت: </strong>{sug.rationaleFa}
                        </div>
                      </div>

                      {!readOnly && (
                        <div className="shrink-0">
                          {sug.decision === 'pending' ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleWizardSuggestionDecision(sug, 'accepted')}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>پذیرش</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleWizardSuggestionDecision(sug, 'accepted', { sendToCapa: true })}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                              >
                                پذیرش و ارجاع به CAPA
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSuggestionId(sug.id);
                                  setEditingSuggestionText(sug.proposedAction);
                                }}
                                className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>ویرایش</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleWizardSuggestionDecision(sug, 'rejected')}
                                className="px-2 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>رد</span>
                              </button>
                            </div>
                          ) : (
                            <div className="text-[11px] font-semibold text-slate-600">
                              {sug.decision === 'accepted'
                                ? 'پذیرفته‌شده'
                                : sug.decision === 'edited'
                                ? 'ویرایش و پذیرفته‌شده'
                                : 'رد شده'}
                              {sug.decidedBy ? ` (${sug.decidedBy})` : ''}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 10-Stage Workflow & Approval Control */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">گردش کار ۱۰ مرحله‌ای و تأیید کارشناس</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  وضعیت تأیید فعلی:{' '}
                  <strong className="text-slate-900">
                    {liveResult.approvalStatus === 'approved'
                      ? `تأییدشده توسط ${liveResult.approvedBy || ''} (${liveResult.approvedAt || ''})`
                      : liveResult.approvalStatus === 'reviewed'
                      ? 'بازبینی‌شده توسط کارشناس'
                      : 'در انتظار بازبینی و تأیید'}
                  </strong>
                </p>
              </div>
              {!readOnly && (
                <select
                  value={draft.workflowStage}
                  onChange={e => setDraft({ ...draft, workflowStage: e.target.value as ErgoWorkflowStage })}
                  className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 font-semibold"
                >
                  {WORKFLOW_STAGES.map(w => (
                    <option key={w.key} value={w.key}>
                      {toPersianDigits(w.stepNum)}. {w.labelFa}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Visual 10-step bar */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[11px]">
              {WORKFLOW_STAGES.map(w => {
                const curIdx = WORKFLOW_STAGES.findIndex(x => x.key === draft.workflowStage);
                const idx = w.stepNum - 1;
                const done = idx < curIdx || draft.workflowStage === 'approved_closed';
                const current = idx === curIdx;
                return (
                  <div
                    key={w.key}
                    className={`px-2.5 py-1.5 rounded-lg border truncate ${
                      current
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : done
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}
                  >
                    {toPersianDigits(w.stepNum)}. {w.labelFa}
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                {!readOnly && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSave()}
                      className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>ذخیره تغییرات</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave({ markReviewed: true })}
                      className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-semibold cursor-pointer"
                    >
                      ثبت بازبینی کارشناس
                    </button>
                    {['system_admin', 'hse_manager', 'oh_expert'].includes(currentUser.role) && (
                      <button
                        type="button"
                        onClick={() => handleSave({ approveAndLock: true })}
                        className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>تأیید نهایی و قفل ارزیابی</span>
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenActions(draft.id)}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  اقدامات اصلاحی و CAPA ({toPersianDigits(draft.correctiveActions.length)})
                </button>
                <button
                  type="button"
                  onClick={() => onOpenReport({ ...draft, result: liveResult })}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  مشاهده و چاپ گزارش
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Step Navigation */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep(prev => Math.max(1, prev - 1) as 1 | 2 | 3 | 4 | 5)}
          className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
          <span>مرحله قبل</span>
        </button>

        {step < 5 ? (
          <button
            type="button"
            onClick={() => setStep(prev => Math.min(5, prev + 1) as 1 | 2 | 3 | 4 | 5)}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>مرحله بعد</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <div className="text-xs text-slate-500">پایان گام‌های ارزیابی</div>
        )}
      </div>
    </div>
  );
};
