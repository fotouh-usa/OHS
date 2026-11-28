// ============================================================================
// MOD-EQUIP: Equipment Safety, Asset Management & Live Barcode Dossier
// ایمنی تجهیزات، ماشین‌آلات، کپسول‌ها و شناسنامه زنده بارکد (چک‌لیست، نقص، خرابی و اصلاح)
// ============================================================================

import React, { useState } from 'react';
import {
  CheckCircle2,
  Plus,
  Search,
  Wrench
} from 'lucide-react';
import { db } from '../../services/storage';
import { CAPANavIntent, SafetyEquipment } from '../../types';
import { toPersianDigits } from '../../utils/persianDate';
import { EquipmentBarcodeCard } from '../common/EquipmentBarcodeCard';
import { SourceCapaLinkBadge } from '../common/SourceCapaLinkBadge';

interface EquipmentSafetyViewProps {
  onNavigate?: (moduleKey: string) => void;
  onOpenCapa?: (intent: CAPANavIntent) => void;
}

export const EquipmentSafetyView: React.FC<EquipmentSafetyViewProps> = ({ onNavigate, onOpenCapa }) => {
  const sites = db.getSites();
  const departments = db.getDepartments();

  const [equipment, setEquipment] = useState<SafetyEquipment[]>(db.getEquipment());
  const [selectedEq, setSelectedEq] = useState<SafetyEquipment | null>(equipment[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [formCode, setFormCode] = useState(`EQ-${101 + equipment.length}`);
  const [formBarcode, setFormBarcode] = useState(`OHS-BC-EQ-${101 + equipment.length}`);
  const [formType, setFormType] = useState<SafetyEquipment['type']>('fire_extinguisher');
  const [formTypeName, setFormTypeName] = useState('کپسول دی‌اکسید کربن CO2 شش کیلویی');
  const [formBrand, setFormBrand] = useState('آذر آتش سپهر');
  const [formSiteId, setFormSiteId] = useState(sites[0]?.id || '');
  const [formDeptId, setFormDeptId] = useState(departments[0]?.id || '');
  const [formLocation, setFormLocation] = useState('سالن نورد - تابلو برق اصلی شماره ۳');
  const [formPerson, setFormPerson] = useState('مهندس اکبری');

  const refreshList = (focusId?: string) => {
    const fresh = [...db.getEquipment()];
    setEquipment(fresh);
    const targetId = focusId || selectedEq?.id;
    if (targetId) {
      const found = fresh.find(e => e.id === targetId);
      setSelectedEq(found || fresh[0] || null);
    } else {
      setSelectedEq(fresh[0] || null);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const siteObj = sites.find(s => s.id === formSiteId);
    const deptObj = departments.find(d => d.id === formDeptId);

    const newEq = db.addEquipment({
      code: formCode.trim(),
      barcodeCode: formBarcode.trim() || `OHS-BC-${formCode.trim()}`,
      type: formType,
      typeNameFa: formTypeName.trim(),
      brand: formBrand.trim(),
      location: formLocation.trim(),
      workshopId: deptObj?.id || 'ws_melt',
      siteId: siteObj?.id,
      siteName: siteObj?.name,
      departmentId: deptObj?.id,
      departmentName: deptObj?.name,
      installationDate: new Date().toLocaleDateString('fa-IR'),
      lastInspectionDate: new Date().toLocaleDateString('fa-IR'),
      nextInspectionDue: '۱۴۰۵/۱۰/۱۰',
      certificateExpiryDate: '۱۴۰۶/۰۸/۱۰',
      status: 'operational',
      assignedPerson: formPerson.trim()
    });

    refreshList(newEq.id);
    setShowAddModal(false);
  };

  const filteredEquipment = equipment.filter(eq => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      eq.code.toLowerCase().includes(q) ||
      (eq.barcodeCode || '').toLowerCase().includes(q) ||
      eq.typeNameFa.toLowerCase().includes(q) ||
      eq.location.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">ایمنی تجهیزات، ماشین‌آلات و بارکد دارایی‌ها</h2>
            <p className="text-xs text-slate-500">
              همگام‌سازی خودکار با بخش ساختار شرکت و چک‌لیست‌ها: ثبت کلیه نواقص، خرابی‌ها و اقدامات اصلاحی روی بارکد اختصاصی هر تجهیز
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('mod-ins')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer whitespace-nowrap"
            >
              تکمیل چک‌لیست تجهیزات
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const nextCode = `EQ-${101 + equipment.length}`;
              setFormCode(nextCode);
              setFormBarcode(`OHS-BC-${nextCode}`);
              setShowAddModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت تجهیز و بارکد جدید</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Equipment List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col max-h-[760px]">
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجوی کد، بارکد، نوع، موقعیت..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredEquipment.map(eq => {
              const isSelected = selectedEq?.id === eq.id;
              return (
                <div
                  key={eq.id}
                  onClick={() => setSelectedEq(eq)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-50/70 border-amber-500 shadow-xs'
                      : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-xs">
                    <span className="font-mono text-slate-900">{eq.code}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        eq.status === 'operational'
                          ? 'bg-emerald-100 text-emerald-800'
                          : eq.status === 'needs_service'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {eq.status === 'operational'
                        ? 'عملیاتی'
                        : eq.status === 'needs_service'
                        ? 'نیازمند سرویس'
                        : 'خارج از سرویس'}
                    </span>
                  </div>
                  <div className="font-semibold text-slate-800 text-xs mt-1 truncate">{eq.typeNameFa}</div>
                  <div className="font-mono text-[10px] text-indigo-700 mt-0.5">
                    {eq.barcodeCode || `OHS-BC-${eq.code}`}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">{eq.location}</div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 pt-1 border-t border-slate-200/60 tabular-nums">
                    <span>نواقص فعال: <strong className="text-rose-600">{toPersianDigits(eq.activeDefectsCount ?? 0)}</strong></span>
                    <span>بازرسی بعدی: {toPersianDigits(eq.nextInspectionDue)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Equipment Dossier + Live Barcode Card */}
        {selectedEq ? (
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-400 text-[10px] block">آخرین بازرسی فنی:</span>
                  <span className="font-bold text-slate-800 font-mono mt-0.5 block">{toPersianDigits(selectedEq.lastInspectionDate)}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-400 text-[10px] block">بازرسی دوره‌ای بعدی:</span>
                  <span className="font-bold text-amber-700 font-mono mt-0.5 block">{toPersianDigits(selectedEq.nextInspectionDue)}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-400 text-[10px] block">انقضای گواهینامه:</span>
                  <span className="font-bold text-emerald-700 font-mono mt-0.5 block">{toPersianDigits(selectedEq.certificateExpiryDate)}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-400 text-[10px] block">مسئول فنی تجهیز:</span>
                  <span className="font-bold text-slate-900 mt-0.5 block truncate">{selectedEq.assignedPerson}</span>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-600">
                  پیگیری اقدام اصلاحی (CAPA) متصل به این تجهیز:
                </span>
                <SourceCapaLinkBadge
                  sourceType="equipment"
                  sourceRecordId={selectedEq.id}
                  onOpenCapa={onOpenCapa}
                />
              </div>
            </div>

            <EquipmentBarcodeCard
              equipment={selectedEq}
              onUpdated={updated => refreshList(updated.id)}
              onOpenChecklistModule={onNavigate ? () => onNavigate('mod-ins') : undefined}
            />
          </div>
        ) : (
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-8 flex items-center justify-center text-slate-400 text-sm">
            تجهیز مورد نظر را انتخاب نمایید.
          </div>
        )}
      </div>

      {/* Add Equipment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
              ثبت دارایی و تجهیز جدید با کد و بارکد اختصاصی
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">کد اختصاصی پلاک</label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={e => {
                      setFormCode(e.target.value);
                      if (formBarcode.startsWith('OHS-BC-')) setFormBarcode(`OHS-BC-${e.target.value}`);
                    }}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">بارکد اختصاصی تجهیز</label>
                  <input
                    type="text"
                    value={formBarcode}
                    onChange={e => setFormBarcode(e.target.value)}
                    required
                    className="w-full bg-indigo-50 border border-indigo-200 rounded-lg p-2 font-mono text-indigo-900 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">نوع تجهیز</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  >
                    <option value="fire_extinguisher">کپسول اطفای حریق</option>
                    <option value="industrial_machine">ماشین‌آلات و خطوط تولید</option>
                    <option value="electrical_panel">تابلو برق و پست فشار</option>
                    <option value="first_aid_box">جعبه کمک‌های اولیه</option>
                    <option value="crane">جرثقیل و بالابر صنعتی</option>
                    <option value="boiler">دیگ بخار و مخزن تحت فشار</option>
                    <option value="forklift">لیفتراک</option>
                    <option value="earthing_well">چاه ارت و صاعقه‌گیر</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">واحد بهره‌بردار</label>
                  <select
                    value={formDeptId}
                    onChange={e => setFormDeptId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">عنوان کامل تجهیز</label>
                <input
                  type="text"
                  value={formTypeName}
                  onChange={e => setFormTypeName(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">محل استقرار دقیق</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={e => setFormLocation(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">سازنده / برند</label>
                  <input
                    type="text"
                    value={formBrand}
                    onChange={e => setFormBrand(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">مسئول فنی تجهیز</label>
                <input
                  type="text"
                  value={formPerson}
                  onChange={e => setFormPerson(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                >
                  ذخیره و صدور بارکد
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
