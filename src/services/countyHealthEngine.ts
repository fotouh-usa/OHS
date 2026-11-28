// ============================================================================
// County Health Center Aggregated Supervision & Benchmarking Engine
// موتور تجمیع، پایش تطبیقی، مانورها و گزارش‌ساز وزارتی مرکز بهداشت شهرستان
// کاملاً مبتنی بر داده‌های تجمیعی و ناشناس‌سازی‌شده (بدون افشای پرونده بالینی انفرادی)
// ============================================================================

import { db, INITIAL_COMPANIES } from './storage';
import { calculateIncidentMetrics, getWorkplaceExposure } from './incidentMetricsEngine';
import { loadEmergencyModuleState } from '../data/emergencySeeds';
import { DrillTypeCode } from '../types/emergency';

export type CountyRiskTier = 'safe' | 'monitoring' | 'critical';
export type MinistryReportPeriodType = 'monthly' | 'quarterly' | 'annual';
export type WorkforceSizeFilter = 'all' | 'small' | 'medium' | 'large';

export interface CountyDrillReportRecord {
  id: string;
  companyId: string;
  companyNameFa: string;
  code: string;
  title: string;
  drillType: DrillTypeCode;
  intervalMonths: 3 | 6 | 12;
  scenarioTitle: string;
  executedDate: string;
  evacuationTimeMin: number;
  participantCount: number;
  overallScorePct: number;
  icsActivated: boolean;
  eccActivated: boolean;
  recoveryTested: boolean;
  strengths: string[];
  weaknesses: string[];
  correctiveActions: string[];
  evaluatorName: string;
}

export interface CountyInspectorNotice {
  id: string;
  companyId: string;
  code: string;
  issuedDate: string;
  dueDate: string;
  severity: 'advisory' | 'warning' | 'urgent_order';
  category: 'medical' | 'hygiene_oel' | 'ergonomics' | 'emergency_drill' | 'committee_capa';
  title: string;
  details: string;
  inspectorName: string;
  capaStatus: 'open' | 'in_progress' | 'verified_closed';
  companyResponse?: string;
}

export interface CountyEnterpriseRecord {
  id: string;
  nameFa: string;
  countyHealthCode: string;
  industry: string;
  city: string;
  hseManagerName: string;
  isLiveConnectedCompany: boolean;
  employeeCount: number;
  riskTier: CountyRiskTier;
  compositeHealthSafetyScore: number; // 0..100 (higher = safer)

  // Aggregated Occupational Medicine (Zero PII)
  periodicExamsCompleted: number;
  periodicExamCoveragePct: number;
  hypertensionCases: number;
  hypertensionRatePer1000: number;
  diabetesCases: number;
  diabetesRatePer1000: number;
  fitCount: number;
  fitWithRestrictionCount: number;
  unfitOrReferralCount: number;
  spirometryNormalPct: number;
  spirometryAbnormalCount: number;
  audiometryNormalPct: number;
  audiometryNihlCount: number;

  // Ergonomics (RULA) & Hygiene OEL
  rulaLowPct: number;
  rulaMediumPct: number;
  rulaHighRiskPct: number;
  noiseAboveOelPct: number;
  chemicalAboveOelCount: number;

  // Incidents & Safe Days
  incidentsThisYear: number;
  ltiCountThisYear: number;
  lostWorkDays: number;
  frIlo: number;
  srIlo: number;
  safeDaysSinceLastLti: number;

  // Emergency Drills (per 4 standard guidelines: 3m Tabletop, 6m Functional, 12m Full-Scale)
  drillsTabletopQuarterDone: number; // target >= 1 per quarter (every 3m)
  drillsFunctionalHalfDone: number;  // target >= 1 per 6m
  drillsFullScaleYearDone: number;   // target >= 1 per 12m
  drillReadinessScorePct: number;
  drillReports: CountyDrillReportRecord[];

  // Technical Protection & Occupational Health Committee + CAPA
  committeeMeetingsHeld: number;
  committeeTargetMeetings: number;
  committeeResolutionsTotal: number;
  committeeResolutionsImplemented: number;
  capaOpenCount: number;
  capaClosedCount: number;
  capaClosurePct: number;
  lastSyncDate: string;
}

export interface CountyMonthlyTrendPoint {
  monthLabelFa: string;
  hypertensionIdentified: number;
  diabetesIdentified: number;
  incidentsCount: number;
  ltiCount: number;
  examCoveragePct: number;
}

export interface CountyDashboardSnapshot {
  countyTitleFa: string;
  generatedAtFa: string;
  periodType: MinistryReportPeriodType;
  periodLabelFa: string;
  totalConnectedEnterprises: number;
  safeEnterprisesCount: number;
  monitoringEnterprisesCount: number;
  criticalEnterprisesCount: number;
  totalCoveredWorkforce: number;
  totalHypertensionCases: number;
  totalDiabetesCases: number;
  hypertensionPrevalencePct: number;
  diabetesPrevalencePct: number;
  totalPeriodicExamsCompleted: number;
  countyExamCoveragePct: number;
  totalIncidentsYear: number;
  totalLtiYear: number;
  totalLostWorkDays: number;
  countySafeDaysWithoutLti: number;
  // Drill monitoring across county (3-tier cadence)
  tabletopCompletedQuarter: number;
  tabletopCompliantEnterprises: number;
  functionalCompletedHalf: number;
  functionalCompliantEnterprises: number;
  fullScaleCompletedYear: number;
  fullScaleCompliantEnterprises: number;
  avgDrillReadinessPct: number;
  enterprises: CountyEnterpriseRecord[];
  allDrillReports: CountyDrillReportRecord[];
  monthlyTrends: CountyMonthlyTrendPoint[];
}

const NOTICES_STORAGE_KEY = 'iohse_county_inspector_notices_v1';

