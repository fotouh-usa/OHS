// ============================================================================
// MOD-CLINIC: On-site Industrial Clinic, Triage & Integrated Pharmacy Inventory
// مدیریت بهداری و درمانگاه صنعتی: پذیرش متصل به HR، خلاصه پرونده طب کار/استعلاجی/حوادث،
// کسر خودکار داروی مصرفی از انبار و مدیریت کامل افزودن دارو و تجهیزات پزشکی
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Droplets,
  HeartPulse,
  Link2,
  Lock,
  PackagePlus,
  Pill,
  Plus,
  Search,
  ShieldAlert,
  Stethoscope,
  Trash2,
  UserCheck,
  Wrench,
  X
} from 'lucide-react';
import { db } from '../../services/storage';
import {
  ClinicDrug,
  ClinicPrescribedItem,
  ClinicVisit,
  Employee,
  Incident,
  MedicalExamination,
  UserProfile
} from '../../types';
import { toPersianDigits } from '../../utils/persianDate';
import { SmartNumberInput } from '../common/SmartNumberInput';

interface ClinicViewProps {
  currentUser?: UserProfile;
}

const PHARMACY_CATEGORIES = [
  'مسکن و ضد درد',
  'محلول‌های استریل و سرم',
  'سوختگی و پوست',
  'شل‌کننده عضلانی',
  'الکترولیت و تنش حرارتی',
  'آنتی‌بیوتیک و ضدعفونت',
  'اورژانس قلبی و تنفسی',
  'تجهیزات احیای تنفسی',
  'پانسمان و ملزومات مصرفی',
  'تجهیزات معاینه و پایش',
  'چشمی و شستشو'
];

const PHARMACY_UNITS = ['قرص', 'کپسول', 'ویال', 'آمپول', 'بطری', 'تیوپ', 'ساشه', 'بسته', 'عدد', 'دستگاه'];

function daysUntilExpiry(isoDate: string): number {
  if (!isoDate) return 9999;
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) return 9999;
  return Math.ceil((target - Date.now()) / 86400000);
}

