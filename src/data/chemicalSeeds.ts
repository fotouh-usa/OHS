// ============================================================================
// Suggested Chemicals, Complete 16-Section GHS SDS, 9-Section MSDS,
// 4-5 Section Worker Simple Cards & NFPA 704 Standard Catalog
// ============================================================================

import {
  ChemicalItem,
  MSDS9Sections,
  SDS16Sections,
  SuggestedChemicalTemplate,
  WorkerSimpleMSDSCard
} from '../types';
import {
  NFPA_FLAMMABILITY_LABELS,
  NFPA_HEALTH_LABELS,
  NFPA_INSTABILITY_LABELS,
  NFPA_SPECIAL_LABELS
} from '../components/common/NFPA704Diamond';

export interface SdsFreshnessResult {
  status: 'valid' | 'expiring_soon' | 'expired';
  ageYears: number;
  labelFa: string;
  detailFa: string;
}

/**
 * ارزیابی اعتبار ۳ ساله برگه اطلاعات ایمنی (قانون WHMIS کانادا و استانداردهای HSE):
 * - کمتر از ۲.۵ سال: به‌روز و معتبر
 * - بین ۲.۵ تا ۳ سال: نزدیک به سررسید به‌روزرسانی ۳ ساله
 * - بیش از ۳ سال: منقضی و غیرمجاز؛ کارفرما و کارشناس ایمنی موظف به به‌روزرسانی فوری هستند.
 */
export function evaluateSdsFreshness(revisionDateStr?: string): SdsFreshnessResult {
  if (!revisionDateStr) {
    return {
      status: 'expired',
      ageYears: 99,
      labelFa: 'تاریخ بازنگری نامشخص',
      detailFa: 'تاریخ تهیه یا بازنگری برگه ثبت نشده است؛ نیاز به بازنگری فوری.'
    };
  }
  const parsed = new Date(revisionDateStr);
  if (Number.isNaN(parsed.getTime())) {
    return {
      status: 'expired',
      ageYears: 99,
      labelFa: 'تاریخ نامعتبر',
      detailFa: 'فرمت تاریخ بازنگری معتبر نیست؛ لطفاً تاریخ دقیق به‌روزرسانی را ثبت نمایید.'
    };
  }

  const now = new Date();
  const diffDays = Math.max(0, Math.floor((now.getTime() - parsed.getTime()) / (1000 * 60 * 60 * 24)));
  const ageYears = Number((diffDays / 365.25).toFixed(1));

  if (ageYears > 3) {
    return {
      status: 'expired',
      ageYears,
      labelFa: 'منقضی (بیش از ۳ سال — غیرمجاز)',
      detailFa: `قدمت این برگه حدود ${ageYears} سال است. طبق قانون WHMIS استفاده از MSDS/SDS با قدمت بیش از ۳ سال مجاز نیست و کارفرما موظف به به‌روزرسانی است.`
    };
  }
  if (ageYears >= 2.5) {
    return {
      status: 'expiring_soon',
      ageYears,
      labelFa: 'نزدیک سررسید ۳ ساله',
      detailFa: `قدمت برگه ${ageYears} سال است. در صورت کشف اطلاعات جدید ایمنی یا نزدیک شدن به پایان دوره ۳ ساله، به‌روزرسانی توصیه می‌شود.`
    };
  }
  return {
    status: 'valid',
    ageYears,
    labelFa: 'به‌روز و معتبر (زیر ۳ سال)',
    detailFa: `قدمت برگه ${ageYears} سال است و در دوره اعتبار ۳ ساله استاندارد قرار دارد.`
  };
}

export const GHS_PICTOGRAM_META: Record<
  string,
  { id: string; labelFa: string; shortFa: string; toneClass: string }
> = {
  corrosive: {
    id: 'corrosive',
    labelFa: 'خورنده شدید (فلزات و بافت زنده)',
    shortFa: 'خورنده',
    toneClass: 'border-rose-600 bg-rose-50 text-rose-800'
  },
  flammable: {
    id: 'flammable',
    labelFa: 'ماده قابل اشتعال (شعله)',
    shortFa: 'آتش‌زا',
    toneClass: 'border-red-600 bg-red-50 text-red-800'
  },
  toxic: {
    id: 'toxic',
    labelFa: 'سمیت حاد و کشنده (جمجمه)',
    shortFa: 'سمی حاد',
    toneClass: 'border-slate-800 bg-slate-100 text-slate-900'
  },
  oxidizer: {
    id: 'oxidizer',
    labelFa: 'اکسیدکننده (تشدید حریق)',
    shortFa: 'اکسیدکننده',
    toneClass: 'border-amber-600 bg-amber-50 text-amber-800'
  },
  health_hazard: {
    id: 'health_hazard',
    labelFa: 'خطر جدی سلامت / سرطان‌زایی / تنفسی',
    shortFa: 'مخاطره جدی سلامت',
    toneClass: 'border-rose-700 bg-rose-50 text-rose-900'
  },
  compressed_gas: {
    id: 'compressed_gas',
    labelFa: 'گاز تحت فشار (سیلندر)',
    shortFa: 'گاز تحت فشار',
    toneClass: 'border-sky-600 bg-sky-50 text-sky-800'
  },
  environment: {
    id: 'environment',
    labelFa: 'خطرناک برای محیط زیست آبی',
    shortFa: 'خطر محیط زیست',
    toneClass: 'border-teal-700 bg-teal-50 text-teal-800'
  },
  exclamation: {
    id: 'exclamation',
    labelFa: 'محرک پوستی/چشمی یا خطر عمومی (علامت تعجب)',
    shortFa: 'محرک / اخطار',
    toneClass: 'border-amber-600 bg-amber-50 text-amber-900'
  },
  explosive: {
    id: 'explosive',
    labelFa: 'ماده منفجره یا خودواکنش‌دهنده',
    shortFa: 'منفجره',
    toneClass: 'border-red-700 bg-red-50 text-red-900'
  }
};

/**
 * سازنده خودکار برگه کارگری ساده، MSDS ۹ بخشی و SDS ۱۶ بخشی GHS از روی اطلاعات پایه
 */