const SEED_NOTICES: CountyInspectorNotice[] = [
  {
    id: 'ntc_01',
    companyId: 'comp_foolad',
    code: 'CH-NTC-1405-104',
    issuedDate: '۱۴۰۵/۰۷/۱۸',
    dueDate: '۱۴۰۵/۰۹/۰۱',
    severity: 'warning',
    category: 'hygiene_oel',
    title: 'اصلاح کنترل مهندسی تراز فشار صوت در سالن ذوب و کوره قوس',
    details:
      'با توجه به تجاوز ۲۴.۵٪ ایستگاه‌های پایش صدا از حد مجاز ۸۵ دسی‌بل و ثبت ۱۴ مورد افت شنوایی شغلی اولیه، ارائه برنامه زمان‌بندی نصب اتاقک آکوستیک و بازرسی استفاده از گوشی حفاظتی الزامی است.',
    inspectorName: 'مهندس شمس (کارشناس مسئول شبکه بهداشت)',
    capaStatus: 'in_progress',
    companyResponse: 'طراحی کابین عایق اپراتور کوره نهایی شده و در مرحله خرید متریال آکوستیک است.'
  },
  {
    id: 'ntc_02',
    companyId: 'comp_foolad',
    code: 'CH-NTC-1405-119',
    issuedDate: '۱۴۰۵/۰۸/۰۵',
    dueDate: '۱۴۰۵/۰۹/۱۵',
    severity: 'advisory',
    category: 'medical',
    title: 'پایش فصلی شاغلین مبتلا به فشار خون بالا در شیفت‌های شب',
    details:
      'توصیه می‌شود برای شاغلین با فشار خون کنترل‌نشده شناسایی‌شده در معاینات ادواری، برنامه غربالگری ماهانه در بهداری کارخانه و آموزش تغذیه اجرا شود.',
    inspectorName: 'مهندس شمس (کارشناس مسئول شبکه بهداشت)',
    capaStatus: 'verified_closed',
    companyResponse: 'کلینیک پایش فشار خون هفتگی در بهداری مجتمع راه‌اندازی شد.'
  },
  {
    id: 'ntc_03',
    companyId: 'comp_kaveh_chem',
    code: 'CH-NTC-1405-128',
    issuedDate: '۱۴۰۵/۰۸/۰۲',
    dueDate: '۱۴۰۵/۰۸/۲۵',
    severity: 'urgent_order',
    category: 'emergency_drill',
    title: 'اخطار مهلت‌دار: عدم اجرای مانور عملیاتی ۶ماهه و کسری پوشش معاینات',
    details:
      'پوشش معاینات ادواری زیر ۷۸٪ بوده و مانور عملیاتی محلی نشت مواد شیمیایی در بازه ۶ماهه برگزار نشده است. مهلت ۲۰ روزه جهت تکمیل و ارسال مستندات صادر می‌گردد.',
    inspectorName: 'مهندس شمس (کارشناس مسئول شبکه بهداشت)',
    capaStatus: 'open'
  },
  {
    id: 'ntc_04',
    companyId: 'comp_pars_auto',
    code: 'CH-NTC-1405-131',
    issuedDate: '۱۴۰۵/۰۸/۰۸',
    dueDate: '۱۴۰۵/۰۹/۲۰',
    severity: 'warning',
    category: 'ergonomics',
    title: 'تعدیل ایستگاه‌های پرخطر ارگونومی (RULA سطح ۳ و ۴) در خط مونتاژ',
    details:
      'بیش از ۲۸٪ ایستگاه‌های ارزیابی‌شده در خط پرس و مونتاژ دارای ریسک ارگونومیک بالا هستند. ارائه طرح جابه‌جایی چرخشی و میزهای تنظیم‌پذیر الزامی است.',
    inspectorName: 'دکتر احمدی (واحد بهداشت حرفه‌ای شهرستان)',
    capaStatus: 'in_progress',
    companyResponse: 'نصب ۶ میز بالابر هیدرولیک در فاز اول آغاز شده است.'
  }
];

