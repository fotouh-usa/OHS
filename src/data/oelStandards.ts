// ============================================================================
// OEL Standards & Reference Library (بانک حدود مجاز مواجهه شغلی OEL-Iran 1400 / ACGIH / ISO / IESNA)
// Extracted directly from Ministry of Health OEL 1400 (5th Ed.) & attached Reference Report
// ============================================================================

import type { OelStandardEntry, MetalFumeElementRow, BtexAnalyteRow } from '../types/index.ts';

export interface NoisePermittedRow {
  splDb: number;
  durationTextFa: string;
  durationHours: number;
}

export const NOISE_PERMITTED_DURATION_TABLE: NoisePermittedRow[] = [
  { splDb: 80, durationTextFa: '۲۴ ساعت', durationHours: 24 },
  { splDb: 82, durationTextFa: '۱۶ ساعت (تراز اقدام)', durationHours: 16 },
  { splDb: 85, durationTextFa: '۸ ساعت (حد مجاز TWA)', durationHours: 8 },
  { splDb: 88, durationTextFa: '۴ ساعت', durationHours: 4 },
  { splDb: 91, durationTextFa: '۲ ساعت', durationHours: 2 },
  { splDb: 94, durationTextFa: '۱ ساعت', durationHours: 1 },
  { splDb: 97, durationTextFa: '۳۰ دقیقه', durationHours: 0.5 },
  { splDb: 100, durationTextFa: '۱۵ دقیقه', durationHours: 0.25 },
  { splDb: 103, durationTextFa: '۷.۵ دقیقه', durationHours: 0.125 },
  { splDb: 106, durationTextFa: '۳.۷۵ دقیقه', durationHours: 0.0625 }
];

export const IESNA_LIGHTING_PRESETS: {
  code: string;
  titleFa: string;
  requiredLux: number;
  categoryFa: string;
  uniformityMin: number;
}[] = [
  { code: 'IES-G100', titleFa: 'انبار عمومی / راهروها / فضای تردد عمومی', requiredLux: 100, categoryFa: 'عمومی و انبار', uniformityMin: 0.6 },
  { code: 'IES-G150', titleFa: 'رختکن / سرویس بهداشتی / بارگیری و لجستیک', requiredLux: 150, categoryFa: 'عمومی و پشتیبانی', uniformityMin: 0.6 },
  { code: 'IES-M200', titleFa: 'کارهای صنعتی درشت (پرس‌کاری، ورق‌کاری و جوشکاری عمومی)', requiredLux: 200, categoryFa: 'تولید صنعتی', uniformityMin: 0.6 },
  { code: 'IES-M250', titleFa: 'جوشکاری و مونتاژ معمولی (سندبلاست، مونتاژ، پولیش عمومی)', requiredLux: 250, categoryFa: 'تولید صنعتی', uniformityMin: 0.6 },
  { code: 'IES-F300', titleFa: 'ماشین‌کاری متوسط، مونتاژ تابلو برق، سالن تولید اصلی و اداری', requiredLux: 300, categoryFa: 'اداری / ماشین‌کاری', uniformityMin: 0.6 },
  { code: 'IES-P500', titleFa: 'کنترل کیفیت، آزمایشگاه، ماشین‌کاری دقیق و اتاق کار رنگ', requiredLux: 500, categoryFa: 'دقیق و آزمایشگاه', uniformityMin: 0.6 },
  { code: 'IES-X750', titleFa: 'بازرسی رنگ و عیوب سطحی بسیار دقیق / مونتاژ ظریف', requiredLux: 750, categoryFa: 'بازرسی ظریف', uniformityMin: 0.7 },
  { code: 'IES-OUT50', titleFa: 'محوطه باز صنعتی و بارانداز', requiredLux: 50, categoryFa: 'روشنایی معابر و محوطه', uniformityMin: 0.33 }
];

