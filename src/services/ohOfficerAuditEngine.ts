// ============================================================================
// Ministry of Health 44-Item Occupational Health Officer Evaluation Engine
// موتور چک‌لیست ۴۴ بندی ارزشیابی مسئولین بهداشت حرفه‌ای و تجمیع خودکار داده‌های شهرستان
// ============================================================================

import { db } from './storage';
import { CountyDashboardSnapshot, CountyEnterpriseRecord } from './countyHealthEngine';

export type AuditDomainId =
  | 'general_structural'
  | 'training_culture'
  | 'occupational_medicine'
  | 'oh_technical';

export type AutoFillSourceModule =
  | 'occupational_medicine'
  | 'ergonomics_risk'
  | 'safety_committee'
  | 'chemical_sds'
  | 'physical_lab'
  | 'manual_inspector';

export type AuditQualificationStatus = 'APPROVED' | 'CONDITIONAL' | 'REJECTED';

export interface ChecklistItemDefinition {
  itemId: number; // 1..44
  domain: AuditDomainId;
  titleFa: string;
  maxScore: number;
  autoFillSource: AutoFillSourceModule;
  evidenceHintFa: string;
}

export interface AuditDomainMeta {
  id: AuditDomainId;
  titleFa: string;
  shortTitleFa: string;
  itemCount: number;
  maxPoints: number;
  colorHex: string;
  bgSoftClass: string;
  textClass: string;
}

export const AUDIT_DOMAINS: AuditDomainMeta[] = [
  {
    id: 'general_structural',
    titleFa: 'بخش ۱: عمومی و ساختاری',
    shortTitleFa: 'عمومی و ساختاری',
    itemCount: 9,
    maxPoints: 21,
    colorHex: '#0284C7',
    bgSoftClass: 'bg-sky-50 border-sky-200',
    textClass: 'text-sky-700'
  },
  {
    id: 'training_culture',
    titleFa: 'بخش ۲: آموزش و فرهنگ‌سازی',
    shortTitleFa: 'آموزش و فرهنگ‌سازی',
    itemCount: 5,
    maxPoints: 9,
    colorHex: '#7C3AED',
    bgSoftClass: 'bg-violet-50 border-violet-200',
    textClass: 'text-violet-700'
  },
  {
    id: 'occupational_medicine',
    titleFa: 'بخش ۳: طب کار و سلامت شاغلین',
    shortTitleFa: 'طب کار و سلامت',
    itemCount: 8,
    maxPoints: 16,
    colorHex: '#059669',
    bgSoftClass: 'bg-emerald-50 border-emerald-200',
    textClass: 'text-emerald-700'
  },
  {
    id: 'oh_technical',
    titleFa: 'بخش ۴: تخصصی بهداشت حرفه‌ای و کنترل عوامل',
    shortTitleFa: 'تخصصی و کنترل عوامل',
    itemCount: 22,
    maxPoints: 54,
    colorHex: '#D97706',
    bgSoftClass: 'bg-amber-50 border-amber-200',
    textClass: 'text-amber-700'
  }
];

export const AUTO_FILL_SOURCES_META: Record<
  AutoFillSourceModule,
  {
    id: AutoFillSourceModule;
    labelFa: string;
    bandsRangeFa: string;
    colorHex: string;
    bgClass: string;
    textClass: string;
  }
> = {
  occupational_medicine: {
    id: 'occupational_medicine',
    labelFa: 'ماژول طب کار',
    bandsRangeFa: 'بندهای ۱۵ تا ۲۱',
    colorHex: '#059669',
    bgClass: 'bg-emerald-50 border-emerald-200',
    textClass: 'text-emerald-700'
  },
  ergonomics_risk: {
    id: 'ergonomics_risk',
    labelFa: 'ماژول ارگونومی و ریسک',
    bandsRangeFa: 'بندهای ۲۶، ۲۷، ۳۱، ۳۲',
    colorHex: '#7C3AED',
    bgClass: 'bg-violet-50 border-violet-200',
    textClass: 'text-violet-700'
  },
  safety_committee: {
    id: 'safety_committee',
    labelFa: 'کمیته حفاظت و صورتجلسات',
    bandsRangeFa: 'بندهای ۶، ۷، ۳۵، ۳۶',
    colorHex: '#0284C7',
    bgClass: 'bg-sky-50 border-sky-200',
    textClass: 'text-sky-700'
  },
  chemical_sds: {
    id: 'chemical_sds',
    labelFa: 'ماژول ایمنی شیمیایی و SDS',
    bandsRangeFa: 'بندهای ۳۹ تا ۴۲',
    colorHex: '#E11D48',
    bgClass: 'bg-rose-50 border-rose-200',
    textClass: 'text-rose-700'
  },
  physical_lab: {
    id: 'physical_lab',
    labelFa: 'پایش‌های فیزیکی و آزمایشگاه',
    bandsRangeFa: 'بندهای ۲۸، ۲۹، ۳۰، ۳۳',
    colorHex: '#D97706',
    bgClass: 'bg-amber-50 border-amber-200',
    textClass: 'text-amber-700'
  },
  manual_inspector: {
    id: 'manual_inspector',
    labelFa: 'ارزیابی میدانی بازرس',
    bandsRangeFa: 'بازدید مستقیم کارگاه',
    colorHex: '#475569',
    bgClass: 'bg-slate-50 border-slate-200',
    textClass: 'text-slate-700'
  }
};

