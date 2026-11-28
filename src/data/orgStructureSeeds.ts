// ============================================================================
// OHS Management System - Organization Structure, 2D Maps, Shifts & Equipment Seeds
// داده‌های پایه و موتور پیشنهاد نوبت‌های کاری، ساختار سازمانی، نقشه‌های دو‌بعدی و بارکد تجهیزات
// ============================================================================

import {
  CompanyMap2D,
  Department,
  JobPosition,
  MapPinPlacement,
  SafetyEquipment,
  ShiftPatternType,
  Site,
  WorkShiftPattern
} from '../types';

export interface ShiftSuggestionTemplate {
  id: string;
  shiftType: ShiftPatternType;
  title: string;
  shiftTypeLabelFa: string;
  suitableFor: string;
  ergonomicRationale: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  weeklyHours: number;
  rotationCycleDays: number;
  restDaysPerWeek: number;
  recommendedCategory: 'continuous_24_7' | 'semi_continuous' | 'day_office' | 'heat_stress' | 'maintenance';
  badgeLabel: string;
}

export const SHIFT_SUGGESTION_TEMPLATES: ShiftSuggestionTemplate[] = [
  {
    id: 'sug_4shift_abcd',
    shiftType: 'four_shift_abcd',
    title: 'نوبت‌کاری پیوسته ۴ شیفته (A, B, C, D) با چرخش سریع رو به جلو',
    shiftTypeLabelFa: '۴ نوبته مداوم ۲۴/۷ (صبح-عصر-شب-استراحت)',
    suitableFor: 'کوره‌های ذوب، ریخته‌گری مداوم (CCM)، واحدهای پتروشیمی و اتاق کنترل ۲۴ ساعته',
    ergonomicRationale:
      'مطابق اصول ارگونومی نوبت‌کاری و ماده ۵۵ قانون کار: چرخش ساعت‌گرد (صبح ← عصر ← شب ← استراحت) فشار بر ریتم شبانه‌روزی (Circadian) را به حداقل رسانده و ۴۸ ساعت ریکاوری پس از شیفت شب ایجاد می‌کند.',
    startTime: '۰۶:۰۰ / ۱۴:۰۰ / ۲۲:۰۰',
    endTime: '۱۴:۰۰ / ۲۲:۰۰ / ۰۶:۰۰',
    breakMinutes: 45,
    weeklyHours: 42,
    rotationCycleDays: 8,
    restDaysPerWeek: 2,
    recommendedCategory: 'continuous_24_7',
    badgeLabel: 'پیشنهاد ویژه صنایع پیوسته'
  },
  {
    id: 'sug_3shift_8h',
    shiftType: 'three_shift_8h',
    title: 'نوبت‌کاری ۳ شیفته ۸ ساعته هفتگی (صبح، عصر، شب)',
    shiftTypeLabelFa: '۳ شیفته ۸ ساعته چرخشی هفتگی',
    suitableFor: 'خطوط نورد، بسته‌بندی، ماشین‌کاری و مونتاژ با تعطیلی روز جمعه',
    ergonomicRationale:
      'توزیع متوازن ۸ ساعت کاری در ۳ نوبت با استراحت میان‌شیفت ۴۵ دقیقه‌ای و یک روز تعطیل کامل هفتگی؛ مناسب واحدهایی که تعمیرات پیشگیرانه (PM) خود را در روز جمعه انجام می‌دهند.',
    startTime: '۰۷:۰۰ / ۱۵:۰۰ / ۲۳:۰۰',
    endTime: '۱۵:۰۰ / ۲۳:۰۰ / ۰۷:۰۰',
    breakMinutes: 45,
    weeklyHours: 44,
    rotationCycleDays: 21,
    restDaysPerWeek: 1,
    recommendedCategory: 'semi_continuous',
    badgeLabel: 'استاندارد تولید صنعتی'
  },
  {
    id: 'sug_2shift_12h',
    shiftType: 'two_shift_12h',
    title: 'الگوی ۲ شیفته ۱۲ ساعته (۲ روز کار / ۲ روز استراحت)',
    shiftTypeLabelFa: '۲ نوبته ۱۲ ساعته (۲-۲)',
    suitableFor: 'واحدهای حراست، آتش‌نشانی صنعتی، بهداری ۲۴ ساعته و ایستگاه‌های پمپاژ',
    ergonomicRationale:
      'کاهش دفعات تحویل شیفت و خطای انتقال اطلاعات؛ به شرط عدم مواجهه با کار بدنی سنگین یا آلاینده‌های صوتی/شیمیایی بالای OEL (در غیر این صورت حداکثر ۸ ساعت مجاز است).',
    startTime: '۰۷:۰۰ / ۱۹:۰۰',
    endTime: '۱۹:۰۰ / ۰۷:۰۰',
    breakMinutes: 60,
    weeklyHours: 42,
    rotationCycleDays: 4,
    restDaysPerWeek: 3,
    recommendedCategory: 'maintenance',
    badgeLabel: 'مناسب بهداری و حراست'
  },
  {
    id: 'sug_heat_wbgt',
    shiftType: 'heat_stress_rotational',
    title: 'شیفت ویژه کنترل استرس گرمایی (WBGT) فصل گرم و جوار کوره',
    shiftTypeLabelFa: 'شیفت چرخشی تنش حرارتی (کار/استراحت اقلیمی)',
    suitableFor: 'اپراتورهای تخلیه سرباره، پاتیل مذاب، جوشکاری سنگین و عملیات فضای باز تابستانی',
    ergonomicRationale:
      'مبتنی بر استاندارد ACGIH WBGT و آیین‌نامه حفاظت در برابر گرما: انتقال ساعات کار سنگین به ابتدای صبح (۰۵:۳۰ تا ۱۳:۳۰) و اعمال سیکل ۴۵ دقیقه کار / ۱۵ دقیقه استراحت در اتاق خنک در ساعات اوج دما.',
    startTime: '۰۵:۳۰',
    endTime: '۱۳:۳۰',
    breakMinutes: 75,
    weeklyHours: 40,
    rotationCycleDays: 7,
    restDaysPerWeek: 2,
    recommendedCategory: 'heat_stress',
    badgeLabel: 'کاهش ریسک گرمازدگی'
  },
  {
    id: 'sug_single_fixed',
    shiftType: 'single_fixed',
    title: 'تک‌شیفت ثابت اداری، مهندسی و آزمایشگاهی (شنبه تا چهارشنبه)',
    shiftTypeLabelFa: 'تک‌شیفت ثابت اداری',
    suitableFor: 'واحدهای ستادی HSE، اداری، مالی، بازرگانی، کنترل کیفیت و انبار روزانه',
    ergonomicRationale:
      'حداکثر هماهنگی با ساعت زیستی بدن، کاهش خستگی مزمن و اختصاص زمان کافی برای آموزش‌های HSE و جلسات کمیته حفاظت فنی.',
    startTime: '۰۷:۳۰',
    endTime: '۱۶:۱۵',
    breakMinutes: 45,
    weeklyHours: 44,
    rotationCycleDays: 7,
    restDaysPerWeek: 2,
    recommendedCategory: 'day_office',
    badgeLabel: 'ستادی و آزمایشگاه'
  }
];

