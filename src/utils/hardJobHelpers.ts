// ============================================================================
// Shared Helpers for Employee Tenure, Transfers & Hard/Hazardous Job Sync
// توابع محاسبه سوابق شغلی، جابه‌جایی‌های ترتیبی و اتصال زنده به عوامل زیان‌آور
// ============================================================================

import {
  Employee,
  HardJobDossier,
  HardJobRemovalStage,
  HazardMeasurement,
  InternalJobTransferItem
} from '../types';

export interface RemovalStageMeta {
  key: HardJobRemovalStage;
  stepNum: number;
  labelFa: string;
  shortLabelFa: string;
  descriptionFa: string;
  badgeClass: string;
}

export const HARD_JOB_STAGE_LIST: RemovalStageMeta[] = [
  {
    key: 'identified',
    stepNum: 1,
    labelFa: '۱. شناسایی عوامل زیان‌آور و تشکیل پرونده اولیه',
    shortLabelFa: 'تشکیل پرونده اولیه',
    descriptionFa: 'عوامل زیان‌آور از پایش بهداشت حرفه‌ای ثبت شده و پرونده شغل ایجاد گردیده است.',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200'
  },
  {
    key: 'engineering_controls',
    stepNum: 2,
    labelFa: '۲. اجرای اقدامات مهندسی و اصلاح محیط کار',
    shortLabelFa: 'اقدامات مهندسی',
    descriptionFa: 'در حال نصب تهویه، عایق‌کاری صوتی/حرارتی یا تغییر فرآیند جهت کاهش مواجهه زیر OEL.',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200'
  },
  {
    key: 're_measurement',
    stepNum: 3,
    labelFa: '۳. پایش مجدد آزمایشگاه معتمد و تکمیل مدارک',
    shortLabelFa: 'پایش مجدد و مدارک',
    descriptionFa: 'اندازه‌گیری تاییدی پس از اقدامات اصلاحی و جمع‌آوری مستندات برای رفع عنوان.',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200'
  },
  {
    key: 'technical_committee',
    stepNum: 4,
    labelFa: '۴. بررسی و تصویب در کمیته حفاظت فنی و بهداشت کار',
    shortLabelFa: 'کمیته حفاظت فنی',
    descriptionFa: 'ارزیابی مدارک و گزارش‌های آزمایشگاهی در کمیته داخلی ماده ۹۳ کارخانه.',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200'
  },
  {
    key: 'provincial_committee',
    stepNum: 5,
    labelFa: '۵. طرح در کمیته بدوی / تجدیدنظر استان',
    shortLabelFa: 'کمیته استانی',
    descriptionFa: 'ارسال پرونده به اداره کار و کمیته استانی جهت صدور رأی تایید یا رفع عنوان.',
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200'
  },
  {
    key: 'title_removed',
    stepNum: 6,
    labelFa: '۶. رفع کامل عنوان سخت و زیان‌آور (محیط ایمن‌شده)',
    shortLabelFa: 'رفع کامل عنوان',
    descriptionFa: 'با رفع کلیه عوامل زیان‌آور و تایید مستندات، عنوان سخت و زیان‌آور شغل برطرف شد.',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  {
    key: 'permanently_confirmed',
    stepNum: 7,
    labelFa: 'تایید نهایی مشمولیت سخت و زیان‌آور (گروه ب)',
    shortLabelFa: 'تثبیت مشمولیت (گروه ب)',
    descriptionFa: 'شغل ماهیتاً سخت و زیان‌آور تشخیص داده شده و مشمول بازنشستگی ۲۰ ساله است.',
    badgeClass: 'bg-slate-800 text-white border-slate-900'
  }
];

export function getStageMeta(stage: HardJobRemovalStage): RemovalStageMeta {
  return HARD_JOB_STAGE_LIST.find(s => s.key === stage) || HARD_JOB_STAGE_LIST[0];
}

/**
 * Normalizes Persian text tokens for matching departments/workshops with hazards
 */
function extractMeaningfulTokens(text: string): string[] {
  const stopWords = new Set([
    'واحد',
    'سالن',
    'قسمت',
    'خط',
    'کارخانه',
    'بخش',
    'اپراتور',
    'تکنسین',
    'کارشناس',
    'سرپرست',
    'ارشد',
    'عملیاتی',
    'شرکت',
    'مداوم',
    'ایستگاه',
    'با',
    'در',
    'و'
  ]);
  return text
    .replace(/[()\-ـ،.]/g, ' ')
    .split(/\s+/)
    .map(w => w.trim())
    .filter(w => w.length >= 2 && !stopWords.has(w));
}

/**
 * Matches occupational hazards from `mod-oh` (HazardMeasurement[]) that expose workers
 * in a specific HardJobDossier's workshop/unit/job.
 */
export function matchHazardsForJob(
  dossier: Pick<HardJobDossier, 'linkedHazardIds' | 'workshopName' | 'jobTitle'>,
  allHazards: HazardMeasurement[]
): HazardMeasurement[] {
  const linkedSet = new Set(dossier.linkedHazardIds || []);
  const contextTokens = extractMeaningfulTokens(`${dossier.workshopName} ${dossier.jobTitle}`);

  return allHazards.filter(h => {
    if (linkedSet.has(h.id)) return true;
    const hazText = `${h.workshopName} ${h.hazardNameFa} ${h.controlMeasure || ''}`;
    return contextTokens.some(tok => hazText.includes(tok));
  });
}

/**
 * Finds all employees working in (or previously transferred through) a specific HardJobDossier.
 */
export function getEmployeesForHardJob(
  dossier: HardJobDossier,
  allEmployees: Employee[]
): Employee[] {
  const assignedSet = new Set(dossier.assignedEmployeeIds || []);
  const jobTokens = extractMeaningfulTokens(dossier.jobTitle);
  const unitTokens = extractMeaningfulTokens(dossier.workshopName);

  return allEmployees.filter(emp => {
    if (assignedSet.has(emp.id)) return true;
    if (emp.linkedHardJobId === dossier.id) return true;

    const currentJobMatch =
      emp.jobTitle === dossier.jobTitle ||
      (jobTokens.length > 0 && jobTokens.filter(t => emp.jobTitle.includes(t)).length >= 2);
    if (currentJobMatch) return true;

    // Check internal transfer history if employee worked in this exact job title
    const workedInTitle = (emp.internalJobHistory || []).some(
      tr => tr.jobTitle === dossier.jobTitle || (jobTokens.length >= 2 && jobTokens.every(t => tr.jobTitle.includes(t)))
    );
    if (workedInTitle) return true;

    // If employee is hard-job confirmed and belongs to same department
    if (emp.isHardJobConfirmed && dossier.departmentId && emp.departmentId === dossier.departmentId) {
      return true;
    }

    if (
      emp.isHardJobConfirmed &&
      unitTokens.length > 0 &&
      unitTokens.some(tok => emp.departmentName.includes(tok))
    ) {
      return true;
    }

    return false;
  });
}

export interface EmployeeTenureStats {
  entryYearDisplay: string;
  companyYears: number;
  totalWorkYears: number;
  insuranceYears: number;
  serviceDurationYears: number;
  retirementTargetYears: number;
  remainingServiceYears: number;
  yearsInTargetHardJob: number;
  sortedInternalTransfers: InternalJobTransferItem[];
}

export function computeEmployeeTenureStats(
  emp: Employee,
  targetJobTitle?: string,
  targetWorkshopName?: string
): EmployeeTenureStats {
  const sortedInternalTransfers = [...(emp.internalJobHistory || [])].sort(
    (a, b) => a.orderIndex - b.orderIndex
  );

  const sumInternalYears = sortedInternalTransfers.reduce(
    (acc, tr) => acc + (Number(tr.durationYears) || 0),
    0
  );
  const sumExternalYears = (emp.externalJobHistory || []).reduce(
    (acc, ex) => acc + (Number(ex.durationYears) || 0),
    0
  );

  const companyYears =
    emp.companyExperienceYears !== undefined
      ? Number(emp.companyExperienceYears)
      : sumInternalYears > 0
      ? Number(sumInternalYears.toFixed(1))
      : 1;

  const totalWorkYears =
    emp.totalWorkExperienceYears !== undefined
      ? Number(emp.totalWorkExperienceYears)
      : Number((companyYears + sumExternalYears).toFixed(1));

  const insuranceYears =
    emp.insuranceYears !== undefined ? Number(emp.insuranceYears) : totalWorkYears;

  const serviceDurationYears =
    emp.serviceDurationYears !== undefined ? Number(emp.serviceDurationYears) : totalWorkYears;

  const retirementTargetYears =
    emp.retirementTargetYears !== undefined
      ? Number(emp.retirementTargetYears)
      : emp.isHardJobConfirmed
      ? 20
      : 30;

  const remainingServiceYears = Math.max(
    0,
    Number((retirementTargetYears - serviceDurationYears).toFixed(1))
  );

  let yearsInTargetHardJob = companyYears;
  if (sortedInternalTransfers.length > 0) {
    if (targetJobTitle || targetWorkshopName) {
      const titleTokens = extractMeaningfulTokens(targetJobTitle || '');
      const unitTokens = extractMeaningfulTokens(targetWorkshopName || '');
      const matched = sortedInternalTransfers.filter(tr => {
        if (targetJobTitle && tr.jobTitle === targetJobTitle) return true;
        if (titleTokens.length > 0 && titleTokens.some(t => tr.jobTitle.includes(t))) return true;
        if (unitTokens.length > 0 && unitTokens.some(t => tr.departmentName.includes(t))) return true;
        return false;
      });
      if (matched.length > 0) {
        yearsInTargetHardJob = Number(
          matched.reduce((acc, m) => acc + (Number(m.durationYears) || 0), 0).toFixed(1)
        );
      }
    } else {
      const hardRows = sortedInternalTransfers.filter(tr => tr.isHardJobRole);
      if (hardRows.length > 0) {
        yearsInTargetHardJob = Number(
          hardRows.reduce((acc, m) => acc + (Number(m.durationYears) || 0), 0).toFixed(1)
        );
      }
    }
  }

  return {
    entryYearDisplay: emp.entryYearShamsi || emp.hireDate?.slice(0, 4) || '—',
    companyYears,
    totalWorkYears,
    insuranceYears,
    serviceDurationYears,
    retirementTargetYears,
    remainingServiceYears,
    yearsInTargetHardJob,
    sortedInternalTransfers
  };
}
