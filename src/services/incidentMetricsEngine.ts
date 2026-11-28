// ============================================================================
// Occupational Incident Metrics & ACGIH / ILO / OSHA Calculation Engine
// موتور محاسبات شاخص‌های استاندارد حوادث ناشی از کار (FR, SR, IR, FSI)
// منطبق با ماده ۶۰ قانون تأمین اجتماعی، استاندارد ILO/ANSI و OSHA (مرجع ACGIH.ir)
// ============================================================================

import {
  Incident,
  IncidentMetricsResult,
  IncidentMonthlyTrendPoint,
  IncidentScopeBreakdownItem,
  IncidentScopeType,
  SafetyBenchmarkTone,
  WorkplaceExposureConfig
} from '../types';

/** استاندارد کنفرانس بین‌المللی آمارشناسان کار (۱۹۷۴): معادل هر مورد فوت = ۷۵۰۰ روز کاری ازدست‌رفته */
export const FATALITY_DAYS_EQUIVALENT = 7500;

/** حداقل مدت استراحت پزشکی برای ورود حادثه به محاسبات رسمی شاخص‌های LTI (۲۴ ساعت) */
export const MIN_LTI_REST_HOURS = 24;

export const INCIDENT_SCOPE_META: Record<
  IncidentScopeType,
  {
    labelFa: string;
    shortLabelFa: string;
    legalNoteFa: string;
  }
> = {
  inside_workshop: {
    labelFa: 'درون‌کارگاهی (محیط کارگاه، انبار، محوطه و تأسیسات)',
    shortLabelFa: 'درون‌کارگاهی',
    legalNoteFa: 'حوادث حین انجام وظیفه در محدوده فیزیکی کارگاه و تأسیسات وابسته'
  },
  mission: {
    labelFa: 'خارج از کارگاه به دستور کارفرما (مأموریت کاری)',
    shortLabelFa: 'مأموریت کاری',
    legalNoteFa: 'حوادث رخ‌داده حین انجام مأموریت اداری یا عملیاتی به دستور کارفرما'
  },
  commuting: {
    labelFa: 'حوادث رفت‌وآمد (مسیر منزل تا کارگاه و بالعکس — ماده ۶۰)',
    shortLabelFa: 'رفت‌وآمد (ماده ۶۰)',
    legalNoteFa: 'حوادث مسیر متعارف رفت از منزل به کارگاه و بازگشت طبق ماده ۶۰ قانون تأمین اجتماعی'
  }
};

const EXPOSURE_STORAGE_PREFIX = 'hse_workplace_exposure_v1_';

function roundTo(val: number, decimals = 2): number {
  if (!Number.isFinite(val)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

/**
 * خواندن تنظیمات نفر-ساعت و میانگین پرسنل فعال دوره برای شرکت جاری
 * در صورت نبود تنظیمات ذخیره‌شده، برآورد واقعی بر اساس پرسنل شرکت تولید می‌شود
 */
export function getWorkplaceExposure(
  companyId: string,
  fallbackEmployeeCount = 0
): WorkplaceExposureConfig {
  const storageKey = `${EXPOSURE_STORAGE_PREFIX}${companyId}`;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WorkplaceExposureConfig>;
      const totalManHours = Math.max(1, Number(parsed.totalManHours) || 0);
      const averageActiveWorkers = Math.max(1, Number(parsed.averageActiveWorkers) || 0);
      if (totalManHours > 0 && averageActiveWorkers > 0) {
        return {
          companyId,
          periodLabel: parsed.periodLabel || 'دوره فصلی جاری (۹۰ روزه)',
          totalManHours,
          averageActiveWorkers,
          updatedAt: parsed.updatedAt || new Date().toISOString().substring(0, 10)
        };
      }
    }
  } catch {
    // ignore storage errors
  }

  // Default realistic exposure: ~208 hrs/month × 3 months (quarter) per active worker
  const defaultWorkers =
    companyId === 'comp_foolad'
      ? Math.max(fallbackEmployeeCount, 285)
      : Math.max(fallbackEmployeeCount, 80);
  const defaultManHours = defaultWorkers * 620; // ~3 months full-time industrial operation

  return {
    companyId,
    periodLabel: 'دوره فصلی جاری (۳ ماهه)',
    totalManHours: defaultManHours,
    averageActiveWorkers: defaultWorkers,
    updatedAt: new Date().toISOString().substring(0, 10)
  };
}

