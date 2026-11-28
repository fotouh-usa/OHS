// ============================================================================
// FMEA Domain Engine: RPN Calculation, Dynamic Risk Leveling, Independent Alerts,
// 13-Rule Validator, Duplicate Detector, 7-Level Hierarchy Suggestion Engine,
// Live 8-Module Linker, Direct CAPA Converter, Revision Triggers & Excel Export
// موتور هوشمند ارزیابی ریسک به روش FMEA
// ============================================================================

import {
  CAPAItem,
  FMEAAssessment,
  FMEAAssessmentStatus,
  FMEAAssessmentType,
  FMEAConfig,
  FMEAControlHierarchyType,
  FMEAControlSuggestion,
  FMEALinkedRecord,
  FMEALinkedRecordType,
  FMEARevisionTriggerType,
  FMEARiskLevelKey,
  FMEARow,
  FMEARpnRiskLevelConfig,
  FMEAWorkflowStage,
  UserProfile
} from '../types';
import { db } from './storage';

// ----------------------------------------------------------------------------
// 1. LABELS & TAXONOMIES (Persian + English Indicators)
// ----------------------------------------------------------------------------

export const FMEA_ASSESSMENT_TYPE_LABELS: Record<FMEAAssessmentType, string> = {
  process: 'فرایند',
  job_activity: 'فعالیت شغلی',
  equipment_machine: 'دستگاه یا ماشین‌آلات',
  product: 'محصول',
  chemical_material: 'ماده یا مواد شیمیایی',
  project: 'پروژه',
  org_unit: 'واحد سازمانی',
  incident_nearmiss: 'حادثه یا شبه‌حادثه',
  work_permit: 'مجوز کار',
  other: 'سایر موارد'
};

export const FMEA_STATUS_LABELS: Record<FMEAAssessmentStatus, string> = {
  draft: 'پیش‌نویس',
  under_review: 'در حال بررسی',
  approved: 'تأییدشده',
  corrective_action_in_progress: 'در حال اقدام اصلاحی',
  completed: 'تکمیل‌شده',
  archived: 'بایگانی‌شده'
};

export const FMEA_ACTION_STATUS_LABELS: Record<FMEARow['actionStatus'], string> = {
  not_defined: 'بدون اقدام',
  open: 'باز',
  in_progress: 'در حال اجرا',
  evidence_submitted: 'ثبت شواهد اجرا',
  verified_closed: 'تأیید اثربخشی و بسته‌شده',
  overdue: 'عقب‌افتاده',
  cancelled: 'لغوشده'
};

export const FMEA_CONTROL_HIERARCHY: {
  key: FMEAControlHierarchyType;
  rank: number;
  labelFa: string;
  shortFa: string;
  impactHint: string;
}[] = [
  { key: 'elimination', rank: 1, labelFa: '۱. حذف خطر', shortFa: 'حذف خطر', impactHint: 'بیشترین کاهش در S و O' },
  { key: 'substitution', rank: 2, labelFa: '۲. جایگزینی', shortFa: 'جایگزینی', impactHint: 'کاهش مستقیم شدت پیامد و وقوع' },
  { key: 'engineering', rank: 3, labelFa: '۳. کنترل مهندسی', shortFa: 'کنترل مهندسی', impactHint: 'کاهش پایدار وقوع (O) و کشف (D)' },
  { key: 'technical_protective', rank: 4, labelFa: '۴. کنترل‌های فنی و حفاظتی', shortFa: 'فنی و حفاظتی', impactHint: 'بهبود جدی قابلیت کشف (D) و مهار' },
  { key: 'administrative', rank: 5, labelFa: '۵. کنترل اداری', shortFa: 'کنترل اداری', impactHint: 'کاهش متوسط احتمال وقوع (O)' },
  { key: 'training_instruction', rank: 6, labelFa: '۶. آموزش و دستورالعمل', shortFa: 'آموزش و دستورالعمل', impactHint: 'کاهش خطای انسانی (وابسته به اجرا)' },
  { key: 'ppe', rank: 7, labelFa: '۷. تجهیزات حفاظت فردی', shortFa: 'تجهیزات حفاظت فردی (PPE)', impactHint: 'آخرین لایه دفاعی — کاهش جزئی شدت' }
];

export const FMEA_WORKFLOW_STEPS: {
  key: FMEAWorkflowStage;
  order: number;
  labelFa: string;
  shortFa: string;
}[] = [
  { key: 'created', order: 1, labelFa: '۱. ایجاد ارزیابی', shortFa: 'ایجاد' },
  { key: 'steps_defined', order: 2, labelFa: '۲. ثبت فرایند و مراحل', shortFa: 'مراحل کار' },
  { key: 'failure_modes_identified', order: 3, labelFa: '۳. شناسایی حالت‌های شکست', shortFa: 'حالت شکست' },
  { key: 'initial_scoring_done', order: 4, labelFa: '۴. امتیازدهی اولیه', shortFa: 'امتیازدهی' },
  { key: 'hse_review', order: 5, labelFa: '۵. بررسی سرپرست / کارشناس HSE', shortFa: 'بررسی HSE' },
  { key: 'assessment_approved', order: 6, labelFa: '۶. تأیید ارزیابی', shortFa: 'تأیید' },
  { key: 'capa_created', order: 7, labelFa: '۷. ایجاد اقدامات اصلاحی', shortFa: 'ایجاد CAPA' },
  { key: 'actions_tracking', order: 8, labelFa: '۸. پیگیری اقدامات', shortFa: 'پیگیری' },
  { key: 'evidence_recorded', order: 9, labelFa: '۹. ثبت شواهد اجرا', shortFa: 'شواهد اجرا' },
  { key: 're_evaluation', order: 10, labelFa: '۱۰. ارزیابی مجدد', shortFa: 'ارزیابی مجدد' },
  { key: 'effectiveness_verified', order: 11, labelFa: '۱۱. تأیید اثربخشی', shortFa: 'تأیید اثربخشی' },
  { key: 'closed_or_reopened', order: 12, labelFa: '۱۲. بستن یا بازگشایی ارزیابی', shortFa: 'بستن/بازگشایی' }
];

export const FMEA_LINK_TYPE_LABELS: Record<FMEALinkedRecordType, { labelFa: string; moduleKey: string }> = {
  incident: { labelFa: 'حادثه یا شبه‌حادثه', moduleKey: 'mod-inc' },
  inspection: { labelFa: 'چک‌لیست بازرسی', moduleKey: 'mod-ins' },
  nonconformity: { labelFa: 'عدم انطباق', moduleKey: 'mod-ins' },
  capa: { labelFa: 'اقدام اصلاحی (CAPA)', moduleKey: 'mod-capa' },
  permit: { labelFa: 'مجوز کار (PTW)', moduleKey: 'mod-ptw' },
  equipment: { labelFa: 'تجهیز / ماشین‌آلات', moduleKey: 'mod-equip' },
  chemical: { labelFa: 'ماده شیمیایی (SDS)', moduleKey: 'mod-chem' },
  job_activity: { labelFa: 'فعالیت شغلی / ریسک', moduleKey: 'mod-risk' },
  project: { labelFa: 'پروژه / تغییر', moduleKey: 'mod-moc' },
  document: { labelFa: 'سند یا دستورالعمل', moduleKey: 'mod-doc' },
  hazard: { labelFa: 'عامل زیان‌آور شغلی', moduleKey: 'mod-oh' },
  training: { labelFa: 'آموزش و صلاحیت', moduleKey: 'mod-trn' }
};

