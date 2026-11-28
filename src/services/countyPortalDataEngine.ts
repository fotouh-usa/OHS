// ============================================================================
// County Health Portal & Company Bidirectional Supervision Data Engine
// موتور داده‌های تجمیعی شبکه بهداشت، پرونده ۸ محوره شرکت‌ها (فقط خواندنی برای بازرس)
// و تعاملات دوطرفه بازرس مرکز بهداشت ↔ ماژول «مرکز بهداشت» هر شرکت
// ============================================================================

import { db } from './storage';
import {
  CountyDashboardSnapshot,
  CountyDrillReportRecord,
  CountyEnterpriseRecord,
  CountyInspectorNotice,
  addCountyNotice,
  loadCountyNotices,
  updateCountyNoticeStatus
} from './countyHealthEngine';

// ----------------------------------------------------------------------------
// 1. STRICTLY READ-ONLY COMPANY PROFILE TYPES (SECTIONS 1 TO 8)
// ----------------------------------------------------------------------------

export type HarmfulFactorKey =
  | 'noise'
  | 'vibration'
  | 'lighting'
  | 'radiation'
  | 'heat_stress'
  | 'air_sampling'
  | 'ventilation'
  | 'aerosol_bioaerosol'
  | 'ergonomics';

export interface HarmfulFactorSummaryRow {
  factorKey: HarmfulFactorKey;
  labelFa: string;
  unitHintFa: string;
  totalDone: number;
  permittedCount: number;
  nonPermittedCount: number;
  status: 'safe' | 'warning' | 'critical';
  correctiveActionDone?: string;
  correctiveActionStatus: 'completed' | 'in_progress' | 'planned' | 'none';
}

export interface MedicalOutcomeCount {
  key: string;
  labelFa: string;
  count: number;
  pctOfExamined: number;
  severity: 'normal' | 'warning' | 'critical';
}

export interface MedicalReferralSummaryItem {
  id: string;
  referralCode: string;
  unitFa: string;
  examTypeFa: string;
  specialtyFa: string;
  reasonFa: string;
  urgency: 'high' | 'medium';
  statusFa: string;
}

export interface OccupationalMedicineSummary {
  totalFilesCompleted: number;
  coveragePct: number;
  examTypes: { labelFa: string; count: number }[];
  fitCount: number; // مناسب با شغل
  conditionalCount: number; // مناسب با شرط / محدودیت
  unfitCount: number; // نامناسب با شرایط بدنی / ارجاع
  outcomes: MedicalOutcomeCount[];
  referrals: MedicalReferralSummaryItem[];
}

export interface CompanyIncidentCapaRow {
  id: string;
  code: string;
  dateFa: string;
  titleFa: string;
  typeFa: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  correctiveActionFa: string;
  capaStatusFa: string;
  isClosed: boolean;
}

export interface HardJobPersonnelSummaryRow {
  id: string;
  code: string;
  jobTitleFa: string;
  unitFa: string;
  hazardFactorFa: string;
  personnelCount: number;
  approvalStatusFa: 'تأییدشده کمیته' | 'در حال بررسی' | 'نیازمند اصلاح محیطی';
  actionsTakenFa: string;
}

export interface CompanyTrainingSummaryRow {
  id: string;
  titleFa: string;
  categoryFa: string;
  dateFa: string;
  participantsCount: number;
  durationHours: number;
  statusFa: 'برگزار شده' | 'در حال اجرا';
}

export interface CompanyHazardousChemicalRow {
  id: string;
  nameFa: string;
  casNumber: string;
  hazardClassFa: string;
  nfpaHealth: number;
  nfpaFlammability: number;
  nfpaInstability: number;
  storageLocationFa: string;
  sdsUpdated: boolean;
}

export interface CompanyCommitteeMeetingRow {
  id: string;
  meetingNumber: string;
  dateFa: string;
  attendeesCount: number;
  resolutionsTotal: number;
  resolutionsDone: number;
  summaryFa: string;
  sentToHealthCenter: boolean;
  inspectorReviewStatus?: 'pending' | 'approved' | 'needs_revision';
  inspectorNote?: string;
}

export interface CompanySupervisionProfile {
  companyId: string;
  harmfulFactors: HarmfulFactorSummaryRow[];
  totalMeasurementsDone: number;
  totalPermittedMeasurements: number;
  totalNonPermittedMeasurements: number;
  occupationalMedicine: OccupationalMedicineSummary;
  incidents: CompanyIncidentCapaRow[];
  hardJobs: {
    totalPersonnel: number;
    approvedPersonnel: number;
    items: HardJobPersonnelSummaryRow[];
  };
  trainings: {
    totalCourses: number;
    totalPersonHours: number;
    coveragePct: number;
    items: CompanyTrainingSummaryRow[];
  };
  drills: {
    totalExecuted: number;
    tabletopCount: number;
    functionalCount: number;
    fullScaleCount: number;
    readinessPct: number;
    reports: CountyDrillReportRecord[];
  };
  chemicals: {
    totalSdsCount: number;
    updatedSdsCount: number;
    hazardousCount: number;
    items: CompanyHazardousChemicalRow[];
  };
  committee: {
    meetingsHeld: number;
    targetMeetings: number;
    resolutionsTotal: number;
    resolutionsImplemented: number;
    meetings: CompanyCommitteeMeetingRow[];
  };
}

// ----------------------------------------------------------------------------
// 2. BIDIRECTIONAL INSPECTOR <-> COMPANY INTERACTION MODELS
// ----------------------------------------------------------------------------

export interface CountyInspectorInspection {
  id: string;
  companyId: string;
  code: string;
  dateFa: string;
  inspectionTypeFa: 'بازرسی دوره‌ای' | 'بازرسی موردی / شکایت' | 'بازرسی پیگیری اخطاریه' | 'بازرسی مشترک';
  inspectorName: string;
  summaryFa: string;
  resultStatus: 'compliant' | 'minor_defects' | 'major_defects';
  companyFollowupNote?: string;
  companyFollowupDate?: string;
}

export interface CountyInspectorTrainingDirective {
  id: string;
  companyId: string;
  code: string;
  sentDateFa: string;
  dueDateFa: string;
  topicFa: string;
  targetAudienceFa: string;
  contentDetailsFa: string;
  inspectorName: string;
  status: 'sent' | 'in_progress' | 'completed';
  companyReply?: string;
  companyReplyDate?: string;
  trainedPersonnelCount?: number;
}

export interface CompanyCommitteeSubmission {
  id: string;
  companyId: string;
  companyNameFa: string;
  meetingNumber: string;
  meetingDateFa: string;
  sentDateFa: string;
  attendeesCount: number;
  resolutionsTotal: number;
  resolutionsImplemented: number;
  keyResolutionsFa: string;
  senderName: string;
  inspectorReviewStatus: 'pending' | 'approved' | 'needs_revision';
  inspectorNote?: string;
  inspectorReviewedAt?: string;
}

// ----------------------------------------------------------------------------
// 3. LOCALSTORAGE PERSISTENCE KEYS & SEED DATA
// ----------------------------------------------------------------------------

const INSPECTIONS_KEY = 'iohse_county_inspector_inspections_v1';
const TRAININGS_KEY = 'iohse_county_inspector_trainings_v1';
const COMMITTEE_SUBMISSIONS_KEY = 'iohse_county_committee_submissions_v1';

