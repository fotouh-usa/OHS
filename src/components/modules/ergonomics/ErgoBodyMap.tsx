// ============================================================================
// Anatomical Body-Region Exposure Map & Temporal Metrics Viewer
// نمایش تفکیکی نواحی بدن (صرفاً بر اساس خروجی روش انتخاب‌شده) + شاخص‌های زمانی
// ============================================================================

import React, { useState } from 'react';
import { Clock, Info } from 'lucide-react';
import {
  ErgoBodyRegionKey,
  ErgoBodyRegionResult,
  ErgoRiskTier,
  ErgoTemporalMetric
} from '../../../types';
import { RISK_TIER_LABELS } from '../../../services/ergonomicsEngine';

interface ErgoBodyMapProps {
  methodCode: string;
  bodyRegions: ErgoBodyRegionResult[];
  temporalMetrics: ErgoTemporalMetric[];
}

function getSvgFill(tier: ErgoRiskTier, assessed: boolean): string {
  if (!assessed || tier === 'unassessed') return '#e2e8f0'; // neutral slate-200
  switch (tier) {
    case 'negligible':
      return '#10b981';
    case 'low':
      return '#14b8a6';
    case 'medium':
      return '#f59e0b';
    case 'high':
      return '#f97316';
    case 'very_high':
      return '#e11d48';
    default:
      return '#e2e8f0';
  }
}