export const FMEA_REVISION_TRIGGER_LABELS: Record<FMEARevisionTriggerType, string> = {
  new_incident: 'وقوع حادثه یا شبه‌حادثه جدید',
  process_change: 'تغییر فرایند',
  equipment_change: 'تغییر تجهیز یا ماشین‌آلات',
  material_chemical_change: 'تغییر مواد اولیه یا مواد شیمیایی',
  work_method_change: 'تغییر روش کار',
  org_workforce_change: 'تغییر نیروی انسانی یا سازمان',
  new_activity: 'ایجاد فعالیت جدید',
  legal_change: 'تغییر الزامات قانونی',
  control_ineffective: 'ناکارآمد بودن کنترل موجود',
  rpn_increased: 'افزایش عدد RPN',
  recurring_nonconformity: 'ثبت عدم انطباق تکراری',
  overhaul_project: 'انجام پروژه یا تعمیرات اساسی',
  scheduled_review: 'بازنگری دوره‌ای زمان‌بندی‌شده'
};

// ----------------------------------------------------------------------------
// 2. RBAC PERMISSIONS
// ----------------------------------------------------------------------------

export interface FMEAPermissions {
  canView: boolean;
  canCreateEdit: boolean;
  canHseReview: boolean;
  canFinalApprove: boolean;
  canManagementApproveCritical: boolean;
  canConfigureScales: boolean;
  canDeleteApproved: boolean;
  canCreateCapa: boolean;
  roleSummaryFa: string;
}

export function getFmeaPermissions(user: UserProfile): FMEAPermissions {
  const r = user.role;
  const isAdmin = r === 'system_admin';
  const isExecutive = isAdmin || r === 'ceo' || r === 'plant_manager' || r === 'hse_manager';
  const isHse = isExecutive || r === 'hse_expert' || r === 'oh_engineer' || r === 'inspector';
  const isReadOnly = r === 'county_officer' || r === 'measuring_company';

  return {
    canView: true,
    canCreateEdit: !isReadOnly,
    canHseReview: isHse || r === 'unit_supervisor',
    canFinalApprove: isExecutive || r === 'oh_engineer',
    canManagementApproveCritical: isExecutive,
    canConfigureScales: isAdmin || r === 'hse_manager',
    canDeleteApproved: isAdmin || r === 'ceo' || r === 'hse_manager',
    canCreateCapa: !isReadOnly,
    roleSummaryFa: isAdmin || r === 'hse_manager'
      ? 'دسترسی کامل ارزیابی، تأیید ریسک بحرانی، تنظیم مقیاس‌ها و حذف مصوب'
      : isExecutive
      ? 'دسترسی کامل بررسی، تأیید مدیریتی ریسک‌های بحرانی و بازگشایی'
      : isHse
      ? 'ایجاد، امتیازدهی، بررسی فنی HSE، تبدیل به CAPA و راستی‌آزمایی'
      : !isReadOnly
      ? 'مشارکت در ثبت مراحل، اجرای اقدام و ثبت شواهد'
      : 'مشاهده و گزارش‌گیری (فقط خواندنی)'
  };
}

// ----------------------------------------------------------------------------
// 3. RPN CALCULATION & CONFIGURABLE RISK LEVELING + INDEPENDENT ALERTS
// ----------------------------------------------------------------------------

export function isValidFmeaScore(val: number | null | undefined): val is number {
  return typeof val === 'number' && Number.isInteger(val) && val >= 1 && val <= 10;
}

/**
 * RPN = Severity × Occurrence × Detection (Strictly 1..1000).
 * Returns null if ANY of S, O, or D is missing or outside 1..10.
 */
export function calculateRpn(
  s: number | null | undefined,
  o: number | null | undefined,
  d: number | null | undefined
): number | null {
  if (!isValidFmeaScore(s) || !isValidFmeaScore(o) || !isValidFmeaScore(d)) {
    return null;
  }
  return s * o * d;
}

export function getRpnRiskLevel(
  rpn: number | null | undefined,
  config: FMEAConfig
): FMEARpnRiskLevelConfig | null {
  if (typeof rpn !== 'number' || Number.isNaN(rpn) || rpn < 1) return null;
  const sorted = [...config.rpnLevels].sort((a, b) => a.minRpn - b.minRpn);
  const found = sorted.find(lvl => rpn >= lvl.minRpn && rpn <= lvl.maxRpn);
  if (found) return found;
  return sorted[sorted.length - 1] || null;
}

export function getRiskColorClasses(color?: FMEARpnRiskLevelConfig['color'] | null): {
  bgText: string;
  border: string;
  solidBg: string;
  dotBg: string;
} {
  switch (color) {
    case 'red':
      return {
        bgText: 'bg-rose-50 text-rose-800',
        border: 'border-rose-300',
        solidBg: 'bg-rose-600 text-white',
        dotBg: 'bg-rose-600'
      };
    case 'orange':
      return {
        bgText: 'bg-orange-50 text-orange-800',
        border: 'border-orange-300',
        solidBg: 'bg-orange-500 text-white',
        dotBg: 'bg-orange-500'
      };
    case 'yellow':
      return {
        bgText: 'bg-amber-50 text-amber-900',
        border: 'border-amber-300',
        solidBg: 'bg-amber-400 text-slate-900',
        dotBg: 'bg-amber-400'
      };
    case 'green':
      return {
        bgText: 'bg-emerald-50 text-emerald-800',
        border: 'border-emerald-300',
        solidBg: 'bg-emerald-600 text-white',
        dotBg: 'bg-emerald-600'
      };
    default:
      return {
        bgText: 'bg-slate-100 text-slate-600',
        border: 'border-slate-300',
        solidBg: 'bg-slate-400 text-white',
        dotBg: 'bg-slate-400'
      };
  }
}

export interface FMEARowEvaluation {
  initialRpn: number | null;
  initialLevel: FMEARpnRiskLevelConfig | null;
  residualRpn: number | null;
  residualLevel: FMEARpnRiskLevelConfig | null;
  rpnReduction: number | null; // positive = reduced, negative = increased
  rpnReductionPct: number | null;
  highSeverityAlert: boolean; // Severity >= 9 even if RPN is low!
  weakDetectionAlert: boolean; // Detection >= 8
  requiresManagementApproval: boolean;
  isActionOverdue: boolean;
  hasMissingRequiredAction: boolean;
}

export function isIsoDatePast(dateStr?: string): boolean {
  if (!dateStr) return false;
  const t = dateStr.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const today = new Date().toISOString().substring(0, 10);
  return t < today;
}

export function evaluateFmeaRowRisk(row: FMEARow, config: FMEAConfig): FMEARowEvaluation {
  const initialRpn = calculateRpn(row.initialSeverity, row.initialOccurrence, row.initialDetection);
  const initialLevel = getRpnRiskLevel(initialRpn, config);
  const residualRpn = calculateRpn(row.residualSeverity, row.residualOccurrence, row.residualDetection);
  const residualLevel = getRpnRiskLevel(residualRpn, config);

  const rpnReduction =
    initialRpn !== null && residualRpn !== null ? initialRpn - residualRpn : null;
  const rpnReductionPct =
    initialRpn !== null && initialRpn > 0 && rpnReduction !== null
      ? Number(((rpnReduction / initialRpn) * 100).toFixed(1))
      : null;

  const highSeverityAlert =
    isValidFmeaScore(row.initialSeverity) && row.initialSeverity >= (config.highSeverityThreshold || 9);
  const weakDetectionAlert =
    isValidFmeaScore(row.initialDetection) && row.initialDetection >= (config.weakDetectionThreshold || 8);

  const requiresManagementApproval = Boolean(
    initialLevel?.requiresManagementApproval || highSeverityAlert
  );

  const isActionOverdue =
    row.actionStatus !== 'verified_closed' &&
    row.actionStatus !== 'cancelled' &&
    Boolean(row.actionDueDate) &&
    isIsoDatePast(row.actionDueDate);

  const hasMissingRequiredAction =
    (initialLevel?.key === 'critical' || initialLevel?.key === 'high' || highSeverityAlert) &&
    (!row.recommendedAction.trim() || row.actionStatus === 'not_defined');

  return {
    initialRpn,
    initialLevel,
    residualRpn,
    residualLevel,
    rpnReduction,
    rpnReductionPct,
    highSeverityAlert,
    weakDetectionAlert,
    requiresManagementApproval,
    isActionOverdue,
    hasMissingRequiredAction
  };
}

