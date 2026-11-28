// ============================================================================
// FMEA Default Configurable Scales (S, O, D, RPN Levels) & Industrial Seed Data
// مقیاس‌های استاندارد قابل تنظیم ۱ تا ۱۰ و داده‌های پایه صنعتی ارزیابی ریسک FMEA
// ============================================================================

import {
  Company,
  FMEAAssessment,
  FMEAConfig,
  FMEADetectionScaleItem,
  FMEAOccurrenceScaleItem,
  FMEARpnRiskLevelConfig,
  FMEASeverityScaleItem
} from '../types';

export const DEFAULT_SEVERITY_SCALE: FMEASeverityScaleItem[] = [
  {
    score: 1,
    title: 'بی‌اثر / ناچیز',
    description: 'هیچ‌گونه آسیب انسانی، زیست‌محیطی یا اختلال محسوسی در فرایند ایجاد نمی‌شود.',
    example: 'لرزش بسیار خفیف غیرمؤثر یا انحراف ظاهری بدون اثر ایمنی',
    safetyCriteria: 'بدون آسیب یا ناراحتی برای شاغل',
    healthCriteria: 'مواجهه بسیار پایین‌تر از ۵۰٪ حد مجاز شغلی (OEL)',
    environmentCriteria: 'بدون انتشار یا آلودگی محیطی',
    financialCriteria: 'خسارت مالی ناچیز (کمتر از ۵ میلیون تومان)',
    legalCriteria: 'عدم مغایرت با الزامات قانونی',
    downtimeCriteria: 'بدون توقف تولید یا عملیات'
  },
  {
    score: 2,
    title: 'بسیار کم',
    description: 'پیامد بسیار جزئی که در محل و بدون نیاز به کمک‌های اولیه یا توقف قابل کنترل است.',
    example: 'خراشیدگی بسیار سطحی یا نشتی قطره‌ای مهارشده در سینی نشت‌گیر',
    safetyCriteria: 'ناراحتی جزئی بدون نیاز به درمان پزشکی',
    healthCriteria: 'مواجهه کوتاه‌مدت در محدوده مجاز بدون علائم بالینی',
    environmentCriteria: 'آلودگی کاملاً موضعی در محدوده مهارشده بدون خروج به خاک/آب',
    financialCriteria: 'خسارت جزئی بین ۵ تا ۲۰ میلیون تومان',
    legalCriteria: 'تذکر داخلی بدون الزام گزارش به مراجع بیرونی',
    downtimeCriteria: 'توقف جزئی کمتر از ۳۰ دقیقه'
  },
  {
    score: 3,
    title: 'کم (کمک‌های اولیه)',
    description: 'آسیب سطحی قابل درمان با کمک‌های اولیه بدون از دست رفتن روز کاری.',
    example: 'بریدگی جزئی پوست یا سوختگی سطحی درجه یک هنگام جابه‌جایی قطعه',
    safetyCriteria: 'نیاز به کمک‌های اولیه در بهداری و بازگشت فوری به کار',
    healthCriteria: 'سوزش خفیف و برگشت‌پذیر چشم یا پوست',
    environmentCriteria: 'نشت محدود در محوطه صنعتی قابل پاک‌سازی فوری توسط واحد',
    financialCriteria: 'خسارت بین ۲۰ تا ۵۰ میلیون تومان',
    legalCriteria: 'عدم انطباق جزئی با دستورالعمل داخلی',
    downtimeCriteria: 'توقف بین ۳۰ دقیقه تا ۲ ساعت'
  },
  {
    score: 4,
    title: 'نسبتاً کم (درمان پزشکی)',
    description: 'آسیب نیازمند مداخله پزشکی سرپایی یا محدودیت موقت کار بدون غیبت طولانی.',
    example: 'پیچ‌خوردگی مچ، سوختگی موضعی یا مسمومیت تنفسی خفیف گذرا',
    safetyCriteria: 'درمان پزشکی سرپایی یا کار سبک موقت (Restricted Work)',
    healthCriteria: 'مواجهه نزدیک به سطح اقدام (Action Level) با علائم برگشت‌پذیر',
    environmentCriteria: 'انتشار محدود در محدوده کارخانه با نیاز به پاک‌سازی تخصصی',
    financialCriteria: 'خسارت بین ۵۰ تا ۱۵۰ میلیون تومان',
    legalCriteria: 'نیاز به ثبت رسمی داخلی و پایش بازرس کار',
    downtimeCriteria: 'توقف خط تولید بین ۲ تا ۸ ساعت (یک شیفت)'
  },
  {
    score: 5,
    title: 'متوسط (حادثه با روز کاری ازدست‌رفته)',
    description: 'حادثه منجر به استراحت پزشکی کوتاه‌مدت (۱ تا ۷ روز) یا خرابی متوسط تجهیز.',
    example: 'له‌شدگی بافت نرم، شکستگی ساده انگشت یا آسیب متوسط پمپ/الکتروموتور',
    safetyCriteria: 'حادثه با غیبت از کار (LTI) تا ۷ روز و بهبودی کامل',
    healthCriteria: 'علائم حاد شغلی برگشت‌پذیر (افت موقت شنوایی یا درماتیت شغلی)',
    environmentCriteria: 'آلودگی موضعی خاک یا پساب نیازمند گزارش داخلی محیط‌زیست',
    financialCriteria: 'خسارت بین ۱۵۰ تا ۵۰۰ میلیون تومان',
    legalCriteria: 'اخطار رسمی بازرسی کار یا شبکه بهداشت',
    downtimeCriteria: 'توقف عملیات بین ۸ تا ۲۴ ساعت'
  },
  {
    score: 6,
    title: 'نسبتاً شدید',
    description: 'آسیب قابل‌توجه نیازمند بستری بیمارستانی کوتاه‌مدت یا آسیب جدی به ماشین‌آلات.',
    example: 'سوختگی درجه ۲ وسیع، سقوط از ارتفاع متوسط با شکستگی استخوان',
    safetyCriteria: 'بستری بیمارستانی و غیبت کاری ۸ تا ۳۰ روز بدون نقص عضو دائم',
    healthCriteria: 'تجاوز مستمر از حد مجاز شغلی با نیاز به پایش پزشکی ویژه',
    environmentCriteria: 'آلودگی فراتر از واحد ولی قابل مهار در محدوده سایت',
    financialCriteria: 'خسارت بین ۵۰۰ میلیون تا ۲ میلیارد تومان',
    legalCriteria: 'الزام گزارش قانونی به اداره کار و تأمین اجتماعی',
    downtimeCriteria: 'توقف واحد بین ۱ تا ۳ روز'
  },
  {
    score: 7,
    title: 'شدید (جراحت عمده / بیماری شغلی)',
    description: 'جراحت جدی با دوره نقاهت طولانی یا بروز بیماری شغلی مزمن با اثر ماندگار.',
    example: 'افت شنوایی دائم ناشی از کار، شکستگی‌های متعدد یا آتش‌سوزی موضعی خط',
    safetyCriteria: 'بستری طولانی (>۳۰ روز) یا ناتوانی جزئی قابل جبران',
    healthCriteria: 'بیماری شغلی اثبات‌شده (NIHL، آسم شغلی یا آسیب کبدی/ریوی)',
    environmentCriteria: 'آلودگی خارج از محدوده واحد با اثر کوتاه‌مدت بر محیط اطراف',
    financialCriteria: 'خسارت بین ۲ تا ۵ میلیارد تومان',
    legalCriteria: 'جریمه قانونی و پرونده حقوقی قابل پیگیری',
    downtimeCriteria: 'توقف خط اصلی بین ۳ تا ۷ روز'
  },
  {
    score: 8,
    title: 'بسیار شدید (نقص عضو دائم / ازکارافتادگی)',
    description: 'نقص عضو دائم، ازکارافتادگی جزئی یا کلی یک نفر یا خسارت سنگین به تأسیسات کلیدی.',
    example: 'قطع عضو در غلطک/پرس، نابینایی ناشی از پاشش اسید یا انفجار موضعی تجهیز',
    safetyCriteria: 'نقص عضو دائم یا ازکارافتادگی شدید یک شاغل',
    healthCriteria: 'آسیب برگشت‌ناپذیر مزمن شدید (بیماری ریوی شدید یا نوروپاتی)',
    environmentCriteria: 'آلودگی زیست‌محیطی عمده نیازمند عملیات پاک‌سازی گسترده',
    financialCriteria: 'خسارت بین ۵ تا ۱۵ میلیارد تومان',
    legalCriteria: 'تشکیل پرونده قضایی، تعلیق موقت بخشی از فعالیت و جریمه سنگین',
    downtimeCriteria: 'توقف تولید ۱ تا ۴ هفته'
  },
  {
    score: 9,
    title: 'بحرانی (تلفات جانی / فوت یک نفر — با هشدار اولیه)',
    description: 'وقوع فوت یک نفر یا آسیب حیاتی با احتمال بالای مرگ، نیازمند بررسی فوری و تأیید مدیریت ارشد.',
    example: 'برق‌گرفتگی مرگبار، سقوط از ارتفاع بالا، خفگی در فضای بسته یا پاشش مذاب',
    safetyCriteria: 'فوت یک نفر یا ازکارافتادگی کلی و دائم (تهدید مستقیم حیات)',
    healthCriteria: 'مواجهه با عوامل سرطان‌زای گروه ۱ یا گازهای کشنده (H2S / CO) در حد IDLH',
    environmentCriteria: 'آلودگی شدید آب/خاک/هوا خارج از سایت با اثر بلندمدت',
    financialCriteria: 'خسارت عمده بین ۱۵ تا ۵۰ میلیارد تومان',
    legalCriteria: 'تعقیب کیفری، پلمب خط و ابطال موقت مجوز بهره‌برداری',
    downtimeCriteria: 'توقف عملیات بین ۱ تا ۳ ماه'
  },
  {
    score: 10,
    title: 'فاجعه‌بار (چند فوتی / فاجعه صنعتی — بدون هشدار)',
    description: 'فاجعه منجر به چند فوتی، انفجار یا حریق گسترده، آلودگی زیست‌محیطی بحرانی یا تعطیلی بلندمدت کارخانه.',
    example: 'انفجار کوره/مخزن تحت فشار، نشت گسترده گاز سمی کشنده یا ریزش سازه اصلی',
    safetyCriteria: 'فوت چند نفر یا چند مصدوم با ناتوانی کلی دائم',
    healthCriteria: 'مسمومیت دسته‌جمعی کشنده یا اثر برگشت‌ناپذیر جمعی در جامعه اطراف',
    environmentCriteria: 'فاجعه زیست‌محیطی گسترده و غیرقابل بازگشت در منطقه',
    financialCriteria: 'خسارت کلان بیش از ۵۰ میلیارد تومان (تهدید بقای سازمان)',
    legalCriteria: 'مسئولیت کیفری سنگین مدیران، پلمب کامل کارخانه و لغو پروانه',
    downtimeCriteria: 'توقف کامل سایت بیش از ۳ ماه'
  }
];