export const VIBRATION_STANDARDS = {
  wbv: {
    standardName: 'ISO 2631-1 / OEL-Iran 1400',
    actionLevelMs2: 0.5,
    oelMs2: 0.85,
    criticalCeilMs2: 1.15,
    unit: 'm/s²'
  },
  hav: {
    standardName: 'ISO 5349 / EU 2002/44/EC / ANSI 2.70',
    actionLevelMs2: 2.5,
    oelMs2: 5.0,
    criticalCeilMs2: 5.0,
    unit: 'm/s²'
  }
};

export interface MetalFumeStandardSpec {
  symbol: string;
  nameFa: string;
  baseOelMgM3: number;
  irsstGroup: '1A' | '1B' | '1C' | '2' | '3' | '4';
  healthEffectSummary: string;
}

export const METAL_FUMES_16_STANDARDS: MetalFumeStandardSpec[] = [
  { symbol: 'Al', nameFa: 'آلومینیوم (ذرات قابل تنفس)', baseOelMgM3: 1, irsstGroup: '3', healthEffectSummary: 'آلوئولیت ریوی و پنوموکونیوزیس' },
  { symbol: 'Cd', nameFa: 'کادمیوم و ترکیبات', baseOelMgM3: 0.01, irsstGroup: '4', healthEffectSummary: 'آسیب کلیوی، ریه، استخوان و سرطان‌زایی' },
  { symbol: 'Co', nameFa: 'کبالت و ترکیبات معدنی', baseOelMgM3: 0.02, irsstGroup: '4', healthEffectSummary: 'آسم شغلی، التهاب ریه و کاردیومیوپاتی' },
  { symbol: 'Cr', nameFa: 'کروم فلزی و ترکیبات سه‌ظرفیتی', baseOelMgM3: 0.5, irsstGroup: '4', healthEffectSummary: 'تحریک پوست و مجاری تنفسی فوقانی' },
  { symbol: 'Cu', nameFa: 'مس (فیوم)', baseOelMgM3: 0.2, irsstGroup: '1B', healthEffectSummary: 'تب دود فلزی، تحریک مخاطی و کبد' },
  { symbol: 'Fe', nameFa: 'اکسید آهن (فیوم و گردوغبار)', baseOelMgM3: 5, irsstGroup: '3', healthEffectSummary: 'سیدروزیس (رسوب آهن در بافت ریه)' },
  { symbol: 'Mg', nameFa: 'منیزیم اکسید (فیوم قابل استنشاق)', baseOelMgM3: 10, irsstGroup: '3', healthEffectSummary: 'تحریک چشم و دستگاه تنفس' },
  { symbol: 'Li', nameFa: 'لیتیم هیدرید / ترکیبات', baseOelMgM3: 0.025, irsstGroup: '1B', healthEffectSummary: 'خورندگی مجاری تنفسی و سوختگی مخاط' },
  { symbol: 'Mn', nameFa: 'منگنز و ترکیبات معدنی', baseOelMgM3: 0.02, irsstGroup: '4', healthEffectSummary: 'منگنیسم (اختلال سیستم عصبی مرکزی)' },
  { symbol: 'Mo', nameFa: 'مولیبدن (ترکیبات نامحلول قابل استنشاق)', baseOelMgM3: 10, irsstGroup: '3', healthEffectSummary: 'تحریک دستگاه تنفس و ریه' },
  { symbol: 'Ni', nameFa: 'نیکل و ترکیبات نامحلول', baseOelMgM3: 0.2, irsstGroup: '4', healthEffectSummary: 'درماتیت آلرژیک، رینیت، سرطان ریه و سینوس' },
  { symbol: 'Pb', nameFa: 'سرب و ترکیبات معدنی', baseOelMgM3: 0.05, irsstGroup: '4', healthEffectSummary: 'آنمی، نفروپاتی، آسیب سیستم عصبی و تولیدمثل' },
  { symbol: 'Sn', nameFa: 'قلع (اکسید و ترکیبات معدنی)', baseOelMgM3: 2, irsstGroup: '3', healthEffectSummary: 'استنوزیس (تجمع بی‌ضرر در ریه)' },
  { symbol: 'Zn', nameFa: 'اکسید روی (فیوم قابل تنفس)', baseOelMgM3: 2, irsstGroup: '1B', healthEffectSummary: 'تب دود فلزی (Metal Fume Fever)' },
  { symbol: 'Ti', nameFa: 'تیتانیوم دی‌اکسید', baseOelMgM3: 10, irsstGroup: '3', healthEffectSummary: 'تحریک خفیف تنفسی و ریه' },
  { symbol: 'Sb', nameFa: 'آنتیموان و ترکیبات', baseOelMgM3: 0.5, irsstGroup: '4', healthEffectSummary: 'تحریک دستگاه تنفسی، ریه، پوست و قلب' }
];

