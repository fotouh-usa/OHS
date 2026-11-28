// ============================================================================
// Pillar 1: Clean, User-Friendly Preparedness & Scenarios Workspace
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckSquare,
  ClipboardCheck,
  FileWarning,
  PhoneCall,
  Plus,
  Radio,
  Search,
  Shield,
  Square,
  Trash2,
  Users,
  Wrench
} from 'lucide-react';
import {
  CrisisCommitteeMember,
  ECCConfiguration,
  EmergencyContactEntry,
  EmergencyCrisisModuleState,
  EmergencyLevelCode,
  EmergencyResourceItem,
  EmergencyScenarioRecord,
  MusterHeadcountForm,
  ScenarioCategory
} from '../../../types/emergency';
import { EMERGENCY_LEVEL_META, SCENARIO_CATEGORY_LABELS } from '../../../data/emergencySeeds';
import { formatToJalali, toPersianDigits } from '../../../utils/persianDate';
import { EmergencyModal } from './EmergencyModal';

interface EmergencyPreparednessTabProps {
  state: EmergencyCrisisModuleState;
  onUpdateState: (updater: (prev: EmergencyCrisisModuleState) => EmergencyCrisisModuleState) => void;
  onLaunchIncidentFromScenario: (scenario: EmergencyScenarioRecord) => void;
  onNotify: (msg: string) => void;
}

type SubSection = 'scenarios' | 'committee_contacts' | 'ecc_resources' | 'muster';

