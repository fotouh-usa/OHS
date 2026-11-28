// ============================================================================
// MOD-EMP: Employee Management, Digital Passport & Career Transfer Dossier
// کارکنان و شناسنامه شغلی: عکس، سال ورود، سابقه و بیمه، مدت خدمت، مشاغل قبلی، جابه‌جایی‌های ترتیبی و شغل سخت و زیان‌آور
// ============================================================================

import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Edit3,
  FileWarning,
  GitCommitHorizontal,
  HeartPulse,
  Plus,
  QrCode,
  Search,
  Trash2,
  Upload,
  Users,
  X
} from 'lucide-react';
import { db } from '../../services/storage';
import {
  Employee,
  ExternalJobHistoryItem,
  InternalJobTransferItem
} from '../../types';
import { computeEmployeeTenureStats } from '../../utils/hardJobHelpers';
import { toPersianDigits } from '../../utils/persianDate';
import { AddHardJobModal } from '../common/AddHardJobModal';
import { EmployeeAvatar } from '../common/EmployeeAvatar';
import { SmartNumberInput } from '../common/SmartNumberInput';
import { EMPLOYEE_SAMPLE_AVATARS } from '../../data/employeeSampleAvatars';

interface EmployeeViewProps {
  onNavigate?: (moduleKey: string) => void;
}

