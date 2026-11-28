// ============================================================================
// System Guide Catalog & Regulatory Seed Data
// بانک قوانین، استانداردها، آیین‌نامه‌ها و دستورالعمل‌های راهنمای سیستم
// ============================================================================

import { SystemGuideEntry } from '../types';

export interface SystemModuleMeta {
  key: string;
  titleFa: string;
  groupFa: string;
  suggestedFields: { fieldKey: string; fieldLabelFa: string; matchers: string[] }[];
}

export const SYSTEM_MODULE_CATALOG: SystemModuleMeta[] = [
  {
    key: '*',
    titleFa: 'کلیه بخش‌ها و فیلدهای سامانه (قانون جامع)',
    groupFa: 'عمومی و فرابخشی',
    suggestedFields: [
      { fieldKey: 'title', fieldLabelFa: 'عنوان / شرح فعالیت', matchers: ['عنوان', 'شرح', 'موضوع', 'title'] },
      { fieldKey: 'location', fieldLabelFa: 'موقعیت / سالن / واحد', matchers: ['موقعیت', 'محل', 'سالن', 'کارگاه', 'واحد'] },
      { fieldKey: 'notes', fieldLabelFa: 'توضیحات / اقدامات اصلاحی', matchers: ['توضیح', 'اقدام', 'کنترلی', 'اصلاحی', 'راهکار'] }
    ]
  },
  {
    key: 'dashboard',
    titleFa: 'داشبورد مدیریتی و نمای کلان',
    groupFa: 'مدیریت و نمای کلان',
    suggestedFields: []
  },
  {
    key: 'mod-feedback',
    titleFa: 'انتقادات و پیشنهادات بهبود کارایی',
    groupFa: 'آموزش، پیمانکاران و بهبود مستمر',
    suggestedFields: [
      { fieldKey: 'title', fieldLabelFa: 'عنوان پیشنهاد', matchers: ['عنوان', 'پیشنهاد'] },
      { fieldKey: 'proposedSolution', fieldLabelFa: 'راهکار پیشنهادی', matchers: ['راهکار', 'پیشنهاد'] },
      { fieldKey: 'estimatedTimeSavingsHours', fieldLabelFa: 'تخمین صرفه‌جویی زمان', matchers: ['صرفه‌جویی', 'ساعت'] }
    ]
  },
  {
    key: 'mod-gis',
    titleFa: 'نقشه دو‌بعدی، GIS و حرارتی',
    groupFa: 'مدیریت و نمای کلان',
    suggestedFields: []
  },
  {
    key: 'mod-org',
    titleFa: 'شرکت و ساختار سازمانی',
    groupFa: 'سازمان و منابع انسانی',
    suggestedFields: []
  },
  {
    key: 'mod-emp',
    titleFa: 'کارکنان و شناسنامه شغلی',
    groupFa: 'سازمان و منابع انسانی',
    suggestedFields: [
      { fieldKey: 'nationalCode', fieldLabelFa: 'کد ملی', matchers: ['کد ملی'] },
      { fieldKey: 'medicalFitnessStatus', fieldLabelFa: 'وضعیت صلاحیت پزشکی', matchers: ['صلاحیت', 'تناسب'] }
    ]
  },
  {
    key: 'mod-hard',
    titleFa: 'مشاغل سخت و زیان‌آور',
    groupFa: 'سازمان و منابع انسانی',
    suggestedFields: []
  },
  {
    key: 'mod-oh',
    titleFa: 'عوامل زیان‌آور محیط کار',
    groupFa: 'بهداشت، ارگونومی و محیط کار',
    suggestedFields: [
      { fieldKey: 'measuredValue', fieldLabelFa: 'مقدار اندازه‌گیری‌شده عامل زیان‌آور', matchers: ['اندازه‌گیری', 'مقدار'] },
      { fieldKey: 'thresholdLimitValue', fieldLabelFa: 'حد مجاز مواجهه (OEL)', matchers: ['حد مجاز', 'OEL'] },
      { fieldKey: 'controlMeasure', fieldLabelFa: 'اقدام کنترلی پیشنهادی', matchers: ['اقدامات کنترلی', 'کنترلی'] }
    ]
  },
  {
    key: 'mod-chem',
    titleFa: 'مواد شیمیایی، SDS و لوزی خطر',
    groupFa: 'بهداشت، ارگونومی و محیط کار',
    suggestedFields: [
      { fieldKey: 'casNumber', fieldLabelFa: 'شماره CAS', matchers: ['CAS'] },
      { fieldKey: 'firstAidMeasures', fieldLabelFa: 'کمک‌های اولیه و مواجهه', matchers: ['کمک‌های اولیه', 'مواجهه'] },
      { fieldKey: 'quantityKg', fieldLabelFa: 'مقدار موجودی (کیلوگرم)', matchers: ['مقدار', 'موجودی', 'کیلوگرم'] }
    ]
  },
  {
    key: 'mod-erg',
    titleFa: 'ارگونومی (RULA/REBA/NIOSH)',
    groupFa: 'بهداشت، ارگونومی و محیط کار',
    suggestedFields: [
      { fieldKey: 'rawScore', fieldLabelFa: 'امتیاز ارزیابی ارگونومی', matchers: ['امتیاز', 'نمره'] }
    ]
  },
  {
    key: 'mod-env',
    titleFa: 'مدیریت محیط زیست و پسماند',
    groupFa: 'بهداشت، ارگونومی و محیط کار',
    suggestedFields: []
  },
  {
    key: 'mod-ohm',
    titleFa: 'طب کار و پرونده الکترونیک سلامت',
    groupFa: 'طب کار، بهداری و سلامت',
    suggestedFields: [
      { fieldKey: 'fitnessVerdict', fieldLabelFa: 'نظریه نهایی تناسب شغلی', matchers: ['نظریه', 'تناسب'] }
    ]
  },
  {
    key: 'mod-clinic',
    titleFa: 'بهداری و درمانگاه صنعتی',
    groupFa: 'طب کار، بهداری و سلامت',
    suggestedFields: [
      { fieldKey: 'triageLevel', fieldLabelFa: 'سطح تریاژ', matchers: ['تریاژ'] }
    ]
  },
  {
    key: 'mod-ptw',
    titleFa: 'مجوز کارهای پرخطر (PTW)',
    groupFa: 'ایمنی، تجهیزات و مجوزها',
    suggestedFields: [
      { fieldKey: 'o2', fieldLabelFa: 'اکسیژن (O2٪)', matchers: ['اکسیژن', 'O2'] },
      { fieldKey: 'lel', fieldLabelFa: 'گازهای قابل انفجار (LEL٪)', matchers: ['انفجار', 'LEL'] },
      { fieldKey: 'co', fieldLabelFa: 'منواکسید کربن (CO ppm)', matchers: ['مونوکسید', 'منواکسید', 'CO'] },
      { fieldKey: 'h2s', fieldLabelFa: 'سولفید هیدروژن (H2S ppm)', matchers: ['سولفید', 'H2S'] },
      { fieldKey: 'loto', fieldLabelFa: 'قفل‌گذاری و برچسب‌زنی (LOTO)', matchers: ['LOTO', 'قفل', 'پلاک'] },
      { fieldKey: 'workersCount', fieldLabelFa: 'تعداد نفرات اکیپ اجرایی', matchers: ['تعداد نفرات', 'اکیپ'] },
      { fieldKey: 'precautions', fieldLabelFa: 'تمهیدات کنترلی و دیده‌بان ایمنی', matchers: ['تمهیدات', 'دیده‌بان'] }
    ]
  },
  {
    key: 'mod-ins',
    titleFa: 'بازرسی‌ها و چک‌لیست‌ها',
    groupFa: 'ایمنی، تجهیزات و مجوزها',
    suggestedFields: [
      { fieldKey: 'unitManagerName', fieldLabelFa: 'نام مسئول واحد', matchers: ['مسئول واحد'] },
      { fieldKey: 'inspectorName', fieldLabelFa: 'نام بازرس تکمیل‌کننده', matchers: ['بازرس'] },
      { fieldKey: 'correctiveAction', fieldLabelFa: 'اقدام اصلاحی برای نواقص', matchers: ['اقدام اصلاحی', 'اقدامات اصلاحی'] },
      { fieldKey: 'scorePercentage', fieldLabelFa: 'درصد امتیاز بازرسی', matchers: ['درصد', 'امتیاز'] }
    ]
  },
  {
    key: 'mod-equip',
    titleFa: 'ایمنی تجهیزات و QR دارایی‌ها',
    groupFa: 'ایمنی، تجهیزات و مجوزها',
    suggestedFields: [
      { fieldKey: 'certificateExpiryDate', fieldLabelFa: 'تاریخ اعتبار گواهینامه ایمنی', matchers: ['اعتبار', 'گواهی'] }
    ]
  },
  {
    key: 'mod-ppe',
    titleFa: 'وسایل حفاظت فردی (PPE)',
    groupFa: 'ایمنی، تجهیزات و مجوزها',
    suggestedFields: []
  },
  {
    key: 'mod-risk',
    titleFa: 'مدیریت و ماتریس ریسک',
    groupFa: 'ریسک، حوادث و بحران',
    suggestedFields: [
      { fieldKey: 'proposedAdditionalControls', fieldLabelFa: 'اقدامات کنترلی تکمیلی', matchers: ['کنترلی', 'اقدام'] },
      { fieldKey: 'residualRiskScore', fieldLabelFa: 'امتیاز ریسک باقیمانده', matchers: ['ریسک باقیمانده'] }
    ]
  },
  {
    key: 'mod-inc',
    titleFa: 'حوادث، شبه‌حوادث و علل ریشه‌ای',
    groupFa: 'ریسک، حوادث و بحران',
    suggestedFields: [
      { fieldKey: 'immediateActionsTaken', fieldLabelFa: 'اقدامات فوری انجام‌شده', matchers: ['فوری', 'اقدام'] },
      { fieldKey: 'rootCauses5Why', fieldLabelFa: 'تحلیل علل ریشه‌ای (۵ چرا)', matchers: ['چرا', 'علت ریشه‌ای'] },
      { fieldKey: 'lostWorkDays', fieldLabelFa: 'روزهای کاری ازدست‌رفته', matchers: ['روزهای کاری', 'ازدست‌رفته'] }
    ]
  },
  {
    key: 'mod-capa',
    titleFa: 'اقدامات اصلاحی و پیشگیرانه (CAPA)',
    groupFa: 'ریسک، حوادث و بحران',
    suggestedFields: [
      { fieldKey: 'dueDate', fieldLabelFa: 'مهلت اقدام اصلاحی', matchers: ['مهلت', 'سررسید'] },
      { fieldKey: 'assignedToName', fieldLabelFa: 'مسئول پیگیری اقدام', matchers: ['مسئول'] }
    ]
  },
  {
    key: 'mod-emg',
    titleFa: 'مدیریت شرایط اضطراری و مانور',
    groupFa: 'ریسک، حوادث و بحران',
    suggestedFields: []
  },
  {
    key: 'mod-moc',
    titleFa: 'مدیریت تغییر (MOC)',
    groupFa: 'ریسک، حوادث و بحران',
    suggestedFields: []
  },
  {
    key: 'mod-trn',
    titleFa: 'آموزش، صلاحیت و فرهنگ ایمنی',
    groupFa: 'آموزش، پیمانکاران و نهادها',
    suggestedFields: []
  },
  {
    key: 'mod-con',
    titleFa: 'مدیریت ایمنی پیمانکاران',
    groupFa: 'آموزش، پیمانکاران و نهادها',
    suggestedFields: []
  },
  {
    key: 'mod-com',
    titleFa: 'کمیته حفاظت فنی و بهداشت کار',
    groupFa: 'آموزش، پیمانکاران و نهادها',
    suggestedFields: []
  },
  {
    key: 'mod-doc',
    titleFa: 'مدیریت اسناد و مستندات',
    groupFa: 'مدیریت اسناد و مستندات',
    suggestedFields: []
  }
];