// ----------------------------------------------------------------------------
// 4. SECTION 13: 13-RULE VALIDATION & DUPLICATE FAILURE MODE DETECTOR
// ----------------------------------------------------------------------------

export interface FMEAValidationResult {
  errors: string[];
  warnings: string[];
  similarFailureModes: { assessmentNumber: string; rowNumber: number; failureMode: string }[];
}

function normalizePersianTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 3);
}

export function findSimilarFailureModes(
  failureMode: string,
  currentRowId: string,
  currentAssessmentId: string,
  allAssessments: FMEAAssessment[]
): { assessmentNumber: string; rowNumber: number; failureMode: string }[] {
  const targetTokens = normalizePersianTokens(failureMode);
  if (targetTokens.length < 2) return [];

  const targetSet = new Set(targetTokens);
  const matches: { assessmentNumber: string; rowNumber: number; failureMode: string }[] = [];

  for (const a of allAssessments) {
    for (const r of a.rows) {
      if (a.id === currentAssessmentId && r.id === currentRowId) continue;
      if (!r.failureMode.trim()) continue;
      const tokens = normalizePersianTokens(r.failureMode);
      if (tokens.length === 0) continue;
      let shared = 0;
      for (const tk of tokens) {
        if (targetSet.has(tk)) shared++;
      }
      const overlap = shared / Math.min(targetSet.size, new Set(tokens).size);
      if (overlap >= 0.55) {
        matches.push({
          assessmentNumber: a.assessmentNumber,
          rowNumber: r.rowNumber,
          failureMode: r.failureMode
        });
      }
    }
  }
  return matches.slice(0, 4);
}

export function validateFmeaRow(
  row: FMEARow,
  previousRow: FMEARow | null,
  scoreChangeReason: string,
  config: FMEAConfig,
  assessmentId: string,
  allAssessments: FMEAAssessment[]
): FMEAValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Rule 1 & 2: Cause or Effect without Failure Mode is forbidden
  if (!row.failureMode.trim()) {
    if (row.potentialCause.trim()) {
      errors.push('ثبت «علت بالقوه خطا» بدون ثبت «حالت بالقوه شکست» مجاز نیست.');
    }
    if (row.potentialEffect.trim()) {
      errors.push('ثبت «اثر یا پیامد بالقوه خطا» بدون ثبت «حالت بالقوه شکست» مجاز نیست.');
    }
    errors.push('وارد کردن «حالت بالقوه شکست یا خطا» الزامی است.');
  }

  // Rule 3: Scores outside 1..10 forbidden
  const checkScore = (val: number | null, label: string) => {
    if (val !== null && (!Number.isInteger(val) || val < 1 || val > 10)) {
      errors.push(`مقدار «${label}» باید عدد صحیح بین ۱ تا ۱۰ باشد.`);
    }
  };
  checkScore(row.initialSeverity, 'شدت پیامد اولیه (Severity)');
  checkScore(row.initialOccurrence, 'احتمال وقوع اولیه (Occurrence)');
  checkScore(row.initialDetection, 'قابلیت کشف اولیه (Detection)');
  checkScore(row.residualSeverity, 'شدت پیامد پس از اقدام');
  checkScore(row.residualOccurrence, 'احتمال وقوع پس از اقدام');
  checkScore(row.residualDetection, 'قابلیت کشف پس از اقدام');

  // Rule 4: Partial S/O/D warning
  const initialCount = [row.initialSeverity, row.initialOccurrence, row.initialDetection].filter(
    v => v !== null
  ).length;
  if (initialCount > 0 && initialCount < 3) {
    warnings.push('تا زمانی که هر سه شاخص S، O و D تکمیل نشوند، عدد RPN محاسبه نمی‌شود.');
  }

  const evalRes = evaluateFmeaRowRisk(row, config);

  // Rule 5: Critical risk mandates corrective action
  if (evalRes.initialLevel?.key === 'critical') {
    if (!row.recommendedAction.trim()) {
      errors.push('برای ریسک «بحرانی»، تعریف اقدام اصلاحی یا کنترلی پیشنهادی الزامی است.');
    }
    if (!row.actionOwner.trim() || !row.actionDueDate.trim()) {
      errors.push('برای ریسک «بحرانی»، تعیین مسئول اقدام و مهلت انجام الزامی است.');
    }
  }

  // Rule 6: High risk mandates owner and due date
  if (evalRes.initialLevel?.key === 'high') {
    if (!row.actionOwner.trim() || !row.actionDueDate.trim()) {
      errors.push('برای ریسک «زیاد»، تعیین «مسئول اقدام» و «مهلت انجام» الزامی است.');
    }
  }

  // Rule 7: Closing action without execution evidence forbidden
  if (
    (row.actionStatus === 'evidence_submitted' || row.actionStatus === 'verified_closed') &&
    !row.executionEvidence.trim() &&
    (!row.evidenceAttachments || row.evidenceAttachments.length === 0)
  ) {
    errors.push('بستن اقدام یا ثبت وضعیت «اجراشده» بدون ثبت شواهد اجرا مجاز نیست.');
  }

  // Rule 8: Closing action/CAPA without effectiveness verification forbidden
  if (row.actionStatus === 'verified_closed' && !row.effectivenessVerified) {
    errors.push('بستن نهایی اقدام اصلاحی بدون تأیید ارزیابی اثربخشی مجاز نیست.');
  }
  if (row.linkedCapaId && row.actionStatus === 'verified_closed') {
    const capa = db.getCAPAs().find(c => c.id === row.linkedCapaId);
    if (capa && capa.status === 'closed' && (!capa.effectivenessResult || capa.effectivenessResult === 'pending')) {
      errors.push('اقدام اصلاحی متصل (CAPA) بدون ارزیابی اثربخشی بسته شده و نیازمند راستی‌آزمایی است.');
    }
  }

  // Rule 9: Residual scores without executed control action forbidden
  const hasAnyResidual =
    row.residualSeverity !== null ||
    row.residualOccurrence !== null ||
    row.residualDetection !== null;
  if (hasAnyResidual) {
    const actionExecuted =
      row.actionStatus === 'evidence_submitted' ||
      row.actionStatus === 'verified_closed' ||
      (Boolean(row.executionEvidence.trim()) && Boolean(row.executionDate.trim()));
    if (!actionExecuted) {
      errors.push('ثبت امتیازهای ریسک باقیمانده (پس از اقدام) قبل از اجرای اقدام کنترلی و ثبت شواهد مجاز نیست.');
    }
  }

  // Rule 10: Modifying existing scores requires a change reason
  if (previousRow) {
    const initialChanged =
      previousRow.initialSeverity !== null &&
      (previousRow.initialSeverity !== row.initialSeverity ||
        previousRow.initialOccurrence !== row.initialOccurrence ||
        previousRow.initialDetection !== row.initialDetection);
    const residualChanged =
      previousRow.residualSeverity !== null &&
      (previousRow.residualSeverity !== row.residualSeverity ||
        previousRow.residualOccurrence !== row.residualOccurrence ||
        previousRow.residualDetection !== row.residualDetection);

    if ((initialChanged || residualChanged) && !scoreChangeReason.trim()) {
      errors.push('برای تغییر امتیازهای قبلی S، O یا D، وارد کردن «علت تغییر امتیاز» جهت ثبت در تاریخچه الزامی است.');
    }
  }

  // Independent high severity & weak detection advisories
  if (evalRes.highSeverityAlert) {
    warnings.push(
      `هشدار شدت بالا (Severity = ${row.initialSeverity}): حتی در صورت پایین بودن RPN، این ریسک نیازمند بررسی ویژه و تأیید مدیر HSE / مدیر واحد است.`
    );
  }
  if (evalRes.weakDetectionAlert) {
    warnings.push(
      `هشدار قابلیت کشف ضعیف (Detection = ${row.initialDetection}): کنترل‌های کشف‌کننده موجود ناکافی است و باید بازنگری شوند.`
    );
  }
  if (evalRes.rpnReduction !== null && evalRes.rpnReduction < 0) {
    warnings.push(
      `هشدار افزایش RPN: عدد RPN پس از اقدام (${evalRes.residualRpn}) از RPN اولیه (${evalRes.initialRpn}) بیشتر شده است و نیازمند بازنگری فوری است.`
    );
  }

  // Rule 13: Similar/duplicate failure modes warning
  const similarFailureModes = findSimilarFailureModes(
    row.failureMode,
    row.id,
    assessmentId,
    allAssessments
  );
  if (similarFailureModes.length > 0) {
    warnings.push(
      `هشدار تشابه حالت شکست: ${similarFailureModes.length} مورد مشابه در سامانه شناسایی شد (${similarFailureModes
        .map(m => `${m.assessmentNumber} ردیف ${m.rowNumber}`)
        .join('، ')}).`
    );
  }

  return { errors, warnings, similarFailureModes };
}