export const DEFAULT_OCCURRENCE_SCALE: FMEAOccurrenceScaleItem[] = [
  {
    score: 1,
    title: 'تقریباً غیرممکن',
    description: 'سابقه رخداد در صنعت وجود ندارد یا کنترل‌های مهندسی مانع وقوع خطا هستند.',
    frequencyLabel: 'کمتر از ۱ بار در ۱۰ سال',
    rateOrCount: '< 1 در 1,000,000 سیکل'
  },
  {
    score: 2,
    title: 'بسیار نادر',
    description: 'رخداد در موارد استثنایی و شرایط بسیار خاص در صنایع مشابه گزارش شده است.',
    frequencyLabel: '۱ بار در ۵ تا ۱۰ سال',
    rateOrCount: '1 در 150,000 سیکل'
  },
  {
    score: 3,
    title: 'نادر',
    description: 'به‌ندرت و با فواصل زمانی طولانی ممکن است رخ دهد.',
    frequencyLabel: '۱ بار در ۲ تا ۵ سال',
    rateOrCount: '1 در 30,000 سیکل'
  },
  {
    score: 4,
    title: 'کم',
    description: 'رخداد گاه‌به‌گاه؛ در سوابق سال‌های اخیر ۱ مورد مشابه مشاهده شده است.',
    frequencyLabel: '۱ بار در سال',
    rateOrCount: '1 در 5,000 سیکل'
  },
  {
    score: 5,
    title: 'نسبتاً کم (گاه‌به‌گاه)',
    description: 'ممکن است طی سال چند بار در شرایط نامساعد یا شیفت‌های پرکار رخ دهد.',
    frequencyLabel: '۲ تا ۳ بار در سال',
    rateOrCount: '1 در 1,000 سیکل'
  },
  {
    score: 6,
    title: 'متوسط',
    description: 'به‌طور دوره‌ای در گزارش‌های بازرسی یا تعمیرات مشاهده می‌شود.',
    frequencyLabel: 'هر ۲ تا ۳ ماه یک‌بار',
    rateOrCount: '1 در 400 سیکل'
  },
  {
    score: 7,
    title: 'نسبتاً زیاد',
    description: 'علت خطا مکرراً در عملیات عادی تکرار می‌شود و سوابق شبه‌حادثه دارد.',
    frequencyLabel: 'ماهانه (۱ بار در ماه)',
    rateOrCount: '1 در 80 سیکل'
  },
  {
    score: 8,
    title: 'زیاد',
    description: 'به‌طور مرتب در بازه‌های کوتاه رخ می‌دهد و خرابی/عدم انطباق پرتکرار است.',
    frequencyLabel: 'هفتگی (۱ تا ۲ بار در هفته)',
    rateOrCount: '1 در 20 سیکل'
  },
  {
    score: 9,
    title: 'بسیار زیاد',
    description: 'وقوع خطا تقریباً در هر چرخه کاری یا روزانه قابل انتظار است.',
    frequencyLabel: 'روزانه',
    rateOrCount: '1 در 8 سیکل'
  },
  {
    score: 10,
    title: 'تقریباً قطعی / مداوم',
    description: 'وقوع خطا بدون مداخله فوری حتمی بوده و در هر شیفت تکرار می‌شود.',
    frequencyLabel: 'در هر شیفت / مداوم',
    rateOrCount: '≥ 1 در 2 سیکل'
  }
];

export const DEFAULT_DETECTION_SCALE: FMEADetectionScaleItem[] = [
  {
    score: 1,
    title: 'کشف قطعی و پیشگیری خودکار',
    description: 'سیستم خطاناپذیر (Poka-Yoke) یا اینترلاک ایمنی خودکار قبل از بروز پیامد مدار را قطع می‌کند.',
    controlCapability: 'کشف و مهار ۱۰۰٪ خودکار با قطع فوری',
    example: 'اینترلاک درب حفاظتی متصل به PLC ایمنی و قطع‌کن سخت‌افزاری'
  },
  {
    score: 2,
    title: 'قابلیت کشف بسیار بالا',
    description: 'سنسور و پایش برخط مداوم با آلارم صوتی/نوری و ثبت خودکار پیش از وقوع پیامد.',
    controlCapability: 'پایش پیوسته خودکار کالیبره‌شده با هشدار زودهنگام',
    example: 'دتکتور ثابت گاز H2S/CO کالیبره متصل به اتاق کنترل و آژیر'
  },
  {
    score: 3,
    title: 'قابلیت کشف بالا',
    description: 'کنترل خودکار یا آزمون اجباری پیش از شروع هر نوبت کار با چک‌لیست مستند.',
    controlCapability: 'بازرسی فنی پیش از کار + سنسور هشداردهنده',
    example: 'تست گاز قبل از ورود + چک‌لیست تأییدشده مجوز کار'
  },
  {
    score: 4,
    title: 'قابلیت کشف نسبتاً بالا',
    description: 'بازرسی منظم توسط ابزار اندازه‌گیری در هر شیفت و ثبت در گزارش روزانه.',
    controlCapability: 'اندازه‌گیری دوره‌ای شیفتی با ابزار کالیبره',
    example: 'اندازه‌گیری دمای یاتاقان و لرزش در هر شیفت با ترموویژن/ویبرومتر'
  },
  {
    score: 5,
    title: 'قابلیت کشف متوسط',
    description: 'بازرسی چشمی و چک‌لیست روزانه توسط اپراتور آموزش‌دیده؛ وابسته به دقت انسانی.',
    controlCapability: 'چک‌لیست دستی روزانه توسط اپراتور/سرپرست',
    example: 'بازدید چشمی شلنگ‌ها، گیج فشار و اتصالات پیش از شروع کار'
  },
  {
    score: 6,
    title: 'قابلیت کشف نسبتاً پایین',
    description: 'بازرسی دوره‌ای هفتگی یا ماهانه؛ خطاهای ناگهانی بین دو بازرسی کشف نمی‌شوند.',
    controlCapability: 'بازرسی دوره‌ای هفتگی/ماهانه بدون پایش پیوسته',
    example: 'بازدید ماهانه ایمنی کارگاه یا بازرسی دوره‌ای سیم‌بکسل'
  },
  {
    score: 7,
    title: 'قابلیت کشف پایین',
    description: 'کشف صرفاً بر پایه حس انسانی (بو، صدا، مشاهده اتفاقی) بدون ابزار یا رویه مدون.',
    controlCapability: 'مشاهده غیرنظام‌مند بدون ابزار دقیق',
    example: 'تشخیص نشتی یا گرم‌شدن تجهیز صرفاً پس از شنیدن صدای غیرعادی'
  },
  {
    score: 8,
    title: 'قابلیت کشف بسیار پایین (هشدار بازنگری)',
    description: 'کنترل کشف‌کننده بسیار ضعیف، نامستند یا با احتمال بالای خطای انسانی در کشف.',
    controlCapability: 'احتمال کشف بسیار اندک — نیازمند بازنگری فوری کنترل‌ها',
    example: 'نبود نشانگر قابل‌رؤیت؛ کشف صرفاً در تعمیرات فصلی یا ممیزی سالانه'
  },
  {
    score: 9,
    title: 'تقریباً غیرقابل کشف',
    description: 'روش قابل اعتمادی برای کشف خطا پیش از بروز حادثه/پیامد وجود ندارد.',
    controlCapability: 'کشف تقریباً ناممکن پیش از بروز پیامد',
    example: 'ترک داخلی مخفی یا تجمع گاز بی‌بو بدون دتکتور در فضای بسته'
  },
  {
    score: 10,
    title: 'عدم وجود هرگونه کنترل کشف‌کننده',
    description: 'هیچ کنترل، سنسور، بازرسی یا روشی برای کشف خطا تعریف یا اجرا نشده است.',
    controlCapability: 'فاقد کنترل کشف‌کننده — کشف صرفاً پس از وقوع حادثه',
    example: 'نبود هیچ‌گونه سنسور، چک‌لیست یا بازرسی روی تجهیز/فرایند'
  }
];