const SEED_INSPECTIONS: CountyInspectorInspection[] = [
  {
    id: 'insp_01',
    companyId: 'comp_foolad',
    code: 'CH-INS-1405-201',
    dateFa: '۱۴۰۵/۰۷/۱۶',
    inspectionTypeFa: 'بازرسی دوره‌ای',
    inspectorName: 'مهندس شمس (بازرس مرکز بهداشت)',
    summaryFa:
      'بازدید میدانی از سالن ذوب، نورد و انبار مواد شیمیایی؛ بررسی سیستم تهویه موضعی هود کوره، سنجش صوت و وضعیت استفاده از PPE.',
    resultStatus: 'minor_defects',
    companyFollowupNote: 'برنامه اصلاح هود مکنده و ساخت کابین آکوستیک ارسال شد.',
    companyFollowupDate: '۱۴۰۵/۰۷/۲۸'
  },
  {
    id: 'insp_02',
    companyId: 'comp_foolad',
    code: 'CH-INS-1405-218',
    dateFa: '۱۴۰۵/۰۸/۱۲',
    inspectionTypeFa: 'بازرسی پیگیری اخطاریه',
    inspectorName: 'مهندس شمس (بازرس مرکز بهداشت)',
    summaryFa:
      'پایش پیشرفت اجرای اخطاریه صدا و بازدید از ایستگاه غربالگری فشار خون بهداری مجتمع. پیشرفت اجرایی ۶۵٪ ارزیابی شد.',
    resultStatus: 'compliant'
  },
  {
    id: 'insp_03',
    companyId: 'comp_petro',
    code: 'CH-INS-1405-204',
    dateFa: '۱۴۰۵/۰۷/۲۰',
    inspectionTypeFa: 'بازرسی دوره‌ای',
    inspectorName: 'دکتر احمدی (بازرس مرکز بهداشت)',
    summaryFa:
      'بازرسی کامل واحد فرآیند، آزمایشگاه و برگه SDS مواد شیمیایی. تطابق مناسب با حدود مجاز OEL و پوشش مطلوب معاینات ادواری.',
    resultStatus: 'compliant'
  },
  {
    id: 'insp_04',
    companyId: 'comp_kaveh_chem',
    code: 'CH-INS-1405-209',
    dateFa: '۱۴۰۵/۰۸/۰۱',
    inspectionTypeFa: 'بازرسی موردی / شکایت',
    inspectorName: 'مهندس شمس (بازرس مرکز بهداشت)',
    summaryFa:
      'تجاوز بخارات حلال زایلن در خط رزین از حد مجاز، کسری ماسک کارتریج‌دار و تأخیر در تکمیل معاینات ادواری؛ صدور اخطار مهلت‌دار ۲۰ روزه.',
    resultStatus: 'major_defects'
  },
  {
    id: 'insp_05',
    companyId: 'comp_pars_auto',
    code: 'CH-INS-1405-212',
    dateFa: '۱۴۰۵/۰۸/۰۷',
    inspectionTypeFa: 'بازرسی دوره‌ای',
    inspectorName: 'دکتر احمدی (بازرس مرکز بهداشت)',
    summaryFa:
      'بررسی خط پرس‌کاری و مونتاژ؛ مشاهده بار ارگونومیک بالا (RULA سطح ۳ و ۴) و صدای بالای ۸۵ دسی‌بل در خط پرس سنگین.',
    resultStatus: 'minor_defects',
    companyFollowupNote: 'میزهای بالابر هیدرولیک سفارش‌گذاری و فاز اول نصب شد.',
    companyFollowupDate: '۱۴۰۵/۰۸/۲۰'
  },
  {
    id: 'insp_06',
    companyId: 'comp_saba_food',
    code: 'CH-INS-1405-215',
    dateFa: '۱۴۰۵/۰۸/۱۰',
    inspectionTypeFa: 'بازرسی دوره‌ای',
    inspectorName: 'مهندس شمس (بازرس مرکز بهداشت)',
    summaryFa:
      'بازرسی سردخانه آمونیاک، خطوط بسته‌بندی و پرونده‌های سلامت شغلی؛ انطباق کامل با استانداردهای بهداشت حرفه‌ای.',
    resultStatus: 'compliant'
  },
  {
    id: 'insp_07',
    companyId: 'comp_alvand_cast',
    code: 'CH-INS-1405-221',
    dateFa: '۱۴۰۵/۰۸/۱۸',
    inspectionTypeFa: 'بازرسی پیگیری اخطاریه',
    inspectorName: 'مهندس شمس (بازرس مرکز بهداشت)',
    summaryFa:
      'بازرسی کوره ریخته‌گری و خط تمیزکاری؛ میزان گردوغبار سیلیس و صدای خط تمیزکاری همچنان بالاتر از حد مجاز گزارش شد.',
    resultStatus: 'major_defects'
  }
];

const SEED_TRAININGS: CountyInspectorTrainingDirective[] = [
  {
    id: 'ctrn_01',
    companyId: 'comp_foolad',
    code: 'CH-TRN-1405-041',
    sentDateFa: '۱۴۰۵/۰۷/۲۲',
    dueDateFa: '۱۴۰۵/۰۹/۱۰',
    topicFa: 'پیشگیری از افت شنوایی شغلی (NIHL) و نحوه صحیح استفاده از گوشی‌های حفاظتی',
    targetAudienceFa: 'اپراتورهای سالن ذوب، کوره قوس و نورد سنگین',
    contentDetailsFa:
      'برگزاری کارگاه ۲ ساعته به همراه پمفلت آموزشی شبکه بهداشت و ثبت فهرست حضور شاغلین مواجهه‌یافته با صدای بالای ۸۵ دسی‌بل.',
    inspectorName: 'مهندس شمس (مرکز بهداشت شهرستان)',
    status: 'completed',
    companyReply: 'دوره در ۳ شیفت کاری با حضور ۱۲۴ نفر از پرسنل سالن ذوب و نورد اجرا و ارزیابی شد.',
    companyReplyDate: '۱۴۰۵/۰۸/۱۴',
    trainedPersonnelCount: 124
  },
  {
    id: 'ctrn_02',
    companyId: 'comp_foolad',
    code: 'CH-TRN-1405-053',
    sentDateFa: '۱۴۰۵/۰۸/۲۰',
    dueDateFa: '۱۴۰۵/۰۹/۲۵',
    topicFa: 'کنترل استرس گرمایی، تغذیه شیفت شب و پیشگیری از بیماری‌های قلبی و فشار خون',
    targetAudienceFa: 'کلیه شاغلین نوبت‌کار و واحد ذوب',
    contentDetailsFa:
      'ارسال بسته آموزشی مصوب معاونت بهداشت جهت آموزش چهره‌به‌چهره توسط بهداری و کارشناس بهداشت حرفه‌ای شرکت.',
    inspectorName: 'دکتر احمدی (مرکز بهداشت شهرستان)',
    status: 'sent'
  },
  {
    id: 'ctrn_03',
    companyId: 'comp_petro',
    code: 'CH-TRN-1405-044',
    sentDateFa: '۱۴۰۵/۰۸/۰۵',
    dueDateFa: '۱۴۰۵/۰۹/۱۵',
    topicFa: 'بازآموزی تفسیر برگه‌های SDS و واکنش سریع در مواجهه با حلال‌های آروماتیک',
    targetAudienceFa: 'پرسنل واحد فرآیند، آزمایشگاه و انبار مواد شیمیایی',
    contentDetailsFa:
      'تأکید بر روش‌های کار ایمن با بنزن و ترکیبات آلی فرار (VOC) و آشنایی با علائم مسمومیت حاد.',
    inspectorName: 'دکتر احمدی (مرکز بهداشت شهرستان)',
    status: 'in_progress',
    companyReply: 'گروه اول (۶۸ نفر) آموزش دیدند؛ گروه دوم هفته آینده تکمیل می‌شود.',
    companyReplyDate: '۱۴۰۵/۰۸/۲۴',
    trainedPersonnelCount: 68
  },
  {
    id: 'ctrn_04',
    companyId: 'comp_kaveh_chem',
    code: 'CH-TRN-1405-049',
    sentDateFa: '۱۴۰۵/۰۸/۰۳',
    dueDateFa: '۱۴۰۵/۰۸/۳۰',
    topicFa: 'استفاده ایمن از رسپیراتورهای کارتریج‌دار و مدیریت نشت حلال‌های شیمیایی',
    targetAudienceFa: 'اپراتورهای خط تولید رزین و انبار حلال',
    contentDetailsFa:
      'آموزش الزامی پیرو بازرسی موردی آبان ماه؛ ارسال گزارش اجرا همراه با تعداد افراد آموزش‌دیده الزامی است.',
    inspectorName: 'مهندس شمس (مرکز بهداشت شهرستان)',
    status: 'sent'
  },
  {
    id: 'ctrn_05',
    companyId: 'comp_pars_auto',
    code: 'CH-TRN-1405-051',
    sentDateFa: '۱۴۰۵/۰۸/۰۹',
    dueDateFa: '۱۴۰۵/۰۹/۲۰',
    topicFa: 'اصول ارگونومی حمل بار دستی، پوسچر صحیح و ورزش‌های کششی حین کار',
    targetAudienceFa: 'اپراتورهای خط مونتاژ و پرس‌کاری',
    contentDetailsFa:
      'بسته آموزشی پیشگیری از اختلالات اسکلتی-عضلانی (MSDs) با محوریت کاهش بار ستون فقرات و شانه.',
    inspectorName: 'دکتر احمدی (مرکز بهداشت شهرستان)',
    status: 'in_progress',
    companyReply: 'پوسترها در ۶ ایستگاه نصب شد و ۲ کارگاه عملی برگزار گردید.',
    companyReplyDate: '۱۴۰۵/۰۸/۲۲',
    trainedPersonnelCount: 95
  }
];