export const EmployeeView: React.FC<EmployeeViewProps> = ({ onNavigate }) => {
  const departments = db.getDepartments();
  const jobPositions = db.getJobPositions();

  const [employees, setEmployees] = useState<Employee[]>(db.getEmployees());
  const [hardJobs, setHardJobs] = useState(db.getHardJobs());
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [showEmpModal, setShowEmpModal] = useState(false);
  const [editingEmpId, setEditingEmpId] = useState<string | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showHardJobModal, setShowHardJobModal] = useState(false);
  const [hardJobModalPresetEmp, setHardJobModalPresetEmp] = useState<Employee | null>(null);

  // Inline quick transfer modal on dossier
  const [showQuickTransfer, setShowQuickTransfer] = useState(false);
  const [qtDeptName, setQtDeptName] = useState(departments[0]?.name || '');
  const [qtJobTitle, setQtJobTitle] = useState('');
  const [qtFromDate, setQtFromDate] = useState('۱۴۰۵/۰۱/۰۱');
  const [qtToDate, setQtToDate] = useState('اکنون');
  const [qtDurationYears, setQtDurationYears] = useState('1');
  const [qtDurationText, setQtDurationText] = useState('۱ سال');
  const [qtReason, setQtReason] = useState('');
  const [qtIsHardJob, setQtIsHardJob] = useState(true);

  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // Add / Edit Employee Form State
  const [formAvatarUrl, setFormAvatarUrl] = useState('');
  const [formPersonalCode, setFormPersonalCode] = useState('');
  const [formNationalCode, setFormNationalCode] = useState('');
  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName] = useState('');
  const [formDepartmentId, setFormDepartmentId] = useState(departments[0]?.id || '');
  const [formDepartment, setFormDepartment] = useState(departments[0]?.name || '');
  const [formJobTitle, setFormJobTitle] = useState('');
  const [formShift, setFormShift] = useState<Employee['shift']>('rotating');
  const [formBlood, setFormBlood] = useState('O+');
  const [formMobile, setFormMobile] = useState('');
  const [formEntryYear, setFormEntryYear] = useState('۱۴۰۱');
  const [formCompanyExp, setFormCompanyExp] = useState('4');
  const [formTotalExp, setFormTotalExp] = useState('6');
  const [formInsuranceYears, setFormInsuranceYears] = useState('6');
  const [formInsuranceNo, setFormInsuranceNo] = useState('');
  const [formServiceDuration, setFormServiceDuration] = useState('6');
  const [formRetirementTarget, setFormRetirementTarget] = useState('20');
  const [formHardJob, setFormHardJob] = useState(true);
  const [formLinkedHardJobId, setFormLinkedHardJobId] = useState('');
  const [formExternalJobs, setFormExternalJobs] = useState<ExternalJobHistoryItem[]>([]);
  const [formInternalTransfers, setFormInternalTransfers] = useState<InternalJobTransferItem[]>([]);

  const selectedEmp = useMemo(
    () => employees.find(e => e.id === selectedEmpId) || employees[0] || null,
    [employees, selectedEmpId]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const refreshData = () => {
    setEmployees([...db.getEmployees()]);
    setHardJobs([...db.getHardJobs()]);
  };

  const openNewEmployeeModal = () => {
    setEditingEmpId(null);
    const defaultSample =
      EMPLOYEE_SAMPLE_AVATARS[employees.length % EMPLOYEE_SAMPLE_AVATARS.length]?.url || '';
    setFormAvatarUrl(defaultSample);
    setFormPersonalCode(`۱۴۰۵-${String(employees.length + 301)}`);
    setFormNationalCode('');
    setFormFirstName('');
    setFormLastName('');
    const defDept = departments[0];
    setFormDepartmentId(defDept?.id || '');
    setFormDepartment(defDept?.name || 'واحد ذوب و ریخته‌گری');
    setFormJobTitle(jobPositions[0]?.title || '');
    setFormShift('rotating');
    setFormBlood('O+');
    setFormMobile('۰۹۱۲-');
    setFormEntryYear('۱۴۰۰');
    setFormCompanyExp('5');
    setFormTotalExp('7');
    setFormInsuranceYears('7');
    setFormInsuranceNo('');
    setFormServiceDuration('7');
    setFormRetirementTarget('20');
    setFormHardJob(true);
    setFormLinkedHardJobId(hardJobs[0]?.id || '');
    setFormExternalJobs([]);
    setFormInternalTransfers([
      {
        id: `int_${Date.now()}`,
        orderIndex: 1,
        departmentId: defDept?.id,
        departmentName: defDept?.name || 'واحد عملیاتی',
        jobTitle: jobPositions[0]?.title || '',
        fromDate: '۱۴۰۰/۰۱/۱۵',
        toDate: 'اکنون',
        durationYears: 5,
        durationText: '۵ سال',
        isHardJobRole: true,
        transferReason: 'بدو استخدام تاکنون',
        isCurrent: true
      }
    ]);
    setShowEmpModal(true);
  };

  const openEditEmployeeModal = (emp: Employee) => {
    setEditingEmpId(emp.id);
    setFormAvatarUrl(emp.avatarUrl || '');
    setFormPersonalCode(emp.personalCode);
    setFormNationalCode(emp.nationalCode);
    setFormFirstName(emp.firstName);
    setFormLastName(emp.lastName);
    setFormDepartmentId(emp.departmentId);
    setFormDepartment(emp.departmentName);
    setFormJobTitle(emp.jobTitle);
    setFormShift(emp.shift);
    setFormBlood(emp.bloodGroup);
    setFormMobile(emp.mobile || emp.emergencyPhone);
    setFormEntryYear(emp.entryYearShamsi || '۱۴۰۰');
    setFormCompanyExp(String(emp.companyExperienceYears ?? 0));
    setFormTotalExp(String(emp.totalWorkExperienceYears ?? 0));
    setFormInsuranceYears(String(emp.insuranceYears ?? 0));
    setFormInsuranceNo(emp.insuranceNumber || '');
    setFormServiceDuration(String(emp.serviceDurationYears ?? emp.totalWorkExperienceYears ?? 0));
    setFormRetirementTarget(String(emp.retirementTargetYears ?? (emp.isHardJobConfirmed ? 20 : 30)));
    setFormHardJob(emp.isHardJobConfirmed);
    setFormLinkedHardJobId(emp.linkedHardJobId || '');
    setFormExternalJobs([...(emp.externalJobHistory || [])]);
    setFormInternalTransfers(
      [...(emp.internalJobHistory || [])].sort((a, b) => a.orderIndex - b.orderIndex)
    );
    setShowEmpModal(true);
  };

  const handlePhotoUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = ev => {
      const result = ev.target?.result as string;
      if (result) setFormAvatarUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const addExternalJobRow = () => {
    setFormExternalJobs(prev => [
      ...prev,
      {
        id: `ext_${Date.now()}_${prev.length}`,
        companyName: '',
        jobTitle: '',
        fromYear: '۱۳۹۵',
        toYear: '۱۳۹۹',
        durationYears: 2,
        durationText: '۲ سال',
        hazardsSummary: ''
      }
    ]);
  };

  const addInternalTransferRow = () => {
    setFormInternalTransfers(prev => {
      const nextOrder = prev.length + 1;
      return [
        ...prev,
        {
          id: `int_${Date.now()}_${nextOrder}`,
          orderIndex: nextOrder,
          departmentId: formDepartmentId || departments[0]?.id,
          departmentName: formDepartment || departments[0]?.name || '',
          jobTitle: formJobTitle || '',
          fromDate: '۱۴۰۲/۰۱/۰۱',
          toDate: 'اکنون',
          durationYears: 2,
          durationText: '۲ سال',
          isHardJobRole: formHardJob,
          transferReason: 'جابه‌جایی داخلی',
          isCurrent: false
        }
      ];
    });
  };

  const moveTransferRow = (index: number, dir: -1 | 1) => {
    setFormInternalTransfers(prev => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy.map((item, idx) => ({ ...item, orderIndex: idx + 1 }));
    });
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formFirstName.trim() || !formLastName.trim()) return;

    const normalizedTransfers = formInternalTransfers
      .filter(t => t.departmentName.trim() || t.jobTitle.trim())
      .map((t, idx) => ({ ...t, orderIndex: idx + 1 }));

    const normalizedExternal = formExternalJobs.filter(
      ex => ex.companyName.trim() || ex.jobTitle.trim()
    );

    const payload: Omit<Employee, 'id' | 'companyId' | 'qrCodeToken'> = {
      personalCode: formPersonalCode.trim(),
      nationalCode: formNationalCode.trim(),
      firstName: formFirstName.trim(),
      lastName: formLastName.trim(),
      gender: 'male',
      birthDate: '1990-05-10',
      hireDate: new Date().toISOString().substring(0, 10),
      entryYearShamsi: formEntryYear.trim(),
      companyExperienceYears: Number(formCompanyExp) || 0,
      totalWorkExperienceYears: Number(formTotalExp) || 0,
      insuranceYears: Number(formInsuranceYears) || 0,
      insuranceNumber: formInsuranceNo.trim(),
      serviceDurationYears: Number(formServiceDuration) || 0,
      retirementTargetYears: Number(formRetirementTarget) || (formHardJob ? 20 : 30),
      externalJobHistory: normalizedExternal,
      internalJobHistory: normalizedTransfers,
      linkedHardJobId: formLinkedHardJobId || undefined,
      departmentId: formDepartmentId || 'dept_custom',
      departmentName: formDepartment.trim(),
      jobId: 'job_custom',
      jobTitle: formJobTitle.trim(),
      shift: formShift,
      bloodGroup: formBlood,
      emergencyPhone: formMobile.trim(),
      mobile: formMobile.trim(),
      avatarUrl: formAvatarUrl,
      status: 'active',
      isHardJobConfirmed: formHardJob,
      medicalFitnessStatus: 'fit',
      medicalRestrictionsSummary: 'مجاز به کار طبق نتایج معاینه طب کار و شناسنامه شغلی'
    };

    if (editingEmpId) {
      db.updateEmployee(editingEmpId, payload);
      refreshData();
      setSelectedEmpId(editingEmpId);
      showToast(`اطلاعات، عکس و سوابق جابه‌جایی «${payload.firstName} ${payload.lastName}» بروزرسانی شد.`);
    } else {
      const newEmp = db.addEmployee(payload);
      refreshData();
      setSelectedEmpId(newEmp.id);
      showToast(`پرونده پرسنل «${newEmp.firstName} ${newEmp.lastName}» با موفقیت ثبت شد.`);
    }

    setShowEmpModal(false);
  };

  const handleSaveQuickTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp || !qtDeptName.trim() || !qtJobTitle.trim()) return;
    const existing = [...(selectedEmp.internalJobHistory || [])].sort(
      (a, b) => a.orderIndex - b.orderIndex
    );
    const updatedPrev = existing.map(item => ({ ...item, isCurrent: false }));
    const nextItem: InternalJobTransferItem = {
      id: `int_${Date.now()}`,
      orderIndex: updatedPrev.length + 1,
      departmentName: qtDeptName.trim(),
      jobTitle: qtJobTitle.trim(),
      fromDate: qtFromDate.trim(),
      toDate: qtToDate.trim(),
      durationYears: Number(qtDurationYears) || 0,
      durationText: qtDurationText.trim() || `${qtDurationYears} سال`,
      isHardJobRole: qtIsHardJob,
      transferReason: qtReason.trim() || 'جابه‌جایی سازمانی',
      isCurrent: qtToDate.trim() === 'اکنون'
    };

    db.updateEmployee(selectedEmp.id, {
      departmentName: nextItem.isCurrent ? nextItem.departmentName : selectedEmp.departmentName,
      jobTitle: nextItem.isCurrent ? nextItem.jobTitle : selectedEmp.jobTitle,
      internalJobHistory: [...updatedPrev, nextItem]
    });
    refreshData();
    setShowQuickTransfer(false);
    setQtJobTitle('');
    setQtReason('');
    showToast('سابقه واحد، سمت و جابه‌جایی جدید به ترتیب زمانی ثبت شد.');
  };

  const filteredEmployees = employees.filter(
    emp =>
      !searchQuery ||
      emp.firstName.includes(searchQuery) ||
      emp.lastName.includes(searchQuery) ||
      emp.personalCode.includes(searchQuery) ||
      emp.jobTitle.includes(searchQuery) ||
      emp.departmentName.includes(searchQuery)
  );

  const selectedStats = selectedEmp ? computeEmployeeTenureStats(selectedEmp) : null;
  const selectedLinkedHardJob = selectedEmp?.linkedHardJobId
    ? hardJobs.find(h => h.id === selectedEmp.linkedHardJobId)
    : hardJobs.find(h => h.assignedEmployeeIds?.includes(selectedEmp?.id || ''));

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed bottom-5 left-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-emerald-500/40 flex items-center gap-2 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              کارکنان و شناسنامه دیجیتال سلامت و سوابق شغلی
            </h2>
            <p className="text-xs text-slate-500">
              عکس پرسنلی · سال ورود · سابقه کار و بیمه · مدت خدمت · مشاغل قبلی و جابه‌جایی‌های ترتیبی واحد/سمت
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setHardJobModalPresetEmp(selectedEmp);
              setShowHardJobModal(true);
            }}
            className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileWarning className="w-4 h-4" />
            <span>افزودن شغل سخت و زیان‌آور</span>
          </button>

          <button
            type="button"
            onClick={openNewEmployeeModal}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت پرسنل جدید</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Employees List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col lg:h-[760px]">
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجوی نام، کد پرسنلی، واحد یا شغل..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredEmployees.map(emp => {
              const isSelected = selectedEmp?.id === emp.id;
              const st = computeEmployeeTenureStats(emp);
              return (
                <button
                  type="button"
                  key={emp.id}
                  onClick={() => setSelectedEmpId(emp.id)}
                  className={`w-full text-right p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                    isSelected
                      ? 'bg-teal-50/70 border-teal-500 shadow-xs'
                      : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <EmployeeAvatar
                    src={emp.avatarUrl}
                    firstName={emp.firstName}
                    lastName={emp.lastName}
                    sizeClass="w-11 h-11"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between font-bold text-xs gap-2">
                      <span className="text-slate-900 truncate">
                        {emp.firstName} {emp.lastName}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500 tabular-nums shrink-0">
                        {emp.personalCode}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 truncate mt-0.5">{emp.jobTitle}</div>
                    <div className="text-[10px] text-slate-500 truncate mt-1">
                      {emp.departmentName} · ورود: {st.entryYearDisplay} · بیمه: {toPersianDigits(st.insuranceYears)} سال
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Employee Passport Dossier */}
        {selectedEmp && selectedStats ? (
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
            {/* Worker Digital Badge Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <EmployeeAvatar
                  src={selectedEmp.avatarUrl}
                  firstName={selectedEmp.firstName}
                  lastName={selectedEmp.lastName}
                  sizeClass="w-16 h-16"
                  shapeClass="rounded-2xl"
                  borderClass="border-2 border-teal-500 shadow-sm"
                  textSizeClass="text-lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-black text-slate-900">
                      {selectedEmp.firstName} {selectedEmp.lastName}
                    </h3>
                    <span className="text-[11px] font-mono font-bold text-slate-600 tabular-nums">
                      کد پرسنلی: {selectedEmp.personalCode}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 font-medium mt-1">
                    {selectedEmp.jobTitle} · {selectedEmp.departmentName}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-1 tabular-nums">
                    <span>کد ملی: {selectedEmp.nationalCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>گروه خونی: {selectedEmp.bloodGroup}</span>
                    {selectedEmp.insuranceNumber && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>کد بیمه: {selectedEmp.insuranceNumber}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => openEditEmployeeModal(selectedEmp)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>ویرایش پرونده و عکس</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowQRModal(true)}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <QrCode className="w-4 h-4 text-emerald-400" />
                  <span>کارت QR</span>
                </button>
              </div>
            </div>

            {/* Tenure, Entry Year, Insurance & Remaining Service Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">سال ورود به شرکت</div>
                <div className="text-base font-black text-slate-900 mt-0.5 font-mono tabular-nums">
                  {toPersianDigits(selectedStats.entryYearDisplay)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">سابقه در شرکت</div>
                <div className="text-base font-black text-slate-900 mt-0.5 tabular-nums">
                  {toPersianDigits(selectedStats.companyYears)} سال
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">کل سابقه کاری فرد</div>
                <div className="text-base font-black text-slate-900 mt-0.5 tabular-nums">
                  {toPersianDigits(selectedStats.totalWorkYears)} سال
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">سابقه بیمه</div>
                <div className="text-base font-black text-teal-700 mt-0.5 tabular-nums">
                  {toPersianDigits(selectedStats.insuranceYears)} سال
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">مدت خدمت کل</div>
                <div className="text-base font-black text-slate-900 mt-0.5 tabular-nums">
                  {toPersianDigits(selectedStats.serviceDurationYears)} سال
                </div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                <div className="text-[11px] text-amber-800">باقیمانده تا {toPersianDigits(selectedStats.retirementTargetYears)} سال</div>
                <div className="text-base font-black text-amber-950 mt-0.5 tabular-nums">
                  {toPersianDigits(selectedStats.remainingServiceYears)} سال
                </div>
              </div>
            </div>

            {/* Chronological Internal Units, Positions & Transfers Inside Company */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <GitCommitHorizontal className="w-4 h-4 text-teal-600" />
                    <span>واحدها، سمت‌ها و جابه‌جایی‌های فرد در شرکت (به ترتیب زمانی)</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    سیر کامل اشتغال و جابه‌جایی‌های داخلی پرسنل از زمان ورود به شرکت تا سمت فعلی
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickTransfer(v => !v)}
                  className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>افزودن جابه‌جایی / سمت جدید</span>
                </button>
              </div>

              {showQuickTransfer && (
                <form
                  onSubmit={handleSaveQuickTransfer}
                  className="p-3.5 rounded-xl bg-slate-50 border border-teal-300 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
                >
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">واحد سازمانی *</label>
                    <input
                      type="text"
                      list="emp_depts_list"
                      required
                      value={qtDeptName}
                      onChange={e => setQtDeptName(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">سمت / عنوان شغلی *</label>
                    <input
                      type="text"
                      list="emp_jobs_list"
                      required
                      value={qtJobTitle}
                      onChange={e => setQtJobTitle(e.target.value)}
                      placeholder="مثلاً: اپراتور کوره"
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">علت جابه‌جایی</label>
                    <input
                      type="text"
                      value={qtReason}
                      onChange={e => setQtReason(e.target.value)}
                      placeholder="ارتقا / نیاز خط تولید..."
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">از تاریخ / سال</label>
                    <input
                      type="text"
                      value={qtFromDate}
                      onChange={e => setQtFromDate(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">تا تاریخ / سال</label>
                    <input
                      type="text"
                      value={qtToDate}
                      onChange={e => setQtToDate(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">مدت (سال)</label>
                      <SmartNumberInput
                        min={0}
                        value={qtDurationYears}
                        onTextChange={val => {
                          setQtDurationYears(val);
                          setQtDurationText(val ? `${toPersianDigits(val)} سال` : '');
                        }}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">شرح مدت</label>
                      <input
                        type="text"
                        value={qtDurationText}
                        onChange={e => setQtDurationText(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={qtIsHardJob}
                        onChange={e => setQtIsHardJob(e.target.checked)}
                        className="rounded text-amber-600"
                      />
                      <span>این دوره جزو مشاغل سخت و زیان‌آور محاسبه شود</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowQuickTransfer(false)}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 font-bold cursor-pointer"
                      >
                        انصراف
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                      >
                        ثبت در سوابق شرکت
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {selectedStats.sortedInternalTransfers.length > 0 ? (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-3 font-bold">ترتیب</th>
                        <th className="py-2.5 px-3 font-bold">واحد سازمانی</th>
                        <th className="py-2.5 px-3 font-bold">سمت و عنوان شغلی</th>
                        <th className="py-2.5 px-3 font-bold">بازه زمانی</th>
                        <th className="py-2.5 px-3 font-bold">مدت زمان</th>
                        <th className="py-2.5 px-3 font-bold">توضیح جابه‌جایی / نوع</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedStats.sortedInternalTransfers.map((tr, idx) => (
                        <tr
                          key={tr.id}
                          className={tr.isCurrent ? 'bg-teal-50/40' : 'hover:bg-slate-50/70'}
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-700 tabular-nums">
                            {toPersianDigits(idx + 1)}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">
                            {tr.departmentName}
                          </td>
                          <td className="py-2.5 px-3 text-slate-800 font-medium">
                            {tr.jobTitle}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                            {tr.fromDate} تا {tr.toDate}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                            {tr.durationText || `${toPersianDigits(tr.durationYears)} سال`}
                          </td>
                          <td className="py-2.5 px-3 text-[11px] text-slate-600">
                            <span>{tr.transferReason || '—'}</span>
                            {tr.isHardJobRole && (
                              <span className="text-amber-700 font-bold mr-1.5">· سخت و زیان‌آور</span>
                            )}
                            {tr.isCurrent && (
                              <span className="text-emerald-700 font-bold mr-1.5">· سمت فعلی</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                  هنوز تاریخچه جابه‌جایی واحدی برای این فرد ثبت نشده است. از دکمه «افزودن جابه‌جایی / سمت جدید» استفاده کنید.
                </div>
              )}
            </div>

            {/* External Previous Jobs Outside the Company */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-slate-600" />
                <span>شغل‌های قبلی خارج از شرکت</span>
              </h4>
              {selectedEmp.externalJobHistory && selectedEmp.externalJobHistory.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {selectedEmp.externalJobHistory.map(ex => (
                    <div
                      key={ex.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">{ex.jobTitle}</span>
                        <span className="text-[11px] font-bold text-slate-700 tabular-nums whitespace-nowrap">
                          {ex.durationText || `${toPersianDigits(ex.durationYears)} سال`}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600">
                        شرکت / کارگاه: <strong>{ex.companyName}</strong> · {ex.fromYear} تا {ex.toYear}
                      </div>
                      {ex.hazardsSummary && (
                        <div className="text-[11px] text-rose-700">
                          عوامل زیان‌آور قبلی: {ex.hazardsSummary}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                  سابقه اشتغال قبلی خارج از شرکت برای این فرد ثبت نشده است.
                </div>
              )}
            </div>

            {/* Hard & Hazardous Job Linkage + Medical Fitness */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <HeartPulse className="w-4 h-4 text-emerald-600" />
                    <span>تناسب سلامت شغلی (طب کار)</span>
                  </span>
                  <span className="font-bold text-emerald-800">
                    {selectedEmp.medicalFitnessStatus === 'fit' ? 'مجاز به کار' : 'مجاز با محدودیت شغلی'}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                  {selectedEmp.medicalRestrictionsSummary || 'فاقد محدودیت بالینی.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-amber-950 flex items-center gap-1.5">
                    <FileWarning className="w-4 h-4 text-amber-700" />
                    <span>وضعیت مشاغل سخت و زیان‌آور</span>
                  </span>
                  <span className="font-bold text-amber-900">
                    {selectedEmp.isHardJobConfirmed ? 'مشمول سخت و زیان‌آور' : 'شغل عادی'}
                  </span>
                </div>
                {selectedLinkedHardJob ? (
                  <div className="bg-white p-2.5 rounded-lg border border-amber-200 space-y-1">
                    <div className="font-bold text-slate-900">{selectedLinkedHardJob.jobTitle}</div>
                    <div className="text-[11px] text-slate-600">
                      پرونده: <span className="font-mono">{selectedLinkedHardJob.dossierNumber}</span> ·{' '}
                      {selectedLinkedHardJob.workshopName}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-700">
                    پرونده اختصاصی شغل سخت برای این فرد متصل نشده است.
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHardJobModalPresetEmp(selectedEmp);
                      setShowHardJobModal(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] cursor-pointer whitespace-nowrap"
                  >
                    افزودن شغل سخت و زیان‌آور برای این فرد
                  </button>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('mod-hard')}
                      className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-950 font-bold text-[11px] cursor-pointer whitespace-nowrap"
                    >
                      مشاهده بخش مشاغل سخت و زیان‌آور
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-8 flex items-center justify-center text-slate-400 text-sm">
            پرسنل مورد نظر را انتخاب نمایید یا پرسنل جدید ثبت کنید.
          </div>
        )}
      </div>

      {/* Shared datalists for rapid entry */}
      <datalist id="emp_depts_list">
        {departments.map(d => (
          <option key={d.id} value={d.name} />
        ))}
      </datalist>
      <datalist id="emp_jobs_list">
        {jobPositions.map(j => (
          <option key={j.id} value={j.title} />
        ))}
      </datalist>

      {/* Add / Edit Employee Full Modal */}
      {showEmpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-slate-200 my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingEmpId
                  ? 'ویرایش مشخصات، عکس و سوابق جابه‌جایی پرسنل'
                  : 'ثبت پرسنل جدید و صدور شناسنامه شغلی کامل'}
              </h3>
              <button
                type="button"
                onClick={() => setShowEmpModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="space-y-5 text-xs">
              {/* Photo Upload + Sample Portrait Selector */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
                <EmployeeAvatar
                  src={formAvatarUrl}
                  firstName={formFirstName || 'پ'}
                  lastName={formLastName}
                  sizeClass="w-20 h-20"
                  shapeClass="rounded-2xl"
                  borderClass="border-2 border-teal-500"
                  textSizeClass="text-xl"
                />
                <div className="flex-1 space-y-2.5 text-center sm:text-right w-full">
                  <div className="font-bold text-slate-800 flex items-center justify-center sm:justify-start gap-1.5">
                    <Camera className="w-4 h-4 text-teal-600" />
                    <span>عکس پرسنلی شناسنامه شغلی</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    تصویر پرسنل را بارگذاری کنید (JPG / PNG) یا از یکی از عکس‌های فرضی آماده زیر انتخاب نمایید.
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={e => handlePhotoUpload(e.target.files)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{formAvatarUrl ? 'بارگذاری عکس دلخواه' : 'بارگذاری عکس پرسنلی'}</span>
                    </button>
                    {formAvatarUrl && (
                      <button
                        type="button"
                        onClick={() => setFormAvatarUrl('')}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold cursor-pointer whitespace-nowrap"
                      >
                        حذف عکس
                      </button>
                    )}
                  </div>
                  <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="text-[11px] font-bold text-slate-600 whitespace-nowrap">
                      انتخاب عکس فرضی آماده:
                    </span>
                    {EMPLOYEE_SAMPLE_AVATARS.map(sample => {
                      const isSelected = formAvatarUrl === sample.url;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => setFormAvatarUrl(sample.url)}
                          title={sample.labelFa}
                          className={`p-0.5 rounded-xl border-2 transition cursor-pointer ${
                            isSelected
                              ? 'border-teal-600 ring-2 ring-teal-500/25 bg-white'
                              : 'border-slate-200 hover:border-teal-400 bg-white'
                          }`}
                        >
                          <img
                            src={sample.url}
                            alt={sample.labelFa}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-lg object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Personal & Current Job Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">نام *</label>
                  <input
                    type="text"
                    required
                    value={formFirstName}
                    onChange={e => setFormFirstName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">نام خانوادگی *</label>
                  <input
                    type="text"
                    required
                    value={formLastName}
                    onChange={e => setFormLastName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">کد پرسنلی *</label>
                  <input
                    type="text"
                    required
                    value={formPersonalCode}
                    onChange={e => setFormPersonalCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">کد ملی *</label>
                  <input
                    type="text"
                    required
                    value={formNationalCode}
                    onChange={e => setFormNationalCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">واحد فعلی *</label>
                  <select
                    value={formDepartmentId}
                    onChange={e => {
                      const id = e.target.value;
                      setFormDepartmentId(id);
                      const d = departments.find(item => item.id === id);
                      if (d) setFormDepartment(d.name);
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  >
                    <option value="">انتخاب یا تایپ...</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">عنوان واحد فعلی *</label>
                  <input
                    type="text"
                    required
                    value={formDepartment}
                    onChange={e => setFormDepartment(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">سمت و شغل فعلی *</label>
                  <input
                    type="text"
                    required
                    list="emp_jobs_list"
                    value={formJobTitle}
                    onChange={e => setFormJobTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">تلفن همراه / اضطراری</label>
                  <input
                    type="text"
                    value={formMobile}
                    onChange={e => setFormMobile(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                  />
                </div>
              </div>

              {/* Entry Year, Experience, Insurance & Service Duration */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-teal-600" />
                  <span>سنوات ورود، سابقه فرد، سابقه بیمه و مدت خدمت</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">سال ورود به شرکت</label>
                    <input
                      type="text"
                      value={formEntryYear}
                      onChange={e => setFormEntryYear(e.target.value)}
                      placeholder="مثلاً ۱۳۹۸"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">سابقه در شرکت (سال)</label>
                    <SmartNumberInput
                      min={0}
                      value={formCompanyExp}
                      onTextChange={setFormCompanyExp}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">کل سابقه فرد (سال)</label>
                    <SmartNumberInput
                      min={0}
                      value={formTotalExp}
                      onTextChange={setFormTotalExp}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">سابقه بیمه (سال)</label>
                    <SmartNumberInput
                      min={0}
                      value={formInsuranceYears}
                      onTextChange={setFormInsuranceYears}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">مدت خدمت کل (سال)</label>
                    <SmartNumberInput
                      min={0}
                      value={formServiceDuration}
                      onTextChange={setFormServiceDuration}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">شماره بیمه</label>
                    <input
                      type="text"
                      value={formInsuranceNo}
                      onChange={e => setFormInsuranceNo(e.target.value)}
                      placeholder="کد بیمه‌ای"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Chronological Internal Units, Positions & Transfers */}
              <div className="p-4 rounded-xl bg-teal-50/40 border border-teal-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-teal-700" />
                      <span>واحدها، سمت‌ها و جابه‌جایی‌های فرد داخل شرکت (به ترتیب)</span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      تمام واحدها و سمت‌هایی که فرد در شرکت داشته به ترتیب زمانی و با مدت زمان آن ثبت کنید.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addInternalTransferRow}
                    className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>افزودن واحد / سمت / جابه‌جایی</span>
                  </button>
                </div>

                {formInternalTransfers.length === 0 ? (
                  <div className="text-[11px] text-slate-500 bg-white p-3 rounded-lg border border-slate-200">
                    ردیف جابه‌جایی ثبت نشده است. با دکمه بالا ردیف اول را اضافه کنید.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {formInternalTransfers.map((tr, idx) => (
                      <div
                        key={tr.id}
                        className="p-3 rounded-xl bg-white border border-slate-200 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                          <span className="font-bold text-slate-800">
                            مرحله {toPersianDigits(idx + 1)} در شرکت
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => moveTransferRow(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded bg-slate-100 text-slate-600 disabled:opacity-40 cursor-pointer"
                              title="انتقال به بالاتر (زودتر)"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveTransferRow(idx, 1)}
                              disabled={idx === formInternalTransfers.length - 1}
                              className="p-1 rounded bg-slate-100 text-slate-600 disabled:opacity-40 cursor-pointer"
                              title="انتقال به پایین‌تر (بعدی)"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setFormInternalTransfers(prev =>
                                  prev
                                    .filter((_, i) => i !== idx)
                                    .map((item, k) => ({ ...item, orderIndex: k + 1 }))
                                )
                              }
                              className="p-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              title="حذف ردیف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-2">
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-600 mb-0.5">واحد</label>
                            <input
                              type="text"
                              list="emp_depts_list"
                              value={tr.departmentName}
                              onChange={e =>
                                setFormInternalTransfers(prev =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, departmentName: e.target.value } : item
                                  )
                                )
                              }
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-600 mb-0.5">سمت / شغل</label>
                            <input
                              type="text"
                              list="emp_jobs_list"
                              value={tr.jobTitle}
                              onChange={e =>
                                setFormInternalTransfers(prev =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, jobTitle: e.target.value } : item
                                  )
                                )
                              }
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-0.5">از تاریخ</label>
                            <input
                              type="text"
                              value={tr.fromDate}
                              onChange={e =>
                                setFormInternalTransfers(prev =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, fromDate: e.target.value } : item
                                  )
                                )
                              }
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-0.5">تا تاریخ</label>
                            <input
                              type="text"
                              value={tr.toDate}
                              onChange={e =>
                                setFormInternalTransfers(prev =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          toDate: e.target.value,
                                          isCurrent: e.target.value.trim() === 'اکنون'
                                        }
                                      : item
                                  )
                                )
                              }
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-0.5">مدت (سال)</label>
                            <SmartNumberInput
                              min={0}
                              value={tr.durationYears}
                              onNumberChange={num =>
                                setFormInternalTransfers(prev =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, durationYears: num } : item
                                  )
                                )
                              }
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 font-mono"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-600 mb-0.5">شرح مدت زمان</label>
                            <input
                              type="text"
                              value={tr.durationText}
                              onChange={e =>
                                setFormInternalTransfers(prev =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, durationText: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="مثلاً ۲ سال و ۴ ماه"
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-600 mb-0.5">علت جابه‌جایی</label>
                            <input
                              type="text"
                              value={tr.transferReason || ''}
                              onChange={e =>
                                setFormInternalTransfers(prev =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, transferReason: e.target.value } : item
                                  )
                                )
                              }
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5"
                            />
                          </div>
                          <div className="flex items-end pb-1">
                            <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-slate-700">
                              <input
                                type="checkbox"
                                checked={!!tr.isHardJobRole}
                                onChange={e =>
                                  setFormInternalTransfers(prev =>
                                    prev.map((item, i) =>
                                      i === idx ? { ...item, isHardJobRole: e.target.checked } : item
                                    )
                                  )
                                }
                                className="rounded text-amber-600"
                              />
                              <span>سخت و زیان‌آور</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* External Previous Jobs Outside Company */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-slate-700" />
                      <span>شغل‌های قبلی خارج از شرکت</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      سوابق شغلی فرد پیش از ورود به این شرکت به همراه عوامل زیان‌آور احتمالی
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addExternalJobRow}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>افزودن شغل قبلی خارج از شرکت</span>
                  </button>
                </div>

                {formExternalJobs.map((ex, idx) => (
                  <div
                    key={ex.id}
                    className="p-3 rounded-xl bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-2 items-end"
                  >
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-0.5">نام شرکت / کارفرمای قبلی</label>
                      <input
                        type="text"
                        value={ex.companyName}
                        onChange={e =>
                          setFormExternalJobs(prev =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, companyName: e.target.value } : item
                            )
                          )
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-0.5">عنوان شغل قبلی</label>
                      <input
                        type="text"
                        value={ex.jobTitle}
                        onChange={e =>
                          setFormExternalJobs(prev =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, jobTitle: e.target.value } : item
                            )
                          )
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-0.5">از سال / تا سال</label>
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={ex.fromYear}
                          onChange={e =>
                            setFormExternalJobs(prev =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, fromYear: e.target.value } : item
                              )
                            )
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-1.5 py-1.5 font-mono text-center"
                        />
                        <span>-</span>
                        <input
                          type="text"
                          value={ex.toYear}
                          onChange={e =>
                            setFormExternalJobs(prev =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, toYear: e.target.value } : item
                              )
                            )
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-1.5 py-1.5 font-mono text-center"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-0.5">مدت (سال)</label>
                      <SmartNumberInput
                        min={0}
                        value={ex.durationYears}
                        onNumberChange={num =>
                          setFormExternalJobs(prev =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    durationYears: num,
                                    durationText: `${toPersianDigits(num)} سال`
                                  }
                                : item
                            )
                          )
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        placeholder="عوامل زیان‌آور قبلی"
                        value={ex.hazardsSummary || ''}
                        onChange={e =>
                          setFormExternalJobs(prev =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, hazardsSummary: e.target.value } : item
                            )
                          )
                        }
                        className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFormExternalJobs(prev => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Hard & Hazardous Job Linkage */}
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formHardJob}
                      onChange={e => {
                        setFormHardJob(e.target.checked);
                        setFormRetirementTarget(e.target.checked ? '20' : '30');
                      }}
                      className="w-4 h-4 rounded text-amber-600"
                    />
                    <span className="font-bold text-slate-900">
                      مشمول قانون مشاغل سخت و زیان‌آور (مبنای خدمت ۲۰ ساله)
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setHardJobModalPresetEmp(null);
                      setShowHardJobModal(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>افزودن عنوان شغل سخت و زیان‌آور جدید</span>
                  </button>
                </div>

                {formHardJob && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">پرونده شغل سخت مرتبط</label>
                      <select
                        value={formLinkedHardJobId}
                        onChange={e => setFormLinkedHardJobId(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2"
                      >
                        <option value="">تطبیق خودکار بر اساس عنوان شغل...</option>
                        {hardJobs.map(h => (
                          <option key={h.id} value={h.id}>
                            {h.jobTitle} ({h.workshopName})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">سنوات مبنای بازنشستگی (سال)</label>
                      <SmartNumberInput
                        min={1}
                        max={50}
                        allowDecimal={false}
                        value={formRetirementTarget}
                        onTextChange={setFormRetirementTarget}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEmpModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  {editingEmpId ? 'ذخیره تغییرات پرونده' : 'ثبت پرسنل در سامانه'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Hard & Hazardous Job Modal */}
      {showHardJobModal && (
        <AddHardJobModal
          onClose={() => setShowHardJobModal(false)}
          preselectedEmployeeId={hardJobModalPresetEmp?.id}
          defaultJobTitle={hardJobModalPresetEmp?.jobTitle || formJobTitle}
          defaultDepartmentId={hardJobModalPresetEmp?.departmentId || formDepartmentId}
          defaultWorkshopName={hardJobModalPresetEmp?.departmentName || formDepartment}
          onCreated={created => {
            refreshData();
            setFormLinkedHardJobId(created.id);
            setFormHardJob(true);
            setShowHardJobModal(false);
            showToast(`شغل سخت و زیان‌آور «${created.jobTitle}» ثبت و با بخش مشاغل سخت همگام‌سازی شد.`);
          }}
        />
      )}

      {/* QR Code Worker Badge Modal */}
      {showQRModal && selectedEmp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-sm">کارت دیجیتال سلامت و ایمنی پرسنل</h4>
              <button
                type="button"
                onClick={() => setShowQRModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-center gap-3">
              <EmployeeAvatar
                src={selectedEmp.avatarUrl}
                firstName={selectedEmp.firstName}
                lastName={selectedEmp.lastName}
                sizeClass="w-12 h-12"
              />
              <div className="text-right">
                <div className="font-bold text-slate-900 text-xs">
                  {selectedEmp.firstName} {selectedEmp.lastName}
                </div>
                <div className="text-[11px] text-slate-500">{selectedEmp.jobTitle}</div>
              </div>
            </div>

            <div className="w-48 h-48 mx-auto bg-slate-900 rounded-2xl p-4 flex flex-col items-center justify-center text-white shadow-inner">
              <QrCode className="w-32 h-32 text-emerald-400" />
              <div className="text-[9px] font-mono mt-1 text-slate-400">{selectedEmp.qrCodeToken}</div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 text-[10px] text-slate-600 text-right space-y-1">
              <div>
                <strong>صلاحیت شغلی:</strong> دارای گواهی معتبر سلامت طب کار
              </div>
              <div>
                <strong>سابقه در شرکت:</strong> {toPersianDigits(selectedStats?.companyYears || 0)} سال · بیمه: {toPersianDigits(selectedStats?.insuranceYears || 0)} سال
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowQRModal(false)}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              بستن کارت
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