export function loadCountyNotices(): CountyInspectorNotice[] {
  try {
    const raw = window.localStorage.getItem(NOTICES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CountyInspectorNotice[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback to seed
  }
  saveCountyNotices(SEED_NOTICES);
  return [...SEED_NOTICES];
}

export function saveCountyNotices(notices: CountyInspectorNotice[]): void {
  try {
    window.localStorage.setItem(NOTICES_STORAGE_KEY, JSON.stringify(notices));
  } catch {
    // ignore quota errors
  }
}

export function addCountyNotice(
  input: Omit<CountyInspectorNotice, 'id' | 'code' | 'issuedDate'>
): CountyInspectorNotice {
  const existing = loadCountyNotices();
  const nextNum = 140 + existing.length;
  const notice: CountyInspectorNotice = {
    ...input,
    id: `ntc_${Date.now()}`,
    code: `CH-NTC-1405-${nextNum}`,
    issuedDate: '۱۴۰۵/۰۸/۲۸'
  };
  const next = [notice, ...existing];
  saveCountyNotices(next);
  return notice;
}

export function updateCountyNoticeStatus(
  noticeId: string,
  capaStatus: CountyInspectorNotice['capaStatus'],
  companyResponse?: string
): CountyInspectorNotice[] {
  const existing = loadCountyNotices();
  const next = existing.map(n =>
    n.id === noticeId
      ? {
          ...n,
          capaStatus,
          companyResponse: companyResponse !== undefined ? companyResponse : n.companyResponse
        }
      : n
  );
  saveCountyNotices(next);
  return next;
}

function classifyRiskTier(score: number): CountyRiskTier {
  if (score >= 78) return 'safe';
  if (score >= 60) return 'monitoring';
  return 'critical';
}

function extractLiveCompanyDrills(companyId: string, companyNameFa: string): {
  tabletop: number;
  functional: number;
  fullScale: number;
  readinessPct: number;
  reports: CountyDrillReportRecord[];
} {
  const emg = loadEmergencyModuleState(companyId, companyNameFa);
  const completedDrills = emg.drills.filter(d => d.status === 'completed');

  const tabletop = completedDrills.filter(d => d.drillType === 'tabletop').length;
  const functional = completedDrills.filter(d => d.drillType === 'functional').length;
  const fullScale =
    completedDrills.filter(d => d.drillType === 'full_scale').length +
    (emg.drills.some(d => d.drillType === 'full_scale' && Boolean(d.lastExecutedDate)) ? 1 : 0);

  const avgScore = completedDrills.length
    ? Math.round(
        completedDrills.reduce((sum, d) => sum + (d.aar?.overallScorePct || 84), 0) /
          completedDrills.length
      )
    : 80;

  const reports: CountyDrillReportRecord[] = emg.drills
    .filter(d => d.aar || d.status === 'completed')
    .map(d => ({
      id: `${companyId}_${d.id}`,
      companyId,
      companyNameFa,
      code: d.code,
      title: d.title,
      drillType: d.drillType,
      intervalMonths: d.intervalMonths,
      scenarioTitle: d.scenarioTitle,
      executedDate: d.aar?.executedDate || d.lastExecutedDate || d.scheduledDate,
      evacuationTimeMin: d.aar?.evacuationTimeMin ?? 4.2,
      participantCount: d.aar?.participantCount ?? 36,
      overallScorePct: d.aar?.overallScorePct ?? 86,
      icsActivated: d.aar?.icsActivated ?? true,
      eccActivated: d.aar?.eccActivated ?? false,
      recoveryTested: d.aar?.recoveryPhaseTested ?? false,
      strengths: d.aar?.strengths || ['هماهنگی مناسب تیم واکنش اضطراری و سرشماری کامل در نقطه تجمع.'],
      weaknesses: d.aar?.weakPoints || ['نیاز به تکرار تمرین کار با خاموش‌کننده و بی‌سیم اضطراری.'],
      correctiveActions:
        d.aar?.correctiveActions?.map(a => `${a.title} (مسئول: ${a.owner})`) || [
          'به‌روزرسانی نقشه مسیرهای خروج اضطراری و تابلوهای شب‌تاب'
        ],
      evaluatorName: d.aar?.evaluatorName || d.coordinatorName
    }));

  return {
    tabletop: Math.max(1, tabletop),
    functional: Math.max(1, functional),
    fullScale: Math.min(1, fullScale),
    readinessPct: avgScore,
    reports
  };
}

/**
 * تولید نمای تجمیعی و زنده شبکه بهداشت شهرستان
 * شامل شرکت‌های زنده داخل سامانه (فولاد البرز و پتروشیمی پایا) + شبکه صنایع متصل شهرستان
 */
export function buildCountyDashboardSnapshot(
  periodType: MinistryReportPeriodType = 'quarterly',
  periodLabelFa = 'پاییز ۱۴۰۵'
): CountyDashboardSnapshot {
  const activeComp = db.getActiveCompany();
  const activeIncidents = db.getIncidents();
  const activeCapas = db.getCAPAs();
  const activeExposure = getWorkplaceExposure(activeComp.id, db.getEmployees().length);
  const activeIncMetrics = calculateIncidentMetrics(activeIncidents, activeExposure);

  const fooladComp = INITIAL_COMPANIES.find(c => c.id === 'comp_foolad')!;
  const petroComp = INITIAL_COMPANIES.find(c => c.id === 'comp_petro')!;

  const fooladDrills = extractLiveCompanyDrills(fooladComp.id, fooladComp.nameFa);
  const petroDrills = extractLiveCompanyDrills(petroComp.id, petroComp.nameFa);

  const isFooladActive = activeComp.id === 'comp_foolad';
  const isPetroActive = activeComp.id === 'comp_petro';

  const fooladCapas = db.getCAPAsForCompany('comp_foolad');
  const petroCapas = db.getCAPAsForCompany('comp_petro');

  const fooladOpenCapa = fooladCapas.filter(c => c.status !== 'closed').length;
  const fooladClosedCapa = fooladCapas.filter(c => c.status === 'closed').length;

  const petroOpenCapa =
    petroCapas.length > 0
      ? petroCapas.filter(c => c.status !== 'closed').length
      : 2;
  const petroClosedCapa =
    petroCapas.length > 0
      ? petroCapas.filter(c => c.status === 'closed').length
      : 13;

  const rawEnterprises: CountyEnterpriseRecord[] = [
    {
      id: fooladComp.id,
      nameFa: fooladComp.nameFa,
      countyHealthCode: fooladComp.countyHealthCode,
      industry: 'صنایع فلزی و متالورژی',
      city: 'شهرک صنعتی کاسپین',
      hseManagerName: fooladComp.hseManagerName,
      isLiveConnectedCompany: true,
      employeeCount: 485,
      riskTier: 'monitoring',
      compositeHealthSafetyScore: 74,
      periodicExamsCompleted: 476,
      periodicExamCoveragePct: 98.1,
      hypertensionCases: 34,
      hypertensionRatePer1000: 70.1,
      diabetesCases: 16,
      diabetesRatePer1000: 33.0,
      fitCount: 418,
      fitWithRestrictionCount: 51,
      unfitOrReferralCount: 7,
      spirometryNormalPct: 91,
      spirometryAbnormalCount: 43,
      audiometryNormalPct: 86,
      audiometryNihlCount: 67,
      rulaLowPct: 54,
      rulaMediumPct: 31,
      rulaHighRiskPct: 15,
      noiseAboveOelPct: 24.5,
      chemicalAboveOelCount: 3,
      incidentsThisYear: isFooladActive ? activeIncMetrics.totalIncidents : 3,
      ltiCountThisYear: isFooladActive ? activeIncMetrics.qualifyingLtiCount : 2,
      lostWorkDays: isFooladActive ? activeIncMetrics.totalDaysLost : 4,
      frIlo: isFooladActive ? activeIncMetrics.frIlo : 6.65,
      srIlo: isFooladActive ? activeIncMetrics.srIlo : 0.013,
      safeDaysSinceLastLti: 30,
      drillsTabletopQuarterDone: fooladDrills.tabletop,
      drillsFunctionalHalfDone: fooladDrills.functional,
      drillsFullScaleYearDone: fooladDrills.fullScale,
      drillReadinessScorePct: fooladDrills.readinessPct,
      drillReports: fooladDrills.reports,
      committeeMeetingsHeld: 8,
      committeeTargetMeetings: 8,
      committeeResolutionsTotal: 28,
      committeeResolutionsImplemented: 23,
      capaOpenCount: fooladOpenCapa,
      capaClosedCount: fooladClosedCapa,
      capaClosurePct: Math.round(
        (fooladClosedCapa / Math.max(1, fooladOpenCapa + fooladClosedCapa)) * 100
      ),
      lastSyncDate: '۱۴۰۵/۰۸/۲۷'
    },
    {
      id: petroComp.id,
      nameFa: petroComp.nameFa,
      countyHealthCode: petroComp.countyHealthCode,
      industry: 'نفت، گاز و پتروشیمی',
      city: 'منطقه ویژه صنعتی',
      hseManagerName: petroComp.hseManagerName,
      isLiveConnectedCompany: true,
      employeeCount: 620,
      riskTier: 'safe',
      compositeHealthSafetyScore: 89,
      periodicExamsCompleted: 595,
      periodicExamCoveragePct: 96.0,
      hypertensionCases: 31,
      hypertensionRatePer1000: 50.0,
      diabetesCases: 14,
      diabetesRatePer1000: 22.6,
      fitCount: 552,
      fitWithRestrictionCount: 39,
      unfitOrReferralCount: 4,
      spirometryNormalPct: 95,
      spirometryAbnormalCount: 30,
      audiometryNormalPct: 93,
      audiometryNihlCount: 42,
      rulaLowPct: 68,
      rulaMediumPct: 24,
      rulaHighRiskPct: 8,
      noiseAboveOelPct: 12.4,
      chemicalAboveOelCount: 1,
      incidentsThisYear: isPetroActive ? activeIncMetrics.totalIncidents : 1,
      ltiCountThisYear: isPetroActive ? activeIncMetrics.qualifyingLtiCount : 0,
      lostWorkDays: isPetroActive ? activeIncMetrics.totalDaysLost : 0,
      frIlo: isPetroActive ? activeIncMetrics.frIlo : 0,
      srIlo: isPetroActive ? activeIncMetrics.srIlo : 0,
      safeDaysSinceLastLti: 142,
      drillsTabletopQuarterDone: petroDrills.tabletop,
      drillsFunctionalHalfDone: petroDrills.functional,
      drillsFullScaleYearDone: petroDrills.fullScale,
      drillReadinessScorePct: Math.max(91, petroDrills.readinessPct),
      drillReports: petroDrills.reports,
      committeeMeetingsHeld: 8,
      committeeTargetMeetings: 8,
      committeeResolutionsTotal: 32,
      committeeResolutionsImplemented: 30,
      capaOpenCount: petroOpenCapa,
      capaClosedCount: petroClosedCapa,
      capaClosurePct: Math.round(
        (petroClosedCapa / Math.max(1, petroOpenCapa + petroClosedCapa)) * 100
      ),
      lastSyncDate: '۱۴۰۵/۰۸/۲۷'
    },
    {
      id: 'comp_kaveh_chem',
      nameFa: 'صنایع شیمیایی و رزین کاوه البرز',
      countyHealthCode: 'ALB-CHM-2190',
      industry: 'صنایع شیمیایی و دارویی',
      city: 'شهرک صنعتی لیا',
      hseManagerName: 'مهندس فرهاد رضایی',
      isLiveConnectedCompany: false,
      employeeCount: 340,
      riskTier: 'critical',
      compositeHealthSafetyScore: 51,
      periodicExamsCompleted: 262,
      periodicExamCoveragePct: 77.1,
      hypertensionCases: 38,
      hypertensionRatePer1000: 111.8,
      diabetesCases: 19,
      diabetesRatePer1000: 55.9,
      fitCount: 196,
      fitWithRestrictionCount: 54,
      unfitOrReferralCount: 12,
      spirometryNormalPct: 79,
      spirometryAbnormalCount: 55,
      audiometryNormalPct: 84,
      audiometryNihlCount: 42,
      rulaLowPct: 44,
      rulaMediumPct: 33,
      rulaHighRiskPct: 23,
      noiseAboveOelPct: 29.0,
      chemicalAboveOelCount: 6,
      incidentsThisYear: 6,
      ltiCountThisYear: 4,
      lostWorkDays: 42,
      frIlo: 18.8,
      srIlo: 0.197,
      safeDaysSinceLastLti: 14,
      drillsTabletopQuarterDone: 1,
      drillsFunctionalHalfDone: 0,
      drillsFullScaleYearDone: 0,
      drillReadinessScorePct: 54,
      drillReports: [
        {
          id: 'drl_kaveh_01',
          companyId: 'comp_kaveh_chem',
          companyNameFa: 'صنایع شیمیایی و رزین کاوه البرز',
          code: 'DRL-TTX-1405-09',
          title: 'مانور رومیزی فصلی: نشت حلال زایلن در انبار مواد اولیه',
          drillType: 'tabletop',
          intervalMonths: 3,
          scenarioTitle: 'نشت مخزن حلال آلی و خطر مسمومیت تنفسی',
          executedDate: '۱۴۰۵/۰۷/۰۹',
          evacuationTimeMin: 6.8,
          participantCount: 18,
          overallScorePct: 62,
          icsActivated: true,
          eccActivated: false,
          recoveryTested: false,
          strengths: ['شناسایی سریع MSDS ماده شیمیایی و اعلام وضعیت اضطراری در زیر ۲ دقیقه.'],
          weaknesses: [
            'کمبود ماسک تنفسی کارتریج‌دار در ورودی انبار حلال',
            'تأخیر در اجرای مانور عملیاتی ۶ماهه و نبود گزارش PSSR بازگشت به کار'
          ],
          correctiveActions: [
            'تأمین ۸ ست تجهیزات تنفسی و برگزاری مانور عملیاتی محلی ظرف ۲۰ روز (پیگیری بازرس)'
          ],
          evaluatorName: 'مهندس فرهاد رضایی'
        }
      ],
      committeeMeetingsHeld: 5,
      committeeTargetMeetings: 8,
      committeeResolutionsTotal: 22,
      committeeResolutionsImplemented: 11,
      capaOpenCount: 9,
      capaClosedCount: 7,
      capaClosurePct: 44,
      lastSyncDate: '۱۴۰۵/۰۸/۲۰'
    },
    {
      id: 'comp_pars_auto',
      nameFa: 'قطعه‌سازی و پرس‌کاری پارس خودرویار',
      countyHealthCode: 'ALB-AUT-5512',
      industry: 'قطعه‌سازی و خودرو',
      city: 'شهرک صنعتی البرز',
      hseManagerName: 'مهندس سمیرا کاظمی',
      isLiveConnectedCompany: false,
      employeeCount: 740,
      riskTier: 'monitoring',
      compositeHealthSafetyScore: 68,
      periodicExamsCompleted: 666,
      periodicExamCoveragePct: 90.0,
      hypertensionCases: 61,
      hypertensionRatePer1000: 82.4,
      diabetesCases: 29,
      diabetesRatePer1000: 39.2,
      fitCount: 572,
      fitWithRestrictionCount: 81,
      unfitOrReferralCount: 13,
      spirometryNormalPct: 90,
      spirometryAbnormalCount: 66,
      audiometryNormalPct: 81,
      audiometryNihlCount: 126,
      rulaLowPct: 38,
      rulaMediumPct: 34,
      rulaHighRiskPct: 28,
      noiseAboveOelPct: 31.2,
      chemicalAboveOelCount: 2,
      incidentsThisYear: 5,
      ltiCountThisYear: 3,
      lostWorkDays: 24,
      frIlo: 6.5,
      srIlo: 0.052,
      safeDaysSinceLastLti: 26,
      drillsTabletopQuarterDone: 1,
      drillsFunctionalHalfDone: 1,
      drillsFullScaleYearDone: 0,
      drillReadinessScorePct: 76,
      drillReports: [
        {
          id: 'drl_pars_01',
          companyId: 'comp_pars_auto',
          companyNameFa: 'قطعه‌سازی و پرس‌کاری پارس خودرویار',
          code: 'DRL-FNC-1405-04',
          title: 'مانور عملیاتی ۶ماهه: تخلیه اضطراری سالن پرس و مهار حریق روغن هیدرولیک',
          drillType: 'functional',
          intervalMonths: 6,
          scenarioTitle: 'حریق در مخزن روغن پرس ۱۰۰۰ تن',
          executedDate: '۱۴۰۵/۰۷/۲۵',
          evacuationTimeMin: 4.5,
          participantCount: 92,
          overallScorePct: 79,
          icsActivated: true,
          eccActivated: true,
          recoveryTested: false,
          strengths: [
            'تخلیه منظم ۹۲ پرسنل سالن پرس در ۴.۵ دقیقه',
            'عملکرد صحیح سیستم قطع برق اضطراری خط'
          ],
          weaknesses: ['انسداد موقت یکی از مسیرهای خروج فرعی توسط پالت‌های ورق فلزی'],
          correctiveActions: ['خط‌کشی مجدد مسیرهای خروج اضطراری و بازرسی روزانه حراست'],
          evaluatorName: 'مهندس سمیرا کاظمی'
        }
      ],
      committeeMeetingsHeld: 7,
      committeeTargetMeetings: 8,
      committeeResolutionsTotal: 26,
      committeeResolutionsImplemented: 19,
      capaOpenCount: 6,
      capaClosedCount: 14,
      capaClosurePct: 70,
      lastSyncDate: '۱۴۰۵/۰۸/۲۵'
    },
    {
      id: 'comp_saba_food',
      nameFa: 'گروه صنایع غذایی و لبنی صبا گستر',
      countyHealthCode: 'ALB-FOD-3304',
      industry: 'صنایع غذایی و آشامیدنی',
      city: 'شهرک صنعتی کاسپین',
      hseManagerName: 'دکتر نیما توکلی',
      isLiveConnectedCompany: false,
      employeeCount: 510,
      riskTier: 'safe',
      compositeHealthSafetyScore: 91,
      periodicExamsCompleted: 502,
      periodicExamCoveragePct: 98.4,
      hypertensionCases: 24,
      hypertensionRatePer1000: 47.1,
      diabetesCases: 12,
      diabetesRatePer1000: 23.5,
      fitCount: 472,
      fitWithRestrictionCount: 28,
      unfitOrReferralCount: 2,
      spirometryNormalPct: 97,
      spirometryAbnormalCount: 15,
      audiometryNormalPct: 95,
      audiometryNihlCount: 25,
      rulaLowPct: 64,
      rulaMediumPct: 26,
      rulaHighRiskPct: 10,
      noiseAboveOelPct: 8.2,
      chemicalAboveOelCount: 0,
      incidentsThisYear: 1,
      ltiCountThisYear: 0,
      lostWorkDays: 0,
      frIlo: 0,
      srIlo: 0,
      safeDaysSinceLastLti: 185,
      drillsTabletopQuarterDone: 1,
      drillsFunctionalHalfDone: 1,
      drillsFullScaleYearDone: 1,
      drillReadinessScorePct: 94,
      drillReports: [
        {
          id: 'drl_saba_01',
          companyId: 'comp_saba_food',
          companyNameFa: 'گروه صنایع غذایی و لبنی صبا گستر',
          code: 'DRL-FSC-1405-03',
          title: 'مانور جامع سالانه: نشت آمونیاک سردخانه مرکزی و تخلیه سراسری مجتمع',
          drillType: 'full_scale',
          intervalMonths: 12,
          scenarioTitle: 'نشت گاز آمونیاک در سالن کمپرسور سردخانه',
          executedDate: '۱۴۰۵/۰۶/۲۸',
          evacuationTimeMin: 3.2,
          participantCount: 380,
          overallScorePct: 94,
          icsActivated: true,
          eccActivated: true,
          recoveryTested: true,
          strengths: [
            'فعال‌سازی هم‌زمان ICS صحنه، ECC و حضور به موقع آتش‌نشانی شهرک',
            'اجرای کامل سرشماری ۳۸۰ نفر و چک‌لیست بازگشت ایمن به کار (PSSR)'
          ],
          weaknesses: ['نیاز به تقویت بلندگوی هشدار در ضلع بارگیری شمال'],
          correctiveActions: ['نصب دو بلندگوی ضدرطوبت جدید در سکوی بارگیری (انجام شد)'],
          evaluatorName: 'دکتر نیما توکلی'
        }
      ],
      committeeMeetingsHeld: 8,
      committeeTargetMeetings: 8,
      committeeResolutionsTotal: 24,
      committeeResolutionsImplemented: 23,
      capaOpenCount: 1,
      capaClosedCount: 16,
      capaClosurePct: 94,
      lastSyncDate: '۱۴۰۵/۰۸/۲۷'
    },
    {
      id: 'comp_niroo_power',
      nameFa: 'نیروگاه سیکل ترکیبی و تأسیسات کاسپین',
      countyHealthCode: 'ALB-PWR-7701',
      industry: 'نیروگاه و تأسیسات',
      city: 'محور قزوین - البرز',
      hseManagerName: 'مهندس مهدی طاهری',
      isLiveConnectedCompany: false,
      employeeCount: 415,
      riskTier: 'safe',
      compositeHealthSafetyScore: 86,
      periodicExamsCompleted: 401,
      periodicExamCoveragePct: 96.6,
      hypertensionCases: 29,
      hypertensionRatePer1000: 69.9,
      diabetesCases: 13,
      diabetesRatePer1000: 31.3,
      fitCount: 360,
      fitWithRestrictionCount: 37,
      unfitOrReferralCount: 4,
      spirometryNormalPct: 94,
      spirometryAbnormalCount: 24,
      audiometryNormalPct: 88,
      audiometryNihlCount: 48,
      rulaLowPct: 71,
      rulaMediumPct: 22,
      rulaHighRiskPct: 7,
      noiseAboveOelPct: 18.0,
      chemicalAboveOelCount: 0,
      incidentsThisYear: 2,
      ltiCountThisYear: 1,
      lostWorkDays: 3,
      frIlo: 3.9,
      srIlo: 0.012,
      safeDaysSinceLastLti: 78,
      drillsTabletopQuarterDone: 1,
      drillsFunctionalHalfDone: 1,
      drillsFullScaleYearDone: 1,
      drillReadinessScorePct: 90,
      drillReports: [
        {
          id: 'drl_niroo_01',
          companyId: 'comp_niroo_power',
          companyNameFa: 'نیروگاه سیکل ترکیبی و تأسیسات کاسپین',
          code: 'DRL-FSC-1405-05',
          title: 'مانور جامع سالانه: حریق پست ۴۰۰ کیلوولت و قطع اضطراری توربین گازی',
          drillType: 'full_scale',
          intervalMonths: 12,
          scenarioTitle: 'حریق ترانس اصلی و ایزولاسیون پست فشار قوی',
          executedDate: '۱۴۰۵/۰۷/۱۲',
          evacuationTimeMin: 3.6,
          participantCount: 210,
          overallScorePct: 90,
          icsActivated: true,
          eccActivated: true,
          recoveryTested: true,
          strengths: ['عملکرد بدون خطای سیستم اطفای دیلوج و هماهنگی بی‌سیم ECC'],
          weaknesses: ['تأخیر کوتاه در ثبت فرم انتقال فرماندهی بین شیفت عصر و تیم آتش‌نشانی'],
          correctiveActions: ['برگزاری کارگاه کوتاه تکمیل فرم انتقال فرماندهی ICS برای سرپرستان شیفت'],
          evaluatorName: 'مهندس مهدی طاهری'
        }
      ],
      committeeMeetingsHeld: 8,
      committeeTargetMeetings: 8,
      committeeResolutionsTotal: 30,
      committeeResolutionsImplemented: 27,
      capaOpenCount: 2,
      capaClosedCount: 18,
      capaClosurePct: 90,
      lastSyncDate: '۱۴۰۵/۰۸/۲۶'
    },
    {
      id: 'comp_razi_pharma',
      nameFa: 'داروسازی و بیوتکنولوژی البرز دارو',
      countyHealthCode: 'ALB-PHR-6082',
      industry: 'صنایع شیمیایی و دارویی',
      city: 'شهرک صنعتی بهارستان',
      hseManagerName: 'دکتر الهام شریفی',
      isLiveConnectedCompany: false,
      employeeCount: 290,
      riskTier: 'safe',
      compositeHealthSafetyScore: 93,
      periodicExamsCompleted: 287,
      periodicExamCoveragePct: 99.0,
      hypertensionCases: 14,
      hypertensionRatePer1000: 48.3,
      diabetesCases: 7,
      diabetesRatePer1000: 24.1,
      fitCount: 271,
      fitWithRestrictionCount: 15,
      unfitOrReferralCount: 1,
      spirometryNormalPct: 98,
      spirometryAbnormalCount: 6,
      audiometryNormalPct: 97,
      audiometryNihlCount: 8,
      rulaLowPct: 74,
      rulaMediumPct: 20,
      rulaHighRiskPct: 6,
      noiseAboveOelPct: 4.5,
      chemicalAboveOelCount: 0,
      incidentsThisYear: 0,
      ltiCountThisYear: 0,
      lostWorkDays: 0,
      frIlo: 0,
      srIlo: 0,
      safeDaysSinceLastLti: 264,
      drillsTabletopQuarterDone: 1,
      drillsFunctionalHalfDone: 1,
      drillsFullScaleYearDone: 1,
      drillReadinessScorePct: 95,
      drillReports: [
        {
          id: 'drl_pharma_01',
          companyId: 'comp_razi_pharma',
          companyNameFa: 'داروسازی و بیوتکنولوژی البرز دارو',
          code: 'DRL-FNC-1405-07',
          title: 'مانور عملیاتی ۶ماهه: مهار ریزش مواد بیولوژیک و تخلیه اتاق تمیز',
          drillType: 'functional',
          intervalMonths: 6,
          scenarioTitle: 'نشت محلول آزمایشگاهی در خط تولید استریل',
          executedDate: '۱۴۰۵/۰۸/۰۴',
          evacuationTimeMin: 2.9,
          participantCount: 64,
          overallScorePct: 95,
          icsActivated: true,
          eccActivated: false,
          recoveryTested: true,
          strengths: ['پاسخ سریع کیت Spill Kit و تخلیه کل اتاق تمیز در زیر ۳ دقیقه'],
          weaknesses: ['نیاز به برچسب‌گذاری مجدد کمد تجهیزات Hazmat ذخیره'],
          correctiveActions: ['نصب برچسب‌های رنگی استاندارد روی قفسه تجهیزات واکنش سریع'],
          evaluatorName: 'دکتر الهام شریفی'
        }
      ],
      committeeMeetingsHeld: 8,
      committeeTargetMeetings: 8,
      committeeResolutionsTotal: 19,
      committeeResolutionsImplemented: 19,
      capaOpenCount: 0,
      capaClosedCount: 12,
      capaClosurePct: 100,
      lastSyncDate: '۱۴۰۵/۰۸/۲۷'
    },
    {
      id: 'comp_alvand_cast',
      nameFa: 'ریخته‌گری و نورد دقیق الوند صنعت',
      countyHealthCode: 'ALB-MET-1194',
      industry: 'صنایع فلزی و متالورژی',
      city: 'شهرک صنعتی لیا',
      hseManagerName: 'مهندس مسعود نادری',
      isLiveConnectedCompany: false,
      employeeCount: 230,
      riskTier: 'critical',
      compositeHealthSafetyScore: 55,
      periodicExamsCompleted: 186,
      periodicExamCoveragePct: 80.9,
      hypertensionCases: 26,
      hypertensionRatePer1000: 113.0,
      diabetesCases: 14,
      diabetesRatePer1000: 60.9,
      fitCount: 142,
      fitWithRestrictionCount: 36,
      unfitOrReferralCount: 8,
      spirometryNormalPct: 82,
      spirometryAbnormalCount: 33,
      audiometryNormalPct: 76,
      audiometryNihlCount: 45,
      rulaLowPct: 40,
      rulaMediumPct: 35,
      rulaHighRiskPct: 25,
      noiseAboveOelPct: 34.8,
      chemicalAboveOelCount: 4,
      incidentsThisYear: 5,
      ltiCountThisYear: 3,
      lostWorkDays: 29,
      frIlo: 21.1,
      srIlo: 0.204,
      safeDaysSinceLastLti: 19,
      drillsTabletopQuarterDone: 0,
      drillsFunctionalHalfDone: 1,
      drillsFullScaleYearDone: 0,
      drillReadinessScorePct: 58,
      drillReports: [
        {
          id: 'drl_alvand_01',
          companyId: 'comp_alvand_cast',
          companyNameFa: 'ریخته‌گری و نورد دقیق الوند صنعت',
          code: 'DRL-FNC-1405-06',
          title: 'مانور عملیاتی ۶ماهه: کنترل پاشش مذاب و امداد مصدوم سوختگی',
          drillType: 'functional',
          intervalMonths: 6,
          scenarioTitle: 'نشت بوته مذاب آلومینیوم در خط ریخته‌گری',
          executedDate: '۱۴۰۵/۰۶/۱۴',
          evacuationTimeMin: 5.4,
          participantCount: 42,
          overallScorePct: 64,
          icsActivated: true,
          eccActivated: false,
          recoveryTested: false,
          strengths: ['واکنش سریع تیم کمک‌های اولیه و دسترسی مناسب به دوش اضطراری'],
          weaknesses: [
            'تأخیر در اجرای مانور رومیزی فصلی پاییز و مانور جامع سالانه',
            'کمبود ماسک گردوغبار FFP2 در ایستگاه تمیزکاری قطعات'
          ],
          correctiveActions: ['برنامه‌ریزی فوری مانور رومیزی آذرماه و تأمین ماسک استاندارد'],
          evaluatorName: 'مهندس مسعود نادری'
        }
      ],
      committeeMeetingsHeld: 6,
      committeeTargetMeetings: 8,
      committeeResolutionsTotal: 20,
      committeeResolutionsImplemented: 11,
      capaOpenCount: 7,
      capaClosedCount: 6,
      capaClosurePct: 46,
      lastSyncDate: '۱۴۰۵/۰۸/۱۹'
    }
  ];

  const enterprises: CountyEnterpriseRecord[] = rawEnterprises.map(ent => ({
    ...ent,
    riskTier: classifyRiskTier(ent.compositeHealthSafetyScore)
  }));

  // Aggregate County-Wide Totals (strictly from enterprises list — 100% consistent)
  const totalConnectedEnterprises = enterprises.length;
  const safeEnterprisesCount = enterprises.filter(e => e.riskTier === 'safe').length;
  const monitoringEnterprisesCount = enterprises.filter(e => e.riskTier === 'monitoring').length;
  const criticalEnterprisesCount = enterprises.filter(e => e.riskTier === 'critical').length;

  const totalCoveredWorkforce = enterprises.reduce((s, e) => s + e.employeeCount, 0);
  const totalHypertensionCases = enterprises.reduce((s, e) => s + e.hypertensionCases, 0);
  const totalDiabetesCases = enterprises.reduce((s, e) => s + e.diabetesCases, 0);
  const totalPeriodicExamsCompleted = enterprises.reduce((s, e) => s + e.periodicExamsCompleted, 0);
  const countyExamCoveragePct = Number(
    ((totalPeriodicExamsCompleted / Math.max(1, totalCoveredWorkforce)) * 100).toFixed(1)
  );

  const hypertensionPrevalencePct = Number(
    ((totalHypertensionCases / Math.max(1, totalPeriodicExamsCompleted)) * 100).toFixed(1)
  );
  const diabetesPrevalencePct = Number(
    ((totalDiabetesCases / Math.max(1, totalPeriodicExamsCompleted)) * 100).toFixed(1)
  );

  const totalIncidentsYear = enterprises.reduce((s, e) => s + e.incidentsThisYear, 0);
  const totalLtiYear = enterprises.reduce((s, e) => s + e.ltiCountThisYear, 0);
  const totalLostWorkDays = enterprises.reduce((s, e) => s + e.lostWorkDays, 0);
  const countySafeDaysWithoutLti = Math.min(...enterprises.map(e => e.safeDaysSinceLastLti));

  // Drill Cadence Totals (3m Tabletop, 6m Functional, 12m Full-Scale)
  const tabletopCompletedQuarter = enterprises.reduce((s, e) => s + e.drillsTabletopQuarterDone, 0);
  const tabletopCompliantEnterprises = enterprises.filter(e => e.drillsTabletopQuarterDone >= 1).length;
  const functionalCompletedHalf = enterprises.reduce((s, e) => s + e.drillsFunctionalHalfDone, 0);
  const functionalCompliantEnterprises = enterprises.filter(e => e.drillsFunctionalHalfDone >= 1).length;
  const fullScaleCompletedYear = enterprises.reduce((s, e) => s + e.drillsFullScaleYearDone, 0);
  const fullScaleCompliantEnterprises = enterprises.filter(e => e.drillsFullScaleYearDone >= 1).length;
  const avgDrillReadinessPct = Math.round(
    enterprises.reduce((s, e) => s + e.drillReadinessScorePct, 0) / Math.max(1, totalConnectedEnterprises)
  );

  const allDrillReports = enterprises
    .flatMap(e => e.drillReports)
    .sort((a, b) => b.executedDate.localeCompare(a.executedDate));

  // Monthly County Trend Series (8 months of current year 1405, scaled to match totals)
  const monthlyTrends: CountyMonthlyTrendPoint[] = [
    { monthLabelFa: 'فروردین', hypertensionIdentified: 24, diabetesIdentified: 11, incidentsCount: 4, ltiCount: 2, examCoveragePct: 62 },
    { monthLabelFa: 'اردیبهشت', hypertensionIdentified: 29, diabetesIdentified: 14, incidentsCount: 3, ltiCount: 2, examCoveragePct: 71 },
    { monthLabelFa: 'خرداد', hypertensionIdentified: 36, diabetesIdentified: 17, incidentsCount: 5, ltiCount: 3, examCoveragePct: 79 },
    { monthLabelFa: 'تیر', hypertensionIdentified: 32, diabetesIdentified: 16, incidentsCount: 3, ltiCount: 1, examCoveragePct: 84 },
    { monthLabelFa: 'مرداد', hypertensionIdentified: 38, diabetesIdentified: 19, incidentsCount: 4, ltiCount: 2, examCoveragePct: 88 },
    { monthLabelFa: 'شهریور', hypertensionIdentified: 33, diabetesIdentified: 16, incidentsCount: 2, ltiCount: 1, examCoveragePct: 90 },
    { monthLabelFa: 'مهر', hypertensionIdentified: 35, diabetesIdentified: 15, incidentsCount: 2, ltiCount: 1, examCoveragePct: 92 },
    { monthLabelFa: 'آبان', hypertensionIdentified: 30, diabetesIdentified: 16, incidentsCount: 1, ltiCount: 1, examCoveragePct: Math.round(countyExamCoveragePct) }
  ];

  return {
    countyTitleFa: 'مرکز بهداشت شهرستان البرز — واحد سلامت شغلی و بهداشت حرفه‌ای',
    generatedAtFa: '۱۴۰۵/۰۸/۲۸',
    periodType,
    periodLabelFa,
    totalConnectedEnterprises,
    safeEnterprisesCount,
    monitoringEnterprisesCount,
    criticalEnterprisesCount,
    totalCoveredWorkforce,
    totalHypertensionCases,
    totalDiabetesCases,
    hypertensionPrevalencePct,
    diabetesPrevalencePct,
    totalPeriodicExamsCompleted,
    countyExamCoveragePct,
    totalIncidentsYear,
    totalLtiYear,
    totalLostWorkDays,
    countySafeDaysWithoutLti,
    tabletopCompletedQuarter,
    tabletopCompliantEnterprises,
    functionalCompletedHalf,
    functionalCompliantEnterprises,
    fullScaleCompletedYear,
    fullScaleCompliantEnterprises,
    avgDrillReadinessPct,
    enterprises,
    allDrillReports,
    monthlyTrends
  };
}

function escapeHtml(val: string | number): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * خروجی استاندارد اکسل (RTL UTF-8 .xls) مورد تأیید وزارت بهداشت و وزارت کار
 */
export function downloadCountyMinistryExcel(snapshot: CountyDashboardSnapshot): void {
  const periodTypeFa =
    snapshot.periodType === 'monthly'
      ? 'ماهانه'
      : snapshot.periodType === 'quarterly'
      ? 'فصلی'
      : 'سالانه';

  const rowsHtml = snapshot.enterprises
    .map(
      (e, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${escapeHtml(e.nameFa)}</td>
        <td>${escapeHtml(e.countyHealthCode)}</td>
        <td>${escapeHtml(e.industry)}</td>
        <td>${e.employeeCount}</td>
        <td>${e.periodicExamCoveragePct}%</td>
        <td>${e.hypertensionCases} (${e.hypertensionRatePer1000} در ۱۰۰۰)</td>
        <td>${e.diabetesCases} (${e.diabetesRatePer1000} در ۱۰۰۰)</td>
        <td>${e.incidentsThisYear} (LTI: ${e.ltiCountThisYear})</td>
        <td>${e.frIlo}</td>
        <td>${e.noiseAboveOelPct}%</td>
        <td>${e.rulaHighRiskPct}%</td>
        <td>${e.drillsTabletopQuarterDone} / ${e.drillsFunctionalHalfDone} / ${e.drillsFullScaleYearDone}</td>
        <td>${e.drillReadinessScorePct}%</td>
        <td>${e.compositeHealthSafetyScore}</td>
        <td>${e.riskTier === 'safe' ? 'ایمن و استاندارد' : e.riskTier === 'monitoring' ? 'نیازمند پایش' : 'پرخطر و بحرانی'}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html dir="rtl" lang="fa">
<head>
<meta charset="utf-8" />
<style>
  body { font-family: Tahoma, Arial, sans-serif; direction: rtl; }
  table { border-collapse: collapse; width: 100%; margin-bottom: 16px; }
  th, td { border: 1px solid #94a3b8; padding: 6px 8px; text-align: right; font-size: 12px; }
  th { background: #0f766e; color: #ffffff; font-weight: bold; }
  .title { font-size: 16px; font-weight: bold; background: #0f172a; color: #ffffff; padding: 10px; }
  .kpi th { background: #1e293b; }
</style>
</head>
<body>
  <div class="title">گزارش تجمیعی ${periodTypeFa} مرکز بهداشت شهرستان — دوره ${escapeHtml(snapshot.periodLabelFa)} (ارائه به وزارت بهداشت و وزارت کار)</div>
  <table class="kpi">
    <tr>
      <th>شرکت‌های متصل فعال</th>
      <th>کل شاغلین تحت پوشش</th>
      <th>پوشش معاینات ادواری</th>
      <th>کل موارد فشار خون بالا</th>
      <th>کل موارد دیابت</th>
      <th>کل حوادث / LTI</th>
      <th>روزهای کاری ازدست‌رفته</th>
      <th>میانگین آمادگی مانورها</th>
    </tr>
    <tr>
      <td>${snapshot.totalConnectedEnterprises}</td>
      <td>${snapshot.totalCoveredWorkforce}</td>
      <td>${snapshot.countyExamCoveragePct}% (${snapshot.totalPeriodicExamsCompleted} نفر)</td>
      <td>${snapshot.totalHypertensionCases} نفر (٪${snapshot.hypertensionPrevalencePct})</td>
      <td>${snapshot.totalDiabetesCases} نفر (٪${snapshot.diabetesPrevalencePct})</td>
      <td>${snapshot.totalIncidentsYear} / LTI: ${snapshot.totalLtiYear}</td>
      <td>${snapshot.totalLostWorkDays} روز</td>
      <td>${snapshot.avgDrillReadinessPct}%</td>
    </tr>
  </table>
  <table>
    <thead>
      <tr>
        <th>ردیف</th>
        <th>نام شرکت / واحد صنعتی</th>
        <th>کد شبکه بهداشت</th>
        <th>صنعت</th>
        <th>پرسنل</th>
        <th>پوشش معاینات</th>
        <th>فشار خون بالا</th>
        <th>دیابت</th>
        <th>حوادث (LTI)</th>
        <th>FR (ILO)</th>
        <th>تجاوز صدا از OEL</th>
        <th>ریسک بالای RULA</th>
        <th>مانور (۳م/۶م/۱۲م)</th>
        <th>آمادگی بحران</th>
        <th>امتیاز کل</th>
        <th>وضعیت ریسک</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + html], {
    type: 'application/vnd.ms-excel;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `County-Ministry-Report-${snapshot.periodType}-${snapshot.generatedAtFa}.xls`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