export function createSeedSites(companyId: string): Site[] {
  if (companyId === 'comp_foolad') {
    return [
      {
        id: 'site_foolad_1',
        companyId,
        name: 'سایت اصلی کاسپین (کارخانه ذوب و نورد ۱)',
        code: 'SITE-ALB-01',
        address: 'شهرک صنعتی کاسپین، بلوار فن‌آوران، خیابان هفتم، پلاک ۱۲',
        siteType: 'تولیدی سنگین و متالورژی',
        areaSqm: 42000,
        description: 'شامل سالن‌های کوره قوس الکتریکی، ریخته‌گری مداوم، خط نورد گرم، بهداری و ستاد HSE'
      },
      {
        id: 'site_foolad_2',
        companyId,
        name: 'سایت انبارش مرکزی، اسیدشویی و لجستیک شمش',
        code: 'SITE-ALB-02',
        address: 'شهرک صنعتی کاسپین، بلوار بهره‌وری، قطعه ۱۸',
        siteType: 'انبارش، مواد شیمیایی و لجستیک',
        areaSqm: 18500,
        description: 'مخازن اسید سولفوریک، انبار مواد شیمیایی و ایستگاه باسکول بارگیری شمش'
      }
    ];
  }
  return [
    {
      id: 'site_petro_1',
      companyId,
      name: 'سایت عملیاتی الفین و پلیمر (منطقه ۴)',
      code: 'SITE-PET-01',
      address: 'منطقه ویژه اقتصادی پتروشیمی، سایت ۴ الفین، تقاطع لاله',
      siteType: 'فرآیندی نفت، گاز و پتروشیمی',
      areaSqm: 65000,
      description: 'برج‌های تقطیر الفین، کمپرسورخانه مرکزی، اتاق کنترل DCS و واحد HSE'
    }
  ];
}