// Complete 44-Item Standard Checklist (21 + 9 + 16 + 54 = 100 dynamic points)
export const OH_CHECKLIST_44_ITEMS: ChecklistItemDefinition[] = [
  // Domain 1: General & Structural (9 items = 21 pts)
  {
    itemId: 1,
    domain: 'general_structural',
    titleFa: 'اخذ و اعتبار تأییدیه شروع به کار مسئول بهداشت حرفه‌ای از مرکز بهداشت',
    maxScore: 3,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'شماره نامه تأییدیه و تاریخ اعتبار در پرونده کارگاه'
  },
  {
    itemId: 2,
    domain: 'general_structural',
    titleFa: 'حضور منظم مسئول بهداشت مطابق برنامه ساعات کاری هفتگی اعلام‌شده',
    maxScore: 3,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'تطبیق جدول حضور هفتگی و گزارش تردد'
  },
  {
    itemId: 3,
    domain: 'general_structural',
    titleFa: 'هماهنگی مستمر و شرکت در جلسات هماهنگی شبکه بهداشت شهرستان',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'لیست حضور جلسات فصلی مرکز بهداشت'
  },
  {
    itemId: 4,
    domain: 'general_structural',
    titleFa: 'دسترسی به قوانین، آیین‌نامه‌ها و کتاب حدود مجاز OEL به‌روز وزارت بهداشت',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'وجود آرشیو آیین‌نامه‌ها و دستورالعمل‌های اجرایی'
  },
  {
    itemId: 5,
    domain: 'general_structural',
    titleFa: 'ثبت مستمر نواقص بهداشتی و انعکاس کتبی به کارفرما با پیگیری رسمی',
    maxScore: 3,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'دفتر ثبت مکاتبات داخلی با مدیریت کارگاه'
  },
  {
    itemId: 6,
    domain: 'general_structural',
    titleFa: 'ارسال منظم و به‌موقع صورتجلسات ماهانه کمیته حفاظت فنی و بهداشت کار',
    maxScore: 3,
    autoFillSource: 'safety_committee',
    evidenceHintFa: 'تغذیه خودکار از تاریخچه ارسال جلسات کمیته حفاظت فنی'
  },
  {
    itemId: 7,
    domain: 'general_structural',
    titleFa: 'پیگیری اجرای مصوبات کمیته حفاظت فنی و ثبت درصد تحقق آن‌ها',
    maxScore: 2,
    autoFillSource: 'safety_committee',
    evidenceHintFa: 'تغذیه خودکار از نرخ اجرای مصوبات کمیته'
  },
  {
    itemId: 8,
    domain: 'general_structural',
    titleFa: 'اجرای پروتکل‌های پیشگیری و کنترل بیماری‌های واگیر در محیط کار',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'مستندات گندزدایی، غربالگری و دستورالعمل بیماری‌های واگیر'
  },
  {
    itemId: 9,
    domain: 'general_structural',
    titleFa: 'نگهداری منظم پرونده بازرسی‌ها، اخطاریه‌ها و مستندات مکاتبات نظارتی',
    maxScore: 1,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'بایگانی پرونده نظارتی مرکز بهداشت'
  },

  // Domain 2: Training & Culture (5 items = 9 pts)
  {
    itemId: 10,
    domain: 'training_culture',
    titleFa: 'آموزش کاربرد صحیح، نگهداری و تعویض تجهیزات حفاظت فردی (PPE)',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'سوابق دوره‌های آموزشی PPE و لیست امضای شاغلین'
  },
  {
    itemId: 11,
    domain: 'training_culture',
    titleFa: 'آموزش آمادگی و واکنش در رخدادهای شیمیایی، مسمومیت‌ها و شرایط اضطراری',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'تغذیه از سوابق آموزش و مانورهای اضطراری کارگاه'
  },
  {
    itemId: 12,
    domain: 'training_culture',
    titleFa: 'شرکت مسئول بهداشت در دوره‌های بازآموزی تخصصی مرکز بهداشت شهرستان',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'گواهینامه بازآموزی سالانه مسئول بهداشت'
  },
  {
    itemId: 13,
    domain: 'training_culture',
    titleFa: 'تهیه و نصب پمفلت‌ها، پوسترها و بنرهای هشداردهنده سلامت شغلی',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'تابلوهای آموزشی و هشداردهنده در سالن‌های تولید'
  },
  {
    itemId: 14,
    domain: 'training_culture',
    titleFa: 'اجرای برنامه ممنوعیت استعمال دخانیات و فرهنگ‌سازی محیط کار عاری از دود',
    maxScore: 1,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'تابلوهای ممنوعیت دخانیات و نظارت مستمر'
  },

  // Domain 3: Occupational Medicine & Worker Health (8 items = 16 pts)
  {
    itemId: 15,
    domain: 'occupational_medicine',
    titleFa: 'تشکیل و به‌روزرسانی پرونده الکترونیک سلامت شغلی شاغلین',
    maxScore: 2,
    autoFillSource: 'occupational_medicine',
    evidenceHintFa: 'تغذیه خودکار از تعداد پرونده‌های فعال طب کار'
  },
  {
    itemId: 16,
    domain: 'occupational_medicine',
    titleFa: 'انجام معاینات بدو استخدام برای تمامی شاغلین جدیدالورود پیش از اشتغال',
    maxScore: 2,
    autoFillSource: 'occupational_medicine',
    evidenceHintFa: 'تغذیه خودکار از ثبت معاینات بدو استخدام'
  },
  {
    itemId: 17,
    domain: 'occupational_medicine',
    titleFa: 'برنامه‌ریزی و اجرای منظم معاینات دوره‌ای سالانه (نرخ پوشش)',
    maxScore: 3,
    autoFillSource: 'occupational_medicine',
    evidenceHintFa: 'تغذیه خودکار از درصد پوشش معاینات ادواری'
  },
  {
    itemId: 18,
    domain: 'occupational_medicine',
    titleFa: 'انجام معاینات اختصاصی (ادیومتری، اسپیرومتری، آزمایش‌های اختصاصی) متناسب با مواجهه',
    maxScore: 2,
    autoFillSource: 'occupational_medicine',
    evidenceHintFa: 'تغذیه خودکار از ثبت نتایج ادیومتری و اسپیرومتری'
  },
  {
    itemId: 19,
    domain: 'occupational_medicine',
    titleFa: 'محاسبه و تحلیل شاخص‌های بروز و شیوع بیماری‌های شغلی و مزمن (فشار خون/دیابت)',
    maxScore: 2,
    autoFillSource: 'occupational_medicine',
    evidenceHintFa: 'تغذیه خودکار از آمار تجمیعی بروز و شیوع'
  },
  {
    itemId: 20,
    domain: 'occupational_medicine',
    titleFa: 'گزارش موارد مشکوک به بیماری ناشی از کار و افت شنوایی/تنفسی به مرکز بهداشت',
    maxScore: 2,
    autoFillSource: 'occupational_medicine',
    evidenceHintFa: 'تغذیه خودکار از موارد ارجاع و گزارش مشکوک'
  },
  {
    itemId: 21,
    domain: 'occupational_medicine',
    titleFa: 'پیگیری تعیین شغل مناسب و اعمال محدودیت شغلی برای شاغلین مشروط/بیمار',
    maxScore: 2,
    autoFillSource: 'occupational_medicine',
    evidenceHintFa: 'تغذیه خودکار از پیگیری نظریه مشروط پزشک طب کار'
  },
  {
    itemId: 22,
    domain: 'occupational_medicine',
    titleFa: 'تأمین و کنترل دوره‌ای جعبه‌های کمک‌های اولیه و سازماندهی تیم امداد کارگاه',
    maxScore: 1,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'چک‌لیست کنترل اقلام و تاریخ انقضای جعبه کمک‌های اولیه'
  },

  // Domain 4: Specialized Occupational Hygiene & Hazard Controls (22 items = 54 pts)
  {
    itemId: 23,
    domain: 'oh_technical',
    titleFa: 'تدوین خط‌مشی بهداشت حرفه‌ای و برنامه عملیاتی سالانه کارگاه',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'سند خط‌مشی امضاشده توسط مدیریت ارشد'
  },
  {
    itemId: 24,
    domain: 'oh_technical',
    titleFa: 'بازدید مستمر میدانی از سالن‌ها و ثبت چک‌لیست‌های بازرسی داخلی',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'سوابق بازدیدهای دوره‌ای مسئول بهداشت'
  },
  {
    itemId: 25,
    domain: 'oh_technical',
    titleFa: 'تکمیل و ارسال به‌موقع فرم‌های خوداظهاری بهداشت حرفه‌ای',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'گزارش خوداظهاری ارسالی به شبکه بهداشت'
  },
  {
    itemId: 26,
    domain: 'oh_technical',
    titleFa: 'شناسایی جامع کانون‌های خطر و عوامل زیان‌آور ۵گانه در تمام ایستگاه‌های کاری',
    maxScore: 3,
    autoFillSource: 'ergonomics_risk',
    evidenceHintFa: 'تغذیه خودکار از بانک شناسایی خطرات و ریسک'
  },
  {
    itemId: 27,
    domain: 'oh_technical',
    titleFa: 'ارزیابی ریسک بهداشتی کانون‌های خطر و اولویت‌بندی اقدامات کنترلی',
    maxScore: 5,
    autoFillSource: 'ergonomics_risk',
    evidenceHintFa: 'تغذیه خودکار از ماتریس ارزیابی ریسک و پیگیری ریسک‌های بالا'
  },
  {
    itemId: 28,
    domain: 'oh_technical',
    titleFa: 'برنامه‌ریزی و انجام اندازه‌گیری دوره‌ای عوامل زیان‌آور توسط شرکت معتبر',
    maxScore: 4,
    autoFillSource: 'physical_lab',
    evidenceHintFa: 'تغذیه خودکار از گزارش پایش دوره‌ای عوامل زیان‌آور'
  },
  {
    itemId: 29,
    domain: 'oh_technical',
    titleFa: 'پیگیری کنترل‌های فنی مهندسی عوامل شیمیایی و کاهش غلظت به زیر OEL',
    maxScore: 5,
    autoFillSource: 'physical_lab',
    evidenceHintFa: 'تغذیه خودکار از تعداد عوامل شیمیایی بالای OEL و CAPA'
  },
  {
    itemId: 30,
    domain: 'oh_technical',
    titleFa: 'پیگیری کنترل‌های فنی مهندسی عوامل فیزیکی (صدا، روشنایی، گرما، ارتعاش)',
    maxScore: 5,
    autoFillSource: 'physical_lab',
    evidenceHintFa: 'تغذیه خودکار از درصد ایستگاه‌های صوتی/فیزیکی بالای OEL'
  },
  {
    itemId: 31,
    domain: 'oh_technical',
    titleFa: 'انجام ارزیابی ارگونومی ایستگاه‌های کار با روش‌های معتبر (RULA/REBA/ROSA)',
    maxScore: 3,
    autoFillSource: 'ergonomics_risk',
    evidenceHintFa: 'تغذیه خودکار از ماژول ارگونومی و توزیع ریسک RULA'
  },
  {
    itemId: 32,
    domain: 'oh_technical',
    titleFa: 'اجرای مداخلات اصلاحی ارگونومی برای مشاغل با سطح اقدام ۳ و ۴',
    maxScore: 2,
    autoFillSource: 'ergonomics_risk',
    evidenceHintFa: 'تغذیه خودکار از درصد ایستگاه‌های پرخطر ارگونومیک'
  },
  {
    itemId: 33,
    domain: 'oh_technical',
    titleFa: 'پایش انطباق حدود مجاز مواجهه (OEL) و بررسی گواهی کالیبراسیون ابزار پایش',
    maxScore: 2,
    autoFillSource: 'physical_lab',
    evidenceHintFa: 'تغذیه خودکار از وضعیت انطباق آزمایشگاهی و تجهیزات'
  },
  {
    itemId: 34,
    domain: 'oh_technical',
    titleFa: 'انتخاب فنی، تأمین و نظارت بر استاندارد بودن تجهیزات حفاظت فردی (PPE)',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'جدول ماتریس PPE به تفکیک شغل و میزان استفاده'
  },
  {
    itemId: 35,
    domain: 'oh_technical',
    titleFa: 'طرح نواقص بهداشت حرفه‌ای و پیگیری تخصیص بودجه در کمیته حفاظت فنی',
    maxScore: 2,
    autoFillSource: 'safety_committee',
    evidenceHintFa: 'تغذیه خودکار از مصوبات بهداشتی ثبت‌شده در کمیته'
  },
  {
    itemId: 36,
    domain: 'oh_technical',
    titleFa: 'مشارکت فعال در تحلیل علل ریشه‌ای حوادث/بیماری‌های شغلی و پیگیری CAPA',
    maxScore: 2,
    autoFillSource: 'safety_committee',
    evidenceHintFa: 'تغذیه خودکار از نرخ بسته‌شدن CAPAهای کمیته'
  },
  {
    itemId: 37,
    domain: 'oh_technical',
    titleFa: 'نظارت بهداشتی بر کیفیت آب آشامیدنی، آشپزخانه و سالن غذاخوری کارگاه',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'آزمایش کلرسنجی/میکروبی آب و کارت سلامت کارکنان آشپزخانه'
  },
  {
    itemId: 38,
    domain: 'oh_technical',
    titleFa: 'نظارت بر تهویه عمومی/موضعی، سرویس‌های بهداشتی، حمام و رختکن شاغلین',
    maxScore: 2,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'چک‌لیست بهسازی تسهیلات بهداشتی و عملکرد فن‌های تخلیه'
  },
  {
    itemId: 39,
    domain: 'oh_technical',
    titleFa: 'تکمیل چک‌لیست روزانه رخدادهای شیمیایی و پایش انبارش ایمن مواد خطرناک',
    maxScore: 2,
    autoFillSource: 'chemical_sds',
    evidenceHintFa: 'تغذیه خودکار از ماژول ایمنی شیمیایی و پایش روزانه انبار'
  },
  {
    itemId: 40,
    domain: 'oh_technical',
    titleFa: 'برچسب‌گذاری استاندارد GHS و نصب الماس خطر NFPA 704 روی مخازن و ظروف',
    maxScore: 2,
    autoFillSource: 'chemical_sds',
    evidenceHintFa: 'تغذیه خودکار از انطباق برچسب GHS/NFPA مواد شیمیایی'
  },
  {
    itemId: 41,
    domain: 'oh_technical',
    titleFa: 'تأمین و دسترس‌پذیری برگه‌های اطلاعات ایمنی فارسی (SDS/MSDS) در محل مصرف',
    maxScore: 2,
    autoFillSource: 'chemical_sds',
    evidenceHintFa: 'تغذیه خودکار از پوشش برگه‌های SDS معتبر و کارت کارگری'
  },
  {
    itemId: 42,
    domain: 'oh_technical',
    titleFa: 'کنترل ناسازگاری مواد شیمیایی، وجود کیت مهار ریزش و دوش/چشم‌شوی اضطراری',
    maxScore: 1,
    autoFillSource: 'chemical_sds',
    evidenceHintFa: 'تغذیه خودکار از بررسی ناسازگاری و ایمنی انبار مواد شیمیایی'
  },
  {
    itemId: 43,
    domain: 'oh_technical',
    titleFa: 'پایش تفکیک و دفع بهداشتی پسماندهای صنعتی، شیمیایی و پزشکی بهداری',
    maxScore: 1,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'قرارداد تحویل پسماند ویژه و پایش محل نگهداری موقت'
  },
  {
    itemId: 44,
    domain: 'oh_technical',
    titleFa: 'مستندسازی فرم ارزشیابی سالانه کارفرما و شاخص رضایتمندی از خدمات بهداشتی',
    maxScore: 1,
    autoFillSource: 'manual_inspector',
    evidenceHintFa: 'فرم ارزیابی امضاشده مدیریت کارگاه'
  }
];

