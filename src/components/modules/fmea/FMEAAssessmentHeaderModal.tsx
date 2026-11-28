// ============================================================================
// FMEAAssessmentHeaderModal: Create / Edit FMEA Assessment Header & 8-Module Links
// بخش اول: ایجاد ارزیابی جدید FMEA و اتصال به ماژول‌های مرتبط سامانه
// ============================================================================

import React, { useMemo, useState } from 'react';
import { Link2, Plus, Search, Trash2, Users, X } from 'lucide-react';
import {
  Company,
  FMEAAssessment,
  FMEAAssessmentStatus,
  FMEAAssessmentType,
  FMEALinkedRecord,
  FMEALinkedRecordType,
  UserProfile
} from '../../../types';
import { db } from '../../../services/storage';
import {
  FMEA_ASSESSMENT_TYPE_LABELS,
  FMEA_LINK_TYPE_LABELS,
  FMEA_STATUS_LABELS,
  getAvailableFmeaLinkRecords
} from '../../../services/fmeaEngine';

interface FMEAAssessmentHeaderModalProps {
  currentCompany: Company;
  currentUser: UserProfile;
  existing?: FMEAAssessment | null;
  existingCount: number;
  onClose: () => void;
  onSave: (assessment: FMEAAssessment, isNew: boolean) => void;
}

