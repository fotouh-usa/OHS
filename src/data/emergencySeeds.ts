// ============================================================================
// MOD-EMG: Realistic Industrial HSE Seed Data & LocalStorage Persistence
// ============================================================================

import {
  DrillTypeCode,
  EmergencyCrisisModuleState,
  EmergencyLevelCode,
  ScenarioCategory
} from '../types/emergency';

export const EMERGENCY_LEVEL_META: Record<
  EmergencyLevelCode,
  {
    code: EmergencyLevelCode;
    levelNum: string;
    titleFa: string;
    shortFa: string;
    triggerCriteria: string;
    activationScope: string;
    commandAuthority: string;
    externalNotification: string;
    toneClass: string;
    dotColor: string;
  }
> = {
  level_1_local: {
    code: 'level_1_local',
    levelNum: 'سطح ۱',
    titleFa: 'سطح ۱ — اضطرار محلی (واحدی)',
    shortFa: 'محلی (سطح ۱)',
    triggerCriteria: 'حادثه محدود به یک تجهیز یا بخش کوچک بدون انتشار به خارج از واحد و قابل مهار با منابع داخلی شیفت.',
    activationScope: 'تیم واکنش واحد + افسر ایمنی شیفت (ECC در حالت آماده‌باش پایش)',
    commandAuthority: 'سرپرست شیفت / فرمانده صحنه محلی',
    externalNotification: 'نیاز به اعزام نهادهای برون‌سازمانی نیست (اطلاع‌رسانی صرفاً داخلی).',
    toneClass: 'text-amber-700 bg-amber-50 border-amber-200',
    dotColor: 'bg-amber-500'
  },
  level_2_site: {
    code: 'level_2_site',
    levelNum: 'سطح ۲',
    titleFa: 'سطح ۲ — اضطرار کلی (سطح مجتمع / کارخانه)',
    shortFa: 'کلی (سطح ۲)',
    triggerCriteria: 'حریق گسترده، نشت مواد سمی یا خطرناک با اثرگذاری روی چند واحد و احتمال مصدومیت کارکنان؛ نیازمند بسیج کل منابع سایت.',
    activationScope: 'استقرار کامل ICS صحنه + فعال‌سازی مرکز کنترل بحران (ECC) + فراخوان کمیته بحران',
    commandAuthority: 'فرمانده حادثه صحنه (تاکیکال) + مدیر بحران در ECC (استراتژیک)',
    externalNotification: 'آماده‌باش یا درخواست کمک از آتش‌نشانی، اورژانس ۱۱۵ و شهرک صنعتی.',
    toneClass: 'text-orange-700 bg-orange-50 border-orange-200',
    dotColor: 'bg-orange-500'
  },
  level_3_catastrophic: {
    code: 'level_3_catastrophic',
    levelNum: 'سطح ۳',
    titleFa: 'سطح ۳ — بحران فاجعه‌بار (فراسایتی / منطقه‌ای)',
    shortFa: 'فاجعه‌بار (سطح ۳)',
    triggerCriteria: 'انفجار، انتشار وسیع ابر گازی سمی، زلزله شدید یا تهدید جانی و زیست‌محیطی خارج از مرزهای مجتمع.',
    activationScope: 'بسیج حداکثری ICS، ECC، مدیریت ارشد شرکت، تخلیه سراسری و ستاد مدیریت بحران شهرستان/استان',
    commandAuthority: 'فرماندهی یکپارچه (Unified Command) با نهادهای حاکمیتی و مدیرعامل',
    externalNotification: 'الزامی و فوری: ستاد بحران، فرمانداری، محیط زیست، آتش‌نشانی، هلال‌احمر و پلیس.',
    toneClass: 'text-rose-700 bg-rose-50 border-rose-200',
    dotColor: 'bg-rose-600'
  }
};

export const SCENARIO_CATEGORY_LABELS: Record<ScenarioCategory, string> = {
  natural: 'طبیعی (زلزله، سیل، طوفان)',
  fire_explosion: 'حریق و انفجار صنعتی',
  chemical_hazmat: 'نشت مواد شیمیایی / گاز سمی',
  industrial_process: 'فرآیندی و تجهیزات تحت فشار',
  utility_outage: 'قطع خطوط حیاتی (برق، آب، گاز)',
  security_medical: 'پزشکی جمعی / امنیتی'
};

export const DRILL_TYPE_META: Record<
  DrillTypeCode,
  {
    code: DrillTypeCode;
    titleFa: string;
    titleEn: string;
    intervalMonths: 3 | 6 | 12;
    cadenceFa: string;
    objectiveSummary: string;
  }
> = {
  tabletop: {
    code: 'tabletop',
    titleFa: 'مانور رومیزی (Tabletop)',
    titleEn: 'Tabletop Exercise',
    intervalMonths: 3,
    cadenceFa: 'هر ۳ ماه یکبار (فصلی)',
    objectiveSummary: 'بررسی ذهنی سناریوها، هماهنگی اعضای کمیته بحران و تیم فرماندهی (ICS)، آزمون دایرکتوری تماس‌ها و رفع نواقص طرح‌ریزی.'
  },
  functional: {
    code: 'functional',
    titleFa: 'مانور عملیاتی محلی (Functional)',
    titleEn: 'Functional / Component Drill',
    intervalMonths: 6,
    cadenceFa: 'هر ۶ ماه یکبار (نیم‌سالانه)',
    objectiveSummary: 'تست میدانی یک تجهیز یا زیرسیستم حیاتی مانند سیستم ESD، پمپ‌های آتش‌نشانی، تخلیه یک واحد یا تجهیزات تنفسی SCBA.'
  },
  full_scale: {
    code: 'full_scale',
    titleFa: 'مانور جامع و سراسری (Full-Scale)',
    titleEn: 'Full-Scale Emergency Drill',
    intervalMonths: 12,
    cadenceFa: 'هر ۱۲ ماه یکبار (سالانه)',
    objectiveSummary: 'شبیه‌سازی کامل حادثه بزرگ با درگیری هم‌زمان ICS صحنه، مرکز کنترل (ECC)، تیم‌های عملیات، نجات، امداد پزشکی و فاز بازیابی (Recovery).'
  }
};

