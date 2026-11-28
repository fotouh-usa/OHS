// ============================================================================
// Pillar 3: Clean, User-Friendly Readiness, Weighted Decision Matrix & RACI
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  Plus,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Wrench
} from 'lucide-react';
import {
  EmergencyCrisisModuleState,
  EquipmentCompatibilityCheck,
  RACICode,
  RACIMatrixRow,
  WeightedDecisionCriterion
} from '../../../types/emergency';
import { EMERGENCY_LEVEL_META } from '../../../data/emergencySeeds';
import { formatToJalali, toPersianDigits } from '../../../utils/persianDate';
import { EmergencyModal } from './EmergencyModal';

interface EmergencyDecisionRiskTabProps {
  state: EmergencyCrisisModuleState;
  onUpdateState: (updater: (prev: EmergencyCrisisModuleState) => EmergencyCrisisModuleState) => void;
  onNotify: (msg: string) => void;
}

type SubView = 'decision_matrix' | 'capability' | 'equipment' | 'levels_raci';

const RACI_CYCLE: RACICode[] = ['R', 'A', 'C', 'I'];

const RACI_STYLE: Record<RACICode, string> = {
  R: 'bg-slate-900 text-white border-slate-900',
  A: 'bg-rose-600 text-white border-rose-600',
  C: 'bg-amber-50 text-amber-900 border-amber-300',
  I: 'bg-slate-50 text-slate-600 border-slate-200'
};

const SYSTEM_TYPE_LABELS: Record<EquipmentCompatibilityCheck['systemType'], string> = {
  water_supply: 'آب آتش‌نشانی',
  backup_power: 'برق اضطراری',
  ppe_scba: 'PPE و SCBA',
  foam_agents: 'فوم و کوپلینگ‌ها',
  gas_detection: 'گازسنجی و دتکتور',
  comms_radio: 'ارتباطات رادیویی'
};