const SEED_COMMITTEE_SUBMISSIONS: CompanyCommitteeSubmission[] = [
  {
    id: 'csub_01',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنعتی فولاد البرز',
    meetingNumber: '۸/۱۴۰۵',
    meetingDateFa: '۱۴۰۵/۰۸/۰۵',
    sentDateFa: '۱۴۰۵/۰۸/۰۹',
    attendeesCount: 11,
    resolutionsTotal: 6,
    resolutionsImplemented: 5,
    keyResolutionsFa:
      'تصویب بودجه کابین آکوستیک سالن ذوب، تکمیل غربالگری فشار خون نوبت‌کاران و کالیبراسیون دتکتورهای گاز.',
    senderName: 'دبیر کمیته حفاظت فنی شرکت',
    inspectorReviewStatus: 'approved',
    inspectorNote: 'صورتجلسه بررسی و در پرونده نظارتی شرکت ثبت شد. پیگیری مصوبه صدا تا آذرماه انجام شود.',
    inspectorReviewedAt: '۱۴۰۵/۰۸/۱۲'
  },
  {
    id: 'csub_02',
    companyId: 'comp_petro',
    companyNameFa: 'مجتمع پتروشیمی پایا شیمی',
    meetingNumber: '۸/۱۴۰۵',
    meetingDateFa: '۱۴۰۵/۰۸/۱۰',
    sentDateFa: '۱۴۰۵/۰۸/۱۳',
    attendeesCount: 13,
    resolutionsTotal: 5,
    resolutionsImplemented: 5,
    keyResolutionsFa:
      'به‌روزرسانی ۱۲ برگه SDS، بازبینی تجهیزات تنفسی واحد فرآیند و اجرای موفق مانور نشت گاز.',
    senderName: 'دبیر کمیته حفاظت فنی پتروشیمی',
    inspectorReviewStatus: 'approved',
    inspectorNote: 'تأیید و بایگانی شد.',
    inspectorReviewedAt: '۱۴۰۵/۰۸/۱۶'
  },
  {
    id: 'csub_03',
    companyId: 'comp_pars_auto',
    companyNameFa: 'قطعه‌سازی و پرس‌کاری پارس خودرویار',
    meetingNumber: '۷/۱۴۰۵',
    meetingDateFa: '۱۴۰۵/۰۸/۰۳',
    sentDateFa: '۱۴۰۵/۰۸/۰۸',
    attendeesCount: 9,
    resolutionsTotal: 5,
    resolutionsImplemented: 3,
    keyResolutionsFa:
      'نصب میزهای بالابر هیدرولیک جهت اصلاح پوسچر خط مونتاژ و اصلاح مسیر خروج اضطراری سالن پرس.',
    senderName: 'مهندس سمیرا کاظمی',
    inspectorReviewStatus: 'pending'
  }
];

// ----------------------------------------------------------------------------
// 4. STORAGE HELPERS (READ / WRITE / SYNC)
// ----------------------------------------------------------------------------