export function buildStructuredDocsFromBasic(
  base: Omit<ChemicalItem, 'id' | 'companyId' | 'workerSimpleCard' | 'msds9Sections' | 'sds16Sections'> & {
    workerSimpleCard?: Partial<WorkerSimpleMSDSCard>;
    msds9Sections?: Partial<MSDS9Sections>;
    sds16Sections?: Partial<SDS16Sections>;
  }
): {
  workerSimpleCard: WorkerSimpleMSDSCard;
  msds9Sections: MSDS9Sections;
  sds16Sections: SDS16Sections;
} {
  const healthText = NFPA_HEALTH_LABELS[base.nfpa.health];
  const flamText = NFPA_FLAMMABILITY_LABELS[base.nfpa.flammability];
  const instText = NFPA_INSTABILITY_LABELS[base.nfpa.instability];
  const specialText = NFPA_SPECIAL_LABELS[base.nfpa.special || ''] || '';
  const incompJoined = base.incompatibleWith.length ? base.incompatibleWith.join('، ') : 'اکسیدکننده‌ها و اسیدهای/بازهای قوی';
  const ppeJoined = base.ppeRequired.length ? base.ppeRequired.join('، ') : 'دستکش مقاوم شیمیایی، عینک ایمنی و لباس کار محافظ';
  const expertName = base.preparedBy || 'کارشناس ایمنی و بهداشت حرفه‌ای (تایید فنی)';

  const workerSimpleCard: WorkerSimpleMSDSCard = {
    chemicalName: base.workerSimpleCard?.chemicalName || `${base.tradeName} (${base.chemicalName})`,
    generalHazards:
      base.workerSimpleCard?.generalHazards ||
      `این ماده دارای کلاس خطر «${base.hazardClass}» است. سلامت: ${healthText} | آتش‌سوزی: ${flamText}.${
        base.nfpa.special === 'W' ? ' هشدار مهم: با آب واکنش خطرناک می‌دهد!' : ''
      }`,
    firstAidSimple:
      base.workerSimpleCard?.firstAidSimple ||
      base.firstAidMeasures ||
      'اگر روی پوست یا چشم پاشید، فوری با مقدار زیاد آب تمیز (حداقل چند لیوان تا ۱۵ دقیقه پیوسته) بشویید. در صورت استنشاق به هوای آزاد بروید و به بهداری اطلاع دهید. اگر بلعیده شد فقط دهان را بشویید و بدون نظر پزشک چیزی نخورید.',
    storageAndHandlingSimple:
      base.workerSimpleCard?.storageAndHandlingSimple ||
      `در «${base.storageLocation}» و در ظرف دربسـته برچسب‌دار نگهداری شود. دور از «${incompJoined}» قرار گیرد. هنگام حمل و جابه‌جایی از سقوط یا ضربه به بشکه جلوگیری کنید و حتماً از «${ppeJoined}» استفاده نمایید.`,
    emergencyActionSimple:
      base.workerSimpleCard?.emergencyActionSimple ||
      `در صورت نشتی، محل را تخلیه و به سرپرست واحد یا واحد HSE اطلاع دهید.${
        base.nfpa.special === 'W' ? ' برای شستشو یا خاموش کردن هرگز روی ماده آب نریزید.' : ''
      }`
  };

  const msds9Sections: MSDS9Sections = {
    productInfo:
      base.msds9Sections?.productInfo ||
      `نام تجاری: ${base.tradeName} | نام شیمیایی: ${base.chemicalName} | تأمین‌کننده: ${base.supplier || 'تأمین‌کننده مجاز صنعتی'} | محل نگهداری: ${base.storageLocation} | تلفن اضطراری HSE و بهداری: ۱۲۵ / اورژانس کارخانه`,
    hazardousIngredients:
      base.msds9Sections?.hazardousIngredients ||
      `ماده اصلی: ${base.chemicalName} (شماره CAS: ${base.casNumber || 'ثبت‌نشده'}) — کلاس خطر: ${base.hazardClass}`,
    physicalProperties:
      base.msds9Sections?.physicalProperties ||
      `مشخصات ظاهری و فیزیکی مطابق برگه کارخانه سازنده (شماره UN: ${base.unNumber || 'نامشخص'}). وضعیت انبارش: ${base.quantityKg} کیلوگرم در ${base.storageLocation}.`,
    fireAndExplosionHazards:
      base.msds9Sections?.fireAndExplosionHazards ||
      `امتیاز اشتعال NFPA: ${base.nfpa.flammability} (${flamText}).${
        base.nfpa.special === 'W' ? ' خطر واکنش شدید با آب وجود دارد؛ استفاده از خاموش‌کننده پودر خشک یا CO2 الزامی است.' : ''
      }`,
    reactivityData:
      base.msds9Sections?.reactivityData ||
      `امتیاز ناپایداری NFPA: ${base.nfpa.instability} (${instText}). مواد ناسازگار: ${incompJoined}. ${specialText}`,
    toxicologicalProperties:
      base.msds9Sections?.toxicologicalProperties ||
      `امتیاز سلامت NFPA: ${base.nfpa.health} (${healthText}). راه‌های ورود: تنفس، تماس پوستی، تماس چشمی و بلع اتفاقی.`,
    preventiveMeasures:
      base.msds9Sections?.preventiveMeasures ||
      `تهویه موضعی مناسب، پیشگیری از نشت، برچسب‌گذاری کامل ظروف، و استفاده اجباری از تجهیزات حفاظت فردی شامل: ${ppeJoined}.`,
    firstAidMeasures:
      base.msds9Sections?.firstAidMeasures || base.firstAidMeasures,
    preparationInfo:
      base.msds9Sections?.preparationInfo ||
      `تهیه و تایید فنی: ${expertName} | تاریخ بازنگری و به‌روزرسانی: ${base.sdsRevisionDate} | تعهد دسترسی عمومی توسط کارفرما برقرار است.`
  };

  const sds16Sections: SDS16Sections = {
    sec01_identification: {
      ghsIdentifier: `${base.tradeName} (${base.chemicalName})`,
      otherIdentifiers: `کد CAS: ${base.casNumber || '-'} | کد UN: ${base.unNumber || '-'}`,
      recommendedUseAndRestrictions: `مصرف صنعتی کنترل‌شده در ${base.storageLocation}؛ استفاده بدون تجهیزات حفاظتی و دستورالعمل مجاز ممنوع است.`,
      supplierDetails: `${base.supplier || 'تأمین‌کننده تاییدشده'} — انبارش در: ${base.storageLocation}`,
      emergencyPhone: 'اورژانس کارخانه / واحد HSE (داخلی ۱۱۵) • اورژانس کشوری ۱۱۵ • آتش‌نشانی ۱۲۵',
      ...base.sds16Sections?.sec01_identification
    },
    sec02_hazardIdentification: {
      ghsClassification: `${base.hazardClass} | NFPA 704 (H:${base.nfpa.health} F:${base.nfpa.flammability} R:${base.nfpa.instability}${base.nfpa.special ? ` Special:${base.nfpa.special}` : ''})`,
      ghsLabelElements: base.productLabelSummary || `علائم هشدار GHS (${base.ghsPictograms.join('، ') || 'اخطار'}) همراه با جملات احتیاطی پیشگیری، واکنش، نگهداری و دفع`,
      otherHazardsNotClassified: specialText || 'در صورت مخلوط شدن با مواد ناسازگار احتمال تولید گاز یا گرمای خطرناک وجود دارد.',
      ...base.sds16Sections?.sec02_hazardIdentification
    },
    sec03_composition: {
      chemicalIdentity: base.chemicalName,
      commonNamesSynonyms: base.tradeName,
      casAndUniqueIds: `CAS: ${base.casNumber || 'ثبت نشده'} | UN: ${base.unNumber || 'ثبت نشده'}`,
      stabilizingAdditivesAndImpurities: 'مطابق گواهی آنالیز (COA) بچ خریداری‌شده از تأمین‌کننده',
      mixtureComponents: `اجزای اصلی با غلظت تجاری اعلام‌شده در کاردکس انبار (${base.tradeName})`,
      ...base.sds16Sections?.sec03_composition
    },
    sec04_firstAid: {
      inhalation: 'مصدوم را فوراً به هوای تازه منتقل کنید. در صورت تنگی نفس اکسیژن کمکی داده و به پزشک ارجاع دهید.',
      eyeContact: 'فوراً پلک‌ها را باز نگه داشته و حداقل ۱۵ تا ۲۰ دقیقه با چشم‌شوی اضطراری یا آب فراوان شستشو دهید و به چشم‌پزشک مراجعه کنید.',
      skinContact: base.firstAidMeasures || 'لباس‌های آلوده را خارج کرده و موضع را با دوش اضطراری و آب فراوان بشویید.',
      ingestion: 'دهان را با آب بشویید. بدون دستور پزشک وادار به استفراغ نکنید. فوراً به مرکز درمانی ارجاع شود.',
      acuteAndDelayedSymptoms: `اثرات حاد و تاخیری متناسب با امتیاز سلامت NFPA (${base.nfpa.health}): ${healthText}`,
      immediateMedicalAttention: 'در تماس شدید چشمی، تنفسی یا سوختگی شیمیایی اعزام فوری به بهداری و ارائه نسخه چاپی SDS به پزشک الزامی است.',
      ...base.sds16Sections?.sec04_firstAid
    },
    sec05_fireFighting: {
      suitableAndUnsuitableExtinguishers:
        base.nfpa.special === 'W'
          ? 'مناسب: پودر خشک شیمیایی، دی‌اکسید کربن (CO2)، ماسه خشک | نامناسب (ممنوع): استفاده مستقیم از آب و فوم‌های پایه آبی!'
          : 'مناسب: پودر خشک، CO2، فوم مقاوم در برابر حلال یا اسپری آب (مطابق کلاس ماده) | نامناسب: جت مستقیم آب پرفشار روی مواد واکنش‌دهنده یا حلال‌های سبک.',
      specificChemicalHazards: `امتیاز اشتعال NFPA: ${base.nfpa.flammability}. در حریق ممکن است بخارات سمی، دود خورنده یا گازهای حاصل از تجزیه حرارتی آزاد شود.`,
      firefighterProtectiveEquipment: 'لباس کامل ضدحریق آتش‌نشانی، دستکش مقاوم، و دستگاه تنفسی مستقل (SCBA) با فشار مثبت.',
      ...base.sds16Sections?.sec05_fireFighting
    },
    sec06_accidentalRelease: {
      personalPrecautionsAndEmergency: `تخلیه افراد غیرمسئول از محدوده نشت، حذف منابع جرقه، و استفاده از ${ppeJoined}.`,
      environmentalPrecautions: 'از ورود ماده به فاضلاب صنعتی، چاه‌های جذبی، آب‌های سطحی و خاک جلوگیری شود.',
      containmentAndCleanupMethods: 'محدودسازی با سد جاذب شیمیایی (بوم/پد جاذب یا ورمیکولیت)، جمع‌آوری در ظروف برچسب‌دار دربسته و تحویل به بخش پسماند خطرناک.',
      ...base.sds16Sections?.sec06_accidentalRelease
    },
    sec07_handlingAndStorage: {
      safeHandlingPrecautions: 'عدم خوردن، آشامیدن و استعمال دخانیات در محیط کار؛ باز کردن ظروف زیر هود یا در فضای دارای تهویه موضعی.',
      safeStorageAndIncompatibilities: `نگهداری در «${base.storageLocation}» با سینی نشت‌گیر (Bunding) و تهویه مناسب، کاملاً مجزا از: ${incompJoined}.`,
      ...base.sds16Sections?.sec07_handlingAndStorage
    },
    sec08_exposureControlsPpe: {
      controlParametersOelTlv: 'پایش دوره‌ای مواجهه تنفسی مطابق استاندارد ملی حدود مجاز مواجهه شغلی (OEL) و ACGIH TLV.',
      engineeringControls: 'سیستم تهویه موضعی (LEV)، دوش و چشم‌شوی اضطراری در فاصله کمتر از ۱۰ ثانیه پیاده‌روی، و ارتینگ الکتریکی در مواد قابل اشتعال.',
      personalProtectiveEquipment: ppeJoined,
      ...base.sds16Sections?.sec08_exposureControlsPpe
    },
    sec09_physicalChemical: {
      appearance: 'ثبت‌شده طبق مشخصات فنی سازنده',
      odor: 'مشخصه خاص ماده شیمیایی',
      odorThresholdAndPh: 'آستانه بویایی و pH مطابق برگه آنالیز آزمایشگاهی',
      meltingAndFreezingPoint: 'مطابق داده‌های مرجع SDS سازنده',
      initialBoilingPointAndRange: 'مطابق داده‌های مرجع SDS سازنده',
      flashPoint: base.nfpa.flammability >= 3 ? 'پایین‌تر از ۳۷.۸ درجه سانتی‌گراد (قابل اشتعال)' : 'غیرقابل اشتعال یا بالای ۹۳ درجه سانتی‌گراد',
      evaporationRate: 'وابسته به فشار بخار ماده',
      flammabilitySolidGas: flamText,
      explosiveLimitsUpperLower: 'حدود انفجاری LEL / UEL مطابق استاندارد مرجع ماده',
      vaporPressure: 'مطابق دمای استاندارد ۲۰°C',
      vaporDensity: 'نسبت به هوا (هوا = ۱)',
      relativeDensity: 'چگالی نسبی نسبت به آب (آب = ۱)',
      solubility: 'حلالیت در آب و حلال‌های آلی طبق مرجع',
      partitionCoefficientOctanolWater: 'Log Pow طبق داده‌های آزمایشگاهی',
      autoIgnitionTemp: 'دمای خوداشتعالی مطابق استاندارد تست',
      decompositionTemp: 'دمای تجزیه حرارتی طبق مرجع',
      viscosity: 'ویسکوزیته دینامیک/سینماتیک در دمای مرجع',
      ...base.sds16Sections?.sec09_physicalChemical
    },
    sec10_stabilityReactivity: {
      reactivity: `${instText} ${specialText}`,
      chemicalStability: 'در شرایط نگهداری عادی در ظروف اصلی دربسته پایدار است.',
      possibilityOfHazardousReactions: `در تماس با «${incompJoined}» واکنش خطرناک یا گرمازا رخ می‌دهد.`,
      conditionsToAvoid: 'گرمای شدید، جرقه، شعله باز، نور مستقیم خورشید و رطوبت (در مواد حساس به آب).',
      incompatibleMaterials: incompJoined,
      hazardousDecompositionProducts: 'در حرارت بالا اکسیدهای سمی یا گازهای خورنده آزاد می‌شود.',
      ...base.sds16Sections?.sec10_stabilityReactivity
    },
    sec11_toxicology: {
      likelyRoutesOfExposure: 'استنشاق بخارات/ذرات، تماس پوستی و چشمی، و بلع تصادفی.',
      symptomsRelatedToCharacteristics: 'تحریک یا سوختگی بافت، سرفه، سرگیجه یا التهاب تنفسی بسته به نوع ماده.',
      acuteDelayedAndChronicEffects: `اثرات حاد و مزمن نیازمند پایش معاینات طب کار دوره‌ای (امتیاز سلامت NFPA: ${base.nfpa.health}).`,
      numericToxicityMeasures: 'داده‌های LD50 / LC50 مطابق رفرنس سم‌شناسی ماده.',
      ...base.sds16Sections?.sec11_toxicology
    },
    sec12_ecology: {
      ecotoxicityAquaticTerrestrial: 'رهاسازی کنترل‌نشده می‌تواند باعث تغییر pH یا مسمومیت آبزیان و خاک شود.',
      persistenceAndDegradability: 'مطابق رفتار زیست‌محیطی ماده در آب و خاک.',
      bioaccumulativePotential: 'پتانسیل زیست‌انباشتگی طبق ضریب Log Pow.',
      mobilityInSoil: 'امکان نفوذ به آب‌های زیرزمینی در صورت نشت روی خاک بدون کف‌پوش نفوذناپذیر.',
      otherAdverseEffects: 'پایش پساب خروجی و جلوگیری از ورود به شبکه فاضلاب شهری الزامی است.',
      ...base.sds16Sections?.sec12_ecology
    },
    sec13_disposal: {
      wasteAndContaminatedPackagingDisposal: 'پسماند ماده و ظروف خالی آلوده به عنوان پسماند ویژه/خطرناک مطابق مقررات سازمان حفاظت محیط زیست توسط پیمانکار مجاز امحا گردد.',
      ...base.sds16Sections?.sec13_disposal
    },
    sec14_transport: {
      unNumber: base.unNumber || 'طبق مقررات حمل کالاهای خطرناک',
      properShippingName: base.chemicalName,
      transportHazardClass: base.hazardClass,
      packingGroup: 'مطابق رده بسته‌بندی UN (PG I / II / III)',
      environmentalHazardsMarine: base.ghsPictograms.includes('environment') ? 'بله — آلاینده محیط زیست آبی' : 'خیر / تابع حجم محموله',
      bulkTransport: 'حمل فله با تانکرهای دارای گواهی تست و برچسب لوزی خطر الزامی است.',
      specialPrecautions: 'بسته‌بندی ایمن، مهار در برابر واژگونی، وجود کیت نشت و کپسول اطفاء در خودروی حامل.',
      ...base.sds16Sections?.sec14_transport
    },
    sec15_regulatory: {
      safetyHealthEnvironmentalRegulations: 'مشمول آیین‌نامه حفاظت و بهداشت کار در کارگاه‌ها، مقررات GHS، استاندارد NFPA 704 و الزام بازنگری حداکثر ۳ ساله (WHMIS).',
      ...base.sds16Sections?.sec15_regulatory
    },
    sec16_otherInfo: {
      preparationAndRevisionInfo: `تاریخ تهیه/اصلاح SDS: ${base.sdsRevisionDate} | کارشناس تهیه‌کننده و تایید فنی: ${expertName}`,
      additionalNotes: 'این برگه باید همیشه در محل مصرف و انبارش برای کارگران، بازرسان و بهداری در دسترس باشد.',
      ...base.sds16Sections?.sec16_otherInfo
    }
  };

  return { workerSimpleCard, msds9Sections, sds16Sections };
}