export const DEFAULT_RPN_LEVELS: FMEARpnRiskLevelConfig[] = [
  {
    key: 'low',
    labelFa: 'کم',
    minRpn: 1,
    maxRpn: 50,
    color: 'green',
    mandatoryActionFa: 'حفظ کنترل‌های موجود و پایش در بازنگری دوره‌ای سالانه',
    allowedDaysForAction: 90,
    requiresManagementApproval: false
  },
  {
    key: 'medium',
    labelFa: 'متوسط',
    minRpn: 51,
    maxRpn: 100,
    color: 'yellow',
    mandatoryActionFa: 'برنامه‌ریزی اقدام کنترلی تکمیلی، تقویت آموزش/بازرسی و پایش مستمر',
    allowedDaysForAction: 45,
    requiresManagementApproval: false
  },
  {
    key: 'high',
    labelFa: 'زیاد',
    minRpn: 101,
    maxRpn: 200,
    color: 'orange',
    mandatoryActionFa: 'تعریف الزامی اقدام اصلاحی با مسئول و مهلت مشخص و پیگیری در CAPA',
    allowedDaysForAction: 21,
    requiresManagementApproval: false
  },
  {
    key: 'critical',
    labelFa: 'بحرانی',
    minRpn: 201,
    maxRpn: 1000,
    color: 'red',
    mandatoryActionFa: 'توقف یا محدودسازی فوری فعالیت پرخطر، تعریف CAPA فوری و اخذ تأیید مدیر HSE / مدیر واحد',
    allowedDaysForAction: 7,
    requiresManagementApproval: true
  }
];

export function createDefaultFmeaConfig(): FMEAConfig {
  return {
    severityScale: DEFAULT_SEVERITY_SCALE.map(s => ({ ...s })),
    occurrenceScale: DEFAULT_OCCURRENCE_SCALE.map(o => ({ ...o })),
    detectionScale: DEFAULT_DETECTION_SCALE.map(d => ({ ...d })),
    rpnLevels: DEFAULT_RPN_LEVELS.map(l => ({ ...l })),
    highSeverityThreshold: 9,
    weakDetectionThreshold: 8,
    updatedAt: '۱۴۰۵/۰۸/۰۱',
    updatedBy: 'مدیر ارشد سیستم'
  };
}

