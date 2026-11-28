// ============================================================================
// Shared Modal: Add Hard & Hazardous Job Dossier (افزودن شغل سخت و زیان‌آور)
// قابل استفاده هم در بخش کارکنان و هم در بخش مشاغل سخت و زیان‌آور
// ============================================================================

import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileWarning, Plus, X } from 'lucide-react';
import { db } from '../../services/storage';
import {
  HardJobDossier,
  HardJobRemovalStage,
  HardJobRequiredDocument
} from '../../types';
import { HARD_JOB_STAGE_LIST, matchHazardsForJob } from '../../utils/hardJobHelpers';
import { toPersianDigits } from '../../utils/persianDate';

interface AddHardJobModalProps {
  onClose: () => void;
  onCreated: (created: HardJobDossier) => void;
  preselectedEmployeeId?: string;
  defaultJobTitle?: string;
  defaultDepartmentId?: string;
  defaultWorkshopName?: string;
}

const DEFAULT_REQUIRED_DOCS: string[] = [
  'گزارش اندازه‌گیری عوامل زیان‌آور آزمایشگاه معتمد وزارت بهداشت',
  'مستندات اجرای اقدامات مهندسی (تهویه موضعی / عایق صوتی یا حرارتی)',
  'صورت‌جلسه کمیته حفاظت فنی و بهداشت کار جهت بررسی وضعیت شغل'
];