export function saveWorkplaceExposure(
  companyId: string,
  partial: Partial<WorkplaceExposureConfig>
): WorkplaceExposureConfig {
  const current = getWorkplaceExposure(companyId);
  const next: WorkplaceExposureConfig = {
    companyId,
    periodLabel: (partial.periodLabel ?? current.periodLabel).trim() || 'دوره عملیاتی جاری',
    totalManHours: Math.max(1, Math.round(Number(partial.totalManHours ?? current.totalManHours) || 1)),
    averageActiveWorkers: Math.max(
      1,
      Math.round(Number(partial.averageActiveWorkers ?? current.averageActiveWorkers) || 1)
    ),
    updatedAt: new Date().toISOString().substring(0, 10)
  };

  try {
    window.localStorage.setItem(`${EXPOSURE_STORAGE_PREFIX}${companyId}`, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

/** تشخیص قلمرو حقوقی پیش‌فرض برای رکوردهای قدیمی فاقد scopeType */
export function resolveIncidentScope(inc: Incident): IncidentScopeType {
  if (inc.scopeType) return inc.scopeType;
  const text = `${inc.title} ${inc.location} ${inc.description}`;
  if (/رفت‌وآمد|رفت و آمد|سرویس ایاب|مسیر منزل/.test(text)) return 'commuting';
  if (/ماموریت|مأموریت|خارج از کارگاه/.test(text)) return 'mission';
  return 'inside_workshop';
}

/** محاسبه روزهای کاری ازدست‌رفته رسمی برای هر حادثه (تقویمی + فوت×۷۵۰۰ + ازکارافتادگی) */
export function getIncidentChargedDays(inc: Incident): {
  calendarDays: number;
  fatalityCount: number;
  fatalityChargeDays: number;
  permanentDisabilityDays: number;
  totalChargedDays: number;
} {
  const calendarDays = Math.max(0, Number(inc.lostWorkDays || 0));
  const fatalityCount = Math.max(
    0,
    Number(inc.fatalityCount !== undefined ? inc.fatalityCount : inc.severity === 'fatal' ? 1 : 0)
  );
  const fatalityChargeDays = fatalityCount * FATALITY_DAYS_EQUIVALENT;
  const permanentDisabilityDays = Math.max(0, Number(inc.permanentDisabilityDays || 0));
  const totalChargedDays = calendarDays + fatalityChargeDays + permanentDisabilityDays;

  return {
    calendarDays,
    fatalityCount,
    fatalityChargeDays,
    permanentDisabilityDays,
    totalChargedDays
  };
}

/**
 * شرط ورود حادثه به شاخص‌های رسمی (Lost-Time Injury / LTI):
 * ۱) رویداد از نوع شبه‌حادثه یا شرایط ناایمن نباشد (مگر اینکه صراحتاً آسیب با استراحت ≥۲۴ ساعت داشته باشد)
 * ۲) حداقل ۲۴ ساعت استراحت پزشکی، یا حداقل ۱ روز کاری ازدست‌رفته، یا فوت / ازکارافتادگی دائم داشته باشد
 */
export function isQualifyingLostTimeIncident(inc: Incident): boolean {
  const days = getIncidentChargedDays(inc);
  const restHours =
    inc.restDurationHours !== undefined
      ? Math.max(0, Number(inc.restDurationHours))
      : days.calendarDays * 24;

  const isNearMissOrUnsafe = inc.type === 'near_miss' || inc.type === 'unsafe_condition';
  if (isNearMissOrUnsafe) {
    return Boolean(inc.isLostTimeInjury && (restHours >= MIN_LTI_REST_HOURS || days.totalChargedDays > 0));
  }

  if (days.fatalityCount > 0 || days.permanentDisabilityDays > 0) return true;
  if (restHours >= MIN_LTI_REST_HOURS) return true;
  if (days.calendarDays >= 1) return true;
  if (inc.isLostTimeInjury === true) return true;

  return false;
}

const PERSIAN_MONTH_SHORT: Record<string, string> = {
  '01': 'ژانویه',
  '02': 'فوریه',
  '03': 'مارس',
  '04': 'آوریل',
  '05': 'مه',
  '06': 'ژوئن',
  '07': 'جولای',
  '08': 'آگوست',
  '09': 'سپتامبر',
  '10': 'اکتبر',
  '11': 'نوامبر',
  '12': 'دسامبر'
};

function formatMonthLabelFa(monthKey: string): string {
  const [yr, mo] = monthKey.split('-');
  if (!yr || !mo) return monthKey;
  return `${PERSIAN_MONTH_SHORT[mo] || mo} ${yr}`;
}

/**
 * هسته اصلی محاسبه شاخص‌های حوادث (FR, SR, IR, FSI) و قضاوت هوشمند عملکرد ایمنی
 */
export function calculateIncidentMetrics(
  incidents: Incident[],
  exposure: WorkplaceExposureConfig
): IncidentMetricsResult {
  const safeManHours = Math.max(1, Number(exposure.totalManHours) || 1);
  const safeWorkers = Math.max(1, Number(exposure.averageActiveWorkers) || 1);

  let injuryEventsCount = 0;
  let qualifyingLtiCount = 0;
  let nonQualifyingMinorCount = 0;
  let nearMissAndUnsafeCount = 0;

  let calendarLostDays = 0;
  let fatalityCount = 0;
  let fatalityChargeDays = 0;
  let permanentDisabilityDays = 0;

  const scopeMap: Record<IncidentScopeType, IncidentScopeBreakdownItem> = {
    inside_workshop: {
      scopeType: 'inside_workshop',
      labelFa: INCIDENT_SCOPE_META.inside_workshop.labelFa,
      shortLabelFa: INCIDENT_SCOPE_META.inside_workshop.shortLabelFa,
      totalCount: 0,
      ltiCount: 0,
      lostDays: 0
    },
    mission: {
      scopeType: 'mission',
      labelFa: INCIDENT_SCOPE_META.mission.labelFa,
      shortLabelFa: INCIDENT_SCOPE_META.mission.shortLabelFa,
      totalCount: 0,
      ltiCount: 0,
      lostDays: 0
    },
    commuting: {
      scopeType: 'commuting',
      labelFa: INCIDENT_SCOPE_META.commuting.labelFa,
      shortLabelFa: INCIDENT_SCOPE_META.commuting.shortLabelFa,
      totalCount: 0,
      ltiCount: 0,
      lostDays: 0
    }
  };

  const monthBuckets = new Map<
    string,
    { totalEvents: number; ltiCount: number; lostDays: number }
  >();

  for (const inc of incidents) {
    const scope = resolveIncidentScope(inc);
    const charged = getIncidentChargedDays(inc);
    const isLti = isQualifyingLostTimeIncident(inc);
    const isNearMiss = inc.type === 'near_miss' || inc.type === 'unsafe_condition';

    if (isNearMiss) {
      nearMissAndUnsafeCount += 1;
    } else {
      injuryEventsCount += 1;
    }

    if (isLti) {
      qualifyingLtiCount += 1;
      calendarLostDays += charged.calendarDays;
      fatalityCount += charged.fatalityCount;
      fatalityChargeDays += charged.fatalityChargeDays;
      permanentDisabilityDays += charged.permanentDisabilityDays;
    } else if (!isNearMiss) {
      nonQualifyingMinorCount += 1;
    }

    const sBucket = scopeMap[scope];
    sBucket.totalCount += 1;
    if (isLti) {
      sBucket.ltiCount += 1;
      sBucket.lostDays += charged.totalChargedDays;
    }

    const monthKey =
      inc.occurredDate && inc.occurredDate.length >= 7
        ? inc.occurredDate.substring(0, 7)
        : new Date().toISOString().substring(0, 7);
    const mBucket = monthBuckets.get(monthKey) || { totalEvents: 0, ltiCount: 0, lostDays: 0 };
    mBucket.totalEvents += 1;
    if (isLti) {
      mBucket.ltiCount += 1;
      mBucket.lostDays += charged.totalChargedDays;
    }
    monthBuckets.set(monthKey, mBucket);
  }

  const totalDaysLost = calendarLostDays + fatalityChargeDays + permanentDisabilityDays;

  // 1. Frequency Rate (FR)
  const frIlo = roundTo((qualifyingLtiCount * 1_000_000) / safeManHours, 2);
  const frOsha = roundTo((qualifyingLtiCount * 200_000) / safeManHours, 2);

  // 2. Severity Rate (SR)
  const srIlo = roundTo((totalDaysLost * 1_000) / safeManHours, 3);
  const srOsha = roundTo((totalDaysLost * 200_000) / safeManHours, 2);
  const srUs = roundTo((totalDaysLost * 1_000_000) / safeManHours, 2);

  // 3. Incidence Rate (IR) — per 1,000 average workers
  const ir = roundTo((qualifyingLtiCount * 1_000) / safeWorkers, 2);
  const irAllEvents = roundTo((incidents.length * 1_000) / safeWorkers, 2);

  // 4. Frequency-Severity Index (FSI)
  const fsi = roundTo(Math.sqrt((frIlo * srIlo) / 1_000), 3);

  // 5. Automated Performance Benchmarking (قضاوت هوشمند عملکرد ایمنی)
  let frStatusFa: string;
  let frTone: SafetyBenchmarkTone;
  if (frIlo <= 10) {
    frStatusFa = 'خیلی خوب (Very Good)';
    frTone = 'good';
  } else if (frIlo <= 20) {
    frStatusFa = 'نیازمند بهبود (Needs Improvement)';
    frTone = 'warning';
  } else {
    frStatusFa = 'بحرانی / نیازمند اقدام فوری';
    frTone = 'critical';
  }

  let srStatusFa: string;
  let srTone: SafetyBenchmarkTone;
  if (srIlo < 1) {
    srStatusFa = 'خوب (Good)';
    srTone = 'good';
  } else {
    srStatusFa = 'نیازمند مداخله و بررسی فنی';
    srTone = 'critical';
  }

  let fsiDriver: 'none' | 'frequency' | 'severity' | 'balanced' = 'none';
  let fsiAnalysisFa = '';

  if (qualifyingLtiCount === 0 || totalDaysLost === 0) {
    fsiDriver = 'none';
    fsiAnalysisFa =
      'هیچ حادثه منجر به غیبت از کار (با استراحت ≥ ۲۴ ساعت) در این دوره ثبت نشده است؛ شاخص ترکیبی FSI در سطح صفر (وضعیت ایده‌آل ایمنی) قرار دارد.';
  } else if (fatalityCount > 0 || permanentDisabilityDays > 0 || (srIlo >= 1 && frIlo <= 10)) {
    fsiDriver = 'severity';
    fsiAnalysisFa =
      fatalityCount > 0
        ? `افزایش شاخص FSI عمدتاً ناشی از شدت بسیار بالای پیامد (${fatalityCount} مورد فوت معادل ${fatalityChargeDays.toLocaleString('fa-IR')} روز استاندارد) است و تمرکز فوری باید بر کنترل مخاطرات کشنده باشد.`
        : `تعداد حوادث در محدوده کنترل است اما بالا بودن FSI ناشی از شدت پیامدها و روزهای کاری ازدست‌رفته (SR=${srIlo}) است؛ بازنگری حفاظ‌های مهندسی و کنترل ریسک‌های شدید توصیه می‌شود.`;
  } else if (frIlo > 10 && srIlo < 1) {
    fsiDriver = 'frequency';
    fsiAnalysisFa = `شاخص FSI عمدتاً تحت تأثیر تکرار بالای حوادث (FR=${frIlo}) است در حالی که شدت هر رویداد نسبتاً پایین (SR=${srIlo}) بوده؛ تمرکز بر ایمنی رفتاری، نظارت خط و کاهش شبه‌حوادث اولویت دارد.`;
  } else if (frIlo > 10 && srIlo >= 1) {
    fsiDriver = 'balanced';
    fsiAnalysisFa = `هر دو مؤلفه تکرار (FR=${frIlo}) و شدت (SR=${srIlo}) بالاتر از حد مطلوب هستند؛ اجرای فوری برنامه CAPA و ممیزی فرآیندهای پرخطر ضروری است.`;
  } else {
    fsiDriver = 'balanced';
    fsiAnalysisFa = `شاخص ترکیبی FSI=${fsi} در محدوده ایمن قرار دارد (FR=${frIlo} خیلی خوب و SR=${srIlo} خوب). استمرار تحلیل شبه‌حوادث برای حفظ روند نزولی پیشنهاد می‌شود.`;
  }

  // 6. Real Monthly Series derived strictly from recorded incidents
  const sortedMonths = Array.from(monthBuckets.keys()).sort();
  const monthCount = Math.max(1, sortedMonths.length);
  const perMonthManHours = safeManHours / monthCount;

  const monthlySeries: IncidentMonthlyTrendPoint[] = sortedMonths.map(monthKey => {
    const b = monthBuckets.get(monthKey)!;
    const mFrIlo = roundTo((b.ltiCount * 1_000_000) / perMonthManHours, 2);
    const mSrIlo = roundTo((b.lostDays * 1_000) / perMonthManHours, 3);
    const mFsi = roundTo(Math.sqrt((mFrIlo * mSrIlo) / 1_000), 3);
    return {
      monthKey,
      labelFa: formatMonthLabelFa(monthKey),
      totalEvents: b.totalEvents,
      ltiCount: b.ltiCount,
      lostDays: b.lostDays,
      frIlo: mFrIlo,
      srIlo: mSrIlo,
      fsi: mFsi
    };
  });

  return {
    exposure,
    totalIncidents: incidents.length,
    injuryEventsCount,
    qualifyingLtiCount,
    nonQualifyingMinorCount,
    nearMissAndUnsafeCount,
    calendarLostDays,
    fatalityCount,
    fatalityChargeDays,
    permanentDisabilityDays,
    totalDaysLost,
    frIlo,
    frOsha,
    srIlo,
    srOsha,
    srUs,
    ir,
    irAllEvents,
    fsi,
    evaluation: {
      frStatusFa,
      frTone,
      srStatusFa,
      srTone,
      fsiDriver,
      fsiAnalysisFa
    },
    scopeBreakdown: [scopeMap.inside_workshop, scopeMap.mission, scopeMap.commuting],
    monthlySeries
  };
}
