// ============================================================================
// CapaCreateModal: Unified Source Deficiency Picker + Manual Entry + Suggestions
// ایجاد اقدام اصلاحی از کلیه ماژول‌های سیستم (با جلوگیری از تکرار) یا ثبت دستی مورد جدید
// ============================================================================

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpLeft,
  CheckCircle2,
  Database,
  FilePlus2,
  Lightbulb,
  Lock,
  Paperclip,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { db } from '../../../services/storage';
import {
  CAPA_SOURCE_REGISTRY,
  collectAllSourceDeficiencies,
  generateCapaSuggestions,
  getCapaPermissions,
  getRiskLabelFa,
  getStageMeta,
  resolveCapaWorkflowStage
} from '../../../services/capaEngine';
import {
  CAPAAttachment,
  CAPAItem,
  CAPANavIntent,
  CAPASourceDeficiencyItem,
  CAPASourceType,
  CAPASuggestionBundle,
  UserProfile
} from '../../../types';
import { toPersianDigits } from '../../../utils/persianDate';
import { CapaSuggestionPanel } from './CapaSuggestionPanel';

interface CapaCreateModalProps {
  currentUser: UserProfile;
  initialIntent?: CAPANavIntent | null;
  onClose: () => void;
  onCreated: (created: CAPAItem) => void;
  onViewExistingCapa: (capaId: string) => void;
}