export function createSeedFmeaAssessments(company: Company): FMEAAssessment[] {
  const isPetro = company.id === 'comp_petro';

  if (isPetro) {
    return [
      {
        id: 'fmea_petro_01',
        companyId: company.id,
        assessmentNumber: 'FMEA-PET-1405-001',
        title: 'ارزیابی ریسک FMEA واحد کمپرسور گاز و پمپاژ حلال‌های قابل اشتعال',
        assessmentType: 'equipment_machine',
        organizationName: company.nameFa,
        siteName: 'مجتمع پتروشیمی — سایت عملیاتی فاز ۲',
        departmentName: 'واحد فرآیند و پمپاژ',
        workshopOrArea: 'سکوی کمپرسورهای گاز و مخازن خوراک',
        processName: 'تراکم و انتقال هیدروکربن‌های سبک',
        activityOrEquipmentName: 'کمپرسور گریز از مرکز C-201 و پمپ انتقال P-104',
        equipmentOrProcessCode: 'EQ-CMP-201',
        objective: 'شناسایی حالات شکست مکانیکی و فرآیندی منجر به نشت گاز، حریق و مواجهه شیمیایی و کاهش RPN به محدوده قابل پذیرش',
        scope: 'از فلنج ورودی خط خوراک تا خروجی مبدل و عملیات راه‌اندازی، بهره‌برداری عادی و تعمیرات اضطراری',
        startDate: '2026-09-10',
        endDate: '2026-09-28',
        nextReviewDate: '2027-03-28',
        preparerName: 'مهندس سارا کریمی (مسئول ایمنی فرآیند)',
        teamMembers: [
          'مهندس سارا کریمی (ایمنی فرآیند)',
          'مهندس رضا شریفی (بهره‌برداری)',
          'مهندس مهدی کاظمی (نت و بازرسی فنی)'
        ],
        processOwnerName: 'مهندس رضا شریفی',
        finalApproverName: 'دکتر حمیدرضا رادمنش (مدیر HSE)',
        status: 'corrective_action_in_progress',
        workflowStep: 'actions_tracking',
        linkedRecords: [
          {
            id: 'lnk_p1',
            type: 'chemical',
            recordId: 'chem_p1',
            code: 'CHM-101',
            title: 'بنزن و هیدروکربن‌های آروماتیک سبک',
            moduleKey: 'mod-chem'
          }
        ],
        steps: [
          {
            id: 'step_p1',
            stepNumber: 1,
            name: 'تأمین خوراک و پایش آب‌بندی مکانیکی پمپ',
            description: 'پمپاژ حلال با فشار ۸ بار و کنترل دمای مکانیکال سیل',
            inputs: 'حلال هیدروکربنی، برق سه‌فاز ضد انفجار، سیال فلاشینگ سیل',
            outputs: 'جریان پایدار خوراک به برج تفکیک',
            equipmentUsed: 'پمپ P-104، گیج فشار، سنسور دمای سیل',
            materialsUsed: 'بنزن، تولوئن، روغن روانکار صنعتی',
            exposedPeople: 'اپراتورهای سایت، تکنسین‌های نت مکانیک',
            normalConditions: 'فشار ۸ بار، دمای ۴۵ درجه سانتی‌گراد، بدون نشت بخار',
            abnormalConditions: 'افزایش ارتعاش یاتاقان یا افت فشار سیال فلاشینگ',
            emergencyConditions: 'شکست ناگهانی مکانیکال سیل و فوران مایع قابل اشتعال',
            relatedStandards: 'API 682، NFPA 30، استاندارد حدود مواجهه شغلی ایران'
          }
        ],
        rows: [
          {
            id: 'fmea_p_row_1',
            rowNumber: 1,
            stepId: 'step_p1',
            stepName: 'تأمین خوراک و پایش آب‌بندی مکانیکی پمپ',
            componentOrProcess: 'مکانیکال سیل دوگانه پمپ P-104',
            expectedFunction: 'آب‌بندی کامل محور پمپ و جلوگیری از نشت بخارات قابل اشتعال به اتمسفر',
            failureMode: 'ترک‌خوردگی و نشت شدید مکانیکال سیل در حین کار',
            failureDescription: 'خروج بخار و مایع قابل اشتعال در مجاورت الکتروموتور داغ',
            potentialEffect: 'تشکیل ابر بخار انفجاری، آتش‌سوزی استخری، سوختگی شدید و مواجهه حاد با بنزن (بیش از TLV)',
            potentialCause: 'افت فشار سیال فلاشینگ و کارکرد خشک (Dry Running) ناشی از گرفتگی فیلتر مسیر',
            existingPreventiveControls: 'برنامه PM ماهانه و چک فشارسنج موضعی توسط اپراتور',
            existingDetectiveControls: 'بازرسی چشمی نوبتی اپراتور در ابتدای شیفت (بدون سنسور LEL موضعی)',
            exposedGroups: 'اپراتورهای نوبت‌کار و پرسنل تعمیرات سکوی پمپ',
            legalOrStandardRequirements: 'آیین‌نامه حفاظت در برابر حریق، API 682، الزامات OSHA 1910.119 (PSM)',
            initialSeverity: 9,
            initialOccurrence: 5,
            initialDetection: 8,
            initialRpn: 360,
            initialRiskLevelKey: 'critical',
            recommendedAction: 'نصب سوئیچ افت فشار فلاشینگ متصل به سیستم قطع خودکار پمپ (ESD) + نصب دتکتور گاز LEL ثابت بالای سکوی P-104',
            controlType: 'engineering',
            actionOwner: 'مهندس مهدی کاظمی (سرپرست ابزار دقیق و نت)',
            actionDueDate: '2026-12-05',
            actionStatus: 'in_progress',
            executionEvidence: 'خرید دتکتور LEL ضدانفجار انجام شد؛ در مرحله کابل‌کشی و اتصال به اتاق کنترل',
            executionDate: '',
            residualSeverity: null,
            residualOccurrence: null,
            residualDetection: null,
            residualRpn: null,
            effectivenessVerified: false,
            effectivenessCriteria: 'تست عملکرد قطع خودکار ESD زیر ۲ ثانیه و کالیبراسیون دتکتور LEL در ۱۰٪ و ۲۰٪',
            requiredEvidenceSpec: 'گواهی کالیبراسیون، گزارش تست لوپ ابزار دقیق و عکس نصب نهایی',
            assessorNotes: 'به دلیل Severity=9 و Detection=8 در اولویت اول تأیید مدیر HSE قرار گرفت.',
            occurrenceContext: {
              description: '۲ مورد نشت جزئی مکانیکال سیل در ۱۸ ماه گذشته در پمپ‌های مشابه ثبت شده است.',
              frequencyText: '۲ تا ۳ بار در سال در مجموعه پمپ‌ها',
              rateOrCount: '2 رخداد در 18 ماه',
              incidentHistoryNote: 'یک شبه‌حادثه نشت حلال در تابستان ۱۴۰۴ ثبت شده است.',
              equipmentFailureData: 'میانگین زمان بین خرابی سیل (MTBF) حدود ۹ ماه',
              maintenanceData: 'تعویض واشر و سرویس فیلتر در دو نوبت تعمیراتی اخیر',
              inspectionData: 'تذکر نشتی جزئی در چک‌لیست بازرسی ایمنی ماه قبل',
              timeRangeUsed: '۱۸ ماه اخیر (۱۴۰۴ تا ۱۴۰۵)',
              infoSource: 'سوابق نت مکانیک و گزارش‌های شبه‌حادثه سامانه'
            },
            detectionDetails: {
              method: 'بازرسی چشمی و استشمام بوی حلال توسط اپراتور',
              toolOrEquipment: 'فشارسنج آنالوگ محلی بدون آلارم',
              frequency: 'هر ۸ ساعت یک‌بار',
              responsible: 'اپراتور بهره‌برداری سکو',
              detectionTime: 'با تأخیر پس از شروع نشت',
              detectionStage: 'حین بهره‌برداری',
              controlNature: 'detective',
              automationMode: 'manual',
              isDocumentedAuditable: false,
              limitationDescription: 'در شیفت شب یا هنگام وزش باد، نشت اولیه تا رسیدن به غلظت خطرناک کشف نمی‌شود.'
            },
            scoreHistory: [
              {
                id: 'sch_p1',
                timestamp: '۱۴۰۵/۰۶/۲۵ ۱۰:۳۰',
                actorName: 'مهندس سارا کریمی',
                actorRole: 'hse_expert',
                phase: 'initial',
                oldS: null,
                oldO: null,
                oldD: null,
                oldRpn: null,
                newS: 9,
                newO: 5,
                newD: 8,
                newRpn: 360,
                reason: 'ثبت امتیازدهی اولیه بر اساس سوابق شبه‌حادثه و نبود دتکتور ثابت LEL'
              }
            ],
            managementApprovedBy: 'دکتر حمیدرضا رادمنش (مدیر HSE)',
            managementApprovedAt: '۱۴۰۵/۰۶/۲۸'
          }
        ],
        versionNumber: '1.0',
        revisionHistory: [],
        auditTrail: [
          {
            id: 'faud_p1',
            timestamp: '۱۴۰۵/۰۶/۱۹ ۰۹:۰۰',
            actorName: 'مهندس سارا کریمی',
            actorRole: 'hse_expert',
            actionType: 'created',
            summary: 'ایجاد پرونده ارزیابی FMEA واحد کمپرسور و پمپاژ حلال‌ها (نسخه 1.0)'
          },
          {
            id: 'faud_p2',
            timestamp: '۱۴۰۵/۰۶/۲۸ ۱۴:۱۵',
            actorName: 'دکتر حمیدرضا رادمنش',
            actorRole: 'hse_manager',
            actionType: 'management_approved',
            summary: 'تأیید مدیریتی ریسک بحرانی ردیف ۱ (RPN=360، S=9) و ابلاغ اجرای فوری کنترل مهندسی'
          }
        ],
        hseReviewedBy: 'مهندس سارا کریمی',
        hseReviewedAt: '۱۴۰۵/۰۶/۲۷',
        approvedBy: 'دکتر حمیدرضا رادمنش',
        approvedAt: '۱۴۰۵/۰۶/۲۸',
        managementApprovedBy: 'دکتر حمیدرضا رادمنش',
        managementApprovedAt: '۱۴۰۵/۰۶/۲۸',
        createdAt: '۱۴۰۵/۰۶/۱۹',
        updatedAt: '۱۴۰۵/۰۷/۱۴'
      }
    ];
  }

  // Default rich seed for comp_foolad (or any industrial plant)
  return [
    {
      id: 'fmea_foolad_01',
      companyId: company.id,
      assessmentNumber: 'FMEA-FLD-1405-001',
      title: 'ارزیابی ریسک FMEA خط ذوب، انتقال پاتیل و تخلیه سرباره کوره قوس الکتریکی شماره ۲',
      assessmentType: 'process',
      organizationName: company.nameFa,
      siteName: 'مجتمع صنعتی فولاد — سایت مرکزی ذوب و ریخته‌گری',
      departmentName: 'واحد ذوب و فولادسازی',
      workshopOrArea: 'سالن کوره قوس الکتریکی شماره ۲ (EAF-02)',
      processName: 'ذوب قراضه، سرباره‌گیری و بارگیری پاتیل مذاب',
      activityOrEquipmentName: 'کوره قوس الکتریکی EAF-02 و جرثقیل حمل پاتیل',
      equipmentOrProcessCode: 'PRC-EAF-02',
      objective: 'شناسایی حالات شکست بحرانی در عملیات ذوب و حمل مذاب، پیشگیری از انفجار بخار آب، پاشش مذاب و خطرات حرارتی/برقی و پیگیری اثربخشی کنترل‌ها',
      scope: 'کلیه مراحل شارژ قراضه، ذوب، نمونه‌گیری، سرباره‌گیری، تخلیه به پاتیل و جابه‌جایی تا برج ریخته‌گری',
      startDate: '2026-09-01',
      endDate: '2026-09-25',
      nextReviewDate: '2027-03-25',
      preparerName: 'مهندس رضا کریمی (کارشناس ارشد ایمنی)',
      teamMembers: [
        'مهندس رضا کریمی (کارشناس ایمنی)',
        'مهندس مریم صادقی (بهداشت حرفه‌ای)',
        'مهندس جواد اکبری (سرپرست کوره)',
        'مهندس علی حسینی (تعمیر و نگهداری مکانیک)'
      ],
      processOwnerName: 'مهندس جواد اکبری (سرپرست واحد ذوب)',
      finalApproverName: 'مهندس امیرحسین رضایی (مدیر HSE)',
      status: 'corrective_action_in_progress',
      workflowStep: 'actions_tracking',
      linkedRecords: [
        {
          id: 'lnk_f1',
          type: 'equipment',
          recordId: 'eq_crane_01',
          code: 'EQ-CRN-02',
          title: 'جرثقیل سقفی حمل پاتیل مذاب ۱২০ تنی',
          moduleKey: 'mod-equip'
        },
        {
          id: 'lnk_f2',
          type: 'hazard',
          recordId: 'haz_heat_01',
          code: 'OH-WBGT-02',
          title: 'تنش حرارتی (WBGT) و فیوم‌های فلزی سکوی کوره ۲',
          moduleKey: 'mod-oh'
        },
        {
          id: 'lnk_f3',
          type: 'document',
          recordId: 'doc_eaf_sop',
          code: 'SOP-EAF-014',
          title: 'دستورالعمل ایمنی شارژ قراضه و عملیات تخلیه مذاب',
          moduleKey: 'mod-doc'
        }
      ],
      steps: [
        {
          id: 'step_f1',
          stepNumber: 1,
          name: 'بازرسی و شارژ سبد قراضه به کوره',
          description: 'انتقال سبد قراضه با جرثقیل و تخلیه داخل کوره داغ با دمای بالای ۱۶۰۰ درجه',
          inputs: 'قراضه آهنی، آهک، سبد شارژ، انرژی الکتریکی',
          outputs: 'کوره شارژشده آماده ذوب‌ریزی',
          equipmentUsed: 'جرثقیل شارژ، سبد قراضه، سیستم هیدرولیک سقف کوره',
          materialsUsed: 'قراضه فولادی، ضایعات فلزی برگشتی',
          exposedPeople: 'اپراتور جرثقیل، کارگران سکوی شارژ، کنترلر اتاق فرمان',
          normalConditions: 'قراضه خشک و بدون ظروف بسته تحت فشار، دید کافی کابین جرثقیل',
          abnormalConditions: 'وجود رطوبت/برف در قراضه، بارگیری نامتوازن سبد یا گردوغبار شدید',
          emergencyConditions: 'انفجار بخار آب داخل کوره یا سقوط سبد قراضه',
          relatedStandards: 'آیین‌نامه ایمنی ریخته‌گری و ذوب فلزات، ISO 45001، استاندارد NFPA 86'
        },
        {
          id: 'step_f2',
          stepNumber: 2,
          name: 'سرباره‌گیری و نمونه‌گیری از حمام مذاب',
          description: 'باز کردن درب سرباره، اندازه‌گیری دما و نمونه‌گیری شیمیایی از مذاب',
          inputs: 'لنس اکسیژن، ترموکوپل مصرفی، تجهیزات حفاظتی آلومینایز',
          outputs: 'مذاب تصفیه‌شده با آنالیز شیمیایی تأییدشده',
          equipmentUsed: 'درب هیدرولیک کوره، بازوی نمونه‌گیر، سیستم غبارگیر Baghouse',
          materialsUsed: 'اکسیژن صنعتی، کربن، آهک',
          exposedPeople: 'کوره‌بانان (۲ نفر)، تکنسین آزمایشگاه نمونه‌گیری',
          normalConditions: 'مکش فعال سیستم غبارگیر، فشار اکسیژن نرمال، فاصله ایمن اپراتور',
          abnormalConditions: 'جوشش ناگهانی مذاب، گرفتگی فیلتر غبارگیر یا خرابی شیر اکسیژن',
          emergencyConditions: 'پاشش شدید مذاب یا آتش‌سوزی شلنگ اکسیژن',
          relatedStandards: 'آیین‌نامه حفاظت در برابر حرارت و تشعشع، حدود مواجهه شغلی ایران (TLV-WBGT)'
        },
        {
          id: 'step_f3',
          stepNumber: 3,
          name: 'تخلیه مذاب به پاتیل و انتقال با جرثقیل',
          description: 'کج کردن کوره (Tilting)، پرکردن پاتیل ۱۲۰ تنی و حمل تا ایستگاه ریخته‌گری',
          inputs: 'فولاد مذاب ۱۶۵۰ درجه، پاتیل پیش‌گرم‌شده، سیستم ترمز دوگانه جرثقیل',
          outputs: 'پاتیل پرشده در ایستگاه ریخته‌گری مداوم',
          equipmentUsed: 'مکانیزم تیلتینگ کوره، پاتیل نسوز، جرثقیل سقفی ۱۲۰ تن و قلاب‌های دوقلو',
          materialsUsed: 'فولاد مذاب، آجرهای نسوز جداره پاتیل',
          exposedPeople: 'راننده جرثقیل، سرپرست سالن، پرسنل مسیر عبور پاتیل',
          normalConditions: 'پیش‌گرم کامل پاتیل، سلامت ترمز اضطراری و تخلیه مسیر عبور از نفر',
          abnormalConditions: 'سایش جداره نسوز پاتیل، گیرکردن سیستم تیلتینگ یا نقص لیمیت‌سوئیچ',
          emergencyConditions: 'سوراخ‌شدن بدنه پاتیل (Breakout) یا رهاشدن بار از قلاب جرثقیل',
          relatedStandards: 'استاندارد ایمنی جرثقیل‌های حمل مذاب (CMAA/ISO 4301)، آیین‌نامه لیفتینگ'
        }
      ],
      rows: [
        {
          id: 'fmea_f_row_1',
          rowNumber: 1,
          stepId: 'step_f1',
          stepName: 'بازرسی و شارژ سبد قراضه به کوره',
          componentOrProcess: 'محموله قراضه ورودی و سبد شارژ کوره',
          expectedFunction: 'شارژ قراضه کاملاً خشک و فاقد محفظه‌های بسته تحت فشار به داخل حمام مذاب',
          failureMode: 'ورود قراضه مرطوب یا سیلندر بسته تحت فشار به داخل حمام مذاب',
          failureDescription: 'شارژ ضایعات دارای آب محبوس یا کپسول دربسته بدون جداسازی در انبار قراضه',
          potentialEffect: 'انفجار شدید بخار آب در کوره، پرتاب مذاب در شعاع ۲۰ متری، احتمال فوت چند نفر و تخریب سقف کوره',
          potentialCause: 'بازرسی صرفاً چشمی در انبار قراضه، نبود دستگاه پیش‌گرم قراضه و بارندگی فصلی بدون سقف انبار',
          existingPreventiveControls: 'آموزش عمومی اپراتورهای انبار قراضه و تفکیک اولیه دستی',
          existingDetectiveControls: 'مشاهده چشمی سطحی سبد توسط اپراتور جرثقیل از داخل کابین با دید محدود',
          exposedGroups: 'کوره‌بانان، اپراتور جرثقیل شارژ و پرسنل حاضر در سالن ذوب',
          legalOrStandardRequirements: 'آیین‌نامه ایمنی صنایع ذوب فلزات (ماده ۱۲ و ۱۸)، ISO 45001 بند ۶-۱-۲',
          initialSeverity: 10,
          initialOccurrence: 4,
          initialDetection: 8,
          initialRpn: 320,
          initialRiskLevelKey: 'critical',
          recommendedAction: 'احداث سوله مسقف دپوی قراضه آماده شارژ + نصب سیستم پیش‌گرم سبد قراضه + چک‌لیست دو مرحله‌ای با دوربین حرارتی/رطوبت‌سنج پیش از بارگیری',
          controlType: 'engineering',
          actionOwner: 'مهندس جواد اکبری (سرپرست ذوب) و واحد فنی',
          actionDueDate: '2026-11-30',
          actionStatus: 'in_progress',
          linkedCapaId: 'capa_107',
          executionEvidence: 'سقف موقت بخش شارژ اضطراری نصب شد؛ مناقصه سیستم پیش‌گرم قراضه در حال نهایی‌سازی است.',
          executionDate: '',
          residualSeverity: null,
          residualOccurrence: null,
          residualDetection: null,
          residualRpn: null,
          effectivenessVerified: false,
          effectivenessCriteria: 'صفر شدن موارد پاشش بخار در ۶ ماه و ثبت ۱۰۰٪ چک‌لیست پیش‌ازشارژ با رطوبت زیر ۰.۵٪',
          requiredEvidenceSpec: 'گزارش نصب سوله/پیش‌گرم، چک‌لیست‌های امضاشده ۱ ماه اخیر و تأیید بازرس HSE',
          assessorNotes: 'ریسک بحرانی دارای هم‌زمان Severity=10 و Detection=8 — نیاز به پیگیری هفتگی مدیر کارخانه.',
          occurrenceContext: {
            description: 'در زمستان گذشته ۲ مورد پاشش شدید ناشی از رطوبت قراضه (شبه‌حادثه پرخطر) گزارش شده است.',
            frequencyText: '۱ تا ۲ بار در سال در فصول بارندگی',
            rateOrCount: '2 شبه‌حادثه در 12 ماه گذشته',
            incidentHistoryNote: 'گزارش شبه‌حادثه پاشش مذاب در اسفند ۱۴۰۴ بدون مصدومیت انسانی',
            equipmentFailureData: 'خسارت جزئی به پانل آب‌گرد سقف کوره در رویداد قبلی',
            maintenanceData: 'ترمیم لوله‌های آب‌گرد پس از شوک حرارتی',
            inspectionData: 'عدم انطباق مکرر در بازرسی انبار قراضه روباز',
            timeRangeUsed: '۱۲ ماه اخیر',
            infoSource: 'ماژول حوادث و شبه‌حوادث + گزارش‌های بازرسی ایمنی'
          },
          detectionDetails: {
            method: 'بازبینی چشمی از بالا هنگام پر کردن سبد قراضه',
            toolOrEquipment: 'بدون ابزار رطوبت‌سنج یا دوربین حرارتی',
            frequency: 'در هر سبد شارژ (نامنظم)',
            responsible: 'اپراتور انبار قراضه',
            detectionTime: 'دقایقی قبل از شارژ',
            detectionStage: 'پیش از شارژ کوره',
            controlNature: 'detective',
            automationMode: 'manual',
            isDocumentedAuditable: false,
            limitationDescription: 'لایه زیرین سبد قراضه به هیچ وجه با چشم قابل مشاهده نیست و سیلندرهای بسته پنهان می‌مانند.'
          },
          scoreHistory: [
            {
              id: 'sch_f1',
              timestamp: '۱۴۰۵/۰۶/۱۵ ۱۱:۲۰',
              actorName: 'مهندس رضا کریمی',
              actorRole: 'hse_expert',
              phase: 'initial',
              oldS: null,
              oldO: null,
              oldD: null,
              oldRpn: null,
              newS: 10,
              newO: 4,
              newD: 8,
              newRpn: 320,
              reason: 'ارزیابی اولیه تیم FMEA بر مبنای شبه‌حادثه اسفند ۱۴۰۴'
            }
          ],
          managementApprovedBy: 'مهندس امیرحسین رضایی (مدیر HSE)',
          managementApprovedAt: '۱۴۰۵/۰۶/۲۰'
        },
        {
          id: 'fmea_f_row_2',
          rowNumber: 2,
          stepId: 'step_f2',
          stepName: 'سرباره‌گیری و نمونه‌گیری از حمام مذاب',
          componentOrProcess: 'درب سرباره و بازوی نمونه‌گیری دستی',
          expectedFunction: 'اندازه‌گیری دقیق دما و نمونه‌گیری بدون تماس اپراتور با حرارت تابشی و پاشش مذاب',
          failureMode: 'نزدیک‌شدن بیش از حد اپراتور به دهانه کوره حین نمونه‌گیری دستی',
          failureDescription: 'خرابی موقت بازوی مکانیزه و انجام نمونه‌گیری دستی با میله کوتاه توسط کوره‌بان',
          potentialEffect: 'سوختگی حرارتی درجه ۲ و ۳، گرمازدگی شدید (تنش حرارتی بالا) و استنشاق فیوم اکسید آهن و منگنز',
          potentialCause: 'نبود برنامه PM دقیق برای بازوی مکانیزه و عدم الزام استفاده کامل از سپر حرارتی و لباس آلومینایز',
          existingPreventiveControls: 'تأمین لباس آلومینایز و شیلد صورت نقره‌ای و دستورالعمل نمونه‌گیری',
          existingDetectiveControls: 'نظارت دوره‌ای سرپرست شیفت و پایش سالانه WBGT',
          exposedGroups: 'کوره‌بانان و تکنسین‌های آزمایشگاه',
          legalOrStandardRequirements: 'استاندارد حدود تماس شغلی وزارت بهداشت (WBGT و فیوم فلزات)',
          initialSeverity: 7,
          initialOccurrence: 6,
          initialDetection: 5,
          initialRpn: 210,
          initialRiskLevelKey: 'critical',
          recommendedAction: 'بازسازی کامل بازوی رباتیک نمونه‌گیری و قفل ایمنی ممنوعیت نمونه‌گیری دستی + نصب پرده زنجیری حفاظتی دهانه کوره',
          controlType: 'engineering',
          actionOwner: 'مهندس علی حسینی (واحد تعمیرات مکانیک)',
          actionDueDate: '2026-10-15',
          actionStatus: 'verified_closed',
          executionEvidence: 'بازوی مکانیزه بازسازی، پرده زنجیری نصب و تست گرم با موفقیت انجام شد. عکس و صورت‌جلسه تحویل پیوست شد.',
          executionDate: '2026-10-12',
          residualSeverity: 6,
          residualOccurrence: 2,
          residualDetection: 3,
          residualRpn: 36,
          residualRiskLevelKey: 'low',
          effectivenessVerified: true,
          effectivenessCriteria: 'انجام ۱۰۰٪ نمونه‌گیری‌ها با بازوی مکانیزه طی ۳۰ روز متوالی و کاهش دمای WBGT ایستگاه به زیر ۲۸ درجه',
          requiredEvidenceSpec: 'گزارش پایش مجدد WBGT، گزارش عملکرد ۳۰ روزه بازو و تأییدیه بهداشت حرفه‌ای',
          effectivenessVerificationNote: 'تأیید شد — با راه‌اندازی بازوی رباتیک و سپر زنجیری، RPN از ۲۱۰ به ۳۶ (۸۲.۹٪ کاهش) رسید.',
          effectivenessVerifiedBy: 'مهندس مریم صادقی (بهداشت حرفه‌ای)',
          effectivenessVerifiedAt: '۱۴۰۵/۰۷/۲۵',
          assessorNotes: 'نمونه موفق کاهش ریسک با کنترل مهندسی و راستی‌آزمایی اثربخشی.',
          occurrenceContext: {
            description: 'در ۶ ماه گذشته چندین نوبت نمونه‌گیری دستی به دلیل خرابی جک پنوماتیک بازو گزارش شده است.',
            frequencyText: 'هر ۲ ماه چند نوبت',
            rateOrCount: '6 مورد در 6 ماه',
            incidentHistoryNote: '۱ مورد سوختگی خفیف ساعد در سال ۱۴۰۴',
            equipmentFailureData: 'نشتی مکرر سیلندر پنوماتیک بازوی نمونه‌گیر',
            maintenanceData: 'تعمیر موقت بدون تعویض کیت آب‌بندی مقاوم به حرارت',
            inspectionData: 'ثبت عدم انطباق در چک‌لیست ایمنی سالن ذوب',
            timeRangeUsed: '۶ ماه اخیر',
            infoSource: 'گزارش‌های شیفت و بازرسی ایمنی'
          },
          detectionDetails: {
            method: 'بازدید شیفتی سرپرست سالن و گزارش خرابی اپراتور',
            toolOrEquipment: 'چک‌لیست تحویل شیفت',
            frequency: 'در هر شیفت',
            responsible: 'سرپرست شیفت ذوب',
            detectionTime: 'حین انجام کار',
            detectionStage: 'حین عملیات نمونه‌گیری',
            controlNature: 'detective',
            automationMode: 'manual',
            isDocumentedAuditable: true,
            limitationDescription: 'وابسته به حضور فیزیکی سرپرست در لحظه نمونه‌گیری است.'
          },
          scoreHistory: [
            {
              id: 'sch_f2a',
              timestamp: '۱۴۰۵/۰۶/۱۵ ۱۱:۴۵',
              actorName: 'مهندس رضا کریمی',
              actorRole: 'hse_expert',
              phase: 'initial',
              oldS: null,
              oldO: null,
              oldD: null,
              oldRpn: null,
              newS: 7,
              newO: 6,
              newD: 5,
              newRpn: 210,
              reason: 'امتیازدهی اولیه پیش از بازسازی بازوی مکانیزه'
            },
            {
              id: 'sch_f2b',
              timestamp: '۱۴۰۵/۰۷/۲۵ ۱۶:۱۰',
              actorName: 'مهندس مریم صادقی',
              actorRole: 'oh_engineer',
              phase: 'residual',
              oldS: 7,
              oldO: 6,
              oldD: 5,
              oldRpn: 210,
              newS: 6,
              newO: 2,
              newD: 3,
              newRpn: 36,
              reason: 'ارزیابی مجدد پس از نصب پرده زنجیری و راه‌اندازی کامل بازوی مکانیزه با سنسور موقعیت'
            }
          ],
          managementApprovedBy: 'مهندس امیرحسین رضایی (مدیر HSE)',
          managementApprovedAt: '۱۴۰۵/۰۶/۲۰'
        },
        {
          id: 'fmea_f_row_3',
          rowNumber: 3,
          stepId: 'step_f3',
          stepName: 'تخلیه مذاب به پاتیل و انتقال با جرثقیل',
          componentOrProcess: 'جداره نسوز پاتیل ۱۲۰ تنی (Ladle Refractory)',
          expectedFunction: 'نگهداری ایمن ۱۲۰ تن فولاد مذاب بدون نشت یا سوراخ‌شدگی بدنه',
          failureMode: 'سوراخ‌شدگی جداره نسوز و نشت ناگهانی مذاب (Ladle Breakout)',
          failureDescription: 'سایش موضعی آجر نسوز در خط سرباره و نفوذ مذاب به پوسته فولادی پاتیل',
          potentialEffect: 'فوران ۱۲۰ تن مذاب به کف سالن، خطر مرگ حتمی پرسنل نزدیک و توقف طولانی خط ریخته‌گری',
          potentialCause: 'افزایش تعداد ذوب بیش از عمر مجاز آجر نسوز و تشخیص ندادن نقاط داغ (Hot Spot) روی پوسته پاتیل',
          existingPreventiveControls: 'ثبت شمارنده تعداد ذوب پاتیل و ترموگرافی دوره‌ای هفتگی',
          existingDetectiveControls: 'ترموگرافی با دوربین حرارتی دستی و اسکن لیزری پیش از هر سرویس نسوزکاری',
          exposedGroups: 'پرسنل ایستگاه تخلیه، راننده جرثقیل و کارگران مسیر پاتیل',
          legalOrStandardRequirements: 'آیین‌نامه ایمنی ریخته‌گری، دستورالعمل عمر نسوز پاتیل‌ها',
          initialSeverity: 9,
          initialOccurrence: 2,
          initialDetection: 4,
          initialRpn: 72,
          initialRiskLevelKey: 'medium',
          recommendedAction: 'نصب سامانه ترموگرافی ثابت آنلاین (IR Thermal Camera) در مسیر خروج پاتیل با آلارم خودکار بالای ۳۵۰ درجه پوسته',
          controlType: 'technical_protective',
          actionOwner: 'مهندس علی حسینی (نت و نسوزکاری)',
          actionDueDate: '2026-12-20',
          actionStatus: 'open',
          linkedCapaId: 'capa_108',
          executionEvidence: '',
          executionDate: '',
          residualSeverity: null,
          residualOccurrence: null,
          residualDetection: null,
          residualRpn: null,
          effectivenessVerified: false,
          effectivenessCriteria: 'پایش دمای پوسته ۱۰۰٪ پاتیل‌ها پیش از بارگیری و صدور هشدار خودکار',
          requiredEvidenceSpec: 'گزارش راه‌اندازی دوربین حرارتی و تست آلارم',
          assessorNotes: 'نکته کلیدی HSE: با وجود RPN متوسط (۷۲)، به دلیل Severity=9 هشدار بررسی ویژه مدیریت فعال شده است.',
          occurrenceContext: {
            description: 'بسیار نادر (در ۵ سال اخیر رخدادی نبوده ولی در صنعت فولاد سابقه مرگبار دارد).',
            frequencyText: '۱ بار در ۵ تا ۱۰ سال',
            rateOrCount: '0 رخداد در 5 سال اخیر',
            incidentHistoryNote: 'بدون حادثه داخلی؛ گزارش‌های عبرت‌آموز صنعت فولاد کشور',
            equipmentFailureData: 'سایش غیرعادی ۲ مورد در بازرسی نسوزکاری سال ۱۴۰۴',
            maintenanceData: 'نسوزکاری استاندارد پس از هر ۶۵ ذوب',
            inspectionData: 'پایش ترموگرافی هفتگی موجود است',
            timeRangeUsed: '۵ سال اخیر',
            infoSource: 'سوابق نسوزکاری و گزارش‌های ایمنی صنعت فولاد'
          },
          detectionDetails: {
            method: 'ترموگرافی دستی دوره‌ای و بازرسی داخلی پس از تخلیه',
            toolOrEquipment: 'دوربین ترموویژن دستی FLIR',
            frequency: 'هفتگی + چشمی در هر ذوب',
            responsible: 'کارشناس بازرسی فنی نسوز',
            detectionTime: 'پیش از بارگیری پاتیل',
            detectionStage: 'پیش از عملیات تخلیه مذاب',
            controlNature: 'detective',
            automationMode: 'semi_automatic',
            isDocumentedAuditable: true,
            limitationDescription: 'ترموگرافی فقط هفتگی است و نقاط داغ ناگهانی در میانه هفته ممکن است از چشم پنهان بماند.'
          },
          scoreHistory: [
            {
              id: 'sch_f3',
              timestamp: '۱۴۰۵/۰۶/۱۶ ۰۹:۱۰',
              actorName: 'مهندس رضا کریمی',
              actorRole: 'hse_expert',
              phase: 'initial',
              oldS: null,
              oldO: null,
              oldD: null,
              oldRpn: null,
              newS: 9,
              newO: 2,
              newD: 4,
              newRpn: 72,
              reason: 'ثبت اولیه با پرچم هشدار Severity=9 برای بررسی ویژه مدیریت'
            }
          ]
        },
        {
          id: 'fmea_f_row_4',
          rowNumber: 4,
          stepId: 'step_f3',
          stepName: 'تخلیه مذاب به پاتیل و انتقال با جرثقیل',
          componentOrProcess: 'سیستم ترمز اضطراری و لیمیت‌سوئیچ بالابر جرثقیل ۱۲۰ تن',
          expectedFunction: 'توقف ایمن و مطمئن پاتیل مذاب در صورت قطع برق یا نقص گیربکس',
          failureMode: 'عمل نکردن ترمز ثانویه یا خطای لیمیت‌سوئیچ حد بالا (Two-Blocking)',
          failureDescription: 'برخورد قلاب با درام یا لغزش ترمز حین جابه‌جایی پاتیل پر از مذاب',
          potentialEffect: 'سقوط پاتیل مذاب، فاجعه انسانی و خسارت کلان به سالن ریخته‌گری',
          potentialCause: 'فرسودگی لنت ترمز، عدم تست بار دوره‌ای یا رسوب غبار فلزی روی میکروسوئیچ حد بالا',
          existingPreventiveControls: 'بازرسی فنی سالانه توسط شرکت بازرسی معتبر و چک‌لیست روزانه جرثقیل',
          existingDetectiveControls: 'تست بدون بار در ابتدای شیفت توسط اپراتور جرثقیل',
          exposedGroups: 'کلیه پرسنل مسیر جرثقیل و راننده جرثقیل',
          legalOrStandardRequirements: 'آیین‌نامه وسایل بالابر وزارت کار، استاندارد ISO 4309 و ASME B30.2',
          initialSeverity: 10,
          initialOccurrence: 2,
          initialDetection: 6,
          initialRpn: 120,
          initialRiskLevelKey: 'high',
          recommendedAction: 'بازبینی کامل سیستم ترمز ثانویه، تعویض لنت‌ها، نصب میکروسوئیچ حد بالای ضداغتشاش IP65 و اجرای تست بار ۱۲۵٪',
          controlType: 'technical_protective',
          actionOwner: 'داوود اکبری (سرپرست نت مکانیک)',
          actionDueDate: '2026-11-22',
          actionStatus: 'in_progress',
          linkedCapaId: 'capa_109',
          executionEvidence: 'سفارش لنت ترمز اضطراری و میکروسوئیچ IP65 ثبت و دمونتاژ کلاچ در برنامه توقف شیفت قرار گرفت.',
          executionDate: '',
          residualSeverity: null,
          residualOccurrence: null,
          residualDetection: null,
          residualRpn: null,
          effectivenessVerified: false,
          assessorNotes: 'ریسک زیاد (RPN=120) و Severity=10 که هنوز اقدام اصلاحی برای آن ثبت نشده است — مناسب تست فیلتر «بدون اقدام».',
          occurrenceContext: {
            description: 'نادر؛ اما در بازرسی اخیر رسوب غبار روی میکروسوئیچ مشاهده شده است.',
            frequencyText: '۱ بار در ۵ سال',
            rateOrCount: '1 مورد خطای لیمیت‌سوئیچ در سال ۱۴۰۴',
            incidentHistoryNote: 'توقف اضطراری موفق در سال ۱۴۰۴ بدون آسیب',
            equipmentFailureData: 'سایش ۶۰٪ لنت ترمز در گزارش نت اخیر',
            maintenanceData: 'نیاز به سرویس فصلی میکروسوئیچ‌ها',
            inspectionData: 'تذکر تمیزکاری لیمیت‌سوئیچ در بازرسی فصلی',
            timeRangeUsed: '۲۴ ماه اخیر',
            infoSource: 'پرونده تجهیز EQ-CRN-02'
          },
          detectionDetails: {
            method: 'تست عملکردی بدون بار ابتدای شیفت',
            toolOrEquipment: 'چک‌لیست روزانه جرثقیل سقفی',
            frequency: 'روزانه (ابتدای هر شیفت)',
            responsible: 'راننده جرثقیل ۱۲۰ تن',
            detectionTime: 'پیش از باربرداری',
            detectionStage: 'پیش از شروع شیفت',
            controlNature: 'detective',
            automationMode: 'manual',
            isDocumentedAuditable: true,
            limitationDescription: 'تست بدون بار، لغزش ترمز تحت بار کامل ۱۲۰ تن را به‌طور قطعی آشکار نمی‌کند.'
          },
          scoreHistory: [
            {
              id: 'sch_f4',
              timestamp: '۱۴۰۵/۰۶/۱۶ ۱۰:۰۰',
              actorName: 'مهندس رضا کریمی',
              actorRole: 'hse_expert',
              phase: 'initial',
              oldS: null,
              oldO: null,
              oldD: null,
              oldRpn: null,
              newS: 10,
              newO: 2,
              newD: 6,
              newRpn: 120,
              reason: 'ثبت اولیه — منتظر تعیین اقدام اصلاحی توسط سرپرست نت'
            }
          ]
        }
      ],
      versionNumber: '1.0',
      revisionHistory: [
        {
          id: 'fver_01',
          versionNumber: '1.0',
          createdAt: '۱۴۰۵/۰۶/۲۰',
          createdBy: 'مهندس رضا کریمی',
          triggerType: 'scheduled_review',
          triggerReason: 'انتشار نسخه اولیه مصوب ارزیابی FMEA خط ذوب کوره ۲',
          summary: 'شامل ۳ مرحله فرایند و ۴ ردیف حالت شکست شناسایی‌شده',
          statusAtSnapshot: 'approved',
          totalRows: 4,
          criticalCount: 2,
          maxRpn: 320,
          avgRpn: 181,
          rowsSnapshot: []
        }
      ],
      auditTrail: [
        {
          id: 'faud_f1',
          timestamp: '۱۴۰۵/۰۶/۱۰ ۰۸:۳۰',
          actorName: 'مهندس رضا کریمی',
          actorRole: 'hse_expert',
          actionType: 'created',
          summary: 'ایجاد پرونده FMEA-FLD-1405-001 برای خط ذوب کوره قوس الکتریکی شماره ۲'
        },
        {
          id: 'faud_f2',
          timestamp: '۱۴۰۵/۰۶/۲۰ ۱۵:۰۰',
          actorName: 'مهندس امیرحسین رضایی',
          actorRole: 'hse_manager',
          actionType: 'management_approved',
          summary: 'تأیید رسمی ارزیابی و تأیید مدیریتی ریسک‌های بحرانی و Severity ≥ 9'
        },
        {
          id: 'faud_f3',
          timestamp: '۱۴۰۵/۰۷/۲۵ ۱۶:۱۰',
          actorName: 'مهندس مریم صادقی',
          actorRole: 'oh_engineer',
          actionType: 'score_changed',
          summary: 'ثبت ارزیابی مجدد ردیف ۲: کاهش RPN از ۲۱۰ به ۳۶ (کاهش ۸۲.۹٪) و تأیید اثربخشی'
        }
      ],
      hseReviewedBy: 'مهندس رضا کریمی',
      hseReviewedAt: '۱۴۰۵/۰۶/۱۸',
      approvedBy: 'مهندس امیرحسین رضایی',
      approvedAt: '۱۴۰۵/۰۶/۲۰',
      managementApprovedBy: 'مهندس امیرحسین رضایی',
      managementApprovedAt: '۱۴۰۵/۰۶/۲۰',
      createdAt: '۱۴۰۵/۰۶/۱۰',
      updatedAt: '۱۴۰۵/۰۷/۲۵'
    },
    {
      id: 'fmea_foolad_02',
      companyId: company.id,
      assessmentNumber: 'FMEA-FLD-1404-009',
      title: 'ارزیابی ریسک FMEA خط نورد گرم و تعویض غلطک‌های سنگین',
      assessmentType: 'job_activity',
      organizationName: company.nameFa,
      siteName: 'مجتمع صنعتی فولاد — سالن نورد سنگین',
      departmentName: 'واحد نورد گرم',
      workshopOrArea: 'قفسه نورد میانی و استند تعویض غلطک',
      processName: 'تعویض، هم‌محورسازی و راه‌اندازی غلطک‌های نورد',
      activityOrEquipmentName: 'قفسه نورد شماره ۴ و سیستم هیدرولیک قفل غلطک',
      equipmentOrProcessCode: 'ACT-RLM-04',
      objective: 'پیشگیری از حوادث گیرافتادن اندام (Pinch Point)، رهاشدن انرژی هیدرولیک ذخیره و آسیب‌های اسکلتی-عضلانی',
      scope: 'توقف خط، اجرای LOTO، بازکردن کوپلینگ، جابه‌جایی غلطک و تست راه‌اندازی',
      startDate: '2025-10-01',
      endDate: '2025-10-20',
      nextReviewDate: '2026-10-20', // سررسید بازنگری گذشته برای نمایش هشدار بازنگری!
      preparerName: 'مهندس رضا کریمی',
      teamMembers: ['مهندس رضا کریمی', 'مهندس سعید نوری (سرپرست نورد)', 'مهندس مریم صادقی'],
      processOwnerName: 'مهندس سعید نوری',
      finalApproverName: 'مهندس امیرحسین رضایی',
      status: 'approved',
      workflowStep: 'assessment_approved',
      linkedRecords: [
        {
          id: 'lnk_f2_1',
          type: 'permit',
          recordId: 'ptw_sample',
          code: 'PTW-LOTO-1405',
          title: 'الزام مجوز کار و قفل‌گذاری انرژی (LOTO) قفسه نورد',
          moduleKey: 'mod-ptw'
        }
      ],
      steps: [
        {
          id: 'step_f2_1',
          stepNumber: 1,
          name: 'ایزولاسیون انرژی الکتریکی و هیدرولیک (LOTO)',
          description: 'قطع کلید اصلی موتور، تخلیه فشار آکومولاتور هیدرولیک و نصب قفل و برچسب شخصی',
          inputs: 'مجوز کار، قفل و تگ LOTO، فشارسنج خط هیدرولیک',
          outputs: 'تجهیز در وضعیت انرژی صفر (Zero Energy State)',
          equipmentUsed: 'تابلو برق MCC، شیر تخلیه هیدرولیک، جعبه قفل گروهی',
          materialsUsed: 'روغن هیدرولیک تحت فشار ۲۱۰ بار',
          exposedPeople: 'تکنسین‌های مکانیک و برق تعمیرات',
          normalConditions: 'تخلیه کامل فشار به صفر بار و تست استارت ناموفق (Try-Out)',
          abnormalConditions: 'گرفتگی فشارسنج و باقی‌ماندن فشار محبوس در جک‌ها',
          emergencyConditions: 'راه‌اندازی ناخواسته غلطک یا شلاق‌زدن شلنگ هیدرولیک پرفشار',
          relatedStandards: 'OSHA 1910.147 (LOTO)، دستورالعمل ایمنی تعمیرات مکانیک'
        }
      ],
      rows: [
        {
          id: 'fmea_f2_row_1',
          rowNumber: 1,
          stepId: 'step_f2_1',
          stepName: 'ایزولاسیون انرژی الکتریکی و هیدرولیک (LOTO)',
          componentOrProcess: 'شیر تخلیه آکومولاتور هیدرولیک و مدار قفل‌گذاری',
          expectedFunction: 'تخلیه کامل فشار ۲۱۰ بار قبل از بازکردن اتصالات',
          failureMode: 'باقی‌ماندن فشار محبوس هیدرولیک به دلیل خرابی گیج و عدم تخلیه آکومولاتور',
          failureDescription: 'نمایش اشتباه فشار صفر روی گیج خراب و باز کردن شلنگ توسط تکنسین',
          potentialEffect: 'پاشش روغن پرفشار، نفوذ روغن زیر پوست (Injection Injury) و ضربه شلنگ با احتمال قطع عضو یا آسیب شدید چشم',
          potentialCause: 'کالیبره نبودن فشارسنج محلی و نبود شیر تخلیه خودکار هنگام قطع برق',
          existingPreventiveControls: 'آموزش LOTO و حضور سرپرست تعمیرات',
          existingDetectiveControls: 'قرائت فشارسنج آنالوگ قدیمی روی یونیت (دقت نامشخص)',
          exposedGroups: 'تکنسین‌های تعمیرات هیدرولیک و مکانیک',
          legalOrStandardRequirements: 'OSHA 1910.147، آیین‌نامه حفاظت ماشین‌آلات صنعتی',
          initialSeverity: 8,
          initialOccurrence: 4,
          initialDetection: 8,
          initialRpn: 256,
          initialRiskLevelKey: 'critical',
          recommendedAction: 'نصب شیر تخلیه خودکار آکومولاتور (Fail-Safe Dump Valve) + تعویض گیج با پرشرترانسمیتر دیجیتال کالیبره دارای نشانگر LED صفر فشار',
          controlType: 'engineering',
          actionOwner: 'مهندس سعید نوری (واحد نورد و نت)',
          actionDueDate: '2026-10-10', // سررسید گذشته جهت نمایش در گزارش اقدامات عقب‌افتاده
          actionStatus: 'overdue',
          executionEvidence: '',
          executionDate: '',
          residualSeverity: null,
          residualOccurrence: null,
          residualDetection: null,
          residualRpn: null,
          effectivenessVerified: false,
          assessorNotes: 'موعد بازنگری ارزیابی و مهلت اقدام اصلاحی هر دو سررسیدگذشته هستند.',
          occurrenceContext: {
            description: 'سابقه ۱ مورد نشت پرفشار جزئی در سال ۱۴۰۳ ثبت شده است.',
            frequencyText: '۱ بار در سال',
            rateOrCount: '1 مورد در 24 ماه',
            incidentHistoryNote: 'گزارش شبه‌حادثه پاشش روغن در تعمیرات زمستان ۱۴۰۳',
            equipmentFailureData: 'خرابی مکرر عقربه گیج بر اثر ارتعاش خط نورد',
            maintenanceData: 'تعویض ۲ عدد گیج در سال گذشته',
            inspectionData: 'تذکر کالیبراسیون گیج در بازرسی ایمنی',
            timeRangeUsed: '۲۴ ماه اخیر',
            infoSource: 'پرونده تعمیرات هیدرولیک و بازرسی‌ها'
          },
          detectionDetails: {
            method: 'خواندن فشارسنج عقربه‌ای روی پاورپک',
            toolOrEquipment: 'گیج آنالوگ بدون گواهی کالیبراسیون جاری',
            frequency: 'در هر تعویض غلطک',
            responsible: 'تکنسین هیدرولیک',
            detectionTime: 'پیش از باز کردن شلنگ',
            detectionStage: 'مرحله ایزولاسیون',
            controlNature: 'detective',
            automationMode: 'manual',
            isDocumentedAuditable: false,
            limitationDescription: 'در صورت گیرکردن عقربه روی صفر، هیچ نشانه ثانویه‌ای برای تشخیص فشار محبوس وجود ندارد.'
          },
          scoreHistory: [
            {
              id: 'sch_f2_1',
              timestamp: '۱۴۰۴/۰۷/۲۰ ۱۲:۰۰',
              actorName: 'مهندس رضا کریمی',
              actorRole: 'hse_expert',
              phase: 'initial',
              oldS: null,
              oldO: null,
              oldD: null,
              oldRpn: null,
              newS: 8,
              newO: 4,
              newD: 8,
              newRpn: 256,
              reason: 'ارزیابی اولیه قفسه نورد شماره ۴'
            }
          ]
        }
      ],
      versionNumber: '1.0',
      revisionHistory: [],
      auditTrail: [
        {
          id: 'faud_f2_1',
          timestamp: '۱۴۰۴/۰۷/۱۰ ۰۹:۰۰',
          actorName: 'مهندس رضا کریمی',
          actorRole: 'hse_expert',
          actionType: 'created',
          summary: 'ثبت ارزیابی FMEA خط نورد گرم و تعویض غلطک‌ها'
        }
      ],
      approvedBy: 'مهندس امیرحسین رضایی',
      approvedAt: '۱۴۰۴/۰۷/۲۸',
      createdAt: '۱۴۰۴/۰۷/۱۰',
      updatedAt: '۱۴۰۴/۰۷/۲۸'
    }
  ];
}
