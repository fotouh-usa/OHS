// ============================================================================
// FMEAConfigPanel: Admin-Configurable S/O/D 1-10 Scales & RPN Risk Levels
// بخش‌های ۴، ۵، ۶ و ۸: تنظیم مقیاس‌های شدت، وقوع، کشف و حدود ریسک RPN
// ============================================================================

import React, { useState } from 'react';
import { RotateCcw, Save, ShieldAlert, Sliders } from 'lucide-react';
import { FMEAConfig, FMEARpnRiskLevelConfig } from '../../../types';
import { createDefaultFmeaConfig } from '../../../data/fmeaSeeds';
import { toPersianDigits } from '../../../utils/persianDate';

interface FMEAConfigPanelProps {
  config: FMEAConfig;
  canConfigure: boolean;
  onSaveConfig: (next: FMEAConfig) => void;
}

export const FMEAConfigPanel: React.FC<FMEAConfigPanelProps> = ({
  config,
  canConfigure,
  onSaveConfig
}) => {
  const [draft, setDraft] = useState<FMEAConfig>(() => JSON.parse(JSON.stringify(config)));
  const [subTab, setSubTab] = useState<'rpn' | 'severity' | 'occurrence' | 'detection'>('rpn');
  const [savedNotice, setSavedNotice] = useState('');

  const handleSave = () => {
    onSaveConfig(draft);
    setSavedNotice('تنظیمات مقیاس‌ها و حدود سطح‌بندی RPN با موفقیت ذخیره و در کل محاسبات اعمال شد.');
    window.setTimeout(() => setSavedNotice(''), 3500);
  };

  const handleResetDefaults = () => {
    const def = createDefaultFmeaConfig();
    setDraft(def);
    onSaveConfig(def);
    setSavedNotice('مقیاس‌های پیش‌فرض استاندارد FMEA بازیابی شد.');
    window.setTimeout(() => setSavedNotice(''), 3500);
  };

  return (
    <div className="space-y-4">
      {/* Compact Unified Config Header & Sub-Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {[
            { id: 'rpn', label: 'سطوح RPN و هشدارها' },
            { id: 'severity', label: 'شدت (S)' },
            { id: 'occurrence', label: 'احتمال (O)' },
            { id: 'detection', label: 'کشف (D)' }
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                subTab === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {canConfigure ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>پیش‌فرض</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>ذخیره تغییرات</span>
            </button>
          </div>
        ) : (
          <span className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
            حالت مشاهده (ویرایش فقط برای مدیر HSE)
          </span>
        )}
      </div>

      {savedNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {savedNotice}
        </div>
      )}

      {/* Tab 1: Configurable RPN Levels & Independent Alerts */}
      {subTab === 'rpn' && (
        <div className="space-y-4">
          {/* Independent Threshold Alerts (S >= 9 & D >= 8) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  هشدارهای ایمنی مستقل از عدد RPN (اصل حیاتی HSE)
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  ممکن است یک ریسک با شدت بسیار بالا به دلیل احتمال وقوع پایین، RPN متوسطی تولید کند؛ اما از نظر HSE نیازمند بررسی ویژه و تأیید مدیریت است.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="p-3.5 rounded-lg border border-rose-200 bg-rose-50/40 space-y-2">
                <label className="block font-bold text-rose-900">
                  آستانه هشدار شدت بالا (Severity — بررسی ویژه مدیریت)
                </label>
                <div className="flex items-center gap-3">
                  <span className="text-slate-600">اگر Severity بزرگ‌تر یا مساوی:</span>
                  <input
                    type="number"
                    min={5}
                    max={10}
                    disabled={!canConfigure}
                    value={draft.highSeverityThreshold}
                    onChange={e =>
                      setDraft(prev => ({
                        ...prev,
                        highSeverityThreshold: Math.min(10, Math.max(5, Number(e.target.value) || 9))
                      }))
                    }
                    className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-center"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/40 space-y-2">
                <label className="block font-bold text-amber-900">
                  آستانه هشدار قابلیت کشف ضعیف (Detection — بازنگری کنترل کشف‌کننده)
                </label>
                <div className="flex items-center gap-3">
                  <span className="text-slate-600">اگر Detection بزرگ‌تر یا مساوی:</span>
                  <input
                    type="number"
                    min={5}
                    max={10}
                    disabled={!canConfigure}
                    value={draft.weakDetectionThreshold}
                    onChange={e =>
                      setDraft(prev => ({
                        ...prev,
                        weakDetectionThreshold: Math.min(10, Math.max(5, Number(e.target.value) || 8))
                      }))
                    }
                    className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-center"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RPN Band Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="p-3 font-semibold">عنوان سطح</th>
                    <th className="p-3 font-semibold text-center">حداقل RPN</th>
                    <th className="p-3 font-semibold text-center">حداکثر RPN</th>
                    <th className="p-3 font-semibold">رنگ نمایشی</th>
                    <th className="p-3 font-semibold text-center">مهلت مجاز (روز)</th>
                    <th className="p-3 font-semibold">اقدام الزامی سطح</th>
                    <th className="p-3 font-semibold text-center">الزام تأیید مدیریت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {draft.rpnLevels.map((lvl, idx) => (
                    <tr key={lvl.key}>
                      <td className="p-3">
                        <input
                          type="text"
                          disabled={!canConfigure}
                          value={lvl.labelFa}
                          onChange={e => {
                            const next = [...draft.rpnLevels];
                            next[idx] = { ...lvl, labelFa: e.target.value };
                            setDraft({ ...draft, rpnLevels: next });
                          }}
                          className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 font-bold text-slate-900 disabled:bg-slate-50"
                        />
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="number"
                          min={1}
                          max={1000}
                          disabled={!canConfigure}
                          value={lvl.minRpn}
                          onChange={e => {
                            const next = [...draft.rpnLevels];
                            next[idx] = { ...lvl, minRpn: Number(e.target.value) || 1 };
                            setDraft({ ...draft, rpnLevels: next });
                          }}
                          className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-center disabled:bg-slate-50"
                        />
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="number"
                          min={1}
                          max={1000}
                          disabled={!canConfigure}
                          value={lvl.maxRpn}
                          onChange={e => {
                            const next = [...draft.rpnLevels];
                            next[idx] = { ...lvl, maxRpn: Number(e.target.value) || 1000 };
                            setDraft({ ...draft, rpnLevels: next });
                          }}
                          className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-center disabled:bg-slate-50"
                        />
                      </td>
                      <td className="p-3">
                        <select
                          disabled={!canConfigure}
                          value={lvl.color}
                          onChange={e => {
                            const next = [...draft.rpnLevels];
                            next[idx] = {
                              ...lvl,
                              color: e.target.value as FMEARpnRiskLevelConfig['color']
                            };
                            setDraft({ ...draft, rpnLevels: next });
                          }}
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white disabled:bg-slate-50"
                        >
                          <option value="green">سبز (کم)</option>
                          <option value="yellow">زرد (متوسط)</option>
                          <option value="orange">نارنجی (زیاد)</option>
                          <option value="red">قرمز (بحرانی)</option>
                        </select>
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="number"
                          min={1}
                          max={365}
                          disabled={!canConfigure}
                          value={lvl.allowedDaysForAction}
                          onChange={e => {
                            const next = [...draft.rpnLevels];
                            next[idx] = { ...lvl, allowedDaysForAction: Number(e.target.value) || 7 };
                            setDraft({ ...draft, rpnLevels: next });
                          }}
                          className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-center disabled:bg-slate-50"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          disabled={!canConfigure}
                          value={lvl.mandatoryActionFa}
                          onChange={e => {
                            const next = [...draft.rpnLevels];
                            next[idx] = { ...lvl, mandatoryActionFa: e.target.value };
                            setDraft({ ...draft, rpnLevels: next });
                          }}
                          className="w-full min-w-[220px] rounded-lg border border-slate-300 px-2.5 py-1.5 disabled:bg-slate-50"
                        />
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          disabled={!canConfigure}
                          checked={lvl.requiresManagementApproval}
                          onChange={e => {
                            const next = [...draft.rpnLevels];
                            next[idx] = { ...lvl, requiresManagementApproval: e.target.checked };
                            setDraft({ ...draft, rpnLevels: next });
                          }}
                          className="w-4 h-4 rounded border-slate-300"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Severity 1-10 Scale (All 6 Criteria) */}
      {subTab === 'severity' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 text-xs text-slate-600">
            <strong>اصل ارزیابی شدت (Severity):</strong> امتیاز شدت منحصراً بر اساس شدت اثر یا پیامد تعیین می‌شود و مستقل از احتمال وقوع است.
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-2.5 text-center w-12">امتیاز</th>
                  <th className="p-2.5 min-w-[140px]">عنوان سطح</th>
                  <th className="p-2.5 min-w-[180px]">شرح و نمونه پیامد</th>
                  <th className="p-2.5 min-w-[150px]">معیار ایمنی</th>
                  <th className="p-2.5 min-w-[150px]">معیار سلامت شغلی</th>
                  <th className="p-2.5 min-w-[150px]">معیار محیط‌زیست</th>
                  <th className="p-2.5 min-w-[140px]">معیار مالی</th>
                  <th className="p-2.5 min-w-[140px]">معیار قانونی</th>
                  <th className="p-2.5 min-w-[130px]">توقف تولید</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {draft.severityScale.map((item, idx) => (
                  <tr key={item.score} className={item.score >= draft.highSeverityThreshold ? 'bg-rose-50/40' : ''}>
                    <td className="p-2.5 text-center font-mono font-black text-slate-900">
                      {toPersianDigits(item.score)}
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        disabled={!canConfigure}
                        value={item.title}
                        onChange={e => {
                          const next = [...draft.severityScale];
                          next[idx] = { ...item, title: e.target.value };
                          setDraft({ ...draft, severityScale: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1 font-semibold disabled:bg-transparent disabled:border-transparent"
                      />
                    </td>
                    <td className="p-2 space-y-1">
                      <textarea
                        rows={2}
                        disabled={!canConfigure}
                        value={item.description}
                        onChange={e => {
                          const next = [...draft.severityScale];
                          next[idx] = { ...item, description: e.target.value };
                          setDraft({ ...draft, severityScale: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] disabled:bg-transparent disabled:border-transparent"
                      />
                    </td>
                    {(
                      [
                        'safetyCriteria',
                        'healthCriteria',
                        'environmentCriteria',
                        'financialCriteria',
                        'legalCriteria',
                        'downtimeCriteria'
                      ] as const
                    ).map(field => (
                      <td key={field} className="p-2">
                        <textarea
                          rows={2}
                          disabled={!canConfigure}
                          value={item[field]}
                          onChange={e => {
                            const next = [...draft.severityScale];
                            next[idx] = { ...item, [field]: e.target.value };
                            setDraft({ ...draft, severityScale: next });
                          }}
                          className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] disabled:bg-transparent disabled:border-transparent"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Occurrence 1-10 Scale */}
      {subTab === 'occurrence' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3 text-center w-14">امتیاز</th>
                  <th className="p-3">عنوان سطح</th>
                  <th className="p-3">فراوانی وقوع</th>
                  <th className="p-3">نرخ / تعداد رخداد</th>
                  <th className="p-3">شرح احتمال وقوع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {draft.occurrenceScale.map((item, idx) => (
                  <tr key={item.score}>
                    <td className="p-3 text-center font-mono font-black">{toPersianDigits(item.score)}</td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        disabled={!canConfigure}
                        value={item.title}
                        onChange={e => {
                          const next = [...draft.occurrenceScale];
                          next[idx] = { ...item, title: e.target.value };
                          setDraft({ ...draft, occurrenceScale: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1.5 font-semibold disabled:bg-transparent disabled:border-transparent"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        disabled={!canConfigure}
                        value={item.frequencyLabel}
                        onChange={e => {
                          const next = [...draft.occurrenceScale];
                          next[idx] = { ...item, frequencyLabel: e.target.value };
                          setDraft({ ...draft, occurrenceScale: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1.5 disabled:bg-transparent disabled:border-transparent"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        disabled={!canConfigure}
                        value={item.rateOrCount}
                        onChange={e => {
                          const next = [...draft.occurrenceScale];
                          next[idx] = { ...item, rateOrCount: e.target.value };
                          setDraft({ ...draft, occurrenceScale: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1.5 font-mono disabled:bg-transparent disabled:border-transparent"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        disabled={!canConfigure}
                        value={item.description}
                        onChange={e => {
                          const next = [...draft.occurrenceScale];
                          next[idx] = { ...item, description: e.target.value };
                          setDraft({ ...draft, occurrenceScale: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1.5 disabled:bg-transparent disabled:border-transparent"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Detection 1-10 Scale */}
      {subTab === 'detection' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 text-xs text-slate-600">
            <strong>راهنمای Detection:</strong> امتیاز پایین (۱ تا ۳) بیانگر قابلیت کشف بالا و کنترل خودکار/مؤثر، و امتیاز بالا (۸ تا ۱۰) بیانگر ضعف شدید کنترل کشف‌کننده است.
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3 text-center w-14">امتیاز</th>
                  <th className="p-3">عنوان سطح</th>
                  <th className="p-3">قابلیت کنترل کشف‌کننده</th>
                  <th className="p-3">شرح و مثال صنعتی</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {draft.detectionScale.map((item, idx) => (
                  <tr key={item.score} className={item.score >= draft.weakDetectionThreshold ? 'bg-amber-50/50' : ''}>
                    <td className="p-3 text-center font-mono font-black">{toPersianDigits(item.score)}</td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        disabled={!canConfigure}
                        value={item.title}
                        onChange={e => {
                          const next = [...draft.detectionScale];
                          next[idx] = { ...item, title: e.target.value };
                          setDraft({ ...draft, detectionScale: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1.5 font-semibold disabled:bg-transparent disabled:border-transparent"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        disabled={!canConfigure}
                        value={item.controlCapability}
                        onChange={e => {
                          const next = [...draft.detectionScale];
                          next[idx] = { ...item, controlCapability: e.target.value };
                          setDraft({ ...draft, detectionScale: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1.5 disabled:bg-transparent disabled:border-transparent"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        disabled={!canConfigure}
                        value={item.description}
                        onChange={e => {
                          const next = [...draft.detectionScale];
                          next[idx] = { ...item, description: e.target.value };
                          setDraft({ ...draft, detectionScale: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1.5 disabled:bg-transparent disabled:border-transparent"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