export interface ChecklistItemScore {
  itemId: number;
  scoreGiven: number; // 0..maxScore
  isNA: boolean;
  autoFilled: boolean;
  autoFillNoteFa?: string;
  correctiveActionDeadline?: string;
}

export interface OfficerWeeklyShift {
  day: string;
  shift: string;
}

export interface OhOfficerProfile {
  full_name: string;
  degree: string;
  approval_letter_no: string;
  approval_date: string;
  attendance_type: 'full_time' | 'part_time';
  attendance_label_fa: string;
  weekly_schedule: OfficerWeeklyShift[];
}

export interface FlaggedNonConformance {
  item_id: number;
  title: string;
  score_given: number;
  max_score: number;
  corrective_action_deadline: string;
}

/**
 * Exact standardized JSON Schema (`workshop_audit_record`) requested for Ministry/County storage
 */
export interface WorkshopAuditJsonSchema {
  workshop_audit_record: {
    workshop_id: string;
    workshop_name: string;
    oh_officer: {
      full_name: string;
      degree: string;
      approval_letter_no: string;
      approval_date: string;
      attendance_type: 'full_time' | 'part_time';
      weekly_schedule: OfficerWeeklyShift[];
    };
    audit_metadata: {
      inspector_name: string;
      audit_phase: 'initial' | 'followup' | 'initial_vs_followup';
      audit_date: string;
    };
    checklist_scores: {
      general_domain_score: number;       // از 21
      training_domain_score: number;      // از 9
      occupational_medicine_score: number;// از 16
      oh_technical_score: number;         // از 54
      not_applicable_points: number;
      earned_total_points: number;
      compliance_percentage: number;
    };
    status: AuditQualificationStatus;
    flagged_non_conformances: FlaggedNonConformance[];
  };
}

