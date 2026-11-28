// ============================================================================
// Ergonomics & Musculoskeletal Disorders (MSDs) Scientific Engine
// موتور علمی ارزیابی ارگونومی — پایبندی کامل به جداول معتبر بدون امتیازدهی ساختگی
// ============================================================================

import {
  Company,
  ErgoActivityCatalogItem,
  ErgoAISuggestion,
  ErgoAssessmentRecord,
  ErgoBodyRegionKey,
  ErgoBodyRegionResult,
  ErgoCalculationResult,
  ErgoControlHierarchy,
  ErgoDataProvenance,
  ErgoExposureType,
  ErgoMethodCode,
  ErgoMethodDefinition,
  ErgoMethodInputs,
  ErgoRiskTier,
  ErgoRulaSideCalc,
  ErgoRulaSideInputs,
  ErgoTemporalMetric,
  ErgoWorkflowStage
} from '../types';

// ----------------------------------------------------------------------------
// 1. Constants, Labels & Non-Medical Scientific Disclaimers
// ----------------------------------------------------------------------------

export const NON_MEDICAL_DISCLAIMER_FA =
  'نتایج این ارزیابی صرفاً فنی و ارگونومیک جهت شناسایی ریسک‌های محیط کار و طراحی اصلاحات ایستگاه کار است و به هیچ عنوان تشخیص پزشکی، تشخیص بیماری اسکلتی-عضلانی یا اعلام سلامت/عدم سلامت فرد محسوب نمی‌شود.';

export const EXPOSURE_TYPE_LABELS: Record<ErgoExposureType, string> = {
  lifting_lowering: 'بلند کردن یا پایین گذاشتن بار',
  carrying: 'حمل بار',
  pushing_pulling: 'هل دادن یا کشیدن',
  upper_limb_repetitive: 'حرکت تکراری اندام فوقانی',
  static_posture: 'وضعیت ایستای بدن',
  awkward_posture: 'کار در وضعیت نامناسب',
  overhead_work: 'کار بالای سطح شانه',
  other: 'سایر'
};

export const DATA_PROVENANCE_LABELS: Record<ErgoDataProvenance, string> = {
  measured: 'اندازه‌گیری‌شده',
  evaluator_recorded: 'ثبت‌شده توسط ارزیاب',
  video_extracted: 'استخراج‌شده از ویدئو',
  estimated: 'تخمینی',
  unavailable: 'ناموجود'
};

export const CONTROL_HIERARCHY_META: Record<
  ErgoControlHierarchy,
  { labelFa: string; rank: number; descriptionFa: string }
> = {
  elimination: {
    labelFa: '۱. حذف خطر',
    rank: 1,
    descriptionFa: 'حذف کامل نیاز به جابه‌جایی دستی یا وضعیت نامناسب از طریق اتوماسیون یا حذف مرحله اضافی'
  },
  substitution: {
    labelFa: '۲. جایگزینی',
    rank: 2,
    descriptionFa: 'جایگزینی بسته‌بندی سنگین با واحدهای سبک‌تر، یا جایگزینی ابزار سنگین با نمونه سبک و متعادل'
  },
  engineering: {
    labelFa: '۳. کنترل مهندسی',
    rank: 3,
    descriptionFa: 'اصلاح طراحی ایستگاه کار، میز بالابر، بالانسر، نوار نقاله، ابزار ارگونومیک یا دستگیره استاندارد'
  },
  administrative: {
    labelFa: '۴. کنترل اداری و آموزش',
    rank: 4,
    descriptionFa: 'چرخش شغلی، استراحت‌های دوره‌ای، برنامه‌ریزی کار و آموزش (جایگزین اصلاح طراحی نامناسب کار نیست)'
  },
  ppe: {
    labelFa: '۵. تجهیزات حفاظت فردی (در موارد مرتبط)',
    rank: 5,
    descriptionFa: 'دستکش ضدلغزش/ضدارتعاش، زانوبند صنعتی یا کفش ایمنی ارگونومیک در کنار کنترل‌های بالادستی'
  }
};

export const WORKFLOW_STAGES: {
  key: ErgoWorkflowStage;
  stepNum: number;
  labelFa: string;
}[] = [
  { key: 'created', stepNum: 1, labelFa: 'ایجاد ارزیابی' },
  { key: 'activity_recorded', stepNum: 2, labelFa: 'ثبت فعالیت و شرایط کار' },
  { key: 'method_selected', stepNum: 3, labelFa: 'انتخاب روش متناسب' },
  { key: 'inputs_completed', stepNum: 4, labelFa: 'تکمیل ورودی‌های روش' },
  { key: 'result_recorded', stepNum: 5, labelFa: 'محاسبه یا ثبت نتیجه' },
  { key: 'expert_review', stepNum: 6, labelFa: 'بازبینی کارشناس ارگونومی / HSE' },
  { key: 'capa_tracking', stepNum: 7, labelFa: 'ثبت و پیگیری اقدام اصلاحی' },
  { key: 'reassessment', stepNum: 8, labelFa: 'ارزیابی مجدد' },
  { key: 'residual_effectiveness', stepNum: 9, labelFa: 'ثبت ریسک باقیمانده و اثربخشی' },
  { key: 'approved_closed', stepNum: 10, labelFa: 'تأیید و بستن ارزیابی' }
];

export const BODY_REGIONS_ORDER: { key: ErgoBodyRegionKey; labelFa: string }[] = [
  { key: 'neck', labelFa: 'گردن' },
  { key: 'left_shoulder', labelFa: 'شانه چپ' },
  { key: 'right_shoulder', labelFa: 'شانه راست' },
  { key: 'left_upper_elbow', labelFa: 'بازو و آرنج چپ' },
  { key: 'right_upper_elbow', labelFa: 'بازو و آرنج راست' },
  { key: 'left_wrist', labelFa: 'مچ دست چپ' },
  { key: 'right_wrist', labelFa: 'مچ دست راست' },
  { key: 'trunk_low_back', labelFa: 'تنه و کمر' },
  { key: 'pelvis_hip', labelFa: 'لگن' },
  { key: 'thigh', labelFa: 'ران' },
  { key: 'knee', labelFa: 'زانو' },
  { key: 'ankle_foot', labelFa: 'مچ پا' }
];

export const RISK_TIER_LABELS: Record<ErgoRiskTier, { labelFa: string; toneClass: string; dotClass: string }> = {
  negligible: {
    labelFa: 'ناچیز / قابل قبول',
    toneClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-600'
  },
  low: {
    labelFa: 'پایین',
    toneClass: 'bg-teal-50 text-teal-800 border-teal-200',
    dotClass: 'bg-teal-600'
  },
  medium: {
    labelFa: 'متوسط',
    toneClass: 'bg-amber-50 text-amber-900 border-amber-200',
    dotClass: 'bg-amber-500'
  },
  high: {
    labelFa: 'بالا',
    toneClass: 'bg-orange-50 text-orange-900 border-orange-200',
    dotClass: 'bg-orange-600'
  },
  very_high: {
    labelFa: 'بسیار بالا (فوری)',
    toneClass: 'bg-rose-50 text-rose-900 border-rose-200',
    dotClass: 'bg-rose-600'
  },
  unassessed: {
    labelFa: 'ارزیابی‌نشده / نامشخص',
    toneClass: 'bg-slate-100 text-slate-600 border-slate-200',
    dotClass: 'bg-slate-400'
  }
};

// ----------------------------------------------------------------------------
// 2. Official Method Registry (5 Independent Validated Methods: RULA, REBA, WERA, OWAS, NIOSH)
// ----------------------------------------------------------------------------

export const REMOVED_LEGACY_METHOD_CODES = [
  'OCRA',
  'ISO_11226',
  'ISO_11228_1',
  'ISO_11228_2',
  'ISO_11228_3'
] as const;

export function createDefaultErgoMethods(): ErgoMethodDefinition[] {
  return [
    {
      code: 'RULA',
      shortName: 'RULA',
      fullNameFa: 'ارزیابی سریع اندام فوقانی',
      fullNameEn: 'Rapid Upper Limb Assessment',
      editionOrYear: 'McAtamney & Corlett (1993)',
      scopeFa: 'ارزیابی وضعیت بدنی، نیرو و فعالیت عضلانی اندام فوقانی (بازو، ساعد، مچ) همراه با گردن و تنه؛ مناسب مشاغل نشسته، مونتاژ، کارگاهی و کار با اندام فوقانی.',
      compatibleExposures: ['upper_limb_repetitive', 'static_posture', 'awkward_posture', 'overhead_work'],
      requiredInputsFa: [
        'طبقه یا زاویه بازو + اصلاح‌گرهای شانه/دورشدگی/تکیه‌گاه',
        'طبقه یا زاویه ساعد + عبور از خط میانی',
        'طبقه یا زاویه مچ + انحراف + چرخش مچ',
        'طبقه یا زاویه گردن + چرخش/خمش جانبی',
        'طبقه یا زاویه تنه + چرخش/خمش جانبی',
        'وضعیت پاها (تکیه‌گاه متعادل / نامتعادل)',
        'نوع فعالیت عضلانی (ایستا/تکراری) و میزان بار/نیرو'
      ],
      limitationsFa: [
        'ابزار غربالگری سریع پوسچر است و جایگزین اندازه‌گیری دقیق زمان‌بندی یا بیومکانیک سه‌بعدی نیست.',
        'برای تحلیل کمی حمل دستی بار سنگین کل بدن یا هل‌دادن/کشیدن به تنهایی کافی نیست.'
      ],
      nonApplicabilityFa: [
        'تعیین حد مجاز وزن بلندکردن بار (به‌جای آن از Revised NIOSH استفاده شود)',
        'ارزیابی ارتعاش ابزار و فشار تماسی (از روش WERA استفاده شود)'
      ],
      referenceSourceFa: 'McAtamney, L., & Corlett, E. N. (1993). RULA: a survey method for the investigation of work-related upper limb disorders. Applied Ergonomics, 24(2), 91–99.',
      scoringTableVersion: 'RULA-1993 Official Tables A, B & C',
      configStatus: 'validated_configured',
      isSystemBuiltIn: true
    },
    {
      code: 'REBA',
      shortName: 'REBA',
      fullNameFa: 'ارزیابی سریع کل بدن',
      fullNameEn: 'Rapid Entire Body Assessment',
      editionOrYear: 'Hignett & McAtamney (2000)',
      scopeFa: 'ارزیابی وضعیت‌های پویا، ایستا و ناپایدار کل بدن شامل تنه، گردن، پاها، بازو، ساعد، مچ، بار/نیرو، کیفیت گرفتن بار و فعالیت.',
      compatibleExposures: ['awkward_posture', 'lifting_lowering', 'carrying', 'pushing_pulling', 'overhead_work', 'static_posture', 'upper_limb_repetitive'],
      requiredInputsFa: [
        'طبقه یا زاویه تنه (+ چرخش/خمش جانبی)',
        'طبقه یا زاویه گردن (+ چرخش/خمش جانبی)',
        'وضعیت پاها و زاویه خمش زانو',
        'میزان بار یا نیروی اعمالی و ضربه‌ای بودن',
        'طبقه یا زاویه بازو، ساعد و مچ (+ اصلاح‌گرها)',
        'کیفیت گرفتن بار (Coupling)',
        'شاخص‌های فعالیت (ایستا >۱ دقیقه، تکرار >۴ در دقیقه، تغییر ناگهانی)'
      ],
      limitationsFa: [
        'امتیاز یک لحظه یا بدترین وضعیت را می‌سنجد و به‌تنهایی بار تجمعی کل شیفت را محاسبه نمی‌کند.',
        'اثر ارتعاش دست‌وبازو و فشار تماسی ابزار را ارزیابی نمی‌کند (در این موارد از WERA استفاده شود).'
      ],
      nonApplicabilityFa: [
        'محاسبه حد مجاز وزن پیشنهادی (RWL) برای حمل دستی بار (از Revised NIOSH استفاده شود)',
        'تشخیص پزشکی یا ارزیابی توانمندی فردی شاغل'
      ],
      referenceSourceFa: 'Hignett, S., & McAtamney, L. (2000). Rapid Entire Body Assessment (REBA). Applied Ergonomics, 31(2), 201–205.',
      scoringTableVersion: 'REBA-2000 Official Tables A, B & C',
      configStatus: 'validated_configured',
      isSystemBuiltIn: true
    },
    {
      code: 'WERA',
      shortName: 'WERA',
      fullNameFa: 'ارزیابی ریسک ارگونومی محیط کار (WERA)',
      fullNameEn: 'Workplace Ergonomic Risk Assessment',
      editionOrYear: 'Rahman, Rani & Rohani (2011)',
      scopeFa: 'ابزار غربالگری جامع ۹ عاملی شامل ۶ فاکتور ریسک فیزیکی (پوسچر، تکرار، نیرو، ارتعاش، فشار تماسی و مدت وظیفه) در ۵ ناحیه بدنی (شانه، مچ، کمر، گردن و پاها) برای مشاغل صنعتی، مونتاژ و کارگاهی.',
      compatibleExposures: [
        'awkward_posture',
        'upper_limb_repetitive',
        'lifting_lowering',
        'carrying',
        'pushing_pulling',
        'static_posture',
        'overhead_work'
      ],
      requiredInputsFa: [
        'شانه: سطح پوسچر (کم/متوسط/زیاد) × سطح تکرار حرکت (۱ تا ۳)',
        'مچ دست: سطح پوسچر × سطح تکرار حرکت (۱ تا ۳)',
        'کمر (تنه): سطح پوسچر × سطح تکرار خمش/چرخش (۱ تا ۳)',
        'گردن: سطح پوسچر × سطح تکرار حرکت (۱ تا ۳)',
        'پاها: سطح پوسچر × مدت حفظ وضعیت (۱ تا ۳)',
        'نیروی اعمالی (بار <۵، ۵–۱۰، >۱۰ کیلوگرم) × وضعیت تنه هنگام اعمال نیرو',
        'ارتعاش ابزار دستی (۰، ۱–۴، >۴ ساعت) × وضعیت بدنی',
        'فشار تماسی (دسته ابزار/لبه تیز/دستکش) × وضعیت بدنی',
        'مدت کل انجام وظیفه در روز (<۲ ساعت=۲، ۲–۴ ساعت=۴، >۴ ساعت=۶)'
      ],
      limitationsFa: [
        'روش غربالگری مشاهده‌ای است و برای تعیین حد مجاز دقیق وزن بلند کردن بار جایگزین معادله NIOSH نمی‌شود.',
        'برای ارتعاش دست‌وبازو، امتیاز WERA جایگزین اندازه‌گیری شتاب ارتعاش (ISO 5349) نیست.'
      ],
      nonApplicabilityFa: [
        'محاسبه کمی حد مجاز وزن پیشنهادی (RWL) و شاخص LI (از Revised NIOSH استفاده شود)',
        'تشخیص پزشکی اختلالات اسکلتی-عضلانی'
      ],
      referenceSourceFa: 'Rahman, M. N. A., Rani, M. R. A., & Rohani, J. M. (2011). WERA: an observational tool develop to investigate the physical risk factor associated with WMSDs. Journal of Human Ergology, 40(1–2), 19–36.',
      scoringTableVersion: 'WERA-2011 Official 9-Item Scoring Sheet (18–54 Action Levels)',
      configStatus: 'validated_configured',
      isSystemBuiltIn: true
    },
    {
      code: 'OWAS',
      shortName: 'OWAS',
      fullNameFa: 'سیستم تحلیل وضعیت بدنی کاری OWAS',
      fullNameEn: 'Ovako Working Posture Analysing System',
      editionOrYear: 'Karhu et al. (1977 / FIOH 1992)',
      scopeFa: 'کدگذاری ۴ رقمی وضعیت کمر، بازوها، پاها و وزن/نیروی بار برای تعیین طبقه اقدام (AC 1 تا AC 4) در مشاغل صنعتی و ساختمانی.',
      compatibleExposures: ['awkward_posture', 'static_posture', 'lifting_lowering', 'carrying', 'overhead_work'],
      requiredInputsFa: [
        'کد وضعیت کمر (۱ تا ۴)',
        'کد وضعیت بازوها (۱ تا ۳)',
        'کد وضعیت پاها (۱ تا ۷)',
        'کد طبقه وزن بار یا نیروی اعمالی (۱ تا ۳)'
      ],
      limitationsFa: [
        'جزئیات گردن، آرنج و مچ دست را به‌صورت تفکیکی ارزیابی نمی‌کند.',
        'برای تحلیل کل شیفت، نمونه‌برداری زمانی چندفریمی توصیه می‌شود.'
      ],
      nonApplicabilityFa: [
        'ارزیابی حرکات تکراری دقیق مچ و انگشتان (از RULA یا WERA استفاده شود)'
      ],
      referenceSourceFa: 'Karhu, O., Kansi, P., & Kuorinka, I. (1977). Correcting working postures in industry: A practical method for analysis. Applied Ergonomics, 8(4), 199–201.',
      scoringTableVersion: 'OWAS-1977/1992 Official 4×3×7×3 Action Category Matrix',
      configStatus: 'validated_configured',
      isSystemBuiltIn: true
    },
    {
      code: 'NIOSH',
      shortName: 'Revised NIOSH',
      fullNameFa: 'معادله بازنگری‌شده بلند کردن بار NIOSH',
      fullNameEn: 'Revised NIOSH Lifting Equation (RWL & LI)',
      editionOrYear: 'Waters et al. (1993 / 1994 Manual)',
      scopeFa: 'محاسبه حد مجاز وزن پیشنهادی (RWL) و شاخص بلند کردن بار (LI) در وظایف بلند کردن و پایین گذاشتن دو‌دستی بار در شرایط پایدار.',
      compatibleExposures: ['lifting_lowering'],
      requiredInputsFa: [
        'وزن واقعی بار (kg) — اندازه‌گیری‌شده یا ثبت‌شده دقیق (حدس از روی فیلم مجاز نیست)',
        'فاصله افقی دست‌ها از میانه قوزک پا (H: 25 تا 63 cm)',
        'ارتفاع دست‌ها در شروع بلند کردن (V: 0 تا 175 cm)',
        'مسافت عمودی جابه‌جایی (D: 25 تا 175 cm)',
        'زاویه عدم تقارن چرخش تنه (A: 0 تا 135 درجه)',
        'تواتر بلند کردن بار (تعداد در دقیقه) و مدت مواجهه (≤۱، ۱–۲ یا ۲–۸ ساعت)',
        'کیفیت گرفتن بار (خوب، متوسط، ضعیف)'
      ],
      limitationsFa: [
        'وزن بار و پارامترهای هندسی نباید از روی فیلم یا عکس حدس زده شوند.',
        'خارج از محدوده مجاز هر متغیر (مثلاً H > 63 cm یا A > 135° یا تواتر فراتر از جدول) ضریب مربوط صفر شده و معادله غیرقابل محاسبه/خارج از حد مجاز است.'
      ],
      nonApplicabilityFa: [
        'بلند کردن تک‌دستی، در حالت نشسته یا زانوزده',
        'حمل بار در مسافت طولانی، هل دادن یا کشیدن',
        'بلند کردن با سرعت بالا، بار ناپایدار یا سطح لغزنده/ناپایدار',
        'محیط بسیار گرم/سرد یا فضای محدود'
      ],
      referenceSourceFa: 'Waters, T. R., Putz-Anderson, V., Garg, A., & Fine, L. J. (1993). Revised NIOSH equation for the design and evaluation of manual lifting tasks. Ergonomics, 36(7), 749–776.',
      scoringTableVersion: 'NIOSH-1993 Official Multipliers (LC=23kg, FM & CM Tables)',
      configStatus: 'validated_configured',
      isSystemBuiltIn: true
    }
  ];
}