// ----------------------------------------------------------------------------
// 5. SECTION 9: NON-COERCIVE ASSISTIVE CONTROL SUGGESTION ENGINE (7-LEVEL HIERARCHY)
// ----------------------------------------------------------------------------

export function generateFmeaControlSuggestions(
  row: FMEARow,
  assessment: FMEAAssessment,
  config: FMEAConfig
): FMEAControlSuggestion[] {
  const evalRes = evaluateFmeaRowRisk(row, config);
  const textBlob = `${row.failureMode} ${row.potentialCause} ${row.potentialEffect} ${row.componentOrProcess} ${assessment.processName} ${assessment.activityOrEquipmentName}`.toLowerCase();
  const suggestions: FMEAControlSuggestion[] = [];

  const riskPriority: FMEAControlSuggestion['priority'] =
    evalRes.initialLevel?.key === 'critical' || evalRes.highSeverityAlert
      ? 'critical'
      : evalRes.initialLevel?.key === 'high'
      ? 'high'
      : evalRes.initialLevel?.key === 'medium'
      ? 'medium'
      : 'low';

  const defaultOwner = assessment.processOwnerName || 'سرپرست واحد اجرایی / تعمیرات';
  const defaultDays = evalRes.initialLevel?.allowedDaysForAction || 30;

  // 1. Check similar historical incidents or CAPAs in system
  const relatedIncidents = db.getIncidents().filter(inc => {
    const incText = `${inc.title} ${inc.description} ${inc.location}`.toLowerCase();
    return normalizePersianTokens(row.failureMode).some(tk => incText.includes(tk));
  });
  const relatedCapas = db.getCAPAs().filter(c => {
    const cText = `${c.title} ${c.description}`.toLowerCase();
    return normalizePersianTokens(row.failureMode).some(tk => cText.includes(tk));
  });

  if (relatedCapas.length > 0) {
    const ref = relatedCapas[0];
    suggestions.push({
      id: `sug_capa_${ref.id}`,
      description: `الگوبرداری از اقدام اصلاحی ثبت‌شده (${ref.code}): ${ref.approvedFinalAction || ref.description}`,
      rationale: `پیش‌تر برای عدم انطباق مشابه «${ref.title}» در سامانه این اقدام ثبت و پیگیری شده است.`,
      controlType: 'engineering',
      priority: riskPriority,
      suggestedOwner: ref.assignedToName || defaultOwner,
      suggestedDeadlineDays: Math.min(defaultDays, 21),
      expectedImpactSummary: 'کاهش مورد انتظار: O به میزان ۲ تا ۳ نمره و D به میزان ۲ نمره',
      expectedDeltaS: 0,
      expectedDeltaO: -2,
      expectedDeltaD: -2,
      limitationWarning: 'نیازمند تطبیق با شرایط فنی تجهیز فعلی و تأیید مهندسی واحد است.',
      sourceBasis: `سوابق CAPA سیستم (${ref.code})`
    });
  }

  // 2. Domain-specific Elimination / Substitution / Engineering controls
  if (/نشت|گاز|حلال|شیمیایی|بخار|بنزن|اسید|آتش|حریق|انفجار/.test(textBlob)) {
    suggestions.push({
      id: 'sug_chem_sub',
      description: 'جایگزینی ماده شیمیایی پرخطر با ترکیب کم‌خطرتر یا اجرای سیستم انتقال کاملاً بسته (Closed-Loop)',
      rationale: 'بر اساس سلسله‌مراتب کنترل‌ها، جایگزینی و مهار در منبع، شدت پیامد (S) و احتمال مواجهه (O) را به‌طور بنیادی کاهش می‌دهد.',
      controlType: 'substitution',
      priority: 'critical',
      suggestedOwner: 'مدیر فنی و مهندسی فرآیند',
      suggestedDeadlineDays: Math.min(defaultDays, 30),
      expectedImpactSummary: 'کاهش مورد انتظار: S به میزان ۲ نمره، O به میزان ۳ نمره',
      expectedDeltaS: -2,
      expectedDeltaO: -3,
      expectedDeltaD: -1,
      limitationWarning: 'مستلزم بررسی امکان‌پذیری فرآیندی و مدیریت تغییر (MOC) پیش از اجراست.',
      sourceBasis: 'سلسله‌مراتب کنترل‌ها (سطح ۲ — جایگزینی) + ماهیت خطر شیمیایی/حریق'
    });
    suggestions.push({
      id: 'sug_chem_det',
      description: 'نصب دتکتور ثابت گاز/بخار کالیبره متصل به سیستم قطع اضطراری (ESD) و آژیر هشدار موضعی',
      rationale: 'با توجه به ناتوانی کنترل‌های چشمی در کشف نشت اولیه، پایش پیوسته خودکار نمره Detection را به‌شدت کاهش می‌دهد.',
      controlType: 'technical_protective',
      priority: riskPriority,
      suggestedOwner: 'واحد ابزار دقیق و ایمنی فرآیند',
      suggestedDeadlineDays: Math.min(defaultDays, 14),
      expectedImpactSummary: 'کاهش مورد انتظار: D به میزان ۴ تا ۵ نمره (تبدیل به کشف خودکار)',
      expectedDeltaS: 0,
      expectedDeltaO: -1,
      expectedDeltaD: -4,
      limitationWarning: 'نیازمند برنامه کالیبراسیون دوره‌ای سه‌ماهه و تست لوپ منظم است.',
      sourceBasis: 'تحلیل ضعف قابلیت کشف و کنترل‌های فنی/حفاظتی'
    });
  } else if (/مذاب|حرارت|کوره|رطوبت|قراضه|سوختگی/.test(textBlob)) {
    suggestions.push({
      id: 'sug_melt_eng',
      description: 'ایجاد پیش‌گرم اجباری و انبار مسقف + نصب سپر حفاظتی/بازوی مکانیزه جهت حذف حضور مستقیم نفر در شعاع خطر',
      rationale: 'حذف حضور انسانی در منطقه پاشش و حذف رطوبت از منبع، هم احتمال وقوع انفجار بخار و هم شدت آسیب را کاهش می‌دهد.',
      controlType: 'engineering',
      priority: 'critical',
      suggestedOwner: defaultOwner,
      suggestedDeadlineDays: Math.min(defaultDays, 21),
      expectedImpactSummary: 'کاهش مورد انتظار: S به میزان ۱ تا ۲ نمره، O به میزان ۳ نمره',
      expectedDeltaS: -1,
      expectedDeltaO: -3,
      expectedDeltaD: -2,
      limitationWarning: 'دارای هزینه سرمایه‌ای و زمان توقف برنامه‌ریزی‌شده جهت نصب است.',
      sourceBasis: 'استاندارد ایمنی صنایع ذوب و سلسله‌مراتب کنترل مهندسی'
    });
  } else if (/فشار|هیدرولیک|برق|جرثقیل|غلطک|سقوط|گیر|ترمز|لوتو|loto/.test(textBlob)) {
    suggestions.push({
      id: 'sug_mech_eng',
      description: 'نصب اینترلاک ایمنی (Fail-Safe)، شیر تخلیه خودکار فشار یا پرده نوری/میکروسوئیچ دوگانه با قطع سخت‌افزاری',
      rationale: 'کنترل‌های خطاناپذیر مکانیکی/برقی وابستگی به خطای انسانی را حذف کرده و احتمال وقوع و کشف را هم‌زمان بهبود می‌دهند.',
      controlType: 'engineering',
      priority: riskPriority,
      suggestedOwner: 'سرپرست تعمیرات مکانیک و برق',
      suggestedDeadlineDays: Math.min(defaultDays, 14),
      expectedImpactSummary: 'کاهش مورد انتظار: O به میزان ۳ نمره و D به میزان ۳ تا ۴ نمره',
      expectedDeltaS: 0,
      expectedDeltaO: -3,
      expectedDeltaD: -3,
      limitationWarning: 'نباید توسط اپراتور قابل Bypass باشد و نیازمند تست عملکرد ماهانه است.',
      sourceBasis: 'اصول ایمنی ماشین‌آلات (ISO 12100) و کنترل انرژی (LOTO)'
    });
  } else {
    suggestions.push({
      id: 'sug_gen_elim',
      description: `بازطراحی مرحله «${row.stepName || assessment.processName}» جهت حذف منبع خطر یا مکانیزه‌سازی بخش پرخطر`,
      rationale: 'بالاترین سطح اثربخشی در سلسله‌مراتب کنترل‌ها، حذف خطر از طراحی فرایند است.',
      controlType: 'elimination',
      priority: riskPriority,
      suggestedOwner: 'واحد مهندسی و سرپرست فرایند',
      suggestedDeadlineDays: defaultDays,
      expectedImpactSummary: 'کاهش مورد انتظار: S به میزان ۲ تا ۳ نمره و O به میزان ۳ نمره',
      expectedDeltaS: -2,
      expectedDeltaO: -3,
      expectedDeltaD: -1,
      limitationWarning: 'اجرای تغییرات فرایندی نیازمند ارزیابی مدیریت تغییر (MOC) است.',
      sourceBasis: 'سلسله‌مراتب کنترل‌ها — سطح ۱ (حذف خطر)'
    });
  }

  // 3. Dedicated Weak-Detection Technical Control Suggestion
  if (evalRes.weakDetectionAlert || (row.initialDetection !== null && row.initialDetection >= 6)) {
    suggestions.push({
      id: 'sug_weak_detect',
      description: 'ارتقای کنترل کشف‌کننده از بازرسی چشمی به پایش ابزاردقیقی/سنسوری کالیبره به همراه چک‌لیست دیجیتال اجباری پیش از کار',
      rationale: `امتیاز قابلیت کشف فعلی (${row.initialDetection ?? 'نامشخص'}) نشان‌دهنده ناتوانی کنترل موجود در تشخیص زودهنگام خطا پیش از پیامد است.`,
      controlType: 'technical_protective',
      priority: evalRes.weakDetectionAlert ? 'critical' : 'high',
      suggestedOwner: 'واحد بازرسی فنی و HSE',
      suggestedDeadlineDays: Math.min(defaultDays, 14),
      expectedImpactSummary: 'کاهش مورد انتظار: D به میزان ۳ تا ۵ نمره',
      expectedDeltaS: 0,
      expectedDeltaO: -1,
      expectedDeltaD: -4,
      limitationWarning: 'کنترل کشف‌کننده به‌تنهایی احتمال وقوع علت ریشه‌ای را صفر نمی‌کند و باید کنار کنترل پیشگیرانه باشد.',
      sourceBasis: 'هشدار ضعف قابلیت کشف (Detection ≥ 8)'
    });
  }

  // 4. Administrative & Training Control Suggestion
  suggestions.push({
    id: 'sug_admin_trn',
    description: `تدوین/بازنگری دستورالعمل کار ایمن (SOP)، الزام مجوز کار (PTW) و برگزاری آموزش عملی با آزمون صلاحیت برای «${row.exposedGroups || 'پرسنل در معرض'}»`,
    rationale:
      relatedIncidents.length > 0
        ? `با توجه به ثبت ${relatedIncidents.length} حادثه/شبه‌حادثه مرتبط در سوابق، تقویت صلاحیت عملی و انضباط اجرایی ضروری است.`
        : 'استانداردسازی روش کار و ارتقای مهارت اپراتورها از بروز خطای انسانی در شرایط عادی و غیرعادی می‌کاهد.',
    controlType: 'training_instruction',
    priority: riskPriority === 'critical' ? 'high' : 'medium',
    suggestedOwner: 'واحد آموزش و کارشناس HSE',
    suggestedDeadlineDays: Math.min(defaultDays, 21),
    expectedImpactSummary: 'کاهش مورد انتظار: O به میزان ۱ تا ۲ نمره، D به میزان ۱ نمره',
    expectedDeltaS: 0,
    expectedDeltaO: -1,
    expectedDeltaD: -1,
    limitationWarning: 'کنترل‌های اداری و آموزشی وابسته به رفتار انسانی هستند و برای ریسک بحرانی به‌تنهایی کافی نیستند.',
    sourceBasis:
      relatedIncidents.length > 0
        ? `سوابق حوادث مرتبط (${relatedIncidents[0].incidentNumber}) + سلسله‌مراتب کنترل‌ها`
        : 'سلسله‌مراتب کنترل‌ها — سطح ۵ و ۶ (اداری و آموزش)'
  });

  // 5. PPE Supplemental Layer (Never standalone for high/critical!)
  suggestions.push({
    id: 'sug_ppe_supp',
    description: 'تأمین، آموزش و الزام استفاده از تجهیزات حفاظت فردی تخصصی متناسب با نوع خطر (به عنوان لایه مکمل)',
    rationale: 'در کنار کنترل‌های مهندسی و فنی، تجهیزات حفاظت فردی شدت آسیب احتمالی در شرایط اضطراری را محدود می‌کند.',
    controlType: 'ppe',
    priority: 'low',
    suggestedOwner: 'سرپرست واحد و انبار ایمنی',
    suggestedDeadlineDays: 7,
    expectedImpactSummary: 'کاهش مورد انتظار: اثر محدود بر S (تنها به‌عنوان لایه دفاعی آخر)',
    expectedDeltaS: -1,
    expectedDeltaO: 0,
    expectedDeltaD: 0,
    limitationWarning: 'هشدار مهم HSE: تجهیزات حفاظت فردی آخرین سطح سلسله‌مراتب است و نباید جایگزین حذف، جایگزینی یا کنترل مهندسی شود.',
    sourceBasis: 'سلسله‌مراتب کنترل‌ها — سطح ۷ (PPE مکمل)'
  });

  return suggestions;
}

