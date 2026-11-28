// ============================================================================
// Section 7: Methods & Criteria Registry Settings (تنظیمات روش‌ها و معیارها)
// مدیریت ۹ روش مستقل، مشاهده جداول رسمی، افزودن روش سفارشی توسط مدیر و آمادگی فاز ۳
// ============================================================================

import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Eye,
  Info,
  Lock,
  Plus,
  ShieldCheck
} from 'lucide-react';
import {
  ErgoExposureType,
  ErgoMethodDefinition,
  UserProfile
} from '../../../types';
import {
  EXPOSURE_TYPE_LABELS,
  NIOSH_FM_TABLE,
  REBA_TABLE_C,
  RULA_TABLE_C,
  WERA_ACTION_LEVELS,
  WERA_MATRIX_3X3
} from '../../../services/ergonomicsEngine';

interface ErgoMethodSettingsTabProps {
  methods: ErgoMethodDefinition[];
  currentUser: UserProfile;
  onSaveMethods: (next: ErgoMethodDefinition[]) => void;
}

const EXPOSURE_KEYS = Object.keys(EXPOSURE_TYPE_LABELS) as ErgoExposureType[];

export const ErgoMethodSettingsTab: React.FC<ErgoMethodSettingsTabProps> = ({
  methods,
  currentUser,
  onSaveMethods
}) => {
  const [selectedCode, setSelectedCode] = useState<string>(methods[0]?.code || 'RULA');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showOfficialTable, setShowOfficialTable] = useState(false);

  // Add Custom Method form fields
  const [customCode, setCustomCode] = useState('');
  const [customShortName, setCustomShortName] = useState('');
  const [customFullNameFa, setCustomFullNameFa] = useState('');
  const [customFullNameEn, setCustomFullNameEn] = useState('');
  const [customEdition, setCustomEdition] = useState('');
  const [customScope, setCustomScope] = useState('');
  const [customRef, setCustomRef] = useState('');
  const [customInputsText, setCustomInputsText] = useState('');
  const [customLimitsText, setCustomLimitsText] = useState('');
  const [customExposures, setCustomExposures] = useState<ErgoExposureType[]>(['awkward_posture']);

  const canManageMethods = currentUser.role === 'system_admin' || currentUser.role === 'hse_manager';
  const selectedMethod = methods.find(m => m.code === selectedCode) || methods[0];

  const handleAddCustomMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageMethods || !customShortName.trim() || !customFullNameFa.trim()) return;
    const normalizedCode = (customCode.trim() || customShortName.trim())
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, '_');

    const newMethod: ErgoMethodDefinition = {
      code: normalizedCode,
      shortName: customShortName.trim(),
      fullNameFa: customFullNameFa.trim(),
      fullNameEn: customFullNameEn.trim() || customShortName.trim(),
      editionOrYear: customEdition.trim() || 'تعریف‌شده توسط مدیر سامانه',
      scopeFa: customScope.trim() || 'روش سفارشی تعریف‌شده در سامانه',
      compatibleExposures: customExposures.length > 0 ? customExposures : ['other'],
      requiredInputsFa: customInputsText
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean),
      limitationsFa: customLimitsText
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean),
      nonApplicabilityFa: ['امتیازدهی خودکار تا زمان اعتبارسنجی جدول رسمی غیرفعال است.'],
      referenceSourceFa: customRef.trim() || 'مرجع ثبت‌شده توسط مدیر سامانه',
      scoringTableVersion: 'پیکربندی‌نشده (نیازمند بارگذاری و اعتبارسنجی جدول رسمی)',
      configStatus: 'unconfigured',
      isSystemBuiltIn: false,
      updatedAt: new Date().toLocaleDateString('fa-IR'),
      updatedBy: currentUser.name
    };

    const next = [...methods, newMethod];
    onSaveMethods(next);
    setSelectedCode(newMethod.code);
    setShowAddForm(false);
    setCustomCode('');
    setCustomShortName('');
    setCustomFullNameFa('');
    setCustomFullNameEn('');
    setCustomEdition('');
    setCustomScope('');
    setCustomRef('');
    setCustomInputsText('');
    setCustomLimitsText('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            تنظیمات روش‌های ارزیابی، جداول معتبر و معیارهای اعتبارسنجی
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            هر روش به‌صورت مستقل نگهداری می‌شود. روش‌هایی که جداول رسمی آن‌ها هنوز بارگذاری/اعتبارسنجی نشده‌اند، امتیاز عددی ساختگی تولید نمی‌کنند.
          </p>
        </div>

        {canManageMethods ? (
          <button
            type="button"
            onClick={() => setShowAddForm(v => !v)}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddForm ? 'بستن فرم' : 'افزودن روش جدید (مدیر سامانه)'}</span>
          </button>
        ) : (
          <div className="text-[11px] text-slate-500 inline-flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" />
            <span>افزودن یا تغییر روش‌ها صرفاً برای مدیر سامانه و مدیر HSE مجاز است</span>
          </div>
        )}
      </div>

      {/* Add Custom Method Form */}
      {showAddForm && canManageMethods && (
        <form onSubmit={handleAddCustomMethod} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
          <div className="font-bold text-sm text-slate-900 pb-2 border-b border-slate-100">
            تعریف روش ارزیابی ارگونومی جدید (در وضعیت اولیه «پیکربندی‌نشده» بدون تولید امتیاز ساختگی)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">نام کوتاه روش *</label>
              <input
                required
                type="text"
                value={customShortName}
                onChange={e => setCustomShortName(e.target.value)}
                placeholder="مثلاً ART یا MAC یا KIM"
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">نام کامل فارسی *</label>
              <input
                required
                type="text"
                value={customFullNameFa}
                onChange={e => setCustomFullNameFa(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">نسخه یا سال انتشار</label>
              <input
                type="text"
                value={customEdition}
                onChange={e => setCustomEdition(e.target.value)}
                placeholder="مثلاً HSE UK (2010)"
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">نام کامل انگلیسی</label>
              <input
                type="text"
                value={customFullNameEn}
                onChange={e => setCustomFullNameEn(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">کد یکتا (اختیاری)</label>
              <input
                type="text"
                value={customCode}
                onChange={e => setCustomCode(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50 font-mono"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block font-semibold text-slate-700 mb-1">دامنه کاربرد</label>
              <input
                type="text"
                value={customScope}
                onChange={e => setCustomScope(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block font-semibold text-slate-700 mb-1">منبع و مستندات معتبر</label>
              <input
                type="text"
                value={customRef}
                onChange={e => setCustomRef(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
              />
            </div>
            <div className="md:col-span-3 flex flex-wrap gap-2">
              <span className="font-semibold text-slate-700 w-full">مواجهه‌های سازگار:</span>
              {EXPOSURE_KEYS.map(ex => (
                <label key={ex} className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-slate-50">
                  <input
                    type="checkbox"
                    checked={customExposures.includes(ex)}
                    onChange={() =>
                      setCustomExposures(prev =>
                        prev.includes(ex) ? prev.filter(x => x !== ex) : [...prev, ex]
                      )
                    }
                    className="accent-emerald-700"
                  />
                  <span>{EXPOSURE_TYPE_LABELS[ex]}</span>
                </label>
              ))}
            </div>
            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ورودی‌های لازم (هر مورد در یک خط)</label>
                <textarea
                  rows={2}
                  value={customInputsText}
                  onChange={e => setCustomInputsText(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">محدودیت‌ها (هر مورد در یک خط)</label>
                <textarea
                  rows={2}
                  value={customLimitsText}
                  onChange={e => setCustomLimitsText(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAddForm(false)} className="px-3.5 py-2 rounded-lg border border-slate-200 cursor-pointer">
              انصراف
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer">
              افزودن به فهرست روش‌ها
            </button>
          </div>
        </form>
      )}

      {/* Split Method Catalog & Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {methods.map(m => {
            const active = selectedMethod?.code === m.code;
            const validated = m.configStatus === 'validated_configured';
            return (
              <button
                key={m.code}
                type="button"
                onClick={() => {
                  setSelectedCode(m.code);
                  setShowOfficialTable(false);
                }}
                className={`w-full text-right p-3.5 transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                  active ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono font-bold text-xs text-slate-900">{m.shortName}</div>
                  <div className="text-[11px] text-slate-600 truncate mt-0.5">{m.fullNameFa}</div>
                </div>
                <span
                  className={`text-[10px] font-semibold shrink-0 ${
                    validated ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {validated ? 'اعتبارسنجی‌شده' : 'پیکربندی‌نشده'}
                </span>
              </button>
            );
          })}
        </div>

        {selectedMethod && (
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {selectedMethod.shortName} — {selectedMethod.fullNameFa}
                </h4>
                <div className="text-slate-500 mt-0.5">{selectedMethod.fullNameEn}</div>
              </div>
              <div
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 ${
                  selectedMethod.configStatus === 'validated_configured'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {selectedMethod.configStatus === 'validated_configured' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Info className="w-4 h-4" />
                )}
                <span>
                  {selectedMethod.configStatus === 'validated_configured'
                    ? 'پیکربندی و اعتبارسنجی شده با جدول رسمی'
                    : 'قابل انتخاب، اما هنوز پیکربندی نشده'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div>
                <span className="text-slate-500">نسخه / سال انتشار: </span>
                <strong className="text-slate-900">{selectedMethod.editionOrYear}</strong>
              </div>
              <div>
                <span className="text-slate-500">نسخه جدول امتیازدهی: </span>
                <strong className="text-slate-900">{selectedMethod.scoringTableVersion}</strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500">مواجهه‌های سازگار: </span>
                <strong className="text-slate-900">
                  {selectedMethod.compatibleExposures.map(e => EXPOSURE_TYPE_LABELS[e]).join('، ')}
                </strong>
              </div>
            </div>

            <div>
              <div className="font-bold text-slate-900 mb-1">دامنه کاربرد</div>
              <p className="text-slate-700 leading-relaxed">{selectedMethod.scopeFa}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="font-bold text-slate-900 mb-1">ورودی‌های لازم</div>
                <ul className="list-disc pr-4 space-y-1 text-slate-600">
                  {selectedMethod.requiredInputsFa.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-bold text-slate-900 mb-1">محدودیت‌ها و موارد عدم کاربرد</div>
                <ul className="list-disc pr-4 space-y-1 text-slate-600">
                  {[...selectedMethod.limitationsFa, ...selectedMethod.nonApplicabilityFa].map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 text-slate-600">
              <strong>منبع و مستندات: </strong>
              {selectedMethod.referenceSourceFa}
            </div>

            {/* Official Scoring Table Audit Preview for Validated Built-In Methods */}
            {selectedMethod.configStatus === 'validated_configured' && (
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <button
                  type="button"
                  onClick={() => setShowOfficialTable(v => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>{showOfficialTable ? 'بستن پیش‌نمایش جدول رسمی' : 'مشاهده و ممیزی جدول رسمی پیاده‌سازی‌شده'}</span>
                </button>

                {showOfficialTable && selectedMethod.code === 'RULA' && (
                  <div className="overflow-x-auto border border-slate-200 rounded-lg p-2 bg-slate-50">
                    <div className="text-[11px] font-bold mb-1">جدول نهایی C روش RULA (McAtamney & Corlett, 1993) — Score C × Score D</div>
                    <table className="w-full text-center font-mono text-[11px] border-collapse">
                      <thead>
                        <tr className="bg-slate-200">
                          <th className="p-1 border border-slate-300">C \ D</th>
                          {[1, 2, 3, 4, 5, 6, '7+'].map(h => (
                            <th key={h} className="p-1 border border-slate-300">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {RULA_TABLE_C.map((row, rIdx) => (
                          <tr key={rIdx}>
                            <td className="p-1 border border-slate-300 font-bold bg-slate-100">{rIdx === 7 ? '8+' : rIdx + 1}</td>
                            {row.map((val, cIdx) => (
                              <td key={cIdx} className="p-1 border border-slate-300 bg-white tabular-nums">{val}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {showOfficialTable && selectedMethod.code === 'REBA' && (
                  <div className="overflow-x-auto border border-slate-200 rounded-lg p-2 bg-slate-50">
                    <div className="text-[11px] font-bold mb-1">جدول نهایی C روش REBA (Hignett & McAtamney, 2000) — Score A × Score B</div>
                    <table className="w-full text-center font-mono text-[10px] border-collapse">
                      <thead>
                        <tr className="bg-slate-200">
                          <th className="p-1 border border-slate-300">A \ B</th>
                          {Array.from({ length: 12 }, (_, i) => (
                            <th key={i} className="p-1 border border-slate-300">{i + 1}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {REBA_TABLE_C.map((row, rIdx) => (
                          <tr key={rIdx}>
                            <td className="p-1 border border-slate-300 font-bold bg-slate-100">{rIdx + 1}</td>
                            {row.map((val, cIdx) => (
                              <td key={cIdx} className="p-1 border border-slate-300 bg-white tabular-nums">{val}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {showOfficialTable && selectedMethod.code === 'NIOSH' && (
                  <div className="overflow-x-auto border border-slate-200 rounded-lg p-2 bg-slate-50">
                    <div className="text-[11px] font-bold mb-1">جدول ضریب تواتر NIOSH 1993 (Frequency Multiplier — FM)</div>
                    <table className="w-full text-center font-mono text-[10px] border-collapse">
                      <thead>
                        <tr className="bg-slate-200">
                          <th className="p-1 border border-slate-300">F (بار/دقیقه)</th>
                          <th className="p-1 border border-slate-300">≤1h (V&lt;75)</th>
                          <th className="p-1 border border-slate-300">≤1h (V≥75)</th>
                          <th className="p-1 border border-slate-300">1-2h (V&lt;75)</th>
                          <th className="p-1 border border-slate-300">1-2h (V≥75)</th>
                          <th className="p-1 border border-slate-300">2-8h (V&lt;75)</th>
                          <th className="p-1 border border-slate-300">2-8h (V≥75)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {NIOSH_FM_TABLE.map(r => (
                          <tr key={r.label}>
                            <td className="p-1 border border-slate-300 font-bold bg-slate-100">{r.label}</td>
                            <td className="p-1 border border-slate-300 bg-white tabular-nums">{r.shortLowV}</td>
                            <td className="p-1 border border-slate-300 bg-white tabular-nums">{r.shortHighV}</td>
                            <td className="p-1 border border-slate-300 bg-white tabular-nums">{r.modLowV}</td>
                            <td className="p-1 border border-slate-300 bg-white tabular-nums">{r.modHighV}</td>
                            <td className="p-1 border border-slate-300 bg-white tabular-nums">{r.longLowV}</td>
                            <td className="p-1 border border-slate-300 bg-white tabular-nums">{r.longHighV}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {showOfficialTable && selectedMethod.code === 'OWAS' && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700 leading-relaxed">
                    ماتریس کامل ۴×۳×۷×۳ روش OWAS (۲۵۲ ترکیب وضعیت کمر [۱–۴]، بازو [۱–۳]، پاها [۱–۷] و بار [۱–۳]) بر اساس مرجع Karhu et al. (1977) / FIOH (1992) در موتور محاسباتی اعتبارسنجی و فعال شده است و طبقه اقدام AC 1 تا AC 4 را به‌صورت دقیق استخراج می‌کند.
                  </div>
                )}

                {showOfficialTable && selectedMethod.code === 'WERA' && (
                  <div className="space-y-2.5 border border-slate-200 rounded-lg p-3 bg-slate-50">
                    <div className="text-[11px] font-bold text-slate-900">
                      ماتریس رسمی ۳×۳ فاکتورهای WERA (Rahman, Rani &amp; Rohani, 2011) — امتیاز هر آیتم ۲ تا ۶
                    </div>
                    <table className="w-full max-w-md text-center font-mono text-[11px] border-collapse">
                      <thead>
                        <tr className="bg-slate-200">
                          <th className="p-1.5 border border-slate-300">عامل ۱ \ عامل ۲</th>
                          <th className="p-1.5 border border-slate-300">کم (۱)</th>
                          <th className="p-1.5 border border-slate-300">متوسط (۲)</th>
                          <th className="p-1.5 border border-slate-300">زیاد (۳)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {WERA_MATRIX_3X3.map((row, rIdx) => (
                          <tr key={rIdx}>
                            <td className="p-1.5 border border-slate-300 font-bold bg-slate-100">
                              {rIdx === 0 ? 'کم (۱)' : rIdx === 1 ? 'متوسط (۲)' : 'زیاد (۳)'}
                            </td>
                            {row.map((val, cIdx) => (
                              <td key={cIdx} className="p-1.5 border border-slate-300 bg-white tabular-nums">
                                {val}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="text-[11px] text-slate-700 space-y-1 pt-1">
                      <div className="font-bold text-slate-900">سطوح اقدام رسمی WERA (مجموع ۹ آیتم، دامنه ۱۸ تا ۵۴):</div>
                      {WERA_ACTION_LEVELS.map(al => (
                        <div key={al.levelCode} className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900">{al.range}</span>
                          <span>— {al.labelFa}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Phase 3 Computer Vision & Data Governance Readiness Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-slate-700" />
            <h4 className="text-sm font-bold text-slate-900">
              وضعیت اتصال سرویس پردازش ویدئو و بینایی ماشین (مرحله سوم پیاده‌سازی)
            </h4>
          </div>
          <span className="font-semibold text-amber-800">وضعیت فعلی: متصل نیست (ثبت و علامت‌گذاری دستی فعال است)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-600 leading-relaxed">
          <div className="space-y-1">
            <div className="font-bold text-slate-900">الزامات کنترل کیفیت هنگام اتصال آینده بینایی ماشین:</div>
            <ul className="list-disc pr-4 space-y-0.5">
              <li>ذخیره نقاط کلیدی بدن (Keypoints) و میزان اطمینان تشخیص هر مفصل</li>
              <li>ارزیابی کیفیت زاویه دوربین، پوشیدگی اندام (Occlusion) و وضوح تصویر</li>
              <li>تفکیک صریح زاویه دوبعدی (2D) از زاویه واقعی سه‌بعدی (3D)</li>
              <li>علامت‌گذاری خودکار خروجی‌های کم‌اطمینان برای بازبینی کارشناس</li>
              <li>عدم پذیرش خروجی خودکار به‌عنوان نتیجه نهایی پیش از تأیید کارشناس</li>
            </ul>
          </div>
          <div className="space-y-1">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>اصول حاکمیت داده و محرمانگی</span>
            </div>
            <ul className="list-disc pr-4 space-y-0.5">
              <li>هیچ نتیجه ارگونومیکی تشخیص پزشکی یا اعلام سلامت/بیماری فرد محسوب نمی‌شود.</li>
              <li>نتایج تأییدشده قفل شده و بازنویسی نمی‌شوند؛ بازنگری تنها با ایجاد نسخه جدید انجام می‌شود.</li>
              <li>دسترسی به تصاویر، ویدئوها و مشخصات کارکنان تابع نقش‌های دسترسی و سیاست محرمانگی سامانه است.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