// ----------------------------------------------------------------------------
// 3. Official Published Lookup Tables (RULA, REBA, NIOSH, OWAS)
// ----------------------------------------------------------------------------

// RULA (McAtamney & Corlett, 1993) — Table A: [upperArm 0..5][lowerArm 0..2][wrist 0..3 * 2 + wristTwist 0..1]
export const RULA_TABLE_A: number[][][] = [
  // UA 1
  [
    [1, 2, 2, 2, 2, 3, 3, 3],
    [2, 2, 2, 2, 3, 3, 3, 3],
    [2, 3, 3, 3, 3, 3, 4, 4]
  ],
  // UA 2
  [
    [2, 3, 3, 3, 3, 4, 4, 4],
    [3, 3, 3, 3, 3, 4, 4, 4],
    [3, 4, 4, 4, 4, 4, 5, 5]
  ],
  // UA 3
  [
    [3, 3, 4, 4, 4, 4, 5, 5],
    [3, 4, 4, 4, 4, 4, 5, 5],
    [4, 4, 4, 4, 4, 5, 5, 5]
  ],
  // UA 4
  [
    [4, 4, 4, 4, 4, 5, 5, 5],
    [4, 4, 4, 4, 4, 5, 5, 5],
    [4, 4, 4, 5, 5, 5, 6, 6]
  ],
  // UA 5
  [
    [5, 5, 5, 5, 5, 6, 6, 7],
    [5, 6, 6, 6, 6, 7, 7, 7],
    [6, 6, 6, 7, 7, 7, 7, 8]
  ],
  // UA 6
  [
    [7, 7, 7, 7, 7, 8, 8, 9],
    [8, 8, 8, 8, 8, 9, 9, 9],
    [9, 9, 9, 9, 9, 9, 9, 9]
  ]
];

// RULA Table B: [neck 0..5][(trunk 0..5) * 2 + (legs 0..1)]
export const RULA_TABLE_B: number[][] = [
  [1, 3, 2, 3, 3, 4, 5, 5, 6, 6, 7, 7], // Neck 1
  [2, 3, 2, 3, 4, 5, 5, 5, 6, 7, 7, 7], // Neck 2
  [3, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 7], // Neck 3
  [5, 5, 5, 6, 6, 7, 7, 7, 7, 7, 8, 8], // Neck 4
  [7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 8, 8], // Neck 5
  [8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 9]  // Neck 6
];

// RULA Table C: [scoreC 0..7 (1..8+)][scoreD 0..6 (1..7+)]
export const RULA_TABLE_C: number[][] = [
  [1, 2, 3, 3, 4, 5, 5],
  [2, 2, 3, 4, 4, 5, 5],
  [3, 3, 3, 4, 4, 5, 6],
  [3, 3, 3, 4, 5, 6, 6],
  [4, 4, 4, 5, 6, 7, 7],
  [4, 4, 5, 6, 6, 7, 7],
  [5, 5, 6, 6, 7, 7, 7],
  [5, 5, 6, 7, 7, 7, 7]
];

// REBA (Hignett & McAtamney, 2000) — Table A: [trunk 0..4][neck 0..2][legs 0..3]
export const REBA_TABLE_A: number[][][] = [
  [
    [1, 2, 3, 4],
    [1, 2, 3, 4],
    [3, 3, 5, 6]
  ],
  [
    [2, 3, 4, 5],
    [3, 4, 5, 6],
    [4, 5, 6, 7]
  ],
  [
    [2, 4, 5, 6],
    [4, 5, 6, 7],
    [5, 6, 7, 8]
  ],
  [
    [3, 5, 6, 7],
    [5, 6, 7, 8],
    [6, 7, 8, 9]
  ],
  [
    [4, 6, 7, 8],
    [6, 7, 8, 9],
    [7, 8, 9, 9]
  ]
];

// REBA Table B: [upperArm 0..5][lowerArm 0..1][wrist 0..2]
export const REBA_TABLE_B: number[][][] = [
  [[1, 2, 2], [1, 2, 3]],
  [[1, 2, 3], [2, 3, 4]],
  [[3, 4, 5], [4, 5, 5]],
  [[4, 5, 5], [5, 6, 7]],
  [[6, 7, 8], [7, 8, 8]],
  [[7, 8, 8], [8, 9, 9]]
];

// REBA Table C: [scoreA 0..11][scoreB 0..11]
export const REBA_TABLE_C: number[][] = [
  [1, 1, 1, 2, 3, 3, 4, 5, 6, 7, 7, 7],
  [1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 7, 8],
  [2, 3, 3, 3, 4, 5, 6, 7, 7, 8, 8, 8],
  [3, 4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9],
  [4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9, 9],
  [6, 6, 6, 7, 8, 8, 9, 9, 10, 10, 10, 10],
  [7, 7, 7, 8, 9, 9, 9, 10, 10, 11, 11, 11],
  [8, 8, 8, 9, 10, 10, 10, 10, 10, 11, 11, 11],
  [9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12],
  [10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 12, 12],
  [11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12],
  [12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12]
];

// NIOSH 1993 Official Frequency Multiplier (FM) Table (Waters et al., 1993)
export interface NioshFmRow {
  maxFreq: number;
  label: string;
  shortLowV: number;    // <=1h, V < 75cm
  shortHighV: number;   // <=1h, V >= 75cm
  modLowV: number;      // 1-2h, V < 75cm
  modHighV: number;     // 1-2h, V >= 75cm
  longLowV: number;     // 2-8h, V < 75cm
  longHighV: number;    // 2-8h, V >= 75cm
}

export const NIOSH_FM_TABLE: NioshFmRow[] = [
  { maxFreq: 0.2, label: '≤ 0.2', shortLowV: 1.0, shortHighV: 1.0, modLowV: 0.95, modHighV: 0.95, longLowV: 0.85, longHighV: 0.85 },
  { maxFreq: 0.5, label: '0.5', shortLowV: 0.97, shortHighV: 0.97, modLowV: 0.92, modHighV: 0.92, longLowV: 0.81, longHighV: 0.81 },
  { maxFreq: 1, label: '1', shortLowV: 0.94, shortHighV: 0.94, modLowV: 0.88, modHighV: 0.88, longLowV: 0.75, longHighV: 0.75 },
  { maxFreq: 2, label: '2', shortLowV: 0.91, shortHighV: 0.91, modLowV: 0.84, modHighV: 0.84, longLowV: 0.65, longHighV: 0.65 },
  { maxFreq: 3, label: '3', shortLowV: 0.88, shortHighV: 0.88, modLowV: 0.79, modHighV: 0.79, longLowV: 0.55, longHighV: 0.55 },
  { maxFreq: 4, label: '4', shortLowV: 0.84, shortHighV: 0.84, modLowV: 0.72, modHighV: 0.72, longLowV: 0.45, longHighV: 0.45 },
  { maxFreq: 5, label: '5', shortLowV: 0.8, shortHighV: 0.8, modLowV: 0.6, modHighV: 0.6, longLowV: 0.35, longHighV: 0.35 },
  { maxFreq: 6, label: '6', shortLowV: 0.75, shortHighV: 0.75, modLowV: 0.5, modHighV: 0.5, longLowV: 0.27, longHighV: 0.27 },
  { maxFreq: 7, label: '7', shortLowV: 0.7, shortHighV: 0.7, modLowV: 0.42, modHighV: 0.42, longLowV: 0.22, longHighV: 0.22 },
  { maxFreq: 8, label: '8', shortLowV: 0.6, shortHighV: 0.6, modLowV: 0.35, modHighV: 0.35, longLowV: 0.18, longHighV: 0.18 },
  { maxFreq: 9, label: '9', shortLowV: 0.52, shortHighV: 0.52, modLowV: 0.3, modHighV: 0.3, longLowV: 0.0, longHighV: 0.15 },
  { maxFreq: 10, label: '10', shortLowV: 0.45, shortHighV: 0.45, modLowV: 0.26, modHighV: 0.26, longLowV: 0.0, longHighV: 0.13 },
  { maxFreq: 11, label: '11', shortLowV: 0.41, shortHighV: 0.41, modLowV: 0.0, modHighV: 0.23, longLowV: 0.0, longHighV: 0.0 },
  { maxFreq: 12, label: '12', shortLowV: 0.37, shortHighV: 0.37, modLowV: 0.0, modHighV: 0.21, longLowV: 0.0, longHighV: 0.0 },
  { maxFreq: 13, label: '13', shortLowV: 0.0, shortHighV: 0.34, modLowV: 0.0, modHighV: 0.0, longLowV: 0.0, longHighV: 0.0 },
  { maxFreq: 14, label: '14', shortLowV: 0.0, shortHighV: 0.31, modLowV: 0.0, modHighV: 0.0, longLowV: 0.0, longHighV: 0.0 },
  { maxFreq: 15, label: '15', shortLowV: 0.0, shortHighV: 0.28, modLowV: 0.0, modHighV: 0.0, longLowV: 0.0, longHighV: 0.0 }
];

// OWAS (Karhu et al., 1977 / FIOH 1992) — [back 0..3][arms 0..2][legs 0..6][load 0..2]
export const OWAS_ACTION_MATRIX: number[][][][] = [
  // Back 1 (Straight)
  [
    [[1,1,1],[1,1,1],[1,1,1],[2,2,2],[2,2,2],[1,1,1],[1,1,1]],
    [[1,1,1],[1,1,1],[1,1,1],[2,2,2],[2,2,2],[1,1,1],[1,1,1]],
    [[1,1,1],[1,1,1],[1,1,1],[2,2,3],[2,2,3],[1,1,1],[1,1,2]]
  ],
  // Back 2 (Bent)
  [
    [[2,2,3],[2,2,3],[2,2,3],[3,3,3],[3,3,3],[2,2,2],[2,3,3]],
    [[2,2,3],[2,2,3],[2,3,3],[3,4,4],[3,4,4],[3,3,4],[2,3,4]],
    [[3,3,4],[2,2,3],[3,3,3],[3,4,4],[4,4,4],[4,4,4],[2,3,4]]
  ],
  // Back 3 (Twisted)
  [
    [[1,1,1],[1,1,1],[1,1,2],[3,3,3],[4,4,4],[1,1,1],[1,1,1]],
    [[2,2,3],[1,1,1],[1,1,2],[4,4,4],[4,4,4],[3,3,3],[1,1,1]],
    [[2,2,3],[1,1,1],[2,3,3],[4,4,4],[4,4,4],[4,4,4],[1,1,1]]
  ],
  // Back 4 (Bent & Twisted)
  [
    [[2,3,3],[2,2,3],[2,2,3],[4,4,4],[4,4,4],[4,4,4],[2,3,4]],
    [[3,3,4],[2,3,4],[3,3,4],[4,4,4],[4,4,4],[4,4,4],[2,3,4]],
    [[4,4,4],[2,3,4],[3,3,4],[4,4,4],[4,4,4],[4,4,4],[2,3,4]]
  ]
];

// WERA (Rahman, Rani & Rohani, 2011) — Official 3x3 Risk Factor Scoring Matrix
// Row/Col: 1=Low, 2=Medium, 3=High => Score = Row + Col (range 2..6)
export const WERA_MATRIX_3X3: number[][] = [
  [2, 3, 4],
  [3, 4, 5],
  [4, 5, 6]
];

export const WERA_ACTION_LEVELS = [
  {
    range: '18 – 27',
    levelCode: 'Low',
    riskTier: 'low' as ErgoRiskTier,
    labelFa: 'ریسک پایین (۱۸ تا ۲۷): وظیفه قابل قبول است؛ نیازی به اقدام اصلاحی فوری نیست.'
  },
  {
    range: '28 – 44',
    levelCode: 'Medium',
    riskTier: 'medium' as ErgoRiskTier,
    labelFa: 'ریسک متوسط (۲۸ تا ۴۴): وظیفه نیازمند بررسی بیشتر و اعمال اصلاحات ارگونومیک است.'
  },
  {
    range: '45 – 54',
    levelCode: 'High',
    riskTier: 'very_high' as ErgoRiskTier,
    labelFa: 'ریسک بالا (۴۵ تا ۵۴): فعالیت غیرقابل قبول بوده و نیازمند اصلاح فوری ایستگاه کار است.'
  }
];

// ----------------------------------------------------------------------------
// 4. Compatibility Check & Helper Utilities
// ----------------------------------------------------------------------------

export function checkMethodExposureCompatibility(
  method: ErgoMethodDefinition | undefined,
  exposureTypes: ErgoExposureType[]
): { compatible: boolean; warnings: string[] } {
  if (!method) {
    return { compatible: false, warnings: ['روش ارزیابی انتخاب‌شده در فهرست روش‌های سامانه یافت نشد.'] };
  }
  if (!exposureTypes || exposureTypes.length === 0) {
    return {
      compatible: false,
      warnings: ['حداقل یک نوع مواجهه برای فعالیت ثبت نشده است؛ امکان بررسی تطابق روش با فعالیت وجود ندارد.']
    };
  }

  const overlap = exposureTypes.filter(ex => method.compatibleExposures.includes(ex));
  const warnings: string[] = [];

  if (method.code === 'NIOSH' && !exposureTypes.includes('lifting_lowering')) {
    warnings.push(
      'عدم انطباق: معادله NIOSH صرفاً برای وظایف «بلند کردن یا پایین گذاشتن بار» معتبر است و برای سایر مواجهه‌ها نتیجه قطعی ارائه نمی‌دهد.'
    );
    return { compatible: false, warnings };
  }

  if (overlap.length === 0 && !exposureTypes.includes('other')) {
    warnings.push(
      `روش «${method.shortName}» با نوع مواجهه انتخاب‌شده (${exposureTypes
        .map(e => EXPOSURE_TYPE_LABELS[e])
        .join('، ')}) همخوانی مستقیم ندارد. روش متناسب‌تر انتخاب کنید یا محدودیت را مستند نمایید.`
    );
    return { compatible: false, warnings };
  }

  if (method.code === 'RULA' && exposureTypes.includes('lifting_lowering')) {
    warnings.push(
      'هشدار دامنه کاربرد: RULA تمرکز بر اندام فوقانی دارد؛ برای حمل دستی بار سنگین کل بدن، انجام ارزیابی مستقل با Revised NIOSH یا REBA توصیه می‌شود (بدون ترکیب امتیازها).'
    );
  }

  return { compatible: true, warnings };
}

function getFieldProvenance(inputs: ErgoMethodInputs, key: string): ErgoDataProvenance {
  return inputs.fieldMeta?.[key]?.provenance || 'evaluator_recorded';
}

function isFieldUnavailable(inputs: ErgoMethodInputs, key: string): boolean {
  return inputs.fieldMeta?.[key]?.provenance === 'unavailable';
}

function buildEmptyBodyRegions(methodCode: ErgoMethodCode): ErgoBodyRegionResult[] {
  return BODY_REGIONS_ORDER.map(r => ({
    regionKey: r.key,
    labelFa: r.labelFa,
    assessed: false,
    riskTier: 'unassessed',
    explanationFa: `در روش ${methodCode} برای این ناحیه طبقه‌بندی مستقل محاسبه نشده است.`,
    sourceMethod: methodCode
  }));
}

function computeTemporalMetrics(inputs: ErgoMethodInputs, worstFrameSec?: number): ErgoTemporalMetric[] {
  const metrics: ErgoTemporalMetric[] = [];

  // 1. Total shift exposure duration
  if (
    typeof inputs.totalExposureMinutesPerShift === 'number' &&
    inputs.totalExposureMinutesPerShift >= 0 &&
    !isFieldUnavailable(inputs, 'totalExposureMinutesPerShift')
  ) {
    metrics.push({
      key: 'exposure_duration',
      labelFa: 'مدت کل مواجهه در شیفت',
      valueLabel: `${inputs.totalExposureMinutesPerShift} دقیقه`,
      calculable: true,
      formulaDescriptionFa: 'مقدار مستقیم ثبت‌شده برای مجموع دقایق انجام فعالیت در یک شیفت کاری.'
    });
  } else {
    metrics.push({
      key: 'exposure_duration',
      labelFa: 'مدت کل مواجهه در شیفت',
      valueLabel: 'غیرقابل محاسبه (داده ثبت نشده)',
      calculable: false,
      formulaDescriptionFa: 'نیازمند ثبت فیلد «مدت مواجهه در شیفت (دقیقه)» با داده معتبر.'
    });
  }

  // 2. Percent of time in awkward/assessed posture
  if (
    typeof inputs.timeInAwkwardPostureMinutes === 'number' &&
    typeof inputs.totalExposureMinutesPerShift === 'number' &&
    inputs.totalExposureMinutesPerShift > 0 &&
    inputs.timeInAwkwardPostureMinutes >= 0 &&
    !isFieldUnavailable(inputs, 'timeInAwkwardPostureMinutes') &&
    !isFieldUnavailable(inputs, 'totalExposureMinutesPerShift')
  ) {
    const pct = Math.min(
      100,
      Number(((inputs.timeInAwkwardPostureMinutes / inputs.totalExposureMinutesPerShift) * 100).toFixed(1))
    );
    metrics.push({
      key: 'posture_time_pct',
      labelFa: 'درصد زمان در وضعیت نامناسب',
      valueLabel: `${pct}٪`,
      calculable: true,
      formulaDescriptionFa: `(مدت حضور در وضعیت نامناسب [${inputs.timeInAwkwardPostureMinutes} دقیقه] ÷ کل مدت مواجهه [${inputs.totalExposureMinutesPerShift} دقیقه]) × ۱۰۰`
    });
  } else {
    metrics.push({
      key: 'posture_time_pct',
      labelFa: 'درصد زمان در وضعیت نامناسب',
      valueLabel: 'نیازمند تکمیل داده زمانی',
      calculable: false,
      formulaDescriptionFa: 'فرمول: (مدت حضور در وضعیت نامناسب ÷ کل مدت مواجهه) × ۱۰۰ — هر دو مقدار معتبر لازم است.'
    });
  }

  // 3. Repetition count
  if (
    typeof inputs.actionsPerMinute === 'number' &&
    inputs.actionsPerMinute > 0 &&
    !isFieldUnavailable(inputs, 'actionsPerMinute')
  ) {
    const perHour = Math.round(inputs.actionsPerMinute * 60);
    metrics.push({
      key: 'repetition_rate',
      labelFa: 'نرخ تکرار فعالیت',
      valueLabel: `${inputs.actionsPerMinute} بار/دقیقه (${perHour} بار/ساعت)`,
      calculable: true,
      formulaDescriptionFa: `نرخ ثبت‌شده در دقیقه × ۶۰ = تعداد تقریبی تکرار در ساعت (در صورت تداوم چرخه).`
    });
  } else if (
    typeof inputs.actionsPerHour === 'number' &&
    inputs.actionsPerHour > 0 &&
    !isFieldUnavailable(inputs, 'actionsPerHour')
  ) {
    const perMin = Number((inputs.actionsPerHour / 60).toFixed(2));
    metrics.push({
      key: 'repetition_rate',
      labelFa: 'نرخ تکرار فعالیت',
      valueLabel: `${inputs.actionsPerHour} بار/ساعت (${perMin} بار/دقیقه)`,
      calculable: true,
      formulaDescriptionFa: `تعداد تکرار ثبت‌شده در ساعت ÷ ۶۰ = میانگین تکرار در دقیقه.`
    });
  } else {
    metrics.push({
      key: 'repetition_rate',
      labelFa: 'نرخ تکرار فعالیت',
      valueLabel: 'ثبت نشده',
      calculable: false,
      formulaDescriptionFa: 'نیازمند ثبت «تعداد دفعات در دقیقه» یا «تعداد دفعات در ساعت».'
    });
  }

  // 4. Worst frame timestamp (ONLY from real marked keyframe)
  if (typeof worstFrameSec === 'number' && worstFrameSec >= 0) {
    const mins = Math.floor(worstFrameSec / 60);
    const secs = (worstFrameSec % 60).toFixed(1).padStart(4, '0');
    metrics.push({
      key: 'worst_frame',
      labelFa: 'زمان بدترین فریم انتخاب‌شده',
      valueLabel: `${mins}:${secs}`,
      calculable: true,
      formulaDescriptionFa: 'بر اساس فریم کلیدی علامت‌گذاری‌شده به‌عنوان «بدترین وضعیت» توسط ارزیاب در ویدئوی بارگذاری‌شده.'
    });
  } else {
    metrics.push({
      key: 'worst_frame',
      labelFa: 'زمان بدترین فریم',
      valueLabel: 'فریمی انتخاب نشده',
      calculable: false,
      formulaDescriptionFa: 'تنها پس از بارگذاری ویدئو و انتخاب دستی «بدترین فریم» توسط ارزیاب نمایش داده می‌شود.'
    });
  }

  return metrics;
}

