// ============================================================================
// Pillar 5: Clean, User-Friendly Cyclical Drill & Exercise Engine (3/6/12m)
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  ArrowUpLeft,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Plus
} from 'lucide-react';
import {
  DrillAARActionItem,
  DrillAfterActionReport,
  DrillScheduleRecord,
  DrillTypeCode,
  EmergencyCrisisModuleState
} from '../../../types/emergency';
import { CAPANavIntent, UserProfile } from '../../../types';
import { DRILL_TYPE_META } from '../../../data/emergencySeeds';
import { db } from '../../../services/storage';
import { formatToJalali, toPersianDigits } from '../../../utils/persianDate';
import { EmergencyModal } from './EmergencyModal';

interface EmergencyDrillsTabProps {
  state: EmergencyCrisisModuleState;
  currentUser: UserProfile;
  onUpdateState: (updater: (prev: EmergencyCrisisModuleState) => EmergencyCrisisModuleState) => void;
  onOpenCapa?: (intent: CAPANavIntent) => void;
  onDataChanged?: () => void;
  onNotify: (msg: string) => void;
}

function addMonthsToJalaliStr(jalaliDate: string, months: number): string {
  const normalized = jalaliDate.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const parts = normalized.split('/').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return formatToJalali();
  let [y, m, d] = parts;
  const totalMonths = m - 1 + months;
  y += Math.floor(totalMonths / 12);
  m = (totalMonths % 12) + 1;
  const maxDay = m <= 6 ? 31 : m <= 11 ? 30 : 29;
  d = Math.min(d, maxDay);
  return toPersianDigits(`${y}/${m < 10 ? `0${m}` : m}/${d < 10 ? `0${d}` : d}`);
}

