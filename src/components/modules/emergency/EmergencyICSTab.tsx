// ============================================================================
// Pillar 2: Clean, User-Friendly Incident Command System (ICS) Workspace
// ============================================================================

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  CheckCircle2,
  Clock,
  Flag,
  MapPin,
  Plus,
  ShieldAlert,
  Users
} from 'lucide-react';
import {
  CommandTransferEntry,
  EmergencyCrisisModuleState,
  EmergencyLevelCode,
  ICSIncidentRecord,
  ICSMilestoneType,
  ICSTimelineEntry,
  StagingResourceEntry
} from '../../../types/emergency';
import { EMERGENCY_LEVEL_META } from '../../../data/emergencySeeds';
import { formatToJalali, toPersianDigits } from '../../../utils/persianDate';
import { EmergencyModal } from './EmergencyModal';

interface EmergencyICSTabProps {
  state: EmergencyCrisisModuleState;
  selectedIncidentId: string;
  onSelectIncident: (id: string) => void;
  openNewIncidentTrigger?: number;
  onUpdateState: (updater: (prev: EmergencyCrisisModuleState) => EmergencyCrisisModuleState) => void;
  onProceedToRecovery: (incident: ICSIncidentRecord) => void;
  onNotify: (msg: string) => void;
}

type ICSSection = 'overview_staff' | 'timeline' | 'staging_transfer';

const MILESTONE_LABELS: Record<ICSMilestoneType, string> = {
  initial_alert: 'اعلام اولیه حادثه',
  ecc_activation: 'فعالسازی ECC',
  team_dispatch: 'اعزام تیم‌های واکنش',
  external_aid_request: 'درخواست کمک خارجی',
  initial_control: 'کنترل اولیه حادثه',
  command_transfer: 'انتقال فرماندهی صحنه',
  all_clear_ended: 'اعلام پایان وضعیت اضطراری',
  field_update: 'گزارش میدانی صحنه'
};