// ----------------------------------------------------------------------------
// 5. Independent Per-Method Calculation Engine (Zero Cross-Method Mixing)
// ----------------------------------------------------------------------------

export function calculateErgoAssessment(params: {
  methodDef: ErgoMethodDefinition | undefined;
  exposureTypes: ErgoExposureType[];
  inputs: ErgoMethodInputs;
  evaluatorName: string;
  worstFrameSec?: number;
  approvalStatus?: 'pending' | 'reviewed' | 'approved';
  approvedBy?: string;
  approvedAt?: string;
}): ErgoCalculationResult {
  const {
    methodDef,
    exposureTypes,
    inputs,
    evaluatorName,
    worstFrameSec,
    approvalStatus = 'pending',
    approvedBy,
    approvedAt
  } = params;

  const nowStr = new Date().toLocaleDateString('fa-IR');
  const methodCode: ErgoMethodCode = methodDef?.code || 'CUSTOM';
  const methodVersion = methodDef?.editionOrYear || 'نامشخص';
  const compat = checkMethodExposureCompatibility(methodDef, exposureTypes);
  const temporalMetrics = computeTemporalMetrics(inputs, worstFrameSec);
  const baseBodyRegions = buildEmptyBodyRegions(methodCode);

  const usedInputs: ErgoCalculationResult['usedInputs'] = [];
  const missingInputs: ErgoCalculationResult['missingInputs'] = [];
  const limitations: string[] = [...(methodDef?.limitationsFa || [])];
  const ruleTraceSteps: string[] = [];

  // Record helper (preserves provenance, CV confidence %, and human verification status)
  const recordUsed = (fieldKey: string, labelFa: string, valueLabel: string) => {
    const meta = inputs.fieldMeta?.[fieldKey];
    usedInputs.push({
      fieldKey,
      labelFa,
      valueLabel,
      provenance: getFieldProvenance(inputs, fieldKey),
      confidencePct: meta?.confidencePct,
      humanVerified: meta?.humanVerified
    });
  };
  const recordMissing = (fieldKey: string, labelFa: string, reasonFa: string) => {
    missingInputs.push({ fieldKey, labelFa, reasonFa });
  };

  // CASE A: Unconfigured / Unvalidated Custom Methods
  if (!methodDef || methodDef.configStatus !== 'validated_configured') {
    const isIso = methodCode.startsWith('ISO_');
    if (inputs.expertObservationNote) {
      recordUsed('expertObservationNote', 'مشاهده و شرح کارشناس', inputs.expertObservationNote);
    }
    if (inputs.isoStandardClause) {
      recordUsed('isoStandardClause', 'بند / معیار استاندارد مرجع', inputs.isoStandardClause);
    }
    if (typeof inputs.actualLoadKg === 'number' && !isFieldUnavailable(inputs, 'actualLoadKg')) {
      recordUsed('actualLoadKg', 'وزن واقعی بار', `${inputs.actualLoadKg} kg`);
    }
    if (typeof inputs.initialForceN === 'number' && !isFieldUnavailable(inputs, 'initialForceN')) {
      recordUsed('initialForceN', 'نیروی اولیه (دینامومتر)', `${inputs.initialForceN} N`);
    }
    if (typeof inputs.sustainedForceN === 'number' && !isFieldUnavailable(inputs, 'sustainedForceN')) {
      recordUsed('sustainedForceN', 'نیروی پایدار (دینامومتر)', `${inputs.sustainedForceN} N`);
    }
    if (typeof inputs.staticHoldingSeconds === 'number' && !isFieldUnavailable(inputs, 'staticHoldingSeconds')) {
      recordUsed('staticHoldingSeconds', 'مدت نگه‌داشتن وضعیت ایستا', `${inputs.staticHoldingSeconds} ثانیه`);
    }
    if (typeof inputs.actionsPerMinute === 'number' && !isFieldUnavailable(inputs, 'actionsPerMinute')) {
      recordUsed('actionsPerMinute', 'تعداد اقدامات در دقیقه', `${inputs.actionsPerMinute} بار/دقیقه`);
    }

    ruleTraceSteps.push(
      `روش «${methodDef?.shortName || methodCode}» در وضعیت «قابل انتخاب، اما هنوز پیکربندی و اعتبارسنجی نشده» قرار دارد.`
    );
    ruleTraceSteps.push(
      'برای رعایت دقت علمی و جلوگیری از تولید امتیاز ساختگی، محاسبه خودکار نهایی غیرفعال بوده و پرونده در وضعیت «نیازمند بازبینی متخصص» قرار می‌گیرد.'
    );
    if (isIso) {
      ruleTraceSteps.push(
        `مرجع استاندارد ثبت‌شده: ${methodDef?.fullNameEn || methodCode} (${methodVersion}) — بند/معیار: ${
          inputs.isoStandardClause || methodDef?.standardClauseNote || 'تعیین‌نشده'
        }`
      );
    }

    return {
      methodCode,
      methodVersion,
      state: 'unconfigured',
      stateLabelFa: 'نیازمند بازبینی متخصص (محاسبه خودکار نهایی غیرفعال است)',
      finalScore: null,
      actionLevelCode: null,
      actionLevelLabelFa: 'نیازمند بازبینی متخصص ارگونومی / HSE یا پیکربندی و اعتبارسنجی جدول رسمی روش',
      riskTier: 'unassessed',
      requiresSpecialistReview: true,
      usedInputs,
      missingInputs,
      ruleTraceSteps,
      bodyRegions: baseBodyRegions,
      temporalMetrics,
      limitations: [
        'جداول و قواعد عددی رسمی این روش هنوز در سامانه پیکربندی و اعتبارسنجی نشده‌اند؛ محاسبه خودکار نهایی غیرفعال است و هیچ امتیاز ساختگی تولید نشده است.',
        ...limitations
      ],
      compatibilityWarnings: compat.warnings,
      isoReferenceUsed: isIso
        ? {
            standardName: methodDef?.shortName || methodCode,
            edition: methodVersion,
            clause: inputs.isoStandardClause || methodDef?.standardClauseNote || 'بند مرجع وارد نشده است'
          }
        : undefined,
      calculatedAt: nowStr,
      evaluatorName,
      approvalStatus,
      approvedBy,
      approvedAt,
      nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
    };
  }

  // CASE B: Method Incompatible with Activity Exposure
  if (!compat.compatible) {
    return {
      methodCode,
      methodVersion,
      state: 'not_calculable',
      stateLabelFa: 'غیرقابل محاسبه (عدم تطابق روش با نوع فعالیت)',
      finalScore: null,
      actionLevelCode: null,
      actionLevelLabelFa: 'پیش از محاسبه، روش متناسب با نوع مواجهه فعالیت انتخاب شود.',
      riskTier: 'unassessed',
      usedInputs,
      missingInputs: [
        {
          fieldKey: 'exposureTypes',
          labelFa: 'تطابق نوع مواجهه و روش',
          reasonFa: compat.warnings[0] || 'عدم انطباق روش انتخابی با فعالیت'
        }
      ],
      ruleTraceSteps: [
        `بررسی پیش‌شرط انطباق روش ${methodDef.shortName} با مواجهه‌های فعالیت ناموفق بود؛ از ارائه نتیجه قطعی خودداری شد.`
      ],
      bodyRegions: baseBodyRegions,
      temporalMetrics,
      limitations,
      compatibilityWarnings: compat.warnings,
      calculatedAt: nowStr,
      evaluatorName,
      approvalStatus,
      approvedBy,
      approvedAt,
      nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
    };
  }

  // --------------------------------------------------------------------------
  // METHOD 1: RULA (McAtamney & Corlett, 1993 — Cornell Worksheet Steps 1–15)
  // Supports separate Right & Left side evaluation + independent Group A & B Force/Muscle
  // --------------------------------------------------------------------------
  if (methodCode === 'RULA') {
    const checkRequired = (key: string, label: string, val: unknown) => {
      if (val === null || val === undefined || val === '' || isFieldUnavailable(inputs, key)) {
        recordMissing(key, label, isFieldUnavailable(inputs, key) ? 'داده به‌صورت «ناموجود» ثبت شده است' : 'مقدار وارد نشده است');
        return false;
      }
      return true;
    };

    const computeForceScore = (
      explicitScore: 0 | 1 | 2 | 3 | null | undefined,
      loadKgVal: number | null | undefined,
      forceTypeVal: ErgoMethodInputs['forceType']
    ): number | null => {
      if (explicitScore === 0 || explicitScore === 1 || explicitScore === 2 || explicitScore === 3) {
        return explicitScore;
      }
      if (loadKgVal === null || loadKgVal === undefined) return null;
      const loadKg = Number(loadKgVal);
      if (loadKg >= 10) {
        return forceTypeVal === 'static_or_repetitive' || forceTypeVal === 'shock_rapid' ? 3 : 2;
      }
      if (loadKg >= 2) {
        return forceTypeVal === 'static_or_repetitive' ? 2 : 1;
      }
      if (forceTypeVal === 'shock_rapid') return 3;
      return 0;
    };

    const hasNeck = checkRequired('neckCategory', 'گام ۹: وضعیت گردن (Neck)', inputs.neckCategory);
    const hasTrunk = checkRequired('trunkCategory', 'گام ۱۰: وضعیت تنه (Trunk)', inputs.trunkCategory);
    const hasLegs = checkRequired('legsSupportedRula', 'گام ۱۱: وضعیت پاها (Legs)', inputs.legsSupportedRula);

    // Primary side inputs (Right side when separateSides=true, or assessedSide otherwise)
    const primarySide: 'right' | 'left' = inputs.rulaSeparateSides
      ? 'right'
      : inputs.assessedSide === 'left'
      ? 'left'
      : 'right';
    const sideLabelFa = (s: 'right' | 'left') => (s === 'right' ? 'سمت راست' : 'سمت چپ');

    const hasUA = checkRequired('upperArmCategory', `گام ۱: وضعیت بازو (${sideLabelFa(primarySide)})`, inputs.upperArmCategory);
    const hasLA = checkRequired('lowerArmCategory', `گام ۲: وضعیت ساعد (${sideLabelFa(primarySide)})`, inputs.lowerArmCategory);
    const hasWrist = checkRequired('wristCategory', `گام ۳: وضعیت مچ دست (${sideLabelFa(primarySide)})`, inputs.wristCategory);
    const hasTwist = checkRequired('wristTwistRula', `گام ۴: چرخش مچ (${sideLabelFa(primarySide)})`, inputs.wristTwistRula);

    const primaryForceA = computeForceScore(inputs.rulaForceLoadScoreA, inputs.actualLoadKg, inputs.forceType);
    const hasForceA =
      primaryForceA !== null &&
      !isFieldUnavailable(inputs, inputs.rulaForceLoadScoreA !== undefined && inputs.rulaForceLoadScoreA !== null ? 'rulaForceLoadScoreA' : 'actualLoadKg');
    if (!hasForceA) {
      recordMissing('actualLoadKg', `گام ۷: نیرو/بار گروه A (${sideLabelFa(primarySide)})`, 'طبقه نیرو یا وزن بار ثبت نشده است');
    }

    // If separate Left side is also enabled, check Left side inputs
    const leftIn: ErgoRulaSideInputs | undefined = inputs.rulaSeparateSides ? inputs.rulaLeftSide : undefined;
    let leftComplete = false;
    if (inputs.rulaSeparateSides) {
      const hasLeftUA = checkRequired('left_upperArmCategory', 'گام ۱: وضعیت بازو (سمت چپ)', leftIn?.upperArmCategory);
      const hasLeftLA = checkRequired('left_lowerArmCategory', 'گام ۲: وضعیت ساعد (سمت چپ)', leftIn?.lowerArmCategory);
      const hasLeftWr = checkRequired('left_wristCategory', 'گام ۳: وضعیت مچ دست (سمت چپ)', leftIn?.wristCategory);
      const hasLeftWt = checkRequired('left_wristTwistRula', 'گام ۴: چرخش مچ (سمت چپ)', leftIn?.wristTwistRula);
      const leftForceVal = computeForceScore(
        leftIn?.rulaForceLoadScore,
        leftIn?.actualLoadKg ?? inputs.actualLoadKg,
        leftIn?.forceType ?? inputs.forceType
      );
      if (leftForceVal === null) {
        recordMissing('left_rulaForceLoadScore', 'گام ۷: نیرو/بار گروه A (سمت چپ)', 'طبقه نیرو ثبت نشده است');
      }
      leftComplete = hasLeftUA && hasLeftLA && hasLeftWr && hasLeftWt && leftForceVal !== null;
    }

    const primaryComplete = hasUA && hasLA && hasWrist && hasTwist && hasForceA;
    if (!primaryComplete || !hasNeck || !hasTrunk || !hasLegs || (inputs.rulaSeparateSides && !leftComplete)) {
      return {
        methodCode,
        methodVersion,
        state: 'needs_data',
        stateLabelFa: 'نیازمند تکمیل اطلاعات (ورودی‌های الزامی RULA ناقص است)',
        finalScore: null,
        actionLevelCode: null,
        actionLevelLabelFa: 'تا زمان تکمیل همه گام‌های الزامی گروه A و گروه B در برگه RULA، امتیاز نهایی محاسبه نمی‌شود.',
        riskTier: 'unassessed',
        usedInputs,
        missingInputs,
        ruleTraceSteps: ['محاسبه متوقف شد زیرا بخشی از ورودی‌های الزامی جدول‌های A و B روش RULA ناموجود یا ناقص است.'],
        bodyRegions: baseBodyRegions,
        temporalMetrics,
        limitations,
        compatibilityWarnings: compat.warnings,
        calculatedAt: nowStr,
        evaluatorName,
        approvalStatus,
        approvedBy,
        approvedAt,
        nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
      };
    }

    // Group B Calculation (Steps 9–15)
    let neck =
      inputs.neckCategory === '0_10'
        ? 1
        : inputs.neckCategory === '10_20'
        ? 2
        : inputs.neckCategory === 'gt_20'
        ? 3
        : 4;
    if (inputs.neckTwisted !== undefined || inputs.neckSideBent !== undefined) {
      if (inputs.neckTwisted) neck += 1;
      if (inputs.neckSideBent) neck += 1;
    } else if (inputs.neckTwistedOrSideBent) {
      neck += 1;
    }
    neck = Math.max(1, Math.min(6, neck));
    recordUsed('neckCategory', 'گام ۹: امتیاز گردن (RULA)', `${neck} از ۶`);

    let trunk =
      inputs.trunkCategory === 'upright'
        ? 1
        : inputs.trunkCategory === '0_20'
        ? 2
        : inputs.trunkCategory === '20_60'
        ? 3
        : 4;
    if (inputs.trunkTwisted !== undefined || inputs.trunkSideBent !== undefined) {
      if (inputs.trunkTwisted) trunk += 1;
      if (inputs.trunkSideBent) trunk += 1;
    } else if (inputs.trunkTwistedOrSideBent) {
      trunk += 1;
    }
    trunk = Math.max(1, Math.min(6, trunk));
    recordUsed('trunkCategory', 'گام ۱۰: امتیاز تنه (RULA)', `${trunk} از ۶`);

    const legs = inputs.legsSupportedRula === 'supported_balanced' ? 1 : 2;
    recordUsed('legsSupportedRula', 'گام ۱۱: وضعیت پاها (RULA)', legs === 1 ? 'متعادل/دارای تکیه‌گاه (+۱)' : 'نامتعادل/بدون تکیه‌گاه (+۲)');

    const postureScoreB = RULA_TABLE_B[neck - 1][(trunk - 1) * 2 + (legs - 1)];
    const muscleB =
      inputs.rulaMuscleUseB !== undefined
        ? inputs.rulaMuscleUseB
          ? 1
          : 0
        : inputs.muscleUseStaticOrRepetitive
        ? 1
        : 0;
    const forceB =
      inputs.rulaForceLoadScoreB !== undefined && inputs.rulaForceLoadScoreB !== null
        ? inputs.rulaForceLoadScoreB
        : primaryForceA!;
    const scoreD = postureScoreB + muscleB + forceB;

    const evalArmSide = (
      side: 'right' | 'left',
      s: {
        upperArmCategory?: ErgoMethodInputs['upperArmCategory'];
        shoulderRaised?: boolean;
        upperArmAbducted?: boolean;
        armSupported?: boolean;
        lowerArmCategory?: ErgoMethodInputs['lowerArmCategory'];
        lowerArmAcrossMidlineOrOut?: boolean;
        wristCategory?: ErgoMethodInputs['wristCategory'];
        wristDeviatedOrTwisted?: boolean;
        wristTwistRula?: ErgoMethodInputs['wristTwistRula'];
        muscleUseStaticOrRepetitive?: boolean;
        forceScore: number;
      },
      keyPrefix: string
    ): ErgoRulaSideCalc => {
      let ua =
        s.upperArmCategory === 'neg20_20'
          ? 1
          : s.upperArmCategory === 'ext_gt20' || s.upperArmCategory === '20_45'
          ? 2
          : s.upperArmCategory === '45_90'
          ? 3
          : 4;
      if (s.shoulderRaised) ua += 1;
      if (s.upperArmAbducted) ua += 1;
      if (s.armSupported) ua -= 1;
      ua = Math.max(1, Math.min(6, ua));

      let la = s.lowerArmCategory === '60_100' ? 1 : 2;
      if (s.lowerArmAcrossMidlineOrOut) la += 1;
      la = Math.max(1, Math.min(3, la));

      let wr = s.wristCategory === 'neutral' ? 1 : s.wristCategory === '0_15' ? 2 : 3;
      if (s.wristDeviatedOrTwisted) wr += 1;
      wr = Math.max(1, Math.min(4, wr));

      const wt = s.wristTwistRula === 'mid_range' ? 1 : 2;
      const postureScoreA = RULA_TABLE_A[ua - 1][la - 1][(wr - 1) * 2 + (wt - 1)];
      const muscleA = s.muscleUseStaticOrRepetitive ? 1 : 0;
      const forceA = s.forceScore;
      const scoreC = postureScoreA + muscleA + forceA;
      const sideFinal = RULA_TABLE_C[Math.min(8, Math.max(1, scoreC)) - 1][Math.min(7, Math.max(1, scoreD)) - 1];
      const al = (sideFinal <= 2 ? 1 : sideFinal <= 4 ? 2 : sideFinal <= 6 ? 3 : 4) as 1 | 2 | 3 | 4;
      const rt: ErgoRiskTier = al === 1 ? 'low' : al === 2 ? 'medium' : al === 3 ? 'high' : 'very_high';

      const pTag = inputs.rulaSeparateSides ? ` (${sideLabelFa(side)})` : '';
      recordUsed(`${keyPrefix}upperArmCategory`, `گام ۱: بازو${pTag}`, `${ua} از ۶`);
      recordUsed(`${keyPrefix}lowerArmCategory`, `گام ۲: ساعد${pTag}`, `${la} از ۳`);
      recordUsed(`${keyPrefix}wristCategory`, `گام ۳: مچ دست${pTag}`, `${wr} از ۴`);
      recordUsed(`${keyPrefix}wristTwistRula`, `گام ۴: چرخش مچ${pTag}`, `${wt} از ۲`);
      recordUsed(`${keyPrefix}actualLoadKg`, `گام ۷: نیرو/بار گروه A${pTag}`, `امتیاز نیرو +${forceA}`);

      return {
        side,
        upperArm: ua,
        lowerArm: la,
        wrist: wr,
        wristTwist: wt,
        postureScoreA,
        muscleA,
        forceA,
        scoreC,
        finalScore: sideFinal,
        actionLevelCode: al,
        riskTier: rt,
        complete: true
      };
    };

    const primaryCalc = evalArmSide(
      primarySide,
      {
        upperArmCategory: inputs.upperArmCategory,
        shoulderRaised: inputs.shoulderRaised,
        upperArmAbducted: inputs.upperArmAbducted,
        armSupported: inputs.armSupported,
        lowerArmCategory: inputs.lowerArmCategory,
        lowerArmAcrossMidlineOrOut: inputs.lowerArmAcrossMidlineOrOut,
        wristCategory: inputs.wristCategory,
        wristDeviatedOrTwisted: inputs.wristDeviatedOrTwisted,
        wristTwistRula: inputs.wristTwistRula,
        muscleUseStaticOrRepetitive: inputs.muscleUseStaticOrRepetitive,
        forceScore: primaryForceA!
      },
      ''
    );

    let rightCalc: ErgoRulaSideCalc | undefined = primarySide === 'right' ? primaryCalc : undefined;
    let leftCalc: ErgoRulaSideCalc | undefined = primarySide === 'left' ? primaryCalc : undefined;

    if (inputs.rulaSeparateSides && leftIn) {
      const leftForce = computeForceScore(
        leftIn.rulaForceLoadScore,
        leftIn.actualLoadKg ?? inputs.actualLoadKg,
        leftIn.forceType ?? inputs.forceType
      )!;
      leftCalc = evalArmSide(
        'left',
        {
          upperArmCategory: leftIn.upperArmCategory,
          shoulderRaised: leftIn.shoulderRaised,
          upperArmAbducted: leftIn.upperArmAbducted,
          armSupported: leftIn.armSupported,
          lowerArmCategory: leftIn.lowerArmCategory,
          lowerArmAcrossMidlineOrOut: leftIn.lowerArmAcrossMidlineOrOut,
          wristCategory: leftIn.wristCategory,
          wristDeviatedOrTwisted: leftIn.wristDeviatedOrTwisted,
          wristTwistRula: leftIn.wristTwistRula,
          muscleUseStaticOrRepetitive: leftIn.muscleUseStaticOrRepetitive,
          forceScore: leftForce
        },
        'left_'
      );
    }

    const governingCalc =
      rightCalc && leftCalc
        ? rightCalc.finalScore >= leftCalc.finalScore
          ? rightCalc
          : leftCalc
        : rightCalc || leftCalc || primaryCalc;

    const governingSide: 'right' | 'left' | 'both' =
      rightCalc && leftCalc
        ? rightCalc.finalScore === leftCalc.finalScore
          ? 'both'
          : rightCalc.finalScore > leftCalc.finalScore
          ? 'right'
          : 'left'
        : inputs.assessedSide || primarySide;

    const finalScore = governingCalc.finalScore;
    const actionLevelCode = governingCalc.actionLevelCode;
    const actionLevelLabelFa =
      actionLevelCode === 1
        ? 'سطح اقدام ۱ (امتیاز ۱–۲): وضعیت قابل قبول است در صورتی که برای مدت طولانی حفظ یا تکرار نشود'
        : actionLevelCode === 2
        ? 'سطح اقدام ۲ (امتیاز ۳–۴): نیازمند بررسی بیشتر؛ ممکن است اصلاحات لازم باشد'
        : actionLevelCode === 3
        ? 'سطح اقدام ۳ (امتیاز ۵–۶): نیازمند بررسی دقیق‌تر و اعمال تغییر در آینده نزدیک'
        : 'سطح اقدام ۴ (امتیاز ۷): نیازمند بررسی و اصلاح فوری ایستگاه کار';

    const riskTier: ErgoRiskTier = governingCalc.riskTier;

    const hasEstimated = usedInputs.some(u => u.provenance === 'estimated');
    const hasUnverifiedMedia = usedInputs.some(
      u => u.provenance === 'video_extracted' && u.humanVerified === false
    );
    if (hasEstimated) {
      limitations.unshift('حداقل یکی از ورودی‌ها به‌صورت «تخمینی» ثبت شده است؛ نتیجه تخمینی است و نیازمند تأیید با اندازه‌گیری دقیق می‌باشد.');
    }
    if (hasUnverifiedMedia) {
      limitations.unshift('برخی مقادیر استخراج‌شده از تصویر/ویدئو هنوز به تأیید انسانی کارشناس نرسیده‌اند؛ بازبینی و تأیید انسانی الزامی است.');
    }

    if (rightCalc && leftCalc) {
      ruleTraceSteps.push(
        `گروه A (سمت راست): بازو=${rightCalc.upperArm}، ساعد=${rightCalc.lowerArm}، مچ=${rightCalc.wrist}، چرخش=${rightCalc.wristTwist} ← جدول A=${rightCalc.postureScoreA} | Score C = ${rightCalc.postureScoreA} + ${rightCalc.muscleA} + ${rightCalc.forceA} = ${rightCalc.scoreC}`
      );
      ruleTraceSteps.push(
        `گروه A (سمت چپ): بازو=${leftCalc.upperArm}، ساعد=${leftCalc.lowerArm}، مچ=${leftCalc.wrist}، چرخش=${leftCalc.wristTwist} ← جدول A=${leftCalc.postureScoreA} | Score C = ${leftCalc.postureScoreA} + ${leftCalc.muscleA} + ${leftCalc.forceA} = ${leftCalc.scoreC}`
      );
      ruleTraceSteps.push(
        `گروه B (گردن، تنه، پاها): گردن=${neck}، تنه=${trunk}، پاها=${legs} ← جدول B=${postureScoreB} | Score D = ${postureScoreB} + ${muscleB} + ${forceB} = ${scoreD}`
      );
      ruleTraceSteps.push(
        `جدول C رسمی RULA 1993: امتیاز نهایی سمت راست = ${rightCalc.finalScore} از ۷ | امتیاز نهایی سمت چپ = ${leftCalc.finalScore} از ۷ ← امتیاز حاکم = ${finalScore} از ۷`
      );
    } else {
      ruleTraceSteps.push(
        `گام‌های ۱ تا ۵ (جدول A — اندام فوقانی): بازو=${governingCalc.upperArm}، ساعد=${governingCalc.lowerArm}، مچ=${governingCalc.wrist}، چرخش مچ=${governingCalc.wristTwist} ← امتیاز پوسچر A = ${governingCalc.postureScoreA}`
      );
      ruleTraceSteps.push(
        `گام‌های ۶ تا ۸ (Score C — ردیف جدول C): پوسچر A (${governingCalc.postureScoreA}) + عضلانی (${governingCalc.muscleA}) + نیرو (${governingCalc.forceA}) = ${governingCalc.scoreC}`
      );
      ruleTraceSteps.push(
        `گام‌های ۹ تا ۱۲ (جدول B — گردن، تنه، پاها): گردن=${neck}، تنه=${trunk}، پاها=${legs} ← امتیاز پوسچر B = ${postureScoreB}`
      );
      ruleTraceSteps.push(
        `گام‌های ۱۳ تا ۱۵ (Score D — ستون جدول C): پوسچر B (${postureScoreB}) + عضلانی (${muscleB}) + نیرو (${forceB}) = ${scoreD}`
      );
      ruleTraceSteps.push(
        `جدول C رسمی RULA 1993: تقاطع Score C=${governingCalc.scoreC} و Score D=${scoreD} ← امتیاز نهایی RULA = ${finalScore} از ۷`
      );
    }

    const tierFromSub = (val: number, max: number): ErgoRiskTier => {
      const ratio = val / max;
      if (ratio >= 0.75) return 'very_high';
      if (ratio >= 0.55) return 'high';
      if (ratio >= 0.35) return 'medium';
      return 'low';
    };

    const symRight = rightCalc || (inputs.assessedSide === 'both' ? primaryCalc : undefined);
    const symLeft = leftCalc || (inputs.assessedSide === 'both' ? primaryCalc : undefined);

    const bodyRegions = baseBodyRegions.map(r => {
      if (r.regionKey === 'neck') {
        return { ...r, assessed: true, riskTier: tierFromSub(neck, 6), scoreLabel: `امتیاز ${neck}/۶`, explanationFa: `محاسبه‌شده در گروه B روش RULA (گردن=${neck})` };
      }
      if (r.regionKey === 'trunk_low_back') {
        return { ...r, assessed: true, riskTier: tierFromSub(trunk, 6), scoreLabel: `امتیاز ${trunk}/۶`, explanationFa: `محاسبه‌شده در گروه B روش RULA (تنه=${trunk})` };
      }
      if (r.regionKey === 'right_shoulder' && symRight) {
        return { ...r, assessed: true, riskTier: tierFromSub(symRight.upperArm, 6), scoreLabel: `بازو راست ${symRight.upperArm}/۶`, explanationFa: `امتیاز بازو/شانه سمت راست در گروه A روش RULA` };
      }
      if (r.regionKey === 'left_shoulder' && symLeft) {
        return { ...r, assessed: true, riskTier: tierFromSub(symLeft.upperArm, 6), scoreLabel: `بازو چپ ${symLeft.upperArm}/۶`, explanationFa: `امتیاز بازو/شانه سمت چپ در گروه A روش RULA` };
      }
      if (r.regionKey === 'right_upper_elbow' && symRight) {
        return { ...r, assessed: true, riskTier: tierFromSub(symRight.lowerArm, 3), scoreLabel: `ساعد راست ${symRight.lowerArm}/۳`, explanationFa: `امتیاز ساعد سمت راست در جدول A روش RULA` };
      }
      if (r.regionKey === 'left_upper_elbow' && symLeft) {
        return { ...r, assessed: true, riskTier: tierFromSub(symLeft.lowerArm, 3), scoreLabel: `ساعد چپ ${symLeft.lowerArm}/۳`, explanationFa: `امتیاز ساعد سمت چپ در جدول A روش RULA` };
      }
      if (r.regionKey === 'right_wrist' && symRight) {
        return { ...r, assessed: true, riskTier: tierFromSub(symRight.wrist, 4), scoreLabel: `مچ راست ${symRight.wrist}/۴ (چرخش ${symRight.wristTwist})`, explanationFa: `امتیاز مچ سمت راست در جدول A روش RULA` };
      }
      if (r.regionKey === 'left_wrist' && symLeft) {
        return { ...r, assessed: true, riskTier: tierFromSub(symLeft.wrist, 4), scoreLabel: `مچ چپ ${symLeft.wrist}/۴ (چرخش ${symLeft.wristTwist})`, explanationFa: `امتیاز مچ سمت چپ در جدول A روش RULA` };
      }
      return r;
    });

    const intermediateValues: Record<string, string | number> = rightCalc && leftCalc
      ? {
          'جدول A (راست)': rightCalc.postureScoreA,
          'Score C (راست)': rightCalc.scoreC,
          'نهایی راست': `${rightCalc.finalScore}/7`,
          'جدول A (چپ)': leftCalc.postureScoreA,
          'Score C (چپ)': leftCalc.scoreC,
          'نهایی چپ': `${leftCalc.finalScore}/7`,
          'جدول B': postureScoreB,
          'Score D': scoreD,
          'امتیاز نهایی حاکم': finalScore
        }
      : {
          'جدول A': governingCalc.postureScoreA,
          'امتیاز C': governingCalc.scoreC,
          'جدول B': postureScoreB,
          'امتیاز D': scoreD,
          'امتیاز نهایی RULA': finalScore
        };

    return {
      methodCode,
      methodVersion,
      state: hasEstimated || hasUnverifiedMedia ? 'estimated' : 'valid',
      stateLabelFa: hasUnverifiedMedia
        ? 'نیازمند بازبینی و تأیید انسانی خروجی تصویر/ویدئو'
        : hasEstimated
        ? 'تخمینی (نیازمند تأیید اندازه‌گیری)'
        : 'محاسبه معتبر (جداول رسمی RULA 1993)',
      finalScore,
      scoreScaleLabel: 'از ۷',
      actionLevelCode,
      actionLevelLabelFa,
      riskTier,
      requiresSpecialistReview: hasUnverifiedMedia || undefined,
      usedInputs,
      missingInputs,
      ruleTraceSteps,
      intermediateValues,
      rulaBreakdown: {
        right: rightCalc,
        left: leftCalc,
        groupB: {
          neck,
          trunk,
          legs,
          postureScoreB,
          muscleB,
          forceB,
          scoreD
        },
        governingSide
      },
      bodyRegions,
      temporalMetrics,
      limitations,
      compatibilityWarnings: compat.warnings,
      calculatedAt: nowStr,
      evaluatorName,
      approvalStatus,
      approvedBy,
      approvedAt,
      nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
    };
  }

  // --------------------------------------------------------------------------
  // METHOD 2: REBA (Hignett & McAtamney, 2000)
  // --------------------------------------------------------------------------
  if (methodCode === 'REBA') {
    const checkRequired = (key: string, label: string, val: unknown) => {
      if (val === null || val === undefined || val === '' || isFieldUnavailable(inputs, key)) {
        recordMissing(key, label, isFieldUnavailable(inputs, key) ? 'داده به‌صورت «ناموجود» ثبت شده است' : 'مقدار وارد نشده است');
        return false;
      }
      return true;
    };

    const hasTrunk = checkRequired('trunkCategory', 'وضعیت تنه (Trunk)', inputs.trunkCategory);
    const hasNeck = checkRequired('neckCategory', 'وضعیت گردن (Neck)', inputs.neckCategory);
    const hasLegs = checkRequired('legsPostureReba', 'وضعیت پاها (Legs)', inputs.legsPostureReba);
    const hasUA = checkRequired('upperArmCategory', 'وضعیت بازو (Upper Arm)', inputs.upperArmCategory);
    const hasLA = checkRequired('lowerArmCategory', 'وضعیت ساعد (Lower Arm)', inputs.lowerArmCategory);
    const hasWrist = checkRequired('wristCategory', 'وضعیت مچ دست (Wrist)', inputs.wristCategory);
    const hasLoad = checkRequired('actualLoadKg', 'وزن بار / نیرو (kg)', inputs.actualLoadKg);
    const hasCoupling = checkRequired('couplingQuality', 'کیفیت گرفتن بار (Coupling)', inputs.couplingQuality);

    if (!hasTrunk || !hasNeck || !hasLegs || !hasUA || !hasLA || !hasWrist || !hasLoad || !hasCoupling) {
      return {
        methodCode,
        methodVersion,
        state: 'needs_data',
        stateLabelFa: 'نیازمند تکمیل اطلاعات (ورودی‌های الزامی REBA ناقص است)',
        finalScore: null,
        actionLevelCode: null,
        actionLevelLabelFa: 'تا زمان تکمیل تمام پارامترهای الزامی REBA، نمره نهایی محاسبه نمی‌شود.',
        riskTier: 'unassessed',
        usedInputs,
        missingInputs,
        ruleTraceSteps: ['محاسبه متوقف شد زیرا بخشی از ورودی‌های الزامی جداول A و B روش REBA تکمیل نشده است.'],
        bodyRegions: baseBodyRegions,
        temporalMetrics,
        limitations,
        compatibilityWarnings: compat.warnings,
        calculatedAt: nowStr,
        evaluatorName,
        approvalStatus,
        approvedBy,
        approvedAt,
        nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
      };
    }

    // Trunk (1..5)
    let trunk =
      inputs.trunkCategory === 'upright'
        ? 1
        : inputs.trunkCategory === '0_20' || inputs.trunkCategory === 'extension'
        ? 2
        : inputs.trunkCategory === '20_60'
        ? 3
        : 4;
    if (inputs.trunkTwistedOrSideBent) trunk += 1;
    trunk = Math.max(1, Math.min(5, trunk));
    recordUsed('trunkCategory', 'امتیاز تنه (REBA)', `${trunk} از ۵`);

    // Neck (1..3)
    let neck = inputs.neckCategory === '0_10' || inputs.neckCategory === '10_20' ? 1 : 2;
    if (inputs.neckTwistedOrSideBent) neck += 1;
    neck = Math.max(1, Math.min(3, neck));
    recordUsed('neckCategory', 'امتیاز گردن (REBA)', `${neck} از ۳`);

    // Legs (1..4)
    let legs = inputs.legsPostureReba === 'bilateral_balanced' ? 1 : 2;
    if (inputs.kneeFlexionReba === '30_60') legs += 1;
    if (inputs.kneeFlexionReba === 'gt_60') legs += 2;
    legs = Math.max(1, Math.min(4, legs));
    recordUsed('legsPostureReba', 'امتیاز پاها و زانو (REBA)', `${legs} از ۴`);

    // Load/Force (0..3)
    const loadKg = Number(inputs.actualLoadKg || 0);
    let loadScore = loadKg > 10 ? 2 : loadKg >= 5 ? 1 : 0;
    if (inputs.forceType === 'shock_rapid') loadScore += 1;
    recordUsed('actualLoadKg', 'بار/نیرو (REBA)', `${loadKg} kg → امتیاز ${loadScore}`);

    const tableA = REBA_TABLE_A[trunk - 1][neck - 1][legs - 1];
    const scoreA = Math.min(12, Math.max(1, tableA + loadScore));

    // Upper arm (1..6)
    let ua =
      inputs.upperArmCategory === 'neg20_20'
        ? 1
        : inputs.upperArmCategory === 'ext_gt20' || inputs.upperArmCategory === '20_45'
        ? 2
        : inputs.upperArmCategory === '45_90'
        ? 3
        : 4;
    if (inputs.shoulderRaised) ua += 1;
    if (inputs.upperArmAbducted) ua += 1;
    if (inputs.armSupported) ua -= 1;
    ua = Math.max(1, Math.min(6, ua));
    recordUsed('upperArmCategory', 'امتیاز بازو (REBA)', `${ua} از ۶`);

    // Lower arm (1..2)
    const la = inputs.lowerArmCategory === '60_100' ? 1 : 2;
    recordUsed('lowerArmCategory', 'امتیاز ساعد (REBA)', `${la} از ۲`);

    // Wrist (1..3)
    let wr = inputs.wristCategory === 'neutral' || inputs.wristCategory === '0_15' ? 1 : 2;
    if (inputs.wristDeviatedOrTwisted) wr += 1;
    wr = Math.max(1, Math.min(3, wr));
    recordUsed('wristCategory', 'امتیاز مچ (REBA)', `${wr} از ۳`);

    // Coupling (0..3)
    const coupling =
      inputs.couplingQuality === 'good'
        ? 0
        : inputs.couplingQuality === 'fair'
        ? 1
        : inputs.couplingQuality === 'poor'
        ? 2
        : 3;
    recordUsed('couplingQuality', 'کیفیت گرفتن بار (Coupling)', `امتیاز ${coupling}`);

    const tableB = REBA_TABLE_B[ua - 1][la - 1][wr - 1];
    const scoreB = Math.min(12, Math.max(1, tableB + coupling));

    const tableC = REBA_TABLE_C[scoreA - 1][scoreB - 1];
    const activityScore =
      (inputs.rebaStaticOver1Min ? 1 : 0) +
      (inputs.rebaRepetitiveOver4PerMin ? 1 : 0) +
      (inputs.rebaRapidPostureChange ? 1 : 0);

    const finalScore = Math.min(15, Math.max(1, tableC + activityScore));

    const actionLevelCode =
      finalScore === 1 ? 0 : finalScore <= 3 ? 1 : finalScore <= 7 ? 2 : finalScore <= 10 ? 3 : 4;
    const actionLevelLabelFa =
      actionLevelCode === 0
        ? 'سطح اقدام ۰ (امتیاز ۱): ریسک ناچیز؛ نیازی به اقدام نیست'
        : actionLevelCode === 1
        ? 'سطح اقدام ۱ (امتیاز ۲–۳): ریسک پایین؛ ممکن است اصلاح لازم باشد'
        : actionLevelCode === 2
        ? 'سطح اقدام ۲ (امتیاز ۴–۷): ریسک متوسط؛ نیازمند بررسی بیشتر و اصلاح'
        : actionLevelCode === 3
        ? 'سطح اقدام ۳ (امتیاز ۸–۱۰): ریسک بالا؛ نیازمند بررسی و اصلاح در اسرع وقت'
        : 'سطح اقدام ۴ (امتیاز ۱۱–۱۵): ریسک بسیار بالا؛ نیازمند اصلاح فوری';

    const riskTier: ErgoRiskTier =
      actionLevelCode === 0
        ? 'negligible'
        : actionLevelCode === 1
        ? 'low'
        : actionLevelCode === 2
        ? 'medium'
        : actionLevelCode === 3
        ? 'high'
        : 'very_high';

    const hasEstimated = usedInputs.some(u => u.provenance === 'estimated');
    if (hasEstimated) {
      limitations.unshift('حداقل یکی از ورودی‌ها «تخمینی» است؛ نتیجه تخمینی بوده و نیازمند تأیید اندازه‌گیری است.');
    }

    ruleTraceSteps.push(`گام ۱ (جدول A — تنه، گردن، پاها): تنه=${trunk}، گردن=${neck}، پاها=${legs} ← جدول A=${tableA}؛ با بار (${loadScore}) ← Score A = ${scoreA}`);
    ruleTraceSteps.push(`گام ۲ (جدول B — اندام فوقانی): بازو=${ua}، ساعد=${la}، مچ=${wr} ← جدول B=${tableB}؛ با گرفتن بار (${coupling}) ← Score B = ${scoreB}`);
    ruleTraceSteps.push(`گام ۳ (جدول C رسمی REBA 2000): تقاطع Score A=${scoreA} و Score B=${scoreB} ← جدول C = ${tableC}`);
    ruleTraceSteps.push(`گام ۴ (امتیاز نهایی REBA): جدول C (${tableC}) + امتیاز فعالیت (${activityScore}) = ${finalScore} از ۱۵`);

    const side = inputs.assessedSide || 'right';
    const applyRight = side === 'right' || side === 'both';
    const applyLeft = side === 'left' || side === 'both';
    const tierFromSub = (val: number, max: number): ErgoRiskTier => {
      const ratio = val / max;
      if (ratio >= 0.78) return 'very_high';
      if (ratio >= 0.58) return 'high';
      if (ratio >= 0.38) return 'medium';
      return 'low';
    };

    const bodyRegions: ErgoBodyRegionResult[] = baseBodyRegions.map(r => {
      if (r.regionKey === 'neck') {
        return { ...r, assessed: true, riskTier: tierFromSub(neck, 3), scoreLabel: `گردن ${neck}/۳`, explanationFa: `امتیاز گردن در جدول A روش REBA` };
      }
      if (r.regionKey === 'trunk_low_back') {
        return { ...r, assessed: true, riskTier: tierFromSub(trunk, 5), scoreLabel: `تنه ${trunk}/۵`, explanationFa: `امتیاز تنه و کمر در جدول A روش REBA` };
      }
      if (r.regionKey === 'knee' || r.regionKey === 'thigh') {
        return { ...r, assessed: true, riskTier: tierFromSub(legs, 4), scoreLabel: `پا و زانو ${legs}/۴`, explanationFa: `برگرفته از امتیاز تکیه‌گاه پاها و خمش زانو در REBA` };
      }
      if ((r.regionKey === 'right_shoulder' && applyRight) || (r.regionKey === 'left_shoulder' && applyLeft)) {
        return { ...r, assessed: true, riskTier: tierFromSub(ua, 6), scoreLabel: `بازو/شانه ${ua}/۶`, explanationFa: `برگرفته از امتیاز بازو و شانه در جدول B روش REBA` };
      }
      if ((r.regionKey === 'right_upper_elbow' && applyRight) || (r.regionKey === 'left_upper_elbow' && applyLeft)) {
        const elbowTier: ErgoRiskTier = la === 2 ? 'medium' : 'low';
        return { ...r, assessed: true, riskTier: elbowTier, scoreLabel: `ساعد ${la}/۲`, explanationFa: `برگرفته از امتیاز ساعد در جدول B روش REBA` };
      }
      if ((r.regionKey === 'right_wrist' && applyRight) || (r.regionKey === 'left_wrist' && applyLeft)) {
        return { ...r, assessed: true, riskTier: tierFromSub(wr, 3), scoreLabel: `مچ ${wr}/۳`, explanationFa: `برگرفته از امتیاز مچ دست در جدول B روش REBA` };
      }
      return r;
    });

    return {
      methodCode,
      methodVersion,
      state: hasEstimated ? 'estimated' : 'valid',
      stateLabelFa: hasEstimated ? 'تخمینی (نیازمند تأیید اندازه‌گیری)' : 'محاسبه معتبر (جداول رسمی REBA 2000)',
      finalScore,
      scoreScaleLabel: 'از ۱۵',
      actionLevelCode,
      actionLevelLabelFa,
      riskTier,
      usedInputs,
      missingInputs,
      ruleTraceSteps,
      intermediateValues: {
        'جدول A': tableA,
        'Score A': scoreA,
        'جدول B': tableB,
        'Score B': scoreB,
        'جدول C': tableC,
        'فعالیت': activityScore,
        'امتیاز نهایی REBA': finalScore
      },
      rebaBreakdown: {
        trunk,
        neck,
        legs,
        postureScoreA: tableA,
        loadScore,
        scoreA,
        upperArm: ua,
        lowerArm: la,
        wrist: wr,
        postureScoreB: tableB,
        couplingScore: coupling,
        scoreB,
        tableC,
        activityScore,
        finalScore
      },
      bodyRegions,
      temporalMetrics,
      limitations,
      compatibilityWarnings: compat.warnings,
      calculatedAt: nowStr,
      evaluatorName,
      approvalStatus,
      approvedBy,
      approvedAt,
      nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
    };
  }

  // --------------------------------------------------------------------------
  // METHOD 3: Revised NIOSH Lifting Equation (Waters et al., 1993)
  // --------------------------------------------------------------------------
  if (methodCode === 'NIOSH') {
    if (inputs.nioshTwoHandedStable === false) {
      return {
        methodCode,
        methodVersion,
        state: 'not_calculable',
        stateLabelFa: 'غیرقابل محاسبه (خارج از شرایط کاربرد NIOSH)',
        finalScore: null,
        actionLevelCode: null,
        actionLevelLabelFa: 'وظیفه دارای شرایط خارج از فرض‌های NIOSH (تک‌دستی، نشسته، زانوزده یا سطح ناپایدار) است.',
        riskTier: 'unassessed',
        usedInputs,
        missingInputs: [
          {
            fieldKey: 'nioshTwoHandedStable',
            labelFa: 'پیش‌شرط دو‌دستی و پایداری',
            reasonFa: 'معادله بازنگری‌شده NIOSH در این شرایط معتبر نیست.'
          }
        ],
        ruleTraceSteps: ['پیش‌شرط کاربرد معادله NIOSH (بلند کردن دو‌دستی در حالت ایستاده با تکیه‌گاه پایدار) برقرار نیست.'],
        bodyRegions: baseBodyRegions,
        temporalMetrics,
        limitations,
        compatibilityWarnings: compat.warnings,
        calculatedAt: nowStr,
        evaluatorName,
        approvalStatus,
        approvedBy,
        approvedAt,
        nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
      };
    }

    const reqNum = (key: string, label: string, val: number | null | undefined): number | null => {
      if (val === null || val === undefined || Number.isNaN(Number(val)) || isFieldUnavailable(inputs, key)) {
        recordMissing(key, label, isFieldUnavailable(inputs, key) ? 'ناموجود' : 'مقدار ثبت نشده است');
        return null;
      }
      // Strict guard: never accept video-guessed load weight for NIOSH
      if (key === 'actualLoadKg' && getFieldProvenance(inputs, key) === 'video_extracted') {
        recordMissing(key, label, 'وزن بار برای معادله NIOSH نباید از روی ویدئو حدس زده شود؛ وزن واقعی با ترازو/برچسب ثبت شود.');
        return null;
      }
      return Number(val);
    };

    const loadKg = reqNum('actualLoadKg', 'وزن واقعی بار (kg)', inputs.actualLoadKg);
    const H = reqNum('nioshHorizontalCm', 'فاصله افقی H (cm)', inputs.nioshHorizontalCm);
    const V = reqNum('nioshVerticalOriginCm', 'ارتفاع دست‌ها در مبدا V (cm)', inputs.nioshVerticalOriginCm);
    const D = reqNum('nioshVerticalTravelCm', 'مسافت عمودی جابه‌جایی D (cm)', inputs.nioshVerticalTravelCm);
    const A = reqNum('nioshAsymmetryDeg', 'زاویه عدم تقارن A (درجه)', inputs.nioshAsymmetryDeg);
    const F = reqNum('nioshFrequencyPerMin', 'تواتر بلند کردن F (بار/دقیقه)', inputs.nioshFrequencyPerMin);

    if (!inputs.nioshDurationCategory || isFieldUnavailable(inputs, 'nioshDurationCategory')) {
      recordMissing('nioshDurationCategory', 'مدت مواجهه بلند کردن بار', 'انتخاب نشده است');
    }
    if (!inputs.couplingQuality || inputs.couplingQuality === 'unacceptable' || isFieldUnavailable(inputs, 'couplingQuality')) {
      recordMissing('couplingQuality', 'کیفیت گرفتن بار (خوب/متوسط/ضعیف)', 'باید یکی از سطوح خوب، متوسط یا ضعیف NIOSH باشد');
    }

    if (
      loadKg === null ||
      H === null ||
      V === null ||
      D === null ||
      A === null ||
      F === null ||
      !inputs.nioshDurationCategory ||
      !inputs.couplingQuality ||
      inputs.couplingQuality === 'unacceptable'
    ) {
      return {
        methodCode,
        methodVersion,
        state: 'needs_data',
        stateLabelFa: 'نیازمند تکمیل اطلاعات (پارامترهای الزامی NIOSH کامل نیست)',
        finalScore: null,
        actionLevelCode: null,
        actionLevelLabelFa: 'معادله NIOSH تنها در صورت وجود تمام پارامترهای واقعی در دامنه مجاز محاسبه می‌شود.',
        riskTier: 'unassessed',
        usedInputs,
        missingInputs,
        ruleTraceSteps: ['محاسبه RWL و LI به دلیل نقص یا نامعتبر بودن ورودی‌ها انجام نشد.'],
        bodyRegions: baseBodyRegions,
        temporalMetrics,
        limitations,
        compatibilityWarnings: compat.warnings,
        calculatedAt: nowStr,
        evaluatorName,
        approvalStatus,
        approvedBy,
        approvedAt,
        nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
      };
    }

    recordUsed('actualLoadKg', 'وزن واقعی بار', `${loadKg} kg`);
    recordUsed('nioshHorizontalCm', 'فاصله افقی (H)', `${H} cm`);
    recordUsed('nioshVerticalOriginCm', 'ارتفاع دست‌ها در شروع (V)', `${V} cm`);
    recordUsed('nioshVerticalTravelCm', 'مسافت عمودی (D)', `${D} cm`);
    recordUsed('nioshAsymmetryDeg', 'زاویه عدم تقارن (A)', `${A}°`);
    recordUsed('nioshFrequencyPerMin', 'تواتر بلند کردن (F)', `${F} بار/دقیقه`);
    recordUsed('nioshDurationCategory', 'طبقه مدت مواجهه', inputs.nioshDurationCategory);
    recordUsed('couplingQuality', 'کیفیت گرفتن بار (CM)', inputs.couplingQuality);

    // Exact NIOSH 1993 Multipliers
    const HM = H <= 25 ? 1.0 : H <= 63 ? Number((25 / H).toFixed(3)) : 0;
    const VM = V >= 0 && V <= 175 ? Number(Math.max(0, 1 - 0.003 * Math.abs(V - 75)).toFixed(3)) : 0;
    const DM = D < 25 ? 1.0 : D <= 175 ? Number((0.82 + 4.5 / D).toFixed(3)) : 0;
    const AM = A >= 0 && A <= 135 ? Number(Math.max(0, 1 - 0.0032 * A).toFixed(3)) : 0;

    // Official FM table lookup
    let FM = 0;
    if (F <= 15) {
      const row = NIOSH_FM_TABLE.find(r => F <= r.maxFreq) || NIOSH_FM_TABLE[NIOSH_FM_TABLE.length - 1];
      const isHighV = V >= 75;
      if (inputs.nioshDurationCategory === 'short_le_1h') FM = isHighV ? row.shortHighV : row.shortLowV;
      else if (inputs.nioshDurationCategory === 'moderate_1_2h') FM = isHighV ? row.modHighV : row.modLowV;
      else FM = isHighV ? row.longHighV : row.longLowV;
    }

    // Official CM table lookup
    const CM =
      inputs.couplingQuality === 'good'
        ? 1.0
        : inputs.couplingQuality === 'fair'
        ? V < 75
          ? 0.95
          : 1.0
        : 0.9;

    const RWL = Number((23 * HM * VM * DM * AM * FM * CM).toFixed(2));

    ruleTraceSteps.push(`LC = 23 kg | HM = ${HM} | VM = ${VM} | DM = ${DM} | AM = ${AM} | FM = ${FM} | CM = ${CM}`);
    ruleTraceSteps.push(`RWL = 23 × ${HM} × ${VM} × ${DM} × ${AM} × ${FM} × ${CM} = ${RWL} kg`);

    if (RWL <= 0) {
      const zeroFactors: string[] = [];
      if (HM === 0) zeroFactors.push('فاصله افقی H > 63 cm');
      if (VM === 0) zeroFactors.push('ارتفاع عمودی V خارج از 0–175 cm');
      if (DM === 0) zeroFactors.push('مسافت عمودی D > 175 cm');
      if (AM === 0) zeroFactors.push('زاویه عدم تقارن A > 135°');
      if (FM === 0) zeroFactors.push('تواتر F فراتر از حد جدول NIOSH برای مدت و ارتفاع انتخابی');

      ruleTraceSteps.push(`به دلیل صفر شدن ضریب (${zeroFactors.join('، ')}) مقدار RWL = 0 kg و وظیفه خارج از محدوده ایمن/محاسبه‌پذیر NIOSH است.`);

      return {
        methodCode,
        methodVersion,
        state: 'not_calculable',
        stateLabelFa: 'خارج از محدوده مجاز NIOSH (RWL = 0 — نیازمند بازطراحی فوری)',
        finalScore: 'RWL = 0 kg',
        scoreScaleLabel: 'خارج از حد مجاز',
        actionLevelCode: 'خارج از حد',
        actionLevelLabelFa: `پارامتر خارج از محدوده ایمن NIOSH (${zeroFactors.join('، ')}) — بلند کردن دستی مجاز نیست و باید بازطراحی مهندسی شود.`,
        riskTier: 'very_high',
        usedInputs,
        missingInputs,
        ruleTraceSteps,
        intermediateValues: { HM, VM, DM, AM, FM, CM, 'RWL (kg)': 0 },
        bodyRegions: baseBodyRegions.map(r =>
          r.regionKey === 'trunk_low_back'
            ? {
                ...r,
                assessed: true,
                riskTier: 'very_high',
                scoreLabel: 'RWL = 0 kg',
                explanationFa: 'فشار بیومکانیکی کمر خارج از محدوده قابل محاسبه NIOSH (Waters et al., 1993)'
              }
            : r
        ),
        temporalMetrics,
        limitations,
        compatibilityWarnings: compat.warnings,
        calculatedAt: nowStr,
        evaluatorName,
        approvalStatus,
        approvedBy,
        approvedAt,
        nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
      };
    }

    const LI = Number((loadKg / RWL).toFixed(2));
    ruleTraceSteps.push(`شاخص بلند کردن بار (LI) = وزن واقعی (${loadKg} kg) ÷ RWL (${RWL} kg) = ${LI}`);

    const riskTier: ErgoRiskTier = LI <= 1.0 ? 'low' : LI <= 2.0 ? 'medium' : LI < 3.0 ? 'high' : 'very_high';
    const actionLevelCode = LI <= 1.0 ? 'LI ≤ 1.0' : LI <= 3.0 ? '1.0 < LI ≤ 3.0' : 'LI > 3.0';
    const actionLevelLabelFa =
      LI <= 1.0
        ? 'قابل قبول برای اکثریت جمعیت سالم شاغل (LI ≤ 1.0)'
        : LI <= 2.0
        ? 'افزایش متوسط ریسک کمردرد شغلی — توصیه به بازطراحی ایستگاه کار (1.0 < LI ≤ 2.0)'
        : LI <= 3.0
        ? 'ریسک بالا برای بخش قابل توجهی از شاغلان — نیازمند مداخله مهندسی (2.0 < LI ≤ 3.0)'
        : 'ریسک بسیار بالا — نیازمند بازطراحی فوری، کاهش وزن بار یا استفاده از تجهیزات کمک‌مکانیکی (LI > 3.0)';

    const hasEstimated = usedInputs.some(u => u.provenance === 'estimated');
    if (hasEstimated) {
      limitations.unshift('حداقل یکی از پارامترهای هندسی/زمانی «تخمینی» است؛ مقدار RWL و LI تخمینی تلقی شده و نیازمند اندازه‌گیری دقیق است.');
    }

    const bodyRegions = baseBodyRegions.map(r => {
      if (r.regionKey === 'trunk_low_back') {
        return {
          ...r,
          assessed: true,
          riskTier,
          scoreLabel: `LI = ${LI} (RWL = ${RWL} kg)`,
          explanationFa: 'معادله بازنگری‌شده NIOSH به‌طور اصلی بارگذاری مهره L5/S1 کمر را ارزیابی می‌کند.'
        };
      }
      return r;
    });

    return {
      methodCode,
      methodVersion,
      state: hasEstimated ? 'estimated' : 'valid',
      stateLabelFa: hasEstimated ? 'تخمینی (نیازمند تأیید اندازه‌گیری)' : 'محاسبه معتبر (معادله رسمی NIOSH 1993)',
      finalScore: LI,
      scoreScaleLabel: `LI (RWL = ${RWL} kg)`,
      actionLevelCode,
      actionLevelLabelFa,
      riskTier,
      usedInputs,
      missingInputs,
      ruleTraceSteps,
      intermediateValues: {
        HM,
        VM,
        DM,
        AM,
        FM,
        CM,
        'RWL (kg)': RWL,
        'شاخص LI': LI
      },
      bodyRegions,
      temporalMetrics,
      limitations,
      compatibilityWarnings: compat.warnings,
      calculatedAt: nowStr,
      evaluatorName,
      approvalStatus,
      approvedBy,
      approvedAt,
      nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
    };
  }

  // --------------------------------------------------------------------------
  // METHOD 4: OWAS (Karhu et al., 1977 / FIOH 1992)
  // --------------------------------------------------------------------------
  if (methodCode === 'OWAS') {
    const missingAny =
      !inputs.owasBackCode ||
      !inputs.owasArmsCode ||
      !inputs.owasLegsCode ||
      !inputs.owasLoadCode ||
      isFieldUnavailable(inputs, 'owasBackCode') ||
      isFieldUnavailable(inputs, 'owasArmsCode') ||
      isFieldUnavailable(inputs, 'owasLegsCode') ||
      isFieldUnavailable(inputs, 'owasLoadCode');

    if (!inputs.owasBackCode || isFieldUnavailable(inputs, 'owasBackCode')) recordMissing('owasBackCode', 'کد کمر (۱–۴)', 'ثبت نشده');
    if (!inputs.owasArmsCode || isFieldUnavailable(inputs, 'owasArmsCode')) recordMissing('owasArmsCode', 'کد بازوها (۱–۳)', 'ثبت نشده');
    if (!inputs.owasLegsCode || isFieldUnavailable(inputs, 'owasLegsCode')) recordMissing('owasLegsCode', 'کد پاها (۱–۷)', 'ثبت نشده');
    if (!inputs.owasLoadCode || isFieldUnavailable(inputs, 'owasLoadCode')) recordMissing('owasLoadCode', 'کد وزن بار (۱–۳)', 'ثبت نشده');

    if (missingAny) {
      return {
        methodCode,
        methodVersion,
        state: 'needs_data',
        stateLabelFa: 'نیازمند تکمیل اطلاعات (کد ۴ رقمی OWAS ناقص است)',
        finalScore: null,
        actionLevelCode: null,
        actionLevelLabelFa: 'هر چهار کد کمر، بازوها، پاها و بار باید برای تعیین طبقه اقدام OWAS ثبت شوند.',
        riskTier: 'unassessed',
        usedInputs,
        missingInputs,
        ruleTraceSteps: ['کد ۴ رقمی OWAS کامل نیست؛ از تولید طبقه اقدام خودداری شد.'],
        bodyRegions: baseBodyRegions,
        temporalMetrics,
        limitations,
        compatibilityWarnings: compat.warnings,
        calculatedAt: nowStr,
        evaluatorName,
        approvalStatus,
        approvedBy,
        approvedAt,
        nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
      };
    }

    const b = inputs.owasBackCode!;
    const a = inputs.owasArmsCode!;
    const l = inputs.owasLegsCode!;
    const w = inputs.owasLoadCode!;

    recordUsed('owasBackCode', 'کد کمر OWAS', `کد ${b}`);
    recordUsed('owasArmsCode', 'کد بازوها OWAS', `کد ${a}`);
    recordUsed('owasLegsCode', 'کد پاها OWAS', `کد ${l}`);
    recordUsed('owasLoadCode', 'کد بار/نیرو OWAS', `کد ${w}`);

    const ac = OWAS_ACTION_MATRIX[b - 1][a - 1][l - 1][w - 1];
    const postureCode = `${b}${a}${l}${w}`;

    const actionLevelLabelFa =
      ac === 1
        ? 'طبقه اقدام ۱ (AC 1): وضعیت طبیعی؛ نیازی به اقدام اصلاحی نیست'
        : ac === 2
        ? 'طبقه اقدام ۲ (AC 2): وضعیت با اثر مضر احتمالی؛ اصلاح در آینده نزدیک برنامه‌ریزی شود'
        : ac === 3
        ? 'طبقه اقدام ۳ (AC 3): وضعیت با اثر مضر واضح؛ اصلاح در اسرع وقت اجرا شود'
        : 'طبقه اقدام ۴ (AC 4): وضعیت با اثر بسیار مضر؛ اقدام اصلاحی فوری ضروری است';

    const riskTier: ErgoRiskTier = ac === 1 ? 'low' : ac === 2 ? 'medium' : ac === 3 ? 'high' : 'very_high';
    const hasEstimated = usedInputs.some(u => u.provenance === 'estimated');

    ruleTraceSteps.push(`کد ۴ رقمی OWAS: [${b}-${a}-${l}-${w}]`);
    ruleTraceSteps.push(`استخراج از ماتریس رسمی OWAS (Karhu et al., 1977 / FIOH 1992) ← طبقه اقدام = AC ${ac}`);

    const bodyRegions = baseBodyRegions.map(r => {
      if (r.regionKey === 'trunk_low_back') {
        const t: ErgoRiskTier = b === 1 ? 'low' : b === 2 || b === 3 ? 'high' : 'very_high';
        return { ...r, assessed: true, riskTier: t, scoreLabel: `کد کمر ${b}/۴`, explanationFa: `کد وضعیت کمر در روش OWAS` };
      }
      if (r.regionKey === 'left_shoulder' || r.regionKey === 'right_shoulder') {
        const t: ErgoRiskTier = a === 1 ? 'low' : a === 2 ? 'medium' : 'high';
        return { ...r, assessed: true, riskTier: t, scoreLabel: `کد بازو ${a}/۳`, explanationFa: `وضعیت قرارگیری بازوها نسبت به سطح شانه در OWAS` };
      }
      if (r.regionKey === 'knee' || r.regionKey === 'thigh') {
        const t: ErgoRiskTier = l <= 2 || l === 7 ? 'low' : l === 3 ? 'medium' : l === 6 ? 'high' : 'very_high';
        return { ...r, assessed: true, riskTier: t, scoreLabel: `کد پا ${l}/۷`, explanationFa: `وضعیت پاها و زانوها در روش OWAS` };
      }
      return r;
    });

    return {
      methodCode,
      methodVersion,
      state: hasEstimated ? 'estimated' : 'valid',
      stateLabelFa: hasEstimated ? 'تخمینی (نیازمند تأیید مشاهده/اندازه‌گیری)' : 'محاسبه معتبر (جدول رسمی OWAS)',
      finalScore: `AC ${ac}`,
      scoreScaleLabel: `کد ${postureCode}`,
      actionLevelCode: ac,
      actionLevelLabelFa,
      riskTier,
      usedInputs,
      missingInputs,
      ruleTraceSteps,
      intermediateValues: {
        'کد ۴ رقمی': postureCode,
        'طبقه اقدام OWAS': `AC ${ac}`
      },
      bodyRegions,
      temporalMetrics,
      limitations,
      compatibilityWarnings: compat.warnings,
      calculatedAt: nowStr,
      evaluatorName,
      approvalStatus,
      approvedBy,
      approvedAt,
      nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
    };
  }

  // --------------------------------------------------------------------------
  // METHOD 5: WERA (Rahman, Rani & Rohani, 2011) — 9 Physical Risk Items (18–54)
  // --------------------------------------------------------------------------
  if (methodCode === 'WERA') {
    const levelLabel = (v: 1 | 2 | 3) => (v === 1 ? 'کم (۱)' : v === 2 ? 'متوسط (۲)' : 'زیاد (۳)');
    const reqLevel = (key: keyof ErgoMethodInputs, label: string): 1 | 2 | 3 | null => {
      const val = inputs[key];
      if ((val !== 1 && val !== 2 && val !== 3) || isFieldUnavailable(inputs, String(key))) {
        recordMissing(String(key), label, isFieldUnavailable(inputs, String(key)) ? 'ناموجود' : 'سطح انتخاب نشده است');
        return null;
      }
      return val;
    };

    const shP = reqLevel('weraShoulderPosture', 'شانه — پوسچر (WERA)');
    const shR = reqLevel('weraShoulderRepetition', 'شانه — تکرار حرکت (WERA)');
    const wrP = reqLevel('weraWristPosture', 'مچ دست — پوسچر (WERA)');
    const wrR = reqLevel('weraWristRepetition', 'مچ دست — تکرار حرکت (WERA)');
    const bkP = reqLevel('weraBackPosture', 'کمر — پوسچر (WERA)');
    const bkR = reqLevel('weraBackRepetition', 'کمر — تکرار حرکت (WERA)');
    const nkP = reqLevel('weraNeckPosture', 'گردن — پوسچر (WERA)');
    const nkR = reqLevel('weraNeckRepetition', 'گردن — تکرار حرکت (WERA)');
    const lgP = reqLevel('weraLegPosture', 'پاها — پوسچر (WERA)');
    const lgD = reqLevel('weraLegDuration', 'پاها — مدت حفظ وضعیت (WERA)');
    const frL = reqLevel('weraForceLoad', 'نیرو — طبقه وزن بار (WERA)');
    const frP = reqLevel('weraForcePosture', 'نیرو — پوسچر تنه (WERA)');
    const vbD = reqLevel('weraVibrationDuration', 'ارتعاش — مدت مواجهه (WERA)');
    const vbP = reqLevel('weraVibrationPosture', 'ارتعاش — پوسچر (WERA)');
    const csL = reqLevel('weraContactStressLevel', 'فشار تماسی — شدت تماس/ابزار (WERA)');
    const csP = reqLevel('weraContactStressPosture', 'فشار تماسی — پوسچر (WERA)');

    const tdVal = inputs.weraTaskDurationScore;
    const tdValid = (tdVal === 2 || tdVal === 4 || tdVal === 6) && !isFieldUnavailable(inputs, 'weraTaskDurationScore');
    if (!tdValid) {
      recordMissing(
        'weraTaskDurationScore',
        'مدت کل وظیفه در روز (WERA)',
        isFieldUnavailable(inputs, 'weraTaskDurationScore') ? 'ناموجود' : 'انتخاب نشده است'
      );
    }

    if (
      !shP || !shR || !wrP || !wrR || !bkP || !bkR || !nkP || !nkR ||
      !lgP || !lgD || !frL || !frP || !vbD || !vbP || !csL || !csP || !tdValid
    ) {
      return {
        methodCode,
        methodVersion,
        state: 'needs_data',
        stateLabelFa: 'نیازمند تکمیل اطلاعات (هر ۹ فاکتور WERA باید کامل باشد)',
        finalScore: null,
        actionLevelCode: null,
        actionLevelLabelFa: 'برای محاسبه امتیاز نهایی WERA (بازه ۱۸ تا ۵۴)، تکمیل هر ۹ فاکتور فیزیکی الزامی است.',
        riskTier: 'unassessed',
        usedInputs,
        missingInputs,
        ruleTraceSteps: ['محاسبه WERA به دلیل نقص در ورودی‌های ۹گانه متوقف شد تا امتیاز ساختگی تولید نشود.'],
        bodyRegions: baseBodyRegions,
        temporalMetrics,
        limitations,
        compatibilityWarnings: compat.warnings,
        calculatedAt: nowStr,
        evaluatorName,
        approvalStatus,
        approvedBy,
        approvedAt,
        nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
      };
    }

    // Record used inputs with provenance
    recordUsed('weraShoulderPosture', 'شانه (پوسچر / تکرار)', `${levelLabel(shP)} × ${levelLabel(shR)}`);
    recordUsed('weraWristPosture', 'مچ دست (پوسچر / تکرار)', `${levelLabel(wrP)} × ${levelLabel(wrR)}`);
    recordUsed('weraBackPosture', 'کمر (پوسچر / تکرار)', `${levelLabel(bkP)} × ${levelLabel(bkR)}`);
    recordUsed('weraNeckPosture', 'گردن (پوسچر / تکرار)', `${levelLabel(nkP)} × ${levelLabel(nkR)}`);
    recordUsed('weraLegPosture', 'پاها (پوسچر / مدت)', `${levelLabel(lgP)} × ${levelLabel(lgD)}`);
    recordUsed('weraForceLoad', 'نیروی اعمالی (بار / پوسچر)', `${levelLabel(frL)} × ${levelLabel(frP)}`);
    recordUsed('weraVibrationDuration', 'ارتعاش ابزار (مدت / پوسچر)', `${levelLabel(vbD)} × ${levelLabel(vbP)}`);
    recordUsed('weraContactStressLevel', 'فشار تماسی (شدت / پوسچر)', `${levelLabel(csL)} × ${levelLabel(csP)}`);
    recordUsed(
      'weraTaskDurationScore',
      'مدت وظیفه در روز',
      tdVal === 2 ? 'کمتر از ۲ ساعت (امتیاز ۲)' : tdVal === 4 ? '۲ تا ۴ ساعت (امتیاز ۴)' : 'بیش از ۴ ساعت (امتیاز ۶)'
    );

    // Check secondary provenance keys too so estimated inputs are always flagged
    const allWeraKeys = [
      'weraShoulderPosture', 'weraShoulderRepetition',
      'weraWristPosture', 'weraWristRepetition',
      'weraBackPosture', 'weraBackRepetition',
      'weraNeckPosture', 'weraNeckRepetition',
      'weraLegPosture', 'weraLegDuration',
      'weraForceLoad', 'weraForcePosture',
      'weraVibrationDuration', 'weraVibrationPosture',
      'weraContactStressLevel', 'weraContactStressPosture',
      'weraTaskDurationScore'
    ];
    const hasEstimated = allWeraKeys.some(k => getFieldProvenance(inputs, k) === 'estimated');
    if (hasEstimated) {
      limitations.unshift('حداقل یکی از فاکتورهای WERA با منشأ «تخمینی» ثبت شده است؛ نتیجه تخمینی تلقی می‌شود و نیازمند تأیید مشاهده دقیق است.');
    }

    // Official WERA 3x3 Matrix Lookup for Items 1–8 (Range 2..6 each)
    const shoulderScore = WERA_MATRIX_3X3[shP - 1][shR - 1];
    const wristScore = WERA_MATRIX_3X3[wrP - 1][wrR - 1];
    const backScore = WERA_MATRIX_3X3[bkP - 1][bkR - 1];
    const neckScore = WERA_MATRIX_3X3[nkP - 1][nkR - 1];
    const legScore = WERA_MATRIX_3X3[lgP - 1][lgD - 1];
    const forceScore = WERA_MATRIX_3X3[frL - 1][frP - 1];
    const vibrationScore = WERA_MATRIX_3X3[vbD - 1][vbP - 1];
    const contactScore = WERA_MATRIX_3X3[csL - 1][csP - 1];
    const taskDurationScore = tdVal!;

    const finalScore =
      shoulderScore +
      wristScore +
      backScore +
      neckScore +
      legScore +
      forceScore +
      vibrationScore +
      contactScore +
      taskDurationScore;

    ruleTraceSteps.push(
      `ماتریس ۳×۳ WERA (Rahman et al., 2011): شانه=${shoulderScore}، مچ=${wristScore}، کمر=${backScore}، گردن=${neckScore}، پاها=${legScore}`
    );
    ruleTraceSteps.push(
      `فاکتورهای عمومی WERA: نیرو=${forceScore}، ارتعاش=${vibrationScore}، فشار تماسی=${contactScore}، مدت وظیفه=${taskDurationScore}`
    );
    ruleTraceSteps.push(`مجموع امتیاز نهایی WERA = ${finalScore} از ۵۴ (دامنه رسمی ۱۸ تا ۵۴)`);

    const levelDef =
      finalScore <= 27
        ? WERA_ACTION_LEVELS[0]
        : finalScore <= 44
        ? WERA_ACTION_LEVELS[1]
        : WERA_ACTION_LEVELS[2];

    const itemTier = (s: number): ErgoRiskTier => (s <= 2 ? 'low' : s <= 4 ? 'medium' : s === 5 ? 'high' : 'very_high');
    const side = inputs.assessedSide || 'both';
    const assessLeft = side === 'left' || side === 'both';
    const assessRight = side === 'right' || side === 'both';

    const bodyRegions = baseBodyRegions.map(r => {
      if (r.regionKey === 'neck') {
        return {
          ...r,
          assessed: true,
          riskTier: itemTier(neckScore),
          scoreLabel: `امتیاز ${neckScore}/۶`,
          explanationFa: 'امتیاز ترکیبی پوسچر × تکرار گردن در ماتریس WERA (بازه ۲ تا ۶)'
        };
      }
      if ((r.regionKey === 'left_shoulder' && assessLeft) || (r.regionKey === 'right_shoulder' && assessRight)) {
        return {
          ...r,
          assessed: true,
          riskTier: itemTier(shoulderScore),
          scoreLabel: `امتیاز ${shoulderScore}/۶`,
          explanationFa: 'امتیاز ترکیبی پوسچر × تکرار شانه در ماتریس WERA (بازه ۲ تا ۶)'
        };
      }
      if ((r.regionKey === 'left_wrist' && assessLeft) || (r.regionKey === 'right_wrist' && assessRight)) {
        return {
          ...r,
          assessed: true,
          riskTier: itemTier(wristScore),
          scoreLabel: `امتیاز ${wristScore}/۶`,
          explanationFa: 'امتیاز ترکیبی پوسچر × تکرار مچ دست در ماتریس WERA (بازه ۲ تا ۶)'
        };
      }
      if (r.regionKey === 'trunk_low_back') {
        const worstBack = Math.max(backScore, forceScore);
        return {
          ...r,
          assessed: true,
          riskTier: itemTier(worstBack),
          scoreLabel: `کمر ${backScore}/۶ | نیرو ${forceScore}/۶`,
          explanationFa: 'امتیاز پوسچر/تکرار کمر و بارگذاری نیروی اعمالی در WERA'
        };
      }
      if (r.regionKey === 'thigh' || r.regionKey === 'knee') {
        return {
          ...r,
          assessed: true,
          riskTier: itemTier(legScore),
          scoreLabel: `امتیاز ${legScore}/۶`,
          explanationFa: 'امتیاز ترکیبی پوسچر × مدت وضعیت پاها در ماتریس WERA (بازه ۲ تا ۶)'
        };
      }
      return r;
    });

    return {
      methodCode,
      methodVersion,
      state: hasEstimated ? 'estimated' : 'valid',
      stateLabelFa: hasEstimated
        ? 'تخمینی (نیازمند تأیید مشاهده دقیق)'
        : 'محاسبه معتبر (ماتریس رسمی WERA 2011)',
      finalScore,
      scoreScaleLabel: 'از ۵۴ (بازه ۱۸–۵۴)',
      actionLevelCode: levelDef.levelCode,
      actionLevelLabelFa: levelDef.labelFa,
      riskTier: levelDef.riskTier,
      usedInputs,
      missingInputs,
      ruleTraceSteps,
      intermediateValues: {
        'شانه': shoulderScore,
        'مچ دست': wristScore,
        'کمر': backScore,
        'گردن': neckScore,
        'پاها': legScore,
        'نیرو (Forceful)': forceScore,
        'ارتعاش (Vibration)': vibrationScore,
        'فشار تماسی': contactScore,
        'مدت وظیفه': taskDurationScore,
        'امتیاز کل WERA': finalScore
      },
      bodyRegions,
      temporalMetrics,
      limitations,
      compatibilityWarnings: compat.warnings,
      calculatedAt: nowStr,
      evaluatorName,
      approvalStatus,
      approvedBy,
      approvedAt,
      nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
    };
  }

  // Fallback for any unexpected method code
  return {
    methodCode,
    methodVersion,
    state: 'unconfigured',
    stateLabelFa: 'پیکربندی نشده',
    finalScore: null,
    actionLevelCode: null,
    riskTier: 'unassessed',
    usedInputs,
    missingInputs,
    ruleTraceSteps: ['روش انتخاب‌شده موتور محاسباتی اعتبارسنجی‌شده ندارد.'],
    bodyRegions: baseBodyRegions,
    temporalMetrics,
    limitations,
    compatibilityWarnings: compat.warnings,
    calculatedAt: nowStr,
    evaluatorName,
    approvalStatus,
    approvedBy,
    approvedAt,
    nonMedicalDisclaimerFa: NON_MEDICAL_DISCLAIMER_FA
  };
}