export const AddHardJobModal: React.FC<AddHardJobModalProps> = ({
  onClose,
  onCreated,
  preselectedEmployeeId,
  defaultJobTitle = '',
  defaultDepartmentId = '',
  defaultWorkshopName = ''
}) => {
  const departments = db.getDepartments();
  const jobPositions = db.getJobPositions();
  const employees = db.getEmployees();
  const allHazards = db.getHazards();

  const initialDept =
    departments.find(d => d.id === defaultDepartmentId) ||
    departments.find(d => d.name === defaultWorkshopName) ||
    departments[0];

  const [jobTitle, setJobTitle] = useState(
    defaultJobTitle || jobPositions.find(j => j.isHardJob)?.title || ''
  );
  const [jobCode, setJobCode] = useState(
    `POS-HJ-${String(db.getHardJobs().length + 101)}`
  );
  const [departmentId, setDepartmentId] = useState(initialDept?.id || '');
  const [workshopName, setWorkshopName] = useState(
    defaultWorkshopName || initialDept?.name || ''
  );
  const [classificationGroup, setClassificationGroup] = useState<'group_a' | 'group_b'>('group_a');
  const [dossierNumber, setDossierNumber] = useState(
    `HJ-1405-${String(db.getHardJobs().length + 1).padStart(2, '0')}`
  );
  const [removalStage, setRemovalStage] = useState<HardJobRemovalStage>('identified');
  const [preliminaryStatus, setPreliminaryStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [engineeringControls, setEngineeringControls] = useState('');
  const [administrativeActions, setAdministrativeActions] = useState('');
  const [assignedEmpIds, setAssignedEmpIds] = useState<string[]>(
    preselectedEmployeeId ? [preselectedEmployeeId] : []
  );
  const [requiredDocTitles, setRequiredDocTitles] = useState<string[]>(DEFAULT_REQUIRED_DOCS);
  const [newReqDocTitle, setNewReqDocTitle] = useState('');

  // Auto-matched occupational hazards from MOD-OH
  const matchedHazards = useMemo(
    () =>
      matchHazardsForJob(
        { linkedHazardIds: [], workshopName, jobTitle },
        allHazards
      ),
    [workshopName, jobTitle, allHazards]
  );

  const [selectedHazardIds, setSelectedHazardIds] = useState<string[]>(() =>
    matchedHazards.map(h => h.id)
  );

  const handleSelectPosition = (posId: string) => {
    const pos = jobPositions.find(p => p.id === posId);
    if (!pos) return;
    setJobTitle(pos.title);
    setJobCode(pos.code);
    if (pos.departmentId) setDepartmentId(pos.departmentId);
    if (pos.departmentName) setWorkshopName(pos.departmentName);
  };

  const handleToggleEmployee = (empId: string) => {
    setAssignedEmpIds(prev =>
      prev.includes(empId) ? prev.filter(id => id !== empId) : [...prev, empId]
    );
  };

  const handleToggleHazard = (hazId: string) => {
    setSelectedHazardIds(prev =>
      prev.includes(hazId) ? prev.filter(id => id !== hazId) : [...prev, hazId]
    );
  };

  const handleAddRequiredDoc = () => {
    if (!newReqDocTitle.trim()) return;
    setRequiredDocTitles(prev => [...prev, newReqDocTitle.trim()]);
    setNewReqDocTitle('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !workshopName.trim()) return;

    const effectiveHazardIds = Array.from(
      new Set([
        ...selectedHazardIds,
        ...matchedHazards.map(h => h.id)
      ])
    );
    const linkedHazObjs = allHazards.filter(h => effectiveHazardIds.includes(h.id));
    const physicalHazardsDetected =
      linkedHazObjs.length > 0
        ? linkedHazObjs.map(
            h => `${h.hazardNameFa} (${h.measuredValue} ${h.unit}${h.isExceeded ? ' - بیش از حد مجاز' : ''})`
          )
        : ['پایش عوامل زیان‌آور در حال تکمیل'];

    const requiredDocumentsToResolve: HardJobRequiredDocument[] = requiredDocTitles.map(
      (title, idx) => ({
        id: `req_${Date.now()}_${idx}`,
        title,
        isResolved: false
      })
    );

    const created = db.addHardJob({
      jobTitle: jobTitle.trim(),
      jobCode: jobCode.trim(),
      departmentId: departmentId || undefined,
      workshopName: workshopName.trim(),
      classificationGroup,
      exposedWorkersCount: assignedEmpIds.length,
      assignedEmployeeIds: assignedEmpIds,
      physicalHazardsDetected,
      linkedHazardIds: effectiveHazardIds,
      measurementsAboveOELCount: linkedHazObjs.filter(h => h.isExceeded).length,
      preliminaryCommitteeStatus: preliminaryStatus,
      removalStage,
      removalStageUpdatedAt: new Date().toLocaleDateString('fa-IR'),
      dossierNumber: dossierNumber.trim(),
      engineeringControlsImplemented:
        engineeringControls.trim() || 'در حال تدوین برنامه کنترل مهندسی و اصلاح محیط کار',
      administrativeActionsTaken: administrativeActions.trim(),
      requiredDocumentsToResolve,
      attachments: []
    });

    // Update assigned employees so their job passport reflects this hard job linkage
    assignedEmpIds.forEach(empId => {
      db.updateEmployee(empId, {
        isHardJobConfirmed: true,
        linkedHardJobId: created.id,
        retirementTargetYears: 20
      });
    });

    onCreated(created);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 my-8 max-h-[92vh] overflow-y-auto space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <FileWarning className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                افزودن شغل سخت و زیان‌آور و تشکیل پرونده پیگیری
              </h3>
              <p className="text-[11px] text-slate-500">
                متصل به بخش عوامل زیان‌آور بهداشت حرفه‌ای، ساختار سازمانی و شناسنامه شغلی پرسنل
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Quick fill from Job Positions */}
          {jobPositions.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-slate-700">تکمیل سریع از سمت‌های ساختار سازمانی:</span>
              <select
                onChange={e => e.target.value && handleSelectPosition(e.target.value)}
                defaultValue=""
                className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800"
              >
                <option value="">انتخاب سمت سازمانی...</option>
                {jobPositions.map(pos => (
                  <option key={pos.id} value={pos.id}>
                    {pos.title} ({pos.departmentName || 'عمومی'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">عنوان شغل / سمت سخت و زیان‌آور *</label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={e => setJobTitle(e.target.value)}
                placeholder="مثلاً: اپراتور کوره قوس الکتریکی"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">شماره پرونده / کد</label>
              <input
                type="text"
                value={dossierNumber}
                onChange={e => setDossierNumber(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 font-mono text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">واحد سازمانی مرتبط</label>
              <select
                value={departmentId}
                onChange={e => {
                  const id = e.target.value;
                  setDepartmentId(id);
                  const d = departments.find(item => item.id === id);
                  if (d) setWorkshopName(d.name);
                }}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
              >
                <option value="">انتخاب یا ورود دستی...</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">نام کارگاه / قسمت محل استقرار *</label>
              <input
                type="text"
                required
                value={workshopName}
                onChange={e => setWorkshopName(e.target.value)}
                placeholder="نام واحد و سالن جهت خوانش خودکار عوامل زیان‌آور..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">گروه شغلی (آیین‌نامه مشاغل سخت)</label>
              <select
                value={classificationGroup}
                onChange={e => setClassificationGroup(e.target.value as 'group_a' | 'group_b')}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
              >
                <option value="group_a">گروه الف (قابل رفع با اقدامات مهندسی)</option>
                <option value="group_b">گروه ب (ذاتاً سخت و زیان‌آور)</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">مرحله فعلی جهت رفع عنوان</label>
              <select
                value={removalStage}
                onChange={e => setRemovalStage(e.target.value as HardJobRemovalStage)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
              >
                {HARD_JOB_STAGE_LIST.map(s => (
                  <option key={s.key} value={s.key}>
                    {s.labelFa}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">وضعیت کمیته بدوی</label>
              <select
                value={preliminaryStatus}
                onChange={e => setPreliminaryStatus(e.target.value as 'pending' | 'approved' | 'rejected')}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
              >
                <option value="pending">در نوبت / در دست بررسی</option>
                <option value="approved">تأییدشده در کمیته</option>
                <option value="rejected">رد شده / رفع صفت</option>
              </select>
            </div>
          </div>

          {/* Live Read from Occupational Health Hazards */}
          <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-rose-950 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>عوامل زیان‌آور خوانده‌شده از بخش بهداشت حرفه‌ای ({toPersianDigits(matchedHazards.length)} مورد منطبق):</span>
              </span>
            </div>
            {allHazards.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto">
                {allHazards.map(h => {
                  const isAutoMatched = matchedHazards.some(m => m.id === h.id);
                  const checked = selectedHazardIds.includes(h.id) || isAutoMatched;
                  return (
                    <label
                      key={h.id}
                      className={`p-2 rounded-lg border flex items-start gap-2 cursor-pointer ${
                        checked ? 'bg-white border-rose-300' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleHazard(h.id)}
                        className="mt-0.5 rounded text-rose-600"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{h.hazardNameFa}</div>
                        <div className="text-[10px] text-slate-600">
                          {h.workshopName} · مقدار: <span className="font-mono tabular-nums">{h.measuredValue}</span> {h.unit}
                          {h.isExceeded ? ' (بیش از حد مجاز)' : ' (مجاز)'}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="text-[11px] text-slate-600">هنوز اندازه‌گیری عاملی در بهداشت حرفه‌ای ثبت نشده است.</div>
            )}
          </div>

          {/* Assign Employees to This Hard Job */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-bold text-slate-800">
              انتساب پرسنل شاغل در این شغل سخت و زیان‌آور ({toPersianDigits(assignedEmpIds.length)} نفر انتخاب‌شده):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 overflow-y-auto">
              {employees.map(emp => (
                <label
                  key={emp.id}
                  className={`p-2 rounded-lg border flex items-center gap-2 cursor-pointer ${
                    assignedEmpIds.includes(emp.id)
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={assignedEmpIds.includes(emp.id)}
                    onChange={() => handleToggleEmployee(emp.id)}
                    className="rounded text-emerald-600"
                  />
                  <span className="font-bold text-slate-800 truncate">
                    {emp.firstName} {emp.lastName}
                  </span>
                  <span className="text-[10px] text-slate-500 truncate">
                    ({emp.jobTitle})
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Engineering & Admin Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">اقدامات مهندسی انجام‌شده / پیشنهادی</label>
              <textarea
                rows={2}
                value={engineeringControls}
                onChange={e => setEngineeringControls(e.target.value)}
                placeholder="شرح عایق‌کاری، تهویه، اتاقک اپراتور و اقدامات فنی..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">اقدامات مدیریتی و کنترلی</label>
              <textarea
                rows={2}
                value={administrativeActions}
                onChange={e => setAdministrativeActions(e.target.value)}
                placeholder="کاهش ساعت مواجهه، چرخش شغلی، PPE اختصاصی..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900"
              />
            </div>
          </div>

          {/* Required Docs to Resolve */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-bold text-slate-800">فهرست مدارک و نواقصی که باید جهت رفع عنوان تکمیل شوند:</div>
            <div className="space-y-1.5">
              {requiredDocTitles.map((doc, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                  <span className="text-slate-800">{toPersianDigits(idx + 1)}. {doc}</span>
                  <button
                    type="button"
                    onClick={() => setRequiredDocTitles(prev => prev.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700 text-[10px] font-bold cursor-pointer"
                  >
                    حذف
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newReqDocTitle}
                onChange={e => setNewReqDocTitle(e.target.value)}
                placeholder="افزودن عنوان مدرک یا نقص مورد نیاز دیگر..."
                className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900"
              />
              <button
                type="button"
                onClick={handleAddRequiredDoc}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>افزودن مدرک</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>ثبت پرونده شغل سخت و زیان‌آور</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