export function getModuleTitleFa(moduleKey: string): string {
  return SYSTEM_MODULE_CATALOG.find(m => m.key === moduleKey)?.titleFa || moduleKey;
}

export function createSeedSystemGuides(companyId: string): SystemGuideEntry[] {
  return [
    {
      id: `sg_${companyId}_ptw_01`,
      companyId,
      moduleKey: 'mod-ptw',
      moduleTitleFa: 'مجوز کارهای پرخطر (PTW)',
      title: 'آیین‌نامه جامع صدور مجوزهای کار پرخطر، گازسنجی و ایزولاسیون انرژی (LOTO)',
      referenceCode: 'REG-PTW-1405-01',
      subjectTopic: 'مجوزهای کار پرخطر، فضای بسته، کار گرم و ایزولاسیون انرژی',
      keywords: ['مجوز کار', 'PTW', 'LOTO', 'گازسنجی', 'فضای بسته', 'کار گرم', 'اکسیژن', 'LEL', 'ماده ۸۵'],
      creationYear: '1405',
      revisionNumber: 'Rev.04',
      documentLifecycle: 'valid',
      category: 'regulation',
      contentText:
        'به استناد آیین‌نامه حفاظت و ایمنی کار در فضاهای محبوس و کارهای گرم (ماده ۸۵ قانون کار): پیش از صدور هرگونه مجوز ورود به فضای بسته یا کار گرم، انجام تست اتمسفر با گازسنج کالیبره‌شده الزامی است. غلظت اکسیژن باید بین ۱۹.۵٪ تا ۲۳.۵٪ باشد، گاز قابل انفجار (LEL) باید اکیداً کمتر از ۱۰٪ (در کار گرم ایده‌آل ۰٪)، منواکسیدکربن (CO) زیر ۲۵ ppm و سولفید هیدروژن (H2S) زیر ۱۰ ppm باشد. همچنین اعمال قفل‌گذاری و برچسب‌زنی فیزیکی (LOTO) با شماره پلاک مشخص و استقرار دیده‌بان ایمنی (Standby Man) الزامی است.',
      issuedInstructions: [
        'الزام سنجش چهارگانه گازهای اتمسفر پیش از ورود (O2 بین ۱۹.۵ تا ۲۳.۵٪، LEL زیر ۱۰٪، CO زیر ۲۵ ppm، H2S زیر ۱۰ ppm).',
        'نصب قفل فیزیکی و پلاک شناسایی LOTO روی کلید اصلی تغذیه و شیرهای ورودی پیش از شروع عملیات.',
        'تأیید کتبی کلیه تمهیدات کنترلی از جمله استقرار دیده‌بان ایمنی (Standby Man) و تجهیزات اطفای حریق.',
        'حداکثر تعداد نفرات همزمان داخل فضای بسته یا اکیپ مجوز نباید بدون مجوز ویژه از ۱۰ نفر تجاوز کند.'
      ],
      attachments: [],
      validationRules: [
        {
          id: 'rule_ptw_o2',
          targetModuleKey: 'mod-ptw',
          fieldKey: 'o2',
          fieldLabelFa: 'اکسیژن (O2٪)',
          fieldMatchers: ['اکسیژن', 'o2'],
          operator: 'numeric_range',
          minValue: 19.5,
          maxValue: 23.5,
          expectedInstructionFa: 'مقدار اکسیژن محیط کار باید در محدوده ایمن ۱۹.۵٪ تا ۲۳.۵٪ باشد.',
          redWarningMessageFa: 'هشدار تخطی از قانون مجوز کار: غلظت اکسیژن (O2) خارج از محدوده مجاز قانونی است و خطر خفگی یا غنی‌شدگی اکسیژن وجود دارد!',
          correctiveReminderFa: 'یادآوری روش صحیح: ورود اکیداً ممنوع است؛ با تهویه مکانیکی (دمنده هوای پاک) اکسیژن محیط را به محدوده ۱۹.۵ تا ۲۳.۵ درصد برسانید و مجدداً گازسنجی کنید.',
          severity: 'critical'
        },
        {
          id: 'rule_ptw_lel',
          targetModuleKey: 'mod-ptw',
          fieldKey: 'lel',
          fieldLabelFa: 'گازهای قابل انفجار (LEL٪)',
          fieldMatchers: ['انفجار', 'lel'],
          operator: 'numeric_max',
          maxValue: 9.99,
          expectedInstructionFa: 'درصد گازهای قابل اشتعال و انفجار (LEL) باید کمتر از ۱۰٪ باشد.',
          redWarningMessageFa: 'خطر انفجار و حریق: میزان LEL به حد خطرناک ۱۰٪ یا بالاتر رسیده و مغایر آیین‌نامه مجوز کار است!',
          correctiveReminderFa: 'یادآوری روش صحیح: فوراً عملیات را متوقف کنید، منابع جرقه را قطع نموده و محیط را با هوای تازه تهویه و شستشو دهید تا LEL به زیر ۱۰٪ (ترجیحاً ۰٪) برسد.',
          severity: 'critical'
        },
        {
          id: 'rule_ptw_co',
          targetModuleKey: 'mod-ptw',
          fieldKey: 'co',
          fieldLabelFa: 'منواکسید کربن (CO)',
          fieldMatchers: ['منواکسید', 'مونوکسید', 'co'],
          operator: 'numeric_max',
          maxValue: 24.99,
          expectedInstructionFa: 'غلظت منواکسیدکربن باید کمتر از ۲۵ ppm باشد.',
          redWarningMessageFa: 'هشدار مسمومیت حاد: غلظت منواکسیدکربن (CO) بالاتر از حد مجاز قانونی (۲۵ ppm) است!',
          correctiveReminderFa: 'یادآوری روش صحیح: تخلیه فوری محیط، افزایش تهویه مکانیکی و استفاده از دستگاه تنفسی هوای فشرده (SCBA) در عملیات اضطراری.',
          severity: 'critical'
        },
        {
          id: 'rule_ptw_h2s',
          targetModuleKey: 'mod-ptw',
          fieldKey: 'h2s',
          fieldLabelFa: 'سولفید هیدروژن (H2S)',
          fieldMatchers: ['سولفید', 'h2s'],
          operator: 'numeric_max',
          maxValue: 9.99,
          expectedInstructionFa: 'غلظت سولفید هیدروژن (H2S) باید کمتر از ۱۰ ppm باشد.',
          redWarningMessageFa: 'هشدار گاز مرگبار H2S: غلظت سولفید هیدروژن بیش از ۱۰ ppm ثبت شده و نقض صریح آیین‌نامه PTW است!',
          correctiveReminderFa: 'یادآوری روش صحیح: ورود با ماسک معمولی مطلقاً ممنوع است؛ محیط را ایزوله و تهویه کامل کنید تا H2S زیر ۱۰ ppm تثبیت شود.',
          severity: 'critical'
        },
        {
          id: 'rule_ptw_loto',
          targetModuleKey: 'mod-ptw',
          fieldKey: 'loto',
          fieldLabelFa: 'قفل‌گذاری و برچسب‌زنی (LOTO)',
          fieldMatchers: ['پلاک', 'قفل', 'loto'],
          operator: 'boolean_must_be_true',
          expectedInstructionFa: 'اجرای قفل‌گذاری و برچسب‌زنی (LOTO) با شماره پلاک معتبر برای کلیه مجوزهای پرخطر الزامی است.',
          redWarningMessageFa: 'نقص ایمنی بحرانی: مجوز کار پرخطر بدون اعمال قفل‌گذاری و ثبت شماره پلاک LOTO صادر یا فعال شده است!',
          correctiveReminderFa: 'یادآوری روش صحیح: پیش از تایید مجوز، کلید انرژی را قطع، قفل فیزیکی نصب و کد پلاک LOTO را در فیلد مربوطه وارد کنید.',
          severity: 'critical'
        },
        {
          id: 'rule_ptw_workers',
          targetModuleKey: 'mod-ptw',
          fieldKey: 'workersCount',
          fieldLabelFa: 'تعداد نفرات اکیپ اجرایی',
          fieldMatchers: ['تعداد نفرات', 'اکیپ'],
          operator: 'numeric_range',
          minValue: 2,
          maxValue: 10,
          expectedInstructionFa: 'عملیات پرخطر نباید به‌صورت انفرادی (حداقل ۲ نفر شامل دیده‌بان) یا با تجمع بیش از ۱۰ نفر انجام شود.',
          redWarningMessageFa: 'مغایرت با آیین‌نامه اکیپ کار پرخطر: تعداد نفرات مجری کار پرخطر نباید کمتر از ۲ نفر (عدم حضور دیده‌بان) یا بیشتر از ۱۰ نفر باشد!',
          correctiveReminderFa: 'یادآوری روش صحیح: حداقل ۲ نفر (۱ مجری + ۱ دیده‌بان ایمنی Standby) و حداکثر ۱۰ نفر در زون کار پرخطر مجاز هستند.',
          severity: 'warning'
        }
      ],
      status: 'verified_approved',
      systemCheckReport: 'انطباق کامل ضوابط با استاندارد ملی فضای بسته و LOTO بررسی و ۶ قانون کنترلی خودکار در سامانه فعال گردید.',
      systemCheckScore: 98,
      checkedAt: '1405/08/01 - 09:30',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1405/08/01',
      updatedAt: '1405/08/01'
    },
    {
      id: `sg_${companyId}_oh_01`,
      companyId,
      moduleKey: 'mod-oh',
      moduleTitleFa: 'عوامل زیان‌آور محیط کار',
      title: 'استاندارد ملی حدود مجاز مواجهه شغلی (OEL-Iran) و الزام کنترل مهندسی',
      referenceCode: 'STD-OEL-1404',
      subjectTopic: 'عوامل زیان‌آور فیزیکی و شیمیایی محیط کار (OEL/TLV)',
      keywords: ['OEL', 'TLV', 'صدا', 'دسی‌بل', '85 dBA', 'سیلیس', 'WBGT', 'بهداشت حرفه‌ای', 'کنترل مهندسی'],
      creationYear: '1404',
      revisionNumber: 'Rev.05',
      documentLifecycle: 'valid',
      category: 'standard',
      contentText:
        'مطابق کتاب حدود مجاز مواجهه شغلی وزارت بهداشت (OEL): تراز صوتی معادل ۸ ساعته (Leq) نباید از ۸۵ dBA تجاوز کند. در صورت ثبت هرگونه اندازه‌گیری بیش از حد مجاز (مانند صدای بالای ۸۵ دسی‌بل، WBGT بالای ۲۸ درجه، یا غبار سیلیس بالای ۰.۰۲۵)، ثبت اقدام کنترلی مهندسی/مدیریتی دقیق در فرم پایش الزامی است.',
      issuedInstructions: [
        'تراز فشار صوت مجاز در شیفت ۸ ساعته حداکثر ۸۵ dBA است و از ۸۲ dBA به بالا تراز اقدام (Action Level) محسوب می‌شود.',
        'برای کلیه ایستگاه‌های دارای تجاوز از OEL، ثبت شرح اقدام کنترلی مهندسی و حفاظت فردی اجباری است.'
      ],
      attachments: [],
      validationRules: [
        {
          id: 'rule_oh_noise',
          targetModuleKey: 'mod-oh',
          fieldKey: 'noise_oel',
          fieldLabelFa: 'مقدار اندازه‌گیری‌شده عامل زیان‌آور',
          fieldMatchers: ['اندازه‌گیری', 'مقدار اندازه‌گیری'],
          operator: 'numeric_max',
          maxValue: 85,
          expectedInstructionFa: 'در پایش تراز صوتی و فیزیکی، مقادیر بالاتر از حد مجاز ۸۵ dBA نیازمند اقدام کنترلی فوری هستند.',
          redWarningMessageFa: 'هشدار تجاوز از حد مجاز مواجهه شغلی (OEL): مقدار ثبت‌شده از آستانه مجاز استاندارد فراتر رفته است!',
          correctiveReminderFa: 'یادآوری روش صحیح: طبق استاندارد وزارت بهداشت، اقدام کنترلی مهندسی (عایق‌کاری صوتی/تهویه) و استفاده از PPE مناسب را فوری ثبت و ابلاغ کنید.',
          severity: 'warning'
        },
        {
          id: 'rule_oh_control',
          targetModuleKey: 'mod-oh',
          fieldKey: 'controlMeasure',
          fieldLabelFa: 'اقدام کنترلی پیشنهادی',
          fieldMatchers: ['اقدامات کنترلی', 'کنترلی'],
          operator: 'required_non_empty',
          expectedInstructionFa: 'ثبت اقدام کنترلی و مهندسی برای کلیه گزارش‌های پایش عوامل زیان‌آور الزامی است.',
          redWarningMessageFa: 'نقص قانونی گزارش پایش: فیلد اقدام کنترلی پیشنهادی نباید خالی رها شود!',
          correctiveReminderFa: 'یادآوری روش صحیح: نوع کنترل مهندسی، مدیریتی یا حفاظت فردی متناسب با عامل زیان‌آور را با جزییات در فرم وارد کنید.',
          severity: 'critical'
        }
      ],
      status: 'verified_approved',
      systemCheckReport: 'استاندارد OEL-Iran در فیلدهای اندازه‌گیری و اقدامات کنترلی ماژول بهداشت حرفه‌ای اعتبارسنجی و فعال شد.',
      systemCheckScore: 96,
      checkedAt: '1405/08/02 - 10:15',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1405/08/02',
      updatedAt: '1405/08/02'
    },
    {
      id: `sg_${companyId}_ins_01`,
      companyId,
      moduleKey: 'mod-ins',
      moduleTitleFa: 'بازرسی‌ها و چک‌لیست‌ها',
      title: 'دستورالعمل ممیزی بازرسی‌ها، امتیازدهی ۲/۱/۰ و الزام اقدام اصلاحی نواقص',
      referenceCode: 'INS-SOP-09',
      subjectTopic: 'بازرسی‌های ایمنی، چک‌لیست‌های کارگاهی و ممیزی انطباق',
      keywords: ['بازرسی', 'چک‌لیست', 'امتیازدهی', 'ممیزی', 'نواقص', 'اقدام اصلاحی', 'CAPA'],
      creationYear: '1404',
      revisionNumber: 'Rev.03',
      documentLifecycle: 'valid',
      category: 'instruction',
      contentText:
        'طبق دستورالعمل داخلی بازرسی ایمنی کارگاه‌ها: کلیه چک‌لیست‌های تکمیل‌شده باید دارای نام دقیق بازرس و مسئول واحد باشند. هر ردیف دارای وضعیت «نامطلوب» (۰ امتیاز) یا «ناقص» (۱ امتیاز) مکلف به داشتن شرح نقص و اقدام اصلاحی مشخص است. حداقل امتیاز قبولی واحد ۸۰٪ است و واحدهای زیر ۸۰٪ مشروط یا مردود تلقی می‌شوند.',
      issuedInstructions: [
        'ثبت نام «مسئول واحد» و «بازرس تکمیل‌کننده» در شناسنامه تمامی چک‌لیست‌ها اجباری است.',
        'برای هر سوال در وضعیت نامطلوب یا ناقص، شرح نقص و اقدام اصلاحی پیشنهادی باید ثبت گردد.',
        'امتیاز کل زیر ۸۰٪ نیازمند ابلاغ فوری اصلاحات و بازرسی مجدد است.'
      ],
      attachments: [],
      validationRules: [
        {
          id: 'rule_ins_score',
          targetModuleKey: 'mod-ins',
          fieldKey: 'scorePercentage',
          fieldLabelFa: 'درصد انطباق چک‌لیست',
          fieldMatchers: ['امتیاز', 'درصد'],
          operator: 'numeric_min',
          minValue: 80,
          expectedInstructionFa: 'حداقل حد نصاب استاندارد انطباق بازرسی کارگاهی ۸۰٪ است.',
          redWarningMessageFa: 'هشدار قرمز افت ایمنی بازرسی: امتیاز چک‌لیست واحد کمتر از حد نصاب قانونی ۸۰٪ است!',
          correctiveReminderFa: 'یادآوری روش صحیح: اقدامات اصلاحی فوری برای کلیه نواقص نامطلوب و ناقص تعریف و پیگیری بازرسی مجدد را برنامه‌ریزی کنید.',
          severity: 'warning'
        },
        {
          id: 'rule_ins_manager',
          targetModuleKey: 'mod-ins',
          fieldKey: 'unitManagerName',
          fieldLabelFa: 'مسئول واحد',
          fieldMatchers: ['مسئول واحد'],
          operator: 'required_non_empty',
          expectedInstructionFa: 'ذکر نام مسئول واحد در تمام فرم‌های بازرسی الزامی است.',
          redWarningMessageFa: 'نقص مدارک بازرسی: نام مسئول واحد پاسخگو وارد نشده است!',
          correctiveReminderFa: 'یادآوری روش صحیح: نام کامل سرپرست یا مسئول واحد مورد بازرسی را جهت پیگیری قانونی نواقص ثبت نمایید.',
          severity: 'critical'
        },
        {
          id: 'rule_ins_defects',
          targetModuleKey: 'mod-ins',
          fieldKey: 'defects_action',
          fieldLabelFa: 'اقدام اصلاحی نواقص چک‌لیست',
          fieldMatchers: ['اقدام اصلاحی', 'نواقص'],
          operator: 'record_defect_check',
          expectedInstructionFa: 'تمامی ردیف‌های نامطلوب و ناقص باید دارای اقدام اصلاحی ثبت‌شده باشند.',
          redWarningMessageFa: 'مغایرت با دستورالعمل بازرسی: نواقص ثبت‌شده فاقد اقدام اصلاحی مشخص هستند!',
          correctiveReminderFa: 'یادآوری روش صحیح: برای تمامی موارد ناقص/نامطلوب، اقدام اصلاحی پیشنهادی را دقیق بنویسید.',
          severity: 'critical'
        }
      ],
      status: 'verified_approved',
      systemCheckReport: 'کنترل کیفی بازرسی‌ها و تطبیق حد نصاب ۸۰٪ و الزام ثبت اقدام اصلاحی تایید و فعال شد.',
      systemCheckScore: 97,
      checkedAt: '1405/08/03 - 11:00',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1405/08/03',
      updatedAt: '1405/08/03'
    },
    {
      id: `sg_${companyId}_chem_01`,
      companyId,
      moduleKey: 'mod-chem',
      moduleTitleFa: 'مواد شیمیایی، SDS و لوزی خطر',
      title: 'آیین‌نامه نگهداری ایمن مواد شیمیایی، برگه اطلاعات ایمنی (SDS) و ناسازگاری‌ها',
      referenceCode: 'CHEM-REG-04',
      subjectTopic: 'مدیریت مواد شیمیایی، GHS، برگه SDS ۱۶ بخشی و لوزی NFPA',
      keywords: ['مواد شیمیایی', 'SDS', 'MSDS', 'CAS', 'NFPA', 'GHS', 'انبارش ایمن', 'WHMIS', 'کمک‌های اولیه'],
      creationYear: '1403',
      revisionNumber: 'Rev.02',
      documentLifecycle: 'valid',
      category: 'regulation',
      contentText:
        'بر اساس ماده ۵ آیین‌نامه ایمنی مواد شیمیایی: هیچ ماده شیمیایی خطرناک نباید بدون ثبت شماره CAS، دستورالعمل کمک‌های اولیه در مواجهه حاد و بررسی مواد ناسازگار در انبار نگهداری شود.',
      issuedInstructions: [
        'ثبت شماره CAS و اقدامات کمک‌های اولیه برای تمامی مواد شیمیایی موجود در انبار الزامی است.',
        'مواد ناسازگار (مانند اسیدها و بازها یا اکسیدکننده‌ها) نباید در یک موقعیت مشترک انبارش شوند.'
      ],
      attachments: [],
      validationRules: [
        {
          id: 'rule_chem_firstaid',
          targetModuleKey: 'mod-chem',
          fieldKey: 'firstAidMeasures',
          fieldLabelFa: 'اقدامات کمک‌های اولیه',
          fieldMatchers: ['کمک‌های اولیه', 'مواجهه'],
          operator: 'required_non_empty',
          expectedInstructionFa: 'فیلد کمک‌های اولیه مطابق برگه SDS برای هر ماده شیمیایی الزامی است.',
          redWarningMessageFa: 'تخطی از آیین‌نامه مواد شیمیایی: اطلاعات کمک‌های اولیه در صورت تماس یا استنشاق ثبت نشده است!',
          correctiveReminderFa: 'یادآوری روش صحیح: بخش ۴ برگه SDS (اقدامات کمک‌های اولیه پوستی، چشمی و تنفسی) را در فیلد مربوطه وارد کنید.',
          severity: 'critical'
        }
      ],
      status: 'verified_approved',
      systemCheckReport: 'الزامات ۱۶ بخشی برگه SDS و انبارش ایمن تایید و روی ماژول مواد شیمیایی فعال گردید.',
      systemCheckScore: 95,
      checkedAt: '1405/08/04 - 14:20',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1405/08/04',
      updatedAt: '1405/08/04'
    },
    {
      id: `sg_${companyId}_inc_01`,
      companyId,
      moduleKey: 'mod-inc',
      moduleTitleFa: 'حوادث، شبه‌حوادث و علل ریشه‌ای',
      title: 'دستورالعمل بررسی حوادث و الزام تحلیل ۵ چرا (5-Why) و اقدام فوری',
      referenceCode: 'INC-LAW-85',
      subjectTopic: 'گزارش‌دهی و ریشه‌یابی حوادث و شبه‌حوادث شغلی',
      keywords: ['حادثه', 'شبه‌حادثه', '5-Why', 'ایشیکاوا', 'تحلیل ریشه‌ای', 'اقدام فوری', 'CAPA'],
      creationYear: '1404',
      revisionNumber: 'Rev.02',
      documentLifecycle: 'valid',
      category: 'law',
      contentText:
        'کلیه حوادث و شبه‌حوادث باید ضمن ثبت اقدام مهار فوری، حداقل دارای ۳ مرحله تحلیل علل ریشه‌ای (۵-چرا) باشند تا ریشه سیستمی رویداد استخراج و به CAPA متصل گردد.',
      issuedInstructions: [
        'ثبت اقدام فوری جهت ایمن‌سازی صحنه در لحظه وقوع رویداد الزامی است.',
        'انجام تحلیل علل ریشه‌ای (حداقل ۳ چرای متوالی) برای پیشگیری از تکرار حادثه الزامی است.'
      ],
      attachments: [],
      validationRules: [
        {
          id: 'rule_inc_immediate',
          targetModuleKey: 'mod-inc',
          fieldKey: 'immediateActionsTaken',
          fieldLabelFa: 'اقدامات فوری انجام‌شده',
          fieldMatchers: ['فوری', 'اقدام فوری'],
          operator: 'required_non_empty',
          expectedInstructionFa: 'درج اقدام فوری انجام‌شده در صحنه حادثه اجباری است.',
          redWarningMessageFa: 'هشدار نقص گزارش حادثه: اقدامات فوری ایمن‌سازی صحنه ثبت نشده است!',
          correctiveReminderFa: 'یادآوری روش صحیح: پیش از بستن گزارش، نحوه مهار خطر و اقدامات درمانی/امداد فوری را درج نمایید.',
          severity: 'critical'
        }
      ],
      status: 'verified_approved',
      systemCheckReport: 'ضوابط ثبت و تحلیل ریشه‌ای حوادث تایید و در فرم‌های گزارش‌دهی فعال شد.',
      systemCheckScore: 94,
      checkedAt: '1405/08/05 - 08:45',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1405/08/05',
      updatedAt: '1405/08/05'
    },
    {
      id: `sg_${companyId}_global_01`,
      companyId,
      moduleKey: '*',
      moduleTitleFa: 'کلیه بخش‌ها و فیلدهای سامانه (قانون جامع)',
      title: 'قانون جامع سلامت اداری و حفاظت فنی (مواد ۸۵ و ۹۱ قانون کار)',
      referenceCode: 'LAW-LABOR-85',
      subjectTopic: 'قانون کار جمهوری اسلامی ایران — فصل چهارم حفاظت فنی و بهداشت کار',
      keywords: ['قانون کار', 'ماده ۸۵', 'ماده ۹۱', 'ماده ۹۳', 'حفاظت فنی', 'الزامات قانونی', 'کارفرما'],
      creationYear: '1403',
      revisionNumber: 'Rev.01',
      documentLifecycle: 'valid',
      category: 'law',
      contentText:
        'در تمامی بخش‌ها و فیلدهای سامانه، استفاده از عبارات غیرتخصصی یا نادیده‌انداختن الزامات ایمنی (مانند ثبت "نیاز ندارد" یا "مهم نیست" یا "ندارد" در فیلدهای اقدامات کنترلی و ایمنی) مغایر با ماده ۸۵ قانون کار است و کلیه مستندات باید با عنوان و شرح دقیق کارشناسی تکمیل شوند.',
      issuedInstructions: [
        'در کلیه فرم‌ها و فیلدهای سامانه، از ثبت عبارات کلی یا ردکننده ایمنی مانند «نیاز ندارد» یا «مهم نیست» اکیداً خودداری کنید.',
        'تمامی فیلدهای عنوان و اقدامات کنترلی باید دقیق، مستند و مبتنی بر اصول ایمنی و بهداشت حرفه‌ای تکمیل شوند.'
      ],
      attachments: [],
      validationRules: [
        {
          id: 'rule_global_forbidden',
          targetModuleKey: '*',
          fieldKey: 'safety_bypass_phrase',
          fieldLabelFa: 'کلیه فیلدهای متنی و اقدامات ایمنی',
          fieldMatchers: ['عنوان', 'شرح', 'اقدام', 'کنترلی', 'توضیح', 'اصلاحی', 'راهکار', 'title', 'description'],
          operator: 'must_not_contain',
          keywords: ['نیاز ندارد', 'مهم نیست', 'بدون کنترل', 'بی‌نیاز'],
          expectedInstructionFa: 'ممنوعیت ثبت عبارات نادیده‌انگاری ایمنی در کلیه فیلدهای سیستم.',
          redWarningMessageFa: 'هشدار قرمز تخلف از قانون ۸۵ کار: درج عبارات ردکننده ایمنی («نیاز ندارد / مهم نیست / بدون کنترل») مجاز نیست!',
          correctiveReminderFa: 'یادآوری روش صحیح: طبق قانون حفاظت فنی، اقدام کنترلی واقعی یا دلیل فنی مستند را به‌طور دقیق در فیلد بنویسید.',
          severity: 'critical'
        }
      ],
      status: 'verified_approved',
      systemCheckReport: 'قانون فرابخشی منع عبارات مغایر ایمنی در تمامی فیلدهای متنی سامانه فعال گردید.',
      systemCheckScore: 100,
      checkedAt: '1405/08/01 - 08:00',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1405/08/01',
      updatedAt: '1405/08/01'
    },
    {
      id: `sg_${companyId}_pending_demo`,
      companyId,
      moduleKey: 'mod-ptw',
      moduleTitleFa: 'مجوز کارهای پرخطر (PTW)',
      title: 'پیش‌نویس دستورالعمل جدید محدودیت ساعات کار پیوسته در فضای بسته (در انتظار چک سیستم)',
      referenceCode: 'DRAFT-PTW-1405-09',
      subjectTopic: 'محدودیت زمان کار پیوسته در فضای بسته',
      keywords: ['فضای بسته', 'ساعات کار', 'پیش‌نویس', 'PTW'],
      creationYear: '1405',
      revisionNumber: 'Draft-01',
      documentLifecycle: 'new',
      category: 'instruction',
      contentText:
        'این پیش‌نویس توسط رئیس سیستم بارگذاری شده و تا پیش از اجرای «بررسی و تایید توسط سیستم» به هیچ کاربری نمایش داده نمی‌شود و در دستورات اجرایی لحاظ نخواهد شد.',
      issuedInstructions: [],
      attachments: [],
      validationRules: [
        {
          id: 'rule_ptw_draft_min_title',
          targetModuleKey: 'mod-ptw',
          fieldKey: 'title',
          fieldLabelFa: 'عنوان عملیات مجوز کار',
          fieldMatchers: ['عنوان و شرح دقیق عملیات', 'عنوان'],
          operator: 'must_contain_any',
          keywords: ['تعمیر', 'شستشو', 'بازرسی', 'جوشکاری', 'سرویس', 'حفاری', 'برشکاری', 'پرتونگاری', 'تعویض'],
          expectedInstructionFa: 'عنوان مجوز کار باید نوع عملیات اجرایی را به‌صراحت مشخص کند.',
          redWarningMessageFa: 'هشدار مغایرت با دستورالعمل جدید: عنوان عملیات مجوز کار فاقد واژه تخصصی نوع فعالیت است!',
          correctiveReminderFa: 'یادآوری روش صحیح: نوع دقیق عملیات (مانند شستشو، جوشکاری، بازرسی، سرویس، تعمیر یا حفاری) را در عنوان مجوز قید کنید.',
          severity: 'warning'
        }
      ],
      status: 'pending_check',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1405/08/18',
      updatedAt: '1405/08/18'
    },
    {
      id: `sg_${companyId}_iso_45001`,
      companyId,
      moduleKey: '*',
      moduleTitleFa: 'کلیه بخش‌ها و فیلدهای سامانه (قانون جامع)',
      title: 'استاندارد بین‌المللی سیستم مدیریت ایمنی و بهداشت شغلی (ISO 45001:2018)',
      referenceCode: 'STD-ISO-45001',
      subjectTopic: 'سیستم مدیریت ایمنی و بهداشت شغلی (OH&S MS)',
      keywords: ['ISO 45001', 'ایزو ۴۵۰۰۱', 'ایمنی شغلی', 'ارزیابی ریسک', 'مدیریت تغییر', 'ممیزی', 'CAPA'],
      creationYear: '1403',
      revisionNumber: 'Rev.02',
      documentLifecycle: 'valid',
      category: 'iso',
      contentText:
        'استاندارد مرجع سیستم مدیریت ایمنی و بهداشت حرفه‌ای جهت شناسایی مستمر خطرات، ارزیابی ریسک‌ها، کنترل عملیات، مدیریت تغییر (MOC)، آمادگی واکنش در شرایط اضطراری، مشارکت کارکنان و بهبود مستمر (CAPA).',
      issuedInstructions: [
        'هرگونه تغییر فرآیندی، تجهیزاتی یا سازمانی باید پیش از اجرا در چرخه مدیریت تغییر (MOC) ارزیابی ریسک شود.',
        'برای کلیه عدم انطباق‌های ممیزی و بازرسی، تحلیل علت ریشه‌ای و راستی‌آزمایی اثربخشی در ماژول CAPA الزامی است.'
      ],
      attachments: [],
      validationRules: [],
      status: 'verified_approved',
      systemCheckReport: 'انطباق کامل ساختار سیستم مدیریت HSE با الزامات بندهای ۴ تا ۱۰ استاندارد ISO 45001:2018 تایید شد.',
      systemCheckScore: 99,
      checkedAt: '1405/07/01 - 09:00',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1403/04/10',
      updatedAt: '1405/07/01'
    },
    {
      id: `sg_${companyId}_iso_14001`,
      companyId,
      moduleKey: 'mod-env',
      moduleTitleFa: 'مدیریت محیط زیست و پسماند',
      title: 'استاندارد سیستم مدیریت زیست‌محیطی و کنترل پسماندها (ISO 14001:2015)',
      referenceCode: 'STD-ISO-14001',
      subjectTopic: 'مدیریت محیط زیست، پایش آلاینده‌ها و پسماند صنعتی',
      keywords: ['ISO 14001', 'ایزو ۱۴۰۰۱', 'محیط زیست', 'پسماند', 'پساب', 'خروجی دودکش', 'آلاینده'],
      creationYear: '1403',
      revisionNumber: 'Rev.02',
      documentLifecycle: 'valid',
      category: 'iso',
      contentText:
        'الزامات شناسایی جنبه‌های زیست‌محیطی، پایش فصلی خروجی دودکش‌ها و پساب صنعتی، تفکیک پسماندهای عادی و ویژه و تحویل به پیمانکار مجاز سازمان حفاظت محیط زیست.',
      issuedInstructions: [
        'پایش فصلی خروجی دودکش‌ها و پساب توسط آزمایشگاه معتمد محیط زیست و ثبت مستندات الزامی است.',
        'تفکیک و نگهداری پسماندهای ویژه شیمیایی باید در محوطه ایزوله دارای حوضچه مهار نشت انجام شود.'
      ],
      attachments: [],
      validationRules: [],
      status: 'verified_approved',
      systemCheckReport: 'استاندارد ISO 14001:2015 بررسی و دستورالعمل‌های محیط زیستی در ماژول محیط زیست فعال گردید.',
      systemCheckScore: 96,
      checkedAt: '1405/07/05 - 10:00',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1403/05/12',
      updatedAt: '1405/07/05'
    },
    {
      id: `sg_${companyId}_proc_moc`,
      companyId,
      moduleKey: 'mod-moc',
      moduleTitleFa: 'مدیریت تغییر (MOC)',
      title: 'روش اجرایی مدیریت تغییر فنی، فرآیندی و سازمانی (Management of Change)',
      referenceCode: 'PR-HSE-014',
      subjectTopic: 'مدیریت تغییر (MOC) و بررسی ایمنی پیش از راه‌اندازی (PSSR)',
      keywords: ['MOC', 'مدیریت تغییر', 'PSSR', 'تغییر فرآیند', 'روش اجرایی', 'ارزیابی ریسک تغییر'],
      creationYear: '1404',
      revisionNumber: 'Rev.03',
      documentLifecycle: 'valid',
      category: 'procedure',
      contentText:
        'هرگونه تغییر در تجهیزات، مواد شیمیایی، پارامترهای فرآیند، چیدمان کارگاه یا نفرات کلیدی باید پیش از اجرا با ثبت فرم MOC، بررسی اثرات HSE، بازنگری دستورالعمل‌ها و آموزش کارکنان درگیر تایید شود.',
      issuedInstructions: [
        'تعیین دقیق واحد درگیر، پرسنل متاثر از تغییر و استاندارد/سند مرجع در فرم درخواست MOC الزامی است.',
        'هیچ تغییر مهندسی بدون تکمیل چک‌لیست ایمنی پیش از راه‌اندازی (PSSR) و تایید واحد HSE مجاز به بهره‌برداری نیست.'
      ],
      attachments: [],
      validationRules: [],
      status: 'verified_approved',
      systemCheckReport: 'روش اجرایی MOC بررسی و دستورالعمل‌های الزامی آن در ماژول مدیریت تغییر فعال شد.',
      systemCheckScore: 97,
      checkedAt: '1405/07/12 - 11:30',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1404/03/20',
      updatedAt: '1405/07/12'
    },
    {
      id: `sg_${companyId}_inst_trn`,
      companyId,
      moduleKey: 'mod-trn',
      moduleTitleFa: 'آموزش، صلاحیت و فرهنگ ایمنی',
      title: 'دستورالعمل نیازسنجی، اجرای آموزش‌های ایمنی و ارزیابی صلاحیت شغلی',
      referenceCode: 'WI-HSE-019',
      subjectTopic: 'آموزش بدو استخدام، ادواری و گواهی صلاحیت کارهای پرخطر',
      keywords: ['آموزش', 'صلاحیت شغلی', 'بدو استخدام', 'گواهینامه', 'کار پرخطر', 'منابع انسانی'],
      creationYear: '1404',
      revisionNumber: 'Rev.02',
      documentLifecycle: 'valid',
      category: 'instruction',
      contentText:
        'کلیه پرسنل جدیدالاستخدام، پیمانکاران و نفرات درگیر در عملیات پرخطر باید پیش از شروع کار دوره‌های آموزشی مرتبط را گذرانده و سابقه آن در پرونده آموزشی متصل به منابع انسانی ثبت گردد.',
      issuedInstructions: [
        'ثبت واحد هدف، فهرست پرسنل شرکت‌کننده از منابع انسانی و استاندارد آموزشی مرجع برای هر دوره الزامی است.',
        'گواهی صلاحیت کار در ارتفاع، فضای بسته و کار گرم دارای اعتبار سالانه بوده و نیازمند بازآموزی است.'
      ],
      attachments: [],
      validationRules: [],
      status: 'verified_approved',
      systemCheckReport: 'دستورالعمل آموزش و صلاحیت بررسی و در ماژول آموزش فعال گردید.',
      systemCheckScore: 96,
      checkedAt: '1405/07/22 - 09:15',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1404/06/14',
      updatedAt: '1405/07/22'
    },
    {
      id: `sg_${companyId}_new_height`,
      companyId,
      moduleKey: 'mod-ptw',
      moduleTitleFa: 'مجوز کارهای پرخطر (PTW)',
      title: 'دستورالعمل جدید ایمنی کار در ارتفاع، تجهیزات ضدسقوط و محدودیت سرعت باد',
      referenceCode: 'WI-PTW-WAH-1405',
      subjectTopic: 'کار در ارتفاع، هارنس تمام‌تنه، لنگرگاه و شرایط جوی',
      keywords: ['کار در ارتفاع', 'هارنس', 'ضدسقوط', 'لنیارد', 'سرعت باد', 'داربست', 'جدید', '۱۴۰۵'],
      creationYear: '1405',
      revisionNumber: 'Rev.01 (جدید)',
      documentLifecycle: 'new',
      category: 'instruction',
      contentText:
        'در کلیه فعالیت‌های با ارتفاع بیش از ۱.۸ متر، استفاده از کمربند تمام‌تنه (Full Body Harness) دارای تاریخ بازرسی معتبر، لنیارد با ضربه‌گیر، نقطه لنگرگاه تاییدشده و پایش سرعت باد (توقف کار در سکوهای هوایی در باد بیش از ۲۰ کیلومتر بر ساعت) الزامی است.',
      issuedInstructions: [
        'در کار بالای ۱.۸ متر استفاده از هارنس تمام‌تنه بازرسی‌شده و خط زندگی الزامی است.',
        'در شرایط باد شدید (بیش از ۲۰ کیلومتر بر ساعت)، بارندگی یا یخبندان، کار در ارتفاع باید فوراً متوقف شود.'
      ],
      attachments: [],
      validationRules: [],
      status: 'verified_approved',
      systemCheckReport: 'دستورالعمل جدید کار در ارتفاع ۱۴۰۵ بررسی و به‌عنوان سند جدید فعال ابلاغ شد.',
      systemCheckScore: 98,
      checkedAt: '1405/08/19 - 10:40',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1405/08/19',
      updatedAt: '1405/08/19'
    },
    {
      id: `sg_${companyId}_new_erg`,
      companyId,
      moduleKey: 'mod-erg',
      moduleTitleFa: 'ارگونومی (RULA/REBA/NIOSH)',
      title: 'استاندارد جدید ارزیابی ارگونومی ایستگاه‌های کار و حمل دستی بار (REBA/RULA/NIOSH)',
      referenceCode: 'STD-ERG-1405-02',
      subjectTopic: 'ارزیابی ارگونومی، پوسچر کاری و پیشگیری از اختلالات اسکلتی-عضلانی',
      keywords: ['ارگونومی', 'REBA', 'RULA', 'NIOSH', 'حمل بار', 'پوسچر', 'اسکلتی عضلانی', 'جدید'],
      creationYear: '1405',
      revisionNumber: 'Rev.01 (جدید)',
      documentLifecycle: 'new',
      category: 'standard',
      contentText:
        'ایستگاه‌های کاری با سطح اقدام ارگونومی ۲ و بالاتر یا شاخص بلند کردن بار NIOSH بالای ۱.۰ باید ظرف ۳۰ روز دارای اقدام اصلاحی (CAPA) جهت اصلاح ارتفاع میز، ابزار کمکی حمل بار یا چرخش شغلی شوند.',
      issuedInstructions: [
        'برای کلیه ارزیابی‌های ارگونومی با سطح ریسک بالا یا بسیار بالا، ثبت اقدام اصلاحی متصل در ماژول CAPA الزامی است.',
        'ارزیابی دوره‌ای مشاغل تکراری و حمل دستی بار باید سالانه با روش‌های استاندارد REBA/RULA/NIOSH به‌روزرسانی شود.'
      ],
      attachments: [],
      validationRules: [],
      status: 'verified_approved',
      systemCheckReport: 'استاندارد جدید ارگونومی ۱۴۰۵ بررسی و در ماژول ارگونومی فعال گردید.',
      systemCheckScore: 95,
      checkedAt: '1405/08/20 - 11:00',
      approvedBy: 'موتور تطبیق قوانین OHS + تایید رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1405/08/20',
      updatedAt: '1405/08/20'
    },
    {
      id: `sg_${companyId}_invalid_gas`,
      companyId,
      moduleKey: 'mod-ptw',
      moduleTitleFa: 'مجوز کارهای پرخطر (PTW)',
      title: 'دستورالعمل داخلی پایش چشمی و گازسنجی دستی بدون گواهی کالیبراسیون دوره‌ای (نامعتبر)',
      referenceCode: 'WI-PTW-GAS-OLD-1402',
      subjectTopic: 'گازسنجی فضای بسته — سند فاقد اعتبار قانونی',
      keywords: ['گازسنجی', 'کالیبراسیون', 'نامعتبر', 'فضای بسته', 'لغوشده'],
      creationYear: '1402',
      revisionNumber: 'Rev.01',
      documentLifecycle: 'invalid',
      supersededByCode: 'REG-PTW-1405-01',
      category: 'instruction',
      contentText:
        'این دستورالعمل به علت مغایرت با الزام کالیبراسیون معتبر دستگاه‌های گازسنجی و نبود ثبت دومرحله‌ای تست گاز (اولیه و تمدید) فاقد اعتبار شناخته شده و استفاده از آن در عملیات مجاز نیست.',
      issuedInstructions: [],
      attachments: [],
      validationRules: [],
      status: 'verified_approved',
      systemCheckReport: 'این سند توسط رئیس سیستم به وضعیت «نامعتبر» تغییر یافته و از دستورالعمل‌های لازم‌الاجرای فعال خارج شده است.',
      systemCheckScore: 0,
      checkedAt: '1404/11/02 - 10:00',
      approvedBy: 'تعیین وضعیت توسط رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1402/05/14',
      updatedAt: '1404/11/02'
    },
    {
      id: `sg_${companyId}_obsolete_ohsas`,
      companyId,
      moduleKey: '*',
      moduleTitleFa: 'کلیه بخش‌ها و فیلدهای سامانه (قانون جامع)',
      title: 'استاندارد منسوخ سیستم مدیریت ایمنی و بهداشت شغلی (OHSAS 18001:2007)',
      referenceCode: 'STD-OHSAS-18001',
      subjectTopic: 'استاندارد منسوخ سیستم مدیریت ایمنی (جایگزین‌شده با ISO 45001)',
      keywords: ['OHSAS 18001', 'منسوخ', 'از دور خارج‌شده', 'ISO 45001', 'استاندارد قدیمی'],
      creationYear: '1396',
      revisionNumber: 'Rev.00 (منسوخ)',
      documentLifecycle: 'obsolete',
      supersededByCode: 'STD-ISO-45001',
      category: 'iso',
      contentText:
        'استاندارد بین‌المللی OHSAS 18001 به‌صورت رسمی از دور خارج شده و جای خود را به استاندارد ISO 45001:2018 (کد STD-ISO-45001) داده است. این رکورد صرفاً جهت سوابق ممیزی و تاریخچه در آرشیو مستندات نگهداری می‌شود.',
      issuedInstructions: [],
      attachments: [],
      validationRules: [],
      status: 'verified_approved',
      systemCheckReport: 'سند به‌عنوان «از دور خارج‌شده (منسوخ)» بایگانی شده و در دستورالعمل‌های فعال اعمال نمی‌گردد.',
      systemCheckScore: 0,
      checkedAt: '1403/04/10 - 09:00',
      approvedBy: 'بایگانی منسوخ توسط رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1396/02/15',
      updatedAt: '1403/04/10'
    },
    {
      id: `sg_${companyId}_obsolete_hotwork_v1`,
      companyId,
      moduleKey: 'mod-ptw',
      moduleTitleFa: 'مجوز کارهای پرخطر (PTW)',
      title: 'روش اجرایی قدیمی صدور پروانه کار گرم — ویرایش ۰۱ (از دور خارج‌شده)',
      referenceCode: 'PR-PTW-HW-1400-R1',
      subjectTopic: 'پروانه کار گرم — ویرایش منسوخ پیش از فرم HSE-FO-S-224',
      keywords: ['کار گرم', 'پروانه قدیمی', 'منسوخ', 'از دور خارج‌شده', 'ویرایش ۱'],
      creationYear: '1400',
      revisionNumber: 'Rev.01 (منسوخ)',
      documentLifecycle: 'obsolete',
      supersededByCode: 'REG-PTW-1405-01',
      category: 'procedure',
      contentText:
        'نسخه اولیه فرم پروانه کار گرم فاقد جدول شعاع ایمنی ۲۵ متری و تاییدیه دوامضایی مسئول محوطه بود و پس از ابلاغ آیین‌نامه REG-PTW-1405-01 به‌طور کامل از دور خارج گردید.',
      issuedInstructions: [],
      attachments: [],
      validationRules: [],
      status: 'verified_approved',
      systemCheckReport: 'ویرایش قدیمی منسوخ شده و جایگزین آن REG-PTW-1405-01 است.',
      systemCheckScore: 0,
      checkedAt: '1405/08/01 - 09:30',
      approvedBy: 'بایگانی منسوخ توسط رئیس سیستم',
      createdBy: 'مهندس کامران صادقی (رئیس سیستم)',
      createdAt: '1400/06/01',
      updatedAt: '1405/08/01'
    }
  ];
}