// ----------------------------------------------------------------------------
// 6. SECTION 5: HISTORICAL DATA AGGREGATOR FOR OCCURRENCE SCORING
// ----------------------------------------------------------------------------

export interface FMEAHistoricalEvidenceSummary {
  relatedIncidentsCount: number;
  relatedIncidents: { id: string; code: string; title: string; date: string; severity: string }[];
  relatedInspectionsDefects: { id: string; code: string; title: string; date: string }[];
  relatedEquipmentIssues: { id: string; code: string; name: string; status: string; defects: number }[];
  relatedHazardExceedances: { id: string; code: string; name: string; measured: string }[];
  relatedCapas: { id: string; code: string; title: string; status: string }[];
}

export function getHistoricalOccurrenceEvidence(
  assessment: FMEAAssessment,
  row?: FMEARow
): FMEAHistoricalEvidenceSummary {
  const searchTerms = normalizePersianTokens(
    `${assessment.workshopOrArea} ${assessment.departmentName} ${assessment.activityOrEquipmentName} ${assessment.processName} ${row?.componentOrProcess || ''} ${row?.failureMode || ''}`
  );

  const matchesText = (text: string) => {
    if (searchTerms.length === 0) return true;
    const lower = text.toLowerCase();
    return searchTerms.some(tk => lower.includes(tk));
  };

  const incidents = db.getIncidents();
  const matchedInc = incidents.filter(i => matchesText(`${i.title} ${i.location} ${i.description}`));
  const finalInc = matchedInc.length > 0 ? matchedInc : incidents.slice(0, 3);

  const insRecords = db.getInspectionRecords();
  const matchedIns = insRecords
    .filter(r => r.nonConformityCount > 0 && matchesText(`${r.checklistTitle} ${r.workshopName}`))
    .slice(0, 4);

  const equip = db.getEquipment();
  const matchedEq = equip
    .filter(e => e.status !== 'operational' || (e.activeDefectsCount || 0) > 0 || matchesText(`${e.typeNameFa} ${e.location} ${e.code}`))
    .slice(0, 4);

  const hazards = db.getHazards().filter(h => h.isExceeded);
  const matchedHaz = hazards
    .filter(h => matchesText(`${h.hazardNameFa} ${h.workshopName}`))
    .slice(0, 4);

  const capas = db.getCAPAs().filter(c => matchesText(`${c.title} ${c.locationOrUnit || ''} ${c.description}`)).slice(0, 4);

  return {
    relatedIncidentsCount: matchedInc.length,
    relatedIncidents: finalInc.slice(0, 4).map(i => ({
      id: i.id,
      code: i.incidentNumber,
      title: i.title,
      date: i.occurredDate,
      severity: i.severity
    })),
    relatedInspectionsDefects: matchedIns.map(r => ({
      id: r.id,
      code: r.uniqueNumber,
      title: `${r.checklistTitle} (${r.nonConformityCount} نقص)`,
      date: r.inspectionDate
    })),
    relatedEquipmentIssues: matchedEq.map(e => ({
      id: e.id,
      code: e.code,
      name: `${e.typeNameFa} — ${e.location}`,
      status: e.status,
      defects: e.activeDefectsCount || 0
    })),
    relatedHazardExceedances: matchedHaz.map(h => ({
      id: h.id,
      code: h.samplePointCode,
      name: `${h.hazardNameFa} (${h.workshopName})`,
      measured: `${h.measuredValue} / حد مجاز ${h.thresholdLimitValue} ${h.unit}`
    })),
    relatedCapas: capas.map(c => ({
      id: c.id,
      code: c.code,
      title: c.title,
      status: c.status
    }))
  };
}