export const ErgoBodyMap: React.FC<ErgoBodyMapProps> = ({
  methodCode,
  bodyRegions,
  temporalMetrics
}) => {
  const [selectedKey, setSelectedKey] = useState<ErgoBodyRegionKey | null>(null);
  const [expandedFormulaKey, setExpandedFormulaKey] = useState<string | null>(null);

  const byKey = (k: ErgoBodyRegionKey): ErgoBodyRegionResult | undefined =>
    bodyRegions.find(r => r.regionKey === k);

  const assessedCount = bodyRegions.filter(r => r.assessed).length;
  const selectedRegion = selectedKey ? byKey(selectedKey) : null;

  const regionFill = (k: ErgoBodyRegionKey) => {
    const item = byKey(k);
    return getSvgFill(item?.riskTier || 'unassessed', Boolean(item?.assessed));
  };

  return (
    <div className="space-y-6">
      {/* Body-Region Analysis */}
      <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              تحلیل مواجهه به تفکیک نواحی بدن (روش {methodCode})
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              رنگ‌بندی صرفاً برای نواحی‌ای اعمال می‌شود که طبقه ریسک آن‌ها از محاسبه معتبر روش انتخاب‌شده به دست آمده است؛ نواحی ارزیابی‌نشده خنثی باقی می‌مانند.
            </p>
          </div>
          <div className="text-xs text-slate-600 tabular-nums shrink-0">
            نواحی ارزیابی‌شده: <strong className="text-slate-900">{assessedCount}</strong> از ۱۲ ناحیه
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200">
          {/* Interactive SVG Body Diagram */}
          <div className="lg:col-span-4 p-4 flex flex-col items-center justify-between bg-slate-50/30">
            <svg
              viewBox="0 0 220 380"
              className="w-full max-w-[210px] h-auto select-none"
              role="img"
              aria-label="نقشه نواحی بدن در ارزیابی ارگونومی"
            >
              {/* Head (non-scored reference) */}
              <circle cx="110" cy="30" r="18" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />

              {/* Neck */}
              <rect
                x="101"
                y="49"
                width="18"
                height="16"
                rx="4"
                fill={regionFill('neck')}
                stroke={selectedKey === 'neck' ? '#0f172a' : '#64748b'}
                strokeWidth={selectedKey === 'neck' ? 2.5 : 1.2}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('neck')}
              />

              {/* Trunk & Low Back */}
              <rect
                x="82"
                y="67"
                width="56"
                height="86"
                rx="10"
                fill={regionFill('trunk_low_back')}
                stroke={selectedKey === 'trunk_low_back' ? '#0f172a' : '#64748b'}
                strokeWidth={selectedKey === 'trunk_low_back' ? 2.5 : 1.2}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('trunk_low_back')}
              />

              {/* Right Shoulder (viewer's left in anatomical anterior view) */}
              <circle
                cx="68"
                cy="78"
                r="13"
                fill={regionFill('right_shoulder')}
                stroke={selectedKey === 'right_shoulder' ? '#0f172a' : '#64748b'}
                strokeWidth={selectedKey === 'right_shoulder' ? 2.5 : 1.2}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('right_shoulder')}
              />
              {/* Left Shoulder */}
              <circle
                cx="152"
                cy="78"
                r="13"
                fill={regionFill('left_shoulder')}
                stroke={selectedKey === 'left_shoulder' ? '#0f172a' : '#64748b'}
                strokeWidth={selectedKey === 'left_shoulder' ? 2.5 : 1.2}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('left_shoulder')}
              />

              {/* Right Upper Arm & Elbow */}
              <rect
                x="53"
                y="93"
                width="20"
                height="56"
                rx="8"
                fill={regionFill('right_upper_elbow')}
                stroke={selectedKey === 'right_upper_elbow' ? '#0f172a' : '#64748b'}
                strokeWidth={selectedKey === 'right_upper_elbow' ? 2.5 : 1.2}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('right_upper_elbow')}
              />
              {/* Left Upper Arm & Elbow */}
              <rect
                x="147"
                y="93"
                width="20"
                height="56"
                rx="8"
                fill={regionFill('left_upper_elbow')}
                stroke={selectedKey === 'left_upper_elbow' ? '#0f172a' : '#64748b'}
                strokeWidth={selectedKey === 'left_upper_elbow' ? 2.5 : 1.2}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('left_upper_elbow')}
              />

              {/* Right Wrist & Hand */}
              <rect
                x="51"
                y="153"
                width="20"
                height="30"
                rx="7"
                fill={regionFill('right_wrist')}
                stroke={selectedKey === 'right_wrist' ? '#0f172a' : '#64748b'}
                strokeWidth={selectedKey === 'right_wrist' ? 2.5 : 1.2}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('right_wrist')}
              />
              {/* Left Wrist & Hand */}
              <rect
                x="149"
                y="153"
                width="20"
                height="30"
                rx="7"
                fill={regionFill('left_wrist')}
                stroke={selectedKey === 'left_wrist' ? '#0f172a' : '#64748b'}
                strokeWidth={selectedKey === 'left_wrist' ? 2.5 : 1.2}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('left_wrist')}
              />

              {/* Pelvis / Hip */}
              <rect
                x="80"
                y="156"
                width="60"
                height="26"
                rx="8"
                fill={regionFill('pelvis_hip')}
                stroke={selectedKey === 'pelvis_hip' ? '#0f172a' : '#64748b'}
                strokeWidth={selectedKey === 'pelvis_hip' ? 2.5 : 1.2}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('pelvis_hip')}
              />

              {/* Thighs */}
              <g
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('thigh')}
              >
                <rect
                  x="82"
                  y="186"
                  width="24"
                  height="64"
                  rx="9"
                  fill={regionFill('thigh')}
                  stroke={selectedKey === 'thigh' ? '#0f172a' : '#64748b'}
                  strokeWidth={selectedKey === 'thigh' ? 2.5 : 1.2}
                />
                <rect
                  x="114"
                  y="186"
                  width="24"
                  height="64"
                  rx="9"
                  fill={regionFill('thigh')}
                  stroke={selectedKey === 'thigh' ? '#0f172a' : '#64748b'}
                  strokeWidth={selectedKey === 'thigh' ? 2.5 : 1.2}
                />
              </g>

              {/* Knees */}
              <g
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('knee')}
              >
                <circle
                  cx="94"
                  cy="264"
                  r="12"
                  fill={regionFill('knee')}
                  stroke={selectedKey === 'knee' ? '#0f172a' : '#64748b'}
                  strokeWidth={selectedKey === 'knee' ? 2.5 : 1.2}
                />
                <circle
                  cx="126"
                  cy="264"
                  r="12"
                  fill={regionFill('knee')}
                  stroke={selectedKey === 'knee' ? '#0f172a' : '#64748b'}
                  strokeWidth={selectedKey === 'knee' ? 2.5 : 1.2}
                />
              </g>

              {/* Shins (reference) */}
              <rect x="84" y="279" width="20" height="52" rx="7" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
              <rect x="116" y="279" width="20" height="52" rx="7" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />

              {/* Ankles / Feet */}
              <g
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() => setSelectedKey('ankle_foot')}
              >
                <rect
                  x="78"
                  y="334"
                  width="28"
                  height="20"
                  rx="6"
                  fill={regionFill('ankle_foot')}
                  stroke={selectedKey === 'ankle_foot' ? '#0f172a' : '#64748b'}
                  strokeWidth={selectedKey === 'ankle_foot' ? 2.5 : 1.2}
                />
                <rect
                  x="114"
                  y="334"
                  width="28"
                  height="20"
                  rx="6"
                  fill={regionFill('ankle_foot')}
                  stroke={selectedKey === 'ankle_foot' ? '#0f172a' : '#64748b'}
                  strokeWidth={selectedKey === 'ankle_foot' ? 2.5 : 1.2}
                />
              </g>

              <text x="60" y="60" fontSize="9" fill="#64748b" textAnchor="middle">راست</text>
              <text x="160" y="60" fontSize="9" fill="#64748b" textAnchor="middle">چپ</text>
            </svg>

            {/* Legend */}
            <div className="w-full pt-3 mt-3 border-t border-slate-200 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 border border-slate-400" />
                ارزیابی‌نشده
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-teal-500" />
                پایین
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
                متوسط
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-orange-500" />
                بالا
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-600" />
                بسیار بالا
              </span>
            </div>

            {selectedRegion && (
              <div className="w-full mt-3 p-2.5 rounded-lg bg-white border border-slate-200 text-xs">
                <div className="font-bold text-slate-900">
                  {selectedRegion.labelFa} — {RISK_TIER_LABELS[selectedRegion.riskTier].labelFa}
                </div>
                {selectedRegion.scoreLabel && (
                  <div className="text-slate-700 font-medium mt-0.5 tabular-nums">
                    شاخص: {selectedRegion.scoreLabel}
                  </div>
                )}
                <p className="text-slate-500 mt-1 leading-relaxed">{selectedRegion.explanationFa}</p>
              </div>
            )}
          </div>

          {/* 12-Region Structured Table */}
          <div className="lg:col-span-8 overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">ناحیه بدن</th>
                  <th className="py-2.5 px-3 font-semibold">وضعیت / سطح ریسک</th>
                  <th className="py-2.5 px-3 font-semibold">امتیاز / شاخص روش</th>
                  <th className="py-2.5 px-3 font-semibold">توضیح مبنای روش</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bodyRegions.map(r => {
                  const meta = RISK_TIER_LABELS[r.riskTier];
                  const isSelected = selectedKey === r.regionKey;
                  return (
                    <tr
                      key={r.regionKey}
                      onClick={() => setSelectedKey(r.regionKey)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-emerald-50/50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                        {r.labelFa}
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
                          <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                          <span>{meta.labelFa}</span>
                        </span>
                      </td>
                      <td className="py-2 px-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {r.assessed ? r.scoreLabel || '—' : 'ارزیابی‌نشده'}
                      </td>
                      <td className="py-2 px-3 text-slate-500 leading-relaxed">
                        {r.explanationFa}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Temporal Exposure Metrics with Explicit Calculation Basis */}
      <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-600" />
            <h4 className="text-sm font-bold text-slate-900">
              شاخص‌های زمانی و تکراری مواجهه (با نمایش روش محاسبه)
            </h4>
          </div>
          <span className="text-[11px] text-slate-500">
            تنها در صورت وجود داده معتبر محاسبه می‌شود
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-200">
          {temporalMetrics.map(m => {
            const isOpen = expandedFormulaKey === m.key;
            return (
              <div key={m.key} className="p-3.5 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-slate-500">{m.labelFa}</div>
                  <div
                    className={`mt-1 text-sm font-bold tabular-nums ${
                      m.calculable ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {m.valueLabel}
                  </div>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setExpandedFormulaKey(isOpen ? null : m.key)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-900 cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>{isOpen ? 'بستن روش محاسبه' : 'مشاهده روش محاسبه'}</span>
                  </button>
                  {isOpen && (
                    <p className="mt-1.5 text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2 leading-relaxed">
                      {m.formulaDescriptionFa}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