export const EmergencyICSTab: React.FC<EmergencyICSTabProps> = ({
  state,
  selectedIncidentId,
  onSelectIncident,
  openNewIncidentTrigger = 0,
  onUpdateState,
  onProceedToRecovery,
  onNotify
}) => {
  const [section, setSection] = useState<ICSSection>('overview_staff');
  const [openModal, setOpenModal] = useState<
    null | 'new_incident' | 'timeline' | 'transfer' | 'staging' | 'end_emergency'
  >(null);

  useEffect(() => {
    if (openNewIncidentTrigger > 0) {
      setOpenModal('new_incident');
    }
  }, [openNewIncidentTrigger]);

  const activeIncident = useMemo(
    () => state.icsIncidents.find(i => i.id === selectedIncidentId) || state.icsIncidents[0] || null,
    [state.icsIncidents, selectedIncidentId]
  );

  // New Incident form
  const [incTitle, setIncTitle] = useState('');
  const [incType, setIncType] = useState('');
  const [incLoc, setIncLoc] = useState('');
  const [incReporter, setIncReporter] = useState('');
  const [incLevel, setIncLevel] = useState<EmergencyLevelCode>('level_2_site');
  const [incIC, setIncIC] = useState('مهندس سعید شریفی');
  const [incDirector, setIncDirector] = useState('مهندس رضا کریمی');

  // Timeline form
  const [tlType, setTlType] = useState<ICSMilestoneType>('field_update');
  const [tlTitle, setTlTitle] = useState('');
  const [tlDetails, setTlDetails] = useState('');
  const [tlBy, setTlBy] = useState('');

  // Transfer form
  const [trTo, setTrTo] = useState('');
  const [trReason, setTrReason] = useState('');
  const [trUnits, setTrUnits] = useState('');

  // Staging form
  const [stgName, setStgName] = useState('');
  const [stgType, setStgType] = useState<StagingResourceEntry['resourceType']>('fire_team');
  const [stgCount, setStgCount] = useState('4');
  const [stgSector, setStgSector] = useState('نقطه استیجینگ A');

  // Strategic directive & end note
  const [newDirective, setNewDirective] = useState('');
  const [endNote, setEndNote] = useState('');

  const updateCurrentIncident = (updater: (inc: ICSIncidentRecord) => ICSIncidentRecord) => {
    if (!activeIncident) return;
    onUpdateState(prev => ({
      ...prev,
      icsIncidents: prev.icsIncidents.map(inc => (inc.id === activeIncident.id ? updater(inc) : inc))
    }));
  };

  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incTitle.trim() || !incLoc.trim()) return;
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const nowFull = `${formatToJalali()} — ${nowTime}`;
    const code = `ICS-1405-${String(state.icsIncidents.length + 5).padStart(3, '0')}`;
    const newInc: ICSIncidentRecord = {
      id: `inc_ics_${Date.now()}`,
      code,
      title: incTitle.trim(),
      incidentType: incType.trim() || 'شرایط اضطراری صنعتی',
      location: incLoc.trim(),
      reportedBy: incReporter.trim() || 'اپراتور شیفت',
      reportedAt: nowFull,
      emergencyLevel: incLevel,
      status: 'active_response',
      incidentCommander: incIC.trim() || 'مهندس سعید شریفی',
      incidentCommanderPhone: '۰۹۱۲-۳۳۳۲۲۱۱',
      commandPostLocation: `پست فرماندهی میدانی — حاشیه ایمن ${incLoc.trim()}`,
      stagingAreaLocation: 'محوطه استیجینگ مرکزی (Staging-A)',
      stagingManager: 'مهندس کیوان کاظمی',
      strategicCrisisDirector: incDirector.trim() || 'مهندس رضا کریمی',
      eccActivated: incLevel !== 'level_1_local',
      strategicDirectives: [
        'حفظ تفکیک کامل فرماندهی تاکتیکی صحنه از تصمیمات استراتژیک شرکتی',
        'انجام فوری سرشماری پرسنل در نقاط تجمع ایمن'
      ],
      icsRoles: [
        { roleKey: 'safety', roleTitleFa: 'افسر ایمنی صحنه', roleTitleEn: 'Safety Officer', staffGroup: 'command_staff', assignedPerson: 'مهندس سارا محمدی', phone: '۰۹۱۲-۲۲۹۹۳۳۴', status: 'on_scene', currentDirective: 'پایش مداوم ایمنی تیم واکنش و کنترل محیط' },
        { roleKey: 'liaison', roleTitleFa: 'افسر ارتباطات و هماهنگی', roleTitleEn: 'Liaison Officer', staffGroup: 'command_staff', assignedPerson: 'جناب مسعود بهرامی', phone: '۰۹۱۲-۹۰۱۲۲۳۳', status: 'assigned', currentDirective: 'ارتباط با آتش‌نشانی، اورژانس و نهادهای بیرونی' },
        { roleKey: 'pio', roleTitleFa: 'افسر اطلاعات عمومی', roleTitleEn: 'Public Info Officer', staffGroup: 'command_staff', assignedPerson: 'خانم زهرا احمدی', phone: '۰۹۱۲-۴۴۳۳۲۱۱', status: 'standby', currentDirective: 'اطلاع‌رسانی یکپارچه با تأیید ECC' },
        { roleKey: 'operations', roleTitleFa: 'رئیس بخش عملیات', roleTitleEn: 'Operations Chief', staffGroup: 'general_staff', assignedPerson: 'مهندس امیرحسین رضایی', phone: '۰۹۱۲-۷۷۸۸۹۹۰', status: 'on_scene', currentDirective: 'اجرای تاکتیک مهار و نجات در صحنه' },
        { roleKey: 'planning', roleTitleFa: 'رئیس بخش برنامه‌ریزی', roleTitleEn: 'Planning Chief', staffGroup: 'general_staff', assignedPerson: 'مهندس مهدی حیدری', phone: '۰۹۱۲-۵۵۵۶۶۷۷', status: 'assigned', currentDirective: 'مدیریت اطلاعات صحنه و تدوین IAP' },
        { roleKey: 'logistics', roleTitleFa: 'رئیس بخش لجستیک', roleTitleEn: 'Logistics Chief', staffGroup: 'general_staff', assignedPerson: 'مهندس حامد صفری', phone: '۰۹۱۲-۶۶۷۷۸۸۱', status: 'assigned', currentDirective: 'پشتیبانی تجهیزات، SCBA و امداد' },
        { roleKey: 'finance', roleTitleFa: 'رئیس بخش مالی و اداری', roleTitleEn: 'Finance/Admin Chief', staffGroup: 'general_staff', assignedPerson: 'آقای ناصر جلالی', phone: '۰۹۱۲-۸۱۱۷۷۶۶', status: 'standby', currentDirective: 'ثبت هزینه‌ها و مستندات بیمه' }
      ],
      timelineLog: [
        {
          id: `tl_${Date.now()}`,
          timestamp: nowTime,
          milestoneType: 'initial_alert',
          title: `اعلام اولیه حادثه: ${incTitle.trim()}`,
          recordedBy: incReporter.trim() || 'اپراتور شیفت',
          details: `مکان: ${incLoc.trim()} | سطح اضطرار: ${EMERGENCY_LEVEL_META[incLevel].shortFa}`
        }
      ],
      commandTransferLog: [],
      stagingResources: [],
      emergencyEndedConfirmedByIC: false
    };
    onUpdateState(prev => ({
      ...prev,
      icsIncidents: [newInc, ...prev.icsIncidents],
      eccConfig: incLevel !== 'level_1_local' ? { ...prev.eccConfig, eccStatus: 'activated' } : prev.eccConfig
    }));
    onSelectIncident(newInc.id);
    setIncTitle('');
    setIncType('');
    setIncLoc('');
    setIncReporter('');
    setOpenModal(null);
    onNotify(`پرونده فرماندهی حادثه (${code}) ایجاد شد.`);
  };

  const handleAddTimeline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tlTitle.trim() || !activeIncident) return;
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const entry: ICSTimelineEntry = {
      id: `tl_${Date.now()}`,
      timestamp: nowTime,
      milestoneType: tlType,
      title: tlTitle.trim(),
      recordedBy: tlBy.trim() || activeIncident.incidentCommander,
      details: tlDetails.trim()
    };
    updateCurrentIncident(inc => ({
      ...inc,
      status: tlType === 'initial_control' && inc.status === 'active_response' ? 'contained' : inc.status,
      timelineLog: [...inc.timelineLog, entry]
    }));
    setTlTitle('');
    setTlDetails('');
    setOpenModal(null);
    onNotify('رکورد زمانی در لاگ ICS ثبت شد.');
  };

  const handleTransferCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trTo.trim() || !activeIncident) return;
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const transfer: CommandTransferEntry = {
      id: `ct_${Date.now()}`,
      timestamp: nowTime,
      fromCommander: activeIncident.incidentCommander,
      toCommander: trTo.trim(),
      reason: trReason.trim() || 'انتقال رسمی فرماندهی صحنه',
      briefingCompleted: true,
      activeUnitsSummary: trUnits.trim() || 'تمامی تیم‌های مستقر تفهیم شدند.'
    };
    updateCurrentIncident(inc => ({
      ...inc,
      incidentCommander: trTo.trim(),
      commandTransferLog: [transfer, ...inc.commandTransferLog],
      timelineLog: [
        ...inc.timelineLog,
        {
          id: `tl_tr_${Date.now()}`,
          timestamp: nowTime,
          milestoneType: 'command_transfer',
          title: `انتقال فرماندهی از «${transfer.fromCommander}» به «${transfer.toCommander}»`,
          recordedBy: transfer.toCommander,
          details: transfer.reason
        }
      ]
    }));
    setTrTo('');
    setTrReason('');
    setTrUnits('');
    setOpenModal(null);
    onNotify('انتقال فرماندهی در لاگ ثبت شد.');
  };

  const handleAddStagingResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stgName.trim() || !activeIncident) return;
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const entry: StagingResourceEntry = {
      id: `stg_${Date.now()}`,
      unitOrTeamName: stgName.trim(),
      resourceType: stgType,
      personnelCount: Math.max(1, Number(stgCount) || 1),
      arrivalTime: nowTime,
      status: 'staged_ready',
      assignedSector: stgSector.trim() || activeIncident.stagingAreaLocation
    };
    updateCurrentIncident(inc => ({
      ...inc,
      stagingResources: [entry, ...inc.stagingResources]
    }));
    setStgName('');
    setOpenModal(null);
    onNotify('تیم در منطقه استیجینگ ثبت شد.');
  };

  const handleDeclareEmergencyEnded = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIncident) return;
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const nowFull = `${formatToJalali()} — ${nowTime}`;
    const noteText =
      endNote.trim() || 'شرایط اضطراری مهار گردید و صحنه آماده ورود به فاز بازیابی است.';

    updateCurrentIncident(inc => ({
      ...inc,
      status: 'emergency_ended',
      emergencyEndedConfirmedByIC: true,
      emergencyEndedAt: nowFull,
      emergencyEndedNote: noteText,
      timelineLog: [
        ...inc.timelineLog,
        {
          id: `tl_end_${Date.now()}`,
          timestamp: nowTime,
          milestoneType: 'all_clear_ended',
          title: 'تأیید پایان وضعیت اضطراری توسط فرمانده حادثه (IC)',
          recordedBy: inc.incidentCommander,
          details: noteText
        }
      ]
    }));
    setEndNote('');
    setOpenModal(null);
    onNotify('پایان وضعیت اضطراری تأیید شد. اکنون می‌توانید وارد فاز بازیابی شوید.');
  };

  const handleUpdateRole = (roleKey: string, field: 'assignedPerson' | 'status' | 'currentDirective', value: string) => {
    updateCurrentIncident(inc => ({
      ...inc,
      icsRoles: inc.icsRoles.map(r => (r.roleKey === roleKey ? { ...r, [field]: value } : r))
    }));
  };

  const commandStaff = activeIncident?.icsRoles.filter(r => r.staffGroup === 'command_staff') || [];
  const generalStaff = activeIncident?.icsRoles.filter(r => r.staffGroup === 'general_staff') || [];

  return (
    <div className="space-y-4">
      {/* Simple Top Bar: Select Incident + Clear Actions */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <label className="text-xs font-bold text-slate-700 whitespace-nowrap">پرونده حادثه:</label>
          <select
            value={activeIncident?.id || ''}
            onChange={e => onSelectIncident(e.target.value)}
            className="flex-1 min-w-[240px] max-w-lg bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900"
          >
            {state.icsIncidents.map(inc => (
              <option key={inc.id} value={inc.id}>
                {inc.code} — {inc.title} ({inc.emergencyEndedConfirmedByIC ? 'پایان اضطرار' : 'فعال'})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeIncident && (
            <button
              type="button"
              onClick={() => setOpenModal('transfer')}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>انتقال فرماندهی</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpenModal('new_incident')}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت حادثه جدید</span>
          </button>
        </div>
      </div>

      {!activeIncident ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
          حادثه‌ای ثبت نشده است. برای شروع روی «ثبت حادثه جدید» کلیک کنید.
        </div>
      ) : (
        <>
          {/* Clean Summary & End-of-Emergency Action Strip */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1 text-xs">
              <div>
                <div className="text-[11px] text-slate-500">فرمانده صحنه (تاکتیکی ICS)</div>
                <div className="font-bold text-slate-900 mt-0.5">{activeIncident.incidentCommander}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{activeIncident.location}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">مدیر بحران (استراتژیک ECC)</div>
                <div className="font-bold text-slate-900 mt-0.5">{activeIncident.strategicCrisisDirector}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  ECC: {activeIncident.eccActivated ? 'فعال' : 'آماده‌باش'} ·{' '}
                  {EMERGENCY_LEVEL_META[activeIncident.emergencyLevel].shortFa}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">وضعیت فعلی حادثه</div>
                <div
                  className={`font-bold mt-0.5 ${
                    activeIncident.emergencyEndedConfirmedByIC ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {activeIncident.emergencyEndedConfirmedByIC
                    ? `پایان اضطرار تأیید شد (${activeIncident.emergencyEndedAt})`
                    : 'واکنش عملیاتی در جریان است'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">اعلام: {activeIncident.reportedAt}</div>
              </div>
            </div>

            <div className="shrink-0">
              {activeIncident.emergencyEndedConfirmedByIC ? (
                <button
                  type="button"
                  onClick={() => onProceedToRecovery(activeIncident)}
                  className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ورود به مرحله بازیابی (Recovery)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpenModal('end_emergency')}
                  className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  <span>اعلام پایان اضطرار توسط فرمانده</span>
                </button>
              )}
            </div>
          </div>

          {/* 2-Column Focused ICS Workspace */}
          <div className="flex flex-col lg:flex-row gap-4 items-start">
            {/* Vertical Focused Switcher */}
            <aside className="w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl p-2 space-y-1">
              {(
                [
                  {
                    key: 'overview_staff',
                    label: 'ساختار فرماندهی ICS و ECC',
                    desc: 'ستاد فرماندهی، ستاد کل و دستورات ECC',
                    count: activeIncident.icsRoles.length,
                    icon: <Users className="w-4 h-4" />
                  },
                  {
                    key: 'timeline',
                    label: 'لاگ زمانی عملیات',
                    desc: 'ثبت زمان اعلام، اعزام، مهار و پایان',
                    count: activeIncident.timelineLog.length,
                    icon: <Clock className="w-4 h-4" />
                  },
                  {
                    key: 'staging_transfer',
                    label: 'استیجینگ و انتقال فرماندهی',
                    desc: 'تیم‌های ذخیره و تاریخچه تحویل IC',
                    count: activeIncident.stagingResources.length + activeIncident.commandTransferLog.length,
                    icon: <MapPin className="w-4 h-4" />
                  }
                ] as const
              ).map(item => {
                const active = section === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSection(item.key)}
                    className={`w-full text-right p-3 rounded-lg transition-colors flex items-start gap-2.5 cursor-pointer ${
                      active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`mt-0.5 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}>{item.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="truncate">{item.label}</span>
                        <span className={`tabular-nums text-[11px] ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                          {toPersianDigits(item.count)}
                        </span>
                      </div>
                      <div className={`text-[11px] mt-0.5 truncate ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {item.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Right/Main Panel */}
            <div className="flex-1 min-w-0 w-full space-y-4">
              {/* SECTION 1: COMMAND & GENERAL STAFF + ECC DIRECTIVES */}
              {section === 'overview_staff' && (
                <div className="space-y-4">
                  {/* Command Staff (3 roles) */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                      <h4 className="text-xs font-bold text-slate-900">
                        ستاد فرماندهی صحنه (Command Staff — ایمنی، ارتباطات، اطلاعات عمومی)
                      </h4>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {commandStaff.map(role => (
                        <div key={role.roleKey} className="p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-xs">
                          <div className="md:col-span-3">
                            <div className="font-bold text-slate-900">{role.roleTitleFa}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{role.phone}</div>
                          </div>
                          <div className="md:col-span-3">
                            <input
                              value={role.assignedPerson}
                              onChange={e => handleUpdateRole(role.roleKey, 'assignedPerson', e.target.value)}
                              aria-label={role.roleTitleFa}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold text-slate-800 focus:bg-white focus:border-slate-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <select
                              value={role.status}
                              onChange={e => handleUpdateRole(role.roleKey, 'status', e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 font-semibold cursor-pointer"
                            >
                              <option value="on_scene">مستقر در صحنه</option>
                              <option value="assigned">منصوب و فعال</option>
                              <option value="standby">آماده‌باش</option>
                            </select>
                          </div>
                          <div className="md:col-span-4">
                            <input
                              value={role.currentDirective}
                              onChange={e => handleUpdateRole(role.roleKey, 'currentDirective', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:bg-white focus:border-slate-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* General Staff (4 roles) */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                      <h4 className="text-xs font-bold text-slate-900">
                        ستاد کل چهارگانه (General Staff — عملیات، برنامه‌ریزی، لجستیک، مالی)
                      </h4>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {generalStaff.map(role => (
                        <div key={role.roleKey} className="p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-xs">
                          <div className="md:col-span-3">
                            <div className="font-bold text-slate-900">{role.roleTitleFa}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{role.phone}</div>
                          </div>
                          <div className="md:col-span-3">
                            <input
                              value={role.assignedPerson}
                              onChange={e => handleUpdateRole(role.roleKey, 'assignedPerson', e.target.value)}
                              aria-label={role.roleTitleFa}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold text-slate-800 focus:bg-white focus:border-slate-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <select
                              value={role.status}
                              onChange={e => handleUpdateRole(role.roleKey, 'status', e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 font-semibold cursor-pointer"
                            >
                              <option value="on_scene">مستقر در صحنه</option>
                              <option value="assigned">منصوب و فعال</option>
                              <option value="standby">آماده‌باش</option>
                            </select>
                          </div>
                          <div className="md:col-span-4">
                            <input
                              value={role.currentDirective}
                              onChange={e => handleUpdateRole(role.roleKey, 'currentDirective', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:bg-white focus:border-slate-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Corporate Strategic ECC Directives */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-slate-600" />
                        <span>مصوبات و پشتیبانی استراتژیک مرکز کنترل (ECC)</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => updateCurrentIncident(inc => ({ ...inc, eccActivated: !inc.eccActivated }))}
                        className="px-3 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-semibold cursor-pointer"
                      >
                        {activeIncident.eccActivated ? 'ECC فعال است' : 'فعال‌سازی ECC'}
                      </button>
                    </div>
                    <ul className="space-y-1.5 text-slate-700">
                      {activeIncident.strategicDirectives.map((d, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-slate-400 tabular-nums">{toPersianDigits(idx + 1)}.</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex gap-2 pt-2 border-t border-slate-100">
                      <input
                        value={newDirective}
                        onChange={e => setNewDirective(e.target.value)}
                        placeholder="ثبت دستور یا مصوبه جدید کمیته بحران (ECC)..."
                        className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newDirective.trim()) return;
                          updateCurrentIncident(inc => ({
                            ...inc,
                            strategicDirectives: [...inc.strategicDirectives, newDirective.trim()]
                          }));
                          setNewDirective('');
                          onNotify('مصوبه ECC ثبت شد.');
                        }}
                        className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer"
                      >
                        ثبت
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: TIMELINE LOG */}
              {section === 'timeline' && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">لاگ زمانی عملیات حادثه (Timeline Log)</h4>
                      <p className="text-xs text-slate-500 mt-0.5">ثبت دقیق زمان اعلام، اعزام تیم‌ها، درخواست کمک و کنترل اولیه</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenModal('timeline')}
                      className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>ثبت رویداد جدید</span>
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {activeIncident.timelineLog.map(item => (
                      <div key={item.id} className="p-4 flex items-start gap-4 text-xs">
                        <div className="font-mono font-bold text-slate-900 tabular-nums w-14 shrink-0 pt-0.5">
                          {item.timestamp}
                        </div>
                        <div className="flex-1 space-y-0.5">
                          <div className="font-bold text-slate-900">{item.title}</div>
                          <div className="text-[11px] text-slate-500">
                            {MILESTONE_LABELS[item.milestoneType]} · ثبت توسط {item.recordedBy}
                          </div>
                          {item.details && <p className="text-slate-600 pt-0.5 leading-relaxed">{item.details}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 3: STAGING & COMMAND TRANSFER */}
              {section === 'staging_transfer' && (
                <div className="space-y-4">
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">منطقه استیجینگ (Staging Area)</h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {activeIncident.stagingAreaLocation} · مسئول: {activeIncident.stagingManager}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenModal('staging')}
                        className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>ثبت تیم جدید</span>
                      </button>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {activeIncident.stagingResources.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-400">تیمی ثبت نشده است.</div>
                      ) : (
                        activeIncident.stagingResources.map(res => (
                          <div key={res.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                            <div>
                              <div className="font-bold text-slate-900">{res.unitOrTeamName}</div>
                              <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                                {toPersianDigits(res.personnelCount)} نفر · ورود {res.arrivalTime} · {res.assignedSector}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateCurrentIncident(inc => ({
                                  ...inc,
                                  stagingResources: inc.stagingResources.map(r =>
                                    r.id !== res.id
                                      ? r
                                      : {
                                          ...r,
                                          status:
                                            r.status === 'staged_ready'
                                              ? 'deployed'
                                              : r.status === 'deployed'
                                              ? 'released'
                                              : 'staged_ready'
                                        }
                                  )
                                }))
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                                res.status === 'deployed'
                                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                                  : res.status === 'staged_ready'
                                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                                  : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              {res.status === 'deployed'
                                ? 'اعزام‌شده به صحنه'
                                : res.status === 'staged_ready'
                                ? 'آماده در استیجینگ'
                                : 'ترخیص‌شده'}
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                      <h4 className="text-sm font-bold text-slate-900">لاگ انتقال رسمی فرماندهی صحنه</h4>
                      <button
                        type="button"
                        onClick={() => setOpenModal('transfer')}
                        className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                      >
                        ثبت انتقال فرماندهی
                      </button>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {activeIncident.commandTransferLog.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">انتقالی ثبت نشده است.</div>
                      ) : (
                        activeIncident.commandTransferLog.map(tr => (
                          <div key={tr.id} className="p-4 text-xs space-y-1">
                            <div className="font-bold text-slate-900">
                              {tr.fromCommander} ← {tr.toCommander}
                            </div>
                            <div className="text-[11px] text-slate-500 tabular-nums">
                              ساعت {tr.timestamp} · {tr.reason}
                            </div>
                            <div className="text-slate-600">{tr.activeUnitsSummary}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* CLEAN LABELED MODALS */}
      <EmergencyModal
        open={openModal === 'new_incident'}
        title="ثبت حادثه جدید و آغاز فرماندهی ICS"
        subtitle="مشخصات اولیه حادثه را وارد کنید تا ساختار ICS به‌صورت خودکار تشکیل شود"
        onClose={() => setOpenModal(null)}
      >
        <form onSubmit={handleCreateIncident} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">عنوان حادثه *</label>
            <input
              required
              value={incTitle}
              onChange={e => setIncTitle(e.target.value)}
              placeholder="مثلاً: نشت گاز در خط خوراک کوره شماره ۱"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">مکان دقیق حادثه *</label>
              <input
                required
                value={incLoc}
                onChange={e => setIncLoc(e.target.value)}
                placeholder="واحد، سالن و تجهیز"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">سطح اضطرار</label>
              <select
                value={incLevel}
                onChange={e => setIncLevel(e.target.value as EmergencyLevelCode)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              >
                <option value="level_1_local">سطح ۱ — محلی</option>
                <option value="level_2_site">سطح ۲ — کلی (سایت)</option>
                <option value="level_3_catastrophic">سطح ۳ — فاجعه‌بار</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نوع حادثه</label>
              <input
                value={incType}
                onChange={e => setIncType(e.target.value)}
                placeholder="حریق / نشت مواد / برق"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">اعلام‌کننده</label>
              <input
                value={incReporter}
                onChange={e => setIncReporter(e.target.value)}
                placeholder="نام و سمت"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">فرمانده صحنه (IC)</label>
              <input
                value={incIC}
                onChange={e => setIncIC(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">مدیر استراتژیک بحران (ECC)</label>
              <input
                value={incDirector}
                onChange={e => setIncDirector(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer">
              آغاز فرماندهی ICS
            </button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal
        open={openModal === 'timeline'}
        title="ثبت رویداد در لاگ زمانی عملیات"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAddTimeline} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">نوع رویداد</label>
            <select
              value={tlType}
              onChange={e => setTlType(e.target.value as ICSMilestoneType)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            >
              {(Object.keys(MILESTONE_LABELS) as ICSMilestoneType[]).map(k => (
                <option key={k} value={k}>
                  {MILESTONE_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">عنوان رویداد *</label>
            <input
              required
              value={tlTitle}
              onChange={e => setTlTitle(e.target.value)}
              placeholder="مثلاً: اعزام تیم اطفای حریق شیفت A به ضلع شمالی"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">جزئیات و مشاهدات</label>
            <textarea
              rows={3}
              value={tlDetails}
              onChange={e => setTlDetails(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">ثبت‌کننده</label>
            <input
              value={tlBy}
              onChange={e => setTlBy(e.target.value)}
              placeholder={activeIncident?.incidentCommander || 'فرمانده صحنه'}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              ثبت در لاگ
            </button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal
        open={openModal === 'transfer'}
        title="ثبت انتقال رسمی فرماندهی صحنه (IC)"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleTransferCommand} className="space-y-3.5 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
            فرمانده فعلی صحنه: <strong>{activeIncident?.incidentCommander}</strong>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">نام فرمانده جدید صحنه *</label>
            <input
              required
              value={trTo}
              onChange={e => setTrTo(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">علت انتقال</label>
            <input
              value={trReason}
              onChange={e => setTrReason(e.target.value)}
              placeholder="حضور فرمانده ارشد / تعویض شیفت / تشدید سطح بحران"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">خلاصه وضعیت تحویل‌شده در بریفینگ</label>
            <textarea
              rows={2}
              value={trUnits}
              onChange={e => setTrUnits(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              تأیید انتقال فرماندهی
            </button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal
        open={openModal === 'staging'}
        title="ثبت تیم یا تجهیز در منطقه استیجینگ"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAddStagingResource} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">نام تیم یا خودرو *</label>
            <input
              required
              value={stgName}
              onChange={e => setStgName(e.target.value)}
              placeholder="مثلاً: تیم جستجو و نجات شیفت B"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نوع تیم / منبع</label>
              <select
                value={stgType}
                onChange={e => setStgType(e.target.value as StagingResourceEntry['resourceType'])}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              >
                <option value="fire_team">اطفای حریق</option>
                <option value="rescue">جستجو و نجات</option>
                <option value="medical">امداد پزشکی</option>
                <option value="hazmat">تیم Hazmat</option>
                <option value="external_agency">نیروی کمکی بیرونی</option>
                <option value="equipment">تجهیزات سنگین</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تعداد نفرات</label>
              <input
                type="number"
                min={1}
                value={stgCount}
                onChange={e => setStgCount(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">محل استقرار / بخش تخصیصی</label>
            <input
              value={stgSector}
              onChange={e => setStgSector(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              ثبت در استیجینگ
            </button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal
        open={openModal === 'end_emergency'}
        title="تأیید رسمی پایان وضعیت اضطراری توسط فرمانده (IC)"
        subtitle="با تأیید این مرحله، دروازه ورود به موتور بازیابی (Recovery Engine) باز می‌شود"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleDeclareEmergencyEnded} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">شرح وضعیت ایمن‌سازی صحنه</label>
            <textarea
              rows={3}
              value={endNote}
              onChange={e => setEndNote(e.target.value)}
              placeholder="مثلاً: حریق کاملاً مهار شد، انرژی ایزوله گردید و خطر گسترش برطرف شده است."
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer">
              تأیید پایان وضعیت اضطراری
            </button>
          </div>
        </form>
      </EmergencyModal>
    </div>
  );
};