// ----------------------------------------------------------------------------
// 6. Non-Definitive Hierarchy-of-Controls Suggestions Engine (with Rationale)
// ----------------------------------------------------------------------------

export function generateNonDefinitiveSuggestions(
  record: Pick<ErgoAssessmentRecord, 'methodCode' | 'exposureTypes' | 'inputs' | 'result'>
): ErgoAISuggestion[] {
  const suggestions: ErgoAISuggestion[] = [];
  const { inputs, exposureTypes, result } = record;
  let seq = 1;

  const pushSugg = (
    controlHierarchy: ErgoControlHierarchy,
    proposedAction: string,
    rationaleFa: string,
    bodyRegion?: ErgoBodyRegionKey
  ) => {
    suggestions.push({
      id: `esug_${Date.now()}_${seq++}`,
      bodyRegion,
      controlHierarchy,
      proposedAction,
      rationaleFa,
      decision: 'pending'
    });
  };

  if (exposureTypes.includes('lifting_lowering') || record.methodCode === 'NIOSH') {
    if ((inputs.actualLoadKg || 0) >= 15 || (record.methodCode === 'NIOSH' && Number(result.finalScore) > 1)) {
      pushSugg(
        'elimination',
        'حذف بلند کردن دستی بار از طریق تجهیز ایستگاه به جرثقیل بازویی سبک، بالابر خلأیی یا خط نقاله غلتکی',
        `وزن بار ثبت‌شده (${inputs.actualLoadKg ?? 'نامشخص'} کیلوگرم) یا شاخص بلند کردن بار فراتر از محدوده کم‌ریسک است؛ اولویت اول در سلسله‌مراتب کنترل، حذف بارگذاری دستی کمر است.`,
        'trunk_low_back'
      );
      pushSugg(
        'substitution',
        'تقسیم بسته‌بندی‌ها به واحدهای سبک‌تر یا جایگزینی ظروف سنگین با جعبه‌های دارای دستگیره استاندارد',
        'کاهش جرم هر واحد بار و بهبود کیفیت گرفتن بار (Coupling) به‌طور مستقیم نیروی فشاری مهره L5/S1 را کاهش می‌دهد.',
        'trunk_low_back'
      );
    }
    if ((inputs.nioshHorizontalCm || 0) > 35 || (inputs.nioshAsymmetryDeg || 0) > 15) {
      pushSugg(
        'engineering',
        'نصب میز بالابر هیدرولیکی خودتراز با صفحه چرخان و نزدیک‌کردن محل برداشت بار به بدن (کاهش H به زیر ۳۰ سانتی‌متر و حذف چرخش تنه)',
        `فاصله افقی زیاد (${inputs.nioshHorizontalCm ?? '—'} cm) یا زاویه عدم تقارن (${inputs.nioshAsymmetryDeg ?? '—'}°) عامل اصلی افت ضرایب HM و AM است.`,
        'trunk_low_back'
      );
    }
  }

  if (inputs.trunkCategory === '20_60' || inputs.trunkCategory === 'gt_60' || inputs.owasBackCode === 2 || inputs.owasBackCode === 4) {
    pushSugg(
      'engineering',
      'اصلاح ارتفاع سطح کار به محدوده بین آرنج تا میانه ران و حذف موانع جلوی پای اپراتور جهت حذف خمش تنه',
      'خمش قابل توجه تنه (بیش از ۲۰ درجه) و/یا چرخش ستون فقرات به‌عنوان عامل اصلی افزایش امتیاز کمر در ارزیابی شناسایی شده است.',
      'trunk_low_back'
    );
  }

  if (exposureTypes.includes('overhead_work') || inputs.upperArmCategory === 'gt_90' || inputs.owasArmsCode === 3) {
    pushSugg(
      'engineering',
      'تأمین سکوی کار قابل تنظیم یا بالانسر ابزار برای پایین‌آوردن نقطه کار به زیر سطح شانه',
      'کار با بازوهای بالاتر از ۹۰ درجه یا بالای سطح شانه باعث بارگذاری شدید تاندون‌های شانه می‌شود؛ اصلاح ارتفاع کار اولویت مهندسی دارد.',
      'right_shoulder'
    );
  }

  if (exposureTypes.includes('upper_limb_repetitive') || inputs.wristCategory === 'gt_15' || inputs.wristDeviatedOrTwisted) {
    pushSugg(
      'engineering',
      'استفاده از ابزار برقی/پنوماتیکی با دسته زاویه‌دار ارگونومیک و نصب تکیه‌گاه ساعد برای حفظ مچ در وضعیت خنثی',
      'خمش/انحراف مچ همراه با حرکات تکراری اندام فوقانی ریسک اختلالات مچ و ساعد را بالا می‌برد.',
      'right_wrist'
    );
  }

  if (inputs.neckCategory === 'gt_20' || inputs.neckCategory === 'extension') {
    pushSugg(
      'engineering',
      'تنظیم زاویه دید، نصب پایه قابل تنظیم قطعه/نمایشگر و بهبود روشنایی موضعی برای حفظ گردن در زاویه ۰ تا ۲۰ درجه',
      'خمش بیش از ۲۰ درجه یا اکستنشن گردن در ارزیابی ثبت شده و اصلاح چیدمان بصری ایستگاه کار ضروری است.',
      'neck'
    );
  }

  if (exposureTypes.includes('pushing_pulling')) {
    pushSugg(
      'engineering',
      'بهسازی سطح کف سالن، تعویض چرخ‌های ترولی با نمونه بلبرینگی بزرگ‌تر و تنظیم ارتفاع دستگیره در ارتفاع آرنج تا سینه',
      'کاهش اصطکاک غلتشی و اصلاح ارتفاع دسته، نیروی اولیه و پایدار هل‌دادن/کشیدن را به‌طور محسوس کاهش می‌دهد.',
      'trunk_low_back'
    );
  }

  if (record.methodCode === 'WERA' && (inputs.weraVibrationDuration || 0) >= 2) {
    pushSugg(
      'engineering',
      'جایگزینی ابزارهای دستی پرارتعاش با مدل‌های کم‌ارتعاش دارای دسته میراگر و تنظیم نگهداری پیشگیرانه ابزار',
      'در ارزیابی WERA مواجهه با ارتعاش ابزار در سطح متوسط یا بالا ثبت شده است؛ کنترل مهندسی در منبع اولویت دارد.',
      'right_wrist'
    );
  }

  if (record.methodCode === 'WERA' && (inputs.weraContactStressLevel || 0) >= 2) {
    pushSugg(
      'engineering',
      'پوشش‌دهی لبه‌های تیز میز کار و تجهیز دسته‌های ابزار به روکش نرم و متناسب با ابعاد کف دست جهت حذف فشار تماسی',
      'فشار تماسی موضعی روی کف دست/ساعد در روش WERA عامل تشدید اختلالات اندام فوقانی شناسایی شده است.',
      'right_wrist'
    );
  }

  // Always add complementary administrative control with explicit caveat
  pushSugg(
    'administrative',
    'تنظیم برنامه چرخش شغلی بین وظایف با الگوی بارگذاری متفاوت و درج استراحت‌های کوتاه بازیابی (به‌عنوان مکمل کنترل مهندسی، نه جایگزین آن)',
    'کاهش مدت مواجهه پیوسته به بازیابی عضلانی کمک می‌کند؛ اما طبق اصول ارگونومی، کنترل اداری و آموزش جایگزین اصلاح طراحی نامناسب کار نیست.'
  );

  return suggestions;
}