// ----------------------------------------------------------------------------
// 7. 8-MODULE LIVE LINKABLE RECORDS PICKER
// ----------------------------------------------------------------------------

export function getAvailableFmeaLinkRecords(type: FMEALinkedRecordType): FMEALinkedRecord[] {
  switch (type) {
    case 'incident':
      return db.getIncidents().map(i => ({
        id: `lnk_inc_${i.id}`,
        type: 'incident',
        recordId: i.id,
        code: i.incidentNumber,
        title: i.title,
        subtitle: `${i.location} · ${i.occurredDate}`,
        moduleKey: 'mod-inc'
      }));
    case 'inspection':
    case 'nonconformity':
      return db.getInspectionRecords().map(r => ({
        id: `lnk_ins_${r.id}`,
        type,
        recordId: r.id,
        code: r.uniqueNumber,
        title: r.checklistTitle,
        subtitle: `${r.workshopName} · ${r.nonConformityCount} عدم انطباق`,
        moduleKey: 'mod-ins'
      }));
    case 'capa':
      return db.getCAPAs().map(c => ({
        id: `lnk_capa_${c.id}`,
        type: 'capa',
        recordId: c.id,
        code: c.code,
        title: c.title,
        subtitle: `${c.assignedToName} · مهلت ${c.dueDate}`,
        moduleKey: 'mod-capa'
      }));
    case 'permit':
      return db.getPermits().map(p => ({
        id: `lnk_ptw_${p.id}`,
        type: 'permit',
        recordId: p.id,
        code: p.permitNumber,
        title: `${p.title || p.activityDescription || p.typeNameFa} (${p.location})`,
        subtitle: p.status,
        moduleKey: 'mod-ptw'
      }));
    case 'equipment':
      return db.getEquipment().map(e => ({
        id: `lnk_eq_${e.id}`,
        type: 'equipment',
        recordId: e.id,
        code: e.code,
        title: `${e.typeNameFa} ${e.brand}`,
        subtitle: e.location,
        moduleKey: 'mod-equip'
      }));
    case 'chemical':
      return db.getChemicals().map(ch => ({
        id: `lnk_chm_${ch.id}`,
        type: 'chemical',
        recordId: ch.id,
        code: ch.casNumber || ch.unNumber || ch.id.slice(-5).toUpperCase(),
        title: ch.tradeName || ch.chemicalName,
        subtitle: ch.storageLocation,
        moduleKey: 'mod-chem'
      }));
    case 'job_activity':
      return db.getRisks().map(r => ({
        id: `lnk_rsk_${r.id}`,
        type: 'job_activity',
        recordId: r.id,
        code: `RSK-${r.id.slice(-4).toUpperCase()}`,
        title: r.activityOrProcess,
        subtitle: `${r.workshopName} · ${r.hazardDescription}`,
        moduleKey: 'mod-risk'
      }));
    case 'hazard':
      return db.getHazards().map(h => ({
        id: `lnk_haz_${h.id}`,
        type: 'hazard',
        recordId: h.id,
        code: h.samplePointCode,
        title: h.hazardNameFa,
        subtitle: `${h.workshopName} · ${h.measuredValue} ${h.unit}`,
        moduleKey: 'mod-oh'
      }));
    case 'document':
      return db.getAllDocumentsForRepository(false).map(d => ({
        id: `lnk_doc_${d.id}`,
        type: 'document',
        recordId: d.id,
        code: d.referenceCode || d.id.slice(-5).toUpperCase(),
        title: d.title,
        subtitle: d.category,
        moduleKey: 'mod-doc'
      }));
    case 'training': {
      const compId = db.getActiveCompanyId();
      try {
        const raw = localStorage.getItem(`iohse_other_mod_${compId}_mod-trn`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.map((t: any, idx: number) => ({
              id: `lnk_trn_${t.id || idx}`,
              type: 'training' as const,
              recordId: String(t.id || `trn_${idx}`),
              code: t.code || `TRN-${101 + idx}`,
              title: t.title || t.name || 'دوره آموزشی ایمنی',
              subtitle: t.owner || t.unit || 'واحد آموزش',
              moduleKey: 'mod-trn'
            }));
          }
        }
      } catch {
        // Fallback below
      }
      return [
        {
          id: 'lnk_trn_default_1',
          type: 'training',
          recordId: 'trn_loto',
          code: 'TRN-101',
          title: 'دوره تخصصی ایمنی قفل‌گذاری انرژی (LOTO) و کارهای پرخطر',
          subtitle: 'واحد آموزش HSE',
          moduleKey: 'mod-trn'
        },
        {
          id: 'lnk_trn_default_2',
          type: 'training',
          recordId: 'trn_fmea',
          code: 'TRN-102',
          title: 'دوره کاربردی شناسایی خطرات و روش ارزیابی ریسک FMEA',
          subtitle: 'واحد آموزش HSE',
          moduleKey: 'mod-trn'
        }
      ];
    }
    case 'project': {
      const compId = db.getActiveCompanyId();
      try {
        const raw = localStorage.getItem(`iohse_other_mod_${compId}_mod-moc`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.map((m: any, idx: number) => ({
              id: `lnk_moc_${m.id || idx}`,
              type: 'project' as const,
              recordId: String(m.id || `moc_${idx}`),
              code: m.code || `MOC-${101 + idx}`,
              title: m.title || 'پروژه / درخواست تغییر مهندسی',
              subtitle: m.unit || 'مدیریت تغییر (MOC)',
              moduleKey: 'mod-moc'
            }));
          }
        }
      } catch {
        // Fallback below
      }
      return [
        {
          id: 'lnk_prj_1',
          type: 'project',
          recordId: 'prj_overhaul_1405',
          code: 'PRJ-1405-01',
          title: 'پروژه اورهال و بهسازی ایمنی خطوط تولید ۱۴۰۵',
          subtitle: 'مدیریت تغییر و پروژه‌ها',
          moduleKey: 'mod-moc'
        }
      ];
    }
    default:
      return [];
  }
}