export function createSeedDepartments(companyId: string): Department[] {
  if (companyId === 'comp_foolad') {
    return [
      {
        id: 'dept_melt',
        companyId,
        siteId: 'site_foolad_1',
        siteName: 'سایت اصلی کاسپین (کارخانه ذوب و نورد ۱)',
        name: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        code: 'UNIT-MELT-01',
        managerName: 'مهندس فرهاد کاظمی',
        riskLevel: 'critical',
        employeeCount: 165,
        description: 'عملیات ذوب قراضه در کوره قوس الکتریکی، پاتیل‌گردانی و ریخته‌گری شمش'
      },
      {
        id: 'dept_roll',
        companyId,
        siteId: 'site_foolad_1',
        siteName: 'سایت اصلی کاسپین (کارخانه ذوب و نورد ۱)',
        name: 'واحد نورد گرم مقاطع فولادی و میلگرد',
        code: 'UNIT-ROLL-02',
        managerName: 'مهندس سعید بهرامی',
        riskLevel: 'high',
        employeeCount: 140,
        description: 'پیش‌گرم شمش، استندهای نورد و بسته‌بندی بندیل‌های میلگرد'
      },
      {
        id: 'dept_acid',
        companyId,
        siteId: 'site_foolad_2',
        siteName: 'سایت انبارش مرکزی، اسیدشویی و لجستیک شمش',
        name: 'واحد اسیدشویی و انبار مواد شیمیایی',
        code: 'UNIT-CHEM-03',
        managerName: 'رضا محمدی',
        riskLevel: 'high',
        employeeCount: 48,
        description: 'مخازن نگهداری اسید سولفوریک، حلال‌ها و تصفیه‌خانه پساب صنعتی'
      },
      {
        id: 'dept_maint',
        companyId,
        siteId: 'site_foolad_1',
        siteName: 'سایت اصلی کاسپین (کارخانه ذوب و نورد ۱)',
        name: 'واحد تعمیرات و نگهداری (نت مکانیک و برق)',
        code: 'UNIT-MNT-04',
        managerName: 'مهندس حسین مرادی',
        riskLevel: 'medium',
        employeeCount: 62,
        description: 'تعمیر تجهیزات دوار، پست برق ۲۰ کیلوولت و سرویس جرثقیل‌های سقفی'
      },
      {
        id: 'dept_hse_clinic',
        companyId,
        siteId: 'site_foolad_1',
        siteName: 'سایت اصلی کاسپین (کارخانه ذوب و نورد ۱)',
        name: 'ستاد HSE و بهداری صنعتی',
        code: 'UNIT-HSE-05',
        managerName: 'مهندس آرش شریفی',
        riskLevel: 'low',
        employeeCount: 18,
        description: 'نظارت بهداشت حرفه‌ای، ایمنی صنعتی، آتش‌نشانی و خدمات بهداری شبانه‌روزی'
      }
    ];
  }
  return [
    {
      id: 'dept_olefin',
      companyId,
      siteId: 'site_petro_1',
      siteName: 'سایت عملیاتی الفین و پلیمر (منطقه ۴)',
      name: 'واحد شکست کاتالیستی الفین',
      code: 'UNIT-OLF-01',
      managerName: 'مهندس کیوان راد',
      riskLevel: 'critical',
      employeeCount: 190,
      description: 'فرآیندهای پرفشار هیدروکربوری، کوره‌های کراکینگ و اتاق کنترل مرکزی'
    },
    {
      id: 'dept_petro_hse',
      companyId,
      siteId: 'site_petro_1',
      siteName: 'سایت عملیاتی الفین و پلیمر (منطقه ۴)',
      name: 'واحد ایمنی فرآیند و محیط زیست (HSE)',
      code: 'UNIT-PHSE-02',
      managerName: 'دکتر مریم سجادی',
      riskLevel: 'low',
      employeeCount: 24,
      description: 'پایش گازهای سمی (H2S، بنزن)، مدیریت مجوز کار و ممیزی PSM'
    }
  ];
}