export const EmergencyDecisionRiskTab: React.FC<EmergencyDecisionRiskTabProps> = ({
  state,
  onUpdateState,
  onNotify
}) => {
  const [subView, setSubView] = useState<SubView>('decision_matrix');
  const [openModal, setOpenModal] = useState<null | 'criterion' | 'equipment'>(null);

  // Add weighted criterion
  const [newCritName, setNewCritName] = useState('');
  const [newCritWeight, setNewCritWeight] = useState(4);
  const [newCritRationale, setNewCritRationale] = useState('');

  // Add equipment check
  const [eqType, setEqType] = useState<EquipmentCompatibilityCheck['systemType']>('water_supply');
  const [eqName, setEqName] = useState('');
  const [eqSpec, setEqSpec] = useState('');
  const [eqNotes, setEqNotes] = useState('');

  const decisionSummary = useMemo(() => {
    let totalWeight = 0;
    let offensiveTotal = 0;
    let defensiveTotal = 0;
    let evacuationTotal = 0;

    state.decisionCriteria.forEach(c => {
      totalWeight += c.weight;
      offensiveTotal += c.weight * c.offensiveScore;
      defensiveTotal += c.weight * c.defensiveScore;
      evacuationTotal += c.weight * c.evacuationScore;
    });

    const maxPossible = totalWeight * 5 || 1;
    const ranked = [
      {
        key: 'offensive',
        titleFa: 'راهبرد تهاجمی (کنترل مستقیم منبع)',
        score: offensiveTotal,
        pct: Math.round((offensiveTotal / maxPossible) * 100)
      },
      {
        key: 'defensive',
        titleFa: 'راهبرد دفاعی (مهار گسترش)',
        score: defensiveTotal,
        pct: Math.round((defensiveTotal / maxPossible) * 100)
      },
      {
        key: 'evacuation',
        titleFa: 'تخلیه کامل و ایزولاسیون',
        score: evacuationTotal,
        pct: Math.round((evacuationTotal / maxPossible) * 100)
      }
    ].sort((a, b) => b.score - a.score);

    return { totalWeight, maxPossible, offensiveTotal, defensiveTotal, evacuationTotal, ranked };
  }, [state.decisionCriteria]);

  const capabilityPct = useMemo(() => {
    const sum = state.capabilityItems.reduce((a, b) => a + b.score, 0);
    const max = state.capabilityItems.reduce((a, b) => a + b.targetScore, 0) || 1;
    return Math.round((sum / max) * 100);
  }, [state.capabilityItems]);

  const handleUpdateCriterion = (
    id: string,
    field: 'weight' | 'offensiveScore' | 'defensiveScore' | 'evacuationScore',
    value: number
  ) => {
    const clamped = Math.min(5, Math.max(1, value));
    onUpdateState(prev => ({
      ...prev,
      decisionCriteria: prev.decisionCriteria.map(c => (c.id === id ? { ...c, [field]: clamped } : c))
    }));
  };

  const handleAddCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCritName.trim()) return;
    const item: WeightedDecisionCriterion = {
      id: `wdc_${Date.now()}`,
      criterionName: newCritName.trim(),
      weight: newCritWeight,
      offensiveScore: 3,
      defensiveScore: 4,
      evacuationScore: 3,
      rationale: newCritRationale.trim() || 'معیار اضافه شده توسط ارزیاب بحران'
    };
    onUpdateState(prev => ({ ...prev, decisionCriteria: [...prev.decisionCriteria, item] }));
    setNewCritName('');
    setNewCritRationale('');
    setOpenModal(null);
    onNotify('معیار تصمیم‌گیری به ماتریس اضافه شد.');
  };

  const handleAddEquipCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqName.trim()) return;
    const item: EquipmentCompatibilityCheck = {
      id: `eqc_${Date.now()}`,
      systemType: eqType,
      itemName: eqName.trim(),
      specRequirement: eqSpec.trim() || 'انطباق با الزامات استاندارد NFPA / HSE',
      status: 'compatible',
      lastVerifiedDate: formatToJalali(),
      notes: eqNotes.trim() || 'بررسی و ثبت شد.'
    };
    onUpdateState(prev => ({ ...prev, equipmentCompatibility: [item, ...prev.equipmentCompatibility] }));
    setEqName('');
    setEqSpec('');
    setEqNotes('');
    setOpenModal(null);
    onNotify('آیتم انطباق تجهیزات ثبت شد.');
  };

  const menuItems: { key: SubView; label: string; desc: string; icon: React.ReactNode }[] = [
    {
      key: 'decision_matrix',
      label: 'ماتریس تصمیم وزندار (۱ تا ۵)',
      desc: 'انتخاب راهبرد تهاجمی، دفاعی یا تخلیه',
      icon: <Scale className="w-4 h-4" />
    },
    {
      key: 'capability',
      label: 'سنجش قابلیت‌های آمادگی',
      desc: `امتیاز فعلی آمادگی: ${toPersianDigits(capabilityPct)}٪`,
      icon: <SlidersHorizontal className="w-4 h-4" />
    },
    {
      key: 'equipment',
      label: 'انطباق تجهیزات حیاتی',
      desc: 'آب، برق اضطراری، PPE و گازسنجی',
      icon: <Wrench className="w-4 h-4" />
    },
    {
      key: 'levels_raci',
      label: 'سطوح اضطرار و جدول RACI',
      desc: 'محلی، کلی، فاجعه‌بار و تفکیک نقش‌ها',
      icon: <ClipboardList className="w-4 h-4" />
    }
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 items-start">
      {/* Right-Hand Vertical Navigation */}
      <aside className="w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl p-2 space-y-1">
        {menuItems.map(item => {
          const active = subView === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSubView(item.key)}
              className={`w-full text-right p-3 rounded-lg transition-colors flex items-start gap-2.5 cursor-pointer ${
                active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className={`mt-0.5 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}>{item.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold truncate">{item.label}</div>
                <div className={`text-[11px] mt-0.5 truncate ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                  {item.desc}
                </div>
              </div>
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 w-full space-y-4">
        {/* 1. WEIGHTED DECISION MATRIX */}
        {subView === 'decision_matrix' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {decisionSummary.ranked.map((st, idx) => (
                <div
                  key={st.key}
                  className={`bg-white rounded-xl p-4 border ${
                    idx === 0 ? 'border-slate-900' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{idx === 0 ? 'راهبرد برگزیده پیشنهادی' : `اولویت ${toPersianDigits(idx + 1)}`}</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">{toPersianDigits(st.pct)}٪</span>
                  </div>
                  <div className="font-bold text-slate-900 text-xs mt-1">{st.titleFa}</div>
                  <div className="mt-2.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${idx === 0 ? 'bg-slate-900' : 'bg-slate-400'}`}
                      style={{ width: `${st.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">جدول امتیازدهی وزندار (مقیاس ۱ تا ۵)</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    امتیازها را متناسب با شرایط صحنه تغییر دهید تا راهبرد بهینه به‌صورت خودکار محاسبه شود.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenModal('criterion')}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>افزودن معیار</span>
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-3 px-4 font-semibold">معیار ارزیابی</th>
                      <th className="py-3 px-3 font-semibold text-center">وزن</th>
                      <th className="py-3 px-3 font-semibold text-center">تهاجمی</th>
                      <th className="py-3 px-3 font-semibold text-center">دفاعی</th>
                      <th className="py-3 px-3 font-semibold text-center">تخلیه کامل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.decisionCriteria.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{c.criterionName}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{c.rationale}</div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <select
                            value={c.weight}
                            onChange={e => handleUpdateCriterion(c.id, 'weight', Number(e.target.value))}
                            className="bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1 font-bold tabular-nums cursor-pointer"
                          >
                            {[1, 2, 3, 4, 5].map(n => (
                              <option key={n} value={n}>
                                {toPersianDigits(n)}
                              </option>
                            ))}
                          </select>
                        </td>
                        {(
                          [
                            { field: 'offensiveScore', val: c.offensiveScore },
                            { field: 'defensiveScore', val: c.defensiveScore },
                            { field: 'evacuationScore', val: c.evacuationScore }
                          ] as const
                        ).map(col => (
                          <td key={col.field} className="py-3 px-3 text-center whitespace-nowrap">
                            <select
                              value={col.val}
                              onChange={e => handleUpdateCriterion(c.id, col.field, Number(e.target.value))}
                              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 font-semibold tabular-nums cursor-pointer"
                            >
                              {[1, 2, 3, 4, 5].map(n => (
                                <option key={n} value={n}>
                                  {toPersianDigits(n)}
                                </option>
                              ))}
                            </select>
                            <span className="text-[11px] text-slate-400 mr-1.5 tabular-nums">
                              ({toPersianDigits(c.weight * col.val)})
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 border-t border-slate-200 font-bold text-slate-900">
                    <tr>
                      <td className="py-3 px-4">جمع وزندار کل</td>
                      <td className="py-3 px-3 text-center tabular-nums">{toPersianDigits(decisionSummary.totalWeight)}</td>
                      <td className="py-3 px-3 text-center tabular-nums">{toPersianDigits(decisionSummary.offensiveTotal)}</td>
                      <td className="py-3 px-3 text-center tabular-nums">{toPersianDigits(decisionSummary.defensiveTotal)}</td>
                      <td className="py-3 px-3 text-center tabular-nums">{toPersianDigits(decisionSummary.evacuationTotal)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. CAPABILITY ASSESSMENT */}
        {subView === 'capability' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">سنجش قابلیت‌های آمادگی (مقیاس ۱ تا ۵)</h3>
                <p className="text-xs text-slate-500 mt-0.5">برای تغییر امتیاز هر شاخص روی عدد ۱ تا ۵ کلیک کنید</p>
              </div>
              <div className="text-sm font-bold text-slate-900 tabular-nums">آمادگی کل: {toPersianDigits(capabilityPct)}٪</div>
            </div>
            <div className="divide-y divide-slate-100">
              {state.capabilityItems.map(cap => (
                <div key={cap.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900">{cap.criterion}</div>
                    <div className="text-[11px] text-slate-500">مسئول: {cap.owner} · {cap.gapSummary}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button
                        key={n}
                        type="button"
                        onClick={() =>
                          onUpdateState(prev => ({
                            ...prev,
                            capabilityItems: prev.capabilityItems.map(c => (c.id === cap.id ? { ...c, score: n } : c))
                          }))
                        }
                        className={`w-8 h-8 rounded-lg text-xs font-bold tabular-nums border cursor-pointer ${
                          cap.score === n
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {toPersianDigits(n)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. EQUIPMENT COMPATIBILITY */}
        {subView === 'equipment' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">انطباق تجهیزات حیاتی (آب، برق، PPE، فوم، گازسنجی)</h3>
                <p className="text-xs text-slate-500 mt-0.5">برای تغییر وضعیت هر مورد روی دکمه وضعیت کلیک کنید</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenModal('equipment')}
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>افزودن سیستم</span>
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {state.equipmentCompatibility.map(eq => (
                <div key={eq.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-900">{eq.itemName}</div>
                    <div className="text-[11px] text-slate-500">
                      {SYSTEM_TYPE_LABELS[eq.systemType]} · آخرین بررسی: {eq.lastVerifiedDate}
                    </div>
                    <div className="text-slate-600">{eq.specRequirement}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState(prev => ({
                        ...prev,
                        equipmentCompatibility: prev.equipmentCompatibility.map(item =>
                          item.id !== eq.id
                            ? item
                            : {
                                ...item,
                                status:
                                  item.status === 'compatible'
                                    ? 'partial_gap'
                                    : item.status === 'partial_gap'
                                    ? 'incompatible'
                                    : 'compatible',
                                lastVerifiedDate: formatToJalali()
                              }
                        )
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                      eq.status === 'compatible'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : eq.status === 'partial_gap'
                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    {eq.status === 'compatible'
                      ? 'منطبق و آماده'
                      : eq.status === 'partial_gap'
                      ? 'نقص جزئی'
                      : 'عدم انطباق'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. EMERGENCY LEVELS & RACI */}
        {subView === 'levels_raci' && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-slate-700" />
                  <span>سطوح سه‌گانه اضطرار (محلی، کلی، فاجعه‌بار)</span>
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-slate-200 text-xs">
                {(['level_1_local', 'level_2_site', 'level_3_catastrophic'] as const).map(lvl => {
                  const info = EMERGENCY_LEVEL_META[lvl];
                  return (
                    <div key={lvl} className="p-4 space-y-2">
                      <div className="font-bold text-slate-900">{info.titleFa}</div>
                      <p className="text-slate-600 leading-relaxed">{info.triggerCriteria}</p>
                      <div className="text-[11px] text-slate-500">
                        <strong className="text-slate-700">فرماندهی: </strong>
                        {info.commandAuthority}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200">
                <h3 className="text-sm font-bold text-slate-900">ماتریس مسئولیت‌ها (RACI)</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  R: مجری · A: پاسخگو و تأییدکننده · C: مشورت‌دهنده · I: مطلع — برای ویرایش روی هر خانه کلیک کنید.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2.5 px-4 font-semibold">فعالیت کلیدی</th>
                      <th className="py-2.5 px-2 font-semibold text-center">فرمانده IC</th>
                      <th className="py-2.5 px-2 font-semibold text-center">مدیر ECC</th>
                      <th className="py-2.5 px-2 font-semibold text-center">HSE</th>
                      <th className="py-2.5 px-2 font-semibold text-center">عملیات</th>
                      <th className="py-2.5 px-2 font-semibold text-center">حراست</th>
                      <th className="py-2.5 px-2 font-semibold text-center">بهداری/HR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.raciMatrix.map(row => (
                      <tr key={row.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-semibold text-slate-900">{row.activity}</td>
                        {(
                          [
                            'incidentCommander',
                            'eccDirector',
                            'hseSafetyOfficer',
                            'operationsChief',
                            'securityLead',
                            'hrMedicalLead'
                          ] as const
                        ).map(col => (
                          <td key={col} className="py-3 px-2 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateState(prev => ({
                                  ...prev,
                                  raciMatrix: prev.raciMatrix.map(r => {
                                    if (r.id !== row.id) return r;
                                    const next = RACI_CYCLE[(RACI_CYCLE.indexOf(r[col]) + 1) % RACI_CYCLE.length];
                                    return { ...r, [col]: next };
                                  })
                                }))
                              }
                              className={`w-8 h-8 rounded-lg font-mono font-bold text-xs border cursor-pointer ${RACI_STYLE[row[col]]}`}
                            >
                              {row[col]}
                            </button>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <EmergencyModal
        open={openModal === 'criterion'}
        title="افزودن معیار جدید به ماتریس تصمیم‌گیری"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAddCriterion} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">عنوان معیار *</label>
            <input
              required
              value={newCritName}
              onChange={e => setNewCritName(e.target.value)}
              placeholder="مثلاً: دسترسی ایمن خودروهای امدادی به صحنه"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">وزن اهمیت (۱ تا ۵)</label>
            <select
              value={newCritWeight}
              onChange={e => setNewCritWeight(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            >
              {[1, 2, 3, 4, 5].map(w => (
                <option key={w} value={w}>
                  وزن {toPersianDigits(w)} از ۵
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">توضیح مبنای امتیازدهی</label>
            <textarea
              rows={2}
              value={newCritRationale}
              onChange={e => setNewCritRationale(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              افزودن معیار
            </button>
          </div>
        </form>
      </EmergencyModal>

      <EmergencyModal
        open={openModal === 'equipment'}
        title="ثبت سیستم در ارزیابی انطباق تجهیزات"
        onClose={() => setOpenModal(null)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAddEquipCheck} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">دسته سیستم</label>
            <select
              value={eqType}
              onChange={e => setEqType(e.target.value as EquipmentCompatibilityCheck['systemType'])}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            >
              {(Object.keys(SYSTEM_TYPE_LABELS) as EquipmentCompatibilityCheck['systemType'][]).map(k => (
                <option key={k} value={k}>
                  {SYSTEM_TYPE_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">نام سیستم یا تجهیز *</label>
            <input
              required
              value={eqName}
              onChange={e => setEqName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">الزام فنی / استاندارد تطابق</label>
            <input
              value={eqSpec}
              onChange={e => setEqSpec(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">توضیحات</label>
            <textarea
              rows={2}
              value={eqNotes}
              onChange={e => setEqNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setOpenModal(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              ذخیره
            </button>
          </div>
        </form>
      </EmergencyModal>
    </div>
  );
};