// ----------------------------------------------------------------------------
// 8. SECTION 10: DIRECT FMEA ROW -> CAPA CONVERSION (13 FIELDS AUTO-TRANSFER)
// ----------------------------------------------------------------------------

export function convertFmeaRowToCapa(
  assessment: FMEAAssessment,
  row: FMEARow,
  config: FMEAConfig,
  currentUser: UserProfile
): CAPAItem {
  const evalRes = evaluateFmeaRowRisk(row, config);
  const levelLabel = evalRes.initialLevel?.labelFa || 'تعیین‌نشده';
  const rpnText = evalRes.initialRpn !== null ? String(evalRes.initialRpn) : 'نامشخص';
  const controlLabel =
    FMEA_CONTROL_HIERARCHY.find(c => c.key === row.controlType)?.labelFa || 'کنترل مهندسی';

  const capaPriority: CAPAItem['priority'] =
    evalRes.initialLevel?.key === 'critical' || evalRes.highSeverityAlert
      ? 'critical'
      : evalRes.initialLevel?.key === 'high'
      ? 'high'
      : evalRes.initialLevel?.key === 'medium'
      ? 'medium'
      : 'low';

  const defaultDue = new Date();
  defaultDue.setDate(defaultDue.getDate() + (evalRes.initialLevel?.allowedDaysForAction || 21));
  const dueDate = row.actionDueDate || defaultDue.toISOString().substring(0, 10);

  const seq = String(db.getCAPAs().length + 401).padStart(3, '0');
  const code = `CAPA-FMEA-${seq}`;

  const structuredDeficiency = [
    `ارزیابی FMEA: ${assessment.assessmentNumber} — ردیف ${row.rowNumber}`,
    `مرحله/تجهیز: ${row.stepName} (${row.componentOrProcess})`,
    `حالت شکست: ${row.failureMode}`,
    `علت بالقوه: ${row.potentialCause}`,
    `پیامد بالقوه: ${row.potentialEffect}`,
    `امتیازهای اولیه: S=${row.initialSeverity ?? '-'} | O=${row.initialOccurrence ?? '-'} | D=${row.initialDetection ?? '-'} | RPN=${rpnText} (سطح ریسک: ${levelLabel})`,
    evalRes.highSeverityAlert ? '⚠️ هشدار شدت بالا (Severity ≥ 9) — نیازمند تأیید مدیریت' : '',
    evalRes.weakDetectionAlert ? '⚠️ هشدار قابلیت کشف ضعیف (Detection ≥ 8)' : ''
  ]
    .filter(Boolean)
    .join('\n');

  const actionText =
    row.recommendedAction.trim() ||
    `اجرای اقدام کنترلی (${controlLabel}) جهت رفع حالت شکست «${row.failureMode}»`;

  const created = db.addCAPA({
    code,
    origin: 'risk_assessment',
    title: `FMEA [${assessment.assessmentNumber} #${row.rowNumber}]: ${row.failureMode}`,
    description: actionText,
    deficiencyDescription: structuredDeficiency,
    sourceRef: {
      sourceType: 'risk_assessment',
      sourceModuleKey: 'mod-risk',
      sourceModuleLabelFa: 'ارزیابی ریسک FMEA',
      sourceRecordId: assessment.id,
      sourceSubItemId: row.id,
      sourceRecordCode: `${assessment.assessmentNumber} / ردیف ${row.rowNumber}`,
      sourceRecordTitle: `${row.failureMode} (RPN: ${rpnText})`,
      sourceLocation: `${assessment.departmentName} — ${assessment.workshopOrArea}`,
      sourceDetectedAt: assessment.startDate,
      sourceReporterName: currentUser.name,
      sourceRiskLevel: capaPriority
    },
    locationOrUnit: `${assessment.departmentName} — ${assessment.workshopOrArea}`,
    equipmentName: row.componentOrProcess || assessment.activityOrEquipmentName,
    detectedDateTime: assessment.startDate,
    riskLevel: capaPriority,
    rootCauseMethod: '5why',
    rootCauseSummary: row.potentialCause,
    rootCauses5Why: row.potentialCause ? [row.potentialCause] : [],
    proposedAction: `${actionText} (نوع کنترل: ${controlLabel})`,
    approvedFinalAction: actionText,
    assignedToName: row.actionOwner || assessment.processOwnerName || currentUser.name,
    assignedUnit: assessment.departmentName,
    priority: capaPriority,
    createdDate: new Date().toISOString().substring(0, 10),
    dueDate,
    completionPercentage: row.actionStatus === 'in_progress' ? 25 : 0,
    verificationMethod:
      row.effectivenessCriteria ||
      'ارزیابی مجدد امتیازهای S، O و D پس از اجرا و تایید کاهش معنادار RPN',
    verificationNotes: row.requiredEvidenceSpec
      ? `مدارک و شواهد مورد نیاز: ${row.requiredEvidenceSpec}`
      : undefined,
    workflowStage: 'open' === 'open' ? 'new' : 'new',
    status: 'open'
  });

  return created;
}

// ----------------------------------------------------------------------------
// 9. SECTION 14: DYNAMIC REVISION TRIGGER DETECTOR
// ----------------------------------------------------------------------------

