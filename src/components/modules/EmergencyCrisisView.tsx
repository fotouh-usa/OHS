// ============================================================================
// MOD-EMG: Clean, User-Friendly Emergency Response & Crisis Management Hub
// طراحی ساده، منظم، سریع و بدون شلوغی برای دسترسی فوری به ۵ بخش اصلی مدیریت بحران
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  LifeBuoy,
  Printer,
  RotateCcw,
  Scale,
  ShieldAlert
} from 'lucide-react';
import { CAPANavIntent, Company, UserProfile } from '../../types';
import {
  EmergencyCrisisModuleState,
  EmergencyScenarioRecord,
  ICSIncidentRecord,
  RecoveryCaseRecord
} from '../../types/emergency';
import {
  loadEmergencyModuleState,
  saveEmergencyModuleState
} from '../../data/emergencySeeds';
import { formatToJalali, toPersianDigits } from '../../utils/persianDate';
import { EmergencyPreparednessTab } from './emergency/EmergencyPreparednessTab';
import { EmergencyICSTab } from './emergency/EmergencyICSTab';
import { EmergencyDecisionRiskTab } from './emergency/EmergencyDecisionRiskTab';
import { EmergencyRecoveryTab } from './emergency/EmergencyRecoveryTab';
import { EmergencyDrillsTab } from './emergency/EmergencyDrillsTab';

interface EmergencyCrisisViewProps {
  currentUser: UserProfile;
  currentCompany: Company;
  onNavigate?: (moduleKey: string) => void;
  onOpenCapa?: (intent: CAPANavIntent) => void;
  onDataChanged?: () => void;
}

type PillarKey = 'preparedness' | 'ics' | 'decision_risk' | 'recovery' | 'drills';