export const createDefaultMetalFumeRows = (): MetalFumeElementRow[] =>
  METAL_FUMES_16_STANDARDS.map(spec => ({
    symbol: spec.symbol,
    nameFa: spec.nameFa,
    sampleUg: 0,
    blankUg: 0,
    baseOelMgM3: spec.baseOelMgM3,
    irsstGroup: spec.irsstGroup,
    healthEffectSummary: spec.healthEffectSummary,
    concentrationMgM3: 0,
    twaMgM3: 0,
    adjustedOelMgM3: spec.baseOelMgM3,
    status: 'compliant'
  }));

export const BTEX_STANDARDS: Omit<BtexAnalyteRow, 'frontUg' | 'backUg' | 'blankUg' | 'concentrationPpm' | 'twaPpm' | 'adjustedOelPpm' | 'status'>[] = [
  { analyteKey: 'benzene', nameEn: 'Benzene', nameFa: 'بنزن', molecularWeight: 78.11, baseOelPpm: 0.5, irsstGroup: '1C' },
  { analyteKey: 'toluene', nameEn: 'Toluene', nameFa: 'تولوئن', molecularWeight: 92.14, baseOelPpm: 20, irsstGroup: '4' },
  { analyteKey: 'ethylbenzene', nameEn: 'Ethylbenzene', nameFa: 'اتیل‌بنزن', molecularWeight: 106.17, baseOelPpm: 20, irsstGroup: '2' },
  { analyteKey: 'mp_xylene', nameEn: 'm,p-Xylene', nameFa: 'متا و پارا زایلن', molecularWeight: 106.16, baseOelPpm: 100, irsstGroup: '2' },
  { analyteKey: 'o_xylene', nameEn: 'o-Xylene', nameFa: 'ارتو زایلن', molecularWeight: 106.16, baseOelPpm: 100, irsstGroup: '2' }
];

export const createDefaultBtexRows = (): BtexAnalyteRow[] =>
  BTEX_STANDARDS.map(spec => ({
    ...spec,
    frontUg: 0,
    backUg: 0,
    blankUg: 0,
    concentrationPpm: 0,
    twaPpm: 0,
    adjustedOelPpm: spec.baseOelPpm,
    status: 'compliant'
  }));

export const AMBIENT_GAS_PRESETS = [
  { gasCode: 'CO' as const, gasNameFa: 'منوکسید کربن (CO)', unit: 'ppm' as const, oelMax: 25 },
  { gasCode: 'CH4' as const, gasNameFa: 'متان (CH₄)', unit: 'ppm' as const, oelMax: 1000 },
  { gasCode: 'O2' as const, gasNameFa: 'اکسیژن محیطی (O₂)', unit: '%' as const, oelMin: 19.5, oelMax: 23.5 },
  { gasCode: 'H2S' as const, gasNameFa: 'هیدروژن سولفید (H₂S)', unit: 'ppm' as const, oelMax: 1 }
];