export interface FMEARevisionAlert {
  triggerType: FMEARevisionTriggerType;
  severity: 'mandatory' | 'recommended';
  message: string;
}

export function detectFmeaRevisionAlerts(
  assessment: FMEAAssessment,
  config: FMEAConfig
): FMEARevisionAlert[] {
  const alerts: FMEARevisionAlert[] = [];

  // 1. Review date reached/overdue
  if (assessment.nextReviewDate && isIsoDatePast(assessment.nextReviewDate)) {
    alerts.push({
      triggerType: 'scheduled_review',
      severity: 'mandatory',
      message: `موعد بازنگری دوره‌ای این ارزیابی (${assessment.nextReviewDate}) فرارسیده و گذشته است؛ ایجاد نسخه بازنگری جدید الزامی است.`
    });
  }

  // 2. Increased RPN after action
  const increasedRows = assessment.rows.filter(r => {
    const ev = evaluateFmeaRowRisk(r, config);
    return ev.rpnReduction !== null && ev.rpnReduction < 0;
  });
  if (increasedRows.length > 0) {
    alerts.push({
      triggerType: 'rpn_increased',
      severity: 'mandatory',
      message: `در ${increasedRows.length} ردیف، عدد RPN پس از اقدام افزایش یافته است؛ بازنگری فوری کنترل‌ها الزامی است.`
    });
  }

  // 3. Ineffective linked CAPA
  const allCapas = db.getCAPAs();
  const ineffectiveCapas = assessment.rows.filter(r => {
    if (!r.linkedCapaId) return false;
    const c = allCapas.find(x => x.id === r.linkedCapaId);
    return c?.effectivenessResult === 'ineffective';
  });
  if (ineffectiveCapas.length > 0) {
    alerts.push({
      triggerType: 'control_ineffective',
      severity: 'mandatory',
      message: `اقدام اصلاحی متصل به ${ineffectiveCapas.length} ردیف «غیراثربخش» ارزیابی شده است؛ بازنگری FMEA ضروری است.`
    });
  }

  // 4. Recent incidents in same workshop/area
  const areaTokens = normalizePersianTokens(`${assessment.workshopOrArea} ${assessment.departmentName}`);
  const recentInc = db.getIncidents().filter(inc => {
    if (assessment.endDate && inc.occurredDate && inc.occurredDate < assessment.endDate) return false;
    const loc = `${inc.location} ${inc.title}`.toLowerCase();
    return areaTokens.some(tk => loc.includes(tk));
  });
  if (recentInc.length > 0) {
    alerts.push({
      triggerType: 'new_incident',
      severity: 'mandatory',
      message: `${recentInc.length} حادثه/شبه‌حادثه جدید در محدوده «${assessment.workshopOrArea}» پس از تاریخ ارزیابی ثبت شده است (${recentInc[0].incidentNumber}).`
    });
  }

  // 5. Equipment out-of-service / defects
  const linkedEquipIds = new Set(
    assessment.linkedRecords.filter(l => l.type === 'equipment').map(l => l.recordId)
  );
  const defectiveEquip = db
    .getEquipment()
    .filter(e => linkedEquipIds.has(e.id) && (e.status !== 'operational' || (e.activeDefectsCount || 0) > 0));
  if (defectiveEquip.length > 0) {
    alerts.push({
      triggerType: 'equipment_change',
      severity: 'recommended',
      message: `تجهیز متصل «${defectiveEquip[0].typeNameFa}» دارای وضعیت نیازمند سرویس/نقص فعال است؛ بازنگری ارزیابی توصیه می‌شود.`
    });
  }

  return alerts;
}

// ----------------------------------------------------------------------------
// 10. EXCEL (UTF-8 BOM CSV) EXPORT
// ----------------------------------------------------------------------------

function csvEscape(val: unknown): string {
  const s = String(val ?? '').replace(/\r?\n/g, ' | ');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportFmeaToExcelCsv(
  assessments: FMEAAssessment[],
  config: FMEAConfig,
  filename = 'FMEA-Risk-Assessments.csv'
): void {
  const headers = [
    'شماره ارزیابی',
    'عنوان ارزیابی',
    'نسخه',
    'واحد سازمانی',
    'کارگاه/ناحیه',
    'فرایند/تجهیز',
    'ردیف',
    'مرحله یا فعالیت',
    'تجهیز/جزء مربوطه',
    'عملکرد مورد انتظار',
    'حالت بالقوه شکست',
    'شرح خطا',
    'اثر/پیامد بالقوه',
    'علت بالقوه',
    'کنترل پیشگیرانه موجود',
    'کنترل کشف‌کننده موجود',
    'افراد در معرض',
    'الزامات قانونی/استاندارد',
    'Severity اولیه (S)',
    'Occurrence اولیه (O)',
    'Detection اولیه (D)',
    'RPN اولیه',
    'سطح ریسک اولیه',
    'هشدار شدت بالا (S≥9)',
    'هشدار کشف ضعیف (D≥8)',
    'اقدام اصلاحی پیشنهادی',
    'نوع اقدام کنترلی',
    'مسئول اقدام',
    'مهلت انجام',
    'وضعیت اقدام',
    'کد CAPA متصل',
    'شواهد اجرا',
    'تاریخ اجرا',
    'Severity پس از اقدام',
    'Occurrence پس از اقدام',
    'Detection پس از اقدام',
    'RPN پس از اقدام',
    'کاهش RPN',
    'درصد کاهش RPN',
    'سطح ریسک باقیمانده',
    'تأیید اثربخشی',
    'توضیحات ارزیاب'
  ];

  const lines: string[] = [headers.map(csvEscape).join(',')];

  for (const a of assessments) {
    for (const r of a.rows) {
      const ev = evaluateFmeaRowRisk(r, config);
      const ctrlLabel =
        FMEA_CONTROL_HIERARCHY.find(c => c.key === r.controlType)?.shortFa || r.controlType;
      lines.push(
        [
          a.assessmentNumber,
          a.title,
          a.versionNumber,
          a.departmentName,
          a.workshopOrArea,
          a.activityOrEquipmentName || a.processName,
          r.rowNumber,
          r.stepName,
          r.componentOrProcess,
          r.expectedFunction,
          r.failureMode,
          r.failureDescription,
          r.potentialEffect,
          r.potentialCause,
          r.existingPreventiveControls,
          r.existingDetectiveControls,
          r.exposedGroups,
          r.legalOrStandardRequirements,
          r.initialSeverity ?? '',
          r.initialOccurrence ?? '',
          r.initialDetection ?? '',
          ev.initialRpn ?? '',
          ev.initialLevel?.labelFa ?? '',
          ev.highSeverityAlert ? 'بله' : 'خیر',
          ev.weakDetectionAlert ? 'بله' : 'خیر',
          r.recommendedAction,
          ctrlLabel,
          r.actionOwner,
          r.actionDueDate,
          FMEA_ACTION_STATUS_LABELS[r.actionStatus],
          r.linkedCapaCode || '',
          r.executionEvidence,
          r.executionDate,
          r.residualSeverity ?? '',
          r.residualOccurrence ?? '',
          r.residualDetection ?? '',
          ev.residualRpn ?? '',
          ev.rpnReduction ?? '',
          ev.rpnReductionPct !== null ? `${ev.rpnReductionPct}%` : '',
          ev.residualLevel?.labelFa ?? '',
          r.effectivenessVerified ? 'تأییدشده' : 'در انتظار',
          r.assessorNotes
        ]
          .map(csvEscape)
          .join(',')
      );
    }
  }

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