export const FMEAAssessmentHeaderModal: React.FC<FMEAAssessmentHeaderModalProps> = ({
  currentCompany,
  currentUser,
  existing,
  existingCount,
  onClose,
  onSave
}) => {
  const employees = useMemo(() => db.getEmployees(), []);
  const departments = useMemo(() => db.getDepartments(), []);
  const todayIso = new Date().toISOString().substring(0, 10);
  const nextSixMonths = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 6);
    return d.toISOString().substring(0, 10);
  }, []);

  const defaultNumber = useMemo(() => {
    const prefix = currentCompany.id === 'comp_petro' ? 'PET' : 'FLD';
    return `FMEA-${prefix}-1405-${String(existingCount + 1).padStart(3, '0')}`;
  }, [currentCompany.id, existingCount]);

  const [assessmentNumber, setAssessmentNumber] = useState(existing?.assessmentNumber || defaultNumber);
  const [title, setTitle] = useState(existing?.title || '');
  const [assessmentType, setAssessmentType] = useState<FMEAAssessmentType>(
    existing?.assessmentType || 'process'
  );
  const [organizationName, setOrganizationName] = useState(
    existing?.organizationName || currentCompany.nameFa
  );
  const [siteName, setSiteName] = useState(existing?.siteName || currentCompany.address || '');
  const [departmentName, setDepartmentName] = useState(
    existing?.departmentName || departments[0]?.name || ''
  );
  const [workshopOrArea, setWorkshopOrArea] = useState(existing?.workshopOrArea || '');
  const [processName, setProcessName] = useState(existing?.processName || '');
  const [activityOrEquipmentName, setActivityOrEquipmentName] = useState(
    existing?.activityOrEquipmentName || ''
  );
  const [equipmentOrProcessCode, setEquipmentOrProcessCode] = useState(
    existing?.equipmentOrProcessCode || ''
  );
  const [objective, setObjective] = useState(existing?.objective || '');
  const [scope, setScope] = useState(existing?.scope || '');
  const [startDate, setStartDate] = useState(existing?.startDate || todayIso);
  const [endDate, setEndDate] = useState(existing?.endDate || todayIso);
  const [nextReviewDate, setNextReviewDate] = useState(existing?.nextReviewDate || nextSixMonths);
  const [preparerName, setPreparerName] = useState(existing?.preparerName || currentUser.name);
  const [teamMembers, setTeamMembers] = useState<string[]>(
    existing?.teamMembers?.length ? existing.teamMembers : [currentUser.name]
  );
  const [teamInput, setTeamInput] = useState('');
  const [processOwnerName, setProcessOwnerName] = useState(existing?.processOwnerName || '');
  const [finalApproverName, setFinalApproverName] = useState(
    existing?.finalApproverName || 'مدیر HSE / مدیر کارخانه'
  );
  const [status, setStatus] = useState<FMEAAssessmentStatus>(existing?.status || 'draft');

  // Linked Records State (8-module integration)
  const [linkedRecords, setLinkedRecords] = useState<FMEALinkedRecord[]>(
    existing?.linkedRecords || []
  );
  const [selectedLinkType, setSelectedLinkType] = useState<FMEALinkedRecordType>('incident');
  const [linkSearch, setLinkSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const availableLinks = useMemo(() => {
    const items = getAvailableFmeaLinkRecords(selectedLinkType);
    const q = linkSearch.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      it =>
        it.title.toLowerCase().includes(q) ||
        it.code.toLowerCase().includes(q) ||
        (it.subtitle || '').toLowerCase().includes(q)
    );
  }, [selectedLinkType, linkSearch]);

  const handleAddTeamMember = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    if (!teamMembers.includes(clean)) {
      setTeamMembers(prev => [...prev, clean]);
    }
    setTeamInput('');
  };

  const handleToggleLink = (rec: FMEALinkedRecord) => {
    setLinkedRecords(prev => {
      const exists = prev.some(x => x.type === rec.type && x.recordId === rec.recordId);
      if (exists) {
        return prev.filter(x => !(x.type === rec.type && x.recordId === rec.recordId));
      }
      return [...prev, rec];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessmentNumber.trim() || !title.trim()) {
      setErrorMsg('شماره ارزیابی و عنوان ارزیابی الزامی هستند.');
      return;
    }
    if (!departmentName.trim() || !processName.trim()) {
      setErrorMsg('واحد سازمانی و نام فرایند یا فعالیت الزامی هستند.');
      return;
    }
    if (endDate && startDate && endDate < startDate) {
      setErrorMsg('تاریخ پایان ارزیابی نمی‌تواند پیش از تاریخ شروع باشد.');
      return;
    }

    const nowFa = new Date().toLocaleDateString('fa-IR');
    const result: FMEAAssessment = existing
      ? {
          ...existing,
          assessmentNumber: assessmentNumber.trim(),
          title: title.trim(),
          assessmentType,
          organizationName: organizationName.trim(),
          siteName: siteName.trim(),
          departmentName: departmentName.trim(),
          workshopOrArea: workshopOrArea.trim(),
          processName: processName.trim(),
          activityOrEquipmentName: activityOrEquipmentName.trim(),
          equipmentOrProcessCode: equipmentOrProcessCode.trim(),
          objective: objective.trim(),
          scope: scope.trim(),
          startDate,
          endDate,
          nextReviewDate,
          preparerName: preparerName.trim(),
          teamMembers,
          processOwnerName: processOwnerName.trim(),
          finalApproverName: finalApproverName.trim(),
          status,
          linkedRecords,
          updatedAt: nowFa
        }
      : {
          id: `fmea_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          companyId: currentCompany.id,
          assessmentNumber: assessmentNumber.trim(),
          title: title.trim(),
          assessmentType,
          organizationName: organizationName.trim(),
          siteName: siteName.trim(),
          departmentName: departmentName.trim(),
          workshopOrArea: workshopOrArea.trim(),
          processName: processName.trim(),
          activityOrEquipmentName: activityOrEquipmentName.trim(),
          equipmentOrProcessCode: equipmentOrProcessCode.trim(),
          objective: objective.trim(),
          scope: scope.trim(),
          startDate,
          endDate,
          nextReviewDate,
          preparerName: preparerName.trim(),
          teamMembers,
          processOwnerName: processOwnerName.trim(),
          finalApproverName: finalApproverName.trim(),
          status,
          workflowStep: 'created',
          linkedRecords,
          steps: [],
          rows: [],
          versionNumber: '1.0',
          revisionHistory: [],
          auditTrail: [],
          createdAt: nowFa,
          updatedAt: nowFa
        };

    onSave(result, !existing);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-slate-200 max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {existing ? `ویرایش مشخصات ارزیابی FMEA (${existing.assessmentNumber})` : 'ایجاد ارزیابی ریسک جدید به روش FMEA'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              تجزیه‌وتحلیل حالات بالقوه شکست و آثار آن (Failure Mode and Effects Analysis)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-lg border border-rose-300 bg-rose-50 text-rose-800 font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Core Identity */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-1.5">
              ۱. مشخصات پایه و شناسنامه ارزیابی
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">شماره ارزیابی *</label>
                <input
                  type="text"
                  value={assessmentNumber}
                  onChange={e => setAssessmentNumber(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-slate-700 font-semibold mb-1">عنوان ارزیابی *</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="مثلاً: ارزیابی FMEA خط انتقال مواد شیمیایی یا پرس هیدرولیک شماره ۳"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">نوع ارزیابی</label>
                <select
                  value={assessmentType}
                  onChange={e => setAssessmentType(e.target.value as FMEAAssessmentType)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                >
                  {(Object.keys(FMEA_ASSESSMENT_TYPE_LABELS) as FMEAAssessmentType[]).map(k => (
                    <option key={k} value={k}>
                      {FMEA_ASSESSMENT_TYPE_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">وضعیت ارزیابی</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as FMEAAssessmentStatus)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                >
                  {(Object.keys(FMEA_STATUS_LABELS) as FMEAAssessmentStatus[]).map(k => (
                    <option key={k} value={k}>
                      {FMEA_STATUS_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">کد تجهیز یا فرایند</label>
                <input
                  type="text"
                  value={equipmentOrProcessCode}
                  onChange={e => setEquipmentOrProcessCode(e.target.value)}
                  placeholder="مثلاً: EQ-PRS-03"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Organization, Location & Scope */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-1.5">
              ۲. موقعیت سازمانی، فرایند، هدف و محدوده ارزیابی
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">سازمان یا شرکت</label>
                <input
                  type="text"
                  value={organizationName}
                  onChange={e => setOrganizationName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">سایت یا محل انجام ارزیابی</label>
                <input
                  type="text"
                  value={siteName}
                  onChange={e => setSiteName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">واحد سازمانی *</label>
                <input
                  type="text"
                  list="fmea-dept-list"
                  value={departmentName}
                  onChange={e => setDepartmentName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
                <datalist id="fmea-dept-list">
                  {departments.map(d => (
                    <option key={d.id} value={d.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">کارگاه یا ناحیه</label>
                <input
                  type="text"
                  value={workshopOrArea}
                  onChange={e => setWorkshopOrArea(e.target.value)}
                  placeholder="مثلاً: سالن ذوب شماره ۲"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">نام فرایند *</label>
                <input
                  type="text"
                  value={processName}
                  onChange={e => setProcessName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">نام فعالیت یا تجهیز</label>
                <input
                  type="text"
                  value={activityOrEquipmentName}
                  onChange={e => setActivityOrEquipmentName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">هدف ارزیابی</label>
                <textarea
                  rows={2}
                  value={objective}
                  onChange={e => setObjective(e.target.value)}
                  placeholder="هدف اصلی از انجام این تحلیل FMEA و معیارهای ایمنی مورد انتظار"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">محدوده ارزیابی (Scope)</label>
                <textarea
                  rows={2}
                  value={scope}
                  onChange={e => setScope(e.target.value)}
                  placeholder="مرز شروع و پایان فرایند، تجهیزات و شرایط عادی/غیرعادی مشمول"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Schedule & Team */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-1.5">
              ۳. زمان‌بندی و تیم ارزیابی FMEA
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">تاریخ شروع ارزیابی</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">تاریخ پایان ارزیابی</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">تاریخ بازنگری بعدی</label>
                <input
                  type="date"
                  value={nextReviewDate}
                  onChange={e => setNextReviewDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">تهیه‌کننده</label>
                <input
                  type="text"
                  list="fmea-emp-list"
                  value={preparerName}
                  onChange={e => setPreparerName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">سرپرست یا مسئول فرایند</label>
                <input
                  type="text"
                  list="fmea-emp-list"
                  value={processOwnerName}
                  onChange={e => setProcessOwnerName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">تأییدکننده نهایی</label>
                <input
                  type="text"
                  list="fmea-emp-list"
                  value={finalApproverName}
                  onChange={e => setFinalApproverName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
              </div>
            </div>

            <datalist id="fmea-emp-list">
              {employees.map(emp => (
                <option key={emp.id} value={`${emp.firstName} ${emp.lastName} (${emp.jobTitle})`} />
              ))}
            </datalist>

            {/* Team Members Multi-Input */}
            <div className="space-y-2">
              <label className="block text-slate-700 font-semibold flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                <span>اعضای تیم ارزیابی</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  list="fmea-emp-list"
                  value={teamInput}
                  onChange={e => setTeamInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTeamMember(teamInput);
                    }
                  }}
                  placeholder="نام و سمت عضو تیم را از فهرست پرسنل انتخاب یا وارد کنید..."
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => handleAddTeamMember(teamInput)}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>افزودن عضو</span>
                </button>
              </div>
              {teamMembers.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {teamMembers.map(member => (
                    <span
                      key={member}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800"
                    >
                      <span>{member}</span>
                      <button
                        type="button"
                        onClick={() => setTeamMembers(prev => prev.filter(m => m !== member))}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 8-Module Linked Records Picker */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-slate-600" />
              <span>۴. اتصال ارزیابی به ماژول‌ها و سوابق مرتبط سامانه (بدون تکرار داده)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">انتخاب ماژول / نوع سند مرتبط</label>
                <select
                  value={selectedLinkType}
                  onChange={e => {
                    setSelectedLinkType(e.target.value as FMEALinkedRecordType);
                    setLinkSearch('');
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                >
                  {(Object.keys(FMEA_LINK_TYPE_LABELS) as FMEALinkedRecordType[]).map(k => (
                    <option key={k} value={k}>
                      {FMEA_LINK_TYPE_LABELS[k].labelFa}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-slate-700 font-semibold mb-1">جستجو در رکوردهای موجود</label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
                  <input
                    type="text"
                    value={linkSearch}
                    onChange={e => setLinkSearch(e.target.value)}
                    placeholder="جستجو بر اساس کد، عنوان یا واحد..."
                    className="w-full rounded-lg border border-slate-300 bg-white pr-8 pl-3 py-2 text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
              {availableLinks.length === 0 ? (
                <div className="p-3 text-center text-slate-400">
                  رکوردی در این بخش یافت نشد.
                </div>
              ) : (
                availableLinks.slice(0, 20).map(rec => {
                  const isLinked = linkedRecords.some(
                    x => x.type === rec.type && x.recordId === rec.recordId
                  );
                  return (
                    <label
                      key={`${rec.type}_${rec.recordId}`}
                      className={`flex items-center justify-between px-3 py-2 cursor-pointer transition-colors ${
                        isLinked ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={isLinked}
                          onChange={() => handleToggleLink(rec)}
                          className="rounded border-slate-300 text-emerald-600"
                        />
                        <span className="font-mono text-[11px] font-semibold text-slate-600 shrink-0">
                          {rec.code}
                        </span>
                        <span className="text-slate-800 truncate">{rec.title}</span>
                      </div>
                      {rec.subtitle && (
                        <span className="text-[11px] text-slate-500 shrink-0 mr-2">
                          {rec.subtitle}
                        </span>
                      )}
                    </label>
                  );
                })
              )}
            </div>

            {linkedRecords.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-600">
                  رکوردهای متصل‌شده ({linkedRecords.length} مورد):
                </div>
                <div className="flex flex-wrap gap-2">
                  {linkedRecords.map(lnk => (
                    <div
                      key={`${lnk.type}_${lnk.recordId}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800"
                    >
                      <span className="text-slate-500">{FMEA_LINK_TYPE_LABELS[lnk.type].labelFa}:</span>
                      <span className="font-mono font-semibold">{lnk.code}</span>
                      <span className="max-w-[180px] truncate">{lnk.title}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleLink(lnk)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
            >
              {existing ? 'ذخیره تغییرات ارزیابی' : 'ایجاد ارزیابی FMEA'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