export function loadInspectorInspections(): CountyInspectorInspection[] {
  try {
    const raw = window.localStorage.getItem(INSPECTIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  saveInspectorInspections(SEED_INSPECTIONS);
  return [...SEED_INSPECTIONS];
}

export function saveInspectorInspections(list: CountyInspectorInspection[]): void {
  try {
    window.localStorage.setItem(INSPECTIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function addInspectorInspection(
  input: Omit<CountyInspectorInspection, 'id' | 'code'>
): CountyInspectorInspection[] {
  const existing = loadInspectorInspections();
  const nextNum = 225 + existing.length;
  const item: CountyInspectorInspection = {
    ...input,
    id: `insp_${Date.now()}`,
    code: `CH-INS-1405-${nextNum}`
  };
  const next = [item, ...existing];
  saveInspectorInspections(next);
  return next;
}

export function replyToInspectorInspection(
  inspectionId: string,
  companyFollowupNote: string,
  companyFollowupDate: string
): CountyInspectorInspection[] {
  const existing = loadInspectorInspections();
  const next = existing.map(item =>
    item.id === inspectionId
      ? { ...item, companyFollowupNote, companyFollowupDate }
      : item
  );
  saveInspectorInspections(next);
  return next;
}

export function loadInspectorTrainings(): CountyInspectorTrainingDirective[] {
  try {
    const raw = window.localStorage.getItem(TRAININGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  saveInspectorTrainings(SEED_TRAININGS);
  return [...SEED_TRAININGS];
}

export function saveInspectorTrainings(list: CountyInspectorTrainingDirective[]): void {
  try {
    window.localStorage.setItem(TRAININGS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function addInspectorTraining(
  input: Omit<CountyInspectorTrainingDirective, 'id' | 'code' | 'sentDateFa' | 'status'>
): CountyInspectorTrainingDirective[] {
  const existing = loadInspectorTrainings();
  const nextNum = 60 + existing.length;
  const item: CountyInspectorTrainingDirective = {
    ...input,
    id: `ctrn_${Date.now()}`,
    code: `CH-TRN-1405-${String(nextNum).padStart(3, '0')}`,
    sentDateFa: '۱۴۰۵/۰۸/۲۸',
    status: 'sent'
  };
  const next = [item, ...existing];
  saveInspectorTrainings(next);
  return next;
}

export function replyToInspectorTraining(
  trainingId: string,
  payload: {
    companyReply: string;
    trainedPersonnelCount?: number;
    status: 'in_progress' | 'completed';
    companyReplyDate: string;
  }
): CountyInspectorTrainingDirective[] {
  const existing = loadInspectorTrainings();
  const next = existing.map(item =>
    item.id === trainingId
      ? {
          ...item,
          companyReply: payload.companyReply,
          trainedPersonnelCount: payload.trainedPersonnelCount ?? item.trainedPersonnelCount,
          status: payload.status,
          companyReplyDate: payload.companyReplyDate
        }
      : item
  );
  saveInspectorTrainings(next);
  return next;
}

export function loadCommitteeSubmissions(): CompanyCommitteeSubmission[] {
  try {
    const raw = window.localStorage.getItem(COMMITTEE_SUBMISSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  saveCommitteeSubmissions(SEED_COMMITTEE_SUBMISSIONS);
  return [...SEED_COMMITTEE_SUBMISSIONS];
}

export function saveCommitteeSubmissions(list: CompanyCommitteeSubmission[]): void {
  try {
    window.localStorage.setItem(COMMITTEE_SUBMISSIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function submitCommitteeMeetingToHealthCenter(
  input: Omit<CompanyCommitteeSubmission, 'id' | 'sentDateFa' | 'inspectorReviewStatus'>
): CompanyCommitteeSubmission[] {
  const existing = loadCommitteeSubmissions();
  const item: CompanyCommitteeSubmission = {
    ...input,
    id: `csub_${Date.now()}`,
    sentDateFa: '۱۴۰۵/۰۸/۲۸',
    inspectorReviewStatus: 'pending'
  };
  const next = [item, ...existing];
  saveCommitteeSubmissions(next);
  return next;
}

export function reviewCommitteeSubmission(
  submissionId: string,
  status: 'approved' | 'needs_revision',
  inspectorNote: string
): CompanyCommitteeSubmission[] {
  const existing = loadCommitteeSubmissions();
  const next = existing.map(item =>
    item.id === submissionId
      ? {
          ...item,
          inspectorReviewStatus: status,
          inspectorNote,
          inspectorReviewedAt: '۱۴۰۵/۰۸/۲۸'
        }
      : item
  );
  saveCommitteeSubmissions(next);
  return next;
}

export function getCompanyUnreadHealthCenterCount(companyId: string): number {
  const notices = loadCountyNotices().filter(
    n => n.companyId === companyId && n.capaStatus !== 'verified_closed'
  );
  const trainings = loadInspectorTrainings().filter(
    t => t.companyId === companyId && t.status !== 'completed'
  );
  return notices.length + trainings.length;
}

export { addCountyNotice, loadCountyNotices, updateCountyNoticeStatus };

// ----------------------------------------------------------------------------
// 5. DETERMINISTIC + LIVE 8-SECTION PROFILE BUILDER PER COMPANY
// ----------------------------------------------------------------------------

function computeFactorStatus(nonPermitted: number, total: number): 'safe' | 'warning' | 'critical' {
  if (nonPermitted === 0) return 'safe';
  const ratio = nonPermitted / Math.max(1, total);
  if (ratio >= 0.25 || nonPermitted >= 5) return 'critical';
  return 'warning';
}

export function buildCompanySupervisionProfile(
  enterprise: CountyEnterpriseRecord,
  submissions?: CompanyCommitteeSubmission[]
): CompanySupervisionProfile {
  const activeCompId = db.getActiveCompanyId();
  const isActiveLiveCompany = activeCompId === enterprise.id;
  const allSubmissions = (submissions || loadCommitteeSubmissions()).filter(
    s => s.companyId === enterprise.id
  );

  // Risk multiplier to calibrate realistic distinct profiles per enterprise
  const riskFactor =
    enterprise.riskTier === 'critical' ? 1.45 : enterprise.riskTier === 'monitoring' ? 1.0 : 0.45;
  const empScale = Math.max(0.6, enterprise.employeeCount / 450);

  // ---- SECTION 1: 9 Harmful Occupational Factors ----
  const noiseTotal = Math.round(28 * empScale);
  const noiseNon = Math.min(noiseTotal, Math.round((noiseTotal * enterprise.noiseAboveOelPct) / 100));

  const vibTotal = Math.round(12 * empScale);
  const vibNon = enterprise.industry.includes('فلزی') || enterprise.industry.includes('خودرو')
    ? Math.max(1, Math.round(2.5 * riskFactor))
    : Math.round(0.6 * riskFactor);

  const lightTotal = Math.round(32 * empScale);
  const lightNon = Math.round(3 * riskFactor);

  const radTotal = enterprise.industry.includes('فلزی') || enterprise.industry.includes('نیروگاه') ? 8 : 4;
  const radNon = enterprise.riskTier === 'critical' ? 1 : 0;

  const heatTotal = Math.round(14 * empScale);
  const heatNon =
    enterprise.industry.includes('فلزی') || enterprise.industry.includes('شیمیایی')
      ? Math.max(1, Math.round(3.5 * riskFactor))
      : Math.round(1 * riskFactor);

  const airTotal = Math.round(18 * empScale);
  const airNon = Math.max(enterprise.chemicalAboveOelCount, Math.round(1.5 * riskFactor));

  const ventTotal = Math.round(16 * empScale);
  const ventNon = Math.round(3 * riskFactor);

  const aeroTotal = Math.round(14 * empScale);
  const aeroNon =
    enterprise.industry.includes('غذایی') ||
    enterprise.industry.includes('دارویی') ||
    enterprise.industry.includes('فلزی')
      ? Math.round(2.2 * riskFactor)
      : Math.round(1.2 * riskFactor);

  const ergoTotal = Math.round(26 * empScale);
  const ergoNon = Math.min(ergoTotal, Math.round((ergoTotal * enterprise.rulaHighRiskPct) / 100));

  const harmfulFactors: HarmfulFactorSummaryRow[] = [
    {
      factorKey: 'noise',
      labelFa: 'صدا (تراز فشار صوت)',
      unitHintFa: 'dB(A) — حد مجاز ۸۵',
      totalDone: noiseTotal,
      permittedCount: Math.max(0, noiseTotal - noiseNon),
      nonPermittedCount: noiseNon,
      status: computeFactorStatus(noiseNon, noiseTotal),
      correctiveActionDone:
        noiseNon > 0
          ? 'نصب عایق و اتاقک آکوستیک، الزام گوشی حفاظتی استاندارد و جابه‌جایی چرخشی شیفت'
          : 'پایش دوره‌ای مستمر در محدوده مجاز',
      correctiveActionStatus: noiseNon === 0 ? 'completed' : enterprise.riskTier === 'safe' ? 'completed' : 'in_progress'
    },
    {
      factorKey: 'vibration',
      labelFa: 'ارتعاش (دست‌وبازو / تمام‌بدن)',
      unitHintFa: 'm/s² — استاندارد ISO 5349',
      totalDone: vibTotal,
      permittedCount: Math.max(0, vibTotal - vibNon),
      nonPermittedCount: vibNon,
      status: computeFactorStatus(vibNon, vibTotal),
      correctiveActionDone:
        vibNon > 0
          ? 'تعویض لرزه‌گیرهای لاستیکی ماشین‌آلات و تأمین دستکش ضدلرزش'
          : 'سرویس دوره‌ای پایه‌های ضدلرزش انجام شده است',
      correctiveActionStatus: vibNon === 0 ? 'completed' : 'in_progress'
    },
    {
      factorKey: 'lighting',
      labelFa: 'روشنایی (عمومی و موضعی)',
      unitHintFa: 'Lux — استاندارد روشنایی کارگاه',
      totalDone: lightTotal,
      permittedCount: Math.max(0, lightTotal - lightNon),
      nonPermittedCount: lightNon,
      status: computeFactorStatus(lightNon, lightTotal),
      correctiveActionDone:
        lightNon > 0
          ? 'تعویض پروژکتورهای فرسوده با چراغ‌های LED صنعتی و افزایش لوکس ایستگاه کنترل کیفیت'
          : 'تأمین کامل شدت روشنایی استاندارد در تمام خطوط',
      correctiveActionStatus: lightNon > 0 ? 'completed' : 'completed'
    },
    {
      factorKey: 'radiation',
      labelFa: 'پرتو (یون‌ساز و غیریون‌ساز / UV-IR)',
      unitHintFa: 'پایش دزیمتری و پرتو جوشکاری',
      totalDone: radTotal,
      permittedCount: Math.max(0, radTotal - radNon),
      nonPermittedCount: radNon,
      status: computeFactorStatus(radNon, radTotal),
      correctiveActionDone:
        radNon > 0
          ? 'نصب پرده‌های حفاظتی جوشکاری و کالیبراسیون دزیمترهای فردی'
          : 'در محدوده ایمن و بدون انحراف',
      correctiveActionStatus: radNon > 0 ? 'in_progress' : 'completed'
    },
    {
      factorKey: 'heat_stress',
      labelFa: 'تنش حرارتی (WBGT / گرما و سرما)',
      unitHintFa: '°C WBGT — رژیم کار و استراحت',
      totalDone: heatTotal,
      permittedCount: Math.max(0, heatTotal - heatNon),
      nonPermittedCount: heatNon,
      status: computeFactorStatus(heatNon, heatTotal),
      correctiveActionDone:
        heatNon > 0
          ? 'اجرای رژیم کار و استراحت، نصب سپرهای بازتابنده حرارتی و ایستگاه آب‌رسانی خنک'
          : 'شرایط اقلیمی محیط کار در محدوده آسایش حرارتی',
      correctiveActionStatus: heatNon > 0 ? 'in_progress' : 'completed'
    },
    {
      factorKey: 'air_sampling',
      labelFa: 'نمونه‌برداری از محیط کار (گازها و بخارات)',
      unitHintFa: 'ppm / mg/m³ — حدود مجاز OEL',
      totalDone: airTotal,
      permittedCount: Math.max(0, airTotal - airNon),
      nonPermittedCount: airNon,
      status: computeFactorStatus(airNon, airTotal),
      correctiveActionDone:
        airNon > 0
          ? 'جایگزینی حلال کم‌خطرتر، آب‌بندی اتصالات و نصب دتکتور گاز ثابت'
          : 'تمامی نمونه‌برداری‌های فردی و محیطی زیر حد مجاز TLV',
      correctiveActionStatus: airNon === 0 ? 'completed' : enterprise.riskTier === 'critical' ? 'planned' : 'in_progress'
    },
    {
      factorKey: 'ventilation',
      labelFa: 'تهویه هوا (عمومی و موضعی LEV)',
      unitHintFa: 'سرعت ربایش هود (fpm) و تعویض هوا',
      totalDone: ventTotal,
      permittedCount: Math.max(0, ventTotal - ventNon),
      nonPermittedCount: ventNon,
      status: computeFactorStatus(ventNon, ventTotal),
      correctiveActionDone:
        ventNon > 0
          ? 'پاک‌سازی داکت‌ها، تعویض فیلتر بگ‌فیلتر و افزایش دبی فن مکنده موضعی'
          : 'بازدهی مکش هودها و جریان هوا مطابق طراحی استاندارد',
      correctiveActionStatus: ventNon > 0 ? 'in_progress' : 'completed'
    },
    {
      factorKey: 'aerosol_bioaerosol',
      labelFa: 'عوامل آئروسول و بیوآئروسول‌ها',
      unitHintFa: 'گردوغبار قابل استنشاق، سیلیس و میکروبی',
      totalDone: aeroTotal,
      permittedCount: Math.max(0, aeroTotal - aeroNon),
      nonPermittedCount: aeroNon,
      status: computeFactorStatus(aeroNon, aeroTotal),
      correctiveActionDone:
        aeroNon > 0
          ? 'راه‌اندازی سیستم غبارگیر تر، ضدعفونی دوره‌ای سیستم سرمایش و توزیع ماسک FFP2/FFP3'
          : 'غلظت آئروسول و بار میکروبی هوا در حد مجاز',
      correctiveActionStatus: aeroNon > 0 ? 'in_progress' : 'completed'
    },
    {
      factorKey: 'ergonomics',
      labelFa: 'سنجش ارگونومی (RULA / REBA / NIOSH)',
      unitHintFa: 'پوسچر کاری و حمل بار دستی',
      totalDone: ergoTotal,
      permittedCount: Math.max(0, ergoTotal - ergoNon),
      nonPermittedCount: ergoNon,
      status: computeFactorStatus(ergoNon, ergoTotal),
      correctiveActionDone:
        ergoNon > 0
          ? 'نصب میزهای تنظیم ارتفاع هیدرولیک، جرثقیل بازویی کمکی و برنامه چرخش شغلی'
          : 'ایستگاه‌های کاری مطابق اصول ارگونومی اصلاح شده‌اند',
      correctiveActionStatus: ergoNon > 0 ? 'in_progress' : 'completed'
    }
  ];

  const totalMeasurementsDone = harmfulFactors.reduce((s, f) => s + f.totalDone, 0);
  const totalPermittedMeasurements = harmfulFactors.reduce((s, f) => s + f.permittedCount, 0);
  const totalNonPermittedMeasurements = harmfulFactors.reduce((s, f) => s + f.nonPermittedCount, 0);

  // ---- SECTION 2: Aggregated Occupational Medicine (Zero PII) ----
  const examined = Math.max(1, enterprise.periodicExamsCompleted);
  const preEmp = Math.round(examined * 0.08);
  const returnToWork = Math.round(examined * 0.03);
  const jobChange = Math.round(examined * 0.02);
  const exitExams = Math.round(examined * 0.02);
  const periodicOnly = Math.max(1, examined - preEmp - returnToWork - jobChange - exitExams);

  const visionCases = Math.round(examined * (0.075 + 0.02 * riskFactor));
  const msdCases = Math.round(examined * (0.095 + 0.04 * riskFactor));
  const obesityCases = Math.round(examined * (0.14 + 0.025 * riskFactor));
  const addictionCases = enterprise.riskTier === 'critical' ? 4 : enterprise.riskTier === 'monitoring' ? 2 : 1;
  const cancerCases = enterprise.employeeCount > 500 ? 2 : 1;
  const specialDiseasesCases = Math.max(2, Math.round(examined * 0.014));

  const pct = (n: number) => Number(((n / examined) * 100).toFixed(1));

  const outcomes: MedicalOutcomeCount[] = [
    {
      key: 'hypertension',
      labelFa: 'فشار خون بالا',
      count: enterprise.hypertensionCases,
      pctOfExamined: pct(enterprise.hypertensionCases),
      severity: pct(enterprise.hypertensionCases) >= 9 ? 'critical' : 'warning'
    },
    {
      key: 'diabetes',
      labelFa: 'دیابت (قند خون بالا)',
      count: enterprise.diabetesCases,
      pctOfExamined: pct(enterprise.diabetesCases),
      severity: pct(enterprise.diabetesCases) >= 5 ? 'critical' : 'warning'
    },
    {
      key: 'audiometry',
      labelFa: 'شنوایی‌سنجی (افت شنوایی NIHL)',
      count: enterprise.audiometryNihlCount,
      pctOfExamined: pct(enterprise.audiometryNihlCount),
      severity: pct(enterprise.audiometryNihlCount) >= 12 ? 'critical' : 'warning'
    },
    {
      key: 'vision',
      labelFa: 'بینایی‌سنجی (افت بینایی / عیوب انکساری)',
      count: visionCases,
      pctOfExamined: pct(visionCases),
      severity: 'warning'
    },
    {
      key: 'msd',
      labelFa: 'بیماری‌های اسکلتی-عضلانی (MSDs)',
      count: msdCases,
      pctOfExamined: pct(msdCases),
      severity: pct(msdCases) >= 14 ? 'critical' : 'warning'
    },
    {
      key: 'obesity',
      labelFa: 'چاقی و اضافه‌وزن (BMI ≥ ۳۰)',
      count: obesityCases,
      pctOfExamined: pct(obesityCases),
      severity: 'warning'
    },
    {
      key: 'spirometry',
      labelFa: 'اسپیرومتری غیرنرمال (تنفسی)',
      count: enterprise.spirometryAbnormalCount,
      pctOfExamined: pct(enterprise.spirometryAbnormalCount),
      severity: pct(enterprise.spirometryAbnormalCount) >= 10 ? 'critical' : 'warning'
    },
    {
      key: 'special_diseases',
      labelFa: 'بیماری‌های خاص و مزمن تحت پایش',
      count: specialDiseasesCases,
      pctOfExamined: pct(specialDiseasesCases),
      severity: 'warning'
    },
    {
      key: 'addiction',
      labelFa: 'اعتیاد و غربالگری سوءمصرف',
      count: addictionCases,
      pctOfExamined: pct(addictionCases),
      severity: addictionCases >= 3 ? 'critical' : 'warning'
    },
    {
      key: 'cancer',
      labelFa: 'سرطان / پیگیری بدخیمی شغلی',
      count: cancerCases,
      pctOfExamined: pct(cancerCases),
      severity: cancerCases >= 2 ? 'critical' : 'warning'
    }
  ];

  const referrals: MedicalReferralSummaryItem[] = [
    {
      id: `${enterprise.id}_ref_1`,
      referralCode: `REF-${enterprise.countyHealthCode.slice(-4)}-01`,
      unitFa: 'واحد تولید / خط اصلی',
      examTypeFa: 'معاینه ادواری سالانه',
      specialtyFa: 'متخصص گوش، حلق و بینی (ENT)',
      reasonFa: `افت شنوایی شغلی بیش از ۲۵ دسی‌بل در فرکانس ۴۰۰۰ هرتز (${Math.max(1, Math.round(enterprise.unfitOrReferralCount * 0.35))} مورد نیازمند پیگیری تخصصی)`,
      urgency: 'high',
      statusFa: 'ارجاع شده — در حال پایش'
    },
    {
      id: `${enterprise.id}_ref_2`,
      referralCode: `REF-${enterprise.countyHealthCode.slice(-4)}-02`,
      unitFa: 'شیفت‌های نوبت‌کار / عملیات',
      examTypeFa: 'معاینه ادواری سالانه',
      specialtyFa: 'متخصص قلب و عروق / داخلی',
      reasonFa: 'فشار خون کنترل‌نشده و ریسک قلبی بالا جهت تنظیم دارو و محدودیت کار در ارتفاع',
      urgency: 'high',
      statusFa: 'ارجاع فوری به متخصص'
    },
    {
      id: `${enterprise.id}_ref_3`,
      referralCode: `REF-${enterprise.countyHealthCode.slice(-4)}-03`,
      unitFa: 'بسته‌بندی / حمل‌ونقل و تعمیرات',
      examTypeFa: 'تغییر شغل / بازگشت به کار',
      specialtyFa: 'متخصص طب کار و ارتوپدی',
      reasonFa: 'اختلالات شدید ستون فقرات و دیسک کمر (نامناسب برای حمل بار سنگین — پیشنهاد تغییر ایستگاه)',
      urgency: 'medium',
      statusFa: 'کمیسیون تطبیق شغل'
    },
    ...(enterprise.spirometryAbnormalCount > 20
      ? [
          {
            id: `${enterprise.id}_ref_4`,
            referralCode: `REF-${enterprise.countyHealthCode.slice(-4)}-04`,
            unitFa: 'سالن فرآیند / انبار مواد',
            examTypeFa: 'معاینه ادواری سالانه',
            specialtyFa: 'فوق‌تخصص ریه',
            reasonFa: 'الگوی انسدادی/تحدیدی در اسپیرومتری در شاغلین مواجهه‌یافته با گردوغبار و بخارات',
            urgency: 'high' as const,
            statusFa: 'نیازمند اسپیرومتری تکمیلی'
          }
        ]
      : [])
  ];

  // ---- SECTION 3: Incidents & Corrective Actions ----
  let incidents: CompanyIncidentCapaRow[] = [];
  if (isActiveLiveCompany) {
    const liveIncs = db.getIncidents();
    const liveCapas = db.getCAPAs();
    incidents = liveIncs.map(inc => {
      const linkedCapa = liveCapas.find(
        c => c.sourceRef?.sourceRecordId === inc.id || c.description.includes(inc.incidentNumber)
      );
      const mappedSeverity: CompanyIncidentCapaRow['severity'] =
        inc.severity === 'fatal' || inc.severity === 'major' || inc.lostWorkDays > 3
          ? 'critical'
          : inc.lostWorkDays > 0
          ? 'high'
          : inc.severity === 'moderate'
          ? 'medium'
          : 'low';
      return {
        id: inc.id,
        code: inc.incidentNumber,
        dateFa: inc.occurredDate,
        titleFa: inc.title,
        typeFa:
          inc.type === 'near_miss'
            ? 'شبه‌حادثه'
            : inc.lostWorkDays > 0
            ? 'حادثه ناتوان‌کننده (LTI)'
            : 'حادثه منجر به کمک اولیه',
        severity: mappedSeverity,
        correctiveActionFa: linkedCapa?.title || inc.immediateActionsTaken || 'ثبت و پیگیری در چرخه CAPA',
        capaStatusFa: linkedCapa ? (linkedCapa.status === 'closed' ? 'بسته‌شده اثربخش' : 'در حال اجرا (CAPA)') : 'در انتظار پیگیری',
        isClosed: linkedCapa?.status === 'closed'
      };
    });
  }
  if (incidents.length === 0) {
    if (enterprise.incidentsThisYear === 0) {
      incidents = [];
    } else {
      const seedSeverity1: CompanyIncidentCapaRow['severity'] =
        enterprise.ltiCountThisYear > 0 ? 'high' : 'medium';
      const seedSeverity2: CompanyIncidentCapaRow['severity'] =
        enterprise.riskTier === 'critical' ? 'critical' : 'medium';
      incidents = [
        {
          id: `${enterprise.id}_inc_1`,
          code: `INC-1405-${enterprise.countyHealthCode.slice(-3)}1`,
          dateFa: '۱۴۰۵/۰۶/۱۸',
          titleFa: 'آسیب دست حین جابه‌جایی قطعه در خط تولید اصلی',
          typeFa: enterprise.ltiCountThisYear > 0 ? 'حادثه ناتوان‌کننده (LTI)' : 'کمک اولیه',
          severity: seedSeverity1,
          correctiveActionFa: 'نصب حفاظ دو‌دستی دستگاه، بازآموزی ایمنی کار با ماشین‌آلات و اصلاح دستورالعمل LOTO',
          capaStatusFa: 'بسته‌شده اثربخش',
          isClosed: true
        },
        ...(enterprise.incidentsThisYear >= 2
          ? [
              {
                id: `${enterprise.id}_inc_2`,
                code: `INC-1405-${enterprise.countyHealthCode.slice(-3)}2`,
                dateFa: '۱۴۰۵/۰۷/۲۴',
                titleFa: 'پاشش جزئی مواد / لغزندگی مسیر تردد کارگاه',
                typeFa: 'حادثه شغلی',
                severity: seedSeverity2,
                correctiveActionFa: 'اصلاح کف‌پوش ضدلغزش، نصب دوش چشم‌شوی اضطراری و بازرسی هفتگی مسیرها',
                capaStatusFa: enterprise.capaOpenCount > 3 ? 'در حال اجرا (CAPA)' : 'بسته‌شده اثربخش',
                isClosed: enterprise.capaOpenCount <= 3
              }
            ]
          : []),
        ...(enterprise.incidentsThisYear >= 4
          ? [
              {
                id: `${enterprise.id}_inc_3`,
                code: `INC-1405-${enterprise.countyHealthCode.slice(-3)}3`,
                dateFa: '۱۴۰۵/۰۸/۱۱',
                titleFa: 'مواجهه حاد تنفسی در عملیات تعمیر بدون ایزولاسیون کامل',
                typeFa: 'حادثه ناتوان‌کننده (LTI)',
                severity: 'critical' as const,
                correctiveActionFa: 'الزام صدور مجوز کار (PTW) همراه با گازسنجی پیش از ورود و تأمین ماسک تنفسی',
                capaStatusFa: 'در حال اجرا (CAPA)',
                isClosed: false
              }
            ]
          : [])
      ];
    }
  }

  // ---- SECTION 4: Hazardous & Arduous Jobs (مشاغل سخت و زیان‌آور) ----
  let hardJobItems: HardJobPersonnelSummaryRow[] = [];
  if (isActiveLiveCompany) {
    const liveHard = db.getHardJobs();
    if (liveHard.length > 0) {
      hardJobItems = liveHard.map((hj, idx) => ({
        id: hj.id,
        code: hj.dossierNumber || `HJ-${String(idx + 1).padStart(2, '0')}`,
        jobTitleFa: hj.jobTitle,
        unitFa: hj.workshopName,
        hazardFactorFa: (hj.physicalHazardsDetected || []).join('، ') || 'عوامل فیزیکی و شیمیایی بالاتر از حد مجاز',
        personnelCount: hj.exposedWorkersCount || 12,
        approvalStatusFa:
          hj.preliminaryCommitteeStatus === 'approved'
            ? 'تأییدشده کمیته'
            : hj.preliminaryCommitteeStatus === 'pending'
            ? 'در حال بررسی'
            : 'نیازمند اصلاح محیطی',
        actionsTakenFa:
          hj.engineeringControlsImplemented ||
          hj.administrativeActionsTaken ||
          'پایش سالانه عوامل زیان‌آور، تأمین PPE تخصصی و کاهش ساعات مواجهه پیوسته'
      }));
    }
  }
  if (hardJobItems.length === 0) {
    const totalHardEst = Math.round(enterprise.employeeCount * (enterprise.riskTier === 'safe' ? 0.14 : 0.28));
    hardJobItems = [
      {
        id: `${enterprise.id}_hj_1`,
        code: 'HJ-01',
        jobTitleFa: enterprise.industry.includes('شیمیایی')
          ? 'اپراتور راکتور و ترکیب مواد شیمیایی'
          : enterprise.industry.includes('غذایی')
          ? 'اپراتور سردخانه و کمپرسور آمونیاک'
          : 'اپراتور خط تولید سنگین / کوره و پرس',
        unitFa: 'واحد تولید اصلی',
        hazardFactorFa: 'تراز صوت بالای ۸۵ دسی‌بل، تنش حرارتی و بخارات فرآیندی',
        personnelCount: Math.round(totalHardEst * 0.55),
        approvalStatusFa: 'تأییدشده کمیته',
        actionsTakenFa: 'نصب تهویه موضعی، معاینات تخصصی ۶ ماهه و چرخش نوبت کاری'
      },
      {
        id: `${enterprise.id}_hj_2`,
        code: 'HJ-02',
        jobTitleFa: 'تکنسین نگهداری، تعمیرات و جوشکاری صنعتی',
        unitFa: 'واحد نت و تأسیسات',
        hazardFactorFa: 'فیوم جوشکاری، پرتو UV، کار در ارتفاع و ارتعاش دست‌وبازو',
        personnelCount: Math.round(totalHardEst * 0.3),
        approvalStatusFa: 'تأییدشده کمیته',
        actionsTakenFa: 'تأمین ماسک فیوم P3، دستکش ضدلرزش و اجرای کامل سیستم PTW'
      },
      {
        id: `${enterprise.id}_hj_3`,
        code: 'HJ-03',
        jobTitleFa: 'انباردار مواد شیمیایی و بارگیری',
        unitFa: 'انبار و لجستیک',
        hazardFactorFa: 'مواجهه با بخارات حلال و بار ارگونومیک حمل دستی',
        personnelCount: Math.max(4, totalHardEst - Math.round(totalHardEst * 0.85)),
        approvalStatusFa: enterprise.riskTier === 'critical' ? 'نیازمند اصلاح محیطی' : 'در حال بررسی',
        actionsTakenFa: 'افزایش تهویه انبار، استفاده از جک پالت برقی و تکمیل برچسب‌گذاری GHS'
      }
    ];
  }
  const hardJobsTotalPersonnel = hardJobItems.reduce((s, i) => s + i.personnelCount, 0);
  const hardJobsApprovedPersonnel = hardJobItems
    .filter(i => i.approvalStatusFa === 'تأییدشده کمیته')
    .reduce((s, i) => s + i.personnelCount, 0);

  // ---- SECTION 5: Training Summary ----
  const trainingItems: CompanyTrainingSummaryRow[] = [
    {
      id: `${enterprise.id}_tr_1`,
      titleFa: 'ایمنی عمومی محیط کار، کار با تجهیزات و PPE',
      categoryFa: 'ایمنی و بهداشت عمومی',
      dateFa: '۱۴۰۵/۰۵/۱۴',
      participantsCount: Math.round(enterprise.employeeCount * 0.72),
      durationHours: 4,
      statusFa: 'برگزار شده'
    },
    {
      id: `${enterprise.id}_tr_2`,
      titleFa: 'حفاظت شنوایی، ارگونومی و پیشگیری از بیماری‌های شغلی',
      categoryFa: 'بهداشت حرفه‌ای',
      dateFa: '۱۴۰۵/۰۶/۲۵',
      participantsCount: Math.round(enterprise.employeeCount * 0.56),
      durationHours: 3,
      statusFa: 'برگزار شده'
    },
    {
      id: `${enterprise.id}_tr_3`,
      titleFa: 'واکنش در شرایط اضطراری، اطفای حریق و کمک‌های اولیه',
      categoryFa: 'مدیریت بحران و مانور',
      dateFa: '۱۴۰۵/۰۷/۱۸',
      participantsCount: Math.round(enterprise.employeeCount * 0.42),
      durationHours: 6,
      statusFa: 'برگزار شده'
    },
    {
      id: `${enterprise.id}_tr_4`,
      titleFa: 'کار ایمن با مواد شیمیایی خطرناک و خوانش برگه‌های SDS',
      categoryFa: 'ایمنی شیمیایی',
      dateFa: '۱۴۰۵/۰۸/۱۰',
      participantsCount: Math.round(enterprise.employeeCount * 0.28),
      durationHours: 4,
      statusFa: 'در حال اجرا'
    }
  ];
  const totalPersonHours = trainingItems.reduce(
    (s, t) => s + t.participantsCount * t.durationHours,
    0
  );
  const trainingCoveragePct =
    enterprise.riskTier === 'safe' ? 94 : enterprise.riskTier === 'monitoring' ? 81 : 62;

  // ---- SECTION 6: Drills ----
  const totalDrillsExecuted =
    enterprise.drillsTabletopQuarterDone +
    enterprise.drillsFunctionalHalfDone +
    enterprise.drillsFullScaleYearDone;

  // ---- SECTION 7: SDS & Hazardous Chemicals ----
  let chemicalItems: CompanyHazardousChemicalRow[] = [];
  if (isActiveLiveCompany) {
    const liveChems = db.getChemicals();
    if (liveChems.length > 0) {
      chemicalItems = liveChems.map(ch => ({
        id: ch.id,
        nameFa: ch.chemicalName || ch.tradeName,
        casNumber: ch.casNumber,
        hazardClassFa: ch.hazardClass,
        nfpaHealth: ch.nfpa.health,
        nfpaFlammability: ch.nfpa.flammability,
        nfpaInstability: ch.nfpa.instability,
        storageLocationFa: ch.storageLocation,
        sdsUpdated: Boolean(ch.sdsRevisionDate)
      }));
    }
  }
  if (chemicalItems.length === 0) {
    chemicalItems = [
      {
        id: `${enterprise.id}_ch_1`,
        nameFa: enterprise.industry.includes('غذایی')
          ? 'آمونیاک بی‌آب (سردخانه)'
          : 'حلال صنعتی زایلن / تولوئن',
        casNumber: enterprise.industry.includes('غذایی') ? '7664-41-7' : '1330-20-7',
        hazardClassFa: 'سمی / اشتعال‌پذیر',
        nfpaHealth: 3,
        nfpaFlammability: 3,
        nfpaInstability: 0,
        storageLocationFa: 'انبار مواد شیمیایی ویژه',
        sdsUpdated: true
      },
      {
        id: `${enterprise.id}_ch_2`,
        nameFa: 'اسید سولفوریک / اسید کلریدریک صنعتی',
        casNumber: '7664-93-9',
        hazardClassFa: 'خورنده شدید',
        nfpaHealth: 3,
        nfpaFlammability: 0,
        nfpaInstability: 2,
        storageLocationFa: 'انبار اسیدها با حوضچه مهار نشت',
        sdsUpdated: enterprise.riskTier !== 'critical'
      },
      {
        id: `${enterprise.id}_ch_3`,
        nameFa: 'سود سوزآور (هیدروکسید سدیم)',
        casNumber: '1310-73-2',
        hazardClassFa: 'خورنده قلیایی',
        nfpaHealth: 3,
        nfpaFlammability: 0,
        nfpaInstability: 1,
        storageLocationFa: 'تصفیه‌خانه و واحد شستشو',
        sdsUpdated: true
      }
    ];
  }
  const totalSdsCount = Math.max(
    chemicalItems.length,
    enterprise.industry.includes('شیمیایی') || enterprise.industry.includes('پتروشیمی') ? 38 : 18
  );
  const updatedSdsCount =
    enterprise.riskTier === 'safe'
      ? totalSdsCount
      : enterprise.riskTier === 'monitoring'
      ? Math.max(chemicalItems.length, totalSdsCount - 2)
      : Math.max(chemicalItems.length - 1, totalSdsCount - 6);

  // ---- SECTION 8: Technical Protection Committee (Live + Submitted) ----
  const committeeMeetings: CompanyCommitteeMeetingRow[] = allSubmissions.map(sub => ({
    id: sub.id,
    meetingNumber: sub.meetingNumber,
    dateFa: sub.meetingDateFa,
    attendeesCount: sub.attendeesCount,
    resolutionsTotal: sub.resolutionsTotal,
    resolutionsDone: sub.resolutionsImplemented,
    summaryFa: sub.keyResolutionsFa,
    sentToHealthCenter: true,
    inspectorReviewStatus: sub.inspectorReviewStatus,
    inspectorNote: sub.inspectorNote
  }));

  if (isActiveLiveCompany) {
    const liveMeetings = db.getCommitteeMeetings(enterprise.id);
    liveMeetings.forEach(m => {
      if (!committeeMeetings.some(cm => cm.meetingNumber === m.meetingNumber)) {
        const resTotal = m.actionItems?.length || 4;
        const resDone =
          m.actionItems?.filter(r => r.followupStatus === 'completed').length || 3;
        committeeMeetings.push({
          id: m.id,
          meetingNumber: m.meetingNumber,
          dateFa: m.meetingDate,
          attendeesCount: m.members?.length || 9,
          resolutionsTotal: resTotal,
          resolutionsDone: resDone,
          summaryFa:
            m.generalNotes ||
            m.actionItems?.[0]?.description ||
            'بررسی مصوبات ایمنی و بهداشت کار و پایش عوامل زیان‌آور محیط کار',
          sentToHealthCenter: false
        });
      }
    });
  }

  if (committeeMeetings.length === 0) {
    committeeMeetings.push({
      id: `${enterprise.id}_cm_seed`,
      meetingNumber: `${enterprise.committeeMeetingsHeld}/۱۴۰۵`,
      dateFa: '۱۴۰۵/۰۸/۰۶',
      attendeesCount: 9,
      resolutionsTotal: Math.max(3, Math.round(enterprise.committeeResolutionsTotal / 4)),
      resolutionsDone: Math.max(2, Math.round(enterprise.committeeResolutionsImplemented / 4)),
      summaryFa: 'پایش معاینات ادواری، بررسی نواقص عوامل زیان‌آور و پیگیری مصوبات ایمنی خطوط تولید.',
      sentToHealthCenter: false
    });
  }

  return {
    companyId: enterprise.id,
    harmfulFactors,
    totalMeasurementsDone,
    totalPermittedMeasurements,
    totalNonPermittedMeasurements,
    occupationalMedicine: {
      totalFilesCompleted: enterprise.periodicExamsCompleted,
      coveragePct: enterprise.periodicExamCoveragePct,
      examTypes: [
        { labelFa: 'ادواری سالانه', count: periodicOnly },
        { labelFa: 'بدو استخدام', count: preEmp },
        { labelFa: 'بازگشت به کار', count: returnToWork },
        { labelFa: 'تغییر شغل', count: jobChange },
        { labelFa: 'خروج از خدمت', count: exitExams }
      ],
      fitCount: enterprise.fitCount,
      conditionalCount: enterprise.fitWithRestrictionCount,
      unfitCount: enterprise.unfitOrReferralCount,
      outcomes,
      referrals
    },
    incidents,
    hardJobs: {
      totalPersonnel: hardJobsTotalPersonnel,
      approvedPersonnel: hardJobsApprovedPersonnel,
      items: hardJobItems
    },
    trainings: {
      totalCourses: trainingItems.length * 3,
      totalPersonHours,
      coveragePct: trainingCoveragePct,
      items: trainingItems
    },
    drills: {
      totalExecuted: totalDrillsExecuted,
      tabletopCount: enterprise.drillsTabletopQuarterDone,
      functionalCount: enterprise.drillsFunctionalHalfDone,
      fullScaleCount: enterprise.drillsFullScaleYearDone,
      readinessPct: enterprise.drillReadinessScorePct,
      reports: enterprise.drillReports
    },
    chemicals: {
      totalSdsCount,
      updatedSdsCount,
      hazardousCount: chemicalItems.filter(
        c => c.nfpaHealth >= 3 || c.nfpaFlammability >= 3 || c.nfpaInstability >= 2
      ).length,
      items: chemicalItems
    },
    committee: {
      meetingsHeld: Math.max(enterprise.committeeMeetingsHeld, committeeMeetings.length),
      targetMeetings: enterprise.committeeTargetMeetings,
      resolutionsTotal: enterprise.committeeResolutionsTotal,
      resolutionsImplemented: enterprise.committeeResolutionsImplemented,
      meetings: committeeMeetings
    }
  };
}

// ----------------------------------------------------------------------------
// 6. COUNTY-WIDE AGGREGATED EXECUTIVE SUMMARY (FOR SCHEMATIC LANDING DASHBOARD)
// ----------------------------------------------------------------------------

export interface CountyExecutiveAggregation {
  profilesByCompanyId: Record<string, CompanySupervisionProfile>;
  aggregatedFactors: {
    factorKey: HarmfulFactorKey;
    labelFa: string;
    totalDone: number;
    permittedCount: number;
    nonPermittedCount: number;
    permittedPct: number;
  }[];
  totalMeasurementsDone: number;
  totalPermittedMeasurements: number;
  totalNonPermittedMeasurements: number;
  overallPermittedPct: number;
  aggregatedMedical: {
    totalFilesCompleted: number;
    fitCount: number;
    conditionalCount: number;
    unfitCount: number;
    outcomes: { key: string; labelFa: string; count: number; pct: number }[];
  };
  totalIncidents: number;
  totalLti: number;
  totalCapasClosed: number;
  totalCapasOpen: number;
  totalHardJobPersonnel: number;
  totalTrainingCourses: number;
  totalTrainingPersonHours: number;
  totalDrillsExecuted: number;
  totalSdsCount: number;
  totalHazardousChemicals: number;
  totalCommitteeMeetings: number;
  inspectorInteractions: {
    totalInspections: number;
    totalNotices: number;
    openNotices: number;
    repliedNotices: number;
    totalTrainingsSent: number;
    completedTrainingsSent: number;
    totalCommitteeSubmissions: number;
    pendingCommitteeSubmissions: number;
  };
}

export function buildCountyExecutiveAggregation(
  snapshot: CountyDashboardSnapshot,
  notices: CountyInspectorNotice[],
  inspections: CountyInspectorInspection[],
  trainingDirectives: CountyInspectorTrainingDirective[],
  committeeSubmissions: CompanyCommitteeSubmission[]
): CountyExecutiveAggregation {
  const profilesByCompanyId: Record<string, CompanySupervisionProfile> = {};
  const factorAccumulator = new Map<
    HarmfulFactorKey,
    { labelFa: string; totalDone: number; permittedCount: number; nonPermittedCount: number }
  >();
  const outcomeAccumulator = new Map<string, { labelFa: string; count: number }>();

  let totalMeasurementsDone = 0;
  let totalPermittedMeasurements = 0;
  let totalNonPermittedMeasurements = 0;
  let totalFilesCompleted = 0;
  let fitCount = 0;
  let conditionalCount = 0;
  let unfitCount = 0;
  let totalCapasClosed = 0;
  let totalCapasOpen = 0;
  let totalHardJobPersonnel = 0;
  let totalTrainingCourses = 0;
  let totalTrainingPersonHours = 0;
  let totalDrillsExecuted = 0;
  let totalSdsCount = 0;
  let totalHazardousChemicals = 0;
  let totalCommitteeMeetings = 0;

  snapshot.enterprises.forEach(ent => {
    const prof = buildCompanySupervisionProfile(ent, committeeSubmissions);
    profilesByCompanyId[ent.id] = prof;

    totalMeasurementsDone += prof.totalMeasurementsDone;
    totalPermittedMeasurements += prof.totalPermittedMeasurements;
    totalNonPermittedMeasurements += prof.totalNonPermittedMeasurements;

    prof.harmfulFactors.forEach(f => {
      const prev = factorAccumulator.get(f.factorKey);
      if (prev) {
        prev.totalDone += f.totalDone;
        prev.permittedCount += f.permittedCount;
        prev.nonPermittedCount += f.nonPermittedCount;
      } else {
        factorAccumulator.set(f.factorKey, {
          labelFa: f.labelFa,
          totalDone: f.totalDone,
          permittedCount: f.permittedCount,
          nonPermittedCount: f.nonPermittedCount
        });
      }
    });

    totalFilesCompleted += prof.occupationalMedicine.totalFilesCompleted;
    fitCount += prof.occupationalMedicine.fitCount;
    conditionalCount += prof.occupationalMedicine.conditionalCount;
    unfitCount += prof.occupationalMedicine.unfitCount;

    prof.occupationalMedicine.outcomes.forEach(out => {
      const prev = outcomeAccumulator.get(out.key);
      if (prev) {
        prev.count += out.count;
      } else {
        outcomeAccumulator.set(out.key, { labelFa: out.labelFa, count: out.count });
      }
    });

    totalCapasClosed += ent.capaClosedCount;
    totalCapasOpen += ent.capaOpenCount;
    totalHardJobPersonnel += prof.hardJobs.totalPersonnel;
    totalTrainingCourses += prof.trainings.totalCourses;
    totalTrainingPersonHours += prof.trainings.totalPersonHours;
    totalDrillsExecuted += prof.drills.totalExecuted;
    totalSdsCount += prof.chemicals.totalSdsCount;
    totalHazardousChemicals += prof.chemicals.hazardousCount;
    totalCommitteeMeetings += prof.committee.meetingsHeld;
  });

  const aggregatedFactors = Array.from(factorAccumulator.entries()).map(([factorKey, v]) => ({
    factorKey,
    labelFa: v.labelFa,
    totalDone: v.totalDone,
    permittedCount: v.permittedCount,
    nonPermittedCount: v.nonPermittedCount,
    permittedPct: Math.round((v.permittedCount / Math.max(1, v.totalDone)) * 100)
  }));

  const aggregatedOutcomes = Array.from(outcomeAccumulator.entries()).map(([key, v]) => ({
    key,
    labelFa: v.labelFa,
    count: v.count,
    pct: Number(((v.count / Math.max(1, totalFilesCompleted)) * 100).toFixed(1))
  }));

  return {
    profilesByCompanyId,
    aggregatedFactors,
    totalMeasurementsDone,
    totalPermittedMeasurements,
    totalNonPermittedMeasurements,
    overallPermittedPct: Math.round(
      (totalPermittedMeasurements / Math.max(1, totalMeasurementsDone)) * 100
    ),
    aggregatedMedical: {
      totalFilesCompleted,
      fitCount,
      conditionalCount,
      unfitCount,
      outcomes: aggregatedOutcomes
    },
    totalIncidents: snapshot.totalIncidentsYear,
    totalLti: snapshot.totalLtiYear,
    totalCapasClosed,
    totalCapasOpen,
    totalHardJobPersonnel,
    totalTrainingCourses,
    totalTrainingPersonHours,
    totalDrillsExecuted,
    totalSdsCount,
    totalHazardousChemicals,
    totalCommitteeMeetings,
    inspectorInteractions: {
      totalInspections: inspections.length,
      totalNotices: notices.length,
      openNotices: notices.filter(n => n.capaStatus !== 'verified_closed').length,
      repliedNotices: notices.filter(n => Boolean(n.companyResponse?.trim())).length,
      totalTrainingsSent: trainingDirectives.length,
      completedTrainingsSent: trainingDirectives.filter(t => t.status === 'completed').length,
      totalCommitteeSubmissions: committeeSubmissions.length,
      pendingCommitteeSubmissions: committeeSubmissions.filter(
        c => c.inspectorReviewStatus === 'pending'
      ).length
    }
  };
}
