// ============================================================================
// Pillar 4: Clean, Guided Step-by-Step Recovery Engine & PSSR Workspace
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpLeft,
  CheckCircle2,
  CheckSquare,
  HeartPulse,
  Lock,
  Plus,
  Shield,
  ShieldCheck,
  Square,
  Unlock,
  Wrench
} from 'lucide-react';
import {
  AffectedPersonnelSupport,
  CriticalSafetySystemCheck,
  EmergencyCrisisModuleState,
  MultiUnitDamageItem,
  PostIncidentHazardLog,
  PSSRChecklistItem,
  RecoveryCaseRecord,
  RecoveryRootCauseItem
} from '../../../types/emergency';
import { CAPANavIntent, UserProfile } from '../../../types';
import { db } from '../../../services/storage';
import { formatToJalali, toPersianDigits } from '../../../utils/persianDate';
import { EmergencyModal } from './EmergencyModal';

interface EmergencyRecoveryTabProps {
  state: EmergencyCrisisModuleState;
  currentUser: UserProfile;
  selectedRecoveryId: string;
  onSelectRecovery: (id: string) => void;
  onUpdateState: (updater: (prev: EmergencyCrisisModuleState) => EmergencyCrisisModuleState) => void;
  onOpenCapa?: (intent: CAPANavIntent) => void;
  onDataChanged?: () => void;
  onNotify: (msg: string) => void;
}

type RecoveryStep = 'evidence' | 'hazards' | 'damage' | 'systems_pssr' | 'hr_capa';

const HAZARD_CAT_LABELS: Record<PostIncidentHazardLog['hazardCategory'], string> = {
  trapped_gas: 'گازهای محبوس / اتمسفر سمی',
  unstable_structure: 'سازه‌های ناپایدار',
  suspended_equipment: 'تجهیزات معلق / ساپورت آسیب‌دیده',
  residual_energy: 'انرژی باقیمانده (برق / فشار)',
  chemical_residue: 'باقیمانده مواد شیمیایی'
};

const DISCIPLINE_LABELS: Record<MultiUnitDamageItem['discipline'], string> = {
  mechanical: 'مکانیک',
  electrical: 'برق و قدرت',
  instrumentation: 'ابزار دقیق',
  civil_structural: 'عمران و سازه',
  process: 'فرآیند',
  environmental: 'محیط زیست'
};