function makeTemplate(
  templateId: string,
  categoryFa: SuggestedChemicalTemplate['categoryFa'],
  recommendedStandard: SuggestedChemicalTemplate['recommendedStandard'],
  core: Omit<ChemicalItem, 'id' | 'companyId' | 'workerSimpleCard' | 'msds9Sections' | 'sds16Sections'> & {
    workerSimpleCard?: Partial<WorkerSimpleMSDSCard>;
    msds9Sections?: Partial<MSDS9Sections>;
    sds16Sections?: Partial<SDS16Sections>;
  }
): SuggestedChemicalTemplate {
  const built = buildStructuredDocsFromBasic(core);
  return {
    templateId,
    categoryFa,
    recommendedStandard,
    item: {
      ...core,
      workerSimpleCard: built.workerSimpleCard,
      msds9Sections: built.msds9Sections,
      sds16Sections: built.sds16Sections
    }
  };
}

// ============================================================================
// لیست مواد شیمیایی، MSDS و SDS پیشنهادی (۱۲ ماده مرجع صنعتی و آزمایشگاهی با NFPA 704 دقیق)
// ============================================================================
export const SUGGESTED_CHEMICALS_CATALOG: SuggestedChemicalTemplate[] = [
  makeTemplate('tpl_sulfuric_acid', 'اسیدها و بازهای خورنده', 'SDS_16_GHS', {
    tradeName: 'اسید سولفوریک غلیظ ۹۸٪',
    chemicalName: 'Sulfuric Acid (H₂SO₄)',
    casNumber: '7664-93-9',
    unNumber: 'UN 1830',
    supplier: 'صنایع شیمیایی پارس گوگرد',
    storageLocation: 'مخازن اسیدشویی واحد نورد (سایت C)',
    quantityKg: 4500,
    hazardClass: 'کلاس ۸ - مایع خورنده شدید و واکنش‌دهنده با آب',
    nfpa: { health: 3, flammability: 0, instability: 2, special: 'W' },
    ghsPictograms: ['corrosive', 'toxic'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مهندس نرگس کاظمی (کارشناس بهداشت حرفه‌ای)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر (DANGER): باعث سوختگی شدید پوستی و آسیب دائمی چشم می‌شود. هرگز روی اسید آب نریزید. (کد لوزی NFPA: 3-0-2-W)',
    sdsRevisionDate: '2025-06-01',
    incompatibleWith: ['آب (واکنش گرمازا شدید)', 'بازها و قلیاهای قوی', 'مواد آلی قابل اشتعال', 'پودر فلزات'],
    firstAidMeasures:
      'در صورت تماس پوستی فوراً با مقادیر فراوان آب حداقل ۲۰ دقیقه شستشو داده شود. از خنثی‌سازی شیمیایی مستقیم روی پوست پرهیز شود.',
    ppeRequired: ['دستکش بوتیل ضد اسید', 'شیلد محافظ صورت', 'پیش‌بند نئوپرن ضد اسید', 'ماسک فیلتردار گازهای اسیدی B2'],
    expirationDate: '2028-06-01',
    workerSimpleCard: {
      chemicalName: 'اسید سولفوریک ۹۸٪ (جوهر گوگرد صنعتی)',
      generalHazards: 'مایع بسیار سوزاننده که بلافاصله پوست و چشم را می‌سوزاند. اگر آب روی آن ریخته شود به شدت داغ شده و به اطراف می‌پاشد!',
      firstAidSimple:
        'اگر روی دست یا صورت پاشید، فوری زیر دوش آب فراوان حداقل ۱۵ تا ۲۰ دقیقه بشویید و لباس آلوده را درآورید. اگر اتفاقی بلعیده شد به جای تحریک به استفراغ، در صورت هوشیاری یک لیوان آب خنک بنوشید و فوری به پزشک برسانید.',
      storageAndHandlingSimple:
        'در مخزن مخصوص مقاوم به اسید و دور از آب و مواد قلیایی (مثل سود) نگهداری شود. ظرف را هیچ‌وقت زیر آفتاب یا کنار مواد آتش‌زا نگذارید.',
      emergencyActionSimple: 'در صورت نشت، از ریختن آب مستقیم خودداری کنید؛ با خاک خشک یا جاذب اسید محصور کرده و به واحد HSE خبر دهید.'
    },
    sds16Sections: {
      sec09_physicalChemical: {
        appearance: 'مایع روغنی شفاف، بی‌رنگ تا کهربایی روشن',
        odor: 'بی‌بو در حالت سرد؛ بوی تند و زننده در صورت گرم شدن',
        odorThresholdAndPh: 'pH حدود ۰.۳ (اسیدی بسیار قوی در محلول ۱ نرمال)',
        meltingAndFreezingPoint: '۱۰ درجه سانتی‌گراد (برای غلظت ۹۸٪)',
        initialBoilingPointAndRange: '۲۹۰ تا ۳۳۷ درجه سانتی‌گراد',
        flashPoint: 'غیرقابل اشتعال (ندارد)',
        evaporationRate: 'بسیار ناچیز',
        flammabilitySolidGas: 'غیرقابل اشتعال ولی در تماس با فلزات گاز هیدروژن قابل اشتعال آزاد می‌کند',
        explosiveLimitsUpperLower: 'کاربرد ندارد (غیرقابل اشتعال)',
        vaporPressure: 'کمتر از ۰.۰۰۱ میلی‌متر جیوه در ۲۰°C',
        vaporDensity: '۳.۴ (سنگین‌تر از هوا در دمای بالا)',
        relativeDensity: '۱.۸۴ (سنگین‌تر از آب)',
        solubility: 'کاملاً محلول در آب با آزادسازی شدید حرارت (همیشه اسید را به آب اضافه کنید)',
        partitionCoefficientOctanolWater: 'کاربرد ندارد (ماده معدنی)',
        autoIgnitionTemp: 'ندارد',
        decompositionTemp: '۳۴۰ درجه سانتی‌گراد (تجزیه به تری‌اکسید گوگرد SO₃)',
        viscosity: '۲۱ تا ۲۶ سانتی‌پواز در ۲۵°C'
      }
    } as Partial<SDS16Sections>
  }),

  makeTemplate('tpl_hcl_acid', 'اسیدها و بازهای خورنده', 'SDS_16_GHS', {
    tradeName: 'اسید هیدروکلریک ۳۷٪ (اسید کلریدریک)',
    chemicalName: 'Hydrochloric Acid (HCl)',
    casNumber: '7647-01-0',
    unNumber: 'UN 1789',
    supplier: 'پتروشیمی بندر امام / کارون',
    storageLocation: 'مخازن واحد اسیدشویی و تصفیه‌خانه صنعتی',
    quantityKg: 3200,
    hazardClass: 'کلاس ۸ - مایع خورنده با بخارات خفه‌کننده اسیدی',
    nfpa: { health: 3, flammability: 0, instability: 1, special: '' },
    ghsPictograms: ['corrosive', 'exclamation'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مهندس آرش شریفی (مدیر HSE)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر (DANGER): بخارات خورنده و سمی؛ باعث سوختگی شدید پوست، چشم و مجاری تنفسی می‌شود. (NFPA: 3-0-1)',
    sdsRevisionDate: '2025-09-12',
    incompatibleWith: ['مواد قلیایی و سود', 'هیپوکلریت سدیم / آب ژاول (آزادسازی گاز سمی کلر!)', 'فلزات فعال'],
    firstAidMeasures:
      'انتقال مصدوم به هوای آزاد؛ شستشوی مداوم پوست و چشم با آب جاری به مدت حداقل ۱۵ دقیقه و مراجعه فوری پزشکی.',
    ppeRequired: ['ماسک نیم‌صورت با فیلتر E/B2', 'شیلد تمام صورت', 'دستکش PVC یا نئوپرن بلند', 'چکمه ضد اسید'],
    expirationDate: '2028-09-12',
    workerSimpleCard: {
      chemicalName: 'اسید کلریدریک ۳۷٪ (جوهر نمک صنعتی)',
      generalHazards: 'بخار تند و سوزاننده دارد که گلو، بینی و چشم را به شدت می‌سوزاند و باعث خوردگی فلزات و سوختگی پوست می‌شود.',
      firstAidSimple:
        'فوری از بخار دور شوید و به هوای آزاد بروید. پوست و چشم را با مقدار زیادی آب تمیز بشویید. هرگز با آب ژاول (وایتکس) مخلوط نکنید چون گاز کشنده کلر تولید می‌شود!',
      storageAndHandlingSimple: 'در گالن‌های پلی‌اتیلنی دربسته در مکان خنک و دارای تهویه، دور از بازها و وایتکس نگهداری شود.',
      emergencyActionSimple: 'در صورت نشت، ماسک ضدگاز اسیدی بزنید، تهویه را روشن کنید و نشت را با کربنات سدیم خنثی یا با جاذب جمع نمایید.'
    },
    sds16Sections: {
      sec09_physicalChemical: {
        appearance: 'مایع شفاف تا کمی زردرنگ دودکننده در هوا',
        odor: 'بوی بسیار تند، تیز و زننده اسیدی',
        odorThresholdAndPh: 'pH کمتر از ۱ (اسید معدنی قوی)',
        meltingAndFreezingPoint: 'منفی ۲۷ تا منفی ۳۰ درجه سانتی‌گراد (محلول ۳۷٪)',
        initialBoilingPointAndRange: '۴۸ تا ۸۵ درجه سانتی‌گراد (بسته به غلظت)',
        flashPoint: 'غیرقابل اشتعال',
        evaporationRate: 'بالا (آزادسازی گاز HCl)',
        flammabilitySolidGas: 'غیرقابل اشتعال',
        explosiveLimitsUpperLower: 'ندارد',
        vaporPressure: '۱۲۱ تا ۱۹۰ میلی‌متر جیوه در ۲۰°C',
        vaporDensity: '۱.۲۶ (سنگین‌تر از هوا)',
        relativeDensity: '۱.۱۸ تا ۱.۱۹',
        solubility: 'کاملاً محلول در آب',
        partitionCoefficientOctanolWater: 'کاربرد ندارد',
        autoIgnitionTemp: 'ندارد',
        decompositionTemp: 'پایدار تا دمای جوش؛ آزادسازی گاز HCl',
        viscosity: '۱.۹ سانتی‌پواز در ۱۵°C'
      }
    } as Partial<SDS16Sections>
  }),

  makeTemplate('tpl_naoh', 'اسیدها و بازهای خورنده', 'SDS_16_GHS', {
    tradeName: 'سود سوزآور پرک ۹۹٪ (هیدروکسید سدیم)',
    chemicalName: 'Sodium Hydroxide (NaOH)',
    casNumber: '1310-73-2',
    unNumber: 'UN 1823',
    supplier: 'پتروشیمی اروند',
    storageLocation: 'انبار مواد قلیایی تصفیه‌خانه و بویلر',
    quantityKg: 2500,
    hazardClass: 'کلاس ۸ - جامد قلیایی خورنده شدید',
    nfpa: { health: 3, flammability: 0, instability: 1, special: '' },
    ghsPictograms: ['corrosive'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مهندس نرگس کاظمی (کارشناس بهداشت حرفه‌ای)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر (DANGER): قلیای بسیار خورنده؛ باعث کوری و سوختگی عمقی بافت در تماس با رطوبت پوست می‌شود. (NFPA: 3-0-1)',
    sdsRevisionDate: '2025-11-01',
    incompatibleWith: ['اسیدهای قوی', 'آلومینیوم و روی (تولید گاز هیدروژن قابل انفجار)', 'رطوبت و آب بدون کنترل حرارت'],
    firstAidMeasures:
      'ماده خشک را ابتدا از روی پوست بتکانید، سپس حداقل ۲۰ تا ۳۰ دقیقه با آب فراوان بشویید. در تماس چشمی شستشوی ممتد حیاتی است.',
    ppeRequired: ['عینک گاگل آب‌بند + شیلد صورت', 'دستکش نیتریل یا بوتیل ضخیم', 'ماسک گردوغبار P2 هنگام توزین پرک'],
    expirationDate: '2028-11-01',
    workerSimpleCard: {
      chemicalName: 'سود پرک (کاستیک سودا)',
      generalHazards: 'روی پوست مرطوب و چشم بسیار خطرناک است و بافت را می‌سوزاند. هنگام حل کردن در آب به شدت داغ می‌شود.',
      firstAidSimple:
        'اول پودر خشک را بتکانید بعد با آب زیاد و پیوسته بشویید تا لیزی پوست کاملاً برود. هنگام حل کردن، پرک سود را آرام‌آرام به آب اضافه کنید، نه برعکس.',
      storageAndHandlingSimple: 'در کیسه‌های ضد رطوبت روی پالت خشک و کاملاً جدا از اسیدها و فلز آلومینیوم نگهداری شود.',
      emergencyActionSimple: 'جارو کردن خشک با دستکش و عینک بدون پاشش آب؛ از تماس با فاضلاب قبل از خنثی‌سازی جلوگیری کنید.'
    },
    sds16Sections: {
      sec09_physicalChemical: {
        appearance: 'پرک یا گرانول جامد سفیدرنگ جاذب رطوبت',
        odor: 'بدون بو',
        odorThresholdAndPh: 'pH برابر ۱۳ تا ۱۴ در محلول آبی',
        meltingAndFreezingPoint: '۳۱۸ تا ۳۲۳ درجه سانتی‌گراد',
        initialBoilingPointAndRange: '۱۳۸۸ درجه سانتی‌گراد',
        flashPoint: 'غیرقابل اشتعال',
        evaporationRate: 'ناچیز',
        flammabilitySolidGas: 'غیرقابل اشتعال',
        explosiveLimitsUpperLower: 'ندارد',
        vaporPressure: 'بسیار ناچیز در دمای محیط',
        vaporDensity: 'کاربرد ندارد',
        relativeDensity: '۲.۱۳',
        solubility: 'بسیار محلول در آب با گرمازایی شدید (۱۱۱ گرم در ۱۰۰ میلی‌لیتر آب در ۲۰°C)',
        partitionCoefficientOctanolWater: 'کاربرد ندارد',
        autoIgnitionTemp: 'ندارد',
        decompositionTemp: 'بسیار پایدار تا نقطه جوش',
        viscosity: 'جامد در دمای محیط'
      }
    } as Partial<SDS16Sections>
  }),

  makeTemplate('tpl_acetone', 'حلال‌های آلی قابل اشتعال', 'SDS_16_GHS', {
    tradeName: 'استون صنعتی ۹۹.۵٪',
    chemicalName: 'Acetone (C₃H₆O)',
    casNumber: '67-64-1',
    unNumber: 'UN 1090',
    supplier: 'پتروشیمی تبریز / شیراز',
    storageLocation: 'انبار حلال‌های قابل اشتعال (کابینت ضدحریق)',
    quantityKg: 600,
    hazardClass: 'کلاس ۳ - مایع به شدت قابل اشتعال و فرار',
    nfpa: { health: 1, flammability: 3, instability: 0, special: '' },
    ghsPictograms: ['flammable', 'exclamation'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مهندس آرش شریفی (مدیر HSE)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر (DANGER): مایع و بخار به شدت قابل اشتعال. باعث سوزش شدید چشم و خواب‌آلودگی می‌شود. (NFPA: 1-3-0)',
    sdsRevisionDate: '2026-02-15',
    incompatibleWith: ['اکسیدکننده‌های قوی (پراکسیدها، اسید نیتریک)', 'اسید سولفوریک غلیظ', 'منابع جرقه و الکتریسیته ساکن'],
    firstAidMeasures:
      'در صورت استنشاق به هوای آزاد منتقل شود. در تماس چشمی ۱۵ دقیقه با آب شستشو داده شود. پوست آلوده با آب و صابون شسته شود.',
    ppeRequired: ['عینک ایمنی شیمیایی', 'دستکش بوتیل (دستکش لاتکس معمولی حل می‌شود)', 'ماسک بخارات آلی A2', 'کفش و لباس آنتی‌استاتیک'],
    expirationDate: '2029-02-15',
    workerSimpleCard: {
      chemicalName: 'استون صنعتی (حلال چربی‌زدا)',
      generalHazards: 'بسیار آتش‌زا و فرار است؛ بخار آن روی زمین پخش می‌شود و با کوچک‌ترین جرقه یا کلید برق شعله‌ور می‌گردد.',
      firstAidSimple:
        'در صورت سرگیجه سریع به هوای آزاد بروید. اگر وارد چشم شد، ۱۵ دقیقه با آب تمیز بشویید. در صورت بلعیدن دهان را بشویید و به پزشک مراجعه کنید.',
      storageAndHandlingSimple:
        'فقط در کابینت فلزی ایمن ضدحریق با سیم اتصال به زمین (ارت) و دور از گرما، جوشکاری و سیگار نگهداری شود.',
      emergencyActionSimple: 'در آتش‌سوزی از کپسول CO2، پودر خشک یا فوم مقاوم به الکل استفاده کنید و مسیر فاضلاب را ببندید.'
    },
    sds16Sections: {
      sec09_physicalChemical: {
        appearance: 'مایع شفاف، بی‌رنگ و بسیار سیال',
        odor: 'بوی تند و شیرین شبیه حلال لاک ناخن',
        odorThresholdAndPh: 'آستانه بویایی حدود ۱۳ ppm | pH خنثی (~۷ در محلول آبی)',
        meltingAndFreezingPoint: 'منفی ۹۵ درجه سانتی‌گراد',
        initialBoilingPointAndRange: '۵۶.۲ درجه سانتی‌گراد',
        flashPoint: 'منفی ۲۰ درجه سانتی‌گراد (بسیار خطرناک در دمای اتاق!)',
        evaporationRate: '۵.۶ (نسبت به بوتیل استات = ۱؛ تبخیر بسیار سریع)',
        flammabilitySolidGas: 'مایع به شدت قابل اشتعال رده ۲ GHS',
        explosiveLimitsUpperLower: 'حد پایین انفجار LEL: ۲.۵٪ | حد بالا UEL: ۱۲.۸٪',
        vaporPressure: '۱۸۴ تا ۲۳۱ میلی‌متر جیوه در ۲۰ تا ۲۵°C',
        vaporDensity: '۲.۰ (دوبرابر سنگین‌تر از هوا؛ تجمع در کف سالن)',
        relativeDensity: '۰.۷۹ (سبک‌تر از آب)',
        solubility: 'کاملاً مخلوط‌شدنی با آب و اکثر حلال‌های آلی',
        partitionCoefficientOctanolWater: 'Log Pow: -0.24',
        autoIgnitionTemp: '۴۶۵ درجه سانتی‌گراد',
        decompositionTemp: 'پایدار در شرایط عادی',
        viscosity: '۰.۳۲ سانتی‌پواز در ۲۰°C'
      }
    } as Partial<SDS16Sections>
  }),

  makeTemplate('tpl_toluene', 'حلال‌های آلی قابل اشتعال', 'SDS_16_GHS', {
    tradeName: 'تولوئن صنعتی (متیل بنزن)',
    chemicalName: 'Toluene (C₇H₈)',
    casNumber: '108-88-3',
    unNumber: 'UN 1294',
    supplier: 'پتروشیمی بوعلی سینا',
    storageLocation: 'انبار حلال‌ها و رنگ‌کاری صنعتی',
    quantityKg: 1200,
    hazardClass: 'کلاس ۳ - مایع اشتعال‌پذیر با سمیت عصبی و جنینی',
    nfpa: { health: 2, flammability: 3, instability: 0, special: '' },
    ghsPictograms: ['flammable', 'health_hazard', 'exclamation'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مهندس نرگس کاظمی (کارشناس بهداشت حرفه‌ای)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر (DANGER): بسیار اشتعال‌پذیر؛ استنشاق بخار بر سیستم عصبی و شنوایی اثر سوء دارد (اتوتوکسیک). (NFPA: 2-3-0)',
    sdsRevisionDate: '2025-10-05',
    incompatibleWith: ['اکسیدکننده‌های قوی', 'اسید نیتریک و سولفوریک غلیظ', 'الکتریسیته ساکن'],
    firstAidMeasures:
      'انتقال مصدوم به هوای آزاد، حفظ تنفس و شستشوی پوست با آب و صابون. در صورت بلع هرگز وادار به استفراغ نشود (خطر آسپیراسیون ریوی).',
    ppeRequired: ['ماسک فیلتردار بخارات آلی A2', 'دستکش وایتون یا نیتریل مقاوم', 'عینک ایمنی', 'لباس آنتی‌استاتیک'],
    expirationDate: '2028-10-05',
    workerSimpleCard: {
      chemicalName: 'تولوئن (تینر صنعتی)',
      generalHazards: 'بسیار آتش‌زاست و بخار آن باعث سردرد، سرگیجه و در تماس طولانی آسیب به اعصاب و شنوایی می‌شود.',
      firstAidSimple: 'اگر بوی تند باعث سرگیجه شد فوری به هوای آزاد بروید. اگر خورده شد هیچ‌وقت استفراغ نکنید چون وارد ریه می‌شود؛ سریع به پزشک برسانید.',
      storageAndHandlingSimple: 'در بشکه‌های ارت‌شده و فضای خنک با تهویه قوی و دور از منابع حرارتی نگهداری شود.',
      emergencyActionSimple: 'منابع جرقه را قطع کنید، با پد جاذب روغن جمع‌آوری کنید و با کپسول پودر یا CO2 اطفاء نمایید.'
    }
  }),

  makeTemplate('tpl_benzene', 'حلال‌های آلی قابل اشتعال', 'SDS_16_GHS', {
    tradeName: 'بنزن صنعتی خالص',
    chemicalName: 'Benzene (C₆H₆)',
    casNumber: '71-43-2',
    unNumber: 'UN 1114',
    supplier: 'پتروشیمی نوری / بوعلی',
    storageLocation: 'مخزن بسته واحد آروماتیک و الفین',
    quantityKg: 2800,
    hazardClass: 'کلاس ۳ - مایع بسیار اشتعال‌پذیر و سرطان‌زای قطعی (گروه ۱ IARC)',
    nfpa: { health: 2, flammability: 3, instability: 0, special: '' },
    ghsPictograms: ['flammable', 'health_hazard', 'exclamation'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'دکتر مریم رضایی (متخصص طب کار و ایمنی شیمیایی)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر شدید (DANGER): سرطان‌زا (لوسمی و آسیب مغز استخوان) + مایع فوق‌العاده اشتعال‌پذیر. حد مجاز بسیار سخت‌گیرانه (۰.۵ ppm). (NFPA: 2-3-0)',
    sdsRevisionDate: '2026-01-20',
    incompatibleWith: ['اکسیدکننده‌های قوی، کلر، برم، اسید نیتریک و پرمنگنات', 'گرما و جرقه'],
    firstAidMeasures:
      'تخلیه فوری به هوای آزاد؛ اکسیژن‌تراپی در صورت تنگی نفس؛ شستشوی پوست با آب فراوان و پایش خونی CBC در مواجهه حاد.',
    ppeRequired: ['سیستم تنفسی SCBA یا ماسک تمام‌صورت با کارتریج AX/A2 در سرویس', 'دستکش وایتون یا PVA', 'لباس محافظ شیمیایی بسته'],
    expirationDate: '2029-01-20',
    workerSimpleCard: {
      chemicalName: 'بنزن صنعتی',
      generalHazards: 'ماده بسیار آتش‌زا و سرطان‌زای خون است؛ حتی استنشاق مقدار کم بخار آن بدون ماسک استاندارد خطر جدی دارد.',
      firstAidSimple: 'در صورت نشت یا استنشاق فوری محل را ترک کنید و به هوای آزاد بروید؛ برای هرگونه تماس مستقیم حتماً معاینه پزشکی و آزمایش خون انجام شود.',
      storageAndHandlingSimple: 'فقط در سیستم‌های کاملاً بسته با بازیابی بخارات (VRU) نگهداری شود؛ استفاده به عنوان حلال پاک‌کننده در کارگاه اکیداً ممنوع است.',
      emergencyActionSimple: 'آژیر نشت بخارات را فعال کنید، فقط افراد مجهز به دستگاه تنفسی SCBA وارد محدوده شوند.'
    }
  }),

  makeTemplate('tpl_methanol', 'حلال‌های آلی قابل اشتعال', 'SDS_16_GHS', {
    tradeName: 'متانول صنعتی (الکل متیلیک)',
    chemicalName: 'Methanol (CH₃OH)',
    casNumber: '67-56-1',
    unNumber: 'UN 1230',
    supplier: 'پتروشیمی زاگرس',
    storageLocation: 'مخزن حلال‌های قطبی و آزمایشگاه آنالیز',
    quantityKg: 950,
    hazardClass: 'کلاس ۳ / ۶.۱ - مایع اشتعال‌پذیر (شعله نامرئی) و سمی حاد',
    nfpa: { health: 1, flammability: 3, instability: 0, special: '' },
    ghsPictograms: ['flammable', 'toxic', 'health_hazard'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مهندس آرش شریفی (مدیر HSE)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر (DANGER): سمی در تماس پوستی، استنشاق و بلع (خطر کوری و مرگ) + اشتعال با شعله آبی کم‌رنگ نامرئی. (NFPA: 1-3-0)',
    sdsRevisionDate: '2025-12-01',
    incompatibleWith: ['اکسیدکننده‌های قوی', 'فلزات قلیایی (سدیم/پتاسیم)', 'اسیدهای معدنی قوی'],
    firstAidMeasures:
      'حتی جذب پوستی نیز سمی است؛ فوراً با آب فراوان شسته شود و در هرگونه تماس یا بلع مشکوک فوراً به اورژانس بیمارستانی اعزام گردد.',
    ppeRequired: ['دستکش بوتیل یا نیتریل', 'ماسک فیلتردار AX (حلال‌های کم‌جوش) یا هوای فشرده', 'عینک ایمنی'],
    expirationDate: '2028-12-01'
  }),

  makeTemplate('tpl_ammonia', 'گازهای سمی و تحت فشار', 'SDS_16_GHS', {
    tradeName: 'آمونیاک بی‌آب (تبرید و تصفیه)',
    chemicalName: 'Ammonia, anhydrous (NH₃)',
    casNumber: '7664-41-7',
    unNumber: 'UN 1005',
    supplier: 'پتروشیمی رازی / پردیس',
    storageLocation: 'موتورخانه تبرید صنعتی و سیلندرهای تحت فشار',
    quantityKg: 500,
    hazardClass: 'کلاس ۲.۳ - گاز سمی، خورنده تحت فشار',
    nfpa: { health: 3, flammability: 1, instability: 0, special: '' },
    ghsPictograms: ['toxic', 'corrosive', 'compressed_gas', 'environment'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مهندس نرگس کاظمی (کارشناس بهداشت حرفه‌ای)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر (DANGER): گاز سمی و خورنده تحت فشار؛ باعث ادم ریوی و آسیب شدید چشمی می‌شود. سمی برای آبزیان. (NFPA: 3-1-0)',
    sdsRevisionDate: '2025-07-18',
    incompatibleWith: ['کلر و هیپوکلریت‌ها (واکنش انفجاری/کلرامین سمی)', 'مس، برنج و روی (خوردگی شدید شیرآلات)', 'اسیدها و جیوه'],
    firstAidMeasures:
      'انتقال فوری به هوای تازه در جهت خلاف باد؛ شستشوی چشم و پوست با آب فراوان حداقل ۲۰ دقیقه؛ مراقبت تنفسی اورژانسی برای پیشگیری از ادم ریه.',
    ppeRequired: ['ماسک تمام‌صورت با فیلتر آمونیاک K2 یا SCBA', 'لباس ضدگاز بسته در نشتی', 'دستکش بوتیل']
    ,
    expirationDate: '2028-07-18'
  }),

  makeTemplate('tpl_chlorine', 'گازهای سمی و تحت فشار', 'SDS_16_GHS', {
    tradeName: 'گاز کلر صنعتی (سیلندر کلرزنی)',
    chemicalName: 'Chlorine (Cl₂)',
    casNumber: '7782-50-5',
    unNumber: 'UN 1017',
    supplier: 'شرکت کلرپارس',
    storageLocation: 'اتاقک مجهز کلرزنی با اسکرابر خنثی‌سازی',
    quantityKg: 400,
    hazardClass: 'کلاس ۲.۳ / ۵.۱ - گاز بسیار سمی کشنده، اکسیدکننده و خورنده',
    nfpa: { health: 4, flammability: 0, instability: 0, special: 'OX' },
    ghsPictograms: ['toxic', 'oxidizer', 'corrosive', 'compressed_gas', 'environment'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'دکتر مریم رضایی / مهندس شریفی',
    employerAccessVerified: true,
    productLabelSummary: 'خطر مهلک (DANGER): مرگبار در استنشاق! گاز اکسیدکننده تحت فشار (NFPA: 4-0-0-OX).',
    sdsRevisionDate: '2026-03-01',
    incompatibleWith: ['آمونیاک و هیدروکربن‌ها (خطر انفجار)', 'گاز هیدروژن', 'پودر فلزات و مواد قابل اشتعال'],
    firstAidMeasures:
      'خروج فوری در جهت مخالف باد با دستگاه SCBA؛ استراحت مطلق مصدوم در حالت نیمه‌نشسته (حتی در علائم خفیف) و انتقال فوری به بیمارستان به علت خطر تاخیری ادم ریوی.',
    ppeRequired: ['دستگاه تنفسی مستقل SCBA الزامی در نشت', 'سنسور کلر فردی Cl₂', 'لباس ضداسید و چکمه'],
    expirationDate: '2029-03-01',
    workerSimpleCard: {
      chemicalName: 'گاز کلر (بوی تند شبیه استخر بسیار غلیظ)',
      generalHazards: 'گاز زرد-سبز بسیار سمی و کشنده که حتی در غلظت کم باعث خفگی و سوختگی ریه می‌شود و آتش را تشدید می‌کند.',
      firstAidSimple:
        'فوری خلاف جهت باد فرار کنید و به فضای باز و مرتفع بروید (گاز کلر سنگین است و پایین جمع می‌شود). اگر استنشاق شد فرد باید بدون دویدن استراحت کند و سریع به پزشک برسد.',
      storageAndHandlingSimple: 'سیلندر فقط در اتاقک کلرزنی مجهز به دتکتور و سیستم شستشوی گاز (اسکرابر) نگهداری و با زنجیر مهار شود.',
      emergencyActionSimple: 'آژیر تخلیه کلر را بزنید؛ فقط تیم واکنش اضطراری با کپسول هوای SCBA و کیت پلمب نشت کلر وارد شود.'
    }
  }),

  makeTemplate('tpl_hypochlorite', 'اکسیدکننده‌ها و گندزداها', 'SDS_16_GHS', {
    tradeName: 'هیپوکلریت سدیم ۱۵٪ (آب ژاول صنعتی)',
    chemicalName: 'Sodium Hypochlorite Solution (NaOCl)',
    casNumber: '7681-52-9',
    unNumber: 'UN 1791',
    supplier: 'پتروشیمی بندر امام / کلرپارس',
    storageLocation: 'مخازن پلی‌اتیلنی گندزدایی تصفیه‌خانه',
    quantityKg: 1800,
    hazardClass: 'کلاس ۸ / ۵.۱ - مایع خورنده و اکسیدکننده',
    nfpa: { health: 3, flammability: 0, instability: 1, special: 'OX' },
    ghsPictograms: ['corrosive', 'environment'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مهندس نرگس کاظمی (کارشناس بهداشت حرفه‌ای)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر (DANGER): خورنده پوست و چشم. تماس با اسیدها گاز بسیار سمی کلر آزاد می‌کند! (NFPA: 3-0-1-OX)',
    sdsRevisionDate: '2025-11-20',
    incompatibleWith: ['هرگونه اسید (تولید گاز سمی کلر)', 'آمونیاک و آمین‌ها', 'مواد آلی و احیاکننده'],
    firstAidMeasures:
      'شستشوی فوری پوست و چشم با آب زیاد حداقل ۱۵ دقیقه. در صورت آزاد شدن گاز کلر، انتقال فوری مصدوم به هوای آزاد.',
    ppeRequired: ['عینک ایمنی + شیلد', 'دستکش نیتریل یا PVC', 'پیش‌بند ضد مواد شیمیایی'],
    expirationDate: '2028-11-20'
  }),

  makeTemplate('tpl_h2o2', 'اکسیدکننده‌ها و گندزداها', 'SDS_16_GHS', {
    tradeName: 'پراکسید هیدروژن ۵۰٪ (آب اکسیژنه صنعتی)',
    chemicalName: 'Hydrogen Peroxide 50% (H₂O₂)',
    casNumber: '7722-84-1',
    unNumber: 'UN 2014',
    supplier: 'شیمیایی ساینا / اراک',
    storageLocation: 'انبار اکسیدکننده‌ها (محیط خنک با مخزن دارای سوپاپ تنفس)',
    quantityKg: 750,
    hazardClass: 'کلاس ۵.۱ / ۸ - اکسیدکننده قوی و خورنده',
    nfpa: { health: 3, flammability: 0, instability: 1, special: 'OX' },
    ghsPictograms: ['oxidizer', 'corrosive', 'exclamation'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مهندس آرش شریفی (مدیر HSE)',
    employerAccessVerified: true,
    productLabelSummary: 'خطر (DANGER): اکسیدکننده قوی؛ ممکن است در تماس با مواد قابل احتراق باعث آتش‌سوزی شدید شود + خورنده شدید چشم. (NFPA: 3-0-1-OX)',
    sdsRevisionDate: '2025-05-14',
    incompatibleWith: ['مواد آلی، چوب، کاغذ و روغن (خطر خوداشتعالی)', 'فلزات واسطه (آهن، مس) و ناخالصی‌ها (تجزیه و انفجار ظرف)'],
    firstAidMeasures:
      'شستشوی فوری چشم و پوست با آب زیاد (سفید شدن موقت پوست نشانه اکسیداسیون سطحی است). نشت روی لباس را فوراً بشویید تا پس از خشک شدن آتش نگیرد.',
    ppeRequired: ['شیلد محافظ صورت', 'دستکش نیتریل یا بوتیل (از دستکش چرمی یا پنبه‌ای استفاده نشود)', 'لباس مقاوم در برابر مواد شیمیایی'],
    expirationDate: '2028-05-14'
  }),

  makeTemplate('tpl_hydraulic_hfc', 'روانکارها و سیالات صنعتی', 'MSDS_9', {
    tradeName: 'روغن هیدرولیک ضد آتش HFC-46',
    chemicalName: 'Water-Glycol Hydraulic Fluid (Ethylene Glycol blend)',
    casNumber: '107-21-1',
    unNumber: 'UN Non-Regulated',
    supplier: 'نفت بهران صنعت',
    storageLocation: 'انبار روغن و روانکارهای خط نورد',
    quantityKg: 8000,
    hazardClass: 'کلاس ۹ - سیال صنعتی کم‌خطر با سمیت خفیف در بلع',
    nfpa: { health: 1, flammability: 1, instability: 0, special: '' },
    ghsPictograms: ['exclamation'],
    documentStandard: 'MSDS_9',
    preparedBy: 'مهندس آرش شریفی (مدیر HSE)',
    employerAccessVerified: true,
    productLabelSummary: 'هشدار (WARNING): در صورت بلع زیان‌آور است (حاوی اتیلن گلیکول). از تماس طولانی پوستی بپرهیزید. (NFPA: 1-1-0)',
    sdsRevisionDate: '2025-08-15',
    incompatibleWith: ['اکسیدکننده‌های قوی'],
    firstAidMeasures:
      'در صورت تماس با چشم با آب شستشو شود. در صورت بلع تحریک به استفراغ نشود و فوراً به پزشک مراجعه شود.',
    ppeRequired: ['دستکش نیتریل', 'عینک ایمنی محافظ پاشش'],
    expirationDate: '2028-08-15'
  }),

  makeTemplate('tpl_mobilgear_600xp', 'روانکارها و سیالات صنعتی', 'SDS_16_GHS', {
    tradeName: 'روغن چرخ‌دنده صنعتی Mobilgear 600 XP 220',
    chemicalName: 'Severely Hydrotreated Mineral Base Oil + Sulfur-Phosphorus EP Additives',
    casNumber: '64742-54-7 / 64742-65-0',
    unNumber: 'UN Non-Regulated',
    supplier: 'ExxonMobil (شرکت Mobil)',
    manufacturerName: 'ExxonMobil / Mobil',
    storageLocation: 'انبار روانکارهای صنعتی — بخش تجهیزات دوار و گیربکس‌ها',
    quantityKg: 2080,
    hazardClass: 'غیرطبقه‌بندی‌شده به عنوان ماده حاد GHS — روغن پایه تصفیه هیدروژنی (DMSO < 3%) با افزودنی فشارپذیر',
    nfpa: { health: 0, flammability: 1, instability: 0, special: '' },
    ghsPictograms: ['exclamation'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'مترجم تخصصی HSE — استخراج‌شده از SDS رسمی انگلیسی ExxonMobil',
    employerAccessVerified: true,
    sourceVerificationType: 'manufacturer_official',
    originalDocLanguage: 'en',
    translatedFromEnglish: true,
    purityAndAdditiveNotes:
      'روغن پایه معدنی شدیداً تصفیه‌شده با استخراج DMSO کمتر از ۳٪ وزنی (مطابق معیار IP 346؛ غیرسرطان‌زا) همراه با بسته افزودنی اختصاصی گوگرد-فسفر و آمین‌های ضدسایش Mobil. با وجود کاربرد یکسان به عنوان «روغن چرخ‌دنده»، به دلیل خلوص بالاتر روغن پایه و نوع افزودنی‌ها، نقطه اشتعال، حساسیت‌زایی پوستی و حد مواجهه با نمونه‌های تولیدی شرکت‌های دیگر (مانند پرشین ساین) متفاوت است.',
    manufacturerVarianceHighlights: [
      'درجه خلوص روغن پایه: Hydrotreated با شاخص IP 346 < 3% DMSO Extract',
      'نقطه اشتعال باز (COC): حداقل ۲۰۰ درجه سانتی‌گراد (ASTM D92)',
      'افزودنی فشارپذیر (EP): فرمولاسیون انحصاری ExxonMobil — نیاز به احتیاط در تماس پوستی طولانی و تزریق پرفشار',
      'منبع مرجع: SDS ۱۶ بخشی رسمی انگلیسی شرکت ExxonMobil ترجمه‌شده به فارسی (برتری قطعی بر برگه عمومی NIOSH/CCOHS)'
    ],
    productLabelSummary:
      'Mobilgear 600 XP 220 (تولید Mobil): تماس مکرر ممکن است باعث خشکی پوست شود. در اسپری/پاشش پرفشار، تزریق زیرپوستی اورژانس جراحی است! (NFPA: 0-1-0)',
    sdsRevisionDate: '2025-10-12',
    incompatibleWith: ['اکسیدکننده‌های قوی', 'اسید نیتریک غلیظ و پرمنگنات‌ها'],
    firstAidMeasures:
      'در تماس پوستی با آب و صابون بشویید. در تزریق تصادفی با گریس/روغن پرفشار (حتی با زخم ظاهری کوچک)، اعزام اورژانسی به جراح ظرف ۶ ساعت الزامی است.',
    ppeRequired: ['دستکش نیتریل مقاوم در برابر هیدروکربن', 'عینک ایمنی محافظ پاشش', 'لباس کار مقاوم به روغن'],
    expirationDate: '2028-10-12',
    sds16Sections: {
      sec01_identification: {
        ghsIdentifier: 'Mobilgear 600 XP 220 (روغن چرخ‌دنده صنعتی فشارپذیر)',
        otherIdentifiers: 'کد محصول ExxonMobil: 201560401220 | گرید ویسکوزیته: ISO VG 220',
        recommendedUseAndRestrictions: 'روانکار دنده‌های صنعتی سنگین و یاتاقان‌ها؛ به عنوان حلال یا سوخت استفاده نشود.',
        supplierDetails: 'شرکت تولیدکننده: ExxonMobil Corporation (برند Mobil) — ترجمه‌شده از SDS اصلی انگلیسی تولیدکننده',
        emergencyPhone: 'اورژانس کارخانه ۱۱۵ / شماره اضطراری بین‌المللی Chemtrec: +1-703-527-3887'
      },
      sec09_physicalChemical: {
        appearance: 'مایع شفاف کهربایی مایل به قهوه‌ای',
        odor: 'بوی ملایم مشخصه هیدروکربن نفتی',
        odorThresholdAndPh: 'نامشخص / غیرقابل اعمال (فاقد آب)',
        meltingAndFreezingPoint: 'نقطه ریزش (Pour Point): حدود ۱۵- درجه سانتی‌گراد',
        initialBoilingPointAndRange: 'بالای ۳۱۶ درجه سانتی‌گراد (۶۰۰ درجه فارنهایت)',
        flashPoint: 'حداقل ۲۰۰ درجه سانتی‌گراد (روش بوته باز کلیولند ASTM D92)',
        evaporationRate: 'بسیار کند (کمتر از ۰.۰۱ نسبت به n-بوتیل استات)',
        flammabilitySolidGas: 'مایع قابل احتراق رده NFPA کلاس IIIB',
        explosiveLimitsUpperLower: 'حد پایین ۰.۹٪ — حد بالا ۷.۰٪ (برای میست روغن در هوا)',
        vaporPressure: 'کمتر از ۰.۰۱۳ کیلوپاسکال در ۲۰ درجه سانتی‌گراد',
        vaporDensity: 'بیش از ۲.۰ (نسبت به هوا)',
        relativeDensity: '۰.۸۹۳ در ۱۵.۶ درجه سانتی‌گراد',
        solubility: 'ناچیز در آب (نامحلول)',
        partitionCoefficientOctanolWater: 'log Kow > 3.5 (پتانسیل تجمع در چربی در بخش‌های سنگین)',
        autoIgnitionTemp: 'بیش از ۳۲۰ درجه سانتی‌گراد',
        decompositionTemp: 'در دماهای بالا (>۲۵۰°C) گازهای گوگرددار و اکسیدهای کربن آزاد می‌کند',
        viscosity: '۲۲۰ سانتی‌استوک (mm²/s) در ۴۰ درجه سانتی‌گراد | ۱۹.۰ cSt در ۱۰۰°C'
      }
    } as any
  }),

  makeTemplate('tpl_persiansine_gear', 'روانکارها و سیالات صنعتی', 'SDS_16_GHS', {
    tradeName: 'روغن چرخ‌دنده صنعتی پرشین ساین ISO VG 220',
    chemicalName: 'Solvent-Refined Mineral Oil + Persian Sine EP/Anti-Wear Additive Package',
    casNumber: '64742-65-0 / 64741-88-4 (مخلوط پالایشگاهی سازنده)',
    unNumber: 'UN Non-Regulated',
    supplier: 'شرکت پرشین ساین (Persian Sine)',
    manufacturerName: 'شرکت پرشین ساین',
    storageLocation: 'انبار روانکارهای صنعتی — پالت تولیدکنندگان داخلی',
    quantityKg: 1850,
    hazardClass: 'مایع صنعتی نیازمند احتیاط پوستی و چشمی (مطابق آنالیز مواد اولیه پرشین ساین)',
    nfpa: { health: 1, flammability: 1, instability: 0, special: '' },
    ghsPictograms: ['exclamation', 'environment'],
    documentStandard: 'SDS_16_GHS',
    preparedBy: 'استخراج‌شده از برگه فنی و ایمنی اختصاصی شرکت تولیدکننده پرشین ساین',
    employerAccessVerified: true,
    sourceVerificationType: 'manufacturer_official',
    originalDocLanguage: 'fa',
    translatedFromEnglish: false,
    purityAndAdditiveNotes:
      'با وجود کاربرد یکسان با Mobilgear (روغن چرخ‌دنده ISO VG 220) و شباهت کلی فرآیند تولید، روغن پایه و افزودنی‌های مصرفی شرکت پرشین ساین از نظر درجه خلوص، برش تقطیری، باقی‌مانده آروماتیک و افزودنی‌های ضداکسیداسیون/فشارپذیر با شرکت Mobil متفاوت است؛ لذا ارزیابی مواجهه میست روغنی، نقطه اشتعال و اثرات پوستی باید دقیقاً بر اساس همین SDS تولیدکننده انجام شود و نه برگه Mobil یا راهنمای کلی NIOSH/WHO.',
    manufacturerVarianceHighlights: [
      'تفاوت خلوص مواد اولیه: استفاده از روغن پایه تصفیه حلالی و بسته افزودنی متفاوت با نمونه ExxonMobil',
      'امتیاز سلامت NFPA 704 برابر ۱ (نیاز به کنترل شدیدتر میست روغنی و حساسیت پوستی در مقایسه با گرید Ultra-Refined موبیل)',
      'نقطه اشتعال باز حدود ۱۸۸ تا ۱۹۶ درجه سانتی‌گراد بسته به بچ تولیدی (کمی پایین‌تر از Mobilgear 600 XP)',
      'دارای هشدار زیست‌محیطی برای رهاسازی در آب‌های سطحی به دلیل افزودنی روی/فسفر'
    ],
    productLabelSummary:
      'روغن چرخ‌دنده پرشین ساین VG 220: از تنفس مه روغن (حد مجاز TLV: 5 mg/m³) و تماس طولانی پوستی پرهیز شود. ورود به فاضلاب ممنوع! (NFPA: 1-1-0)',
    sdsRevisionDate: '2026-01-20',
    incompatibleWith: ['اکسیدکننده‌های قوی', 'اسیدها و بازهای غلیظ', 'کلر و پراکسیدها'],
    firstAidMeasures:
      'در تماس با چشم حداقل ۱۵ دقیقه با آب تمیز بشویید. در تماس پوستی لباس آلوده را خارج کرده و پوست را با آب و صابون بشویید. در استنشاق مه غلیظ روغن به هوای آزاد منتقل شود.',
    ppeRequired: ['دستکش نیتریل صنعتی', 'عینک ایمنی محافظ پاشش', 'ماسک P2 در عملیات اسپری یا دمای بالا'],
    expirationDate: '2029-01-20'
  })
];

export function createChemicalFromTemplate(
  tpl: SuggestedChemicalTemplate,
  overrides?: Partial<ChemicalItem>
): Omit<ChemicalItem, 'id' | 'companyId'> {
  return {
    ...tpl.item,
    ...overrides,
    sdsRevisionDate: overrides?.sdsRevisionDate || tpl.item.sdsRevisionDate
  };
}

/**
 * داده‌های اولیه شرکت مجتمع فولاد (شامل ۱ برگه قدیمی‌تر از ۳ سال برای نمایش هشدار قانون به‌روزرسانی ۳ ساله WHMIS)
 */
export function createSeedChemicalsFoolad(): ChemicalItem[] {
  const tplSulfuric = SUGGESTED_CHEMICALS_CATALOG.find(t => t.templateId === 'tpl_sulfuric_acid')!;
  const tplAcetone = SUGGESTED_CHEMICALS_CATALOG.find(t => t.templateId === 'tpl_acetone')!;
  const tplHydraulic = SUGGESTED_CHEMICALS_CATALOG.find(t => t.templateId === 'tpl_hydraulic_hfc')!;

  return [
    {
      ...createChemicalFromTemplate(tplSulfuric),
      id: 'chem_01',
      companyId: 'comp_foolad'
    },
    {
      ...createChemicalFromTemplate(tplAcetone, {
        tradeName: 'استون شستشوی کارگاهی ۹۹٪ (نیازمند بازنگری ۳ ساله)',
        storageLocation: 'کابینت ایمنی کارگاه نت و رنگ‌کاری',
        quantityKg: 350,
        sdsRevisionDate: '2022-04-10', // بیش از ۳ سال قدمت -> فعال‌سازی هشدار WHMIS
        expirationDate: '2025-04-10'
      }),
      id: 'chem_03',
      companyId: 'comp_foolad'
    },
    {
      ...createChemicalFromTemplate(tplHydraulic),
      id: 'chem_02',
      companyId: 'comp_foolad'
    }
  ];
}

/**
 * داده‌های اولیه شرکت پتروشیمی (واحد الفین و آروماتیک)
 */
export function createSeedChemicalsPetro(): ChemicalItem[] {
  const tplBenzene = SUGGESTED_CHEMICALS_CATALOG.find(t => t.templateId === 'tpl_benzene')!;
  const tplToluene = SUGGESTED_CHEMICALS_CATALOG.find(t => t.templateId === 'tpl_toluene')!;
  const tplChlorine = SUGGESTED_CHEMICALS_CATALOG.find(t => t.templateId === 'tpl_chlorine')!;

  return [
    {
      ...createChemicalFromTemplate(tplBenzene),
      id: 'chem_p1',
      companyId: 'comp_petro'
    },
    {
      ...createChemicalFromTemplate(tplToluene),
      id: 'chem_p2',
      companyId: 'comp_petro'
    },
    {
      ...createChemicalFromTemplate(tplChlorine),
      id: 'chem_p3',
      companyId: 'comp_petro'
    }
  ];
}