export const CapaCreateModal: React.FC<CapaCreateModalProps> = ({
  currentUser,
  initialIntent,
  onClose,
  onCreated,
  onViewExistingCapa
}) => {
  const perms = useMemo(() => getCapaPermissions(currentUser), [currentUser]);
  const allCapas = useMemo(() => db.getCAPAs(), []);
  const hrEmployees = useMemo(() => db.getEmployees(), []);
  const departments = useMemo(() => db.getDepartments(), []);
  const activeCompany = useMemo(() => db.getActiveCompany(), []);

  const { bySource, all: allDeficiencies } = useMemo(
    () => collectAllSourceDeficiencies(currentUser, allCapas),
    [currentUser, allCapas]
  );

  // Mode: 'from_source' vs 'manual'
  const [entryMode, setEntryMode] = useState<'from_source' | 'manual'>('from_source');
  const [selectedSourceType, setSelectedSourceType] = useState<CAPASourceType>(
    initialIntent?.sourceType && initialIntent.sourceType !== 'manual'
      ? initialIntent.sourceType
      : 'inspection'
  );
  const [sourceSearch, setSourceSearch] = useState('');
  const [showAlreadyLinked, setShowAlreadyLinked] = useState(
    Boolean(initialIntent?.sourceRecordId)
  );
  const [selectedDeficiency, setSelectedDeficiency] = useState<CAPASourceDeficiencyItem | null>(
    null
  );

  // Duplicate override (only for authorized roles when linking to an already-CAPA'd record)
  const [allowDuplicateOverride, setAllowDuplicateOverride] = useState(false);
  const [duplicateOverrideReason, setDuplicateOverrideReason] = useState('');

  // Form fields (shared between source-linked & manual)
  const [manualCategory, setManualCategory] = useState<CAPASourceType>('manual');
  const [title, setTitle] = useState('');
  const [deficiencyDescription, setDeficiencyDescription] = useState('');
  const [locationOrUnit, setLocationOrUnit] = useState('');
  const [equipmentName, setEquipmentName] = useState('');
  const [detectedDateTime, setDetectedDateTime] = useState(
    `${new Date().toISOString().substring(0, 10)} ${new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit'
    })}`
  );
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [immediateContainment, setImmediateContainment] = useState('');
  const [rootCauseMethod, setRootCauseMethod] = useState<'none' | '5why' | 'fishbone' | 'both'>(
    '5why'
  );
  const [rootCauseSummary, setRootCauseSummary] = useState('');
  const [rootWhy1, setRootWhy1] = useState('');
  const [rootWhy2, setRootWhy2] = useState('');
  const [rootWhy3, setRootWhy3] = useState('');
  const [proposedAction, setProposedAction] = useState('');
  const [assignedToName, setAssignedToName] = useState(activeCompany.hseManagerName || currentUser.name);
  const [assignedUnit, setAssignedUnit] = useState(departments[0]?.name || 'واحد HSE');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().substring(0, 10)
  );
  const [estimatedResourcesOrCost, setEstimatedResourcesOrCost] = useState('');
  const [verificationMethod, setVerificationMethod] = useState('');
  const [evidenceNoteHint, setEvidenceNoteHint] = useState('');
  const [initialAttachments, setInitialAttachments] = useState<CAPAAttachment[]>([]);

  // Assistive Suggestion State
  const [suggestionBundle, setSuggestionBundle] = useState<CAPASuggestionBundle | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Apply selected deficiency auto-fill
  const applyDeficiencySelection = (item: CAPASourceDeficiencyItem) => {
    setSelectedDeficiency(item);
    setAllowDuplicateOverride(false);
    setDuplicateOverrideReason('');
    setFormError(null);
    setSuggestionBundle(null);

    setTitle(item.title);
    setDeficiencyDescription(item.deficiencyDescription);
    setLocationOrUnit(item.locationOrUnit);
    setEquipmentName(item.equipmentName || '');
    setDetectedDateTime(item.detectedDate);
    setRiskLevel(item.riskLevel);
    setPriority(item.riskLevel);
    setImmediateContainment(item.existingImmediateAction || '');
    setProposedAction(item.suggestedActionHint || '');
    if (item.existingRootCauses5Why && item.existingRootCauses5Why.length > 0) {
      setRootCauseMethod('5why');
      setRootWhy1(item.existingRootCauses5Why[0] || '');
      setRootWhy2(item.existingRootCauses5Why[1] || '');
      setRootWhy3(item.existingRootCauses5Why[2] || '');
      setRootCauseSummary(item.existingRootCauses5Why[item.existingRootCauses5Why.length - 1] || '');
    } else {
      setRootWhy1('');
      setRootWhy2('');
      setRootWhy3('');
      setRootCauseSummary('');
    }

    // Set risk-calibrated default due date
    const days =
      item.riskLevel === 'critical'
        ? 3
        : item.riskLevel === 'high'
        ? 7
        : item.riskLevel === 'medium'
        ? 15
        : 30;
    setDueDate(new Date(Date.now() + days * 86400000).toISOString().substring(0, 10));
  };

  // Auto-select source record when navigated from a source module
  useEffect(() => {
    if (initialIntent?.mode === 'create_from_source' && initialIntent.sourceRecordId) {
      setEntryMode('from_source');
      if (initialIntent.sourceType) {
        setSelectedSourceType(initialIntent.sourceType);
      }
      const match = allDeficiencies.find(
        d =>
          d.sourceRecordId === initialIntent.sourceRecordId &&
          (!initialIntent.sourceSubItemId || d.sourceSubItemId === initialIntent.sourceSubItemId) &&
          (!initialIntent.sourceType || d.sourceType === initialIntent.sourceType)
      );
      if (match) {
        if (match.existingCapaIds.length > 0) {
          setShowAlreadyLinked(true);
        }
        applyDeficiencySelection(match);
      }
    }
  }, [initialIntent, allDeficiencies]);

  const currentSourceItems = useMemo(() => {
    const base = bySource[selectedSourceType] || [];
    return base.filter(item => {
      if (!showAlreadyLinked && item.existingCapaIds.length > 0) return false;
      if (!sourceSearch.trim()) return true;
      const q = sourceSearch.trim().toLowerCase();
      return (
        item.recordCode.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.deficiencyDescription.toLowerCase().includes(q) ||
        item.locationOrUnit.toLowerCase().includes(q)
      );
    });
  }, [bySource, selectedSourceType, showAlreadyLinked, sourceSearch]);

  const existingCapasForSelected = useMemo(() => {
    if (!selectedDeficiency || selectedDeficiency.existingCapaIds.length === 0) return [];
    return selectedDeficiency.existingCapaIds
      .map(id => allCapas.find(c => c.id === id))
      .filter(Boolean) as CAPAItem[];
  }, [selectedDeficiency, allCapas]);

  const isBlockedByDuplicate =
    entryMode === 'from_source' &&
    existingCapasForSelected.length > 0 &&
    (!perms.canCreateDuplicateForSameSource ||
      !allowDuplicateOverride ||
      duplicateOverrideReason.trim().length < 8);

  const handleUploadAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const att: CAPAAttachment = {
        id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        name: file.name,
        type: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        uploadedBy: currentUser.name,
        uploadedAt: new Date().toLocaleString('fa-IR')
      };
      setInitialAttachments(prev => [...prev, att]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRequestSuggestions = () => {
    const bundle = generateCapaSuggestions(
      {
        sourceType: entryMode === 'from_source' ? selectedSourceType : manualCategory,
        title,
        deficiencyDescription,
        locationOrUnit,
        equipmentName,
        riskLevel,
        existingRootCause: rootCauseSummary || rootWhy1,
        isConfidentialMedical: selectedDeficiency?.isConfidentialMedical
      },
      currentUser
    );
    setSuggestionBundle(bundle);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!perms.canCreate) {
      setFormError('نقش کاربری شما مجوز ایجاد اقدام اصلاحی جدید را ندارد.');
      return;
    }

    if (entryMode === 'from_source' && !selectedDeficiency) {
      setFormError('لطفاً ابتدا یک مورد نقص را از فهرست منبع انتخاب کنید یا به حالت «ثبت دستی مورد جدید» بروید.');
      return;
    }

    if (isBlockedByDuplicate) {
      setFormError(
        'برای این رکورد قبلاً اقدام اصلاحی فعال ثبت شده است. از ایجاد تکراری جلوگیری شد؛ می‌توانید اقدام موجود را مشاهده کنید یا در صورت داشتن مجوز، دلیل ثبت اقدام تکمیلی را بنویسید.'
      );
      return;
    }

    if (!title.trim() || !deficiencyDescription.trim()) {
      setFormError('عنوان و شرح دقیق نقص یا عدم انطباق الزامی است.');
      return;
    }

    const originType: CAPASourceType =
      entryMode === 'from_source' && selectedDeficiency
        ? selectedDeficiency.sourceType
        : manualCategory;

    const codePrefix =
      originType === 'inspection'
        ? 'INS'
        : originType === 'permit'
        ? 'PTW'
        : originType === 'incident'
        ? 'INC'
        : originType === 'hazard_monitoring'
        ? 'OH'
        : originType === 'occupational_medicine'
        ? 'OHM'
        : originType === 'equipment'
        ? 'EQ'
        : originType === 'risk_assessment'
        ? 'RSK'
        : 'MAN';

    const whys = [rootWhy1, rootWhy2, rootWhy3].map(s => s.trim()).filter(Boolean);

    const created = db.addCAPA({
      code: `CAPA-${codePrefix}-${Date.now().toString().slice(-4)}`,
      origin: originType,
      title: title.trim(),
      deficiencyDescription: deficiencyDescription.trim(),
      description: (proposedAction.trim() || deficiencyDescription.trim()) + (evidenceNoteHint.trim() ? ` | شواهد مورد انتظار: ${evidenceNoteHint.trim()}` : ''),
      sourceRef:
        entryMode === 'from_source' && selectedDeficiency
          ? {
              sourceType: selectedDeficiency.sourceType,
              sourceModuleKey: selectedDeficiency.sourceModuleKey,
              sourceModuleLabelFa: selectedDeficiency.sourceModuleLabelFa,
              sourceRecordId: selectedDeficiency.sourceRecordId,
              sourceSubItemId: selectedDeficiency.sourceSubItemId,
              sourceRecordCode: selectedDeficiency.recordCode,
              sourceRecordTitle: selectedDeficiency.title,
              sourceLocation: selectedDeficiency.locationOrUnit,
              sourceDetectedAt: selectedDeficiency.detectedDate,
              sourceReporterName: selectedDeficiency.reporterName,
              sourceRiskLevel: selectedDeficiency.riskLevel,
              isConfidentialMedical: selectedDeficiency.isConfidentialMedical,
              duplicateOverrideReason: allowDuplicateOverride
                ? duplicateOverrideReason.trim()
                : undefined
            }
          : undefined,
      locationOrUnit: locationOrUnit.trim(),
      equipmentName: equipmentName.trim() || undefined,
      detectedDateTime: detectedDateTime.trim(),
      riskLevel,
      rootCauseMethod: whys.length > 0 || rootCauseSummary.trim() ? rootCauseMethod : 'none',
      rootCauseSummary: rootCauseSummary.trim() || undefined,
      rootCauses5Why: whys.length > 0 ? whys : undefined,
      immediateContainment: immediateContainment.trim() || undefined,
      proposedAction: proposedAction.trim() || undefined,
      estimatedResourcesOrCost: estimatedResourcesOrCost.trim() || undefined,
      assignedToName: assignedToName.trim() || currentUser.name,
      assignedUnit: assignedUnit.trim() || undefined,
      priority,
      createdDate: new Date().toISOString().substring(0, 10),
      dueDate,
      createdByName: currentUser.name,
      createdByRole: currentUser.role,
      completionPercentage: 0,
      initialAttachments,
      verificationMethod: verificationMethod.trim() || undefined,
      workflowStage: proposedAction.trim() ? 'pending_approval' : 'new',
      status: proposedAction.trim() ? 'in_progress' : 'open'
    });

    onCreated(created);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50 shrink-0">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              ثبت اقدام اصلاحی و پیشگیرانه جدید (CAPA)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              انتخاب مستقیم نقص از ماژول‌های فعال سیستم با پیوند دوطرفه و کنترل عدم تکرار، یا ثبت دستی مورد جدید
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Segmented Switcher */}
        <div className="px-5 py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setEntryMode('from_source');
                setFormError(null);
              }}
              className={`px-3.5 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                entryMode === 'from_source'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>انتخاب نقص از ماژول‌های سیستم ({toPersianDigits(allDeficiencies.filter(d => d.existingCapaIds.length === 0).length)} مورد باز)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEntryMode('manual');
                setSelectedDeficiency(null);
                setFormError(null);
                setSuggestionBundle(null);
              }}
              className={`px-3.5 py-1.5 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                entryMode === 'manual'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>ثبت دستی مورد جدید</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleRequestSuggestions}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>دریافت پیشنهاد برای تکمیل اقدام</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* SOURCE PICKER PANEL */}
          {entryMode === 'from_source' && (
            <div className="space-y-4 pb-5 border-b border-slate-200">
              {/* Source Module Selector Grid */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-800">
                    گام ۱: انتخاب منبع نقص از ماژول‌های فعال سیستم
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showAlreadyLinked}
                      onChange={e => setShowAlreadyLinked(e.target.checked)}
                      className="rounded text-emerald-600"
                    />
                    <span>نمایش مواردی که قبلاً CAPA دارند</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {CAPA_SOURCE_REGISTRY.map(src => {
                    const items = bySource[src.sourceType] || [];
                    const openCount = items.filter(i => i.existingCapaIds.length === 0).length;
                    const active = selectedSourceType === src.sourceType;

                    return (
                      <button
                        key={src.sourceType}
                        type="button"
                        onClick={() => {
                          setSelectedSourceType(src.sourceType);
                          setSourceSearch('');
                        }}
                        className={`text-right p-2.5 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold truncate">{src.shortLabelFa}</span>
                          <span
                            className={`font-mono text-[11px] tabular-nums font-bold ${
                              active
                                ? 'text-emerald-300'
                                : openCount > 0
                                ? 'text-rose-600'
                                : 'text-slate-400'
                            }`}
                          >
                            {toPersianDigits(openCount)}/{toPersianDigits(items.length)}
                          </span>
                        </div>
                        {src.isConfidentialMedical && (
                          <div
                            className={`text-[10px] mt-0.5 flex items-center gap-1 ${
                              active ? 'text-amber-300' : 'text-amber-700'
                            }`}
                          >
                            <Lock className="w-3 h-3 shrink-0" />
                            <span>محرمانگی پزشکی</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Search & Select Defect Row */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-800">
                    گام ۲: انتخاب مورد نقص نیازمند پیگیری ({toPersianDigits(currentSourceItems.length)} مورد)
                  </span>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5" />
                    <input
                      type="text"
                      value={sourceSearch}
                      onChange={e => setSourceSearch(e.target.value)}
                      placeholder="جستجو بر اساس کد رکورد، شرح یا محل..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pr-8 pl-3 py-1.5 text-xs focus:outline-none focus:border-slate-500"
                    />
                  </div>
                </div>

                {currentSourceItems.length === 0 ? (
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 text-center">
                    مورد نقص بدون CAPA در این منبع یافت نشد. برای مشاهده موارد متصل به CAPA گزینه «نمایش مواردی که قبلاً CAPA دارند» را فعال کنید یا به حالت «ثبت دستی مورد جدید» بروید.
                  </div>
                ) : (
                  <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
                    {currentSourceItems.map(item => {
                      const isSel = selectedDeficiency?.uniqueKey === item.uniqueKey;
                      const hasExisting = item.existingCapaIds.length > 0;
                      return (
                        <div
                          key={item.uniqueKey}
                          onClick={() => applyDeficiencySelection(item)}
                          className={`p-3 cursor-pointer transition-colors ${
                            isSel
                              ? 'bg-emerald-50/80'
                              : 'bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-mono font-bold text-slate-900 tabular-nums">
                                {item.recordCode}
                              </span>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="font-bold text-slate-800">{item.defectTypeLabelFa}</span>
                              {item.isConfidentialMedical && (
                                <>
                                  <span aria-hidden="true" className="text-slate-300">·</span>
                                  <span className="text-amber-700 font-semibold">محرمانه طب کار</span>
                                </>
                              )}
                            </div>

                            <div className="flex items-center gap-2 text-[11px]">
                              <span
                                className={`font-bold ${
                                  item.riskLevel === 'critical'
                                    ? 'text-rose-700'
                                    : item.riskLevel === 'high'
                                    ? 'text-amber-700'
                                    : 'text-slate-600'
                                }`}
                              >
                                ریسک: {getRiskLabelFa(item.riskLevel)}
                              </span>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="text-slate-500 font-mono tabular-nums">
                                {toPersianDigits(item.detectedDate)}
                              </span>
                            </div>
                          </div>

                          <div className="font-semibold text-slate-900 mt-1">{item.title}</div>
                          <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                            {item.deficiencyDescription}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5 text-[11px] text-slate-500">
                            <span>
                              محل/واحد: <strong className="text-slate-700">{item.locationOrUnit}</strong>
                              {item.equipmentName ? ` · تجهیز: ${item.equipmentName}` : ''}
                            </span>
                            <span
                              className={`font-semibold ${
                                hasExisting ? 'text-amber-700' : 'text-emerald-700'
                              }`}
                            >
                              {item.currentFollowupStatusFa}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Duplicate Prevention Notice & Authorized Override */}
              {existingCapasForSelected.length > 0 && (
                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 space-y-2.5">
                  <div className="flex items-start gap-2 font-bold text-amber-950">
                    <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      برای این رکورد ({selectedDeficiency?.recordCode}) قبلاً{' '}
                      {toPersianDigits(existingCapasForSelected.length)} اقدام اصلاحی ثبت شده است.
                      برای جلوگیری از ایجاد رکورد تکراری، می‌توانید اقدام موجود را باز و تکمیل کنید:
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {existingCapasForSelected.map(ec => (
                      <div
                        key={ec.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-md bg-white border border-amber-200"
                      >
                        <div>
                          <span className="font-mono font-bold text-slate-900">{ec.code}</span>
                          <span className="mx-2 text-slate-300">|</span>
                          <span className="font-semibold text-slate-800">{ec.title}</span>
                          <span className="mx-2 text-slate-300">|</span>
                          <span className="text-slate-600">
                            وضعیت: {getStageMeta(resolveCapaWorkflowStage(ec)).labelFa}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onViewExistingCapa(ec.id)}
                          className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <span>مشاهده CAPA موجود</span>
                          <ArrowUpLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {perms.canCreateDuplicateForSameSource ? (
                    <div className="pt-2 border-t border-amber-200 space-y-2">
                      <label className="flex items-center gap-2 font-bold text-amber-950 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowDuplicateOverride}
                          onChange={e => setAllowDuplicateOverride(e.target.checked)}
                          className="rounded text-amber-600"
                        />
                        <span>
                          مجوز ایجاد اقدام اصلاحی تکمیلی برای همین رکورد را دارم (با ثبت دلیل در تاریخچه)
                        </span>
                      </label>
                      {allowDuplicateOverride && (
                        <input
                          type="text"
                          value={duplicateOverrideReason}
                          onChange={e => setDuplicateOverrideReason(e.target.value)}
                          placeholder="دلیل ضرورت ایجاد اقدام اصلاحی دوم/تکمیلی برای همین نقص را بنویسید (حداقل ۸ کاراکتر)..."
                          className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-slate-900"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="text-[11px] text-rose-700 font-semibold">
                      نقش کاربری شما مجوز ایجاد اقدام تکراری برای یک رکورد را ندارد. لطفاً از طریق اقدام موجود بالا پیگیری نمایید.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ASSISTIVE SUGGESTION PANEL (On Demand Only) */}
          {suggestionBundle && (
            <CapaSuggestionPanel
              bundle={suggestionBundle}
              onClose={() => setSuggestionBundle(null)}
              handlers={{
                onApplyImmediateContainment: text => setImmediateContainment(text),
                onApplyRootCause: text => {
                  setRootCauseSummary(prev => (prev ? `${prev}\n${text}` : text));
                  if (!rootWhy1) setRootWhy1(text);
                },
                onApplyProposedAction: text =>
                  setProposedAction(prev => (prev ? `${prev}\n- ${text}` : text)),
                onApplyOwnerAndUnit: (owner, unit) => {
                  setAssignedToName(owner);
                  setAssignedUnit(unit);
                },
                onApplyDueDate: iso => setDueDate(iso),
                onApplyVerificationMethod: text => setVerificationMethod(text),
                onApplyEvidenceHint: text =>
                  setEvidenceNoteHint(prev => (prev ? `${prev} ؛ ${text}` : text))
              }}
            />
          )}

          {/* CORE CAPA FORM FIELDS */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-extrabold text-slate-900 text-sm">
                {entryMode === 'from_source'
                  ? 'گام ۳: تکمیل و بازبینی اطلاعات اقدام اصلاحی (خودکار پرشده از رکورد مبدأ)'
                  : 'اطلاعات نقص و ثبت دستی اقدام اصلاحی جدید'}
              </h4>
              <span className="text-[11px] text-slate-500">
                ثبت‌کننده (خودکار): <strong className="text-slate-800">{currentUser.name}</strong> ({currentUser.roleTitleFa})
              </span>
            </div>

            {entryMode === 'manual' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    دسته‌بندی / منبع شناسایی <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={manualCategory}
                    onChange={e => setManualCategory(e.target.value as CAPASourceType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="manual">ثبت دستی عمومی (نقص جدید)</option>
                    <option value="unsafe_act_condition">رفتار یا شرایط ناایمن مشاهده‌شده</option>
                    <option value="inspection">بازدید میدانی / گشت ایمنی</option>
                    <option value="audit">یافته ممیزی داخلی / خارجی</option>
                    <option value="equipment">نقص تجهیز / ماشین‌آلات</option>
                    <option value="hazard_monitoring">مواجهه با عوامل زیان‌آور محیط کار</option>
                    <option value="legal_committee">الزام قانونی / مصوبه مدیریتی</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تاریخ و ساعت شناسایی</label>
                  <input
                    type="text"
                    value={detectedDateTime}
                    onChange={e => setDetectedDateTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-left"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تجهیز یا فرایند مرتبط (اختیاری)</label>
                  <input
                    type="text"
                    value={equipmentName}
                    onChange={e => setEquipmentName(e.target.value)}
                    placeholder="مثال: جرثقیل سقفی ۵۰ تن / کوره شماره ۲"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8">
                <label className="block font-bold text-slate-700 mb-1">
                  عنوان اقدام اصلاحی <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="مثال: نصب حفاظ استاندارد و کلید توقف اضطراری روی نوار نقاله خط ۲"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block font-bold text-slate-700 mb-1">
                  محل / واحد / کارگاه مرتبط <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={locationOrUnit}
                  onChange={e => setLocationOrUnit(e.target.value)}
                  placeholder="مثال: سالن نورد گرم - خط ۲"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                شرح دقیق نقص یا عدم انطباق <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={deficiencyDescription}
                onChange={e => setDeficiencyDescription(e.target.value)}
                placeholder="شرح دقیق وضعیت مشاهده‌شده، مغایرت با استاندارد یا شرایط ناایمن..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  اقدام فوری / مهار موقت خطر (Containment)
                </label>
                <textarea
                  rows={2}
                  value={immediateContainment}
                  onChange={e => setImmediateContainment(e.target.value)}
                  placeholder="اقدام کوتاه‌مدت برای کنترل خطر تا زمان اجرای اقدام دائمی..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  اقدام اصلاحی پیشنهادی (جهت بررسی و تأیید)
                </label>
                <textarea
                  rows={2}
                  value={proposedAction}
                  onChange={e => setProposedAction(e.target.value)}
                  placeholder="اقدام ریشه‌ای پیشنهادی (می‌توانید از دکمه «دریافت پیشنهاد» کمک بگیرید)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>
            </div>

            {/* Root Cause Quick Section */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-800">تحلیل اولیه علت ریشه‌ای (قابل تکمیل در مراحل بعد)</span>
                <select
                  value={rootCauseMethod}
                  onChange={e => setRootCauseMethod(e.target.value as any)}
                  className="px-2.5 py-1 rounded border border-slate-200 bg-white text-[11px] font-semibold"
                >
                  <option value="5why">روش ۵ چرا (5-Why)</option>
                  <option value="fishbone">نمودار استخوان ماهی (Ishikawa)</option>
                  <option value="both">ترکیبی (5-Why + استخوان ماهی)</option>
                  <option value="none">فعلاً بدون تحلیل (تعیین در مرحله بررسی)</option>
                </select>
              </div>
              <input
                type="text"
                value={rootCauseSummary}
                onChange={e => setRootCauseSummary(e.target.value)}
                placeholder="خلاصه علت ریشه‌ای اولیه..."
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white"
              />
              {(rootCauseMethod === '5why' || rootCauseMethod === 'both') && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={rootWhy1}
                    onChange={e => setRootWhy1(e.target.value)}
                    placeholder="چرای ۱..."
                    className="px-2.5 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                  />
                  <input
                    type="text"
                    value={rootWhy2}
                    onChange={e => setRootWhy2(e.target.value)}
                    placeholder="چرای ۲..."
                    className="px-2.5 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                  />
                  <input
                    type="text"
                    value={rootWhy3}
                    onChange={e => setRootWhy3(e.target.value)}
                    placeholder="چرای ۳..."
                    className="px-2.5 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                  />
                </div>
              )}
            </div>

            {/* Ownership, Priority, Risk, Due Date, Cost */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  مسئول اجرا <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  list="capa-hr-owners"
                  value={assignedToName}
                  onChange={e => setAssignedToName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
                <datalist id="capa-hr-owners">
                  {hrEmployees.map(emp => (
                    <option key={emp.id} value={`${emp.firstName} ${emp.lastName} (${emp.jobTitle})`} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">واحد مسئول</label>
                <input
                  type="text"
                  list="capa-units"
                  value={assignedUnit}
                  onChange={e => setAssignedUnit(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
                <datalist id="capa-units">
                  {departments.map(d => (
                    <option key={d.id} value={d.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  سطح ریسک و اولویت
                </label>
                <select
                  value={riskLevel}
                  onChange={e => {
                    const val = e.target.value as 'low' | 'medium' | 'high' | 'critical';
                    setRiskLevel(val);
                    setPriority(val);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="critical">بحرانی (اولویت فوری)</option>
                  <option value="high">بالا</option>
                  <option value="medium">متوسط</option>
                  <option value="low">پایین</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  مهلت انجام <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-center"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  منابع یا هزینه برآوردی (اختیاری)
                </label>
                <input
                  type="text"
                  value={estimatedResourcesOrCost}
                  onChange={e => setEstimatedResourcesOrCost(e.target.value)}
                  placeholder="مثال: ۵۰ میلیون ریال / ۲ نفر-روز واحد نت"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  روش پیشنهادی راستی‌آزمایی اثربخشی
                </label>
                <input
                  type="text"
                  value={verificationMethod}
                  onChange={e => setVerificationMethod(e.target.value)}
                  placeholder="مثال: بازرسی میدانی، اندازه‌گیری مجدد یا ممیزی مدارک"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>
            </div>

            {/* Initial Evidence / Attachments Upload */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-800">شواهد و پیوست‌های اولیه (عکس یا فایل نقص)</span>
                  {evidenceNoteHint && (
                    <div className="text-[11px] text-indigo-700 mt-0.5">
                      شواهد پیشنهادی برای مرحله اجرا: {evidenceNoteHint}
                    </div>
                  )}
                </div>
                <label className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>بارگذاری عکس / فایل</span>
                  <input
                    type="file"
                    accept="image/*,.pdf,.doc,.docx,.xlsx"
                    onChange={handleUploadAttachment}
                    className="hidden"
                  />
                </label>
              </div>
              {initialAttachments.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {initialAttachments.map(att => (
                    <div
                      key={att.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px]"
                    >
                      <Paperclip className="w-3 h-3 text-slate-500" />
                      <span className="max-w-[160px] truncate">{att.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setInitialAttachments(prev => prev.filter(x => x.id !== att.id))
                        }
                        className="text-rose-600 hover:text-rose-800 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <div className="text-[11px] text-slate-500">
              {entryMode === 'from_source' && selectedDeficiency ? (
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  متصل به رکورد مبدأ: {selectedDeficiency.recordCode} ({selectedDeficiency.sourceModuleLabelFa})
                </span>
              ) : (
                <span>شناسه یکتا و تاریخچه ممیزی به‌صورت خودکار صادر می‌شود.</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={isBlockedByDuplicate || !perms.canCreate}
                className={`px-5 py-2 rounded-lg text-white font-bold transition-colors ${
                  isBlockedByDuplicate || !perms.canCreate
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer'
                }`}
              >
                ثبت اقدام اصلاحی در گردش‌کار
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