export const EmergencyDrillsTab: React.FC<EmergencyDrillsTabProps> = ({
  state,
  currentUser,
  onUpdateState,
  onOpenCapa,
  onDataChanged,
  onNotify
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | DrillTypeCode>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [aarDrill, setAarDrill] = useState<DrillScheduleRecord | null>(null);

  // New drill state
  const [dTitle, setDTitle] = useState('');
  const [dType, setDType] = useState<DrillTypeCode>('tabletop');
  const [dScenarioId, setDScenarioId] = useState(state.scenarios[0]?.id || '');
  const [dUnits, setDUnits] = useState('');
  const [dFocus, setDFocus] = useState('');
  const [dDate, setDDate] = useState(() => formatToJalali());
  const [dCoord, setDCoord] = useState(currentUser.name);

  // AAR modal state
  const [aarDuration, setAarDuration] = useState('45');
  const [aarEvacTime, setAarEvacTime] = useState('4.0');
  const [aarParticipants, setAarParticipants] = useState('35');
  const [aarScore, setAarScore] = useState('85');
  const [aarIcs, setAarIcs] = useState(true);
  const [aarEcc, setAarEcc] = useState(true);
  const [aarRecovery, setAarRecovery] = useState(false);
  const [aarStrengths, setAarStrengths] = useState('');
  const [aarWeaknesses, setAarWeaknesses] = useState('');
  const [aarActionTitle, setAarActionTitle] = useState('');
  const [aarActionOwner, setAarActionOwner] = useState('');

  const filteredDrills = useMemo(() => {
    if (typeFilter === 'all') return state.drills;
    return state.drills.filter(d => d.drillType === typeFilter);
  }, [state.drills, typeFilter]);

  const handleScheduleDrill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dTitle.trim()) return;
    const meta = DRILL_TYPE_META[dType];
    const scenario = state.scenarios.find(s => s.id === dScenarioId);
    const prefix = dType === 'tabletop' ? 'TTX' : dType === 'functional' ? 'FNC' : 'FSC';
    const scheduled = dDate.trim() || formatToJalali();

    const newDrill: DrillScheduleRecord = {
      id: `drl_${Date.now()}`,
      code: `DRL-${prefix}-1405-${String(state.drills.length + 1).padStart(2, '0')}`,
      title: dTitle.trim(),
      drillType: dType,
      intervalMonths: meta.intervalMonths,
      scenarioId: scenario?.id,
      scenarioTitle: scenario?.title || 'سناریوی عمومی واکنش اضطراری',
      targetUnits: dUnits
        .split('،')
        .flatMap(x => x.split(','))
        .map(x => x.trim())
        .filter(Boolean),
      focusSubsystem: dFocus.trim() || meta.objectiveSummary,
      scheduledDate: scheduled,
      nextDueDate: addMonthsToJalaliStr(scheduled, meta.intervalMonths),
      status: 'scheduled',
      coordinatorName: dCoord.trim() || currentUser.name,
      objectives: [meta.objectiveSummary]
    };
    if (newDrill.targetUnits.length === 0) newDrill.targetUnits = ['کمیته بحران', 'واحد HSE'];

    onUpdateState(prev => ({ ...prev, drills: [newDrill, ...prev.drills] }));
    setDTitle('');
    setDUnits('');
    setDFocus('');
    setShowAddModal(false);
    onNotify(`مانور با تناوب ${meta.cadenceFa} ثبت شد.`);
  };

  const openAarModal = (drill: DrillScheduleRecord) => {
    setAarDrill(drill);
    if (drill.aar) {
      setAarDuration(String(drill.aar.actualDurationMin));
      setAarEvacTime(String(drill.aar.evacuationTimeMin));
      setAarParticipants(String(drill.aar.participantCount));
      setAarScore(String(drill.aar.overallScorePct));
      setAarIcs(drill.aar.icsActivated);
      setAarEcc(drill.aar.eccActivated);
      setAarRecovery(drill.aar.recoveryPhaseTested);
      setAarStrengths(drill.aar.strengths.join('\n'));
      setAarWeaknesses(drill.aar.weakPoints.join('\n'));
    } else {
      setAarDuration(drill.drillType === 'full_scale' ? '90' : '45');
      setAarEvacTime('4.0');
      setAarParticipants('40');
      setAarScore('85');
      setAarIcs(true);
      setAarEcc(drill.drillType !== 'functional');
      setAarRecovery(drill.drillType === 'full_scale');
      setAarStrengths('');
      setAarWeaknesses('');
    }
    setAarActionTitle('');
    setAarActionOwner('');
  };

  const handleSaveAar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aarDrill) return;
    const executedDate = formatToJalali();
    const existingActions = aarDrill.aar?.correctiveActions || [];
    const nextActions: DrillAARActionItem[] = aarActionTitle.trim()
      ? [
          ...existingActions,
          {
            id: `aar_act_${Date.now()}`,
            title: aarActionTitle.trim(),
            owner: aarActionOwner.trim() || currentUser.name,
            dueDate: addMonthsToJalaliStr(executedDate, 1),
            priority: 'high'
          }
        ]
      : existingActions;

    const aarReport: DrillAfterActionReport = {
      executedDate,
      actualDurationMin: Math.max(5, Number(aarDuration) || 30),
      evacuationTimeMin: Math.max(0, Number(aarEvacTime) || 0),
      participantCount: Math.max(1, Number(aarParticipants) || 1),
      icsActivated: aarIcs,
      eccActivated: aarEcc,
      recoveryPhaseTested: aarRecovery,
      overallScorePct: Math.min(100, Math.max(0, Number(aarScore) || 80)),
      strengths: aarStrengths.split('\n').map(s => s.trim()).filter(Boolean),
      weakPoints: aarWeaknesses.split('\n').map(s => s.trim()).filter(Boolean),
      correctiveActions: nextActions,
      evaluatorName: currentUser.name,
      approved: true
    };

    const nextCycleDue = addMonthsToJalaliStr(executedDate, aarDrill.intervalMonths);
    onUpdateState(prev => ({
      ...prev,
      drills: prev.drills.map(d =>
        d.id === aarDrill.id
          ? { ...d, status: 'completed', lastExecutedDate: executedDate, nextDueDate: nextCycleDue, aar: aarReport }
          : d
      )
    }));
    setAarDrill(null);
    onNotify(`گزارش AAR ثبت شد و سررسید بعدی (${nextCycleDue}) خودکار تنظیم گردید.`);
  };

  const handleCreateCapaFromDrill = (drill: DrillScheduleRecord, act: DrillAARActionItem) => {
    if (act.linkedCapaId) return;
    const count = db.getCAPAs().length + 1;
    const code = `CAPA-DRL-${String(count).padStart(3, '0')}`;
    const created = db.addCAPA({
      code,
      origin: 'audit',
      title: act.title,
      description: `یافته گزارش پس از مانور (AAR) — ${drill.code}: ${drill.title}`,
      deficiencyDescription: (drill.aar?.weakPoints || []).join(' | ') || act.title,
      proposedAction: act.title,
      approvedFinalAction: act.title,
      assignedToName: act.owner,
      priority: act.priority,
      riskLevel: act.priority === 'critical' ? 'critical' : 'high',
      createdDate: formatToJalali(),
      dueDate: act.dueDate,
      completionPercentage: 0,
      status: 'open',
      workflowStage: 'new',
      sourceRef: {
        sourceType: 'audit',
        sourceModuleKey: 'mod-emg',
        sourceModuleLabelFa: 'مدیریت شرایط اضطراری و مانور (AAR)',
        sourceRecordId: drill.id,
        sourceSubItemId: act.id,
        sourceRecordCode: drill.code,
        sourceRecordTitle: drill.title,
        sourceRiskLevel: act.priority === 'critical' ? 'critical' : 'high'
      }
    });

    onUpdateState(prev => ({
      ...prev,
      drills: prev.drills.map(d => {
        if (d.id !== drill.id || !d.aar) return d;
        return {
          ...d,
          aar: {
            ...d.aar,
            correctiveActions: d.aar.correctiveActions.map(item =>
              item.id === act.id ? { ...item, linkedCapaId: created.id, linkedCapaCode: created.code } : item
            )
          }
        };
      })
    }));
    onDataChanged?.();
    onNotify(`اقدام اصلاحی مانور با کد ${created.code} در ماژول CAPA ثبت شد.`);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 items-start">
      {/* Right-Hand Vertical Filter & Cadence Guide */}
      <aside className="w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl p-2 space-y-1">
        {(
          [
            { key: 'all', label: 'همه مانورهای برنامه', sub: `${toPersianDigits(state.drills.length)} مانور ثبت‌شده` },
            { key: 'tabletop', label: 'مانور رومیزی (Tabletop)', sub: 'تناوب: هر ۳ ماه (فصلی)' },
            { key: 'functional', label: 'مانور عملیاتی محلی', sub: 'تناوب: هر ۶ ماه (ESD / SCBA)' },
            { key: 'full_scale', label: 'مانور جامع و سراسری', sub: 'تناوب: هر ۱۲ ماه (سالانه)' }
          ] as const
        ).map(item => {
          const active = typeFilter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTypeFilter(item.key)}
              className={`w-full text-right p-3 rounded-lg transition-colors cursor-pointer ${
                active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="text-xs font-bold">{item.label}</div>
              <div className={`text-[11px] mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>{item.sub}</div>
            </button>
          );
        })}
      </aside>

      {/* Main Drills List */}
      <div className="flex-1 min-w-0 w-full bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">تقویم چرخه‌ای مانورها و گزارش‌های پس از اجرا (AAR)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              پس از ثبت گزارش AAR، تاریخ سررسید دوره بعدی (۳، ۶ یا ۱۲ ماهه) خودکار محاسبه می‌شود.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>برنامه‌ریزی مانور جدید</span>
          </button>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredDrills.map(drill => {
            const meta = DRILL_TYPE_META[drill.drillType];
            return (
              <div key={drill.id} className="p-4 space-y-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5 tabular-nums">
                      <span className="font-mono font-semibold text-slate-700">{drill.code}</span>
                      <span>·</span>
                      <span className="font-semibold text-teal-700">{meta.titleFa}</span>
                      <span>·</span>
                      <span>{meta.cadenceFa}</span>
                      <span>·</span>
                      <span className={drill.status === 'completed' ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                        {drill.status === 'completed' ? 'اجراشده (دارای AAR)' : drill.status === 'due_soon' ? 'نزدیک به سررسید' : 'زمان‌بندی‌شده'}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">{drill.title}</h4>
                    <div className="text-xs text-slate-600">
                      سناریو: {drill.scenarioTitle} · واحدها: {drill.targetUnits.join('، ')}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 pt-1 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        تاریخ اجرا: <strong>{drill.scheduledDate}</strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        سررسید بعدی: <strong>{drill.nextDueDate}</strong>
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAarModal(drill)}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>{drill.aar ? 'ویرایش گزارش AAR' : 'ثبت اجرا و AAR'}</span>
                  </button>
                </div>

                {drill.aar && (
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-slate-800 tabular-nums">
                      <span className="flex items-center gap-1.5">
                        <ClipboardCheck className="w-4 h-4 text-emerald-700" />
                        گزارش ارزیابی AAR ({drill.aar.executedDate})
                      </span>
                      <span>
                        امتیاز: {toPersianDigits(drill.aar.overallScorePct)}٪ · زمان تخلیه: {toPersianDigits(drill.aar.evacuationTimeMin)} دقیقه · {toPersianDigits(drill.aar.participantCount)} نفر
                      </span>
                    </div>

                    {drill.aar.correctiveActions.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-slate-200">
                        {drill.aar.correctiveActions.map(act => (
                          <div key={act.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-slate-200">
                            <div>
                              <div className="font-semibold text-slate-900">{act.title}</div>
                              <div className="text-[11px] text-slate-500">مسئول: {act.owner} · مهلت: {act.dueDate}</div>
                            </div>
                            {act.linkedCapaId ? (
                              <button
                                type="button"
                                onClick={() => onOpenCapa?.({ mode: 'view_capa', capaId: act.linkedCapaId })}
                                className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{act.linkedCapaCode}</span>
                                <ArrowUpLeft className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleCreateCapaFromDrill(drill, act)}
                                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>ارسال به CAPA</span>
                                <ArrowUpLeft className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Drill Modal */}
      <EmergencyModal
        open={showAddModal}
        title="برنامه‌ریزی مانور دوره‌ای جدید"
        subtitle="نوع مانور را انتخاب کنید تا تناوب چرخه‌ای (۳، ۶ یا ۱۲ ماهه) خودکار اعمال شود"
        onClose={() => setShowAddModal(false)}
      >
        <form onSubmit={handleScheduleDrill} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">عنوان مانور *</label>
            <input
              required
              value={dTitle}
              onChange={e => setDTitle(e.target.value)}
              placeholder="مثلاً: مانور عملیاتی تست سیستم ESD و تیم SCBA"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نوع و تناوب مانور</label>
              <select
                value={dType}
                onChange={e => setDType(e.target.value as DrillTypeCode)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              >
                <option value="tabletop">مانور رومیزی (هر ۳ ماه)</option>
                <option value="functional">مانور عملیاتی محلی (هر ۶ ماه)</option>
                <option value="full_scale">مانور جامع سراسری (هر ۱۲ ماه)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">سناریوی مبنا</label>
              <select
                value={dScenarioId}
                onChange={e => setDScenarioId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              >
                {state.scenarios.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تاریخ برنامه‌ریزی</label>
              <input
                value={dDate}
                onChange={e => setDDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">هماهنگ‌کننده مانور</label>
              <input
                value={dCoord}
                onChange={e => setDCoord(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">واحدهای مشارکت‌کننده</label>
            <input
              value={dUnits}
              onChange={e => setDUnits(e.target.value)}
              placeholder="واحد تولید، آتش‌نشانی، ECC، بهداری"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">تمرکز اجرایی / زیرسیستم مورد آزمون</label>
            <input
              value={dFocus}
              onChange={e => setDFocus(e.target.value)}
              placeholder="تست عملکردی ESD، پمپ آتش‌نشانی، SCBA یا فاز بازیابی"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer">
              ذخیره در برنامه مانورها
            </button>
          </div>
        </form>
      </EmergencyModal>

      {/* AAR Modal */}
      <EmergencyModal
        open={Boolean(aarDrill)}
        title="ثبت گزارش ارزیابی پس از مانور (AAR)"
        subtitle={aarDrill ? `${aarDrill.code} — ${aarDrill.title}` : undefined}
        onClose={() => setAarDrill(null)}
      >
        <form onSubmit={handleSaveAar} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">مدت اجرا (دقیقه)</label>
              <input type="number" min={5} value={aarDuration} onChange={e => setAarDuration(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 tabular-nums" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">زمان تخلیه (دقیقه)</label>
              <input type="number" step="0.1" min={0} value={aarEvacTime} onChange={e => setAarEvacTime(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 tabular-nums" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">تعداد نفرات</label>
              <input type="number" min={1} value={aarParticipants} onChange={e => setAarParticipants(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 tabular-nums" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">امتیاز کل (٪)</label>
              <input type="number" min={0} max={100} value={aarScore} onChange={e => setAarScore(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 tabular-nums" />
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={aarIcs} onChange={e => setAarIcs(e.target.checked)} />
              <span>تیم فرماندهی ICS آزمون شد</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={aarEcc} onChange={e => setAarEcc(e.target.checked)} />
              <span>مرکز کنترل ECC فعال شد</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={aarRecovery} onChange={e => setAarRecovery(e.target.checked)} />
              <span>فاز بازیابی (Recovery) اجرا شد</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نقاط قوت (هر مورد در یک خط)</label>
              <textarea rows={3} value={aarStrengths} onChange={e => setAarStrengths(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">نقاط ضعف و نواقص (هر مورد در یک خط)</label>
              <textarea rows={3} value={aarWeaknesses} onChange={e => setAarWeaknesses(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1.5">اقدام اصلاحی جدید برای CAPA (اختیاری)</label>
              <input value={aarActionTitle} onChange={e => setAarActionTitle(e.target.value)} placeholder="عنوان اقدام اصلاحی..." className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">مسئول اقدام</label>
              <input value={aarActionOwner} onChange={e => setAarActionOwner(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2" />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setAarDrill(null)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer">
              ذخیره گزارش AAR
            </button>
          </div>
        </form>
      </EmergencyModal>
    </div>
  );
};
