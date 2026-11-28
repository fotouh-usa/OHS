// ============================================================================
// Official NFPA 704 Hazard Diamond Renderer & Standard Score Interpreter
// رندر استاندارد لوزی خطر NFPA 704 (آبی: سلامت، قرمز: اشتعال، زرد: واکنش‌پذیری، سفید: خطرات خاص)
// ============================================================================

import React from 'react';
import { toPersianDigits } from '../../utils/persianDate';

export interface NFPA704Scores {
  health: 0 | 1 | 2 | 3 | 4;
  flammability: 0 | 1 | 2 | 3 | 4;
  instability: 0 | 1 | 2 | 3 | 4;
  special?: 'OX' | 'W' | 'SA' | '';
}

export const NFPA_HEALTH_LABELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'بدون خطر سلامت (عادی)',
  1: 'مخاطره خفیف (سوزش یا آسیب جزئی گذرا)',
  2: 'خطرناک (احتمال آسیب موقت در تماس ممتد یا شدید)',
  3: 'خطر جدی (آسیب شدید موقت یا دائمی در تماس کوتاه)',
  4: 'بسیار مهلک (تماس کوتاه می‌تواند کشنده یا موجب آسیب دائمی شدید شود)'
};

export const NFPA_FLAMMABILITY_LABELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'غیرقابل اشتعال (نمی‌سوزد)',
  1: 'نیاز به پیش‌گرمایش قابل توجه قبل از اشتعال (نقطه اشتعال بالای ۹۳°C)',
  2: 'نیاز به گرمایش متوسط قبل از اشتعال (نقطه اشتعال ۳۷.۸ تا ۹۳°C)',
  3: 'اشتعال‌پذیری بالا در دمای محیط (نقطه اشتعال زیر ۳۷.۸°C)',
  4: 'فوق‌العاده اشتعال‌پذیر (تبخیر سریع و اشتعال فوری در فشار و دمای عادی)'
};

export const NFPA_INSTABILITY_LABELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'پایدار حتی در شرایط آتش‌سوزی (عدم واکنش با آب)',
  1: 'پایدار در شرایط عادی؛ ناپایدار در دما و فشار بالا',
  2: 'تغییر شیمیایی شدید در دما/فشار بالا یا واکنش شدید با آب',
  3: 'احتمال انفجار در اثر ضربه مکانیکی یا گرمای شدید',
  4: 'مستعد انفجار فوری در دما و فشار معمولی محیط'
};

export const NFPA_SPECIAL_LABELS: Record<string, string> = {
  '': 'بدون کد خطر خاص اضافی',
  W: 'واکنش شدید یا انفجاری با آب — استفاده از آب در اطفاء ممنوع!',
  OX: 'ماده اکسیدکننده قوی (تشدید شدید آتش‌سوزی)',
  SA: 'گاز خفه‌کننده ساده (کاهش اکسیژن محیط، مانند نیتروژن/هلیوم)'
};