export const ClinicView: React.FC<ClinicViewProps> = ({ currentUser }) => {
  const activeUser = currentUser || db.getCurrentUser();
  const canAccessClinical = activeUser.canAccessMedicalData;

  const employees = useMemo<Employee[]>(() => db.getEmployees(), []);
  const medicalExams = useMemo<MedicalExamination[]>(() => db.getMedicalExams(), []);
  const incidents = useMemo<Incident[]>(() => db.getIncidents(), []);

  const [visits, setVisits] = useState<ClinicVisit[]>(() => db.getClinicVisits());
  const [drugs, setDrugs] = useState<ClinicDrug[]>(() => db.getClinicDrugs());
  const [activeTab, setActiveTab] = useState<'visits' | 'pharmacy'>('visits');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Modals
  const [showAddVisitModal, setShowAddVisitModal] = useState(false);
  const [showAddDrugModal, setShowAddDrugModal] = useState(false);

  // Pharmacy Filters
  const [pharmacySearch, setPharmacySearch] = useState('');
  const [pharmacyTypeFilter, setPharmacyTypeFilter] = useState<'all' | 'medication' | 'equipment'>('all');
  const [pharmacyCategoryFilter, setPharmacyCategoryFilter] = useState<string>('all');
  const [pharmacyStockFilter, setPharmacyStockFilter] = useState<'all' | 'low' | 'expiring'>('all');
  const [restockTargetId, setRestockTargetId] = useState<string | null>(null);
  const [restockAmount, setRestockAmount] = useState<number>(10);

  // ==========================================================================
  // NEW VISIT FORM STATE (HR FK + Physician Summary + Live Pharmacy Dispensing)
  // ==========================================================================
  const [empSearch, setEmpSearch] = useState('');
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || '');
  const [formComplaint, setFormComplaint] = useState('');
  const [formBp, setFormBp] = useState('120/80');
  const [formHr, setFormHr] = useState(78);
  const [formTemp, setFormTemp] = useState(36.8);
  const [formO2, setFormO2] = useState(98);
  const [formTriage, setFormTriage] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [formDiagnosis, setFormDiagnosis] = useState('');
  const [formTreatment, setFormTreatment] = useState('');
  const [formSickLeave, setFormSickLeave] = useState(0);
  const [formReferralHospital, setFormReferralHospital] = useState(false);

  // Dispensed Medications / Equipment Selection inside New Visit
  const [selectedDispenseDrugId, setSelectedDispenseDrugId] = useState<string>(() => drugs[0]?.id || '');
  const [dispenseQty, setDispenseQty] = useState<number>(1);
  const [dispenseDosage, setDispenseDosage] = useState<string>('مصرف در بهداری / طبق دستور پزشک');
  const [dispensedItems, setDispensedItems] = useState<ClinicPrescribedItem[]>([]);
  const [visitError, setVisitError] = useState<string | null>(null);

  // ==========================================================================
  // ADD NEW DRUG / EQUIPMENT FORM STATE
  // ==========================================================================
  const [newDrugType, setNewDrugType] = useState<'medication' | 'equipment'>('medication');
  const [newDrugName, setNewDrugName] = useState('');
  const [newDrugCode, setNewDrugCode] = useState('');
  const [newDrugCategory, setNewDrugCategory] = useState(PHARMACY_CATEGORIES[0]);
  const [newDrugDosageForm, setNewDrugDosageForm] = useState('');
  const [newDrugBatch, setNewDrugBatch] = useState('');
  const [newDrugManufacturer, setNewDrugManufacturer] = useState('');
  const [newDrugLocation, setNewDrugLocation] = useState('');
  const [newDrugUnit, setNewDrugUnit] = useState(PHARMACY_UNITS[0]);
  const [newDrugStock, setNewDrugStock] = useState<number>(20);
  const [newDrugMinThreshold, setNewDrugMinThreshold] = useState<number>(10);
  const [newDrugExpiry, setNewDrugExpiry] = useState<string>('2027-12-01');
  const [newDrugNotes, setNewDrugNotes] = useState('');

  // Derived HR Employee & Full Physician Health Summary
  const filteredEmployees = useMemo(() => {
    const q = empSearch.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      e =>
        `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) ||
        e.personalCode.toLowerCase().includes(q) ||
        e.nationalCode.toLowerCase().includes(q) ||
        e.departmentName.toLowerCase().includes(q)
    );
  }, [employees, empSearch]);

  const selectedEmployee = useMemo(
    () => employees.find(e => e.id === selectedEmpId) || employees[0],
    [employees, selectedEmpId]
  );

  const patientClinicalSummary = useMemo(() => {
    if (!selectedEmployee) return null;
    const fullName = `${selectedEmployee.firstName} ${selectedEmployee.lastName}`;
    const empExams = medicalExams
      .filter(ex => ex.employeeId === selectedEmployee.id || ex.employeeName === fullName)
      .sort((a, b) => (a.examDate < b.examDate ? 1 : -1));
    const latestExam = empExams[0] || null;

    const empVisits = visits.filter(
      v => v.employeeId === selectedEmployee.id || v.employeeName === fullName
    );

    // Sick leaves aggregated from MOH record + previous clinic visits
    const mohSickLeaves = empExams.flatMap(ex => ex.mohRecord?.sickLeaveHistory || []);
    const clinicSickLeaveDays = empVisits.reduce((sum, v) => sum + (v.sickLeaveDaysGranted || 0), 0);
    const mohSickLeaveDays = mohSickLeaves.reduce((sum, sl) => sum + (sl.days || 0), 0);
    const totalSickLeaveDays = clinicSickLeaveDays + mohSickLeaveDays;

    // Health-related incidents for this employee or their department
    const empIncidents = incidents.filter(inc => {
      const text = `${inc.title} ${inc.description} ${inc.affectedPersonName || ''}`.toLowerCase();
      return (
        text.includes(selectedEmployee.lastName.toLowerCase()) ||
        text.includes(fullName.toLowerCase()) ||
        inc.location.includes(selectedEmployee.departmentName.split(' ')[1] || '___')
      );
    });

    return {
      latestExam,
      empVisits,
      mohSickLeaves,
      totalSickLeaveDays,
      clinicSickLeaveDays,
      mohSickLeaveDays,
      empIncidents,
      rtwRecord: latestExam?.mohRecord?.rtwRecord
    };
  }, [selectedEmployee, medicalExams, visits, incidents]);

  // Pharmacy KPIs & Filtering
  const pharmacyStats = useMemo(() => {
    const lowStock = drugs.filter(d => d.stockCount <= d.minimumThreshold).length;
    const expiringSoon = drugs.filter(d => daysUntilExpiry(d.expiryDate) <= 90).length;
    const medCount = drugs.filter(d => (d.itemType || 'medication') === 'medication').length;
    const eqpCount = drugs.filter(d => d.itemType === 'equipment').length;
    return { lowStock, expiringSoon, medCount, eqpCount };
  }, [drugs]);

  const availableCategories = useMemo(
    () => Array.from(new Set(drugs.map(d => d.category))),
    [drugs]
  );

  const filteredDrugs = useMemo(() => {
    const q = pharmacySearch.trim().toLowerCase();
    return drugs.filter(d => {
      const itemType = d.itemType || 'medication';
      const matchesType = pharmacyTypeFilter === 'all' || itemType === pharmacyTypeFilter;
      const matchesCat = pharmacyCategoryFilter === 'all' || d.category === pharmacyCategoryFilter;
      const matchesStock =
        pharmacyStockFilter === 'all' ||
        (pharmacyStockFilter === 'low' && d.stockCount <= d.minimumThreshold) ||
        (pharmacyStockFilter === 'expiring' && daysUntilExpiry(d.expiryDate) <= 90);
      const matchesQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        (d.code || '').toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        (d.manufacturer || '').toLowerCase().includes(q) ||
        (d.storageLocation || '').toLowerCase().includes(q);
      return matchesType && matchesCat && matchesStock && matchesQ;
    });
  }, [drugs, pharmacySearch, pharmacyTypeFilter, pharmacyCategoryFilter, pharmacyStockFilter]);

  // Helper: remaining stock accounting for items already queued in the current visit form
  const getAvailableStockForModal = (drugId: string): number => {
    const drug = drugs.find(d => d.id === drugId);
    if (!drug) return 0;
    const alreadyQueued = dispensedItems
      .filter(i => i.drugId === drugId)
      .reduce((acc, i) => acc + i.count, 0);
    return Math.max(0, drug.stockCount - alreadyQueued);
  };

  const handleAddDispensedItem = () => {
    setVisitError(null);
    const drug = drugs.find(d => d.id === selectedDispenseDrugId);
    if (!drug) {
      setVisitError('لطفاً دارو یا تجهیز را از لیست موجودی داروخانه انتخاب کنید.');
      return;
    }
    const qty = Math.max(1, Math.floor(Number(dispenseQty) || 0));
    const available = getAvailableStockForModal(drug.id);
    if (qty > available) {
      setVisitError(
        `مقدار درخواستی (${toPersianDigits(qty)} ${drug.unit}) از موجودی فعلی «${drug.name}» (${toPersianDigits(available)} ${drug.unit}) بیشتر است.`
      );
      return;
    }

    setDispensedItems(prev => {
      const existingIdx = prev.findIndex(p => p.drugId === drug.id);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          count: updated[existingIdx].count + qty,
          dosage: dispenseDosage || updated[existingIdx].dosage
        };
        return updated;
      }
      return [
        ...prev,
        {
          drugId: drug.id,
          drugName: drug.name,
          itemType: drug.itemType || 'medication',
          unit: drug.unit,
          dosage: dispenseDosage || 'مصرف در بهداری',
          count: qty
        }
      ];
    });
    setDispenseQty(1);
  };

  const handleRemoveDispensedItem = (drugId?: string, idx?: number) => {
    setDispensedItems(prev => prev.filter((item, i) => (drugId ? item.drugId !== drugId : i !== idx)));
  };

  const handleSaveVisit = (e: React.FormEvent) => {
    e.preventDefault();
    setVisitError(null);
    if (!selectedEmployee) {
      setVisitError('انتخاب پرسنل از سامانه منابع انسانی (HR) الزامی است.');
      return;
    }
    if (!formComplaint.trim() || !formDiagnosis.trim()) {
      setVisitError('لطفاً شکایت اصلی و تشخیص بالینی را وارد نمایید.');
      return;
    }

    // Re-validate stock against live pharmacy inventory before committing
    for (const item of dispensedItems) {
      if (item.drugId) {
        const d = drugs.find(x => x.id === item.drugId);
        if (d && item.count > d.stockCount) {
          setVisitError(`موجودی «${d.name}» کافی نیست (موجود: ${toPersianDigits(d.stockCount)}).`);
          return;
        }
      }
    }

    const fullName = `${selectedEmployee.firstName} ${selectedEmployee.lastName}`;
    db.addClinicVisit({
      employeeId: selectedEmployee.id,
      employeeName: fullName,
      personalCode: selectedEmployee.personalCode,
      departmentName: selectedEmployee.departmentName,
      jobTitle: selectedEmployee.jobTitle,
      visitDate: new Date().toISOString().substring(0, 10),
      visitTime: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      chiefComplaint: formComplaint.trim(),
      vitalSigns: {
        bloodPressure: formBp.trim() || '120/80',
        heartRateBpm: Number(formHr),
        temperatureC: Number(formTemp),
        oxygenSaturationPct: Number(formO2)
      },
      triageLevel: formTriage,
      diagnosis: formDiagnosis.trim(),
      treatmentRendered: formTreatment.trim() || 'مراقبت اولیه و پایش علائم حیاتی در بهداری',
      prescribedDrugs: dispensedItems,
      sickLeaveDaysGranted: Number(formSickLeave),
      isReferralToHospital: formReferralHospital,
      attendingNurseOrDoctor: `${activeUser.name} (${activeUser.roleTitleFa})`
    });

    setVisits(db.getClinicVisits());
    setDrugs([...db.getClinicDrugs()]);
    setShowAddVisitModal(false);
    setFormComplaint('');
    setFormDiagnosis('');
    setFormTreatment('');
    setFormSickLeave(0);
    setFormReferralHospital(false);
    setDispensedItems([]);
    setStatusBanner(
      `پذیرش «${fullName}» ثبت شد${
        dispensedItems.length > 0
          ? ` و ${toPersianDigits(dispensedItems.length)} قلم داروی/تجهیز مصرفی به‌صورت خودکار از موجودی داروخانه کسر گردید.`
          : '.'
      }`
    );
  };

  const handleSaveNewDrug = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDrugName.trim()) return;
    db.addClinicDrug({
      name: newDrugName.trim(),
      itemType: newDrugType,
      code: newDrugCode.trim() || `${newDrugType === 'equipment' ? 'EQP' : 'MED'}-${Date.now().toString().slice(-4)}`,
      category: newDrugCategory,
      dosageForm: newDrugDosageForm.trim(),
      batchNumber: newDrugBatch.trim(),
      manufacturer: newDrugManufacturer.trim(),
      storageLocation: newDrugLocation.trim() || 'انبار اصلی بهداری',
      stockCount: Math.max(0, Number(newDrugStock) || 0),
      minimumThreshold: Math.max(0, Number(newDrugMinThreshold) || 0),
      expiryDate: newDrugExpiry,
      unit: newDrugUnit,
      notes: newDrugNotes.trim()
    });
    const freshDrugs = [...db.getClinicDrugs()];
    setDrugs(freshDrugs);
    if (!selectedDispenseDrugId && freshDrugs[0]) {
      setSelectedDispenseDrugId(freshDrugs[0].id);
    }
    setShowAddDrugModal(false);
    setNewDrugName('');
    setNewDrugCode('');
    setNewDrugDosageForm('');
    setNewDrugBatch('');
    setNewDrugManufacturer('');
    setNewDrugLocation('');
    setNewDrugNotes('');
    setStatusBanner(`قلم «${newDrugName.trim()}» با موفقیت به موجودی داروخانه و تجهیزات بهداری اضافه شد.`);
  };

  const handleConfirmRestock = (drugId: string) => {
    const updated = db.restockClinicDrug(drugId, restockAmount);
    if (updated) {
      setDrugs([...db.getClinicDrugs()]);
      setStatusBanner(
        `موجودی «${updated.name}» به مقدار +${toPersianDigits(restockAmount)} ${updated.unit} شارژ شد (موجودی جدید: ${toPersianDigits(updated.stockCount)} ${updated.unit}).`
      );
    }
    setRestockTargetId(null);
    setRestockAmount(10);
  };

  const openNewVisitModal = () => {
    setVisitError(null);
    setDispensedItems([]);
    const liveDrugs = db.getClinicDrugs();
    setDrugs([...liveDrugs]);
    const firstInStock = liveDrugs.find(d => d.stockCount > 0) || liveDrugs[0];
    if (firstInStock) setSelectedDispenseDrugId(firstInStock.id);
    setShowAddVisitModal(true);
  };

  return (
    <div className="space-y-5">
      {/* Header & KPI Strip */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                بهداری، درمانگاه صنعتی و مدیریت هوشمند داروخانه و تجهیزات
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                پذیرش متصل به منابع انسانی (HR)، نمایش خلاصه پرونده طب کار/استعلاجی/حوادث برای پزشک، کسر لحظه‌ای داروهای مصرفی و پایش نقطه سفارش
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('visits')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'visits' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                مراجعات و ویزیت‌ها ({toPersianDigits(visits.length)})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('pharmacy')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'pharmacy' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                داروخانه و تجهیزات ({toPersianDigits(drugs.length)})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAddDrugModal(true)}
              className="bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <PackagePlus className="w-4 h-4" />
              <span>افزودن دارو / تجهیز</span>
            </button>

            <button
              type="button"
              onClick={openNewVisitModal}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>پذیرش بیمار جدید</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[11px] text-slate-500 font-bold">کل مراجعات ثبت‌شده</div>
            <div className="text-xl font-black text-slate-900 mt-0.5">{toPersianDigits(visits.length)}</div>
          </div>
          <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200">
            <div className="text-[11px] text-teal-800 font-bold">اقلام داروخانه / تجهیزات</div>
            <div className="text-sm font-black text-teal-950 mt-1">
              {toPersianDigits(pharmacyStats.medCount)} دارو | {toPersianDigits(pharmacyStats.eqpCount)} تجهیز
            </div>
          </div>
          <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200">
            <div className="text-[11px] text-rose-700 font-bold">کسری / در نقطه سفارش</div>
            <div className="text-xl font-black text-rose-800 mt-0.5">{toPersianDigits(pharmacyStats.lowStock)} قلم</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
            <div className="text-[11px] text-amber-800 font-bold">نزدیک به انقضا (زیر ۹۰ روز)</div>
            <div className="text-xl font-black text-amber-900 mt-0.5">{toPersianDigits(pharmacyStats.expiringSoon)} قلم</div>
          </div>
        </div>

        {statusBanner && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs font-bold flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              {statusBanner}
            </span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-emerald-700 hover:text-emerald-950 text-[11px] cursor-pointer"
            >
              بستن
            </button>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: CLINIC VISITS LIST                                             */}
      {/* ===================================================================== */}
      {activeTab === 'visits' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visits.map(v => (
            <div key={v.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-start justify-between pb-3 border-b border-slate-100 gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-black text-xs shrink-0">
                    {v.employeeName.charAt(0)}
                  </div>
                  <div>
                    <div className="font-black text-slate-900 text-xs flex items-center gap-1.5">
                      <span>{v.employeeName}</span>
                      {v.personalCode && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {toPersianDigits(v.personalCode)}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {v.departmentName ? `${v.departmentName} • ` : ''}
                      {toPersianDigits(v.visitDate)} ساعت {toPersianDigits(v.visitTime)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      v.triageLevel <= 2
                        ? 'bg-rose-100 text-rose-800'
                        : v.triageLevel === 3
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    سطح تریاژ: {toPersianDigits(v.triageLevel)}
                  </span>
                  {v.isReferralToHospital && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-600 text-white">
                      اعزام به بیمارستان
                    </span>
                  )}
                </div>
              </div>

              {/* Vitals Bar */}
              <div className="grid grid-cols-4 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center text-xs">
                <div>
                  <div className="text-[10px] text-slate-400">فشار خون</div>
                  <div className="font-bold font-mono text-slate-800 mt-0.5">
                    {toPersianDigits(v.vitalSigns.bloodPressure)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">ضربان قلب</div>
                  <div className="font-bold font-mono text-slate-800 mt-0.5">
                    {toPersianDigits(v.vitalSigns.heartRateBpm)} bpm
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">دمای بدن</div>
                  <div className="font-bold font-mono text-slate-800 mt-0.5">
                    {toPersianDigits(v.vitalSigns.temperatureC)} °C
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">اکسیژن O2</div>
                  <div className="font-bold font-mono text-emerald-600 mt-0.5">
                    {toPersianDigits(v.vitalSigns.oxygenSaturationPct)}٪
                  </div>
                </div>
              </div>

              <div className="text-xs space-y-1.5">
                <div className="text-slate-700">
                  <strong>علت مراجعه:</strong> {v.chiefComplaint}
                </div>
                <div className="text-teal-950 bg-teal-50/70 p-2.5 rounded-xl border border-teal-100">
                  <strong>تشخیص و اقدام درمانی:</strong> {v.diagnosis} — {v.treatmentRendered}
                </div>
              </div>

              {/* Dispensed Medications & Remaining Stock */}
              {v.prescribedDrugs && v.prescribedDrugs.length > 0 && (
                <div className="p-2.5 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-1.5">
                  <div className="text-[11px] font-black text-indigo-900 flex items-center gap-1">
                    <Pill className="w-3.5 h-3.5 text-indigo-600" />
                    <span>داروها و ملزومات مصرف‌شده (کسرشده از داروخانه):</span>
                  </div>
                  <div className="space-y-1">
                    {v.prescribedDrugs.map((pd, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-2 text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-indigo-100"
                      >
                        <div>
                          <span className="font-bold text-slate-900">{pd.drugName}</span>
                          {pd.dosage && <span className="text-slate-500 mr-1.5">({pd.dosage})</span>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0 font-mono">
                          <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 font-bold">
                            مصرف: {toPersianDigits(pd.count)} {pd.unit || 'عدد'}
                          </span>
                          {typeof pd.remainingStockAfter === 'number' && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">
                              مانده انبار: {toPersianDigits(pd.remainingStockAfter)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <span>مسئول پذیرش/ویزیت: {v.attendingNurseOrDoctor}</span>
                {v.sickLeaveDaysGranted > 0 && (
                  <span className="font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                    {toPersianDigits(v.sickLeaveDaysGranted)} روز استعلاجی
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* =================================================================== */
        /* TAB 2: PHARMACY & MEDICAL EQUIPMENT INVENTORY                       */
        /* =================================================================== */
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-black text-slate-900 text-sm">
                موجودی لحظه‌ای داروخانه و تجهیزات پزشکی بهداری
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                پایش دسته‌بندی دارو و تجهیزات، موجودی باقی‌مانده، تاریخ انقضا و حداقل نقطه سفارش (Reorder Point)
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddDrugModal(true)}
              className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold flex items-center gap-1.5 self-start cursor-pointer"
            >
              <PackagePlus className="w-4 h-4" />
              <span>افزودن قلم دارو یا تجهیز جدید</span>
            </button>
          </div>

          {/* Search & Category / Type / Alert Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                value={pharmacySearch}
                onChange={e => setPharmacySearch(e.target.value)}
                placeholder="جستجو نام، کد، دسته‌بندی، محل نگهداری..."
                className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <select
              value={pharmacyTypeFilter}
              onChange={e => setPharmacyTypeFilter(e.target.value as 'all' | 'medication' | 'equipment')}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-700"
            >
              <option value="all">همه انواع (دارو + تجهیزات)</option>
              <option value="medication">فقط داروها</option>
              <option value="equipment">فقط تجهیزات و ملزومات پزشکی</option>
            </select>

            <select
              value={pharmacyCategoryFilter}
              onChange={e => setPharmacyCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-700"
            >
              <option value="all">همه دسته‌بندی‌ها</option>
              {availableCategories.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={pharmacyStockFilter}
              onChange={e => setPharmacyStockFilter(e.target.value as 'all' | 'low' | 'expiring')}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-700"
            >
              <option value="all">همه وضعیت‌های انبار</option>
              <option value="low">فقط کسری / در نقطه سفارش</option>
              <option value="expiring">فقط نزدیک به انقضا (زیر ۹۰ روز)</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">نام دارو / تجهیز و مشخصات</th>
                  <th className="p-3">نوع و دسته‌بندی</th>
                  <th className="p-3">موجودی باقی‌مانده</th>
                  <th className="p-3">حداقل نقطه سفارش</th>
                  <th className="p-3">تاریخ انقضا</th>
                  <th className="p-3">محل نگهداری / سازنده</th>
                  <th className="p-3">وضعیت انبار</th>
                  <th className="p-3">شارژ موجودی</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDrugs.map(drug => {
                  const isLow = drug.stockCount <= drug.minimumThreshold;
                  const isOut = drug.stockCount === 0;
                  const expDays = daysUntilExpiry(drug.expiryDate);
                  const isExpired = expDays < 0;
                  const isExpiringSoon = !isExpired && expDays <= 90;
                  const isEquip = drug.itemType === 'equipment';
                  const ratioPct = Math.min(
                    100,
                    Math.round((drug.stockCount / Math.max(1, drug.minimumThreshold * 2)) * 100)
                  );

                  return (
                    <tr key={drug.id} className="hover:bg-slate-50/70 align-top">
                      <td className="p-3">
                        <div className="font-black text-slate-900">{drug.name}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 flex flex-wrap gap-x-2">
                          {drug.code && <span className="font-mono text-teal-700">{drug.code}</span>}
                          {drug.dosageForm && <span>• {drug.dosageForm}</span>}
                          {drug.batchNumber && <span className="font-mono">• سری: {drug.batchNumber}</span>}
                        </div>
                      </td>
                      <td className="p-3 space-y-1">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                            isEquip
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-teal-100 text-teal-800'
                          }`}
                        >
                          {isEquip ? <Wrench className="w-3 h-3" /> : <Pill className="w-3 h-3" />}
                          {isEquip ? 'تجهیز / ملزومات' : 'دارو'}
                        </span>
                        <div className="text-slate-700 font-medium">{drug.category}</div>
                      </td>
                      <td className="p-3">
                        <div
                          className={`font-mono font-black text-sm ${
                            isOut ? 'text-rose-700' : isLow ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {toPersianDigits(drug.stockCount)} {drug.unit}
                        </div>
                        <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1">
                          <div
                            className={`h-full rounded-full ${
                              isOut ? 'bg-rose-600' : isLow ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${ratioPct}%` }}
                          />
                        </div>
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-600">
                        {toPersianDigits(drug.minimumThreshold)} {drug.unit}
                      </td>
                      <td className="p-3">
                        <div className="font-mono font-bold text-slate-800">{toPersianDigits(drug.expiryDate)}</div>
                        {isExpired ? (
                          <span className="text-[10px] font-bold text-rose-700">منقضی شده!</span>
                        ) : isExpiringSoon ? (
                          <span className="text-[10px] font-bold text-amber-700">
                            {toPersianDigits(expDays)} روز باقی‌مانده
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">معتبر</span>
                        )}
                      </td>
                      <td className="p-3 text-[11px] text-slate-600">
                        <div className="font-bold text-slate-800">{drug.storageLocation || 'انبار بهداری'}</div>
                        <div className="text-slate-500">{drug.manufacturer || '—'}</div>
                      </td>
                      <td className="p-3">
                        {isExpired ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">
                            <AlertOctagon className="w-3 h-3" />
                            منقضی — قرنطینه
                          </span>
                        ) : isOut ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">
                            <AlertTriangle className="w-3 h-3" />
                            اتمام موجودی
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                            <AlertTriangle className="w-3 h-3" />
                            نقطه سفارش فوری
                          </span>
                        ) : isExpiringSoon ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                            <Calendar className="w-3 h-3" />
                            نزدیک انقضا
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3 h-3" />
                            موجودی کافی
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        {restockTargetId === drug.id ? (
                          <div className="flex items-center gap-1">
                            <SmartNumberInput
                              allowDecimal={false}
                              min={1}
                              value={restockAmount}
                              onNumberChange={setRestockAmount}
                              className="w-16 bg-white border border-teal-400 rounded-lg px-1.5 py-1 text-center font-bold"
                            />
                            <button
                              type="button"
                              onClick={() => handleConfirmRestock(drug.id)}
                              className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] cursor-pointer"
                            >
                              ثبت
                            </button>
                            <button
                              type="button"
                              onClick={() => setRestockTargetId(null)}
                              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setRestockTargetId(drug.id);
                              setRestockAmount(Math.max(10, drug.minimumThreshold));
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 text-slate-700 font-bold text-[10px] whitespace-nowrap cursor-pointer"
                          >
                            + شارژ انبار
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: ADD NEW PATIENT VISIT (HR FK + OHM/SICK/INCIDENT SUMMARY +   */}
      {/* LIVE PHARMACY DISPENSING & STOCK DEDUCTION)                           */}
      {/* ===================================================================== */}
      {showAddVisitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 max-h-[93vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 bg-gradient-to-l from-slate-900 via-slate-800 to-teal-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Stethoscope className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-black">
                    پذیرش بیمار جدید، خلاصه سوابق سلامت فرد و کسر داروی مصرفی از داروخانه
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    انتخاب هویت پرسنل از منابع انسانی (HR) + نمایش خلاصه پرونده طب کار، استعلاجی و حوادث سلامت
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddVisitModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVisit} className="p-5 overflow-y-auto space-y-5 text-xs">
              {/* STEP 1: HR EMPLOYEE SELECTOR */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="font-black text-slate-900 flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-emerald-600" />
                    <span>۱. انتخاب پرسنل مراجعه‌کننده از منابع انسانی (HR):</span>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2" />
                    <input
                      type="text"
                      value={empSearch}
                      onChange={e => setEmpSearch(e.target.value)}
                      placeholder="جستجو نام / کد پرسنلی / کد ملی..."
                      className="w-full pr-8 pl-2 py-1.5 text-[11px] bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">پرسنل ثبت‌شده در HR</label>
                    <select
                      value={selectedEmpId}
                      onChange={e => setSelectedEmpId(e.target.value)}
                      required
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-900"
                    >
                      {filteredEmployees.map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.firstName} {emp.lastName} — کد {emp.personalCode} ({emp.departmentName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">سطح تریاژ اورژانس (ESI)</label>
                    <select
                      value={formTriage}
                      onChange={e => setFormTriage(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900 font-bold"
                    >
                      <option value={1}>سطح ۱: احیا فوری (Resuscitation)</option>
                      <option value={2}>سطح ۲: اضطراری شدید (Emergent)</option>
                      <option value={3}>سطح ۳: فوری (Urgent)</option>
                      <option value={4}>سطح ۴: نیمه‌فوری (Semi-Urgent)</option>
                      <option value={5}>سطح ۵: غیرفوری / سرپایی (Non-Urgent)</option>
                    </select>
                  </div>
                </div>

                {selectedEmployee && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 p-2.5 rounded-xl bg-white border border-slate-200 text-[11px]">
                    <span className="font-black text-slate-900 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {selectedEmployee.firstName} {selectedEmployee.lastName}
                    </span>
                    <span className="text-slate-600">کد پرسنلی: <strong className="font-mono">{toPersianDigits(selectedEmployee.personalCode)}</strong></span>
                    <span className="text-slate-600">کد ملی: <strong className="font-mono">{toPersianDigits(selectedEmployee.nationalCode)}</strong></span>
                    <span className="text-slate-600">سمت: <strong>{selectedEmployee.jobTitle}</strong></span>
                    <span className="text-rose-700 font-bold flex items-center gap-0.5">
                      <Droplets className="w-3 h-3" />
                      گروه خونی: {selectedEmployee.bloodGroup}
                    </span>
                  </div>
                )}
              </div>

              {/* STEP 2: PHYSICIAN BRIEFING — OHM DOSSIER + SICK LEAVES + HEALTH INCIDENTS */}
              {selectedEmployee && patientClinicalSummary && (
                <div className="p-4 rounded-2xl bg-gradient-to-l from-teal-50/80 to-sky-50/70 border border-teal-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-black text-teal-950 flex items-center gap-1.5">
                      <ClipboardList className="w-4 h-4 text-teal-700" />
                      <span>خلاصه پرونده سلامت، طب کار، استعلاجی‌ها و حوادث فرد (ویژه پزشک/پرستار)</span>
                    </div>
                    {!canAccessClinical && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                        <Lock className="w-3 h-3" />
                        محدودیت محرمانگی بالینی
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Column 1: OHM Dossier Summary */}
                    <div className="p-3 rounded-xl bg-white border border-teal-200/80 space-y-1.5">
                      <div className="font-black text-[11px] text-teal-900 flex items-center gap-1">
                        <HeartPulse className="w-3.5 h-3.5 text-teal-600" />
                        <span>خلاصه پرونده طب کار</span>
                      </div>
                      {patientClinicalSummary.latestExam ? (
                        <div className="space-y-1 text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">تناسب شغلی:</span>
                            <span
                              className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                patientClinicalSummary.latestExam.fitnessVerdict === 'fit'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : patientClinicalSummary.latestExam.fitnessVerdict === 'fit_with_restriction'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {patientClinicalSummary.latestExam.fitnessVerdict === 'fit'
                                ? 'بلامانع'
                                : patientClinicalSummary.latestExam.fitnessVerdict === 'fit_with_restriction'
                                ? 'مشروط'
                                : 'عدم تناسب'}
                            </span>
                          </div>
                          <div className="text-slate-600 font-mono text-[10px]">
                            آخرین معاینه: {toPersianDigits(patientClinicalSummary.latestExam.examDate)}
                          </div>
                          {patientClinicalSummary.latestExam.workRestrictions.length > 0 && (
                            <div className="p-1.5 rounded bg-amber-50 text-amber-950 text-[10px] leading-relaxed">
                              <strong>محدودیت شغلی:</strong> {patientClinicalSummary.latestExam.workRestrictions[0]}
                            </div>
                          )}
                          {canAccessClinical && (
                            <div className="text-[10px] text-slate-700 leading-relaxed pt-1 border-t border-slate-100">
                              <strong>یافته بالینی:</strong> {patientClinicalSummary.latestExam.clinicalFindings}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-500">
                          پرونده طب کار برای این فرد ثبت نشده است (وضعیت HR:{' '}
                          {selectedEmployee.medicalRestrictionsSummary || 'عادی'}).
                        </div>
                      )}
                    </div>

                    {/* Column 2: Sick Leaves & RTW */}
                    <div className="p-3 rounded-xl bg-white border border-sky-200/80 space-y-1.5">
                      <div className="font-black text-[11px] text-sky-900 flex items-center gap-1">
                        <CalendarClock className="w-3.5 h-3.5 text-sky-600" />
                        <span>سوابق استعلاجی و RTW</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-600">مجموع روزهای استعلاجی:</span>
                        <span className="font-mono font-black text-sky-900 bg-sky-100 px-2 py-0.5 rounded">
                          {toPersianDigits(patientClinicalSummary.totalSickLeaveDays)} روز
                        </span>
                      </div>
                      {patientClinicalSummary.rtwRecord?.isRtwCase && (
                        <div className="p-1.5 rounded bg-sky-50 text-sky-950 text-[10px]">
                          <strong>پرونده بازگشت به کار (RTW):</strong> {toPersianDigits(patientClinicalSummary.rtwRecord.lostDays)} روز غیبت —{' '}
                          {patientClinicalSummary.rtwRecord.gradualReturnPlan || 'بازگشت با نظارت پزشک'}
                        </div>
                      )}
                      {patientClinicalSummary.mohSickLeaves.length > 0 ? (
                        <ul className="space-y-1 text-[10px] text-slate-700">
                          {patientClinicalSummary.mohSickLeaves.slice(0, 2).map(sl => (
                            <li key={sl.id} className="truncate">
                              • {toPersianDigits(sl.fromDate)} ({toPersianDigits(sl.days)} روز): {sl.reasonCategory}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-[10px] text-slate-500">
                          استعلاجی ثبت‌شده در بهداری: {toPersianDigits(patientClinicalSummary.clinicSickLeaveDays)} روز | مراجعات قبلی بهداری:{' '}
                          {toPersianDigits(patientClinicalSummary.empVisits.length)} نوبت
                        </div>
                      )}
                    </div>

                    {/* Column 3: Health & Safety Incidents */}
                    <div className="p-3 rounded-xl bg-white border border-rose-200/80 space-y-1.5">
                      <div className="font-black text-[11px] text-rose-900 flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                        <span>حوادث و آسیب‌های مرتبط با سلامت</span>
                      </div>
                      {patientClinicalSummary.empIncidents.length > 0 ? (
                        <ul className="space-y-1.5 text-[10px]">
                          {patientClinicalSummary.empIncidents.slice(0, 2).map(inc => (
                            <li key={inc.id} className="p-1.5 rounded bg-rose-50/70 border border-rose-100 text-rose-950">
                              <div className="font-bold truncate">{inc.title}</div>
                              <div className="text-rose-700 font-mono">
                                {toPersianDigits(inc.occurredDate)} | روزهای تلف‌شده: {toPersianDigits(inc.lostWorkDays)}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-[11px] text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg">
                          هیچ حادثه شغلی منجر به آسیب برای این فرد ثبت نشده است.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: VITALS & CLINICAL ASSESSMENT */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="font-black text-slate-900 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-rose-600" />
                  <span>۲. ثبت علائم حیاتی و ارزیابی بالینی (Vital Signs & Clinical Notes)</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">فشار خون (mmHg)</label>
                    <input
                      type="text"
                      value={formBp}
                      onChange={e => setFormBp(e.target.value)}
                      placeholder="120/80"
                      className="w-full text-center bg-white border border-slate-300 rounded-xl p-2 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">ضربان قلب (BPM)</label>
                    <SmartNumberInput
                      allowDecimal={false}
                      value={formHr}
                      onNumberChange={setFormHr}
                      className="w-full text-center bg-white border border-slate-300 rounded-xl p-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">دمای بدن (°C)</label>
                    <SmartNumberInput
                      value={formTemp}
                      onNumberChange={setFormTemp}
                      className="w-full text-center bg-white border border-slate-300 rounded-xl p-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">اکسیژن خون (%)</label>
                    <SmartNumberInput
                      allowDecimal={false}
                      value={formO2}
                      onNumberChange={setFormO2}
                      className="w-full text-center bg-white border border-slate-300 rounded-xl p-2 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">شکایت اصلی بیمار (Chief Complaint) *</label>
                    <input
                      type="text"
                      value={formComplaint}
                      onChange={e => setFormComplaint(e.target.value)}
                      placeholder="مثلاً: سردرد، سرگیجه یا بریدگی سطحی انگشت"
                      required
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">تشخیص بالینی پرستار / پزشک *</label>
                    <input
                      type="text"
                      value={formDiagnosis}
                      onChange={e => setFormDiagnosis(e.target.value)}
                      placeholder="مثلاً: خستگی حرارتی خفیف / اسپاسم عضلانی"
                      required
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">اقدامات درمانی و مراقبت انجام‌شده</label>
                  <textarea
                    value={formTreatment}
                    onChange={e => setFormTreatment(e.target.value)}
                    rows={2}
                    placeholder="استراحت، پانسمان استریل، تزریق، خنک‌سازی و پایش مجدد..."
                    className="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900"
                  />
                </div>
              </div>

              {/* STEP 4: DISPENSE MEDICATIONS / EQUIPMENT FROM LIVE PHARMACY */}
              <div className="p-4 bg-indigo-50/50 border border-indigo-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-black text-indigo-950 flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-indigo-600" />
                    <span>۳. ثبت داروها و تجهیزات مصرفی برای بیمار (واکشی از موجودی زنده داروخانه و کسر خودکار)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                  <div className="sm:col-span-5">
                    <label className="block text-indigo-900 font-bold mb-1">انتخاب از داروهای موجود در داروخانه</label>
                    <select
                      value={selectedDispenseDrugId}
                      onChange={e => setSelectedDispenseDrugId(e.target.value)}
                      className="w-full bg-white border border-indigo-300 rounded-xl p-2 font-bold text-slate-900"
                    >
                      {drugs.map(d => {
                        const avail = getAvailableStockForModal(d.id);
                        return (
                          <option key={d.id} value={d.id} disabled={avail <= 0}>
                            {d.name} — موجودی: {toPersianDigits(avail)} {d.unit} ({d.category})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-indigo-900 font-bold mb-1">مقدار مصرفی</label>
                    <SmartNumberInput
                      allowDecimal={false}
                      min={1}
                      value={dispenseQty}
                      onNumberChange={setDispenseQty}
                      className="w-full text-center bg-white border border-indigo-300 rounded-xl p-2 font-bold"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-indigo-900 font-bold mb-1">دوزاژ / نحوه مصرف</label>
                    <input
                      type="text"
                      value={dispenseDosage}
                      onChange={e => setDispenseDosage(e.target.value)}
                      placeholder="هر ۸ ساعت / تک‌دوز"
                      className="w-full bg-white border border-indigo-300 rounded-xl p-2"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleAddDispensedItem}
                      className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>افزودن</span>
                    </button>
                  </div>
                </div>

                {/* Queued Dispensed Items with Live Remaining Stock Preview */}
                {dispensedItems.length > 0 ? (
                  <div className="space-y-1.5 pt-1">
                    {dispensedItems.map((item, idx) => {
                      const liveDrug = drugs.find(d => d.id === item.drugId);
                      const stockBefore = liveDrug?.stockCount ?? 0;
                      const stockAfter = Math.max(0, stockBefore - item.count);
                      return (
                        <div
                          key={`${item.drugId}-${idx}`}
                          className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-indigo-200"
                        >
                          <div>
                            <span className="font-black text-slate-900">{item.drugName}</span>
                            <span className="text-slate-500 mr-2">({item.dosage})</span>
                          </div>
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              موجودی فعلی: {toPersianDigits(stockBefore)}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">
                              کسر مصرفی: -{toPersianDigits(item.count)} {item.unit}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                              باقی‌مانده پس از ثبت: {toPersianDigits(stockAfter)} {item.unit}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveDispensedItem(item.drugId, idx)}
                              className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-[11px] text-indigo-700">
                    در صورت مصرف دارو یا تجهیزات (مانند سرم، مسکن، باند پانسمان یا سرنگ)، آن را از لیست بالا انتخاب و اضافه کنید تا به‌صورت خودکار از آمار داروخانه کسر شود.
                  </div>
                )}
              </div>

              {/* Sick Leave & Hospital Referral */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-3">
                  <label className="text-slate-700 font-bold">مدت استراحت / گواهی استعلاجی (روز):</label>
                  <SmartNumberInput
                    allowDecimal={false}
                    min={0}
                    max={30}
                    value={formSickLeave}
                    onNumberChange={setFormSickLeave}
                    className="w-20 bg-white border border-slate-300 rounded-lg p-1.5 font-bold text-center"
                  />
                </div>
                <label className="flex items-center gap-2 font-bold text-rose-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formReferralHospital}
                    onChange={e => setFormReferralHospital(e.target.checked)}
                    className="accent-rose-600 w-4 h-4"
                  />
                  <span>نیازمند اعزام فوری به مرکز درمانی / بیمارستان</span>
                </label>
              </div>

              {visitError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{visitError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddVisitModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black shadow-sm cursor-pointer"
                >
                  ثبت پذیرش و کسر خودکار از داروخانه
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: ADD NEW MEDICATION OR MEDICAL EQUIPMENT                      */}
      {/* ===================================================================== */}
      {showAddDrugModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-teal-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PackagePlus className="w-5 h-5 text-emerald-300" />
                <div>
                  <h3 className="text-sm font-black">افزودن دارو یا تجهیزات جدید به انبار بهداری</h3>
                  <p className="text-[11px] text-teal-200">ثبت کامل مشخصات، دسته‌بندی، تاریخ انقضا و حداقل نقطه سفارش</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddDrugModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-teal-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewDrug} className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Type Toggle */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewDrugType('medication')}
                  className={`py-2.5 rounded-xl font-black border flex items-center justify-center gap-1.5 cursor-pointer ${
                    newDrugType === 'medication'
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <Pill className="w-4 h-4" />
                  <span>دارو (Medication)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewDrugType('equipment')}
                  className={`py-2.5 rounded-xl font-black border flex items-center justify-center gap-1.5 cursor-pointer ${
                    newDrugType === 'equipment'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <Wrench className="w-4 h-4" />
                  <span>تجهیزات و ملزومات پزشکی (Equipment)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نام دارو یا تجهیز *</label>
                  <input
                    type="text"
                    required
                    value={newDrugName}
                    onChange={e => setNewDrugName(e.target.value)}
                    placeholder={newDrugType === 'medication' ? 'مثلاً: قرص ایبوپروفن ۴۰۰ میلی‌گرم' : 'مثلاً: پالس اکسیمتر انگشتی / باند کشی ۱۰ سانتی'}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">دسته‌بندی درمانی / تجهیزاتی *</label>
                  <select
                    value={newDrugCategory}
                    onChange={e => setNewDrugCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-bold"
                  >
                    {PHARMACY_CATEGORIES.map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">کد کالا / کد ژنریک</label>
                  <input
                    type="text"
                    value={newDrugCode}
                    onChange={e => setNewDrugCode(e.target.value)}
                    placeholder="مثلاً: MED-IBU400"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">شکل دارویی / مشخصات فنی تجهیز</label>
                  <input
                    type="text"
                    value={newDrugDosageForm}
                    onChange={e => setNewDrugDosageForm(e.target.value)}
                    placeholder="مثلاً: قرص روکش‌دار ۴۰۰mg / سرنگ استریل"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">موجودی اولیه *</label>
                  <SmartNumberInput
                    allowDecimal={false}
                    min={0}
                    value={newDrugStock}
                    onNumberChange={setNewDrugStock}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2 text-center font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">حداقل نقطه سفارش *</label>
                  <SmartNumberInput
                    allowDecimal={false}
                    min={0}
                    value={newDrugMinThreshold}
                    onNumberChange={setNewDrugMinThreshold}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2 text-center font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">واحد شمارش *</label>
                  <select
                    value={newDrugUnit}
                    onChange={e => setNewDrugUnit(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold"
                  >
                    {PHARMACY_UNITS.map(u => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تاریخ انقضا *</label>
                  <input
                    type="date"
                    required
                    value={newDrugExpiry}
                    onChange={e => setNewDrugExpiry(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">شماره سری ساخت (Batch)</label>
                  <input
                    type="text"
                    value={newDrugBatch}
                    onChange={e => setNewDrugBatch(e.target.value)}
                    placeholder="BN-1405-900"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">شرکت سازنده / تأمین‌کننده</label>
                  <input
                    type="text"
                    value={newDrugManufacturer}
                    onChange={e => setNewDrugManufacturer(e.target.value)}
                    placeholder="نام شرکت داروسازی / تجهیزات"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">محل نگهداری در بهداری</label>
                  <input
                    type="text"
                    value={newDrugLocation}
                    onChange={e => setNewDrugLocation(e.target.value)}
                    placeholder="قفسه A1 / یخچال دارویی / ترالی احیا"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">توضیحات و شرایط نگهداری</label>
                <input
                  type="text"
                  value={newDrugNotes}
                  onChange={e => setNewDrugNotes(e.target.value)}
                  placeholder="شرایط دمایی، هشدار مصرف یا کالیبراسیون تجهیز..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddDrugModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-white font-black shadow-sm cursor-pointer"
                >
                  ثبت در موجودی داروخانه و تجهیزات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