// ----------------------------------------------------------------------------
// 7. Seed Realistic Industrial Records (Including Validated, Before/After,
//    Needs-Data & Unconfigured ISO Example)
// ----------------------------------------------------------------------------

export function createSeedErgoActivities(company: Company): ErgoActivityCatalogItem[] {
  return [
    {
      id: `eact_${company.id}_1`,
      companyId: company.id,
      code: 'ACT-ERG-01',
      jobTitle: 'تکنسین خط نورد مفتول',
      activityName: 'تنظیم و تعویض غلطک‌های راهنما',
      siteName: company.city || 'سایت اصلی تولید',
      departmentName: 'سالن نورد سنگین',
      workstationLocation: 'ایستگاه غلطک‌چینی خط ۲',
      taskDescription: 'خم شدن به جلو برای تنظیم محور غلطک، اعمال نیروی کششی با آچار دستی و کنترل هم‌راستایی.',
      exposureTypes: ['awkward_posture', 'lifting_lowering'],
      equipmentAndTools: ['آچار گشتاور دستی', 'غلطک راهنما (۱۸ کیلوگرم)'],
      exposedWorkersCount: 8,
      shiftDurationHours: 8,
      recommendedMethods: ['REBA', 'OWAS'],
      createdAt: '1404/11/10'
    },
    {
      id: `eact_${company.id}_2`,
      companyId: company.id,
      code: 'ACT-ERG-02',
      jobTitle: 'اپراتور بسته‌بندی و پالت‌چینی',
      activityName: 'بلند کردن کارتن‌های قطعات از نوار نقاله روی پالت',
      siteName: company.city || 'سایت اصلی تولید',
      departmentName: 'انبار و بسته‌بندی نهایی',
      workstationLocation: 'خط بسته‌بندی B',
      taskDescription: 'برداشتن کارتن‌های ۱۸ کیلوگرمی با دو دست از ارتفاع ۵۵ سانتی‌متری و چیدمان روی پالت با چرخش ۴۰ درجه تنه.',
      exposureTypes: ['lifting_lowering'],
      equipmentAndTools: ['نوار نقاله خروجی', 'پالت چوبی استاندارد'],
      exposedWorkersCount: 12,
      shiftDurationHours: 8,
      recommendedMethods: ['NIOSH', 'REBA'],
      createdAt: '1404/11/15'
    },
    {
      id: `eact_${company.id}_3`,
      companyId: company.id,
      code: 'ACT-ERG-03',
      jobTitle: 'اپراتور مونتاژ تابلو برق',
      activityName: 'سیم‌بندی و ترمینال‌بندی دقیق داخل تابلو',
      siteName: company.city || 'سایت اصلی تولید',
      departmentName: 'کارگاه برق و ابزار دقیق',
      workstationLocation: 'میز مونتاژ شماره ۴',
      taskDescription: 'کار تکراری مچ و انگشتان با پیچ‌گوشتی و پرس سرسیم در حالت نشسته/نیمه‌ایستاده با خمش گردن.',
      exposureTypes: ['upper_limb_repetitive', 'static_posture'],
      equipmentAndTools: ['پرس سرسیم دستی', 'پیچ‌گوشتی عایق'],
      exposedWorkersCount: 6,
      shiftDurationHours: 8,
      recommendedMethods: ['RULA', 'WERA'],
      createdAt: '1404/12/01'
    },
    {
      id: `eact_${company.id}_4`,
      companyId: company.id,
      code: 'ACT-ERG-04',
      jobTitle: 'تکنسین پرداخت و سنگ‌زنی قطعات',
      activityName: 'سنگ‌زنی و پلیش‌کاری قطعات ریخته‌گری با مینی‌فرز',
      siteName: company.city || 'سایت اصلی تولید',
      departmentName: 'کارگاه ماشین‌کاری و پرداخت',
      workstationLocation: 'ایستگاه پرداخت شماره ۳',
      taskDescription: 'نگه‌داشتن مینی‌فرز برقی با ارتعاش و فشار تماسی روی دست، همراه با خمش تنه و حرکات تکراری مچ و شانه به مدت ۳ ساعت در شیفت.',
      exposureTypes: ['upper_limb_repetitive', 'awkward_posture', 'static_posture'],
      equipmentAndTools: ['مینی‌فرز برقی صنعتی', 'گیره رومیزی'],
      exposedWorkersCount: 5,
      shiftDurationHours: 8,
      recommendedMethods: ['WERA', 'RULA'],
      createdAt: '1405/01/12'
    }
  ];
}