export interface WorkshopAuditRecord {
  companyId: string;
  workshopCode: string; // e.g. W-104, W-208, W-312
  workshopNameFa: string;
  industry: string;
  employeeCount: number;
  isLiveAutoSynced: boolean;
  officer: OhOfficerProfile;
  inspectorName: string;
  initialAuditDate: string;
  followupAuditDate: string | null; // null = ثبت‌نشده
  initialScorePct: number;
  followupScorePct: number | null; // null = ثبت‌نشده
  // Detailed 44 items (represents active/latest evaluation; editable by inspector)
  items: ChecklistItemScore[];
  // Computed scores using official Ministry formula
  domainScores: {
    general_domain_score: number;
    training_domain_score: number;
    occupational_medicine_score: number;
    oh_technical_score: number;
  };
  earnedTotalPoints: number;
  notApplicablePoints: number;
  effectiveDenominator: number; // 100 - N/A (or 98 - N/A if baseDenominator === 98)
  compliancePercentage: number;
  status: AuditQualificationStatus;
  recommendedInspectorActionFa: string;
  flaggedNonConformances: FlaggedNonConformance[];
  // Operational flags for Layer 1 KPIs
  oelCompliantWorkshop: boolean;
  committeeOnTimeSubmission: boolean;
}

export interface RootCauseWeaknessItem {
  itemId: number;
  titleFa: string;
  domain: AuditDomainId;
  autoFillSource: AutoFillSourceModule;
  maxScore: number;
  nonCompliantCount: number;
  applicableCount: number;
  nonCompliancePct: number;
  avgEarnedRatioPct: number;
  affectedWorkshopIds: string[];
  affectedWorkshopNames: string[];
}

export interface AutoFillModuleStatus {
  source: AutoFillSourceModule;
  labelFa: string;
  bandsRangeFa: string;
  colorHex: string;
  itemCount: number;
  avgScorePct: number;
  liveRecordsCount: number;
}

export interface CountyOfficerAuditSnapshot {
  baseDenominator: 100 | 98;
  avgOfficerScorePct: number;
  greenCount: number; // >= 80
  amberCount: number; // 60..79.9
  redCount: number;   // < 60
  examCoveragePct: number;
  examCompletedTotal: number;
  workforceTotal: number;
  oelControlledWorkshopsCount: number;
  oelControlledPct: number;
  committeeCompliantCount: number;
  committeeCompliancePct: number;
  domainAverages: {
    domain: AuditDomainMeta;
    avgEarned: number;
    avgPct: number;
  }[];
  autoFillPipeline: AutoFillModuleStatus[];
  records: WorkshopAuditRecord[];
  rootCauseWeaknesses: RootCauseWeaknessItem[];
}

const AUDIT_STORAGE_KEY = 'iohse_county_oh_officer_audits_v1';

interface PersistedWorkshopOverride {
  items: ChecklistItemScore[];
  followupAuditDate: string | null;
  inspectorName?: string;
  updatedAt: string;
}