export function createSeedJobPositions(companyId: string): JobPosition[] {
  if (companyId === 'comp_foolad') {
    return [
      {
        id: 'job_furnace_op',
        companyId,
        title: 'اپراتور کوره قوس الکتریکی و تخلیه مذاب',
        code: 'POS-MELT-101',
        departmentId: 'dept_melt',
        departmentName: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        isHardJob: true,
        requiredPPE: ['لباس آلومینیومی نسوز', 'کلاه ایمنی شیلددار طلایی', 'گتر ساق‌پای نسوز', 'ایرماف ۳۲dB', 'ماسک P3'],
        mandatoryTrainings: ['ایمنی کار با فلزات مذاب', 'اطفاء حریق پیشرفته', 'پیشگیری از استرس گرمایی'],
        requiredExams: ['ادیومتری سالانه', 'اسپیرومتری', 'معاینه قلب و فشار خون', 'آزمایش سرب و فلزات سنگین'],
        hazardFactors: ['صدای بالای ۹۰ dBA', 'استرس حرارتی WBGT', 'پاشش مذاب', 'فیوم‌های فلزی'],
        description: 'شغل دارای اولویت طبقه‌بندی مشاغل سخت و زیان‌آور ماده ۷۶ قانون تامین اجتماعی'
      },
      {
        id: 'job_crane_op',
        companyId,
        title: 'اپراتور جرثقیل سقفی پاتیل مذاب (۵۰ تن)',
        code: 'POS-CRN-102',
        departmentId: 'dept_melt',
        departmentName: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        isHardJob: true,
        requiredPPE: ['کلاه ایمنی عایق', 'عینک ایمنی ضدبخار', 'کفش ایمنی پنجه کامپوزیت', 'گوشی حفاظتی'],
        mandatoryTrainings: ['گواهینامه ویژه جرثقیل سقفی', 'ایمنی قلاب و سیم‌بکسل', 'عملیات اضطراری'],
        requiredExams: ['اپتومتری تخصصی و دید عمق', 'نوار قلب', 'تست تعادل و عدم فوبیای ارتفاع'],
        hazardFactors: ['کار در ارتفاع', 'حرارت تابشی', 'تنش روانی تمرکز بالا'],
        description: 'هدایت ایمن پاتیل مذاب از کابین هوایی سالن ذوب'
      },
      {
        id: 'job_rolling_tech',
        companyId,
        title: 'تکنسین خط نورد گرم و تنظیم غلطک‌ها',
        code: 'POS-ROL-103',
        departmentId: 'dept_roll',
        departmentName: 'واحد نورد گرم مقاطع فولادی و میلگرد',
        isHardJob: true,
        requiredPPE: ['لباس کار ضدجرقه', 'دستکش برزنتی چرمی', 'عینک ایمنی جانبی', 'گوشی حفاظتی'],
        mandatoryTrainings: ['ایمنی تجهیزات دوار و LOTO', 'ارگونومی جابجایی بار', 'نظم و نظافت ۵S'],
        requiredExams: ['معاینه اسکلتی-عضلانی کمر و شانه', 'ادیومتری', 'بینایی‌سنجی'],
        hazardFactors: ['تجهیزات دوار و نقاط گیر', 'بارهای ارگونومیکی سنگین', 'تراز صوتی ۸۵ dBA'],
        description: 'تنظیم مکانیکی استندهای نورد و هدایت شمش‌های داغ'
      },
      {
        id: 'job_elec_maint',
        companyId,
        title: 'تکنسین برق صنعتی و پست فشار متوسط ۲۰kV',
        code: 'POS-ELC-104',
        departmentId: 'dept_maint',
        departmentName: 'واحد تعمیرات و نگهداری (نت مکانیک و برق)',
        isHardJob: false,
        requiredPPE: ['دستکش عایق ۲۰ کیلوولت', 'کفش ایمنی فاقد فلز عایق برق', 'لباس ضدقوس الکتریکی Arc-Flash', 'کلاه عایق کلاس E'],
        mandatoryTrainings: ['سیستم قفل و برچسب‌گذاری (LOTO)', 'مجوز کار الکتریکی', 'احیای قلبی-ریوی CPR'],
        requiredExams: ['تست تشخیص رنگ (کوررنگی)', 'معاینه قلبی', 'فشار خون'],
        hazardFactors: ['برق‌گرفتگی و قوس الکتریکی', 'کار در ارتفاع تابلوها'],
        description: 'نگهداری تابلوهای قدرت، ترانسفورماتور و سیستم ارتینگ کارخانه'
      }
    ];
  }
  return [
    {
      id: 'job_board_op',
      companyId,
      title: 'اپراتور بورد کنترل فرآیند الفین (DCS)',
      code: 'POS-PET-201',
      departmentId: 'dept_olefin',
      departmentName: 'واحد شکست کاتالیستی الفین',
      isHardJob: true,
      requiredPPE: ['لباس ضدحریق Nomex', 'ماسک فرار اضطراری H2S', 'کفش ایمنی آنتی‌استاتیک'],
      mandatoryTrainings: ['مدیریت شرایط اضطراری پتروشیمی', 'شناخت گازهای سمی و بنزن', 'ارگونومی کاربر مانیتور'],
      requiredExams: ['آزمایش خون پایش بنزن (t,t-MA)', 'بینایی‌سنجی', 'اسپیرومتری'],
      hazardFactors: ['نوبت‌کاری شبانه', 'مواجهه بالقوه بخارات هیدروکربوری'],
      description: 'پایش لحظه‌ای فشار، دما و دبی واحدهای الفین از اتاق کنترل ضد انفجار'
    }
  ];
}

export function createSeedWorkShifts(companyId: string): WorkShiftPattern[] {
  if (companyId === 'comp_foolad') {
    return [
      {
        id: 'shf_foolad_1',
        companyId,
        title: 'نوبت‌کاری پیوسته ۴ شیفته سالن ذوب و ریخته‌گری (A, B, C, D)',
        shiftType: 'four_shift_abcd',
        shiftTypeLabelFa: '۴ نوبته مداوم ۲۴/۷',
        startTime: '۰۶:۰۰ / ۱۴:۰۰ / ۲۲:۰۰',
        endTime: '۱۴:۰۰ / ۲۲:۰۰ / ۰۶:۰۰',
        breakMinutes: 45,
        weeklyHours: 42,
        rotationCycleDays: 8,
        restDaysPerWeek: 2,
        applicableUnits: 'واحد ذوب و ریخته‌گری مداوم (CCM)، پست برق اصلی، بهداری',
        isActive: true,
        notes: 'الگوی چرخش ساعت‌گرد ۲ روز صبح - ۲ روز عصر - ۲ روز شب - ۲ روز استراحت',
        updatedAt: '۱۴۰۵/۰۸/۰۱'
      },
      {
        id: 'shf_foolad_2',
        companyId,
        title: 'شیفت ۲ نوبته خط نورد گرم و بسته‌بندی',
        shiftType: 'three_shift_8h',
        shiftTypeLabelFa: '۲ شیفته ۸ ساعته (صبح و عصر)',
        startTime: '۰۷:۰۰ / ۱۵:۰۰',
        endTime: '۱۵:۰۰ / ۲۳:۰۰',
        breakMinutes: 45,
        weeklyHours: 44,
        rotationCycleDays: 14,
        restDaysPerWeek: 1,
        applicableUnits: 'واحد نورد گرم مقاطع فولادی',
        isActive: true,
        notes: 'شیفت شب موقتاً برای انجام تعمیرات پیشگیرانه خط در نظر گرفته شده است.',
        updatedAt: '۱۴۰۵/۰۸/۱۰'
      },
      {
        id: 'shf_foolad_3',
        companyId,
        title: 'تک‌شیفت ثابت اداری، مهندسی و انبار مواد شیمیایی',
        shiftType: 'single_fixed',
        shiftTypeLabelFa: 'تک‌شیفت ثابت اداری',
        startTime: '۰۷:۳۰',
        endTime: '۱۶:۱۵',
        breakMinutes: 45,
        weeklyHours: 44,
        rotationCycleDays: 7,
        restDaysPerWeek: 2,
        applicableUnits: 'ساختمان اداری، ستاد HSE، انبار مرکزی',
        isActive: true,
        notes: 'پنج‌شنبه‌ها تعطیل یا حضور تیم کشیک ایمنی.',
        updatedAt: '۱۴۰۵/۰۷/۲۰'
      }
    ];
  }
  return [
    {
      id: 'shf_petro_1',
      companyId,
      title: 'شیفت مداوم ۴ نوبته عملیاتی پتروشیمی (A, B, C, D)',
      shiftType: 'four_shift_abcd',
      shiftTypeLabelFa: '۴ نوبته مداوم ۲۴/۷',
      startTime: '۰۶:۰۰ / ۱۴:۰۰ / ۲۲:۰۰',
      endTime: '۱۴:۰۰ / ۲۲:۰۰ / ۰۶:۰۰',
      breakMinutes: 45,
      weeklyHours: 42,
      rotationCycleDays: 8,
      restDaysPerWeek: 2,
      applicableUnits: 'واحد شکست کاتالیستی الفین، اتاق کنترل DCS، آتش‌نشانی',
      isActive: true,
      notes: 'تحویل شیفت با تکمیل چک‌لیست ایمنی فرآیند انجام می‌شود.',
      updatedAt: '۱۴۰۵/۰۸/۰۵'
    }
  ];
}