export function createSeedErgoAssessments(company: Company): ErgoAssessmentRecord[] {
  const methods = createDefaultErgoMethods();
  const getMethod = (c: ErgoMethodCode) => methods.find(m => m.code === c);

  // 1. Baseline REBA Assessment (High Risk — Approved & Locked, linked to Before/After Reassessment)
  const inputs1: ErgoMethodInputs = {
    trunkCategory: '20_60',
    trunkFlexionDeg: 48,
    trunkTwistedOrSideBent: true,
    neckCategory: 'gt_20',
    neckFlexionDeg: 28,
    neckTwistedOrSideBent: false,
    legsPostureReba: 'unilateral_unstable',
    kneeFlexionReba: '30_60',
    assessedSide: 'right',
    upperArmCategory: '45_90',
    upperArmFlexionDeg: 65,
    shoulderRaised: true,
    upperArmAbducted: false,
    armSupported: false,
    lowerArmCategory: '60_100',
    wristCategory: 'gt_15',
    wristDeviatedOrTwisted: true,
    actualLoadKg: 18,
    forceType: 'static_or_repetitive',
    couplingQuality: 'poor',
    rebaStaticOver1Min: true,
    rebaRepetitiveOver4PerMin: false,
    rebaRapidPostureChange: false,
    totalExposureMinutesPerShift: 210,
    timeInAwkwardPostureMinutes: 95,
    actionsPerHour: 14,
    sensorOrInstrumentSummary: 'گونیامتر دستی کالیبره‌شده + ترازوی صنعتی دیجیتال',
    fieldMeta: {
      trunkCategory: { provenance: 'measured', instrumentOrSensor: 'گونیامتر دستی', recordedBy: 'مهندس سمیرا کاظمی' },
      neckCategory: { provenance: 'measured', instrumentOrSensor: 'گونیامتر دستی', recordedBy: 'مهندس سمیرا کاظمی' },
      actualLoadKg: { provenance: 'measured', instrumentOrSensor: 'ترازوی صنعتی', recordedBy: 'مهندس سمیرا کاظمی' },
      couplingQuality: { provenance: 'evaluator_recorded', recordedBy: 'مهندس سمیرا کاظمی' }
    }
  };
  const result1 = calculateErgoAssessment({
    methodDef: getMethod('REBA'),
    exposureTypes: ['awkward_posture', 'lifting_lowering'],
    inputs: inputs1,
    evaluatorName: 'مهندس سمیرا کاظمی (کارشناس ارگونومی)',
    approvalStatus: 'approved',
    approvedBy: 'مدیر HSE مجتمع',
    approvedAt: '1404/11/22'
  });

  // 2. Post-Correction REBA Reassessment of #1 (Real Before/After Pair!)
  const inputs1After: ErgoMethodInputs = {
    trunkCategory: '0_20',
    trunkFlexionDeg: 14,
    trunkTwistedOrSideBent: false,
    neckCategory: '0_10',
    neckFlexionDeg: 10,
    neckTwistedOrSideBent: false,
    legsPostureReba: 'bilateral_balanced',
    kneeFlexionReba: 'lt_30',
    assessedSide: 'right',
    upperArmCategory: '20_45',
    upperArmFlexionDeg: 32,
    shoulderRaised: false,
    upperArmAbducted: false,
    armSupported: true,
    lowerArmCategory: '60_100',
    wristCategory: '0_15',
    wristDeviatedOrTwisted: false,
    actualLoadKg: 3,
    forceType: 'intermittent',
    couplingQuality: 'good',
    rebaStaticOver1Min: false,
    rebaRepetitiveOver4PerMin: false,
    rebaRapidPostureChange: false,
    totalExposureMinutesPerShift: 210,
    timeInAwkwardPostureMinutes: 15,
    actionsPerHour: 14,
    sensorOrInstrumentSummary: 'گونیامتر دستی پس از نصب سکوی هیدرولیکی و آچار بالانسرشده',
    fieldMeta: {
      trunkCategory: { provenance: 'measured', instrumentOrSensor: 'گونیامتر دستی', recordedBy: 'مهندس سمیرا کاظمی' },
      actualLoadKg: { provenance: 'measured', instrumentOrSensor: 'ترازوی صنعتی (وزن با بالانسر)', recordedBy: 'مهندس سمیرا کاظمی' }
    }
  };
  const result1After = calculateErgoAssessment({
    methodDef: getMethod('REBA'),
    exposureTypes: ['awkward_posture', 'lifting_lowering'],
    inputs: inputs1After,
    evaluatorName: 'مهندس سمیرا کاظمی (کارشناس ارگونومی)',
    approvalStatus: 'approved',
    approvedBy: 'مدیر HSE مجتمع',
    approvedAt: '1405/01/25'
  });

  // 3. Revised NIOSH Lifting Assessment (High LI — Open Action linked to CAPA)
  const inputs2: ErgoMethodInputs = {
    actualLoadKg: 18,
    nioshHorizontalCm: 44,
    nioshVerticalOriginCm: 52,
    nioshVerticalDestCm: 105,
    nioshVerticalTravelCm: 53,
    nioshAsymmetryDeg: 40,
    nioshFrequencyPerMin: 3,
    nioshDurationCategory: 'long_2_8h',
    couplingQuality: 'fair',
    nioshTwoHandedStable: true,
    totalExposureMinutesPerShift: 300,
    timeInAwkwardPostureMinutes: 180,
    actionsPerMinute: 3,
    sensorOrInstrumentSummary: 'متر لیزری، نقاله چرخش و باسکول خط بسته‌بندی',
    fieldMeta: {
      actualLoadKg: { provenance: 'measured', instrumentOrSensor: 'باسکول خط بسته‌بندی', recordedBy: 'مهندس رضا نوری' },
      nioshHorizontalCm: { provenance: 'measured', instrumentOrSensor: 'متر لیزری', recordedBy: 'مهندس رضا نوری' },
      nioshVerticalOriginCm: { provenance: 'measured', instrumentOrSensor: 'متر لیزری', recordedBy: 'مهندس رضا نوری' },
      nioshVerticalTravelCm: { provenance: 'measured', instrumentOrSensor: 'متر لیزری', recordedBy: 'مهندس رضا نوری' },
      nioshAsymmetryDeg: { provenance: 'evaluator_recorded', recordedBy: 'مهندس رضا نوری' },
      nioshFrequencyPerMin: { provenance: 'measured', instrumentOrSensor: 'کرنومتر کاری', recordedBy: 'مهندس رضا نوری' }
    }
  };
  const result2 = calculateErgoAssessment({
    methodDef: getMethod('NIOSH'),
    exposureTypes: ['lifting_lowering'],
    inputs: inputs2,
    evaluatorName: 'مهندس رضا نوری (کارشناس بهداشت حرفه‌ای)',
    approvalStatus: 'reviewed'
  });

  // 4. RULA Assessment (Upper Limb Assembly — Estimated Input Warning Demo)
  const inputs3: ErgoMethodInputs = {
    assessedSide: 'right',
    upperArmCategory: '20_45',
    shoulderRaised: false,
    upperArmAbducted: true,
    armSupported: false,
    lowerArmCategory: 'lt60_or_gt100',
    lowerArmAcrossMidlineOrOut: true,
    wristCategory: 'gt_15',
    wristDeviatedOrTwisted: true,
    wristTwistRula: 'end_range',
    neckCategory: 'gt_20',
    neckTwistedOrSideBent: false,
    trunkCategory: '0_20',
    trunkTwistedOrSideBent: false,
    legsSupportedRula: 'supported_balanced',
    muscleUseStaticOrRepetitive: true,
    actualLoadKg: 1.5,
    forceType: 'static_or_repetitive',
    totalExposureMinutesPerShift: 360,
    timeInAwkwardPostureMinutes: 240,
    actionsPerMinute: 12,
    fieldMeta: {
      upperArmCategory: { provenance: 'evaluator_recorded', recordedBy: 'مهندس سمیرا کاظمی' },
      wristCategory: { provenance: 'estimated', note: 'برآورد چشمی؛ نیازمند اندازه‌گیری دقیق‌تر در بازبینی', recordedBy: 'مهندس سمیرا کاظمی' },
      actualLoadKg: { provenance: 'measured', instrumentOrSensor: 'ترازوی آزمایشگاهی', recordedBy: 'مهندس سمیرا کاظمی' }
    }
  };
  const result3 = calculateErgoAssessment({
    methodDef: getMethod('RULA'),
    exposureTypes: ['upper_limb_repetitive', 'static_posture'],
    inputs: inputs3,
    evaluatorName: 'مهندس سمیرا کاظمی (کارشناس ارگونومی)',
    approvalStatus: 'pending'
  });

  // 5. WERA Assessment (Grinding & Vibration Task — Validated 9-Item WERA 2011)
  const inputs4: ErgoMethodInputs = {
    assessedSide: 'both',
    weraShoulderPosture: 2,
    weraShoulderRepetition: 2,
    weraWristPosture: 3,
    weraWristRepetition: 3,
    weraBackPosture: 2,
    weraBackRepetition: 2,
    weraNeckPosture: 2,
    weraNeckRepetition: 2,
    weraLegPosture: 2,
    weraLegDuration: 2,
    weraForceLoad: 2,
    weraForcePosture: 2,
    weraVibrationDuration: 2,
    weraVibrationPosture: 3,
    weraContactStressLevel: 3,
    weraContactStressPosture: 2,
    weraTaskDurationScore: 4,
    totalExposureMinutesPerShift: 180,
    timeInAwkwardPostureMinutes: 110,
    actionsPerMinute: 8,
    sensorOrInstrumentSummary: 'چک‌لیست مشاهده‌ای WERA + کرنومتر کاری + ترازوی ابزار',
    fieldMeta: {
      weraShoulderPosture: { provenance: 'evaluator_recorded', recordedBy: 'مهندس رضا نوری' },
      weraWristPosture: { provenance: 'evaluator_recorded', recordedBy: 'مهندس رضا نوری' },
      weraVibrationDuration: { provenance: 'measured', instrumentOrSensor: 'زمان‌سنجی شیفت', recordedBy: 'مهندس رضا نوری' },
      weraContactStressLevel: { provenance: 'evaluator_recorded', recordedBy: 'مهندس رضا نوری' },
      weraTaskDurationScore: { provenance: 'measured', instrumentOrSensor: 'زمان‌سنجی شیفت', recordedBy: 'مهندس رضا نوری' }
    }
  };
  const result4 = calculateErgoAssessment({
    methodDef: getMethod('WERA'),
    exposureTypes: ['upper_limb_repetitive', 'awkward_posture', 'static_posture'],
    inputs: inputs4,
    evaluatorName: 'مهندس رضا نوری (کارشناس بهداشت حرفه‌ای)',
    approvalStatus: 'reviewed'
  });

  const rec1Id = `ergv2_${company.id}_1`;
  const rec1AfterId = `ergv2_${company.id}_1_after`;
  const rec2Id = `ergv2_${company.id}_2`;
  const rec3Id = `ergv2_${company.id}_3`;
  const rec4Id = `ergv2_${company.id}_4`;

  return [
    {
      id: rec1Id,
      companyId: company.id,
      assessmentNumber: 'ERG-1404-001',
      versionNumber: 1,
      isLockedApproved: true,
      title: 'ارزیابی پوسچر تنظیم غلطک‌های راهنمای خط نورد (پیش از اصلاح)',
      organizationName: company.nameFa,
      siteName: company.city || 'سایت اصلی تولید',
      departmentName: 'سالن نورد سنگین',
      workstationLocation: 'ایستگاه غلطک‌چینی خط ۲',
      jobTitle: 'تکنسین خط نورد مفتول',
      activityName: 'تنظیم و تعویض غلطک‌های راهنما',
      taskDescription: 'خم شدن مداوم به جلو روی شفت غلطک و اعمال گشتاور دستی با آچار سنگین در وضعیت نامتعادل پا.',
      exposedEmployeeIds: ['emp_102'],
      exposedGroupDescription: '۸ نفر تکنسین خط نورد (۲ شیفت کاری)',
      equipmentAndTools: ['آچار گشتاور دستی', 'غلطک راهنما'],
      exposureTypes: ['awkward_posture', 'lifting_lowering'],
      assessmentDate: '2026-06-15',
      nextReviewDate: '2026-12-15',
      evaluatorName: 'مهندس سمیرا کاظمی (کارشناس ارگونومی)',
      teamMembers: ['مهندس رضا نوری', 'سرپرست خط نورد'],
      methodCode: 'REBA',
      workflowStage: 'approved_closed',
      inputs: inputs1,
      result: result1,
      media: [],
      systemLinks: {
        incidentIds: [],
        inspectionIds: [],
        hazardIds: [],
        permitIds: [],
        equipmentIds: [],
        capaIds: []
      },
      suggestions: [],
      correctiveActions: [
        {
          id: `eact_ca_${company.id}_1`,
          assessmentId: rec1Id,
          findingOrRiskFactor: 'خمش ۴۸ درجه تنه همراه با چرخش و اعمال نیروی ۱۸ کیلوگرمی در وضعیت نامتعادل',
          bodyRegion: 'trunk_low_back',
          activityName: 'تنظیم و تعویض غلطک‌های راهنما',
          proposedAction: 'نصب سکوی کار هیدرولیکی قابل تنظیم ارتفاع و جایگزینی آچار دستی با آچار گشتاور پنوماتیکی بالانسرشده',
          controlHierarchy: 'engineering',
          responsibleName: 'واحد تعمیرات و مهندسی تولید',
          priority: 'critical',
          dueDate: '2026-08-15',
          status: 'verified',
          executionEvidence: 'نصب سکوی هیدرولیکی و بالانسر ابزار در تاریخ ۱۴۰۵/۰۱/۱۰ انجام و مستندسازی شد.',
          effectivenessCriteria: 'کاهش امتیاز REBA از سطح ۴ به سطح ۱ (≤ ۳) در ارزیابی مجدد',
          reassessmentId: rec1AfterId,
          residualRiskSummary: `امتیاز REBA از ${result1.finalScore} به ${result1After.finalScore} کاهش یافت (اثربخشی تأیید شد).`,
          createdAt: '1404/11/20',
          createdBy: 'مهندس سمیرا کاظمی'
        }
      ],
      auditTrail: [
        {
          id: 'eaud_1',
          timestamp: '1404/11/22 10:15',
          actorName: 'مدیر HSE مجتمع',
          actorRole: 'hse_manager',
          sectionFa: 'تأیید و قفل ارزیابی',
          previousValue: 'بازبینی کارشناس',
          newValue: 'تأیید و بستن ارزیابی (نسخه ۱)',
          summaryFa: 'نتایج REBA (امتیاز رسمی) بررسی و تأیید نهایی شد؛ رکورد قفل گردید.'
        }
      ],
      createdAt: '1404/11/18',
      updatedAt: '1404/11/22'
    },
    {
      id: rec1AfterId,
      companyId: company.id,
      assessmentNumber: 'ERG-1405-002',
      versionNumber: 1,
      baselineAssessmentId: rec1Id,
      isPostCorrectionReassessment: true,
      isLockedApproved: true,
      title: 'ارزیابی مجدد پس از اصلاح ایستگاه تنظیم غلطک خط نورد',
      organizationName: company.nameFa,
      siteName: company.city || 'سایت اصلی تولید',
      departmentName: 'سالن نورد سنگین',
      workstationLocation: 'ایستگاه غلطک‌چینی خط ۲',
      jobTitle: 'تکنسین خط نورد مفتول',
      activityName: 'تنظیم و تعویض غلطک‌های راهنما',
      taskDescription: 'تنظیم غلطک با سکوی هیدرولیکی هم‌تراز آرنج و آچار پنوماتیکی بالانسرشده با وزن مؤثر ۳ کیلوگرم.',
      exposedEmployeeIds: ['emp_102'],
      exposedGroupDescription: '۸ نفر تکنسین خط نورد (۲ شیفت کاری)',
      equipmentAndTools: ['سکوی کار هیدرولیکی', 'آچار پنوماتیکی بالانسرشده'],
      exposureTypes: ['awkward_posture', 'lifting_lowering'],
      assessmentDate: '2026-09-10',
      nextReviewDate: '2027-03-10',
      evaluatorName: 'مهندس سمیرا کاظمی (کارشناس ارگونومی)',
      teamMembers: ['مهندس رضا نوری'],
      methodCode: 'REBA',
      workflowStage: 'approved_closed',
      inputs: inputs1After,
      result: result1After,
      media: [],
      systemLinks: {
        incidentIds: [],
        inspectionIds: [],
        hazardIds: [],
        permitIds: [],
        equipmentIds: [],
        capaIds: []
      },
      suggestions: [],
      correctiveActions: [],
      auditTrail: [
        {
          id: 'eaud_1b',
          timestamp: '1405/01/25 14:30',
          actorName: 'مدیر HSE مجتمع',
          actorRole: 'hse_manager',
          sectionFa: 'تأیید ارزیابی مجدد',
          summaryFa: `ارزیابی مجدد متصل به پرونده پایه ERG-1404-001 تأیید شد (REBA: ${result1.finalScore} ← ${result1After.finalScore}).`
        }
      ],
      createdAt: '1405/01/22',
      updatedAt: '1405/01/25'
    },
    {
      id: rec2Id,
      companyId: company.id,
      assessmentNumber: 'ERG-1405-003',
      versionNumber: 1,
      isLockedApproved: false,
      title: 'ارزیابی بلند کردن دستی کارتن‌های بسته‌بندی روی پالت (NIOSH)',
      organizationName: company.nameFa,
      siteName: company.city || 'سایت اصلی تولید',
      departmentName: 'انبار و بسته‌بندی نهایی',
      workstationLocation: 'خط بسته‌بندی B',
      jobTitle: 'اپراتور بسته‌بندی و پالت‌چینی',
      activityName: 'بلند کردن کارتن‌های قطعات از نوار نقاله روی پالت',
      taskDescription: 'برداشت کارتن‌های ۱۸ کیلوگرمی با فاصله افقی ۴۴ سانتی‌متر و چرخش ۴۰ درجه به سمت پالت در نرخ ۳ بار در دقیقه.',
      exposedEmployeeIds: [],
      exposedGroupDescription: '۱۲ نفر اپراتور خط بسته‌بندی',
      equipmentAndTools: ['نوار نقاله خروجی', 'پالت چوبی'],
      exposureTypes: ['lifting_lowering'],
      assessmentDate: '2026-10-02',
      nextReviewDate: '2026-11-10', // Overdue review demo
      evaluatorName: 'مهندس رضا نوری (کارشناس بهداشت حرفه‌ای)',
      teamMembers: ['سرپرست انبار'],
      methodCode: 'NIOSH',
      workflowStage: 'capa_tracking',
      inputs: inputs2,
      result: result2,
      media: [],
      systemLinks: {
        incidentIds: [],
        inspectionIds: [],
        hazardIds: [],
        permitIds: [],
        equipmentIds: [],
        capaIds: []
      },
      suggestions: generateNonDefinitiveSuggestions({
        methodCode: 'NIOSH',
        exposureTypes: ['lifting_lowering'],
        inputs: inputs2,
        result: result2
      }),
      correctiveActions: [
        {
          id: `eact_ca_${company.id}_2`,
          assessmentId: rec2Id,
          findingOrRiskFactor: `شاخص بلند کردن بار NIOSH برابر ${result2.finalScore} (بسیار بالاتر از حد ۱.۰) به‌دلیل فاصله افقی ۴۴cm و چرخش ۴۰°`,
          bodyRegion: 'trunk_low_back',
          activityName: 'بلند کردن کارتن‌های قطعات از نوار نقاله روی پالت',
          proposedAction: 'نصب میز پالت‌چین خودتراز گردان (Pallet Leveler) در انتهای نوار نقاله و کاهش وزن کارتن به ۱۲ کیلوگرم',
          controlHierarchy: 'engineering',
          responsibleName: 'سرپرست لجستیک و مهندسی صنایع',
          priority: 'critical',
          dueDate: '2026-11-05', // Overdue action demo
          status: 'in_progress',
          executionEvidence: 'استعلام خرید میز خودتراز در جریان است.',
          effectivenessCriteria: 'رسیدن شاخص LI معادله NIOSH به کمتر یا مساوی ۱.۰ در ارزیابی مجدد',
          createdAt: '1405/07/12',
          createdBy: 'مهندس رضا نوری'
        }
      ],
      auditTrail: [
        {
          id: 'eaud_2',
          timestamp: '1405/07/12 11:20',
          actorName: 'مهندس رضا نوری',
          actorRole: 'oh_expert',
          sectionFa: 'محاسبه معادله NIOSH',
          summaryFa: `محاسبه رسمی NIOSH انجام شد: RWL = ${result2.intermediateValues?.['RWL (kg)']} kg، LI = ${result2.finalScore}`
        }
      ],
      createdAt: '1405/07/10',
      updatedAt: '1405/07/12'
    },
    {
      id: rec3Id,
      companyId: company.id,
      assessmentNumber: 'ERG-1405-004',
      versionNumber: 1,
      isLockedApproved: false,
      title: 'ارزیابی اندام فوقانی مونتاژ و سیم‌بندی تابلو برق (RULA)',
      organizationName: company.nameFa,
      siteName: company.city || 'سایت اصلی تولید',
      departmentName: 'کارگاه برق و ابزار دقیق',
      workstationLocation: 'میز مونتاژ شماره ۴',
      taskDescription: 'حرکات تکراری مچ با پرس سرسیم و پیچ‌گوشتی همراه با خمش گردن بیش از ۲۰ درجه در وضعیت نشسته.',
      jobTitle: 'اپراتور مونتاژ تابلو برق',
      activityName: 'سیم‌بندی و ترمینال‌بندی دقیق داخل تابلو',
      exposedEmployeeIds: ['emp_103'],
      exposedGroupDescription: '۶ نفر تکنسین مونتاژ برق',
      equipmentAndTools: ['پرس سرسیم دستی', 'پیچ‌گوشتی عایق'],
      exposureTypes: ['upper_limb_repetitive', 'static_posture'],
      assessmentDate: '2026-11-01',
      nextReviewDate: '2027-02-01',
      evaluatorName: 'مهندس سمیرا کاظمی (کارشناس ارگونومی)',
      teamMembers: [],
      methodCode: 'RULA',
      workflowStage: 'expert_review',
      inputs: inputs3,
      result: result3,
      media: [],
      systemLinks: {
        incidentIds: [],
        inspectionIds: [],
        hazardIds: [],
        permitIds: [],
        equipmentIds: [],
        capaIds: []
      },
      suggestions: generateNonDefinitiveSuggestions({
        methodCode: 'RULA',
        exposureTypes: ['upper_limb_repetitive', 'static_posture'],
        inputs: inputs3,
        result: result3
      }),
      correctiveActions: [],
      auditTrail: [
        {
          id: 'eaud_3',
          timestamp: '1405/08/10 09:40',
          actorName: 'مهندس سمیرا کاظمی',
          actorRole: 'oh_expert',
          sectionFa: 'ثبت ورودی و محاسبه تخمینی RULA',
          summaryFa: 'زاویه مچ به‌صورت تخمینی ثبت شد؛ نتیجه در انتظار اندازه‌گیری تأییدی و بازبینی کارشناس.'
        }
      ],
      createdAt: '1405/08/10',
      updatedAt: '1405/08/10'
    },
    {
      id: rec4Id,
      companyId: company.id,
      assessmentNumber: 'ERG-1405-005',
      versionNumber: 1,
      isLockedApproved: false,
      title: 'ارزیابی جامع ریسک ارگونومی ایستگاه سنگ‌زنی و پرداخت قطعات (WERA)',
      organizationName: company.nameFa,
      siteName: company.city || 'سایت اصلی تولید',
      departmentName: 'کارگاه ماشین‌کاری و پرداخت',
      workstationLocation: 'ایستگاه پرداخت شماره ۳',
      jobTitle: 'تکنسین پرداخت و سنگ‌زنی قطعات',
      activityName: 'سنگ‌زنی و پلیش‌کاری قطعات ریخته‌گری با مینی‌فرز',
      taskDescription: 'پرداخت قطعات با مینی‌فرز برقی دارای ارتعاش و فشار تماسی روی کف دست، همراه با خمش مچ و تنه به مدت ۳ ساعت در روز.',
      exposedEmployeeIds: [],
      exposedGroupDescription: '۵ نفر تکنسین کارگاه پرداخت',
      equipmentAndTools: ['مینی‌فرز برقی صنعتی', 'گیره رومیزی'],
      exposureTypes: ['upper_limb_repetitive', 'awkward_posture', 'static_posture'],
      assessmentDate: '2026-11-12',
      nextReviewDate: '2027-05-12',
      evaluatorName: 'مهندس رضا نوری (کارشناس بهداشت حرفه‌ای)',
      teamMembers: ['سرپرست کارگاه ماشین‌کاری'],
      methodCode: 'WERA',
      workflowStage: 'expert_review',
      inputs: inputs4,
      result: result4,
      media: [],
      systemLinks: {
        incidentIds: [],
        inspectionIds: [],
        hazardIds: [],
        permitIds: [],
        equipmentIds: [],
        capaIds: []
      },
      suggestions: generateNonDefinitiveSuggestions({
        methodCode: 'WERA',
        exposureTypes: ['upper_limb_repetitive', 'awkward_posture', 'static_posture'],
        inputs: inputs4,
        result: result4
      }),
      correctiveActions: [],
      auditTrail: [
        {
          id: 'eaud_4',
          timestamp: '1405/08/21 15:05',
          actorName: 'مهندس رضا نوری',
          actorRole: 'oh_expert',
          sectionFa: 'محاسبه رسمی WERA',
          summaryFa: `ارزیابی ۹عاملی WERA تکمیل شد: امتیاز نهایی ${result4.finalScore} از ۵۴ (${result4.actionLevelCode}).`
        }
      ],
      createdAt: '1405/08/21',
      updatedAt: '1405/08/21'
    }
  ];
}

