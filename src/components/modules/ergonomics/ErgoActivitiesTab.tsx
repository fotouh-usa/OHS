// ============================================================================
// Section 4: Jobs & Activities Catalog (فعالیت‌ها و مشاغل)
// بانک مشاغل و فعالیت‌های کاری ارگونومیک متصل به واحدها و HR با شروع سریع ارزیابی
// ============================================================================

import React, { useState } from 'react';
import { Briefcase, Plus, Play, Trash2 } from 'lucide-react';
import {
  Company,
  ErgoActivityCatalogItem,
  ErgoAssessmentRecord,
  ErgoExposureType,
  ErgoMethodDefinition
} from '../../../types';
import { EXPOSURE_TYPE_LABELS, RISK_TIER_LABELS } from '../../../services/ergonomicsEngine';
import { toPersianDigits } from '../../../utils/persianDate';

interface ErgoActivitiesTabProps {
  activities: ErgoActivityCatalogItem[];
  assessments: ErgoAssessmentRecord[];
  methods: ErgoMethodDefinition[];
  currentCompany: Company;
  onSaveActivity: (act: ErgoActivityCatalogItem) => void;
  onDeleteActivity: (id: string) => void;
  onStartAssessmentForActivity: (act: ErgoActivityCatalogItem) => void;
}

const EXPOSURE_KEYS = Object.keys(EXPOSURE_TYPE_LABELS) as ErgoExposureType[];