export function createSeedCompanyMaps2D(companyId: string): CompanyMap2D[] {
  if (companyId === 'comp_foolad') {
    return [
      {
        id: 'map_foolad_site1',
        companyId,
        title: 'نقشه جامع دو‌بعدی سایت ۱ (سالن‌های ذوب، نورد و بهداری)',
        scopeType: 'site',
        scopeId: 'site_foolad_1',
        scopeNameFa: 'سایت اصلی کاسپین (کارخانه ذوب و نورد ۱)',
        blueprintTheme: 'dark_cad',
        dimensionsLabel: '۲۱۰ × ۱۸۰ متر (مقیاس ۱:۵۰۰)',
        description: 'نقشه مبنای سایت ۱ جهت جانمایی تجهیزات اطفاء حریق، جرثقیل‌ها، چاه ارت و ایستگاه‌های پایش صدا و استرس گرمایی.',
        createdAt: '۱۴۰۵/۰۱/۲۰',
        updatedAt: '۱۴۰۵/۰۸/۲۰'
      },
      {
        id: 'map_foolad_melt',
        companyId,
        title: 'نقشه تفصیلی واحد ذوب و کوره قوس الکتریکی (CCM)',
        scopeType: 'department',
        scopeId: 'dept_melt',
        scopeNameFa: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        blueprintTheme: 'industrial_grid',
        dimensionsLabel: '۹۵ × ۶۰ متر',
        description: 'پلان اجرایی سالن ذوب شامل محل استقرار کوره قوس، مسیر حرکت پاتیل، نقاط نمونه‌برداری صوت و دوش اضطراری.',
        createdAt: '۱۴۰۵/۰۲/۱۰',
        updatedAt: '۱۴۰۵/۰۸/۱۸'
      },
      {
        id: 'map_foolad_acid',
        companyId,
        title: 'نقشه بخش مخازن اسید سولفوریک و انبار شیمیایی',
        scopeType: 'section',
        scopeId: 'dept_acid',
        scopeNameFa: 'واحد اسیدشویی و انبار مواد شیمیایی',
        blueprintTheme: 'clean_floorplan',
        dimensionsLabel: '۶۵ × ۴۵ متر',
        description: 'جانمایی مخازن دوجداره اسید، سینی نشت‌گیر حلال‌ها، دوش و چشم‌شوی اضطراری و کپسول‌های CO2.',
        createdAt: '۱۴۰۵/۰۳/۰۵',
        updatedAt: '۱۴۰۵/۰۸/۲۲'
      }
    ];
  }
  return [
    {
      id: 'map_petro_site1',
      companyId,
      title: 'نقشه دو‌بعدی واحد الفین، کمپرسورها و اتاق کنترل DCS',
      scopeType: 'site',
      scopeId: 'site_petro_1',
      scopeNameFa: 'سایت عملیاتی الفین و پلیمر (منطقه ۴)',
      blueprintTheme: 'dark_cad',
      dimensionsLabel: '۳۰۰ × ۲۲۰ متر',
      description: 'پلان استاندارد پایش دتکتورهای گاز هیدروکربوری، بنزن، مسیرهای تخلیه و نقاط تجمع امن.',
      createdAt: '۱۴۰۵/۰۲/۰۱',
      updatedAt: '۱۴۰۵/۰۸/۱۹'
    }
  ];
}