export const IRSST_GROUPS_GUIDE: { group: '1A' | '1B' | '1C' | '2' | '3' | '4'; labelFa: string; descFa: string }[] = [
  { group: '1A', labelFa: 'گروه 1A — بدون تعدیل', descFa: 'آلاینده‌های دارای سقف مجاز فوری (Ceiling)؛ هیچ تعدیلی برای اضافه‌کاری مجاز نیست.' },
  { group: '1B', labelFa: 'گروه 1B — بدون تعدیل (تحریکی سریع)', descFa: 'موادی که اثر تحریکی سریع دارند (مانند فیوم مس و اکسید روی)؛ حد مجاز ثابت باقی می‌ماند.' },
  { group: '1C', labelFa: 'گروه 1C — اثر تجمعی/فنی ثابت', descFa: 'محدودیت‌های تکنیکی یا سرطان‌زا (مانند بنزن 0.5 ppm و آزبست)؛ عدم تعدیل برای شیفت طولانی.' },
  { group: '2', labelFa: 'گروه 2 — تعدیل روزانه (Brief & Scala)', descFa: 'تأثیر در یک شیفت کاری؛ با فرمول روزانه RF = (8/h) × ((24-h)/16) تعدیل می‌شود.' },
  { group: '3', labelFa: 'گروه 3 — تعدیل هفتگی', descFa: 'نیمه‌عمر طولانی‌تر؛ با فرمول هفتگی RF = (40/hw) × ((168-hw)/128) تعدیل می‌شود.' },
  { group: '4', labelFa: 'گروه 4 — تعدیل دوگانه (روزانه و هفتگی)', descFa: 'اعمـال سخت‌گیرانه‌ترین ضریب بین تعدیل روزانه و هفتگی (معمولاً برای فلزات سنگین و حلال‌های تجمعی).' }
];