export const ErgoActivitiesTab: React.FC<ErgoActivitiesTabProps> = ({
  activities,
  assessments,
  methods,
  currentCompany,
  onSaveActivity,
  onDeleteActivity,
  onStartAssessmentForActivity
}) => {
  const [showForm, setShowForm] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [activityName, setActivityName] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [workstationLocation, setWorkstationLocation] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [workersCount, setWorkersCount] = useState(4);
  const [shiftHours, setShiftHours] = useState(8);
  const [equipmentStr, setEquipmentStr] = useState('');
  const [selectedExposures, setSelectedExposures] = useState<ErgoExposureType[]>(['awkward_posture']);
  const [selectedMethods, setSelectedMethods] = useState<string[]>(['REBA']);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !activityName.trim()) return;
    const item: ErgoActivityCatalogItem = {
      id: `eact_${Date.now()}`,
      companyId: currentCompany.id,
      code: `ACT-ERG-${String(activities.length + 1).padStart(2, '0')}`,
      jobTitle: jobTitle.trim(),
      activityName: activityName.trim(),
      siteName: currentCompany.city || 'سایت اصلی تولید',
      departmentName: departmentName.trim() || 'واحد عملیات',
      workstationLocation: workstationLocation.trim() || 'ایستگاه کاری',
      taskDescription: taskDescription.trim(),
      exposureTypes: selectedExposures.length > 0 ? selectedExposures : ['other'],
      equipmentAndTools: equipmentStr
        .split('،')
        .map(s => s.trim())
        .filter(Boolean),
      exposedWorkersCount: workersCount,
      shiftDurationHours: shiftHours,
      recommendedMethods: selectedMethods,
      createdAt: new Date().toLocaleDateString('fa-IR')
    };
    onSaveActivity(item);
    setJobTitle('');
    setActivityName('');
    setDepartmentName('');
    setWorkstationLocation('');
    setTaskDescription('');
    setEquipmentStr('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">فهرست فعالیت‌ها و مشاغل دارای مواجهه ارگونومیکی</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            تعریف شناسنامه فعالیت‌های کاری و شروع مستقیم ارزیابی متناسب برای هر فعالیت
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(v => !v)}
          className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'بستن فرم' : 'ثبت فعالیت / شغل جدید'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">عنوان شغل *</label>
              <input
                required
                type="text"
                value={jobTitle}
                onChange={e => setJobTitle(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">نام فعالیت *</label>
              <input
                required
                type="text"
                value={activityName}
                onChange={e => setActivityName(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">واحد سازمانی</label>
              <input
                type="text"
                value={departmentName}
                onChange={e => setDepartmentName(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">ایستگاه / محل کار</label>
              <input
                type="text"
                value={workstationLocation}
                onChange={e => setWorkstationLocation(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">تجهیزات و ابزارها (با ویرگول فارسی جدا کنید)</label>
              <input
                type="text"
                value={equipmentStr}
                onChange={e => setEquipmentStr(e.target.value)}
                placeholder="مثلاً میز کار، آچار بادی، جک پالت"
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">تعداد کارکنان در معرض</label>
              <input
                type="number"
                min={1}
                value={workersCount}
                onChange={e => setWorkersCount(Number(e.target.value) || 1)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">طول شیفت (ساعت)</label>
              <input
                type="number"
                min={1}
                max={24}
                value={shiftHours}
                onChange={e => setShiftHours(Number(e.target.value) || 8)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50 font-mono"
              />
            </div>
            <div className="md:col-span-4">
              <label className="block font-semibold text-slate-700 mb-1">شرح وظیفه</label>
              <textarea
                rows={2}
                value={taskDescription}
                onChange={e => setTaskDescription(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-semibold text-slate-700">مواجهه‌های ارگونومیکی:</div>
            <div className="flex flex-wrap gap-2">
              {EXPOSURE_KEYS.map(ex => (
                <label key={ex} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedExposures.includes(ex)}
                    onChange={() =>
                      setSelectedExposures(prev =>
                        prev.includes(ex) ? prev.filter(x => x !== ex) : [...prev, ex]
                      )
                    }
                    className="accent-emerald-700"
                  />
                  <span>{EXPOSURE_TYPE_LABELS[ex]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-semibold text-slate-700">روش‌های پیشنهادی برای ارزیابی این فعالیت:</div>
            <div className="flex flex-wrap gap-2">
              {methods.map(m => (
                <label key={m.code} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer font-mono">
                  <input
                    type="checkbox"
                    checked={selectedMethods.includes(m.code)}
                    onChange={() =>
                      setSelectedMethods(prev =>
                        prev.includes(m.code) ? prev.filter(x => x !== m.code) : [...prev, m.code]
                      )
                    }
                    className="accent-emerald-700"
                  />
                  <span>{m.shortName}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer"
            >
              ذخیره فعالیت
            </button>
          </div>
        </form>
      )}

      {/* Activity List */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {activities.map(act => {
          const linkedAssessments = assessments.filter(
            a => a.activityName === act.activityName || a.jobTitle === act.jobTitle
          );
          const latest = linkedAssessments[0];
          return (
            <div
              key={act.id}
              className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Briefcase className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="font-mono text-slate-500">{act.code}</span>
                  <span className="font-bold text-slate-900">{act.activityName}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-700 font-medium">{act.jobTitle}</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  {act.departmentName} · {act.workstationLocation} · {toPersianDigits(act.exposedWorkersCount)} شاغل در معرض ({toPersianDigits(act.shiftDurationHours)} ساعت شیفت)
                </div>
                {act.taskDescription && (
                  <p className="text-xs text-slate-600 leading-relaxed">{act.taskDescription}</p>
                )}
                <div className="text-[11px] text-slate-600 pt-0.5">
                  مواجهه‌ها: <strong>{act.exposureTypes.map(e => EXPOSURE_TYPE_LABELS[e]).join('، ')}</strong>
                  {act.recommendedMethods.length > 0 && (
                    <>
                      <span className="mx-2 text-slate-300">|</span>
                      روش‌های پیشنهادی: <strong className="font-mono">{act.recommendedMethods.join('، ')}</strong>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs">
                <div className="text-left">
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    سوابق ارزیابی: <strong>{toPersianDigits(linkedAssessments.length)}</strong>
                  </div>
                  {latest && (
                    <div className="text-[11px] font-medium text-slate-800 mt-0.5">
                      آخرین ({latest.methodCode}): {RISK_TIER_LABELS[latest.result.riskTier].labelFa}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onStartAssessmentForActivity(act)}
                  className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>شروع ارزیابی</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteActivity(act.id)}
                  title="حذف از فهرست"
                  className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
        {activities.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-500">
            هنوز فعالیت ارگونومیکی تعریف نشده است.
          </div>
        )}
      </div>
    </div>
  );
};