export function createSeedMapPins(companyId: string): MapPinPlacement[] {
  if (companyId === 'comp_foolad') {
    return [
      {
        id: 'pin_f1',
        companyId,
        mapId: 'map_foolad_site1',
        targetType: 'equipment',
        refId: 'eq_01',
        label: 'کپسول پودر و گاز ۱۲ کیلویی (FE-MELT-01)',
        category: 'extinguisher',
        x: 34,
        y: 44,
        status: 'ok',
        details: 'فشار مانومتر در محدوده سبز، دارای کارت بازرسی و بارکد فعال OHS-BC-FE-MELT-01',
        workshop: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        lastChecked: '۱۴۰۵/۰۸/۲۰'
      },
      {
        id: 'pin_f2',
        companyId,
        mapId: 'map_foolad_site1',
        targetType: 'hazard',
        refId: 'haz_01',
        label: 'ایستگاه سنجش صوت کوره (SP-NOISE-M01)',
        category: 'noise_point',
        x: 24,
        y: 31,
        status: 'critical',
        details: 'تراز صوتی ۹۴.۲ دسی‌بل (بالاتر از حد مجاز ۸۵ dBA) — الزام استفاده از ایرماف و ایرپلاگ همزمان',
        workshop: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        lastChecked: '۱۴۰۵/۰۸/۱۸'
      },
      {
        id: 'pin_f3',
        companyId,
        mapId: 'map_foolad_site1',
        targetType: 'equipment',
        refId: 'eq_02',
        label: 'جرثقیل سقفی ۵۰ تن پاتیل (CRN-50T-01)',
        category: 'crane',
        x: 29,
        y: 20,
        status: 'warning',
        details: 'نیاز به سرویس دوره‌ای لیمیت‌سوئیچ بالا و تعویض سیم‌بکسل فرعی قلاب کمکی',
        workshop: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        lastChecked: '۱۴۰۵/۰۸/۱۵'
      },
      {
        id: 'pin_f4',
        companyId,
        mapId: 'map_foolad_site1',
        targetType: 'equipment',
        refId: 'eq_03',
        label: 'چاه ارتینگ پست برق ۲۰kV (EW-SUBST-04)',
        category: 'earthing_well',
        x: 72,
        y: 28,
        status: 'ok',
        details: 'مقاومت الکتریکی ۱.۴ اهم (مطلوب) — متصل به سیستم حفاظت ارتینگ سایت ۱',
        workshop: 'پست برق اصلی سایت ۱',
        lastChecked: '۱۴۰۵/۰۸/۱۰'
      },
      {
        id: 'pin_f5',
        companyId,
        mapId: 'map_foolad_site1',
        targetType: 'safety_point',
        label: 'نقطه تجمع ایمن شماره ۱ (Assembly Point A)',
        category: 'assembly_point',
        x: 85,
        y: 78,
        status: 'ok',
        details: 'محوطه باز روبروی بهداری صنعتی با ظرفیت ۵۰۰ نفر و مسیر دسترسی بدون مانع',
        workshop: 'محوطه باز ستادی',
        lastChecked: '۱۴۰۵/۰۸/۰۵'
      },
      {
        id: 'pin_f6',
        companyId,
        mapId: 'map_foolad_melt',
        targetType: 'hazard',
        refId: 'haz_02',
        label: 'ایستگاه پایش تنش حرارتی WBGT کوره',
        category: 'heat_stress',
        x: 42,
        y: 48,
        status: 'critical',
        details: 'شاخص WBGT معادل ۳۱.۸ درجه سانتی‌گراد (فراتر از حد مجاز ۳۰) — اجرای سیکل کار/استراحت اقلیمی',
        workshop: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        lastChecked: '۱۴۰۵/۰۸/۲۰'
      },
      {
        id: 'pin_f7',
        companyId,
        mapId: 'map_foolad_acid',
        targetType: 'safety_point',
        label: 'دوش و چشم‌شوی اضطراری اسیدشویی (ES-CHEM-02)',
        category: 'shower',
        x: 56,
        y: 40,
        status: 'ok',
        details: 'فشار آب ۲.۵ بار، تست هفتگی شیر پدالی و چشمی انجام شده است.',
        workshop: 'واحد اسیدشویی و انبار مواد شیمیایی',
        lastChecked: '۱۴۰۵/۰۸/۲۲'
      }
    ];
  }
  return [
    {
      id: 'pin_p1',
      companyId,
      mapId: 'map_petro_site1',
      targetType: 'hazard',
      refId: 'haz_p1',
      label: 'ایستگاه پایش بخارات بنزن الفین (SP-BENZ-01)',
      category: 'chemical_hazard',
      x: 38,
      y: 36,
      status: 'ok',
      details: 'غلظت اندازه‌گیری‌شده ۰.۳۲ ppm (پایین‌تر از حد مجاز ۰.۵ ppm)',
      workshop: 'واحد شکست کاتالیستی الفین',
      lastChecked: '۱۴۰۵/۰۸/۱۵'
    },
    {
      id: 'pin_p2',
      companyId,
      mapId: 'map_petro_site1',
      targetType: 'equipment',
      refId: 'eq_p1',
      label: 'دتکتور ثابت گاز H2S و هیدروکربور (GD-OLF-01)',
      category: 'gas_detector',
      x: 52,
      y: 42,
      status: 'ok',
      details: 'کالیبراسیون انجام شده — بارکد اختصاصی OHS-BC-GD-OLF-01',
      workshop: 'واحد شکست کاتالیستی الفین',
      lastChecked: '۱۴۰۵/۰۸/۱۸'
    }
  ];
}