export const OEL_STANDARDS_LIBRARY: OelStandardEntry[] = [
  {
    id: 'oel_noise_twa',
    family: 'physical_noise',
    familyLabelFa: 'صوت و تراز فشار صوت',
    nameFa: 'تراز فشار صوت پیوسته معادل ۸ ساعته (Leq 8h)',
    nameEn: 'Occupational Noise Exposure (TLV-TWA)',
    casOrCode: 'OEL-PHY-01',
    twaLimit: '۸۵',
    stelOrActionLevel: 'سطح اقدام: ۸۲ dB(A) | سقف با نرخ تبادل ۳dB',
    unit: 'dB(A)',
    irsstGroup: '—',
    standardSource: 'OEL ایران (ویرایش پنجم ۱۴۰۰) / ACGIH',
    samplingMethod: 'دزیمتری / آنالیز صوت با SLM کالیبره‌شده (TES-1358A / TES-1356)',
    healthEffectsFa: 'افت شنوایی شغلی دائمی (NIHL)، وزوز گوش، افزایش فشار خون و استرس فیزیولوژیک',
    formulaNoteFa: 'T_allowed = 8 / 2^((SPL - 85) / 3)  |  Dose% = 100 × Σ(C_i / T_i)'
  },
  {
    id: 'oel_noise_octave',
    family: 'physical_noise',
    familyLabelFa: 'صوت و تراز فشار صوت',
    nameFa: 'آنالیز فرکانسی صدا (باندهای اکتاو ۶۳ تا ۸۰۰۰ هرتز)',
    nameEn: 'Octave Band Sound Pressure Analysis',
    casOrCode: 'ISO 1999 / ANSI S1.11',
    twaLimit: 'مطابق جدول اکتاو',
    stelOrActionLevel: 'طراحی محفظه آکوستیک و انتخاب ایرماف بر اساس NRR/SNR',
    unit: 'dB',
    standardSource: 'ISO 1999 / OEL ایران',
    samplingMethod: 'آنالیزور فرکانس اکتاو-باند',
    healthEffectsFa: 'ارزیابی فرکانس‌های آسیب‌زای ۴۰۰۰ هرتز و تعیین راندمان گوشی حفاظتی',
    formulaNoteFa: 'مقایسه تراز صوتی هر مرکز فرکانس با منحنی استاندارد و تعیین افت واقعی NRR'
  },
  {
    id: 'oel_lux_industrial',
    family: 'physical_lux',
    familyLabelFa: 'روشنایی محیط کار',
    nameFa: 'شدت روشنایی عمومی و موضعی محیط‌های صنعتی و کارگاهی',
    nameEn: 'Workplace Illuminance (General & Task)',
    casOrCode: 'IESNA / CIE / OEL-1400',
    twaLimit: '۱۰۰ تا ۵۰۰ (بسته به ظرافت کار)',
    stelOrActionLevel: 'شاخص یکنواختی (Emin / Eavg) ≥ ۰.۶۰',
    unit: 'Lux',
    standardSource: 'کتابچه حدود مجاز ایران / IESNA (جداول ۳گانه)',
    samplingMethod: 'لوکس‌متر کالیبره‌شده (TES-1334) با شبکه‌بندی ۲×۲ متر',
    healthEffectsFa: 'خستگی چشم، سردرد، خطای دید، افت دقت اپراتور و افزایش حوادث ناشی از کار',
    formulaNoteFa: 'Uniformity = E_min / E_avg ≥ 0.60 (داخلی) و ≥ 0.33 (فضای باز)'
  },
  {
    id: 'oel_vib_wbv',
    family: 'physical_vibration',
    familyLabelFa: 'ارتعاش کل بدن و دست-بازو',
    nameFa: 'ارتعاش تمام بدن (Whole Body Vibration - WBV)',
    nameEn: 'Whole Body Vibration A(8)',
    casOrCode: 'ISO 2631-1',
    twaLimit: '۰.۸۵ (مرز خطر تا ۱.۱۵)',
    stelOrActionLevel: 'سطح اقدام (AL): ۰.۵۰ m/s²',
    unit: 'm/s²',
    standardSource: 'ISO 2631-1 / OEL ایران ۱۴۰۰',
    samplingMethod: 'شتاب‌سنج سه‌محوره صندلی (SVANTEK 106 + SV38V، فیلتر Wd/Wk)',
    healthEffectsFa: 'کمردردهای مزمن، فتق دیسک بین‌مهره‌ای، اختلالات گوارشی و سیستم تعادلی',
    formulaNoteFa: 'a_total = √(ax² + ay² + az²)  |  A(8) = a_total × √(T / 8)'
  },
  {
    id: 'oel_vib_hav',
    family: 'physical_vibration',
    familyLabelFa: 'ارتعاش کل بدن و دست-بازو',
    nameFa: 'ارتعاش دست و بازو (Hand-Arm Vibration - HAV)',
    nameEn: 'Hand-Arm Vibration A(8)',
    casOrCode: 'ISO 5349 / EU 2002/44/EC',
    twaLimit: '۵.۰',
    stelOrActionLevel: 'سطح اقدام (AL): ۲.۵ m/s²',
    unit: 'm/s²',
    standardSource: 'ISO 5349 / ANSI S2.70 / اتحادیه اروپا',
    samplingMethod: 'شتاب‌سنج سه‌محوره متصل به دسته ابزار (فیلتر Wh)',
    healthEffectsFa: 'سندرم لرزش دست-بازو (HAVS)، پدیده انگشت سفید (رینود) و آسیب عصبی-مفصلی',
    formulaNoteFa: 'A(8) = √(ax² + ay² + az²) × √(T / 8)'
  },
  {
    id: 'oel_dust_resp',
    family: 'chemical_dust',
    familyLabelFa: 'گرد و غبار کل و قابل تنفس',
    nameFa: 'ذرات مزاحم قابل تنفس (Respirable) و قابل استنشاق (Inhalable)',
    nameEn: 'PNOR Respirable / Inhalable Dust',
    casOrCode: 'NIOSH 0600 / 0500',
    twaLimit: '۳ (قابل تنفس) / ۱۰ (قابل استنشاق)',
    stelOrActionLevel: 'نصف حد مجاز (۱.۵ / ۵ mg/m³)',
    unit: 'mg/m³',
    irsstGroup: 'گروه ۳',
    standardSource: 'OEL ایران ۱۴۰۰ / ACGIH',
    samplingMethod: 'گراویمتری — فیلتر PVC 37mm + سیکلون آلومینیومی با دبی ۱.۷ تا ۲.۲ L/min',
    healthEffectsFa: 'تحریک مجاری تنفسی، برونشیت مزمن و کاهش ظرفیت حیاتی ریه',
    formulaNoteFa: 'C = ((W2 - W1) - (B2 - B1)) × 1000 / V_L  |  TWA = C × t_exp / 480'
  },
  {
    id: 'oel_oil_mist',
    family: 'chemical_oil_mist',
    familyLabelFa: 'میست روغن و سیالات برش',
    nameFa: 'میست روغن‌های معدنی (Oil Mist, Mineral)',
    nameEn: 'Mineral Oil Mist',
    casOrCode: 'NIOSH 5026 / CAS 8012-95-1',
    twaLimit: '۵',
    stelOrActionLevel: 'STEL: ۱۰ mg/m³',
    unit: 'mg/m³',
    irsstGroup: 'گروه ۴',
    standardSource: 'OEL ایران ۱۴۰۰ / OSHA PEL / NIOSH REL',
    samplingMethod: 'فیلتر PVC + استخراج تتراکلرید کربن و طیف‌سنجی مادون قرمز (FTIR)',
    healthEffectsFa: 'پنومونی لیپوئیدی، التهاب مجاری هوایی و درماتیت تماسی',
    formulaNoteFa: 'محاسبه غلظت آزمایشگاهی × ضریب تعدیل شیفت کاری'
  },
  {
    id: 'oel_silica',
    family: 'chemical_silica',
    familyLabelFa: 'سیلیس کریستالی (SiO₂)',
    nameFa: 'سیلیس کریستالی آزاد — کوارتز و کریستوبالیت (بخش قابل تنفس)',
    nameEn: 'Crystalline Silica (Respirable Quartz)',
    casOrCode: 'NIOSH 7601/7602 | CAS 14808-60-7',
    twaLimit: '۰.۰۲۵',
    stelOrActionLevel: 'سطح اقدام: ۰.۰۱۲۵ mg/m³ (مشمولیت گروه ب سخت و زیان‌آور)',
    unit: 'mg/m³',
    irsstGroup: 'گروه ۴',
    standardSource: 'ACGIH TLV-TWA / OEL ایران ۱۴۰۰ (ویرایش پنجم)',
    samplingMethod: 'سیکلون نایلونی ۱۰mm + فیلتر PVC و قرائت طیف‌سنجی مرئی/FTIR',
    healthEffectsFa: 'سیلیکوزیس (فیبروز پیشرونده ریه)، افزایش ریسک سل و سرطان ریه (گروه ۱ IARC)',
    formulaNoteFa: 'به دلیل نیمه‌عمر بالا در ریه، مشمول تعدیل گروه ۴ یا مقایسه سخت‌گیرانه است'
  },
  {
    id: 'oel_asbestos',
    family: 'chemical_asbestos',
    familyLabelFa: 'الیاف آزبست (پنبه نسوز)',
    nameFa: 'الیاف آزبست (کریزوتیل، آموزیت، کروسیدولیت)',
    nameEn: 'Asbestos Fibers (All Forms)',
    casOrCode: 'NIOSH 7400 | CAS 1332-21-4',
    twaLimit: '۰.۱',
    stelOrActionLevel: 'مشخص‌کننده ممنوعیت کار بدون ایزولاسیون و ماسک P100',
    unit: 'f/cc',
    irsstGroup: 'گروه 1C (بدون تعدیل)',
    standardSource: 'OEL ایران / ACGIH / NIOSH 7400 (PCM + گرتیکول Walton-Beckett)',
    samplingMethod: 'فیلتر MCE 25mm با کاول رسانا، دبی ۰.۵ تا ۱۶ L/min و شمارش میکروسکوپ کنتراست فاز',
    healthEffectsFa: 'آزبستوزیس، مزوتلیومای پلور و صفاق، سرطان ریه و حنجره',
    formulaNoteFa: 'E = ((F/nf) - (B/nb)) / Af  |  C = (E × Ac) / (V_L × 1000)'
  },
  {
    id: 'oel_mn',
    family: 'chemical_metals',
    familyLabelFa: 'فیوم و عناصر فلزی (۱۶ عنصر)',
    nameFa: 'منگنز و ترکیبات معدنی (بخش قابل تنفس / کلی)',
    nameEn: 'Manganese & Inorganic Compounds',
    casOrCode: 'NIOSH 7303 / OSHA ID-121',
    twaLimit: '۰.۰۲ (قابل تنفس) / ۰.۱ (استنشاقی)',
    stelOrActionLevel: 'تعدیل گروه ۴ برای اضافه‌کاری هفتگی',
    unit: 'mg/m³',
    irsstGroup: 'گروه ۴',
    standardSource: 'OEL ایران ۱۴۰۰ / ACGIH',
    samplingMethod: 'فیلتر استرسلولز 37mm + هضم اسیدی + ICP-OES',
    healthEffectsFa: 'منگنیسم (پارکینسونیسم شغلی و آسیب جبران‌ناپذیر سیستم عصبی مرکزی)',
    formulaNoteFa: 'C = (Sample_ug - Blank_ug) / Volume_L'
  },
  {
    id: 'oel_cr_ni_pb',
    family: 'chemical_metals',
    familyLabelFa: 'فیوم و عناصر فلزی (۱۶ عنصر)',
    nameFa: 'کروم، نیکل، سرب، کادمیوم، کبالت، مس، آهن، روی و سایر عناصر جدول ۱۶گانه',
    nameEn: '16 Welding & Grinding Metal Fumes Panel',
    casOrCode: 'NIOSH 7300/7303 / OSHA ID-121',
    twaLimit: 'Cd: 0.01 | Co: 0.02 | Pb: 0.05 | Ni: 0.2 | Cu: 0.2 | Cr: 0.5 | Zn: 2 | Fe: 5',
    stelOrActionLevel: 'مقایسه TWA با حد مجاز تعدیل‌یافته (Brief & Scala / IRSST)',
    unit: 'mg/m³',
    irsstGroup: 'گروه 1B / 3 / 4',
    standardSource: 'OEL ایران ۱۴۰۰ (صفحه ۱۸ گزارش مرجع)',
    samplingMethod: 'پمپ نمونه‌بردار فردی + فیلتر MCE 0.8µm + ICP-OES',
    healthEffectsFa: 'تب دود فلزی، سمیت عصبی-کلیوی (سرب/کادمیوم)، آسم و سرطان‌زایی (نیکل/کروم VI)',
    formulaNoteFa: 'هر ۱۶ عنصر هم‌زمان با یک نمونه آنالیز و با حدود اختصاصی خود سنجیده می‌شوند'
  },
  {
    id: 'oel_benzene',
    family: 'chemical_btex',
    familyLabelFa: 'حلال‌های آروماتیک BTEX',
    nameFa: 'بنزن (Benzene)',
    nameEn: 'Benzene',
    casOrCode: 'NIOSH 1501 | CAS 71-43-2',
    twaLimit: '۰.۵',
    stelOrActionLevel: 'STEL: ۲.۵ ppm | سرطان‌زای قطعی گروه A1',
    unit: 'ppm',
    irsstGroup: 'گروه 1C (بدون تعدیل)',
    standardSource: 'OEL ایران ۱۴۰۰ / ACGIH',
    samplingMethod: 'لوله زغال فعال (Charcoal Tube 100/50mg) + GC-FID',
    healthEffectsFa: 'لوسمی (سرطان خون)، آنمی آپلاستیک و سرکوب مغز استخوان',
    formulaNoteFa: 'ppm = (mg/m³ × 24.45) / MW (78.11)'
  },
  {
    id: 'oel_ethylbenzene_toluene',
    family: 'chemical_btex',
    familyLabelFa: 'حلال‌های آروماتیک BTEX',
    nameFa: 'تولوئن، اتیل‌بنزن و زایلن‌ها (m,p,o-Xylene)',
    nameEn: 'Toluene / Ethylbenzene / Xylenes',
    casOrCode: 'NIOSH 1501',
    twaLimit: 'تولوئن: ۲۰ | اتیل‌بنزن: ۲۰ | زایلن‌ها: ۱۰۰',
    stelOrActionLevel: 'اتیل‌بنزن دارای ریسک اتوتوکسیسیتی هم‌افزا با صدا',
    unit: 'ppm',
    irsstGroup: 'گروه ۲ / ۴',
    standardSource: 'OEL ایران ۱۴۰۰ / ACGIH',
    samplingMethod: 'لوله زغال فعال (بخش جلو و عقب) + استخراج CS₂ + GC-FID',
    healthEffectsFa: 'دپرسیون سیستم عصبی مرکزی، آسیب کبدی-کلیوی و تشدید افت شنوایی ناشی از صدا',
    formulaNoteFa: 'تعدیل روزانه/چهارگانه بر اساس ساعات شیفت + بررسی شکست (Breakthrough) بخش Back'
  },
  {
    id: 'oel_co_gas',
    family: 'chemical_gas',
    familyLabelFa: 'گازهای محیطی و سمی',
    nameFa: 'منوکسید کربن (CO)، اکسیژن (O₂)، متان (CH₄) و H₂S',
    nameEn: 'Ambient Gases (CO, O2, CH4, H2S)',
    casOrCode: 'CAS 630-08-0 / OSHA',
    twaLimit: 'CO: ۲۵ | H2S: ۱ | O2: ۱۹.۵–۲۳.۵٪ | CH4: ۱۰۰۰ ppm',
    stelOrActionLevel: 'سقف CO: ۲۰۰ ppm (تداخل با هموگلوبین و تشکیل COHb)',
    unit: 'ppm / %',
    irsstGroup: 'گروه 1A / 2',
    standardSource: 'OEL ایران ۱۴۰۰ / ACGIH (جدول COHb صفحه ۲۱)',
    samplingMethod: 'گازسنج چندگانه الکتروشیمیایی/مادون قرمز کالیبره‌شده',
    healthEffectsFa: 'هیپوکسی بافتی، سردرد و سرگیجه (در COHb > 10%)، بیهوشی و خفگی',
    formulaNoteFa: 'مقایسه مستقیم قرائت با حد مجاز TWA/STEL و حدود انفجار LEL برای متان'
  },
  {
    id: 'oel_ergo_reba_rosa',
    family: 'ergonomics',
    familyLabelFa: 'ارگونومی (REBA / ROSA / RULA)',
    nameFa: 'ارزیابی پوسچر کاری REBA و محیط اداری ROSA',
    nameEn: 'REBA (1-15) & ROSA (1-10) Ergonomic Assessment',
    casOrCode: 'ISO 11226 / Hignett & McAtamney',
    twaLimit: 'REBA ≤ ۳ | ROSA < ۵',
    stelOrActionLevel: 'REBA 4-7: متوسط | 8-10: زیاد | ≥11: بسیار زیاد (اقدام فوری)',
    unit: 'امتیاز',
    standardSource: 'روش استاندارد REBA و ROSA (صفحات ۲۲-۲۳ گزارش)',
    samplingMethod: 'مشاهده و کدگذاری زوایای تنه، گردن، پا، بازو، ساعد، مچ، بار و چرخش',
    healthEffectsFa: 'اختلالات اسکلتی-عضلانی مرتبط با کار (WMSDs)، کمردرد و سندرم تونل کارپال',
    formulaNoteFa: 'REBA Final = Table C(Score A, Score B) + Activity Score  |  ROSA < 5 مناسب'
  }
];