function loadAuditOverrides(): Record<string, PersistedWorkshopOverride> {
  try {
    const raw = window.localStorage.getItem(AUDIT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

export function saveWorkshopAuditOverride(
  companyId: string,
  items: ChecklistItemScore[],
  followupAuditDate: string | null,
  inspectorName?: string
): void {
  const all = loadAuditOverrides();
  all[companyId] = {
    items,
    followupAuditDate,
    inspectorName,
    updatedAt: new Date().toISOString()
  };
  try {
    window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore quota errors
  }
}

export function resetWorkshopAuditOverride(companyId: string): void {
  const all = loadAuditOverrides();
  delete all[companyId];
  try {
    window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

/**
 * Official Ministry of Health Formula:
 * درصد عملکرد نهایی = (مجموع امتیازات کسب‌شده / (100 - مجموع امتیازات عدم کاربرد N/A)) * 100
 * Also supports inspecting the raw 98-point base if requested by the inspector.
 */
export function computeAuditScores(
  items: ChecklistItemScore[],
  baseDenominator: 100 | 98 = 100
) {
  let general = 0;
  let training = 0;
  let medicine = 0;
  let technical = 0;
  let naPoints = 0;

  const flagged: FlaggedNonConformance[] = [];

  for (const def of OH_CHECKLIST_44_ITEMS) {
    const entry = items.find(i => i.itemId === def.itemId);
    if (!entry) continue;
    if (entry.isNA) {
      naPoints += def.maxScore;
      continue;
    }
    const clamped = Math.max(0, Math.min(def.maxScore, Number(entry.scoreGiven) || 0));
    if (def.domain === 'general_structural') general += clamped;
    else if (def.domain === 'training_culture') training += clamped;
    else if (def.domain === 'occupational_medicine') medicine += clamped;
    else technical += clamped;

    if (clamped < def.maxScore) {
      flagged.push({
        item_id: def.itemId,
        title: def.titleFa,
        score_given: clamped,
        max_score: def.maxScore,
        corrective_action_deadline: entry.correctiveActionDeadline || '۱۴۰۵/۰۹/۳۰'
      });
    }
  }

  const earned = Number((general + training + medicine + technical).toFixed(1));
  const denom = Math.max(1, baseDenominator - naPoints);
  const compliancePct = Number(Math.min(100, (earned / denom) * 100).toFixed(1));

  const status: AuditQualificationStatus =
    compliancePct >= 80 ? 'APPROVED' : compliancePct >= 60 ? 'CONDITIONAL' : 'REJECTED';

  return {
    domainScores: {
      general_domain_score: Number(general.toFixed(1)),
      training_domain_score: Number(training.toFixed(1)),
      occupational_medicine_score: Number(medicine.toFixed(1)),
      oh_technical_score: Number(technical.toFixed(1))
    },
    earnedTotalPoints: earned,
    notApplicablePoints: naPoints,
    effectiveDenominator: denom,
    compliancePercentage: compliancePct,
    status,
    flaggedNonConformances: flagged
  };
}

interface WorkshopOfficerSeed {
  workshopCode: string;
  officer: OhOfficerProfile;
  initialDate: string;
  followupDate: string | null;
  initialDeltaPct: number; // initial score offset vs followup
  chemChecklistRatio: number; // 0..1 for band 39-42 when non-live
  generalBaseline: number; // 0..1
  trainingBaseline: number; // 0..1
}

const FULL_TIME_SCHEDULE: OfficerWeeklyShift[] = [
  { day: 'شنبه', shift: 'صبح ۰۸:۰۰ تا ۱۶:۰۰' },
  { day: 'یکشنبه', shift: 'صبح ۰۸:۰۰ تا ۱۶:۰۰' },
  { day: 'دوشنبه', shift: 'صبح ۰۸:۰۰ تا ۱۶:۰۰' },
  { day: 'سه‌شنبه', shift: 'صبح ۰۸:۰۰ تا ۱۶:۰۰' },
  { day: 'چهارشنبه', shift: 'صبح ۰۸:۰۰ تا ۱۶:۰۰' },
  { day: 'پنجشنبه', shift: 'صبح ۰۸:۰۰ تا ۱۲:۰۰' }
];

const PART_TIME_3DAY_SCHEDULE: OfficerWeeklyShift[] = [
  { day: 'شنبه', shift: 'صبح ۰۸:۰۰ تا ۱۴:۰۰' },
  { day: 'دوشنبه', shift: 'صبح ۰۸:۰۰ تا ۱۴:۰۰' },
  { day: 'چهارشنبه', shift: 'صبح ۰۸:۰۰ تا ۱۴:۰۰' }
];

const WORKSHOP_OFFICER_SEEDS: Record<string, WorkshopOfficerSeed> = {
  comp_petro: {
    workshopCode: 'W-104',
    officer: {
      full_name: 'مهندس سارا رضایی',
      degree: 'کارشناسی ارشد مهندسی بهداشت حرفه‌ای',
      approval_letter_no: '۱۴۰۵/۱۰۴/ب',
      approval_date: '۱۴۰۵/۰۲/۱۵',
      attendance_type: 'full_time',
      attendance_label_fa: 'تمام‌وقت (۴۴ ساعت)',
      weekly_schedule: FULL_TIME_SCHEDULE
    },
    initialDate: '۱۴۰۵/۰۴/۱۸',
    followupDate: '۱۴۰۵/۰۸/۱۲',
    initialDeltaPct: -4.2,
    chemChecklistRatio: 0.92,
    generalBaseline: 0.96,
    trainingBaseline: 0.95
  },
  comp_foolad: {
    workshopCode: 'W-208',
    officer: {
      full_name: 'مهندس امیرحسین مرادی',
      degree: 'کارشناسی مهندسی بهداشت حرفه‌ای',
      approval_letter_no: '۱۴۰۵/۲۰۸/ب',
      approval_date: '۱۴۰۴/۱۱/۲۰',
      attendance_type: 'full_time',
      attendance_label_fa: 'تمام‌وقت (۴۴ ساعت)',
      weekly_schedule: FULL_TIME_SCHEDULE
    },
    initialDate: '۱۴۰۵/۰۵/۰۴',
    followupDate: '۱۴۰۵/۰۸/۲۰',
    initialDeltaPct: -6.0,
    chemChecklistRatio: 0.65,
    generalBaseline: 0.86,
    trainingBaseline: 0.8
  },
  comp_kaveh_chem: {
    workshopCode: 'W-312',
    officer: {
      full_name: 'مهندس فرهاد حسینی',
      degree: 'کارشناسی مهندسی بهداشت حرفه‌ای',
      approval_letter_no: '۱۴۰۴/۸۱۱/ب',
      approval_date: '۱۴۰۴/۰۶/۱۲',
      attendance_type: 'part_time',
      attendance_label_fa: 'پاره‌وقت (۳ روز / ۱۸ ساعت)',
      weekly_schedule: PART_TIME_3DAY_SCHEDULE
    },
    initialDate: '۱۴۰۵/۰۷/۱۴',
    followupDate: null,
    initialDeltaPct: 0,
    chemChecklistRatio: 0.35,
    generalBaseline: 0.52,
    trainingBaseline: 0.45
  },
  comp_pars_auto: {
    workshopCode: 'W-245',
    officer: {
      full_name: 'مهندس سمیرا کاظمی',
      degree: 'کارشناسی ارشد ارگونومی و بهداشت کار',
      approval_letter_no: '۱۴۰۵/۲۴۵/ب',
      approval_date: '۱۴۰۵/۰۱/۲۸',
      attendance_type: 'full_time',
      attendance_label_fa: 'تمام‌وقت (۴۴ ساعت)',
      weekly_schedule: FULL_TIME_SCHEDULE
    },
    initialDate: '۱۴۰۵/۰۵/۲۲',
    followupDate: '۱۴۰۵/۰۸/۱۵',
    initialDeltaPct: -5.4,
    chemChecklistRatio: 0.58,
    generalBaseline: 0.81,
    trainingBaseline: 0.78
  },
  comp_saba_food: {
    workshopCode: 'W-118',
    officer: {
      full_name: 'مهندس نرگس محمدی',
      degree: 'کارشناسی مهندسی بهداشت حرفه‌ای',
      approval_letter_no: '۱۴۰۵/۱۱۸/ب',
      approval_date: '۱۴۰۵/۰۳/۰۵',
      attendance_type: 'full_time',
      attendance_label_fa: 'تمام‌وقت (۴۴ ساعت)',
      weekly_schedule: FULL_TIME_SCHEDULE
    },
    initialDate: '۱۴۰۵/۰۴/۲۵',
    followupDate: '۱۴۰۵/۰۸/۰۹',
    initialDeltaPct: -3.5,
    chemChecklistRatio: 0.88,
    generalBaseline: 0.95,
    trainingBaseline: 0.92
  },
  comp_niroo_power: {
    workshopCode: 'W-162',
    officer: {
      full_name: 'مهندس مهدی طاهری',
      degree: 'کارشناسی ارشد مهندسی بهداشت حرفه‌ای',
      approval_letter_no: '۱۴۰۵/۱۶۲/ب',
      approval_date: '۱۴۰۵/۰۲/۰۲',
      attendance_type: 'full_time',
      attendance_label_fa: 'تمام‌وقت (۴۴ ساعت)',
      weekly_schedule: FULL_TIME_SCHEDULE
    },
    initialDate: '۱۴۰۵/۰۵/۱۰',
    followupDate: '۱۴۰۵/۰۸/۱۸',
    initialDeltaPct: -3.8,
    chemChecklistRatio: 0.82,
    generalBaseline: 0.9,
    trainingBaseline: 0.88
  },
  comp_razi_pharma: {
    workshopCode: 'W-109',
    officer: {
      full_name: 'دکتر الهام شریفی',
      degree: 'دکتری تخصصی بهداشت حرفه‌ای',
      approval_letter_no: '۱۴۰۵/۱۰۹/ب',
      approval_date: '۱۴۰۵/۰۱/۱۹',
      attendance_type: 'full_time',
      attendance_label_fa: 'تمام‌وقت (۴۴ ساعت)',
      weekly_schedule: FULL_TIME_SCHEDULE
    },
    initialDate: '۱۴۰۵/۰۴/۰۸',
    followupDate: '۱۴۰۵/۰۸/۰۵',
    initialDeltaPct: -2.4,
    chemChecklistRatio: 0.96,
    generalBaseline: 0.98,
    trainingBaseline: 0.96
  },
  comp_alvand_cast: {
    workshopCode: 'W-339',
    officer: {
      full_name: 'مهندس مسعود نادری',
      degree: 'کارشناسی مهندسی بهداشت حرفه‌ای',
      approval_letter_no: '۱۴۰۴/۹۳۰/ب',
      approval_date: '۱۴۰۴/۰۸/۰۳',
      attendance_type: 'part_time',
      attendance_label_fa: 'پاره‌وقت (۳ روز / ۱۸ ساعت)',
      weekly_schedule: PART_TIME_3DAY_SCHEDULE
    },
    initialDate: '۱۴۰۵/۰۷/۲۶',
    followupDate: null,
    initialDeltaPct: 0,
    chemChecklistRatio: 0.42,
    generalBaseline: 0.6,
    trainingBaseline: 0.56
  }
};

function roundScoreStep(ratio: number, maxScore: number): number {
  const raw = Math.max(0, Math.min(1, ratio)) * maxScore;
  // Round to nearest 0.5 or integer for crisp inspector scoring
  return Math.round(raw * 2) / 2;
}

/**
 * Auto-Ingest 44 Checklist Items directly from live modules + company aggregated KPIs
 */
function buildAutoFilledChecklist(
  ent: CountyEnterpriseRecord,
  seed: WorkshopOfficerSeed,
  liveMetrics?: {
    chemTotal: number;
    chemValidSdsPct: number;
    ergoCount: number;
    riskCount: number;
    meetingsCount: number;
    examsCount: number;
  }
): ChecklistItemScore[] {
  const examRatio = ent.periodicExamCoveragePct / 100;
  const committeeMeetingRatio =
    ent.committeeMeetingsHeld / Math.max(1, ent.committeeTargetMeetings);
  const committeeResRatio =
    ent.committeeResolutionsImplemented / Math.max(1, ent.committeeResolutionsTotal);
  const capaRatio = ent.capaClosurePct / 100;
  const ergoHealthRatio = Math.max(0.25, 1 - ent.rulaHighRiskPct / 40);
  const chemOelRatio =
    ent.chemicalAboveOelCount === 0
      ? 1
      : ent.chemicalAboveOelCount <= 1
      ? 0.8
      : ent.chemicalAboveOelCount <= 3
      ? 0.52
      : 0.3;
  const physOelRatio =
    ent.noiseAboveOelPct <= 10
      ? 1
      : ent.noiseAboveOelPct <= 18
      ? 0.78
      : ent.noiseAboveOelPct <= 26
      ? 0.55
      : 0.34;
  const sdsRatio =
    liveMetrics && liveMetrics.chemTotal > 0
      ? Math.min(1, liveMetrics.chemValidSdsPct / 100)
      : seed.chemChecklistRatio;
  const drillRatio = ent.drillReadinessScorePct / 100;

  return OH_CHECKLIST_44_ITEMS.map(def => {
    const id = def.itemId;
    let ratio = seed.generalBaseline;
    let autoFilled = def.autoFillSource !== 'manual_inspector';
    let note = '';

    // Domain 1 (1..9)
    if (id === 6) {
      ratio = committeeMeetingRatio;
      note = `ارسال ${ent.committeeMeetingsHeld} از ${ent.committeeTargetMeetings} صورتجلسه کمیته`;
    } else if (id === 7) {
      ratio = committeeResRatio;
      note = `تحقق ${ent.committeeResolutionsImplemented} از ${ent.committeeResolutionsTotal} مصوبه`;
    } else if (id >= 1 && id <= 9) {
      ratio = id === 2 && seed.officer.attendance_type === 'part_time' ? 0.67 : seed.generalBaseline;
      autoFilled = false;
    }
    // Domain 2 (10..14)
    else if (id === 11) {
      ratio = drillRatio;
      autoFilled = true;
      note = `آمادگی مانورهای اضطراری: ${ent.drillReadinessScorePct}٪`;
    } else if (id >= 10 && id <= 14) {
      ratio = seed.trainingBaseline;
      autoFilled = false;
    }
    // Domain 3: Occupational Medicine (15..22)
    else if (id === 15) {
      ratio = examRatio >= 0.9 ? 1 : examRatio;
      note = `تکمیل پرونده الکترونیک برای ${ent.periodicExamsCompleted} شاغل`;
    } else if (id === 16) {
      ratio = Math.min(1, examRatio + 0.04);
      note = 'واکشی خودکار از ثبت معاینات بدو استخدام';
    } else if (id === 17) {
      ratio = examRatio;
      note = `پوشش معاینات ادواری: ${ent.periodicExamCoveragePct}٪`;
    } else if (id === 18) {
      ratio = (ent.spirometryNormalPct + ent.audiometryNormalPct) / 200 >= 0.88 ? 1 : 0.75;
      note = `اسپیرومتری و ادیومتری ثبت‌شده (${ent.audiometryNihlCount} مورد NIHL پایش‌شده)`;
    } else if (id === 19) {
      ratio = examRatio >= 0.85 ? 1 : 0.7;
      note = `محاسبه شیوع تجمیعی فشار خون (${ent.hypertensionCases}) و دیابت (${ent.diabetesCases})`;
    } else if (id === 20) {
      ratio = ent.unfitOrReferralCount > 8 ? 0.65 : 0.92;
      note = `${ent.unfitOrReferralCount} مورد مشکوک/ارجاع ثبت‌شده`;
    } else if (id === 21) {
      ratio = ent.fitWithRestrictionCount > 50 && ent.riskTier === 'critical' ? 0.55 : 0.88;
      note = `پایش ${ent.fitWithRestrictionCount} شاغل مشروط`;
    } else if (id === 22) {
      ratio = seed.generalBaseline;
      autoFilled = false;
    }
    // Domain 4: OH Technical & Controls (23..44)
    else if (id === 26) {
      ratio = Math.min(1, (ent.compositeHealthSafetyScore + 8) / 100);
      note = 'واکشی از بانک خطرات ۵گانه ماژول ارزیابی ریسک';
    } else if (id === 27) {
      ratio = ent.compositeHealthSafetyScore / 100;
      note = `امتیاز همبسته ریسک و کنترل کارگاه: ${ent.compositeHealthSafetyScore}/۱۰۰`;
    } else if (id === 28) {
      ratio = ent.riskTier === 'critical' ? 0.75 : 1;
      note = 'واکشی خودکار از گزارش پایش دوره‌ای عوامل زیان‌آور';
    } else if (id === 29) {
      ratio = chemOelRatio;
      note = `${ent.chemicalAboveOelCount} عامل شیمیایی بالای حد مجاز OEL`;
    } else if (id === 30) {
      ratio = physOelRatio;
      note = `${ent.noiseAboveOelPct}٪ ایستگاه‌های پایش صوت بالای ۸۵ دسی‌بل`;
    } else if (id === 31) {
      ratio = ergoHealthRatio;
      note = `ایستگاه‌های پرخطر RULA: ${ent.rulaHighRiskPct}٪`;
    } else if (id === 32) {
      ratio = Math.max(0.25, ergoHealthRatio - 0.08);
      note = `پیشرفت مداخلات اصلاحی ارگونومی (RULA سطح ۳ و ۴)`;
    } else if (id === 33) {
      ratio = (chemOelRatio + physOelRatio) / 2;
      note = 'تطبیق نتایج آزمایشگاه مرجع با حدود OEL-Iran';
    } else if (id === 35) {
      ratio = committeeResRatio;
      note = `نرخ اجرای مصوبات بهداشتی کمیته: ${Math.round(committeeResRatio * 100)}٪`;
    } else if (id === 36) {
      ratio = capaRatio;
      note = `نرخ بسته‌شدن CAPA کارگاه: ${ent.capaClosurePct}٪`;
    } else if (id === 39) {
      // Chemical daily checklist — commonly flagged gap across workshops
      ratio = Math.max(0.2, seed.chemChecklistRatio - 0.14);
      note = 'پایش تکمیل روزانه چک‌لیست رخدادهای شیمیایی';
    } else if (id === 40) {
      ratio = sdsRatio;
      note = 'برچسب‌گذاری GHS و الماس NFPA 704 از ماژول ایمنی شیمیایی';
    } else if (id === 41) {
      ratio = Math.min(1, sdsRatio + 0.06);
      note = 'پوشش برگه‌های SDS فارسی در ایستگاه مصرف';
    } else if (id === 42) {
      ratio = seed.chemChecklistRatio;
      note = 'پایش ناسازگاری شیمیایی و تجهیزات واکنش سریع';
    } else {
      ratio = (seed.generalBaseline + ent.compositeHealthSafetyScore / 100) / 2;
      autoFilled = false;
    }

    const scoreGiven = roundScoreStep(ratio, def.maxScore);
    return {
      itemId: id,
      scoreGiven,
      isNA: false,
      autoFilled,
      autoFillNoteFa: note || undefined,
      correctiveActionDeadline: scoreGiven < def.maxScore ? '۱۴۰۵/۰۹/۳۰' : undefined
    };
  });
}

function buildRecommendedActionFa(
  status: AuditQualificationStatus,
  flagged: FlaggedNonConformance[],
  hasFollowup: boolean
): string {
  if (status === 'APPROVED') {
    return 'صدور گواهی تأیید صلاحیت دوره و ثبت در کارنامه سبز';
  }
  const hasEngGap = flagged.some(f => f.item_id === 29 || f.item_id === 30);
  const hasChemGap = flagged.some(f => f.item_id >= 39 && f.item_id <= 42);
  if (status === 'CONDITIONAL') {
    if (hasEngGap) return 'اخطار رفع نقص کنترل مهندسی عوامل شیمیایی/فیزیکی';
    if (hasChemGap) return 'تکمیل چک‌لیست روزانه شیمیایی و پیگیری ۳۰ روزه';
    return 'تمدید مشروط و برنامه‌ریزی پایش پیگیری مجدد';
  }
  return hasFollowup
    ? 'ارجاع به کمیسیون نظارت / تعلیق تأییدیه صلاحیت'
    : 'ارجاع فوری به بازرسی میدانی / اخطار عدم صلاحیت';
}

export function buildWorkshopAuditJsonSchema(record: WorkshopAuditRecord): WorkshopAuditJsonSchema {
  return {
    workshop_audit_record: {
      workshop_id: record.workshopCode,
      workshop_name: record.workshopNameFa,
      oh_officer: {
        full_name: record.officer.full_name,
        degree: record.officer.degree,
        approval_letter_no: record.officer.approval_letter_no,
        approval_date: record.officer.approval_date,
        attendance_type: record.officer.attendance_type,
        weekly_schedule: record.officer.weekly_schedule
      },
      audit_metadata: {
        inspector_name: record.inspectorName,
        audit_phase: record.followupAuditDate ? 'initial_vs_followup' : 'initial',
        audit_date: record.followupAuditDate || record.initialAuditDate
      },
      checklist_scores: {
        general_domain_score: record.domainScores.general_domain_score,
        training_domain_score: record.domainScores.training_domain_score,
        occupational_medicine_score: record.domainScores.occupational_medicine_score,
        oh_technical_score: record.domainScores.oh_technical_score,
        not_applicable_points: record.notApplicablePoints,
        earned_total_points: record.earnedTotalPoints,
        compliance_percentage: record.compliancePercentage
      },
      status: record.status,
      flagged_non_conformances: record.flaggedNonConformances
    }
  };
}

export function downloadAuditJsonFile(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Main County-Level 44-Item Aggregator (Data Ingestion + 3-Layer Supervision Snapshot)
 */
export function buildCountyOfficerAuditSnapshot(
  countySnapshot: CountyDashboardSnapshot,
  baseDenominator: 100 | 98 = 100
): CountyOfficerAuditSnapshot {
  const overrides = loadAuditOverrides();
  const activeComp = db.getActiveCompany();
  const liveChems = db.getChemicals();
  const liveErgos = db.getErgonomics();
  const liveRisks = db.getRisks();
  const liveMeetings = db.getCommitteeMeetings();
  const liveExams = db.getMedicalExams();

  const liveChemValidSdsPct =
    liveChems.length > 0
      ? Math.round(
          (liveChems.filter(c => c.sds16Sections || c.msds9Sections).length / liveChems.length) *
            100
        )
      : 82;

  const records: WorkshopAuditRecord[] = countySnapshot.enterprises.map((ent, idx) => {
    const seed: WorkshopOfficerSeed = WORKSHOP_OFFICER_SEEDS[ent.id] || {
      workshopCode: `W-${400 + idx}`,
      officer: {
        full_name: ent.hseManagerName,
        degree: 'کارشناسی مهندسی بهداشت حرفه‌ای',
        approval_letter_no: `۱۴۰۵/${400 + idx}/ب`,
        approval_date: '۱۴۰۵/۰۲/۱۰',
        attendance_type: 'full_time',
        attendance_label_fa: 'تمام‌وقت (۴۴ ساعت)',
        weekly_schedule: FULL_TIME_SCHEDULE
      },
      initialDate: '۱۴۰۵/۰۶/۰۱',
      followupDate: '۱۴۰۵/۰۸/۱۵',
      initialDeltaPct: -4,
      chemChecklistRatio: 0.72,
      generalBaseline: 0.84,
      trainingBaseline: 0.8
    };

    const isLiveActive = ent.id === activeComp.id;
    const autoItems = buildAutoFilledChecklist(
      ent,
      seed,
      isLiveActive
        ? {
            chemTotal: liveChems.length,
            chemValidSdsPct: liveChemValidSdsPct,
            ergoCount: liveErgos.length,
            riskCount: liveRisks.length,
            meetingsCount: liveMeetings.length,
            examsCount: liveExams.length
          }
        : undefined
    );

    const saved = overrides[ent.id];
    const items = saved ? saved.items : autoItems;
    const computed = computeAuditScores(items, baseDenominator);
    const followupDate = saved ? saved.followupAuditDate : seed.followupDate;

    const initialScorePct = followupDate
      ? Number(Math.max(25, Math.min(99, computed.compliancePercentage + seed.initialDeltaPct)).toFixed(1))
      : computed.compliancePercentage;
    const followupScorePct = followupDate ? computed.compliancePercentage : null;

    const oelCompliantWorkshop = ent.chemicalAboveOelCount <= 1 && ent.noiseAboveOelPct <= 18;
    const committeeOnTimeSubmission = ent.committeeMeetingsHeld >= ent.committeeTargetMeetings;

    return {
      companyId: ent.id,
      workshopCode: seed.workshopCode,
      workshopNameFa: ent.nameFa,
      industry: ent.industry,
      employeeCount: ent.employeeCount,
      isLiveAutoSynced: ent.isLiveConnectedCompany,
      officer: seed.officer,
      inspectorName: saved?.inspectorName || 'مهندس شمس (بازرس مرکز بهداشت شهرستان)',
      initialAuditDate: seed.initialDate,
      followupAuditDate: followupDate,
      initialScorePct,
      followupScorePct,
      items,
      domainScores: computed.domainScores,
      earnedTotalPoints: computed.earnedTotalPoints,
      notApplicablePoints: computed.notApplicablePoints,
      effectiveDenominator: computed.effectiveDenominator,
      compliancePercentage: computed.compliancePercentage,
      status: computed.status,
      recommendedInspectorActionFa: buildRecommendedActionFa(
        computed.status,
        computed.flaggedNonConformances,
        Boolean(followupDate)
      ),
      flaggedNonConformances: computed.flaggedNonConformances,
      oelCompliantWorkshop,
      committeeOnTimeSubmission
    };
  });

  // Layer 1 County KPIs
  const avgOfficerScorePct = Number(
    (
      records.reduce((s, r) => s + r.compliancePercentage, 0) / Math.max(1, records.length)
    ).toFixed(1)
  );
  const greenCount = records.filter(r => r.compliancePercentage >= 80).length;
  const amberCount = records.filter(
    r => r.compliancePercentage >= 60 && r.compliancePercentage < 80
  ).length;
  const redCount = records.filter(r => r.compliancePercentage < 60).length;

  const oelControlledWorkshopsCount = records.filter(r => r.oelCompliantWorkshop).length;
  const oelControlledPct = Number(
    ((oelControlledWorkshopsCount / Math.max(1, records.length)) * 100).toFixed(1)
  );

  const committeeCompliantCount = records.filter(r => r.committeeOnTimeSubmission).length;
  const committeeCompliancePct = Number(
    ((committeeCompliantCount / Math.max(1, records.length)) * 100).toFixed(1)
  );

  // Domain Averages across County
  const domainAverages = AUDIT_DOMAINS.map(domain => {
    const key =
      domain.id === 'general_structural'
        ? 'general_domain_score'
        : domain.id === 'training_culture'
        ? 'training_domain_score'
        : domain.id === 'occupational_medicine'
        ? 'occupational_medicine_score'
        : 'oh_technical_score';
    const avgEarned = Number(
      (
        records.reduce((s, r) => s + r.domainScores[key], 0) / Math.max(1, records.length)
      ).toFixed(1)
    );
    const avgPct = Number(((avgEarned / domain.maxPoints) * 100).toFixed(1));
    return { domain, avgEarned, avgPct };
  });

  // Auto-Fill Pipeline Metrics (5 core feeding modules)
  const autoSources: AutoFillSourceModule[] = [
    'occupational_medicine',
    'ergonomics_risk',
    'safety_committee',
    'chemical_sds',
    'physical_lab'
  ];
  const autoFillPipeline: AutoFillModuleStatus[] = autoSources.map(src => {
    const meta = AUTO_FILL_SOURCES_META[src];
    const matchingDefs = OH_CHECKLIST_44_ITEMS.filter(d => d.autoFillSource === src);
    let totalEarned = 0;
    let totalPossible = 0;
    for (const r of records) {
      for (const def of matchingDefs) {
        const sc = r.items.find(i => i.itemId === def.itemId);
        if (sc && !sc.isNA) {
          totalEarned += sc.scoreGiven;
          totalPossible += def.maxScore;
        }
      }
    }
    const liveRecordsCount =
      src === 'occupational_medicine'
        ? countySnapshot.totalPeriodicExamsCompleted
        : src === 'ergonomics_risk'
        ? Math.max(liveErgos.length + liveRisks.length, 48)
        : src === 'safety_committee'
        ? countySnapshot.enterprises.reduce((s, e) => s + e.committeeMeetingsHeld, 0)
        : src === 'chemical_sds'
        ? Math.max(liveChems.length * 4, 36)
        : countySnapshot.enterprises.length * 12;

    return {
      source: src,
      labelFa: meta.labelFa,
      bandsRangeFa: meta.bandsRangeFa,
      colorHex: meta.colorHex,
      itemCount: matchingDefs.length,
      avgScorePct: totalPossible > 0 ? Math.round((totalEarned / totalPossible) * 100) : 0,
      liveRecordsCount
    };
  });

  // Layer 3: Root-Cause County Weaknesses (ranked by % of workshops not earning full score)
  const rootCauseWeaknesses: RootCauseWeaknessItem[] = OH_CHECKLIST_44_ITEMS.map(def => {
    let nonCompliantCount = 0;
    let applicableCount = 0;
    let earnedSum = 0;
    const affectedWorkshopIds: string[] = [];
    const affectedWorkshopNames: string[] = [];

    for (const r of records) {
      const sc = r.items.find(i => i.itemId === def.itemId);
      if (!sc || sc.isNA) continue;
      applicableCount += 1;
      earnedSum += sc.scoreGiven;
      if (sc.scoreGiven < def.maxScore) {
        nonCompliantCount += 1;
        affectedWorkshopIds.push(r.companyId);
        affectedWorkshopNames.push(r.workshopNameFa);
      }
    }

    const nonCompliancePct =
      applicableCount > 0 ? Math.round((nonCompliantCount / applicableCount) * 100) : 0;
    const avgEarnedRatioPct =
      applicableCount > 0 ? Math.round((earnedSum / (applicableCount * def.maxScore)) * 100) : 100;

    return {
      itemId: def.itemId,
      titleFa: def.titleFa,
      domain: def.domain,
      autoFillSource: def.autoFillSource,
      maxScore: def.maxScore,
      nonCompliantCount,
      applicableCount,
      nonCompliancePct,
      avgEarnedRatioPct,
      affectedWorkshopIds,
      affectedWorkshopNames
    };
  })
    .filter(w => w.nonCompliantCount > 0)
    .sort((a, b) => {
      if (b.nonCompliancePct !== a.nonCompliancePct) return b.nonCompliancePct - a.nonCompliancePct;
      if (a.avgEarnedRatioPct !== b.avgEarnedRatioPct) return a.avgEarnedRatioPct - b.avgEarnedRatioPct;
      return b.maxScore - a.maxScore;
    });

  return {
    baseDenominator,
    avgOfficerScorePct,
    greenCount,
    amberCount,
    redCount,
    examCoveragePct: countySnapshot.countyExamCoveragePct,
    examCompletedTotal: countySnapshot.totalPeriodicExamsCompleted,
    workforceTotal: countySnapshot.totalCoveredWorkforce,
    oelControlledWorkshopsCount,
    oelControlledPct,
    committeeCompliantCount,
    committeeCompliancePct,
    domainAverages,
    autoFillPipeline,
    records,
    rootCauseWeaknesses
  };
}