export const EmergencyCrisisView: React.FC<EmergencyCrisisViewProps> = ({
  currentUser,
  currentCompany,
  onOpenCapa,
  onDataChanged
}) => {
  const [state, setState] = useState<EmergencyCrisisModuleState>(() =>
    loadEmergencyModuleState(currentCompany.id, currentCompany.nameFa)
  );
  const [activePillar, setActivePillar] = useState<PillarKey>('preparedness');
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(
    () => state.icsIncidents[0]?.id || ''
  );
  const [selectedRecoveryId, setSelectedRecoveryId] = useState<string>(
    () => state.recoveryCases[0]?.id || ''
  );
  const [openNewIncidentTrigger, setOpenNewIncidentTrigger] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const updateState = (
    updater: (prev: EmergencyCrisisModuleState) => EmergencyCrisisModuleState
  ) => {
    setState(prev => {
      const next = updater(prev);
      saveEmergencyModuleState(currentCompany.id, next);
      return next;
    });
  };

  const handleLaunchIncidentFromScenario = (scenario: EmergencyScenarioRecord) => {
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const nowFull = `${formatToJalali()} — ${nowTime}`;
    const code = `ICS-1405-${String(state.icsIncidents.length + 5).padStart(3, '0')}`;
    const newInc: ICSIncidentRecord = {
      id: `inc_ics_${Date.now()}`,
      code,
      title: scenario.title,
      scenarioId: scenario.id,
      incidentType: scenario.category,
      location: scenario.affectedUnit,
      reportedBy: currentUser.name,
      reportedAt: nowFull,
      emergencyLevel: scenario.emergencyLevel,
      status: 'active_response',
      incidentCommander:
        state.crisisCommittee.find(m => m.committeeTier === 'tactical_ics')?.fullName ||
        'مهندس سعید شریفی',
      incidentCommanderPhone: '۰۹۱۲-۳۳۳۲۲۱۱',
      commandPostLocation: `پست فرماندهی صحنه — خارج از شعاع خطر ${scenario.affectedUnit}`,
      stagingAreaLocation: 'محوطه استیجینگ مرکزی (Staging-A)',
      stagingManager: 'مهندس کیوان کاظمی',
      strategicCrisisDirector:
        state.crisisCommittee.find(m => m.committeeTier === 'strategic_ecc')?.fullName ||
        'مهندس رضا کریمی',
      eccActivated: scenario.emergencyLevel !== 'level_1_local',
      strategicDirectives: [
        `فعال‌سازی سناریوی مصوب ${scenario.code}: ${scenario.responseSummary}`,
        `مسیر تخلیه ابلاغی: ${scenario.evacuationRoutes}`
      ],
      icsRoles: [
        { roleKey: 'safety', roleTitleFa: 'افسر ایمنی صحنه', roleTitleEn: 'Safety Officer', staffGroup: 'command_staff', assignedPerson: 'مهندس سارا محمدی', phone: '۰۹۱۲-۲۲۹۹۳۳۴', status: 'on_scene', currentDirective: 'پایش ایمنی صحنه و کنترل تجهیزات حفاظت فردی تیم واکنش' },
        { roleKey: 'liaison', roleTitleFa: 'افسر ارتباطات و هماهنگی', roleTitleEn: 'Liaison Officer', staffGroup: 'command_staff', assignedPerson: 'جناب مسعود بهرامی', phone: '۰۹۱۲-۹۰۱۲۲۳۳', status: 'assigned', currentDirective: 'هماهنگی با آتش‌نشانی، اورژانس ۱۱۵ و نهادهای بیرونی' },
        { roleKey: 'pio', roleTitleFa: 'افسر اطلاعات عمومی', roleTitleEn: 'Public Info Officer', staffGroup: 'command_staff', assignedPerson: 'خانم زهرا احمدی', phone: '۰۹۱۲-۴۴۳۳۲۱۱', status: 'standby', currentDirective: 'اطلاع‌رسانی داخلی و سازمانی با تأیید ECC' },
        { roleKey: 'operations', roleTitleFa: 'رئیس بخش عملیات', roleTitleEn: 'Operations Chief', staffGroup: 'general_staff', assignedPerson: 'مهندس امیرحسین رضایی', phone: '۰۹۱۲-۷۷۸۸۹۹۰', status: 'on_scene', currentDirective: scenario.responseSummary },
        { roleKey: 'planning', roleTitleFa: 'رئیس بخش برنامه‌ریزی', roleTitleEn: 'Planning Chief', staffGroup: 'general_staff', assignedPerson: 'مهندس مهدی حیدری', phone: '۰۹۱۲-۵۵۵۶۶۷۷', status: 'assigned', currentDirective: 'تدوین برنامه اقدام حادثه (IAP) و پایش سرشماری' },
        { roleKey: 'logistics', roleTitleFa: 'رئیس بخش لجستیک', roleTitleEn: 'Logistics Chief', staffGroup: 'general_staff', assignedPerson: 'مهندس حامد صفری', phone: '۰۹۱۲-۶۶۷۷۸۸۱', status: 'assigned', currentDirective: `تأمین تجهیزات اولیه: ${scenario.initialEquipment.join('، ')}` },
        { roleKey: 'finance', roleTitleFa: 'رئیس بخش مالی و اداری', roleTitleEn: 'Finance/Admin Chief', staffGroup: 'general_staff', assignedPerson: 'آقای ناصر جلالی', phone: '۰۹۱۲-۸۱۱۷۷۶۶', status: 'standby', currentDirective: 'ثبت هزینه‌ها و مستندات خسارت' }
      ],
      timelineLog: [
        {
          id: `tl_${Date.now()}`,
          timestamp: nowTime,
          milestoneType: 'initial_alert',
          title: `اعلام حادثه بر اساس سناریوی ${scenario.code}`,
          recordedBy: currentUser.name,
          details: `واحد درگیر: ${scenario.affectedUnit} | نقاط تجمع: ${scenario.assemblyPoints.join(' / ')}`
        }
      ],
      commandTransferLog: [],
      stagingResources: [],
      emergencyEndedConfirmedByIC: false
    };

    updateState(prev => ({
      ...prev,
      icsIncidents: [newInc, ...prev.icsIncidents],
      eccConfig:
        scenario.emergencyLevel !== 'level_1_local'
          ? { ...prev.eccConfig, eccStatus: 'activated' }
          : prev.eccConfig
    }));
    setSelectedIncidentId(newInc.id);
    setActivePillar('ics');
    notify(`پرونده فرماندهی حادثه (${code}) فعال شد.`);
  };

  const handleProceedToRecovery = (incident: ICSIncidentRecord) => {
    const existing = state.recoveryCases.find(r => r.incidentId === incident.id);
    if (existing) {
      setSelectedRecoveryId(existing.id);
      setActivePillar('recovery');
      return;
    }

    const newRecovery: RecoveryCaseRecord = {
      id: `rec_${Date.now()}`,
      incidentId: incident.id,
      incidentCode: incident.code,
      incidentTitle: incident.title,
      icDeclaredEnd: incident.emergencyEndedConfirmedByIC,
      icDeclaredEndAt: incident.emergencyEndedAt,
      icName: incident.incidentCommander,
      managerActivatedRecovery: false,
      emergencyManagerName: incident.strategicCrisisDirector,
      recoveryTeamLead: 'مهندس مهدی حیدری',
      recoveryTeamMembers: ['نماینده HSE', 'سرپرست تعمیرات و نت', 'مسئول حراست', 'پزشک بهداری'],
      perimeterSecuredBySecurity: false,
      perimeterDescription: `محصورسازی محدوده ${incident.location} و کنترل تردد تا تأیید تیم بازیابی.`,
      evidenceChecklist: [
        { id: `ev1_${Date.now()}`, label: 'عکاسی و مستندسازی وضعیت صحنه پیش از پاک‌سازی', checked: false, verifiedBy: '' },
        { id: `ev2_${Date.now()}`, label: 'استقرار حراست و محدودسازی تردد به افراد دارای مجوز HSE', checked: false, verifiedBy: '' },
        { id: `ev3_${Date.now()}`, label: 'جمع‌آوری لاگ سیستم‌های کنترلی، PLC و شواهد فنی', checked: false, verifiedBy: '' }
      ],
      authorizedEntryLog: [],
      secondaryHazards: [],
      damageAssessments: [],
      safetySystemsChecks: [
        { id: `s1_${Date.now()}`, systemCode: 'ESD', systemNameFa: 'سیستم قطع اضطراری (ESD)', area: incident.location, status: 'under_test', inspectedBy: currentUser.name, lastTestDate: formatToJalali(), notes: 'نیازمند تست کامل عملکردی پیش از راه‌اندازی' },
        { id: `s2_${Date.now()}`, systemCode: 'DELUGE', systemNameFa: 'سیستم اطفاء / دیلاژ و اسپرینکلر', area: incident.location, status: 'under_test', inspectedBy: currentUser.name, lastTestDate: formatToJalali(), notes: 'بررسی شارژ و فشار شبکه' },
        { id: `s3_${Date.now()}`, systemCode: 'INTERLOCKS', systemNameFa: 'اینترلاک‌های حفاظتی و آلارم‌ها', area: incident.location, status: 'under_test', inspectedBy: currentUser.name, lastTestDate: formatToJalali(), notes: 'راستی‌آزمایی عدم وجود بای‌پس ناایمن' }
      ],
      pssrItems: [
        { id: `p1_${Date.now()}`, category: 'خطرات ثانویه', requirement: 'تأیید نبود گازهای محبوس، ناپایداری سازه و انرژی باقیمانده', mandatoryBeforeStartup: true, result: 'fail', verifierName: '', remarks: 'در انتظار تکمیل پایش' },
        { id: `p2_${Date.now()}`, category: 'سیستم‌های ایمنی حیاتی', requirement: 'سالم‌بودن کامل ESD، دیلاژ، اسپرینکلر و اینترلاک‌ها', mandatoryBeforeStartup: true, result: 'fail', verifierName: '', remarks: 'در انتظار تأیید تست' },
        { id: `p3_${Date.now()}`, category: 'تعمیرات فنی', requirement: 'تکمیل تعمیرات تجهیزات آسیب‌دیده و تست عملکردی', mandatoryBeforeStartup: true, result: 'fail', verifierName: '', remarks: '' }
      ],
      pssrApprovedForStartup: false,
      affectedPersonnel: [],
      rcaSummary: 'در حال گردآوری شواهد فنی و تحلیل علل ریشه‌ای توسط تیم بازیابی و HSE.',
      rootCauses: []
    };

    updateState(prev => ({
      ...prev,
      recoveryCases: [newRecovery, ...prev.recoveryCases],
      icsIncidents: prev.icsIncidents.map(i =>
        i.id === incident.id ? { ...i, status: 'in_recovery' } : i
      )
    }));
    setSelectedRecoveryId(newRecovery.id);
    setActivePillar('recovery');
    notify(`پرونده بازیابی برای حادثه ${incident.code} ساخته شد.`);
  };

  const summary = useMemo(() => {
    const activeIncidents = state.icsIncidents.filter(i => i.status === 'active_response').length;
    const capSum = state.capabilityItems.reduce((a, b) => a + b.score, 0);
    const capMax = state.capabilityItems.reduce((a, b) => a + b.targetScore, 0) || 1;
    const readinessPct = Math.round((capSum / capMax) * 100);
    const openRecovery = state.recoveryCases.filter(r => !r.pssrApprovedForStartup).length;
    return {
      scenarios: state.scenarios.length,
      activeIncidents,
      readinessPct,
      openRecovery,
      drills: state.drills.length
    };
  }, [state]);

  const tabs: { key: PillarKey; label: string; countText: string; icon: React.ReactNode }[] = [
    {
      key: 'preparedness',
      label: '۱. آمادگی و سناریوها',
      countText: toPersianDigits(summary.scenarios),
      icon: <LifeBuoy className="w-4 h-4" />
    },
    {
      key: 'ics',
      label: '۲. فرماندهی حادثه (ICS)',
      countText: toPersianDigits(state.icsIncidents.length),
      icon: <ShieldAlert className="w-4 h-4" />
    },
    {
      key: 'decision_risk',
      label: '۳. ماتریس تصمیم و آمادگی',
      countText: `${toPersianDigits(summary.readinessPct)}٪`,
      icon: <Scale className="w-4 h-4" />
    },
    {
      key: 'recovery',
      label: '۴. بازیابی و PSSR',
      countText: toPersianDigits(state.recoveryCases.length),
      icon: <RotateCcw className="w-4 h-4" />
    },
    {
      key: 'drills',
      label: '۵. برنامه مانورها',
      countText: toPersianDigits(summary.drills),
      icon: <CalendarClock className="w-4 h-4" />
    }
  ];

  return (
    <div className="space-y-4">
      {toastMsg && (
        <div className="fixed bottom-5 left-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Compact, Clean Header + Unified Primary Navigation */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-rose-600 shrink-0" />
              <span>مدیریت شرایط اضطراری، بحران و مانورها</span>
            </h2>
            <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
              <span>{currentCompany.nameFa}</span>
              <span aria-hidden="true">·</span>
              <span>
                وضعیت مرکز کنترل ECC:{' '}
                <strong className={state.eccConfig.eccStatus === 'activated' ? 'text-rose-700' : 'text-emerald-700'}>
                  {state.eccConfig.eccStatus === 'activated' ? 'فعال' : 'آماده‌باش'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                حوادث فعال:{' '}
                <strong className={summary.activeIncidents > 0 ? 'text-rose-700' : 'text-slate-700'}>
                  {toPersianDigits(summary.activeIncidents)}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                آمادگی کل: <strong className="text-slate-800">{toPersianDigits(summary.readinessPct)}٪</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>چاپ گزارش</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePillar('ics');
                setOpenNewIncidentTrigger(n => n + 1);
              }}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>اعلام حادثه جدید</span>
            </button>
          </div>
        </div>

        {/* Single Clean Horizontal Tab Strip */}
        <div className="px-3 border-t border-slate-200 bg-slate-50/70 flex items-center gap-1 overflow-x-auto">
          {tabs.map(tab => {
            const isActive = activePillar === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActivePillar(tab.key)}
                className={`px-4 py-3 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-slate-900 text-slate-900 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <span className={isActive ? 'text-slate-900' : 'text-slate-400'}>{tab.icon}</span>
                <span>{tab.label}</span>
                <span className="text-[11px] text-slate-400 tabular-nums">({tab.countText})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area — Immediately Visible Above the Fold */}
      {activePillar === 'preparedness' && (
        <EmergencyPreparednessTab
          state={state}
          onUpdateState={updateState}
          onLaunchIncidentFromScenario={handleLaunchIncidentFromScenario}
          onNotify={notify}
        />
      )}

      {activePillar === 'ics' && (
        <EmergencyICSTab
          state={state}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={setSelectedIncidentId}
          openNewIncidentTrigger={openNewIncidentTrigger}
          onUpdateState={updateState}
          onProceedToRecovery={handleProceedToRecovery}
          onNotify={notify}
        />
      )}

      {activePillar === 'decision_risk' && (
        <EmergencyDecisionRiskTab
          state={state}
          onUpdateState={updateState}
          onNotify={notify}
        />
      )}

      {activePillar === 'recovery' && (
        <EmergencyRecoveryTab
          state={state}
          currentUser={currentUser}
          selectedRecoveryId={selectedRecoveryId}
          onSelectRecovery={setSelectedRecoveryId}
          onUpdateState={updateState}
          onOpenCapa={onOpenCapa}
          onDataChanged={onDataChanged}
          onNotify={notify}
        />
      )}

      {activePillar === 'drills' && (
        <EmergencyDrillsTab
          state={state}
          currentUser={currentUser}
          onUpdateState={updateState}
          onOpenCapa={onOpenCapa}
          onDataChanged={onDataChanged}
          onNotify={notify}
        />
      )}
    </div>
  );
};
