// ============================================================================
// Section 5: Ergonomic Corrective Actions, Hierarchy of Controls & CAPA Link
// اقدامات اصلاحی ارگونومی، پیشنهادهای غیرقطعی با علت (پذیرش/ویرایش/رد) و اتصال به CAPA
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Lightbulb,
  Plus,
  X
} from 'lucide-react';
import {
  CAPANavIntent,
  ErgoAISuggestion,
  ErgoAssessmentRecord,
  ErgoBodyRegionKey,
  ErgoControlHierarchy,
  ErgoCorrectiveAction,
  UserProfile
} from '../../../types';
import { db } from '../../../services/storage';
import {
  BODY_REGIONS_ORDER,
  CONTROL_HIERARCHY_META,
  generateNonDefinitiveSuggestions
} from '../../../services/ergonomicsEngine';
import { toPersianDigits } from '../../../utils/persianDate';

interface ErgoActionsTabProps {
  assessments: ErgoAssessmentRecord[];
  initialAssessmentId?: string;
  currentUser: UserProfile;
  onUpdatedAssessment: (updated: ErgoAssessmentRecord) => void;
  onOpenCapa?: (intent: CAPANavIntent) => void;
  onDataChanged?: () => void;
}

const HIERARCHY_ORDER: ErgoControlHierarchy[] = [
  'elimination',
  'substitution',
  'engineering',
  'administrative',
  'ppe'
];