export function createInitialEmergencyState(companyNameFa: string): EmergencyCrisisModuleState {
  return {
    version: '4.0',
    scenarios: [
      {
        id: 'scn_fire_substation',
        code: 'EMG-SCN-01',
        title: 'حریق ترانسفورماتور پست برق اصلی ۲۰ کیلوولت',
        category: 'fire_explosion',
        severity: 5,
        probability: 3,
        emergencyLevel: 'level_2_site',
        affectedUnit: 'پست برق اصلی و سالن ذوب',
        initialEquipment: ['خاموش‌کننده چرخ‌دار CO2', 'دستکش عایق ۲۰kV', 'کپسول تنفسی SCBA', 'کلید قطع اضطراری ESD'],
        evacuationRoutes: 'مسیر سبز ضلع شمالی به سمت دروازه شماره ۲ (خلاف جهت باد غالب)',
        assemblyPoints: ['نقطه تجمع A (محوطه اداری شمال)', 'نقطه تجمع B (پارکینگ شرقی)'],
        status: 'drilled',
        lastReviewedDate: '۱۴۰۵/۰۷/۱۵',
        responseSummary: 'قطع فوری سکسیونر ورودی، ممنوعیت مطلق استفاده از آب، فعال‌سازی سیستم اطفای گازی و ایزولاسیون پست برق.'
      },
      {
        id: 'scn_acid_leak',
        code: 'EMG-SCN-02',
        title: 'نشت گسترده بخار اسید سولفوریک در خط اسیدشویی',
        category: 'chemical_hazmat',
        severity: 5,
        probability: 3,
        emergencyLevel: 'level_2_site',
        affectedUnit: 'واحد اسیدشویی و تصفیه‌خانه',
        initialEquipment: ['لباس ضداسید Level-A', 'دستگاه تنفسی SCBA', 'سد شنی و خنثی‌ساز کربنات سدیم', 'دوش و چشم‌شوی اضطراری'],
        evacuationRoutes: 'خروج اضطراری شرقی به سمت مسیر بالادست باد (Upwind)',
        assemblyPoints: ['نقطه تجمع C (محوطه غربی بالادست باد)'],
        status: 'active',
        lastReviewedDate: '۱۴۰۵/۰۸/۰۲',
        responseSummary: 'تخلیه فوری در جهت خلاف باد، مهار نشت با سد جاذب و مواد خنثی‌ساز، انتقال مصدومان احتمالی به دوش شستشو و تریاژ بهداری.'
      },
      {
        id: 'scn_earthquake',
        code: 'EMG-SCN-03',
        title: 'زمین‌لرزه شدید (بالای ۵.۵ ریشتر) و آسیب به خطوط گاز و سازه‌ها',
        category: 'natural',
        severity: 5,
        probability: 2,
        emergencyLevel: 'level_3_catastrophic',
        affectedUnit: 'کل مجتمع و تأسیسات خطوط گاز',
        initialEquipment: ['تجهیزات جستجو و نجات آوار', 'گازسنج ۴گانه قابل حمل', 'برق اضطراری دیزل ژنراتور', 'چادر تریاژ و برانکارد'],
        evacuationRoutes: 'خروج از تمام درب‌های ایمنی به فضای باز عاری از تیر برق، سوله و مخازن',
        assemblyPoints: ['نقطه تجمع A (محوطه اداری شمال)', 'نقطه تجمع B (پارکینگ شرقی)', 'نقطه تجمع D (فضای باز جنوب)'],
        status: 'active',
        lastReviewedDate: '۱۴۰۵/۰۶/۲۰',
        responseSummary: 'پناه‌گیری اولیه، فعال‌سازی خودکار شیر قطع کن زلزله گاز، تخلیه سراسری، سرشماری کل کارکنان و بررسی ناپایداری سازه‌ها پیش از ورود مجدد.'
      },
      {
        id: 'scn_gas_line_rupture',
        code: 'EMG-SCN-04',
        title: 'نشت گاز طبیعی و ریسک انفجار در کلکتور سوخت کوره‌ها',
        category: 'industrial_process',
        severity: 5,
        probability: 3,
        emergencyLevel: 'level_3_catastrophic',
        affectedUnit: 'سالن کوره و ایستگاه تقلیل فشار گاز',
        initialEquipment: ['سیستم قطع اضطراری ESD', 'مانیتور آب و پرده خنک‌کننده', 'گازسنج ضدجرقه LEL', 'بی‌سیم ضدانفجار Ex'],
        evacuationRoutes: 'تخلیه شعاع ۲۰۰ متری در جهت خلاف باد و انسداد مسیرهای تردد خودرویی',
        assemblyPoints: ['نقطه تجمع A (محوطه اداری شمال)'],
        status: 'under_review',
        lastReviewedDate: '۱۴۰۵/۰۸/۱۰',
        responseSummary: 'فعال‌سازی فوری ESD ایستگاه گاز، حذف منابع جرقه، مه‌پاشی حفاظتی روی مخازن مجاور و هماهنگی با آتش‌نشانی منطقه.'
      }
    ],

    crisisCommittee: [
      {
        id: 'cm_1',
        roleTitle: 'مدیر بحران و فرمانده عالی ECC (سطح استراتژیک)',
        fullName: 'مهندس رضا کریمی',
        department: 'مدیریت کارخانه',
        primaryPhone24h: '۰۹۱۲-۳۱۰۴۴۵۵',
        backupPersonName: 'مهندس مجید نوری',
        backupPhone24h: '۰۹۱۲-۴۱۰۸۸۹۹',
        committeeTier: 'strategic_ecc',
        radioCallSign: 'ECC-01'
      },
      {
        id: 'cm_2',
        roleTitle: 'فرمانده حادثه در صحنه (Incident Commander - ICS)',
        fullName: 'مهندس سعید شریفی',
        department: 'مدیریت HSE و آتش‌نشانی',
        primaryPhone24h: '۰۹۱۲-۳۳۳۲۲۱۱',
        backupPersonName: 'مهندس مهدی حیدری',
        backupPhone24h: '۰۹۱۲-۵۵۵۶۶۷۷',
        committeeTier: 'tactical_ics',
        radioCallSign: 'IC-10'
      },
      {
        id: 'cm_3',
        roleTitle: 'رئیس بخش عملیات صحنه (Operations Section Chief)',
        fullName: 'مهندس امیرحسین رضایی',
        department: 'بهره‌برداری و تولید',
        primaryPhone24h: '۰۹۱۲-۷۷۸۸۹۹۰',
        backupPersonName: 'مهندس حامد صفری',
        backupPhone24h: '۰۹۱۲-۶۶۷۷۸۸۱',
        committeeTier: 'tactical_ics',
        radioCallSign: 'OPS-20'
      },
      {
        id: 'cm_4',
        roleTitle: 'افسر ایمنی صحنه (Safety Officer)',
        fullName: 'مهندس سارا محمدی',
        department: 'ایمنی و بهداشت حرفه‌ای',
        primaryPhone24h: '۰۹۱۲-۲۲۹۹۳۳۴',
        backupPersonName: 'مهندس کیوان کاظمی',
        backupPhone24h: '۰۹۱۲-۸۸۴۴۱۲۲',
        committeeTier: 'tactical_ics',
        radioCallSign: 'SAF-11'
      },
      {
        id: 'cm_5',
        roleTitle: 'مسئول حراست و کنترل تردد و محصورسازی',
        fullName: 'جناب مسعود بهرامی',
        department: 'حراست و انتظامات',
        primaryPhone24h: '۰۹۱۲-۹۰۱۲۲۳۳',
        backupPersonName: 'آقای علیرضا طاهری',
        backupPhone24h: '۰۹۱۲-۹۰۱۴۴۵۵',
        committeeTier: 'strategic_ecc',
        radioCallSign: 'SEC-05'
      },
      {
        id: 'cm_6',
        roleTitle: 'مسئول امداد پزشکی، تریاژ و حمایت منابع انسانی',
        fullName: 'دکتر مریم صادقی',
        department: 'بهداری صنعتی و طب کار',
        primaryPhone24h: '۰۹۱۲-۶۱۵۷۷۸۸',
        backupPersonName: 'پرستار فرهاد عباسی',
        backupPhone24h: '۰۹۱۲-۶۱۵۹۹۰۰',
        committeeTier: 'strategic_ecc',
        radioCallSign: 'MED-03'
      }
    ],

    contactDirectory: [
      {
        id: 'cnt_1',
        name: 'مرکز کنترل بحران و آتش‌نشانی داخلی مجتمع',
        contactType: 'internal',
        serviceRole: 'اعلام اضطرار ۲۴ ساعته و اعزام تیم اولیه',
        phone24h: 'داخلی ۱۱۲ / ۱۱۵',
        radioChannel: 'کانال ۱ (اضطراری اختصاصی)',
        estimatedResponseMin: 2,
        notes: 'پاسخ‌گویی شبانه‌روزی در شیفت‌های سه‌گانه'
      },
      {
        id: 'cnt_2',
        name: 'بهداری صنعتی و آمبولانس مستقر در سایت',
        contactType: 'internal',
        serviceRole: 'امداد فوریت‌های پزشکی، تریاژ و اعزام مصدوم',
        phone24h: 'داخلی ۱۰۳',
        radioChannel: 'کانال ۲ (امداد)',
        estimatedResponseMin: 3,
        notes: 'مجهز به دستگاه شوک AED، اکسیژن و کیت سوختگی شیمیایی'
      },
      {
        id: 'cnt_3',
        name: 'ایستگاه آتش‌نشانی شهرک صنعتی و سازمان آتش‌نشانی',
        contactType: 'external',
        serviceRole: 'اطفای حریق گسترده، نردبان و تیم Hazmat',
        phone24h: '۱۲۵ / ۰۲۶-۳۴۷۶۱۲۵۰',
        radioChannel: 'هماهنگی تلفنی / افسر رابط',
        estimatedResponseMin: 9,
        notes: 'ورود از درب شماره ۲ با اسکورت حراست'
      },
      {
        id: 'cnt_4',
        name: 'اورژانس ۱۱۵ و بیمارستان سوانح و سوختگی معین',
        contactType: 'external',
        serviceRole: 'پشتیبانی آمبولانس پیشرفته و پذیرش مصدومان سوختگی/مسمومیت',
        phone24h: '۱۱۵ / ۰۲۶-۳۲۵۵۴۴۰۰',
        estimatedResponseMin: 12,
        notes: 'قرارداد اولویت پذیرش حوادث صنعتی منعقد شده است.'
      },
      {
        id: 'cnt_5',
        name: 'دیسپاچینگ شرکت گاز و برق منطقه‌ای',
        contactType: 'external',
        serviceRole: 'قطع اضطراری خطوط ورودی فشار قوی و گاز اصلی',
        phone24h: '۱۹۴ (گاز) / ۱۲۱ (برق)',
        estimatedResponseMin: 15,
        notes: 'شماره اشتراک اضطراری در پوشه ECC درج شده است.'
      }
    ],

    resources: [
      {
        id: 'res_1',
        name: 'دستگاه تنفسی مستقل هوای فشرده (SCBA 300 bar)',
        category: 'hazmat_ppe',
        location: 'ایستگاه ایمنی مرکزی + سالن اسیدشویی',
        quantityAvailable: 14,
        quantityRequired: 16,
        unitLabel: 'ست کامل',
        condition: 'needs_service',
        lastInspectionDate: '۱۴۰۵/۰۸/۰۵'
      },
      {
        id: 'res_2',
        name: 'پمپ آتش‌نشانی دیزلی و برقی فشار بالا + جوکی پمپ',
        category: 'firefighting',
        location: 'پمپ‌خانه مرکزی حریق',
        quantityAvailable: 3,
        quantityRequired: 3,
        unitLabel: 'دستگاه',
        condition: 'operational',
        lastInspectionDate: '۱۴۰۵/۰۸/۱۲'
      },
      {
        id: 'res_3',
        name: 'گازسنج ۴گانه ضدانفجار (O2 / LEL / CO / H2S)',
        category: 'hazmat_ppe',
        location: 'واحد HSE و شیفت ایمنی',
        quantityAvailable: 8,
        quantityRequired: 8,
        unitLabel: 'دستگاه کالیبره',
        condition: 'operational',
        lastInspectionDate: '۱۴۰۵/۰۸/۰۱'
      },
      {
        id: 'res_4',
        name: 'بی‌سیم ضدانفجار (ATEX Ex) با باتری یدک',
        category: 'communication',
        location: 'مرکز کنترل بحران (ECC)',
        quantityAvailable: 18,
        quantityRequired: 20,
        unitLabel: 'دستگاه',
        condition: 'operational',
        lastInspectionDate: '۱۴۰۵/۰۸/۰۸'
      },
      {
        id: 'res_5',
        name: 'ست برانکارد نجات، کیف تروما و دستگاه AED',
        category: 'medical',
        location: 'بهداری صنعتی و آمبولانس',
        quantityAvailable: 4,
        quantityRequired: 4,
        unitLabel: 'ست کامل',
        condition: 'operational',
        lastInspectionDate: '۱۴۰۵/۰۸/۱۱'
      }
    ],

    musterForms: [
      {
        id: 'mst_1',
        eventTitle: 'مانور تخلیه و نشت اسید واحد اسیدشویی',
        date: '۱۴۰۵/۰۸/۰۲',
        time: '۱۰:۲۴',
        assemblyPoint: 'نقطه تجمع C (محوطه غربی بالادست باد)',
        unitName: 'واحد اسیدشویی و تصفیه‌خانه',
        totalExpected: 38,
        accountedCount: 38,
        injuredCount: 0,
        missingNames: [],
        musterLeadName: 'مهندس حامد صفری',
        status: 'completed',
        notes: 'تمامی پرسنل و ۳ پیمانکار حاضر در واحد ظرف ۳ دقیقه و ۴۰ ثانیه در نقطه امن سرشماری شدند.'
      }
    ],

    eccConfig: {
      primaryLocation: `ساختمان مدیریت ${companyNameFa} — اتاق فرمان بحران (طبقه همکف، مقاوم‌سازی‌شده)`,
      backupLocation: 'ساختمان آموزش و اداری دروازه شمالی (خارج از شعاع خطر واحدهای فرآیندی)',
      primaryRadioChannel: 'UHF Ch-01 (452.125 MHz) — کانال فرماندهی ICS',
      backupRadioChannel: 'UHF Ch-04 (452.650 MHz) — کانال لجستیک و حراست',
      eccStatus: 'standby',
      readinessChecklist: [
        { id: 'ecc_c1', label: 'نقشه‌های P&ID، خطوط گاز/برق و جانمایی شیرهای ESD در ECC نصب و به‌روز است.', ready: true },
        { id: 'ecc_c2', label: 'برق اضطراری UPS و خط تلفن مستقیم شهری مستقل از سانترال تست شده است.', ready: true },
        { id: 'ecc_c3', label: 'تخته سفید وضعیت بحران، فرم‌های ICS و جلیقه‌های شناسایی نقش‌ها آماده است.', ready: true },
        { id: 'ecc_c4', label: 'به‌روزرسانی لیست شیفت‌های روزانه و پیمانکاران برای سرشماری انجام شده است.', ready: true }
      ]
    },

    icsIncidents: [
      {
        id: 'inc_ics_01',
        code: 'ICS-1405-004',
        title: 'حریق موضعی کابل‌کشی و ترانس کمکی پست برق ۲۰ کیلوولت',
        scenarioId: 'scn_fire_substation',
        incidentType: 'حریق الکتریکی و دودگرفتگی ترانس کمکی',
        location: 'پست برق اصلی — بی شماره ۲',
        reportedBy: 'اپراتور اتاق کنترل برق (آقای حسینی)',
        reportedAt: '۱۴۰۵/۰۸/۱۴ — ۰۹:۱۲',
        emergencyLevel: 'level_2_site',
        status: 'emergency_ended',
        incidentCommander: 'مهندس سعید شریفی',
        incidentCommanderPhone: '۰۹۱۲-۳۳۳۲۲۱۱',
        commandPostLocation: 'ورودی شمالی پست برق (فاصله ۴۰ متری بالادست باد)',
        stagingAreaLocation: 'محوطه باز کنار پمپ‌خانه مرکزی (Staging-A)',
        stagingManager: 'مهندس کیوان کاظمی',
        strategicCrisisDirector: 'مهندس رضا کریمی',
        eccActivated: true,
        strategicDirectives: [
          'قطع کامل فیدر ورودی پست ۲ و جلوگیری از انتقال بار ناایمن به خط نورد تا تأیید PSSR',
          'اطلاع‌رسانی رسمی به مدیریت شهرک صنعتی جهت آماده‌باش شبکه برق',
          'تخصیص بودجه فوری تأمین کپسول‌های CO2 جایگزین و تیم تست عایق ترانس'
        ],
        icsRoles: [
          {
            roleKey: 'safety',
            roleTitleFa: 'افسر ایمنی صحنه',
            roleTitleEn: 'Safety Officer (Command Staff)',
            staffGroup: 'command_staff',
            assignedPerson: 'مهندس سارا محمدی',
            phone: '۰۹۱۲-۲۲۹۹۳۳۴',
            status: 'on_scene',
            currentDirective: 'پایش دود سمی و گازهای ناشی از سوختن عایق کابل؛ کنترل ورود با SCBA و قفل LOTO.'
          },
          {
            roleKey: 'liaison',
            roleTitleFa: 'افسر ارتباطات و هماهنگی بیرونی',
            roleTitleEn: 'Liaison Officer (Command Staff)',
            staffGroup: 'command_staff',
            assignedPerson: 'جناب مسعود بهرامی',
            phone: '۰۹۱۲-۹۰۱۲۲۳۳',
            status: 'assigned',
            currentDirective: 'هماهنگی ورود خودروی پشتیبانی آتش‌نشانی شهرک و ارتباط با دیسپاچینگ برق.'
          },
          {
            roleKey: 'pio',
            roleTitleFa: 'افسر اطلاعات عمومی و اطلاع‌رسانی',
            roleTitleEn: 'Public Information Officer (Command Staff)',
            staffGroup: 'command_staff',
            assignedPerson: 'خانم زهرا احمدی',
            phone: '۰۹۱۲-۴۴۳۳۲۱۱',
            status: 'assigned',
            currentDirective: 'تهیه بولتن داخلی وضعیت امن برای کارکنان و مدیریت ارتباطات سازمانی با تأیید ECC.'
          },
          {
            roleKey: 'operations',
            roleTitleFa: 'رئیس بخش عملیات',
            roleTitleEn: 'Operations Section Chief (General Staff)',
            staffGroup: 'general_staff',
            assignedPerson: 'مهندس امیرحسین رضایی',
            phone: '۰۹۱۲-۷۷۸۸۹۹۰',
            status: 'on_scene',
            currentDirective: 'اجرای قطع ایمن برق، اطفاء با CO2، تهویه دود و پایش حرارتی ترانس با ترموویژن.'
          },
          {
            roleKey: 'planning',
            roleTitleFa: 'رئیس بخش برنامه‌ریزی',
            roleTitleEn: 'Planning Section Chief (General Staff)',
            staffGroup: 'general_staff',
            assignedPerson: 'مهندس مهدی حیدری',
            phone: '۰۹۱۲-۵۵۵۶۶۷۷',
            status: 'assigned',
            currentDirective: 'تدوین برنامه اقدام حادثه (IAP)، ثبت وضعیت منابع و آماده‌سازی چک‌لیست انتقال به بازیابی.'
          },
          {
            roleKey: 'logistics',
            roleTitleFa: 'رئیس بخش لجستیک و پشتیبانی',
            roleTitleEn: 'Logistics Section Chief (General Staff)',
            staffGroup: 'general_staff',
            assignedPerson: 'مهندس حامد صفری',
            phone: '۰۹۱۲-۶۶۷۷۸۸۱',
            status: 'assigned',
            currentDirective: 'تأمین سیلندرهای یدک SCBA، فن تخلیه دود، دیزل ژنراتور اضطراری و پشتیبانی بهداری.'
          },
          {
            roleKey: 'finance',
            roleTitleFa: 'رئیس بخش مالی و اداری',
            roleTitleEn: 'Finance/Admin Section Chief (General Staff)',
            staffGroup: 'general_staff',
            assignedPerson: 'آقای ناصر جلالی',
            phone: '۰۹۱۲-۸۱۱۷۷۶۶',
            status: 'assigned',
            currentDirective: 'مستندسازی ساعات کارکرد تیم‌ها، برآورد خسارت اولیه و هماهنگی با کارشناس بیمه حوادث.'
          }
        ],
        timelineLog: [
          {
            id: 'tl_1',
            timestamp: '۰۹:۱۲',
            milestoneType: 'initial_alert',
            title: 'اعلام اولیه حادثه توسط اتاق کنترل برق',
            recordedBy: 'اپراتور اتاق کنترل',
            details: 'فعال‌شدن دتکتور دود بی شماره ۲ و مشاهده شعله در سینی کابل خروجی ترانس کمکی.'
          },
          {
            id: 'tl_2',
            timestamp: '۰۹:۱۵',
            milestoneType: 'team_dispatch',
            title: 'اعزام تیم واکنش اضطراری و تشکیل پست فرماندهی ICS',
            recordedBy: 'مهندس سعید شریفی',
            details: 'تیم اطفای حریق با تجهیزات SCBA و کپسول چرخ‌دار CO2 در صحنه مستقر شد؛ فیدر بالادست قطع و LOTO شد.'
          },
          {
            id: 'tl_3',
            timestamp: '۰۹:۱۹',
            milestoneType: 'ecc_activation',
            title: 'فعال‌سازی مرکز کنترل بحران (ECC) و سطح اضطرار ۲',
            recordedBy: 'مهندس رضا کریمی',
            details: 'تفکیک فرماندهی صحنه و مدیریت استراتژیک برقرار شد؛ سرشماری واحدهای مجاور آغاز گردید.'
          },
          {
            id: 'tl_4',
            timestamp: '۰۹:۲۲',
            milestoneType: 'external_aid_request',
            title: 'درخواست آماده‌باش ایستگاه آتش‌نشانی شهرک صنعتی',
            recordedBy: 'جناب مسعود بهرامی',
            details: 'خودروی پشتیبان در نقطه استیجینگ A مستقر شد.'
          },
          {
            id: 'tl_5',
            timestamp: '۰۹:۳۸',
            milestoneType: 'initial_control',
            title: 'کنترل کامل حریق و کاهش دما به زیر ۵۵ درجه سانتی‌گراد',
            recordedBy: 'مهندس امیرحسین رضایی',
            details: 'اطفاء کامل با CO2 انجام شد و ترموویژن عدم وجود کانون داغ را تأیید کرد.'
          },
          {
            id: 'tl_6',
            timestamp: '۱۰:۰۵',
            milestoneType: 'all_clear_ended',
            title: 'اعلام پایان وضعیت اضطراری توسط فرمانده حادثه (IC)',
            recordedBy: 'مهندس سعید شریفی',
            details: 'خطر گسترش حریق برطرف شد؛ صحنه به حالت ایمن رسید و آماده تصمیم مدیر شرایط اضطراری جهت فعال‌سازی تیم بازیابی است.'
          }
        ],
        commandTransferLog: [
          {
            id: 'ct_1',
            timestamp: '۰۹:۱۷',
            fromCommander: 'سرپرست شیفت برق (آقای حسینی)',
            toCommander: 'مهندس سعید شریفی (فرمانده اصلی ICS)',
            reason: 'ارتقای وضعیت از سطح ۱ به سطح ۲ و حضور فرمانده اصلی در پست فرماندهی',
            briefingCompleted: true,
            activeUnitsSummary: 'تیم اطفاء داخلی (۶ نفر)، تیم برق (۳ نفر)، بهداری (۲ نفر) و حراست'
          }
        ],
        stagingResources: [
          {
            id: 'stg_1',
            unitOrTeamName: 'تیم اطفای حریق داخلی (شیفت A)',
            resourceType: 'fire_team',
            personnelCount: 6,
            arrivalTime: '۰۹:۱۵',
            status: 'deployed',
            assignedSector: 'ضلع شمالی پست برق بی ۲'
          },
          {
            id: 'stg_2',
            unitOrTeamName: 'خودروی پشتیبان آتش‌نشانی شهرک',
            resourceType: 'external_agency',
            personnelCount: 4,
            arrivalTime: '۰۹:۳۱',
            status: 'staged_ready',
            assignedSector: 'نقطه استیجینگ A (ذخیره عملیاتی)'
          },
          {
            id: 'stg_3',
            unitOrTeamName: 'تیم آمبولانس و تریاژ بهداری صنعتی',
            resourceType: 'medical',
            personnelCount: 3,
            arrivalTime: '۰۹:۱۸',
            status: 'staged_ready',
            assignedSector: 'خروجی غربی پست برق'
          }
        ],
        emergencyEndedConfirmedByIC: true,
        emergencyEndedAt: '۱۴۰۵/۰۸/۱۴ — ۱۰:۰۵',
        emergencyEndedNote: 'تمامی کانون‌های حریق مهار، برق بالادست ایزوله و پایش گاز CO در محدوده مجاز ثبت شد.'
      }
    ],

    capabilityItems: [
      {
        id: 'cap_1',
        domain: 'personnel',
        criterion: 'آمادگی تیم واکنش اضطراری داخلی (ERT) در هر ۳ شیفت کاری',
        score: 4,
        targetScore: 5,
        gapSummary: 'نیاز به تکمیل ظرفیت نفرات آموزش‌دیده SCBA در شیفت شب',
        owner: 'واحد آموزش و HSE'
      },
      {
        id: 'cap_2',
        domain: 'fire_hazmat',
        criterion: 'پوشش تجهیزات اطفاء حریق، هیدرانت‌ها و کیت‌های مهار نشت شیمیایی',
        score: 4,
        targetScore: 5,
        gapSummary: 'کمبود ۲ ست کامل SCBA جهت جایگزینی حین شارژ سیلندر',
        owner: 'ایمنی و آتش‌نشانی'
      },
      {
        id: 'cap_3',
        domain: 'communications',
        criterion: 'پایداری شبکه ارتباطات بی‌سیم ضدانفجار و آژیرهای تخلیه',
        score: 5,
        targetScore: 5,
        gapSummary: 'منطبق با استاندارد — پوشش ۱۰۰٪ نقاط کور سالن‌ها',
        owner: 'تأسیسات برق و مخابرات'
      },
      {
        id: 'cap_4',
        domain: 'medical',
        criterion: 'ظرفیت تریاژ، دوش‌های اضطراری و زمان اعزام آمبولانس',
        score: 4,
        targetScore: 5,
        gapSummary: 'تکمیل پکیج حمایت روانی پس از حادثه با مشاور معتمد',
        owner: 'بهداری صنعتی'
      },
      {
        id: 'cap_5',
        domain: 'procedures',
        criterion: 'به‌روزرسانی سناریوها، طرح بازیابی (Recovery) و فرم‌های PSSR',
        score: 4,
        targetScore: 5,
        gapSummary: 'اجرای آزمایشی کامل فاز بازیابی در مانور جامع سالانه پیش رو',
        owner: 'کمیته مدیریت بحران'
      }
    ],

    equipmentCompatibility: [
      {
        id: 'eqc_1',
        systemType: 'water_supply',
        itemName: 'شبکه آب آتش‌نشانی و مخزن ذخیره ۱۲۰۰ مترمکعبی',
        specRequirement: 'فشار حداقل ۷ بار به مدت ۲ ساعت پیوسته با ۲ پمپ دیزل/برق (NFPA 20)',
        status: 'compatible',
        lastVerifiedDate: '۱۴۰۵/۰۸/۱۲',
        notes: 'تست هفتگی پمپ دیزل با دبی اسمی تایید شد.'
      },
      {
        id: 'eqc_2',
        systemType: 'backup_power',
        itemName: 'دیزل ژنراتور اضطراری و UPS مرکز کنترل بحران (ECC)',
        specRequirement: 'ورود به مدار زیر ۱۵ ثانیه و پشتیبانی ۷۲ ساعته روشنایی اضطراری و ESD',
        status: 'compatible',
        lastVerifiedDate: '۱۴۰۵/۰۸/۰۹',
        notes: 'سطح سوخت دیزل ۹۵٪؛ باتری UPS سالم.'
      },
      {
        id: 'eqc_3',
        systemType: 'ppe_scba',
        itemName: 'تجهیزات حفاظت فردی حریق، ضداسید و SCBA',
        specRequirement: 'تست هیدرواستاتیک معتبر سیلندرها و انطباق لباس با EN 469 / Level-A',
        status: 'partial_gap',
        lastVerifiedDate: '۱۴۰۵/۰۸/۰۵',
        notes: '۲ سیلندر در نوبت تست هیدرواستاتیک و شارژ مجدد قرار دارند.'
      },
      {
        id: 'eqc_4',
        systemType: 'gas_detection',
        itemName: 'دتکتورهای ثابت گاز و گازسنج‌های قابل حمل ۴گانه',
        specRequirement: 'کالیبراسیون ۶ماهه و اتصال آلارم به اتاق کنترل و سیستم ESD',
        status: 'compatible',
        lastVerifiedDate: '۱۴۰۵/۰۸/۰۱',
        notes: 'گواهی کالیبراسیون آزمایشگاه معتبر تا ۱۴۰۶/۰۲/۰۱.'
      },
      {
        id: 'eqc_5',
        systemType: 'foam_agents',
        itemName: 'مخزن کنسانتره فوم AFFF مقاوم در برابر حلال و کوپلینگ‌ها',
        specRequirement: 'تطابق رزوه کوپلینگ‌ها با خودروهای آتش‌نشانی شهرک (Storz 65/75)',
        status: 'compatible',
        lastVerifiedDate: '۱۴۰۵/۰۷/۲۸',
        notes: 'آداپتورهای تبدیل استاندارد در خودروی داخلی و پمپ‌خانه موجود است.'
      }
    ],

    decisionCriteria: [
      {
        id: 'wdc_1',
        criterionName: 'حفظ جان کارکنان و ایمنی تیم واکنش (Life Safety)',
        weight: 5,
        offensiveScore: 3,
        defensiveScore: 4,
        evacuationScore: 5,
        rationale: 'در شرایط دود سمی یا احتمال انفجار ثانویه، ایمنی نفرات بالاترین وزن تصمیم‌گیری را دارد.'
      },
      {
        id: 'wdc_2',
        criterionName: 'مهار سریع منبع خطر و جلوگیری از گسترش به واحدهای مجاور',
        weight: 4,
        offensiveScore: 5,
        defensiveScore: 4,
        evacuationScore: 2,
        rationale: 'عملیات تهاجمی کنترل‌شده یا دفاعی مانع سرایت به مخازن و خطوط کلیدی می‌شود.'
      },
      {
        id: 'wdc_3',
        criterionName: 'کفایت تجهیزات، فشار آب/گاز اطفایی و PPE موجود در صحنه',
        weight: 4,
        offensiveScore: 3,
        defensiveScore: 5,
        evacuationScore: 5,
        rationale: 'در صورت محدودیت SCBA یا دسترسی پرخطر، راهبرد دفاعی ایمن‌تر و واقع‌بینانه‌تر است.'
      },
      {
        id: 'wdc_4',
        criterionName: 'حفاظت از محیط زیست و جلوگیری از انتشار آلاینده به خارج سایت',
        weight: 3,
        offensiveScore: 4,
        defensiveScore: 4,
        evacuationScore: 2,
        rationale: 'سدبندی و خنثی‌سازی دفاعی مانع ورود مواد به شبکه فاضلاب می‌شود.'
      },
      {
        id: 'wdc_5',
        criterionName: 'کاهش خسارت به دارایی‌های بحرانی و زمان توقف تولید',
        weight: 3,
        offensiveScore: 5,
        defensiveScore: 4,
        evacuationScore: 1,
        rationale: 'خنک‌سازی و مهار هدفمند از آسیب کامل به ترانس‌ها و کوره‌ها جلوگیری می‌کند.'
      }
    ],

    raciMatrix: [
      {
        id: 'raci_1',
        phase: 'preparedness',
        activity: 'تدوین و بازنگری سناریوهای اضطراری و دایرکتوری تماس ۲۴ ساعته',
        incidentCommander: 'C',
        eccDirector: 'A',
        hseSafetyOfficer: 'R',
        operationsChief: 'C',
        securityLead: 'C',
        hrMedicalLead: 'I'
      },
      {
        id: 'raci_2',
        phase: 'response',
        activity: 'فرماندهی تاکتیکی صحنه، استقرار ICS و اعلام پایان وضعیت اضطراری',
        incidentCommander: 'A',
        eccDirector: 'I',
        hseSafetyOfficer: 'C',
        operationsChief: 'R',
        securityLead: 'C',
        hrMedicalLead: 'I'
      },
      {
        id: 'raci_3',
        phase: 'response',
        activity: 'تصمیم‌گیری استراتژیک، فعال‌سازی ECC و اطلاع‌رسانی به نهادهای بیرونی',
        incidentCommander: 'C',
        eccDirector: 'A',
        hseSafetyOfficer: 'C',
        operationsChief: 'I',
        securityLead: 'R',
        hrMedicalLead: 'I'
      },
      {
        id: 'raci_4',
        phase: 'response',
        activity: 'تخلیه ایمن، سرشماری در نقاط تجمع و تریاژ مصدومان',
        incidentCommander: 'A',
        eccDirector: 'I',
        hseSafetyOfficer: 'C',
        operationsChief: 'R',
        securityLead: 'R',
        hrMedicalLead: 'R'
      },
      {
        id: 'raci_5',
        phase: 'recovery',
        activity: 'فعالسازی تیم بازیابی، محصورسازی حراستی و حفاظت از شواهد',
        incidentCommander: 'C',
        eccDirector: 'A',
        hseSafetyOfficer: 'R',
        operationsChief: 'I',
        securityLead: 'R',
        hrMedicalLead: 'I'
      },
      {
        id: 'raci_6',
        phase: 'recovery',
        activity: 'پایش خطرات ثانویه، ارزیابی خسارت، تست سیستم‌های ایمنی و تأیید PSSR',
        incidentCommander: 'C',
        eccDirector: 'A',
        hseSafetyOfficer: 'R',
        operationsChief: 'R',
        securityLead: 'I',
        hrMedicalLead: 'I'
      },
      {
        id: 'raci_7',
        phase: 'recovery',
        activity: 'حمایت پزشکی و روانی کارکنان آسیب‌دیده و پیگیری بسته‌های حمایتی',
        incidentCommander: 'I',
        eccDirector: 'A',
        hseSafetyOfficer: 'C',
        operationsChief: 'I',
        securityLead: 'I',
        hrMedicalLead: 'R'
      }
    ],

    recoveryCases: [
      {
        id: 'rec_01',
        incidentId: 'inc_ics_01',
        incidentCode: 'ICS-1405-004',
        incidentTitle: 'حریق موضعی کابل‌کشی و ترانس کمکی پست برق ۲۰ کیلوولت',
        icDeclaredEnd: true,
        icDeclaredEndAt: '۱۴۰۵/۰۸/۱۴ — ۱۰:۰۵',
        icName: 'مهندس سعید شریفی',
        managerActivatedRecovery: true,
        activatedAt: '۱۴۰۵/۰۸/۱۴ — ۱۰:۲۰',
        emergencyManagerName: 'مهندس رضا کریمی',
        recoveryTeamLead: 'مهندس مهدی حیدری',
        recoveryTeamMembers: ['مهندس سارا محمدی (HSE)', 'مهندس امیرحسین رضایی (برق/نت)', 'جناب مسعود بهرامی (حراست)', 'دکتر مریم صادقی (بهداری/HR)'],
        perimeterSecuredBySecurity: true,
        perimeterDescription: 'محصورسازی کل محوطه پست برق بی شماره ۲ با نوار خطر دوگانه و استقرار نگهبان ۲۴ ساعته در ورودی شمالی.',
        evidenceChecklist: [
          { id: 'ev_1', label: 'ثبت عکاسی و فیلم‌برداری کامل از صحنه پیش از جابه‌جایی قطعات آسیب‌دیده', checked: true, verifiedBy: 'مهندس سارا محمدی', verifiedAt: '۱۰:۳۵' },
          { id: 'ev_2', label: 'پلمب تابلو رله حفاظت و استخراج لاگ خطاهای PLC / SCADA', checked: true, verifiedBy: 'مهندس امیرحسین رضایی', verifiedAt: '۱۰:۴۸' },
          { id: 'ev_3', label: 'استقرار نگهبان حراست و جلوگیری از ورود افراد فاقد مجوز HSE', checked: true, verifiedBy: 'جناب مسعود بهرامی', verifiedAt: '۱۰:۲۵' },
          { id: 'ev_4', label: 'جمع‌آوری و برچسب‌گذاری نمونه کابل ذوب‌شده جهت بررسی علت ریشه‌ای', checked: false, verifiedBy: '' }
        ],
        authorizedEntryLog: [
          {
            id: 'ent_1',
            personName: 'مهندس سارا محمدی',
            unit: 'واحد HSE',
            purpose: 'گازسنجی پس از حادثه و عکاسی مستندسازی شواهد',
            hseApprovedBy: 'مهندس سعید شریفی',
            entryTime: '۱۰:۳۰',
            exitTime: '۱۰:۵۵',
            ppeVerified: true
          },
          {
            id: 'ent_2',
            personName: 'مهندس فرزاد اکبری',
            unit: 'تعمیرات برق فشار قوی',
            purpose: 'تست میگر و ارزیابی خسارت ترانس کمکی پس از تأیید بی‌برقی',
            hseApprovedBy: 'مهندس سارا محمدی',
            entryTime: '۱۱:۱۰',
            ppeVerified: true
          }
        ],
        secondaryHazards: [
          {
            id: 'sh_1',
            hazardCategory: 'trapped_gas',
            location: 'کانال زیرزمینی کابل پست برق بی ۲',
            measuredReading: 'CO = 12 ppm · O2 = 20.6% · LEL = 0%',
            safeLimit: 'CO < 25 ppm · O2 > 19.5%',
            riskLevel: 'medium',
            status: 'monitoring',
            monitoredBy: 'مهندس سارا محمدی',
            timestamp: '۱۴۰۵/۰۸/۱۴ — ۱۱:۰۰',
            controlAction: 'ادامه کار فن تهویه دمنده و اندازه‌گیری مجدد هر ۳۰ دقیقه'
          },
          {
            id: 'sh_2',
            hazardCategory: 'residual_energy',
            location: 'خازن‌های اصلاح ضریب قدرت و باس‌بار خروجی',
            measuredReading: 'ولتاژ باقیمانده تخلیه و ارت موقت نصب شد (0V)',
            safeLimit: '0V + ارتینگ فیزیکی',
            riskLevel: 'high',
            status: 'controlled',
            monitoredBy: 'مهندس فرزاد اکبری',
            timestamp: '۱۴۰۵/۰۸/۱۴ — ۱۰:۴۰',
            controlAction: 'نصب قفل LOTO دوگانه برق و HSE و اتصال زمین موقت'
          },
          {
            id: 'sh_3',
            hazardCategory: 'unstable_structure',
            location: 'سینی کابل سقفی بالای ترانس کمکی',
            measuredReading: 'تغییر شکل حرارتی در ۲ ساپورت آویز',
            safeLimit: 'ایمن‌سازی مکانیکی پیش از کار زیر بار',
            riskLevel: 'high',
            status: 'active_hazard',
            monitoredBy: 'مهندس مهدی حیدری',
            timestamp: '۱۴۰۵/۰۸/۱۴ — ۱۱:۱۵',
            controlAction: 'ممنوعیت تردد زیر سینی کابل تا زمان تعویض ساپورت‌ها توسط تیم مکانیک'
          }
        ],
        damageAssessments: [
          {
            id: 'dmg_1',
            unitName: 'پست برق اصلی',
            discipline: 'electrical',
            assetName: 'سینی کابل و کابل قدرت XLPE خروجی بی ۲ (طول ۱۸ متر)',
            severity: 'severe',
            estimatedRepairDays: 2,
            estimatedCostMillionToman: 240,
            repairStatus: 'in_repair',
            assessorName: 'مهندس فرزاد اکبری',
            notes: 'کابل جایگزین در انبار فنی موجود است؛ تست عایق ترانس اصلی سالم گزارش شد.'
          },
          {
            id: 'dmg_2',
            unitName: 'پست برق اصلی',
            discipline: 'instrumentation',
            assetName: 'دتکتور دود و پنل اعلام حریق زون ۲',
            severity: 'moderate',
            estimatedRepairDays: 1,
            estimatedCostMillionToman: 45,
            repairStatus: 'assessed',
            assessorName: 'مهندس کیوان کاظمی',
            notes: 'نیاز به تعویض ۲ دتکتور حرارتی و تست لوپ اعلام حریق پیش از راه‌اندازی.'
          }
        ],
        safetySystemsChecks: [
          {
            id: 'sys_1',
            systemCode: 'ESD',
            systemNameFa: 'سیستم قطع اضطراری (ESD) پست برق',
            area: 'پست برق اصلی و اتاق کنترل',
            status: 'operational',
            inspectedBy: 'مهندس کیوان کاظمی',
            lastTestDate: '۱۴۰۵/۰۸/۱۴',
            notes: 'عملکرد شستی قطع اضطراری و تریپ دژنکتور اصلی سالم است.'
          },
          {
            id: 'sys_2',
            systemCode: 'INTERLOCKS',
            systemNameFa: 'اینترلاک‌های حفاظتی و رله دیفرانسیل',
            area: 'تابلو ۲۰ کیلوولت',
            status: 'under_test',
            inspectedBy: 'مهندس فرزاد اکبری',
            lastTestDate: '۱۴۰۵/۰۸/۱۴',
            notes: 'تست تزریق ثانویه رله‌ها در حال انجام است.'
          },
          {
            id: 'sys_3',
            systemCode: 'DELUGE',
            systemNameFa: 'سیستم اطفای خودکار گازی / دیلاژ حفاظتی',
            area: 'اتاق ترانس و کابل‌خانه',
            status: 'impaired',
            inspectedBy: 'مهندس سعید شریفی',
            lastTestDate: '۱۴۰۵/۰۸/۱۴',
            notes: 'سیلندرهای CO2 تخلیه‌شده در حال شارژ مجدد؛ تا تکمیل شارژ، راه‌اندازی مجاز نیست.'
          },
          {
            id: 'sys_4',
            systemCode: 'SPRINKLER',
            systemNameFa: 'شبکه اسپرینکلر و هیدرانت‌های محوطه پیرامونی',
            area: 'محوطه شمالی مجاور پست',
            status: 'operational',
            inspectedBy: 'مهندس سعید شریفی',
            lastTestDate: '۱۴۰۵/۰۸/۱۴',
            notes: 'فشار شبکه ۷.۴ بار و شیرهای کنترلی باز و پلمب است.'
          }
        ],
        pssrItems: [
          {
            id: 'pssr_1',
            category: 'ایمنی فرآیند و خطوط حیاتی',
            requirement: 'تأیید سلامت کامل سیستم‌های ایمنی (ESD، اینترلاک‌ها و شارژ کامل اطفای CO2)',
            mandatoryBeforeStartup: true,
            result: 'fail',
            verifierName: 'مهندس سعید شریفی',
            remarks: 'در انتظار شارژ مجدد بانک CO2 و اتمام تست رله‌ها.'
          },
          {
            id: 'pssr_2',
            category: 'خطرات ثانویه و سازه',
            requirement: 'رفع کامل ناپایداری سینی کابل و تأیید گازسنجی ایمن کانال کابل‌ها',
            mandatoryBeforeStartup: true,
            result: 'fail',
            verifierName: 'مهندس سارا محمدی',
            remarks: 'ساپورت‌های سینی کابل در حال تعویض است.'
          },
          {
            id: 'pssr_3',
            category: 'تجهیزات الکتریکی و تست فنی',
            requirement: 'انجام تست میگر، ترموویژن و ثبت گواهی سلامت کابل‌های جایگزین',
            mandatoryBeforeStartup: true,
            result: 'pass',
            verifierName: 'مهندس فرزاد اکبری',
            remarks: 'مقاومت عایقی بالاتر از حد استاندارد تأیید شد.'
          },
          {
            id: 'pssr_4',
            category: 'مستندات و آموزش اپراتورها',
            requirement: 'بازنگری دستورالعمل بازرسی ترموگرافی و تفهیم به اپراتورهای شیفت',
            mandatoryBeforeStartup: false,
            result: 'pass',
            verifierName: 'مهندس مهدی حیدری',
            remarks: 'جلسه توجیهی شیفت برگزار شد.'
          }
        ],
        pssrApprovedForStartup: false,
        affectedPersonnel: [
          {
            id: 'aff_1',
            personName: 'علی حسینی (اپراتور اتاق کنترل برق)',
            unit: 'واحد برق و تأسیسات',
            impactType: 'gas_smoke_exposure',
            medicalStatus: 'cleared',
            psychologicalSupportStatus: 'completed',
            supportPackage: 'معاینه ریوی و اکسیژن‌تراپی کوتاه‌مدت در بهداری، ۲۴ ساعت استراحت با حقوق و جلسه مشاوره استرس پس از حادثه.',
            caseCoordinator: 'دکتر مریم صادقی'
          },
          {
            id: 'aff_2',
            personName: 'حسن مرادی (تکنسین اطفاء شیفت A)',
            unit: 'آتش‌نشانی داخلی',
            impactType: 'near_miss_witness',
            medicalStatus: 'cleared',
            psychologicalSupportStatus: 'scheduled',
            supportPackage: 'بررسی علائم حیاتی نرمال؛ جلسه دبریفیگ و حمایت روانی برای فردا ساعت ۱۰ تنظیم شد.',
            caseCoordinator: 'دکتر مریم صادقی'
          }
        ],
        rcaSummary: 'شل‌شدن ترمینال سرکابل خروجی بی شماره ۲ در اثر ارتعاش و عدم پایش ترموگرافی دوره‌ای منجر به ایجاد نقطه داغ (Hot Spot) و اشتعال عایق کابل شد.',
        rootCauses: [
          {
            id: 'rca_1',
            causeStatement: 'نبود برنامه ترموگرافی ماهانه روی ترمینال‌های پست ۲۰ کیلوولت و تأخیر در آچارکشی دوره‌ای اتصالات.',
            category: 'procedural',
            recommendedCapaTitle: 'استقرار برنامه اجباری ترموگرافی ماهانه و گشتاورسنجی اتصالات پست برق ۲۰ کیلوولت',
            assignedOwner: 'مهندس فرزاد اکبری',
            dueDate: '۱۴۰۵/۰۹/۰۵'
          },
          {
            id: 'rca_2',
            causeStatement: 'تاخیر در شارژ و ذخیره سیلندرهای یدک بانک اطفای گازی CO2 جهت بازگشت سریع به سرویس.',
            category: 'technical',
            recommendedCapaTitle: 'تأمین مجموعه سیلندر یدک رزرو برای سیستم اطفای CO2 پست برق',
            assignedOwner: 'مهندس سعید شریفی',
            dueDate: '۱۴۰۵/۰۹/۱۵'
          }
        ]
      }
    ],

    drills: [
      {
        id: 'drl_ttx_q3',
        code: 'DRL-TTX-1405-03',
        title: 'مانور رومیزی فصلی: هماهنگی ICS و ECC در سناریوی نشت گاز کلکتور کوره',
        drillType: 'tabletop',
        intervalMonths: 3,
        scenarioId: 'scn_gas_line_rupture',
        scenarioTitle: 'نشت گاز طبیعی و ریسک انفجار در کلکتور سوخت کوره‌ها',
        targetUnits: ['کمیته بحران', 'فرماندهی صحنه ICS', 'سالن کوره'],
        focusSubsystem: 'زنجیره تصمیم‌گیری ICS/ECC و آزمون دایرکتوری تماس ۲۴ ساعته',
        scheduledDate: '۱۴۰۵/۰۹/۱۰',
        nextDueDate: '۱۴۰۵/۱۲/۱۰',
        lastExecutedDate: '۱۴۰۵/۰۶/۰۸',
        status: 'due_soon',
        coordinatorName: 'مهندس مهدی حیدری',
        objectives: [
          'سنجش تفکیک نقش‌های Command Staff و General Staff در دقایق اولیه بحران',
          'راستی‌آزمایی تلفن‌های ۲۴ ساعته و نفرات جایگزین کمیته بحران',
          'آزمون ماتریس تصمیم‌گیری وزندار در انتخاب راهبرد دفاعی یا تخلیه'
        ]
      },
      {
        id: 'drl_func_h2',
        code: 'DRL-FNC-1405-02',
        title: 'مانور عملیاتی ۶ماهه: تست عملکردی سیستم ESD، پمپ‌های آتش‌نشانی و تیم SCBA',
        drillType: 'functional',
        intervalMonths: 6,
        scenarioId: 'scn_acid_leak',
        scenarioTitle: 'نشت گسترده بخار اسید سولفوریک در خط اسیدشویی',
        targetUnits: ['واحد اسیدشویی', 'آتش‌نشانی داخلی', 'پمپ‌خانه مرکزی'],
        focusSubsystem: 'تست میدانی سیستم ESD، پمپ دیزلی حریق، دوش اضطراری و SCBA',
        scheduledDate: '۱۴۰۵/۰۸/۰۲',
        nextDueDate: '۱۴۰۶/۰۲/۰۲',
        lastExecutedDate: '۱۴۰۵/۰۸/۰۲',
        status: 'completed',
        coordinatorName: 'مهندس سعید شریفی',
        objectives: [
          'سنجش زمان استقرار تیم با دستگاه تنفسی SCBA (هدف زیر ۴ دقیقه)',
          'تست فشار هیدرانت‌ها و ورود به مدار پمپ دیزل اضطراری',
          'ارزیابی سرعت تخلیه و سرشماری کامل واحد اسیدشویی'
        ],
        aar: {
          executedDate: '۱۴۰۵/۰۸/۰۲',
          actualDurationMin: 42,
          evacuationTimeMin: 3.7,
          participantCount: 46,
          icsActivated: true,
          eccActivated: false,
          recoveryPhaseTested: false,
          overallScorePct: 88,
          strengths: [
            'تخلیه و سرشماری ۳۸ نفر پرسنل و پیمانکاران زیر ۴ دقیقه بدون خطا انجام شد.',
            'پمپ دیزلی حریق در کمتر از ۱۰ ثانیه وارد مدار شد و فشار ۷.۵ بار تأمین گردید.'
          ],
          weakPoints: [
            'تأخیر ۹۰ ثانیه‌ای در جابه‌جایی ۲ سیلندر یدک SCBA به نقطه استیجینگ',
            'نیاز به نصب تابلوی جهت‌نما و بادنمای شب‌تاب جدید در ضلع غربی اسیدشویی'
          ],
          correctiveActions: [
            {
              id: 'aar_act_1',
              title: 'نصب بادنمای شب‌تاب دوم و باکس دسترسی سریع سیلندر یدک SCBA در واحد اسیدشویی',
              owner: 'مهندس سارا محمدی',
              dueDate: '۱۴۰۵/۰۹/۰۱',
              priority: 'high'
            }
          ],
          evaluatorName: 'مهندس رضا کریمی',
          approved: true
        }
      },
      {
        id: 'drl_full_annual',
        code: 'DRL-FSC-1405-01',
        title: 'مانور جامع و سراسری سالانه: زمین‌لرزه شدید + حریق ثانویه + فعال‌سازی کامل فاز بازیابی',
        drillType: 'full_scale',
        intervalMonths: 12,
        scenarioId: 'scn_earthquake',
        scenarioTitle: 'زمین‌لرزه شدید (بالای ۵.۵ ریشتر) و آسیب به خطوط گاز و سازه‌ها',
        targetUnits: ['کل مجتمع', 'ICS صحنه', 'مرکز کنترل ECC', 'بهداری و حراست', 'تیم بازیابی'],
        focusSubsystem: 'شبیه‌سازی کامل چرخه بحران: واکنش ICS + ECC + جستجو و نجات + ارزیابی خسارت و PSSR',
        scheduledDate: '۱۴۰۵/۱۱/۲۰',
        nextDueDate: '۱۴۰۶/۱۱/۲۰',
        lastExecutedDate: '۱۴۰۴/۱۱/۱۸',
        status: 'scheduled',
        coordinatorName: 'مهندس سعید شریفی',
        objectives: [
          'درگیری هم‌زمان فرماندهی صحنه (ICS)، مرکز کنترل (ECC)، حراست، امداد پزشکی و آتش‌نشانی شهرک',
          'اجرای عملیات جستجو و نجات ۲ مصدوم فرضی و تریاژ میدانی',
          'آزمون دروازه انتقال از پایان اضطرار به فعال‌سازی تیم بازیابی، محصورسازی حراستی و فرم PSSR'
        ]
      }
    ]
  };
}

export function getEmergencyStorageKey(companyId: string): string {
  return `iohse_emergency_crisis_v4_${companyId}`;
}

export function loadEmergencyModuleState(companyId: string, companyNameFa: string): EmergencyCrisisModuleState {
  try {
    const raw = localStorage.getItem(getEmergencyStorageKey(companyId));
    if (raw) {
      const parsed = JSON.parse(raw) as EmergencyCrisisModuleState;
      if (parsed && parsed.version === '4.0' && Array.isArray(parsed.scenarios)) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed
  }
  const initial = createInitialEmergencyState(companyNameFa);
  saveEmergencyModuleState(companyId, initial);
  return initial;
}

export function saveEmergencyModuleState(companyId: string, state: EmergencyCrisisModuleState): void {
  try {
    localStorage.setItem(getEmergencyStorageKey(companyId), JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