export function createSeedEquipment(companyId: string): SafetyEquipment[] {
  if (companyId === 'comp_foolad') {
    return [
      {
        id: 'eq_01',
        companyId: 'comp_foolad',
        code: 'FE-MELT-01',
        barcodeCode: 'OHS-BC-FE-MELT-01',
        type: 'fire_extinguisher',
        typeNameFa: 'کپسول اطفای حریق پودر و گاز ۱۲ کیلوگرمی',
        brand: 'آذر آتش سپهر',
        capacity: '۱۲ کیلوگرم',
        location: 'کنار درب خروج سالن ذوب (پست برق شماره ۲)',
        workshopId: 'ws_melt',
        siteId: 'site_foolad_1',
        siteName: 'سایت اصلی کاسپین (کارخانه ذوب و نورد ۱)',
        departmentId: 'dept_melt',
        departmentName: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        installationDate: '۱۴۰۳/۰۲/۱۵',
        lastInspectionDate: '۱۴۰۵/۰۸/۲۰',
        nextInspectionDue: '۱۴۰۵/۰۹/۲۰',
        certificateExpiryDate: '۱۴۰۶/۰۲/۱۵',
        status: 'operational',
        assignedPerson: 'مهندس حیدری',
        qrCodeValue: 'OHS|EQ:FE-MELT-01|BC:OHS-BC-FE-MELT-01|ST:OK|DEF:0',
        activeDefectsCount: 0,
        lastCorrectiveAction: 'شارژ مجدد پودر شیمیایی خشک و پلمپ ایمنی با برچسب هیدروتست معتبر',
        barcodeHistory: [
          {
            id: 'ev_eq01_1',
            equipmentId: 'eq_01',
            date: '۱۴۰۵/۰۶/۱۵',
            time: '۰۹:۳۰',
            eventType: 'created',
            title: 'تعریف کد اختصاصی و صدور بارکد تجهیز در ساختار شرکت',
            details: 'تجهیز در واحد ذوب جانمایی و پلاک فلزی بارکد OHS-BC-FE-MELT-01 روی بدنه نصب گردید.',
            performedBy: 'مهندس آرش شریفی',
            statusAfter: 'operational'
          },
          {
            id: 'ev_eq01_2',
            equipmentId: 'eq_01',
            date: '۱۴۰۵/۰۸/۲۰',
            time: '۱۰:۱۵',
            eventType: 'checklist_inspection',
            title: 'تکمیل چک‌لیست بازرسی حریق و اطفاء (امتیاز ۱۰۰٪)',
            details: 'فشار مانومتر سبز، شیلنگ و نازل سالم و مسیر دسترسی کاملاً باز است.',
            performedBy: 'امید سعادتی',
            uniqueChecklistNumber: 'FIRE-1405-088',
            statusAfter: 'operational'
          }
        ]
      },
      {
        id: 'eq_02',
        companyId: 'comp_foolad',
        code: 'CRN-50T-01',
        barcodeCode: 'OHS-BC-CRN-50T-01',
        type: 'crane',
        typeNameFa: 'جرثقیل سقفی ۵۰ تن سالن ذوب',
        brand: 'دماگ (DEMAG Heavy Duty)',
        capacity: '۵۰ تن بار اسمی',
        location: 'سالن ذوب - خط بالایی انتقال پاتیل',
        workshopId: 'ws_melt',
        siteId: 'site_foolad_1',
        siteName: 'سایت اصلی کاسپین (کارخانه ذوب و نورد ۱)',
        departmentId: 'dept_melt',
        departmentName: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        installationDate: '۱۳۹۹/۱۰/۲۰',
        lastInspectionDate: '۱۴۰۵/۰۸/۱۹',
        nextInspectionDue: '۱۴۰۵/۰۹/۱۹',
        certificateExpiryDate: '۱۴۰۵/۱۱/۳۰',
        status: 'needs_service',
        assignedPerson: 'داوود اکبری (سرپرست نت مکانیک)',
        qrCodeValue: 'OHS|EQ:CRN-50T-01|BC:OHS-BC-CRN-50T-01|ST:NEEDS_SERVICE|DEF:1',
        activeDefectsCount: 1,
        lastCorrectiveAction: 'تنظیم میکروسوئیچ قطع‌کن حد بالا (Limit Switch) و روان‌کاری ترمز درام اصلی توسط نت مکانیک',
        barcodeHistory: [
          {
            id: 'ev_eq02_1',
            equipmentId: 'eq_02',
            date: '۱۴۰۵/۰۷/۰۱',
            time: '۰۸:۰۰',
            eventType: 'created',
            title: 'تخصیص کد و بارکد اختصاصی جرثقیل سقفی ۵۰ تن',
            details: 'ثبت شناسنامه فنی جرثقیل و اتصال به نقشه دو‌بعدی سالن ذوب.',
            performedBy: 'مهندس آرش شریفی',
            statusAfter: 'operational'
          },
          {
            id: 'ev_eq02_2',
            equipmentId: 'eq_02',
            date: '۱۴۰۵/۰۸/۱۹',
            time: '۱۱:۲۰',
            eventType: 'defect',
            title: 'ثبت نقص در چک‌لیست تجهیزات: تاخیر در عملکرد لیمیت‌سوئیچ حد بالا',
            details: 'در حین تست بدون بار، میکروسوئیچ حد بالای قلاب کمکی با تاخیر نیم‌ثانیه‌ای عمل کرد.',
            performedBy: 'امید سعادتی',
            uniqueChecklistNumber: 'EQP-1405-104',
            severity: 'high',
            statusAfter: 'needs_service'
          },
          {
            id: 'ev_eq02_3',
            equipmentId: 'eq_02',
            date: '۱۴۰۵/۰۸/۱۹',
            time: '۱۴:۴۰',
            eventType: 'corrective_action',
            title: 'تغییر اصلاحی صادرشده روی بارکد تجهیز',
            details: 'تنظیم میکروسوئیچ قطع‌کن حد بالا (Limit Switch) و تست بار استاتیک قبل از شیفت بعدی.',
            performedBy: 'داوود اکبری',
            uniqueChecklistNumber: 'EQP-1405-104',
            severity: 'high',
            statusAfter: 'needs_service'
          }
        ]
      },
      {
        id: 'eq_03',
        companyId: 'comp_foolad',
        code: 'EW-SUBST-04',
        barcodeCode: 'OHS-BC-EW-SUBST-04',
        type: 'earthing_well',
        typeNameFa: 'چاه ارتینگ پست ترانسفورماتور قدرت ۲۰ کیلوولت',
        brand: 'صفحه مسی با مواد بنتونیت کاهنده',
        capacity: 'مقاومت الکتریکی: ۱.۴ اهم',
        location: 'محوطه باز ضلع غربی پست برق اصلی',
        workshopId: 'ws_melt',
        siteId: 'site_foolad_1',
        siteName: 'سایت اصلی کاسپین (کارخانه ذوب و نورد ۱)',
        departmentId: 'dept_maint',
        departmentName: 'واحد تعمیرات و نگهداری (نت مکانیک و برق)',
        installationDate: '۱۴۰۰/۰۳/۱۱',
        lastInspectionDate: '۱۴۰۵/۰۸/۱۰',
        nextInspectionDue: '۱۴۰۵/۱۱/۱۰',
        certificateExpiryDate: '۱۴۰۶/۰۵/۲۰',
        status: 'operational',
        assignedPerson: 'مهندس موسوی (سرپرست برق)',
        qrCodeValue: 'OHS|EQ:EW-SUBST-04|BC:OHS-BC-EW-SUBST-04|ST:OK|DEF:0',
        activeDefectsCount: 0,
        lastCorrectiveAction: 'تزریق محلول آب و بنتونیت جهت تثبیت مقاومت زیر ۲ اهم',
        barcodeHistory: [
          {
            id: 'ev_eq03_1',
            equipmentId: 'eq_03',
            date: '۱۴۰۵/۰۸/۱۰',
            time: '۰۹:۰۰',
            eventType: 'repair',
            title: 'بهره‌برداری پس از سرویس دوره‌ای چاه ارت',
            details: 'اندازه‌گیری با دستگاه تست ارت دیجیتال انجام شد و مقاومت روی ۱.۴ اهم تثبیت گردید.',
            performedBy: 'مهندس موسوی',
            statusAfter: 'operational'
          }
        ]
      }
    ];
  }

  return [
    {
      id: 'eq_p1',
      companyId: 'comp_petro',
      code: 'GD-OLF-01',
      barcodeCode: 'OHS-BC-GD-OLF-01',
      type: 'industrial_machine',
      typeNameFa: 'دتکتور ثابت گاز H2S و هیدروکربور واحد الفین',
      brand: 'Dräger Polytron 8100',
      capacity: '0-100 ppm H2S / 0-100% LEL',
      location: 'کمپرسورخانه واحد شکست کاتالیستی الفین',
      workshopId: 'ws_olefin',
      siteId: 'site_petro_1',
      siteName: 'سایت عملیاتی الفین و پلیمر (منطقه ۴)',
      departmentId: 'dept_olefin',
      departmentName: 'واحد شکست کاتالیستی الفین',
      installationDate: '۱۴۰۲/۰۹/۰۱',
      lastInspectionDate: '۱۴۰۵/۰۸/۱۸',
      nextInspectionDue: '۱۴۰۵/۰۹/۱۸',
      certificateExpiryDate: '۱۴۰۶/۰۸/۱۸',
      status: 'operational',
      assignedPerson: 'مهندس بهزاد قاسمی',
      qrCodeValue: 'OHS|EQ:GD-OLF-01|BC:OHS-BC-GD-OLF-01|ST:OK|DEF:0',
      activeDefectsCount: 0,
      lastCorrectiveAction: 'کالیبراسیون سنسور الکتروشیمیایی با کپسول گاز مرجع ۲۵ ppm انجام شد.',
      barcodeHistory: [
        {
          id: 'ev_eqp1_1',
          equipmentId: 'eq_p1',
          date: '۱۴۰۵/۰۸/۱۸',
          time: '۱۱:۰۰',
          eventType: 'checklist_inspection',
          title: 'تست کالیبراسیون و پاسخ سنسور گازسنج ثابت',
          details: 'زمان پاسخ‌دهی کمتر از ۱۰ ثانیه؛ آلارم اول و دوم در اتاق کنترل DCS تایید شد.',
          performedBy: 'دکتر مریم سجادی',
          uniqueChecklistNumber: 'PET-GAS-204',
          statusAfter: 'operational'
        }
      ]
    }
  ];
}