export const EmergencyPreparednessTab: React.FC<EmergencyPreparednessTabProps> = ({
  state,
  onUpdateState,
  onLaunchIncidentFromScenario,
  onNotify
}) => {
  const [section, setSection] = useState<SubSection>('scenarios');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ScenarioCategory>('all');

  // Modal states
  const [openModal, setOpenModal] = useState<
    null | 'scenario' | 'member' | 'contact' | 'resource' | 'muster'
  >(null);

  // Scenario form
  const [scnTitle, setScnTitle] = useState('');
  const [scnCategory, setScnCategory] = useState<ScenarioCategory>('fire_explosion');
  const [scnSeverity, setScnSeverity] = useState(4);
  const [scnProbability, setScnProbability] = useState(3);
  const [scnLevel, setScnLevel] = useState<EmergencyLevelCode>('level_2_site');
  const [scnUnit, setScnUnit] = useState('');
  const [scnEquip, setScnEquip] = useState('');
  const [scnRoutes, setScnRoutes] = useState('');
  const [scnAssembly, setScnAssembly] = useState('');
  const [scnSummary, setScnSummary] = useState('');

  // Committee member form
  const [memRole, setMemRole] = useState('');
  const [memName, setMemName] = useState('');
  const [memDept, setMemDept] = useState('');
  const [memPhone, setMemPhone] = useState('');
  const [memBackupName, setMemBackupName] = useState('');
  const [memBackupPhone, setMemBackupPhone] = useState('');
  const [memTier, setMemTier] = useState<'strategic_ecc' | 'tactical_ics'>('tactical_ics');
  const [memCallSign, setMemCallSign] = useState('');

  // Contact form
  const [cntName, setCntName] = useState('');
  const [cntType, setCntType] = useState<'internal' | 'external'>('external');
  const [cntRole, setCntRole] = useState('');
  const [cntPhone, setCntPhone] = useState('');
  const [cntRadio, setCntRadio] = useState('');
  const [cntRespMin, setCntRespMin] = useState('10');

  // Resource form
  const [resName, setResName] = useState('');
  const [resCat, setResCat] = useState<EmergencyResourceItem['category']>('firefighting');
  const [resLoc, setResLoc] = useState('');
  const [resAvail, setResAvail] = useState('4');
  const [resReq, setResReq] = useState('4');
  const [resUnit, setResUnit] = useState('دستگاه');

  // Muster form
  const [mstEvent, setMstEvent] = useState('');
  const [mstAssembly, setMstAssembly] = useState('نقطه تجمع A (محوطه اداری شمال)');
  const [mstUnit, setMstUnit] = useState('');
  const [mstExpected, setMstExpected] = useState('30');
  const [mstAccounted, setMstAccounted] = useState('30');
  const [mstInjured, setMstInjured] = useState('0');
  const [mstMissingNames, setMstMissingNames] = useState('');
  const [mstLead, setMstLead] = useState('');
  const [mstNotes, setMstNotes] = useState('');

  const filteredScenarios = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.scenarios.filter(s => {
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.affectedUnit.toLowerCase().includes(q) ||
        s.responseSummary.toLowerCase().includes(q)
      );
    });
  }, [state.scenarios, search, categoryFilter]);

  const handleAddScenario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scnTitle.trim()) return;
    const nextNum = String(state.scenarios.length + 1).padStart(2, '0');
    const newItem: EmergencyScenarioRecord = {
      id: `scn_${Date.now()}`,
      code: `EMG-SCN-${nextNum}`,
      title: scnTitle.trim(),
      category: scnCategory,
      severity: scnSeverity,
      probability: scnProbability,
      emergencyLevel: scnLevel,
      affectedUnit: scnUnit.trim() || 'کل مجتمع',
      initialEquipment: scnEquip
        .split('،')
        .flatMap(x => x.split(','))
        .map(x => x.trim())
        .filter(Boolean),
      evacuationRoutes: scnRoutes.trim() || 'مسیر تخلیه استاندارد در جهت خلاف باد',
      assemblyPoints: scnAssembly
        .split('،')
        .flatMap(x => x.split(','))
        .map(x => x.trim())
        .filter(Boolean),
      status: 'active',
      lastReviewedDate: formatToJalali(),
      responseSummary: scnSummary.trim() || 'اجرای دستورالعمل استاندارد واکنش اضطراری و استقرار تیم ICS.'
    };
    onUpdateState(prev => ({ ...prev, scenarios: [newItem, ...prev.scenarios] }));
    setScnTitle('');
    setScnUnit('');
    setScnEquip('');
    setScnRoutes('');
    setScnAssembly('');
    setScnSummary('');
    setOpenModal(null);
    onNotify(`سناریوی «${newItem.title}» با موفقیت ثبت شد.`);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memRole.trim() || !memName.trim()) return;
    const item: CrisisCommitteeMember = {
      id: `cm_${Date.now()}`,
      roleTitle: memRole.trim(),
      fullName: memName.trim(),
      department: memDept.trim() || 'واحد HSE',
      primaryPhone24h: memPhone.trim() || 'ثبت نشده',
      backupPersonName: memBackupName.trim() || 'تعیین نشده',
      backupPhone24h: memBackupPhone.trim() || '—',
      committeeTier: memTier,
      radioCallSign: memCallSign.trim() || undefined
    };
    onUpdateState(prev => ({ ...prev, crisisCommittee: [...prev.crisisCommittee, item] }));
    setMemRole('');
    setMemName('');
    setMemDept('');
    setMemPhone('');
    setMemBackupName('');
    setMemBackupPhone('');
    setMemCallSign('');
    setOpenModal(null);
    onNotify(`عضو کمیته بحران «${item.fullName}» اضافه شد.`);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cntName.trim() || !cntPhone.trim()) return;
    const entry: EmergencyContactEntry = {
      id: `cnt_${Date.now()}`,
      name: cntName.trim(),
      contactType: cntType,
      serviceRole: cntRole.trim() || 'پشتیبانی اضطراری',
      phone24h: cntPhone.trim(),
      radioChannel: cntRadio.trim() || undefined,
      estimatedResponseMin: Number(cntRespMin) || undefined
    };
    onUpdateState(prev => ({ ...prev, contactDirectory: [...prev.contactDirectory, entry] }));
    setCntName('');
    setCntRole('');
    setCntPhone('');
    setCntRadio('');
    setOpenModal(null);
    onNotify(`تماس اضطراری «${entry.name}» ثبت شد.`);
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName.trim()) return;
    const avail = Math.max(0, Number(resAvail) || 0);
    const req = Math.max(1, Number(resReq) || 1);
    const item: EmergencyResourceItem = {
      id: `res_${Date.now()}`,
      name: resName.trim(),
      category: resCat,
      location: resLoc.trim() || 'ایستگاه ایمنی مرکزی',
      quantityAvailable: avail,
      quantityRequired: req,
      unitLabel: resUnit.trim() || 'عدد',
      condition: avail >= req ? 'operational' : avail > 0 ? 'needs_service' : 'depleted',
      lastInspectionDate: formatToJalali()
    };
    onUpdateState(prev => ({ ...prev, resources: [item, ...prev.resources] }));
    setResName('');
    setResLoc('');
    setOpenModal(null);
    onNotify(`تجهیز «${item.name}» اضافه شد.`);
  };

  const handleAddMuster = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mstEvent.trim() || !mstUnit.trim()) return;
    const expected = Math.max(1, Number(mstExpected) || 1);
    const accounted = Math.max(0, Number(mstAccounted) || 0);
    const missingList = mstMissingNames
      .split('،')
      .flatMap(x => x.split(','))
      .map(x => x.trim())
      .filter(Boolean);
    const hasDiscrepancy = accounted < expected || missingList.length > 0;
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const form: MusterHeadcountForm = {
      id: `mst_${Date.now()}`,
      eventTitle: mstEvent.trim(),
      date: formatToJalali(),
      time: nowTime,
      assemblyPoint: mstAssembly.trim() || 'نقطه تجمع A',
      unitName: mstUnit.trim(),
      totalExpected: expected,
      accountedCount: accounted,
      injuredCount: Math.max(0, Number(mstInjured) || 0),
      missingNames: missingList,
      musterLeadName: mstLead.trim() || 'مسئول سرشماری شیفت',
      status: hasDiscrepancy ? 'discrepancy_alert' : 'completed',
      notes: mstNotes.trim()
    };
    onUpdateState(prev => ({ ...prev, musterForms: [form, ...prev.musterForms] }));
    setMstEvent('');
    setMstUnit('');
    setMstMissingNames('');
    setMstNotes('');
    setOpenModal(null);
    onNotify(hasDiscrepancy ? 'فرم سرشماری ثبت شد — هشدار مفقودی فعال است.' : 'فرم سرشماری بدون مغایرت ثبت شد.');
  };

  const handleToggleECCChecklist = (id: string) => {
    onUpdateState(prev => ({
      ...prev,
      eccConfig: {
        ...prev.eccConfig,
        readinessChecklist: prev.eccConfig.readinessChecklist.map(item =>
          item.id === id ? { ...item, ready: !item.ready } : item
        )
      }
    }));
  };

  const handleToggleECCStatus = () => {
    onUpdateState(prev => {
      const nextStatus: ECCConfiguration['eccStatus'] =
        prev.eccConfig.eccStatus === 'activated' ? 'standby' : 'activated';
      return { ...prev, eccConfig: { ...prev.eccConfig, eccStatus: nextStatus } };
    });
    onNotify('وضعیت مرکز کنترل بحران (ECC) تغییر کرد.');
  };

  const menuItems: { key: SubSection; label: string; desc: string; count: number; icon: React.ReactNode }[] = [
    {
      key: 'scenarios',
      label: 'سناریوهای اضطراری',
      desc: 'طبیعی، حریق، شیمیایی و فرآیندی',
      count: state.scenarios.length,
      icon: <FileWarning className="w-4 h-4" />
    },
    {
      key: 'committee_contacts',
      label: 'کمیته بحران و تماس‌ها',
      desc: 'اعضای اصلی، جانشین و شماره‌های ۲۴ ساعته',
      count: state.crisisCommittee.length + state.contactDirectory.length,
      icon: <PhoneCall className="w-4 h-4" />
    },
    {
      key: 'ecc_resources',
      label: 'مرکز کنترل (ECC) و تجهیزات',
      desc: 'آماده‌باش اتاق بحران و موجودی منابع',
      count: state.resources.length,
      icon: <Building2 className="w-4 h-4" />
    },
    {
      key: 'muster',
      label: 'فرم سرشماری نفرات',
      desc: 'کنترل حضور در نقاط تجمع امن',
      count: state.musterForms.length,
      icon: <ClipboardCheck className="w-4 h-4" />
    }
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 items-start">
      {/* Right-Hand Vertical Navigation (Clean, Zero Nested Horizontal Tabs) */}
      <aside className="w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl p-2 space-y-1">
        {menuItems.map(item => {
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

      {/* Main Focused Workspace */}
      <div className="flex-1 min-w-0 w-full space-y-4">
        {/* 1. SCENARIOS */}
        {section === 'scenarios' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="جستجوی سناریو یا واحد..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-xs focus:outline-none focus:border-slate-500 focus:bg-white"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={e => setCategoryFilter(e.target.value as 'all' | ScenarioCategory)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700"
                >
                  <option value="all">همه دسته‌ها</option>
                  {(Object.keys(SCENARIO_CATEGORY_LABELS) as ScenarioCategory[]).map(cat => (
                    <option key={cat} value={cat}>
                      {SCENARIO_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setOpenModal('scenario')}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>ثبت سناریوی جدید</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredScenarios.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-400">
                  سناریویی مطابق جستجو یافت نشد.
                </div>
              ) : (
                filteredScenarios.map(scn => {
                  const score = scn.severity * scn.probability;
                  const levelInfo = EMERGENCY_LEVEL_META[scn.emergencyLevel];
                  return (
                    <div key={scn.id} className="p-4 hover:bg-slate-50/50 space-y-2.5">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5 tabular-nums">
                            <span className="font-mono font-semibold text-slate-700">{scn.code}</span>
                            <span>·</span>
                            <span>{SCENARIO_CATEGORY_LABELS[scn.category]}</span>
                            <span>·</span>
                            <span
                              className={`font-semibold ${
                                scn.emergencyLevel === 'level_3_catastrophic'
                                  ? 'text-rose-700'
                                  : scn.emergencyLevel === 'level_2_site'
                                  ? 'text-orange-700'
                                  : 'text-amber-700'
                              }`}
                            >
                              {levelInfo.shortFa}
                            </span>
                            <span>·</span>
                            <span>ریسک {toPersianDigits(score)} از ۲۵</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900">{scn.title}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{scn.responseSummary}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onLaunchIncidentFromScenario(scn)}
                            className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                          >
                            اعلام حادثه در ICS
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateState(prev => ({
                                ...prev,
                                scenarios: prev.scenarios.filter(s => s.id !== scn.id)
                              }));
                              onNotify('سناریو حذف شد.');
                            }}
                            title="حذف سناریو"
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                        <div>
                          <span className="text-slate-400">واحد درگیر: </span>
                          <span className="font-semibold text-slate-800">{scn.affectedUnit}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">تجهیزات اولیه: </span>
                          <span>{scn.initialEquipment.join('، ') || '—'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">نقطه تجمع امن: </span>
                          <span>{scn.assemblyPoints.join(' / ') || '—'}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* 2. COMMITTEE & 24/7 CONTACTS */}
        {section === 'committee_contacts' && (
          <div className="space-y-4">
            {/* Crisis Committee */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">اعضای کمیته بحران و نفرات جایگزین</h3>
                  <p className="text-xs text-slate-500 mt-0.5">شماره‌های ۲۴ ساعته عضو اصلی و جانشین رسمی</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenModal('member')}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>افزودن عضو کمیته</span>
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {state.crisisCommittee.map(m => (
                  <div
                    key={m.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{m.roleTitle}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {m.committeeTier === 'strategic_ecc' ? 'سطح استراتژیک (ECC)' : 'فرماندهی صحنه (ICS)'} ·{' '}
                        {m.department} {m.radioCallSign ? `· کد بی‌سیم: ${m.radioCallSign}` : ''}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 shrink-0">
                      <div>
                        <div className="text-[11px] text-slate-400">عضو اصلی</div>
                        <div className="font-semibold text-slate-900">{m.fullName}</div>
                        <div className="font-mono text-slate-700 tabular-nums">{m.primaryPhone24h}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">جایگزین (Backup)</div>
                        <div className="font-medium text-slate-700">{m.backupPersonName}</div>
                        <div className="font-mono text-slate-500 tabular-nums">{m.backupPhone24h}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 24/7 Contact Directory */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">دایرکتوری تماس‌های اضطراری داخلی و خارجی</h3>
                  <p className="text-xs text-slate-500 mt-0.5">آتش‌نشانی، اورژانس، بهداری، گاز، برق و کانال‌های رادیویی</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenModal('contact')}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>افزودن شماره اضطراری</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-100">
                {state.contactDirectory.map(c => (
                  <div key={c.id} className="p-4 bg-white flex items-start justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{c.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {c.contactType === 'internal' ? 'واحد داخلی' : 'نهاد برون‌سازمانی'} · {c.serviceRole}
                      </div>
                      {c.radioChannel && <div className="text-[11px] text-teal-700 mt-1">{c.radioChannel}</div>}
                    </div>
                    <div className="text-left shrink-0">
                      <div className="font-mono font-bold text-slate-900 tabular-nums">{c.phone24h}</div>
                      {c.estimatedResponseMin && (
                        <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                          ~{toPersianDigits(c.estimatedResponseMin)} دقیقه
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. ECC & RESOURCES */}
        {section === 'ecc_resources' && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">مرکز کنترل بحران (ECC)</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{state.eccConfig.primaryLocation}</p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleECCStatus}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    state.eccConfig.eccStatus === 'activated'
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {state.eccConfig.eccStatus === 'activated' ? 'ECC فعال است — تغییر به آماده‌باش' : 'فعال‌سازی مرکز کنترل (ECC)'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Radio className="w-3.5 h-3.5" />
                    <span>کانال رادیویی اصلی و پشتیبان</span>
                  </div>
                  <div className="font-semibold text-slate-900 mt-1">{state.eccConfig.primaryRadioChannel}</div>
                  <div className="text-slate-600 mt-0.5">{state.eccConfig.backupRadioChannel}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">محل پشتیبان (Backup ECC)</div>
                  <div className="font-semibold text-slate-900 mt-1">{state.eccConfig.backupLocation}</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-800">چک‌لیست آمادگی اتاق بحران</div>
                {state.eccConfig.readinessChecklist.map(chk => (
                  <button
                    key={chk.id}
                    type="button"
                    onClick={() => handleToggleECCChecklist(chk.id)}
                    className="w-full text-right flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 text-xs cursor-pointer"
                  >
                    {chk.ready ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className={chk.ready ? 'text-slate-800' : 'text-slate-500'}>{chk.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-slate-700" />
                    <span>موجودی تجهیزات واکنش اضطراری</span>
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenModal('resource')}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>افزودن تجهیز</span>
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {state.resources.map(r => (
                  <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{r.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {r.location} · آخرین بازرسی: {r.lastInspectionDate}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0 tabular-nums">
                      <span className="font-bold text-slate-900">
                        {toPersianDigits(r.quantityAvailable)} از {toPersianDigits(r.quantityRequired)} {r.unitLabel}
                      </span>
                      <span
                        className={`font-semibold ${
                          r.condition === 'operational'
                            ? 'text-emerald-700'
                            : r.condition === 'needs_service'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {r.condition === 'operational'
                          ? 'آماده به کار'
                          : r.condition === 'needs_service'
                          ? 'نیاز به سرویس'
                          : 'کسری بحرانی'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. MUSTER HEADCOUNT */}
        {section === 'muster' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">فرم‌های سرشماری کارکنان در نقاط تجمع</h3>
                <p className="text-xs text-slate-500 mt-0.5">کنترل سریع حضور پرسنل و شناسایی فوری افراد مفقود</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenModal('muster')}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>ثبت سرشماری جدید</span>
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {state.musterForms.map(m => {
                const missing = Math.max(0, m.totalExpected - m.accountedCount);
                return (
                  <div key={m.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        {m.status === 'discrepancy_alert' ? (
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                        ) : (
                          <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        <span>{m.eventTitle}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        واحد: {m.unitName} · {m.assemblyPoint} · {m.date} ساعت {m.time}
                      </div>
                      {m.missingNames.length > 0 && (
                        <div className="font-bold text-rose-700">نفرات مفقود: {m.missingNames.join('، ')}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-5 shrink-0 tabular-nums">
                      <div>
                        <span className="text-slate-400 block text-[11px]">حاضر / کل</span>
                        <strong>
                          {toPersianDigits(m.accountedCount)} از {toPersianDigits(m.totalExpected)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">مفقود</span>
                        <strong className={missing > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                          {toPersianDigits(missing)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">مصدوم</span>
                        <strong>{toPersianDigits(m.injuredCount)}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* CLEAN LABELED MODALS FOR ALL FORMS */}
      <EmergencyModal
        open={openModal === 'scenario'}
        title="ثبت سناریوی اضطراری جدید"
        subtitle="فیلدهای اصلی سناریو را با آرامش تکمیل کنید"
        onClose={() => setOpenModal(null)}
      >
        <form onSubmit={handleAddScenario} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">عنوان سناریو *</label>
            <input
              required
              value={scnTitle}
              onChange={e => setScnTitle(e.target.value)}
              placeholder="مثلاً: نشت گاز کلر در واحد تصفیه‌خانه"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 focus:bg-white focus:border-slate-600 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">دسته سناریو</label>
              <select
                value={scnCategory}
                onChange={e => setScnCategory(e.target.value as ScenarioCategory)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              >
                {(Object.keys(SCENARIO_CATEGORY_LABELS) as ScenarioCategory[]).map(cat => (
                  <option key={cat} value={cat}>
                    {SCENARIO_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">واحد درگیر *</label>
              <input
                required
                value={scnUnit}
                onChange={e => setScnUnit(e.target.value)}
                placeholder="مثلاً: پست برق / سالن کوره"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">سطح اضطرار</label>
              <select
                value={scnLevel}
                onChange={e => setScnLevel(e.target.value as EmergencyLevelCode)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              >
                <option value="level_1_local">سطح ۱ — محلی</option>
                <option value="level_2_site">سطح ۲ — کلی (سایت)</option>
                <option value="level_3_catastrophic">سطح ۳ — فاجعه‌بار</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">شدت (۱ تا ۵)</label>
                <select
                  value={scnSeverity}
                  onChange={e => setScnSeverity(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2.5"
                >
                  {[1, 2, 3, 4, 5].map(n => (
                    <option key={n} value={n}>
                      {toPersianDigits(n)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">احتمال (۱ تا ۵)</label>
                <select
                  value={scnProbability}
                  onChange={e => setScnProbability(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2.5"
                >
                  {[1, 2, 3, 4, 5].map(n => (
                    <option key={n} value={n}>
                      {toPersianDigits(n)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تجهیزات مورد نیاز اولیه</label>
              <input
                value={scnEquip}
                onChange={e => setScnEquip(e.target.value)}
                placeholder="SCBA، کپسول CO2، گازسنج"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نقاط تجمع امن</label>
              <input
                value={scnAssembly}
                onChange={e => setScnAssembly(e.target.value)}
                placeholder="نقطه تجمع A، پارکینگ شمالی"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">مسیر تخلیه اضطراری</label>
            <input
              value={scnRoutes}
              onChange={e => setScnRoutes(e.target.value)}
              placeholder="خروج از درب شمالی در جهت خلاف باد"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">شرح اقدامات واکنش فوری</label>
            <textarea
              rows={3}
              value={scnSummary}
              onChange={e => setScnSummary(e.target.value)}
              placeholder="مراحل ایزولاسیون، مهار اولیه و تخلیه..."
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setOpenModal(null)}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold cursor-pointer"
            >
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              ذخیره سناریو
            </button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal
        open={openModal === 'member'}
        title="افزودن عضو کمیته بحران"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleAddMember} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1.5">سمت در کمیته بحران *</label>
              <input
                required
                value={memRole}
                onChange={e => setMemRole(e.target.value)}
                placeholder="مثلاً: افسر ایمنی صحنه / مدیر بحران"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نام عضو اصلی *</label>
              <input
                required
                value={memName}
                onChange={e => setMemName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تلفن ۲۴ ساعته عضو اصلی</label>
              <input
                value={memPhone}
                onChange={e => setMemPhone(e.target.value)}
                placeholder="۰۹۱۲-..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نام فرد جایگزین (Backup)</label>
              <input
                value={memBackupName}
                onChange={e => setMemBackupName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تلفن ۲۴ ساعته جایگزین</label>
              <input
                value={memBackupPhone}
                onChange={e => setMemBackupPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">سطح مسئولیت</label>
              <select
                value={memTier}
                onChange={e => setMemTier(e.target.value as 'strategic_ecc' | 'tactical_ics')}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              >
                <option value="tactical_ics">تاکتیکی صحنه (ICS)</option>
                <option value="strategic_ecc">استراتژیک مرکز کنترل (ECC)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">واحد و کد بی‌سیم</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={memDept}
                  onChange={e => setMemDept(e.target.value)}
                  placeholder="واحد"
                  className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2.5"
                />
                <input
                  value={memCallSign}
                  onChange={e => setMemCallSign(e.target.value)}
                  placeholder="IC-12"
                  className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2.5"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              ذخیره عضو
            </button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal
        open={openModal === 'contact'}
        title="ثبت شماره اضطراری در دایرکتوری"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAddContact} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">نام واحد یا سازمان امدادی *</label>
            <input
              required
              value={cntName}
              onChange={e => setCntName(e.target.value)}
              placeholder="مثلاً: ایستگاه آتش‌نشانی شماره ۳"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نوع مخاطب</label>
              <select
                value={cntType}
                onChange={e => setCntType(e.target.value as 'internal' | 'external')}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              >
                <option value="internal">داخلی مجتمع</option>
                <option value="external">برون‌سازمانی</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">شماره ۲۴ ساعته *</label>
              <input
                required
                value={cntPhone}
                onChange={e => setCntPhone(e.target.value)}
                placeholder="۱۲۵ / ۰۲۶-..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">حوزه خدمات</label>
              <input
                value={cntRole}
                onChange={e => setCntRole(e.target.value)}
                placeholder="اطفاء / امداد پزشکی / برق"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">زمان تخمینی حضور (دقیقه)</label>
              <input
                type="number"
                min={1}
                value={cntRespMin}
                onChange={e => setCntRespMin(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">کانال رادیویی (اختیاری)</label>
            <input
              value={cntRadio}
              onChange={e => setCntRadio(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              ذخیره تماس
            </button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal
        open={openModal === 'resource'}
        title="افزودن تجهیز به موجودی واکنش اضطراری"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAddResource} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">نام تجهیز *</label>
            <input
              required
              value={resName}
              onChange={e => setResName(e.target.value)}
              placeholder="مثلاً: دستگاه تنفسی SCBA"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">دسته تجهیز</label>
              <select
                value={resCat}
                onChange={e => setResCat(e.target.value as EmergencyResourceItem['category'])}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              >
                <option value="firefighting">اطفای حریق</option>
                <option value="hazmat_ppe">Hazmat و PPE</option>
                <option value="medical">پزشکی و امداد</option>
                <option value="communication">ارتباطات</option>
                <option value="utility_backup">پشتیبانی برق/آب</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">محل استقرار</label>
              <input
                value={resLoc}
                onChange={e => setResLoc(e.target.value)}
                placeholder="ایستگاه ایمنی مرکزی"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تعداد موجود</label>
              <input
                type="number"
                min={0}
                value={resAvail}
                onChange={e => setResAvail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تعداد مورد نیاز</label>
              <input
                type="number"
                min={1}
                value={resReq}
                onChange={e => setResReq(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">واحد شمارش</label>
            <input
              value={resUnit}
              onChange={e => setResUnit(e.target.value)}
              placeholder="دستگاه / ست کامل / عدد"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              ثبت تجهیز
            </button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal
        open={openModal === 'muster'}
        title="ثبت فرم سرشماری نفرات در نقطه تجمع"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleAddMuster} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1.5">عنوان حادثه یا مانور *</label>
              <input
                required
                value={mstEvent}
                onChange={e => setMstEvent(e.target.value)}
                placeholder="مثلاً: مانور تخلیه اضطراری سالن نورد"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نام واحد / شیفت *</label>
              <input
                required
                value={mstUnit}
                onChange={e => setMstUnit(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نقطه تجمع امن</label>
              <input
                value={mstAssembly}
                onChange={e => setMstAssembly(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">کل نفرات شیفت</label>
              <input
                type="number"
                min={1}
                value={mstExpected}
                onChange={e => setMstExpected(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">حاضر در نقطه امن</label>
              <input
                type="number"
                min={0}
                value={mstAccounted}
                onChange={e => setMstAccounted(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تعداد مصدوم</label>
              <input
                type="number"
                min={0}
                value={mstInjured}
                onChange={e => setMstInjured(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">اسامی مفقود (در صورت وجود)</label>
              <input
                value={mstMissingNames}
                onChange={e => setMstMissingNames(e.target.value)}
                placeholder="با ویرگول جدا کنید"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">مسئول سرشماری</label>
              <input
                value={mstLead}
                onChange={e => setMstLead(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">یادداشت</label>
            <textarea
              rows={2}
              value={mstNotes}
              onChange={e => setMstNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              ثبت فرم سرشماری
            </button>
          </div>
        </form>
      </EmergencyModal>
    </div>
  );
};