// ----------------------------------------------------------------------------
// 8. Excel (UTF-8 BOM CSV) Export Helper
// ----------------------------------------------------------------------------

function csvEscape(val: unknown): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export function exportErgoAssessmentsToExcelCsv(
  records: ErgoAssessmentRecord[],
  fileName = 'ergonomics_assessments_report.csv'
) {
  const headers = [
    'شماره ارزیابی',
    'نسخه',
    'عنوان ارزیابی',
    'سایت',
    'واحد',
    'محل کار',
    'شغل',
    'فعالیت',
    'نوع مواجهه‌ها',
    'روش ارزیابی',
    'نسخه روش',
    'وضعیت محاسبه',
    'امتیاز / نتیجه',
    'سطح اقدام',
    'سطح ریسک',
    'مرحله گردش‌کار',
    'تاریخ ارزیابی',
    'تاریخ بازنگری بعدی',
    'ارزیاب',
    'وضعیت تأیید',
    'تعداد اقدامات اصلاحی',
    'محدودیت‌ها'
  ];

  const rows = records.map(r => {
    const stageLabel = WORKFLOW_STAGES.find(w => w.key === r.workflowStage)?.labelFa || r.workflowStage;
    return [
      r.assessmentNumber,
      `v${r.versionNumber}`,
      r.title,
      r.siteName,
      r.departmentName,
      r.workstationLocation,
      r.jobTitle,
      r.activityName,
      r.exposureTypes.map(e => EXPOSURE_TYPE_LABELS[e]).join(' | '),
      r.methodCode,
      r.result.methodVersion,
      r.result.stateLabelFa,
      r.result.finalScore ?? 'محاسبه‌نشده',
      r.result.actionLevelLabelFa || '—',
      RISK_TIER_LABELS[r.result.riskTier]?.labelFa || r.result.riskTier,
      stageLabel,
      r.assessmentDate,
      r.nextReviewDate,
      r.evaluatorName,
      r.result.approvalStatus === 'approved'
        ? `تأییدشده (${r.result.approvedBy || ''})`
        : r.result.approvalStatus === 'reviewed'
        ? 'بازبینی‌شده'
        : 'در انتظار تأیید',
      r.correctiveActions.length,
      r.result.limitations.join(' ؛ ')
    ].map(csvEscape);
  });

  const csvContent = '\uFEFF' + [headers.map(csvEscape).join(','), ...rows.map(r => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