export const EmergencyRecoveryTab: React.FC<EmergencyRecoveryTabProps> = ({
  state,
  currentUser,
  selectedRecoveryId,
  onSelectRecovery,
  onUpdateState,
  onOpenCapa,
  onDataChanged,
  onNotify
}) => {
  const [step, setStep] = useState<RecoveryStep>('evidence');
  const [openModal, setOpenModal] = useState<
    null | 'entry' | 'hazard' | 'damage' | 'person' | 'rca'
  >(null);

  const activeCase = useMemo(
    () => state.recoveryCases.find(r => r.id === selectedRecoveryId) || state.recoveryCases[0] || null,
    [state.recoveryCases, selectedRecoveryId]
  );

  // Modal form states
  const [entName, setEntName] = useState('');
  const [entUnit, setEntUnit] = useState('');
  const [entPurpose, setEntPurpose] = useState('');

  const [hzCat, setHzCat] = useState<PostIncidentHazardLog['hazardCategory']>('trapped_gas');
  const [hzLoc, setHzLoc] = useState('');
  const [hzReading, setHzReading] = useState('');
  const [hzLimit, setHzLimit] = useState('');
  const [hzControl, setHzControl] = useState('');

  const [dmgUnit, setDmgUnit] = useState('');
  const [dmgDisc, setDmgDisc] = useState<MultiUnitDamageItem['discipline']>('mechanical');
  const [dmgAsset, setDmgAsset] = useState('');
  const [dmgDays, setDmgDays] = useState('2');
  const [dmgCost, setDmgCost] = useState('80');

  const [affName, setAffName] = useState('');
  const [affUnit, setAffUnit] = useState('');
  const [affImpact, setAffImpact] = useState<AffectedPersonnelSupport['impactType']>('psychological_stress');
  const [affPackage, setAffPackage] = useState('');

  const [rcaCause, setRcaCause] = useState('');
  const [rcaActionTitle, setRcaActionTitle] = useState('');
  const [rcaOwner, setRcaOwner] = useState('');
  const [rcaDue, setRcaDue] = useState('۱۴۰۵/۰۹/۲۰');

  const updateCase = (updater: (rec: RecoveryCaseRecord) => RecoveryCaseRecord) => {
    if (!activeCase) return;
    onUpdateState(prev => ({
      ...prev,
      recoveryCases: prev.recoveryCases.map(r => (r.id === activeCase.id ? updater(r) : r))
    }));
  };

  const linkedIcs = useMemo(
    () => (activeCase ? state.icsIncidents.find(i => i.id === activeCase.incidentId) : undefined),
    [activeCase, state.icsIncidents]
  );
  const icEnded = Boolean(activeCase?.icDeclaredEnd || linkedIcs?.emergencyEndedConfirmedByIC);

  const pssrBlockingCount = useMemo(() => {
    if (!activeCase) return 0;
    return activeCase.pssrItems.filter(p => p.mandatoryBeforeStartup && p.result !== 'pass').length;
  }, [activeCase]);

  const totalDamageCost = useMemo(() => {
    if (!activeCase) return 0;
    return activeCase.damageAssessments.reduce((acc, d) => acc + d.estimatedCostMillionToman, 0);
  }, [activeCase]);

  if (!activeCase) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
        هنوز پرونده بازیابی فعالی وجود ندارد. پس از اعلام پایان اضطرار در بخش فرماندهی (ICS)، پرونده بازیابی ایجاد می‌شود.
      </div>
    );
  }

  const handleActivateRecovery = () => {
    if (!icEnded) return;
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    updateCase(rec => ({
      ...rec,
      icDeclaredEnd: true,
      managerActivatedRecovery: true,
      activatedAt: `${formatToJalali()} — ${nowTime}`,
      emergencyManagerName: currentUser.name
    }));
    onNotify('تیم بازیابی با تأیید مدیر شرایط اضطراری فعال شد.');
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entName.trim() || !entPurpose.trim()) return;
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    updateCase(rec => ({
      ...rec,
      authorizedEntryLog: [
        {
          id: `ent_${Date.now()}`,
          personName: entName.trim(),
          unit: entUnit.trim() || 'فنی / HSE',
          purpose: entPurpose.trim(),
          hseApprovedBy: currentUser.name,
          entryTime: nowTime,
          ppeVerified: true
        },
        ...rec.authorizedEntryLog
      ]
    }));
    setEntName('');
    setEntUnit('');
    setEntPurpose('');
    setOpenModal(null);
    onNotify('مجوز ورود HSE به محدوده محصور ثبت شد.');
  };

  const handleAddHazard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hzLoc.trim() || !hzReading.trim()) return;
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    updateCase(rec => ({
      ...rec,
      secondaryHazards: [
        {
          id: `sh_${Date.now()}`,
          hazardCategory: hzCat,
          location: hzLoc.trim(),
          measuredReading: hzReading.trim(),
          safeLimit: hzLimit.trim() || 'مطابق حدود ایمن HSE',
          riskLevel: 'high',
          status: 'active_hazard',
          monitoredBy: currentUser.name,
          timestamp: `${formatToJalali()} — ${nowTime}`,
          controlAction: hzControl.trim() || 'ادامه پایش تا کنترل کامل'
        },
        ...rec.secondaryHazards
      ]
    }));
    setHzLoc('');
    setHzReading('');
    setHzLimit('');
    setHzControl('');
    setOpenModal(null);
    onNotify('خطر ثانویه پس از حادثه ثبت شد.');
  };

  const handleAddDamage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dmgAsset.trim() || !dmgUnit.trim()) return;
    updateCase(rec => ({
      ...rec,
      damageAssessments: [
        {
          id: `dmg_${Date.now()}`,
          unitName: dmgUnit.trim(),
          discipline: dmgDisc,
          assetName: dmgAsset.trim(),
          severity: 'moderate',
          estimatedRepairDays: Math.max(1, Number(dmgDays) || 1),
          estimatedCostMillionToman: Math.max(0, Number(dmgCost) || 0),
          repairStatus: 'assessed',
          assessorName: currentUser.name,
          notes: 'ثبت‌شده در ارزیابی چندواحدی'
        },
        ...rec.damageAssessments
      ]
    }));
    setDmgUnit('');
    setDmgAsset('');
    setOpenModal(null);
    onNotify('رکورد خسارت و تعمیر ثبت شد.');
  };

  const handleAddPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!affName.trim()) return;
    updateCase(rec => ({
      ...rec,
      affectedPersonnel: [
        {
          id: `aff_${Date.now()}`,
          personName: affName.trim(),
          unit: affUnit.trim() || 'عملیات',
          impactType: affImpact,
          medicalStatus: 'pending',
          psychologicalSupportStatus: 'scheduled',
          supportPackage: affPackage.trim() || 'معاینه پزشکی و جلسه مشاوره حمایت روانی',
          caseCoordinator: currentUser.name
        },
        ...rec.affectedPersonnel
      ]
    }));
    setAffName('');
    setAffUnit('');
    setAffPackage('');
    setOpenModal(null);
    onNotify('پرونده حمایت پزشکی و روانی ثبت شد.');
  };

  const handleAddRca = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rcaCause.trim() || !rcaActionTitle.trim()) return;
    updateCase(rec => ({
      ...rec,
      rootCauses: [
        ...rec.rootCauses,
        {
          id: `rca_${Date.now()}`,
          causeStatement: rcaCause.trim(),
          category: 'technical',
          recommendedCapaTitle: rcaActionTitle.trim(),
          assignedOwner: rcaOwner.trim() || currentUser.name,
          dueDate: rcaDue.trim() || '۱۴۰۵/۰۹/۳۰'
        }
      ]
    }));
    setRcaCause('');
    setRcaActionTitle('');
    setRcaOwner('');
    setOpenModal(null);
    onNotify('علت ریشه‌ای ثبت شد.');
  };

  const handleCreateCapa = (rca: RecoveryRootCauseItem) => {
    if (rca.linkedCapaId) return;
    const count = db.getCAPAs().length + 1;
    const code = `CAPA-EMG-${String(count).padStart(3, '0')}`;
    const created = db.addCAPA({
      code,
      origin: 'incident',
      title: rca.recommendedCapaTitle,
      description: `ارجاع از موتور بازیابی (${activeCase.incidentCode} - ${activeCase.incidentTitle}). علت ریشه‌ای: ${rca.causeStatement}`,
      deficiencyDescription: rca.causeStatement,
      rootCauseMethod: '5why',
      rootCauseSummary: rca.causeStatement,
      proposedAction: rca.recommendedCapaTitle,
      approvedFinalAction: rca.recommendedCapaTitle,
      assignedToName: rca.assignedOwner,
      priority: 'high',
      riskLevel: 'high',
      createdDate: formatToJalali(),
      dueDate: rca.dueDate,
      completionPercentage: 0,
      status: 'open',
      workflowStage: 'new',
      sourceRef: {
        sourceType: 'incident',
        sourceModuleKey: 'mod-emg',
        sourceModuleLabelFa: 'مدیریت شرایط اضطراری و بازیابی',
        sourceRecordId: activeCase.id,
        sourceSubItemId: rca.id,
        sourceRecordCode: activeCase.incidentCode,
        sourceRecordTitle: activeCase.incidentTitle,
        sourceRiskLevel: 'high'
      }
    });
    updateCase(rec => ({
      ...rec,
      rootCauses: rec.rootCauses.map(item =>
        item.id === rca.id ? { ...item, linkedCapaId: created.id, linkedCapaCode: created.code } : item
      )
    }));
    onDataChanged?.();
    onNotify(`اقدام اصلاحی ${created.code} در ماژول CAPA ثبت شد.`);
  };

  const stepMenu: { key: RecoveryStep; num: string; label: string; meta: string; icon: React.ReactNode }[] = [
    {
      key: 'evidence',
      num: '۱',
      label: 'محصورسازی و حفاظت شواهد',
      meta: `${toPersianDigits(activeCase.evidenceChecklist.filter(e => e.checked).length)} از ${toPersianDigits(activeCase.evidenceChecklist.length)} مورد`,
      icon: <Shield className="w-4 h-4" />
    },
    {
      key: 'hazards',
      num: '۲',
      label: 'پایش خطرات ثانویه',
      meta: `${toPersianDigits(activeCase.secondaryHazards.length)} مورد ثبت‌شده`,
      icon: <AlertTriangle className="w-4 h-4" />
    },
    {
      key: 'damage',
      num: '۳',
      label: 'ارزیابی خسارت و تعمیرات',
      meta: `${toPersianDigits(totalDamageCost)} میلیون تومان`,
      icon: <Wrench className="w-4 h-4" />
    },
    {
      key: 'systems_pssr',
      num: '۴',
      label: 'سیستم‌های ایمنی و PSSR',
      meta: activeCase.pssrApprovedForStartup
        ? 'تأیید نهایی شد'
        : `${toPersianDigits(pssrBlockingCount)} الزام باز`,
      icon: <ShieldCheck className="w-4 h-4" />
    },
    {
      key: 'hr_capa',
      num: '۵',
      label: 'حمایت پرسنل و CAPA',
      meta: `${toPersianDigits(activeCase.affectedPersonnel.length)} نفر · ${toPersianDigits(activeCase.rootCauses.length)} علت`,
      icon: <HeartPulse className="w-4 h-4" />
    }
  ];

  return (
    <div className="space-y-4">
      {/* Compact Case Picker + 3-Gate Status Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1">
            <label className="text-xs font-bold text-slate-700 whitespace-nowrap">پرونده بازیابی:</label>
            <select
              value={activeCase.id}
              onChange={e => onSelectRecovery(e.target.value)}
              className="flex-1 max-w-lg bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900"
            >
              {state.recoveryCases.map(rc => (
                <option key={rc.id} value={rc.id}>
                  {rc.incidentCode} — {rc.incidentTitle}
                </option>
              ))}
            </select>
          </div>
          <div className="text-xs text-slate-500">
            سرپرست تیم بازیابی: <strong className="text-slate-900">{activeCase.recoveryTeamLead}</strong>
          </div>
        </div>

        {/* 3 Clear Entry/Exit Gates */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <div className="text-[11px] text-slate-500">دروازه ۱: پایان اضطرار (IC)</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {icEnded ? `تأییدشده (${activeCase.icName})` : 'در انتظار فرمانده صحنه'}
              </div>
            </div>
            {icEnded ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <Lock className="w-4 h-4 text-amber-600 shrink-0" />}
          </div>

          <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <div className="text-[11px] text-slate-500">دروازه ۲: فعال‌سازی تیم بازیابی</div>
              {activeCase.managerActivatedRecovery ? (
                <div className="font-bold text-emerald-800 mt-0.5">تیم بازیابی فعال است</div>
              ) : (
                <button
                  type="button"
                  disabled={!icEnded}
                  onClick={handleActivateRecovery}
                  className={`mt-1 px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                    icEnded ? 'bg-slate-900 text-white cursor-pointer' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  فعال‌سازی توسط مدیر بحران
                </button>
              )}
            </div>
            {activeCase.managerActivatedRecovery ? (
              <Unlock className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            )}
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <div className="text-[11px] text-slate-500">دروازه ۳: مجوز راه‌اندازی (PSSR)</div>
              <div className={`font-bold mt-0.5 ${activeCase.pssrApprovedForStartup ? 'text-emerald-800' : 'text-rose-700'}`}>
                {activeCase.pssrApprovedForStartup
                  ? 'بازگشت به شرایط عادی مجاز است'
                  : `${toPersianDigits(pssrBlockingCount)} الزام حیاتی باقی مانده`}
              </div>
            </div>
            {activeCase.pssrApprovedForStartup ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
          </div>
        </div>
      </div>

      {/* 2-Column Guided 5-Step Workspace */}
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <aside className="w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl p-2 space-y-1">
          {stepMenu.map(item => {
            const active = step === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setStep(item.key)}
                className={`w-full text-right p-3 rounded-lg transition-colors flex items-start gap-2.5 cursor-pointer ${
                  active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.num}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold truncate">{item.label}</div>
                  <div className={`text-[11px] mt-0.5 truncate tabular-nums ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                    {item.meta}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-4">
          {/* STEP 1: EVIDENCE & SECURITY */}
          {step === 'evidence' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">چک‌لیست محصورسازی حراستی و حفاظت از شواهد</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{activeCase.perimeterDescription}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateCase(rec => ({ ...rec, perimeterSecuredBySecurity: !rec.perimeterSecuredBySecurity }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      activeCase.perimeterSecuredBySecurity
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    {activeCase.perimeterSecuredBySecurity ? 'محدوده محصور است' : 'علامت‌گذاری به‌عنوان محصور'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  {activeCase.evidenceChecklist.map(ev => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        const t = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
                        updateCase(rec => ({
                          ...rec,
                          evidenceChecklist: rec.evidenceChecklist.map(x =>
                            x.id === ev.id
                              ? { ...x, checked: !x.checked, verifiedBy: !x.checked ? currentUser.name : '', verifiedAt: !x.checked ? t : undefined }
                              : x
                          )
                        }));
                      }}
                      className="w-full text-right flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-slate-50 text-xs cursor-pointer"
                    >
                      {ev.checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className={ev.checked ? 'font-semibold text-slate-900' : 'text-slate-600'}>{ev.label}</div>
                        {ev.checked && ev.verifiedBy && (
                          <div className="text-[11px] text-slate-500 mt-0.5">تأیید توسط {ev.verifiedBy}</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">افراد مجاز ورود به صحنه (با تأیید HSE)</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenModal('entry')}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>ثبت مجوز ورود</span>
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {activeCase.authorizedEntryLog.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">ورودی ثبت نشده است.</div>
                  ) : (
                    activeCase.authorizedEntryLog.map(ent => (
                      <div key={ent.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-bold text-slate-900">{ent.personName} ({ent.unit})</div>
                          <div className="text-slate-600 mt-0.5">{ent.purpose}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">تأیید HSE: {ent.hseApprovedBy}</div>
                        </div>
                        <div className="font-mono text-[11px] text-slate-600 tabular-nums shrink-0">
                          ورود: {ent.entryTime} {ent.exitTime ? `· خروج: ${ent.exitTime}` : ''}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: SECONDARY HAZARDS */}
          {step === 'hazards' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">پایش خطرات ثانویه پس از حادثه</h4>
                  <p className="text-xs text-slate-500 mt-0.5">گازهای محبوس، سازه‌های ناپایدار، تجهیزات معلق و انرژی باقیمانده</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenModal('hazard')}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ثبت خطر ثانویه</span>
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {activeCase.secondaryHazards.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">خطر ثانویه‌ای ثبت نشده است.</div>
                ) : (
                  activeCase.secondaryHazards.map(h => (
                    <div key={h.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-900">
                          {HAZARD_CAT_LABELS[h.hazardCategory]} — {h.location}
                        </div>
                        <div className="text-slate-700 tabular-nums">
                          قرائت فعلی: <strong>{h.measuredReading}</strong> (حد ایمن: {h.safeLimit})
                        </div>
                        <div className="text-[11px] text-slate-500">اقدام کنترلی: {h.controlAction}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateCase(rec => ({
                            ...rec,
                            secondaryHazards: rec.secondaryHazards.map(x =>
                              x.id !== h.id
                                ? x
                                : {
                                    ...x,
                                    status:
                                      x.status === 'active_hazard'
                                        ? 'monitoring'
                                        : x.status === 'monitoring'
                                        ? 'controlled'
                                        : 'active_hazard'
                                  }
                            )
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                          h.status === 'controlled'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : h.status === 'monitoring'
                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        {h.status === 'controlled' ? 'کنترل‌شده' : h.status === 'monitoring' ? 'تحت پایش' : 'خطر فعال'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* STEP 3: DAMAGE ASSESSMENT */}
          {step === 'damage' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">ارزیابی خسارت چندواحدی و تعمیرات</h4>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    برآورد کل خسارت مستقیم: <strong className="text-slate-900">{toPersianDigits(totalDamageCost)} میلیون تومان</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenModal('damage')}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ثبت خسارت</span>
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {activeCase.damageAssessments.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">مورد خسارتی ثبت نشده است.</div>
                ) : (
                  activeCase.damageAssessments.map(d => (
                    <div key={d.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-900">{d.assetName}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          واحد: {d.unitName} · تخصص: {DISCIPLINE_LABELS[d.discipline]} · زمان تعمیر: {toPersianDigits(d.estimatedRepairDays)} روز ·{' '}
                          {toPersianDigits(d.estimatedCostMillionToman)} میلیون تومان
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateCase(rec => ({
                            ...rec,
                            damageAssessments: rec.damageAssessments.map(x =>
                              x.id !== d.id
                                ? x
                                : {
                                    ...x,
                                    repairStatus:
                                      x.repairStatus === 'assessed'
                                        ? 'in_repair'
                                        : x.repairStatus === 'in_repair'
                                        ? 'restored'
                                        : 'assessed'
                                  }
                            )
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                          d.repairStatus === 'restored'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : d.repairStatus === 'in_repair'
                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        {d.repairStatus === 'restored' ? 'بازسازی‌شده' : d.repairStatus === 'in_repair' ? 'در حال تعمیر' : 'ارزیابی‌شده'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* STEP 4: CRITICAL SAFETY SYSTEMS & PSSR */}
          {step === 'systems_pssr' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900">
                    بررسی سیستم‌های ایمنی حیاتی (ESD، دیلاژ، اسپرینکلر، اینترلاک‌ها)
                  </h4>
                </div>
                <div className="divide-y divide-slate-100">
                  {activeCase.safetySystemsChecks.map(sys => (
                    <div key={sys.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-slate-900">
                          <span className="font-mono text-slate-500 ml-1.5">{sys.systemCode}</span>
                          {sys.systemNameFa}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{sys.area} · {sys.notes}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateCase(rec => ({
                            ...rec,
                            safetySystemsChecks: rec.safetySystemsChecks.map(s =>
                              s.id !== sys.id
                                ? s
                                : {
                                    ...s,
                                    status:
                                      s.status === 'operational'
                                        ? 'under_test'
                                        : s.status === 'under_test'
                                        ? 'impaired'
                                        : 'operational',
                                    lastTestDate: formatToJalali()
                                  }
                            )
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                          sys.status === 'operational'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : sys.status === 'under_test'
                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        {sys.status === 'operational' ? 'سالم و عملیاتی' : sys.status === 'under_test' ? 'در حال تست' : 'دارای نقص'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">فرم ایمنی پیش از راه‌اندازی مجدد (PSSR)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      تا زمان تأیید تمام موارد اجباری، دکمه صدور مجوز راه‌اندازی قفل می‌ماند.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={pssrBlockingCount > 0 || activeCase.pssrApprovedForStartup}
                    onClick={() => {
                      const t = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
                      updateCase(rec => ({
                        ...rec,
                        pssrApprovedForStartup: true,
                        pssrApprovedBy: currentUser.name,
                        pssrApprovedAt: `${formatToJalali()} — ${t}`
                      }));
                      onNotify('مجوز راه‌اندازی مجدد (PSSR) صادر شد.');
                    }}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      activeCase.pssrApprovedForStartup
                        ? 'bg-emerald-700 text-white'
                        : pssrBlockingCount === 0
                        ? 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {activeCase.pssrApprovedForStartup
                      ? 'مجوز PSSR صادر شده'
                      : pssrBlockingCount === 0
                      ? 'صدور مجوز راه‌اندازی PSSR'
                      : `قفل‌شده (${toPersianDigits(pssrBlockingCount)} مورد باز)`}
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {activeCase.pssrItems.map(item => (
                    <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{item.requirement}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {item.category} · {item.mandatoryBeforeStartup ? 'الزامی پیش از راه‌اندازی' : 'تکمیلی'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {(
                          [
                            { val: 'pass', label: 'تأیید', active: 'bg-emerald-600 text-white border-emerald-600' },
                            { val: 'fail', label: 'عدم تأیید', active: 'bg-rose-600 text-white border-rose-600' },
                            { val: 'na', label: 'غیرمرتبط', active: 'bg-slate-700 text-white border-slate-700' }
                          ] as const
                        ).map(opt => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              updateCase(rec => ({
                                ...rec,
                                pssrApprovedForStartup: opt.val === 'fail' ? false : rec.pssrApprovedForStartup,
                                pssrItems: rec.pssrItems.map(p =>
                                  p.id === item.id ? { ...p, result: opt.val, verifierName: currentUser.name } : p
                                )
                              }))
                            }
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                              item.result === opt.val
                                ? opt.active
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: HR SUPPORT & RCA -> CAPA */}
          {step === 'hr_capa' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">حمایت پزشکی و روانی کارکنان آسیب‌دیده</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenModal('person')}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>ثبت فرد آسیب‌دیده</span>
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {activeCase.affectedPersonnel.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">موردی ثبت نشده است.</div>
                  ) : (
                    activeCase.affectedPersonnel.map(p => (
                      <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-bold text-slate-900">{p.personName} ({p.unit})</div>
                          <div className="text-slate-600 mt-0.5">{p.supportPackage}</div>
                        </div>
                        <div className="text-[11px] text-slate-600 shrink-0">
                          پزشکی: <strong>{p.medicalStatus === 'cleared' ? 'ترخیص' : 'تحت پیگیری'}</strong> · روانی:{' '}
                          <strong>{p.psychologicalSupportStatus === 'completed' ? 'تکمیل‌شده' : 'برنامه‌ریزی‌شده'}</strong>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">علل ریشه‌ای (RCA) و ارجاع مستقیم به CAPA</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{activeCase.rcaSummary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenModal('rca')}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>افزودن علت ریشه‌ای</span>
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {activeCase.rootCauses.map(rca => (
                    <div key={rca.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-900">{rca.recommendedCapaTitle}</div>
                        <div className="text-slate-600">علت: {rca.causeStatement}</div>
                        <div className="text-[11px] text-slate-500">مسئول: {rca.assignedOwner} · مهلت: {rca.dueDate}</div>
                      </div>
                      {rca.linkedCapaId ? (
                        <button
                          type="button"
                          onClick={() => onOpenCapa?.({ mode: 'view_capa', capaId: rca.linkedCapaId })}
                          className="px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>مشاهده {rca.linkedCapaCode}</span>
                          <ArrowUpLeft className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleCreateCapa(rca)}
                          className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>ارسال به CAPA</span>
                          <ArrowUpLeft className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CLEAN LABELED MODALS */}
      <EmergencyModal open={openModal === 'entry'} title="ثبت مجوز ورود HSE به محدوده محصور" onClose={() => setOpenModal(null)} maxWidthClass="max-w-lg">
        <form onSubmit={handleAddEntry} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">نام فرد مجاز *</label>
            <input required value={entName} onChange={e => setEntName(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">واحد / تخصص</label>
            <input value={entUnit} onChange={e => setEntUnit(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">هدف ورود *</label>
            <input required value={entPurpose} onChange={e => setEntPurpose(e.target.value)} placeholder="گازسنجی، تست عایق، مستندسازی..." className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">انصراف</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">صدور مجوز ورود</button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal open={openModal === 'hazard'} title="ثبت خطر ثانویه پس از حادثه" onClose={() => setOpenModal(null)} maxWidthClass="max-w-lg">
        <form onSubmit={handleAddHazard} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">دسته خطر ثانویه</label>
            <select value={hzCat} onChange={e => setHzCat(e.target.value as PostIncidentHazardLog['hazardCategory'])} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5">
              {(Object.keys(HAZARD_CAT_LABELS) as PostIncidentHazardLog['hazardCategory'][]).map(k => (
                <option key={k} value={k}>{HAZARD_CAT_LABELS[k]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">مکان دقیق *</label>
            <input required value={hzLoc} onChange={e => setHzLoc(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">قرائت یا مشاهده فعلی *</label>
              <input required value={hzReading} onChange={e => setHzReading(e.target.value)} placeholder="مثلاً: CO = 18 ppm" className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">حد ایمن مجاز</label>
              <input value={hzLimit} onChange={e => setHzLimit(e.target.value)} placeholder="CO < 25 ppm" className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">اقدام کنترلی فوری</label>
            <input value={hzControl} onChange={e => setHzControl(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">انصراف</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">ثبت پایش</button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal open={openModal === 'damage'} title="ثبت رکورد ارزیابی خسارت چندواحدی" onClose={() => setOpenModal(null)} maxWidthClass="max-w-lg">
        <form onSubmit={handleAddDamage} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">واحد آسیب‌دیده *</label>
              <input required value={dmgUnit} onChange={e => setDmgUnit(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تخصص</label>
              <select value={dmgDisc} onChange={e => setDmgDisc(e.target.value as MultiUnitDamageItem['discipline'])} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5">
                {(Object.keys(DISCIPLINE_LABELS) as MultiUnitDamageItem['discipline'][]).map(k => (
                  <option key={k} value={k}>{DISCIPLINE_LABELS[k]}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">تجهیز یا سازه آسیب‌دیده *</label>
            <input required value={dmgAsset} onChange={e => setDmgAsset(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تخمین زمان تعمیر (روز)</label>
              <input type="number" min={1} value={dmgDays} onChange={e => setDmgDays(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">برآورد هزینه (میلیون تومان)</label>
              <input type="number" min={0} value={dmgCost} onChange={e => setDmgCost(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">انصراف</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">ذخیره خسارت</button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal open={openModal === 'person'} title="ثبت پرونده حمایت پزشکی و روانی" onClose={() => setOpenModal(null)} maxWidthClass="max-w-lg">
        <form onSubmit={handleAddPerson} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نام فرد آسیب‌دیده / درگیر *</label>
              <input required value={affName} onChange={e => setAffName(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">واحد سازمانی</label>
              <input value={affUnit} onChange={e => setAffUnit(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">نوع آسیب / مواجهه</label>
            <select value={affImpact} onChange={e => setAffImpact(e.target.value as AffectedPersonnelSupport['impactType'])} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5">
              <option value="physical_injury">آسیب جسمی</option>
              <option value="gas_smoke_exposure">مواجهه با دود / گاز</option>
              <option value="psychological_stress">استرس حاد / ترومای روانی</option>
              <option value="near_miss_witness">شاهد حادثه</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">شرح بسته حمایتی پزشکی و روانی</label>
            <textarea rows={2} value={affPackage} onChange={e => setAffPackage(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">انصراف</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">ثبت پرونده</button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal open={openModal === 'rca'} title="ثبت علت ریشه‌ای و اقدام اصلاحی (CAPA)" onClose={() => setOpenModal(null)} maxWidthClass="max-w-lg">
        <form onSubmit={handleAddRca} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">شرح علت ریشه‌ای *</label>
            <textarea required rows={2} value={rcaCause} onChange={e => setRcaCause(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">عنوان اقدام اصلاحی پیشنهادی برای CAPA *</label>
            <input required value={rcaActionTitle} onChange={e => setRcaActionTitle(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">مسئول اجرا</label>
              <input value={rcaOwner} onChange={e => setRcaOwner(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">مهلت اجرا</label>
              <input value={rcaDue} onChange={e => setRcaDue(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">انصراف</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">ثبت علت ریشه‌ای</button>
          </div>
        </form>
      </EmergencyModal>
    </div>
  );
};