export const ErgoActionsTab: React.FC<ErgoActionsTabProps> = ({
  assessments,
  initialAssessmentId,
  currentUser,
  onUpdatedAssessment,
  onOpenCapa,
  onDataChanged
}) => {
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>(
    initialAssessmentId || assessments[0]?.id || ''
  );
  const [showNewForm, setShowNewForm] = useState(false);
  const [editingSuggestionId, setEditingSuggestionId] = useState<string | null>(null);
  const [editingSuggestionText, setEditingSuggestionText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // New Action form state
  const [finding, setFinding] = useState('');
  const [bodyRegion, setBodyRegion] = useState<ErgoBodyRegionKey | 'whole_body'>('trunk_low_back');
  const [proposedAction, setProposedAction] = useState('');
  const [controlHierarchy, setControlHierarchy] = useState<ErgoControlHierarchy>('engineering');
  const [responsibleName, setResponsibleName] = useState('');
  const [priority, setPriority] = useState<ErgoCorrectiveAction['priority']>('high');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().substring(0, 10)
  );
  const [status, setStatus] = useState<ErgoCorrectiveAction['status']>('open');
  const [executionEvidence, setExecutionEvidence] = useState('');
  const [effectivenessCriteria, setEffectivenessCriteria] = useState('');
  const [reassessmentId, setReassessmentId] = useState('');
  const [residualRiskSummary, setResidualRiskSummary] = useState('');

  const selectedAssessment = useMemo(
    () => assessments.find(a => a.id === selectedAssessmentId) || assessments[0] || null,
    [assessments, selectedAssessmentId]
  );

  const todayIso = new Date().toISOString().substring(0, 10);

  const reassessmentOptions = useMemo(
    () => assessments.filter(a => selectedAssessment && a.id !== selectedAssessment.id),
    [assessments, selectedAssessment]
  );

  const saveUpdatedRecord = (
    target: ErgoAssessmentRecord,
    nextActions: ErgoCorrectiveAction[],
    nextSuggestions: ErgoAISuggestion[],
    summaryFa: string
  ) => {
    const saved = db.saveErgoV2Assessment(
      {
        ...target,
        correctiveActions: nextActions,
        suggestions: nextSuggestions,
        workflowStage:
          target.workflowStage === 'result_recorded' || target.workflowStage === 'expert_review'
            ? 'capa_tracking'
            : target.workflowStage
      },
      {
        sectionFa: 'مدیریت اقدامات اصلاحی ارگونومی',
        summaryFa
      }
    );
    onUpdatedAssessment(saved);
    onDataChanged?.();
  };

  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssessment || !finding.trim() || !proposedAction.trim()) return;

    const newAction: ErgoCorrectiveAction = {
      id: `eact_ca_${Date.now()}`,
      assessmentId: selectedAssessment.id,
      findingOrRiskFactor: finding.trim(),
      bodyRegion,
      activityName: selectedAssessment.activityName,
      proposedAction: proposedAction.trim(),
      controlHierarchy,
      responsibleName: responsibleName.trim() || 'سرپرست واحد / مهندسی صنایع',
      priority,
      dueDate,
      status,
      executionEvidence: executionEvidence.trim(),
      effectivenessCriteria: effectivenessCriteria.trim() || 'کاهش سطح ریسک در ارزیابی مجدد با همان روش',
      reassessmentId: reassessmentId || undefined,
      residualRiskSummary: residualRiskSummary.trim() || undefined,
      createdAt: new Date().toLocaleDateString('fa-IR'),
      createdBy: currentUser.name
    };

    saveUpdatedRecord(
      selectedAssessment,
      [newAction, ...selectedAssessment.correctiveActions],
      selectedAssessment.suggestions,
      `ثبت اقدام اصلاحی جدید (${CONTROL_HIERARCHY_META[controlHierarchy].labelFa}) برای ${selectedAssessment.assessmentNumber}`
    );

    setFinding('');
    setProposedAction('');
    setExecutionEvidence('');
    setEffectivenessCriteria('');
    setResidualRiskSummary('');
    setShowNewForm(false);
    setNotice('اقدام اصلاحی ارگونومی ثبت شد. می‌توانید آن را مستقیماً به ماژول CAPA سامانه ارسال کنید.');
  };

  const handlePushActionToGlobalCapa = (action: ErgoCorrectiveAction) => {
    if (!selectedAssessment) return;
    if (action.linkedCapaId && onOpenCapa) {
      onOpenCapa({ mode: 'view_capa', capaId: action.linkedCapaId });
      return;
    }

    const regionLabel =
      action.bodyRegion === 'whole_body'
        ? 'کل بدن'
        : BODY_REGIONS_ORDER.find(r => r.key === action.bodyRegion)?.labelFa || action.bodyRegion;

    const createdCapa = db.addCAPA({
      code: `CAPA-ERG-${Date.now().toString().slice(-4)}`,
      origin: 'ergonomics',
      sourceRef: {
        sourceType: 'ergonomics',
        sourceModuleKey: 'mod-erg',
        sourceModuleLabelFa: 'ارگونومی و اختلالات اسکلتی-عضلانی',
        sourceRecordId: selectedAssessment.id,
        sourceRecordCode: selectedAssessment.assessmentNumber,
        sourceRecordTitle: `${selectedAssessment.title} (${selectedAssessment.methodCode})`,
        sourceDetectedAt: selectedAssessment.assessmentDate,
        sourceLocation: `${selectedAssessment.departmentName} — ${selectedAssessment.workstationLocation}`,
        sourceReporterName: selectedAssessment.evaluatorName,
        sourceRiskLevel: action.priority
      },
      title: `اصلاح ارگونومی (${regionLabel}) — ${action.activityName}`,
      description: `یافته: ${action.findingOrRiskFactor} | نوع کنترل: ${CONTROL_HIERARCHY_META[action.controlHierarchy].labelFa} | اقدام: ${action.proposedAction} | معیار اثربخشی: ${action.effectivenessCriteria}`,
      assignedToName: action.responsibleName,
      priority: action.priority,
      createdDate: todayIso,
      dueDate: action.dueDate,
      status: action.status === 'verified' ? 'closed' : action.status === 'in_progress' ? 'in_progress' : 'open',
      completionPercentage: action.status === 'verified' ? 100 : action.status === 'implemented' ? 85 : action.status === 'in_progress' ? 40 : 0
    });

    const nextActions = selectedAssessment.correctiveActions.map(a =>
      a.id === action.id ? { ...a, linkedCapaId: createdCapa.id, linkedCapaCode: createdCapa.code } : a
    );
    const nextLinks = {
      ...selectedAssessment.systemLinks,
      capaIds: Array.from(new Set([...selectedAssessment.systemLinks.capaIds, createdCapa.id]))
    };

    const saved = db.saveErgoV2Assessment(
      { ...selectedAssessment, correctiveActions: nextActions, systemLinks: nextLinks },
      {
        sectionFa: 'اتصال به ماژول CAPA',
        summaryFa: `اقدام اصلاحی ارگونومی با کد ${createdCapa.code} در ماژول CAPA ثبت و پیوند داده شد.`
      }
    );
    onUpdatedAssessment(saved);
    onDataChanged?.();
    setNotice(`اقدام اصلاحی با کد ${createdCapa.code} در ماژول CAPA ثبت و به این ارزیابی پیوند داده شد.`);
  };

  const handleUpdateActionField = (
    actionId: string,
    patch: Partial<ErgoCorrectiveAction>
  ) => {
    if (!selectedAssessment) return;
    const nextActions = selectedAssessment.correctiveActions.map(a =>
      a.id === actionId ? { ...a, ...patch } : a
    );
    saveUpdatedRecord(
      selectedAssessment,
      nextActions,
      selectedAssessment.suggestions,
      `به‌روزرسانی وضعیت/شواهد اقدام اصلاحی در ${selectedAssessment.assessmentNumber}`
    );
  };

  // Non-definitive suggestion decision handlers (Accept / Edit / Reject)
  const handleRefreshSuggestions = () => {
    if (!selectedAssessment) return;
    const generated = generateNonDefinitiveSuggestions(selectedAssessment);
    saveUpdatedRecord(
      selectedAssessment,
      selectedAssessment.correctiveActions,
      generated,
      `تولید مجدد پیشنهادهای غیرقطعی کنترل برای ${selectedAssessment.assessmentNumber}`
    );
  };

  const handleDecideSuggestion = (
    sug: ErgoAISuggestion,
    decision: 'accepted' | 'edited' | 'rejected',
    editedText?: string
  ) => {
    if (!selectedAssessment) return;
    const finalActionText = decision === 'edited' && editedText?.trim() ? editedText.trim() : sug.proposedAction;
    const nextSuggestions = selectedAssessment.suggestions.map(s =>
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

    let nextActions = [...selectedAssessment.correctiveActions];
    if (decision === 'accepted' || decision === 'edited') {
      nextActions = [
        {
          id: `eact_ca_${Date.now()}`,
          assessmentId: selectedAssessment.id,
          findingOrRiskFactor: sug.rationaleFa,
          bodyRegion: sug.bodyRegion || 'whole_body',
          activityName: selectedAssessment.activityName,
          proposedAction: finalActionText,
          controlHierarchy: sug.controlHierarchy,
          responsibleName: 'سرپرست واحد و مهندسی تولید',
          priority:
            selectedAssessment.result.riskTier === 'very_high'
              ? 'critical'
              : selectedAssessment.result.riskTier === 'high'
              ? 'high'
              : 'medium',
          dueDate: new Date(Date.now() + 30 * 86400000).toISOString().substring(0, 10),
          status: 'open',
          executionEvidence: '',
          effectivenessCriteria: `کاهش سطح ریسک در ارزیابی مجدد با روش ${selectedAssessment.methodCode}`,
          fromNonDefinitiveSuggestion: true,
          createdAt: new Date().toLocaleDateString('fa-IR'),
          createdBy: currentUser.name
        },
        ...nextActions
      ];
    }

    saveUpdatedRecord(
      selectedAssessment,
      nextActions,
      nextSuggestions,
      decision === 'rejected'
        ? `رد پیشنهاد غیرقطعی کنترل توسط ${currentUser.name}`
        : `پذیرش/ویرایش پیشنهاد غیرقطعی و تبدیل به اقدام اصلاحی توسط ${currentUser.name}`
    );
    setEditingSuggestionId(null);
    setNotice(
      decision === 'rejected'
        ? 'پیشنهاد توسط کارشناس رد شد و در تاریخچه ثبت گردید.'
        : 'پیشنهاد پس از تأیید کارشناس به فهرست اقدامات اصلاحی اضافه شد.'
    );
  };

  if (!selectedAssessment) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
        ابتدا یک ارزیابی ارگونومی ثبت کنید تا اقدامات اصلاحی آن مدیریت شود.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Assessment Selector & New Action CTA */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700">پرونده ارزیابی انتخاب‌شده:</span>
          <select
            value={selectedAssessment.id}
            onChange={e => setSelectedAssessmentId(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 font-semibold text-slate-900 max-w-md"
          >
            {assessments.map(a => (
              <option key={a.id} value={a.id}>
                {a.assessmentNumber} — {a.title} ({a.methodCode})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm(v => !v)}
          className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{showNewForm ? 'بستن فرم اقدام' : 'ثبت اقدام اصلاحی جدید'}</span>
        </button>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-[11px] cursor-pointer">
            بستن
          </button>
        </div>
      )}

      {/* New Corrective Action Form */}
      {showNewForm && (
        <form onSubmit={handleAddAction} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
          <div className="font-bold text-sm text-slate-900 pb-2 border-b border-slate-100">
            ثبت اقدام اصلاحی جدید برای {selectedAssessment.assessmentNumber} ({selectedAssessment.activityName})
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">یافته یا عامل ریسک ارگونومیکی *</label>
              <input
                required
                type="text"
                value={finding}
                onChange={e => setFinding(e.target.value)}
                placeholder="مثلاً خمش بیش از ۴۵ درجه تنه و فاصله افقی زیاد بار..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">ناحیه بدن مرتبط</label>
              <select
                value={bodyRegion}
                onChange={e => setBodyRegion(e.target.value as ErgoBodyRegionKey | 'whole_body')}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              >
                <option value="whole_body">کل بدن</option>
                {BODY_REGIONS_ORDER.map(r => (
                  <option key={r.key} value={r.key}>
                    {r.labelFa}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block font-semibold text-slate-700 mb-1">اقدام پیشنهادی *</label>
              <textarea
                required
                rows={2}
                value={proposedAction}
                onChange={e => setProposedAction(e.target.value)}
                placeholder="شرح دقیق اقدام اصلاحی بر اساس سلسله‌مراتب کنترل..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">نوع کنترل (سلسله‌مراتب کنترل)</label>
              <select
                value={controlHierarchy}
                onChange={e => setControlHierarchy(e.target.value as ErgoControlHierarchy)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              >
                {HIERARCHY_ORDER.map(h => (
                  <option key={h} value={h}>
                    {CONTROL_HIERARCHY_META[h].labelFa}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">مسئول اجرا</label>
              <input
                type="text"
                value={responsibleName}
                onChange={e => setResponsibleName(e.target.value)}
                placeholder="نام مسئول یا واحد مجری"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">اولویت</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as ErgoCorrectiveAction['priority'])}
                  className="w-full border border-slate-200 rounded-lg px-2 py-2 bg-slate-50"
                >
                  <option value="critical">بحرانی</option>
                  <option value="high">بالا</option>
                  <option value="medium">متوسط</option>
                  <option value="low">پایین</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">مهلت اجرا</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-2 py-2 bg-slate-50 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">معیار اثربخشی</label>
              <input
                type="text"
                value={effectivenessCriteria}
                onChange={e => setEffectivenessCriteria(e.target.value)}
                placeholder="مثلاً کاهش REBA به زیر ۴ یا LI به ≤ ۱"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">شواهد اجرا</label>
              <input
                type="text"
                value={executionEvidence}
                onChange={e => setExecutionEvidence(e.target.value)}
                placeholder="شماره درخواست کار، عکس بعد از اصلاح، صورتجلسه..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">وضعیت اقدام</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as ErgoCorrectiveAction['status'])}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              >
                <option value="open">باز</option>
                <option value="in_progress">در دست اجرا</option>
                <option value="implemented">اجرا شده (در انتظار ارزیابی مجدد)</option>
                <option value="verified">اثربخشی تأیید شده</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">پیوند به ارزیابی مجدد پس از اقدام</label>
              <select
                value={reassessmentId}
                onChange={e => setReassessmentId(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              >
                <option value="">هنوز ثبت نشده</option>
                {reassessmentOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>
                    {opt.assessmentNumber} — {opt.title} ({opt.result.finalScore ?? '—'})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">خلاصه ریسک باقیمانده</label>
              <input
                type="text"
                value={residualRiskSummary}
                onChange={e => setResidualRiskSummary(e.target.value)}
                placeholder="نتیجه ارزیابی مجدد و سطح ریسک باقیمانده پس از اجرای اصلاح..."
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50"
              />
            </div>
          </div>

          {/* Anti-training-substitution safeguard */}
          {(controlHierarchy === 'administrative' || controlHierarchy === 'ppe') && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                <strong>یادآوری سلسله‌مراتب کنترل:</strong> آموزش و کنترل اداری یا تجهیزات حفاظت فردی جایگزین اصلاح طراحی نامناسب کار نیستند. در صورت امکان، کنترل‌های حذف، جایگزینی یا اصلاح مهندسی ایستگاه کار را در اولویت قرار دهید.
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer"
            >
              ذخیره اقدام اصلاحی
            </button>
          </div>
        </form>
      )}

      {/* Non-Definitive Intelligent Suggestions Panel */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                پیشنهادهای غیرقطعی کنترل بر اساس سلسله‌مراتب (نیازمند بررسی کارشناس)
              </h4>
              <p className="text-[11px] text-slate-500">
                این موارد صرفاً پیشنهاد کمک‌تصمیم هستند؛ کارشناس می‌تواند هر پیشنهاد را بپذیرد، ویرایش کند یا رد نماید.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRefreshSuggestions}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
          >
            به‌روزرسانی پیشنهادها
          </button>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {selectedAssessment.suggestions.length === 0 ? (
            <div className="p-6 text-center text-slate-500">
              پیشنهادی برای این پرونده ثبت نشده است؛ روی «به‌روزرسانی پیشنهادها» کلیک کنید.
            </div>
          ) : (
            selectedAssessment.suggestions.map(sug => {
              const isEditing = editingSuggestionId === sug.id;
              return (
                <div key={sug.id} className="p-4 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="text-[11px] text-slate-500">
                        <strong className="text-emerald-800">
                          {CONTROL_HIERARCHY_META[sug.controlHierarchy].labelFa}
                        </strong>
                        <span> · پیشنهاد غیرقطعی</span>
                        {sug.bodyRegion && (
                          <>
                            <span> · ناحیه: </span>
                            <span>
                              {BODY_REGIONS_ORDER.find(r => r.key === sug.bodyRegion)?.labelFa || sug.bodyRegion}
                            </span>
                          </>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-2 pt-1">
                          <textarea
                            rows={2}
                            value={editingSuggestionText}
                            onChange={e => setEditingSuggestionText(e.target.value)}
                            className="w-full border border-emerald-400 rounded-lg p-2 bg-white text-xs"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDecideSuggestion(sug, 'edited', editingSuggestionText)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer"
                            >
                              ثبت نسخه ویرایش‌شده به‌عنوان اقدام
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

                      <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                        <strong>علت پیشنهاد: </strong>
                        {sug.rationaleFa}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {sug.decision === 'pending' ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDecideSuggestion(sug, 'accepted')}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>پذیرش</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSuggestionId(sug.id);
                              setEditingSuggestionText(sug.proposedAction);
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>ویرایش</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecideSuggestion(sug, 'rejected')}
                            className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 font-medium inline-flex items-center gap-1 cursor-pointer"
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
                            : 'رد شده توسط کارشناس'}{' '}
                          {sug.decidedBy ? `(${sug.decidedBy})` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Registered Corrective Actions List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-900">
            اقدامات اصلاحی ثبت‌شده ({toPersianDigits(selectedAssessment.correctiveActions.length)})
          </h4>
        </div>

        {selectedAssessment.correctiveActions.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            هنوز اقدام اصلاحی برای این ارزیابی ثبت نشده است.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 text-xs">
            {selectedAssessment.correctiveActions.map(act => {
              const isOverdue =
                act.status !== 'verified' && act.status !== 'implemented' && act.dueDate < todayIso;
              const regionFa =
                act.bodyRegion === 'whole_body'
                  ? 'کل بدن'
                  : BODY_REGIONS_ORDER.find(r => r.key === act.bodyRegion)?.labelFa || act.bodyRegion;
              return (
                <div key={act.id} className="p-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <strong className="text-slate-800">{CONTROL_HIERARCHY_META[act.controlHierarchy].labelFa}</strong>
                        <span>·</span>
                        <span>ناحیه: {regionFa}</span>
                        <span>·</span>
                        <span>مسئول: {act.responsibleName}</span>
                        <span>·</span>
                        <span className={`font-mono tabular-nums ${isOverdue ? 'text-rose-700 font-bold' : ''}`}>
                          مهلت: {act.dueDate} {isOverdue ? '(عقب‌افتاده)' : ''}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900">{act.proposedAction}</div>
                      <div className="text-slate-600">
                        <strong>یافته / عامل ریسک:</strong> {act.findingOrRiskFactor}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        value={act.status}
                        onChange={e =>
                          handleUpdateActionField(act.id, {
                            status: e.target.value as ErgoCorrectiveAction['status']
                          })
                        }
                        className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-xs font-medium"
                      >
                        <option value="open">باز</option>
                        <option value="in_progress">در دست اجرا</option>
                        <option value="implemented">اجرا شده</option>
                        <option value="verified">اثربخشی تأییدشده</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handlePushActionToGlobalCapa(act)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          act.linkedCapaId
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {act.linkedCapaId ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>متصل به {act.linkedCapaCode || 'CAPA'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </>
                        ) : (
                          <span>ارسال به ماژول CAPA</span>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                    <div>
                      <strong>شواهد اجرا: </strong>
                      {act.executionEvidence || 'ثبت نشده'}
                    </div>
                    <div>
                      <strong>معیار اثربخشی: </strong>
                      {act.effectivenessCriteria || '—'}
                    </div>
                    <div>
                      <strong>ریسک باقیمانده: </strong>
                      {act.residualRiskSummary || 'در انتظار ارزیابی مجدد'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