export const NFPA704Diamond: React.FC<{
  health: number;
  flammability: number;
  instability: number;
  special?: string;
  size?: number;
  showTitleTooltip?: boolean;
}> = ({ health, flammability, instability, special = '', size = 120, showTitleTooltip = true }) => {
  const h = Math.min(4, Math.max(0, Number(health) || 0)) as 0 | 1 | 2 | 3 | 4;
  const f = Math.min(4, Math.max(0, Number(flammability) || 0)) as 0 | 1 | 2 | 3 | 4;
  const r = Math.min(4, Math.max(0, Number(instability) || 0)) as 0 | 1 | 2 | 3 | 4;
  const sp = (special || '').trim().toUpperCase();

  return (
    <div
      className="relative select-none inline-flex items-center justify-center font-black shrink-0"
      style={{ width: size, height: size }}
      title={
        showTitleTooltip
          ? `NFPA 704 | سلامت: ${h} | اشتعال: ${f} | واکنش‌پذیری: ${r}${sp ? ` | خاص: ${sp}` : ''}`
          : undefined
      }
    >
      <svg width={size} height={size} viewBox="0 0 100 100" aria-label={`NFPA 704: H${h} F${f} R${r} ${sp}`}>
        {/* Outer Dark Crisp Frame */}
        <polygon points="50,2 98,50 50,98 2,50" fill="#0f172a" />

        {/* Top Diamond: Flammability (Red) */}
        <polygon points="50,3 73.5,26.5 50,50 26.5,26.5" fill="#dc2626" stroke="#0f172a" strokeWidth="1.5" />
        <text x="50" y="32.5" textAnchor="middle" fill="#ffffff" fontSize="17" fontWeight="900">
          {f}
        </text>

        {/* Left Diamond: Health (Blue) */}
        <polygon points="26.5,26.5 50,50 26.5,73.5 3,50" fill="#2563eb" stroke="#0f172a" strokeWidth="1.5" />
        <text x="26.5" y="56" textAnchor="middle" fill="#ffffff" fontSize="17" fontWeight="900">
          {h}
        </text>

        {/* Right Diamond: Instability / Reactivity (Yellow) */}
        <polygon points="73.5,26.5 97,50 73.5,73.5 50,50" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
        <text x="73.5" y="56" textAnchor="middle" fill="#0f172a" fontSize="17" fontWeight="900">
          {r}
        </text>

        {/* Bottom Diamond: Special Hazard (White) */}
        <polygon points="50,50 73.5,73.5 50,97 26.5,73.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        <text
          x="50"
          y={sp ? '79.5' : '78'}
          textAnchor="middle"
          fill={sp === 'W' || sp === 'OX' ? '#dc2626' : '#0f172a'}
          fontSize={sp.length >= 2 ? '12.5' : '15'}
          fontWeight="900"
        >
          {sp || '-'}
        </text>

        {/* Official horizontal strikethrough bar on W per NFPA 704 */}
        {sp === 'W' && (
          <line x1="39" y1="74" x2="61" y2="74" stroke="#dc2626" strokeWidth="2.1" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
};

export const NFPA704InterpretationPanel: React.FC<{
  nfpa: NFPA704Scores;
}> = ({ nfpa }) => {
  const spText = NFPA_SPECIAL_LABELS[nfpa.special || ''] || NFPA_SPECIAL_LABELS[''];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
      <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
        <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-black flex items-center justify-center shrink-0 tabular-nums">
          {toPersianDigits(nfpa.health)}
        </span>
        <div>
          <div className="font-bold text-blue-800">خطر سلامت (آبی - چپ)</div>
          <div className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
            {NFPA_HEALTH_LABELS[nfpa.health]}
          </div>
        </div>
      </div>

      <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
        <span className="w-6 h-6 rounded-lg bg-red-600 text-white font-black flex items-center justify-center shrink-0 tabular-nums">
          {toPersianDigits(nfpa.flammability)}
        </span>
        <div>
          <div className="font-bold text-red-700">خطر اشتعال (قرمز - بالا)</div>
          <div className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
            {NFPA_FLAMMABILITY_LABELS[nfpa.flammability]}
          </div>
        </div>
      </div>

      <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
        <span className="w-6 h-6 rounded-lg bg-yellow-400 text-slate-900 font-black flex items-center justify-center shrink-0 tabular-nums">
          {toPersianDigits(nfpa.instability)}
        </span>
        <div>
          <div className="font-bold text-amber-800">ناپایداری / واکنش‌پذیری (زرد - راست)</div>
          <div className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
            {NFPA_INSTABILITY_LABELS[nfpa.instability]}
          </div>
        </div>
      </div>

      <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
        <span className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-300 text-slate-900 font-black flex items-center justify-center shrink-0 font-mono text-[11px]">
          {nfpa.special || '-'}
        </span>
        <div>
          <div className="font-bold text-slate-800">خطر خاص (سفید - پایین)</div>
          <div className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{spText}</div>
        </div>
      </div>
    </div>
  );
};
