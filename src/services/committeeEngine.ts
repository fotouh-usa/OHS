// ============================================================================
// Committee Business Engine: RBAC, Validation, Workflow, Overdue & Cross-Links
// موتور قواعد کسب‌وکار، کنترل دسترسی، اعتبارسنجی و پیوند بدون تکرار با سایر ماژول‌ها
// ============================================================================

import {
  CommitteeActionCategory,
  CommitteeActionRow,
  CommitteeAgendaSourceType,
  CommitteeAttendanceStatus,
  CommitteeItemPriority,
  CommitteeLinkedRecordType,
  CommitteeLinkedSystemRecord,
  CommitteeMeeting,
  CommitteeMeetingStatus,
  CommitteeMemberRole,
  CommitteeResolutionStatus,
  UserProfile
} from '../types';
import { db } from './storage';
import { formatToJalali, toPersianDigits } from '../utils/persianDate';

// ============================================================================
// 1. Metadata & Persian Labels
// ============================================================================

export const MEETING_STATUS_FLOW: CommitteeMeetingStatus[] = [
  'draft',
  'pending_completion',
  'ready_for_approval',
  'approved',
  'finalized'
];

export const MEETING_STATUS_META: Record<
  CommitteeMeetingStatus,
  { labelFa: string; shortFa: string; toneCls: string; stepIndex: number }
> = {
  draft: {
    labelFa: 'پیش‌نویس',
    shortFa: 'پیش‌نویس',
    toneCls: 'text-slate-700 bg-slate-100 border-slate-300',
    stepIndex: 0
  },
  pending_completion: {
    labelFa: 'در انتظار تکمیل',
    shortFa: 'در انتظار تکمیل',
    toneCls: 'text-amber-800 bg-amber-50 border-amber-300',
    stepIndex: 1
  },
  ready_for_approval: {
    labelFa: 'آماده تأیید',
    shortFa: 'آماده تأیید',
    toneCls: 'text-sky-800 bg-sky-50 border-sky-300',
    stepIndex: 2
  },
  approved: {
    labelFa: 'تأییدشده',
    shortFa: 'تأییدشده',
    toneCls: 'text-indigo-800 bg-indigo-50 border-indigo-300',
    stepIndex: 3
  },
  finalized: {
    labelFa: 'ثبت نهایی',
    shortFa: 'ثبت نهایی',
    toneCls: 'text-emerald-800 bg-emerald-50 border-emerald-300',
    stepIndex: 4
  }
};

export const AGENDA_SOURCE_LABELS: Record<CommitteeAgendaSourceType, string> = {
  inspection: 'بازرسی و چک‌لیست‌ها',
  incident: 'حادثه و شبه‌حادثه',
  capa: 'اقدام اصلاحی و پیشگیرانه (CAPA)',
  risk: 'ارزیابی ریسک',
  hazard: 'عوامل زیان‌آور محیط کار',
  legal: 'الزام قانونی / بازرس کار و بهداشت',
  member_suggestion: 'پیشنهاد اعضای کمیته',
  previous_meeting: 'پیگیری جلسه قبل'
};

export const PRIORITY_LABELS: Record<CommitteeItemPriority, { labelFa: string; toneCls: string }> = {
  low: { labelFa: 'عادی', toneCls: 'text-slate-600' },
  medium: { labelFa: 'متوسط', toneCls: 'text-amber-700' },
  high: { labelFa: 'بالا', toneCls: 'text-orange-700' },
  critical: { labelFa: 'بحرانی / فوری', toneCls: 'text-rose-700' }
};

export const ACTION_CATEGORY_META: Record<
  CommitteeActionCategory,
  { labelFa: string; codePrefix: string; descriptionFa: string }
> = {
  completed: {
    labelFa: 'اقدامات انجام‌شده',
    codePrefix: 'الف',
    descriptionFa: 'اقدامات اجرا و تکمیل‌شده از دوره قبل تا زمان برگزاری این جلسه'
  },
  in_progress: {
    labelFa: 'موارد در دست اقدام',
    codePrefix: 'ب',
    descriptionFa: 'مصوبات و اقدامات جاری با ثبت وضعیت قبلی، درصد پیشرفت و مانع احتمالی'
  },
  new_resolution: {
    labelFa: 'مصوبات جدید',
    codePrefix: 'ج',
    descriptionFa: 'تصمیمات و تکالیف جدید مصوب در این جلسه با مسئول اجرا، پیگیری و مهلت مشخص'
  }
};

export const RESOLUTION_STATUS_META: Record<
  CommitteeResolutionStatus,
  { labelFa: string; toneCls: string }
> = {
  new: { labelFa: 'جدید', toneCls: 'text-sky-800 bg-sky-50 border-sky-200' },
  in_progress: { labelFa: 'در حال انجام', toneCls: 'text-amber-800 bg-amber-50 border-amber-200' },
  completed: { labelFa: 'انجام‌شده', toneCls: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
  overdue: { labelFa: 'سررسیدگذشته', toneCls: 'text-rose-800 bg-rose-50 border-rose-300' },
  cancelled: { labelFa: 'لغوشده', toneCls: 'text-slate-600 bg-slate-100 border-slate-300' }
};

export const COMMITTEE_MEMBER_ROLE_LABELS: Record<CommitteeMemberRole, string> = {
  employer_rep: 'کارفرما یا نماینده کارفرما',
  workers_rep: 'نماینده شورای اسلامی کار یا نماینده کارگران',
  technical_manager: 'مدیر فنی',
  safety_officer: 'مسئول حفاظت فنی',
  oh_officer: 'مسئول بهداشت حرفه‌ای',
  other_official: 'سایر اعضای رسمی کمیته'
};

export const ATTENDANCE_STATUS_LABELS: Record<
  CommitteeAttendanceStatus,
  { labelFa: string; toneCls: string }
> = {
  present: { labelFa: 'حاضر', toneCls: 'text-emerald-700' },
  absent: { labelFa: 'غایب', toneCls: 'text-rose-700' },
  mission_leave: { labelFa: 'مأموریت / مرخصی', toneCls: 'text-amber-700' }
};

export const LINKED_RECORD_TYPE_LABELS: Record<CommitteeLinkedRecordType, string> = {
  capa: 'اقدام اصلاحی (CAPA)',
  inspection: 'بازرسی و چک‌لیست',
  incident: 'حادثه / شبه‌حادثه',
  risk: 'ارزیابی ریسک',
  hazard: 'عامل زیان‌آور',
  document: 'سند / قانون / دستورالعمل'
};

// ============================================================================
// 2. Role-Based Access Control (Aligned with Existing UserRole Architecture)
// ============================================================================

export interface CommitteePermissions {
  canView: boolean;
  canCreate: boolean;
  canEditDraft: boolean;
  canEditWorkshopProfile: boolean;
  canEditMembers: boolean;
  canApprove: boolean;
  canFinalize: boolean;
  canEditAfterApproval: boolean;
  canDeleteDraft: boolean;
  canUpdateResolutionProgress: boolean;
  canVerifyAndCloseResolution: boolean;
  canSignAttendance: boolean;
  canPrint: boolean;
  roleSummaryFa: string;
}

export function getCommitteePermissions(user: UserProfile): CommitteePermissions {
  const r = user.role;
  const isExecutiveOrAdmin =
    r === 'system_admin' || r === 'ceo' || r === 'plant_manager' || r === 'hse_manager';
  const isHseSpecialist = r === 'hse_expert' || r === 'oh_engineer';
  const isInspector = r === 'inspector' || r === 'county_officer';
  const isSupervisor = r === 'unit_supervisor';
  const isPhysician = r === 'occ_physician';

  return {
    canView: true,
    canCreate: isExecutiveOrAdmin || isHseSpecialist,
    canEditDraft: isExecutiveOrAdmin || isHseSpecialist,
    canEditWorkshopProfile: isExecutiveOrAdmin,
    canEditMembers: isExecutiveOrAdmin || isHseSpecialist,
    canApprove: isExecutiveOrAdmin,
    canFinalize: isExecutiveOrAdmin,
    canEditAfterApproval: isExecutiveOrAdmin,
    canDeleteDraft: r === 'system_admin' || r === 'hse_manager',
    canUpdateResolutionProgress:
      isExecutiveOrAdmin || isHseSpecialist || isSupervisor || isInspector,
    canVerifyAndCloseResolution:
      isExecutiveOrAdmin || r === 'oh_engineer' || r === 'inspector',
    canSignAttendance:
      isExecutiveOrAdmin || isHseSpecialist || isSupervisor || isInspector || isPhysician,
    canPrint: user.canExportReports !== false,
    roleSummaryFa: isExecutiveOrAdmin
      ? 'دسترسی کامل مدیریت، تأیید، ثبت نهایی و ویرایش کنترل‌شده پس از تأیید'
      : isHseSpecialist
      ? 'دسترسی ایجاد و تکمیل صورت‌جلسه، اعضا و پیگیری مصوبات (تأیید نهایی با مدیریت/HSE)'
      : isSupervisor
      ? 'دسترسی مشاهده صورت‌جلسات، ثبت پیشرفت مصوبات محوله و امضای حضور'
      : isInspector
      ? 'دسترسی مشاهده، چاپ رسمی، ثبت ارزیابی بازرس و راستی‌آزمایی مصوبات'
      : 'دسترسی مشاهده صورت‌جلسات مصوب و خروجی چاپی'
  };
}

// ============================================================================
// 3. Digit & Shamsi Date Helpers + Overdue Resolution Computation
// ============================================================================

export function normalizeDigitsToEn(value: string): string {
  if (!value) return '';
  return value
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .trim();
}

export function normalizeMeetingNumberKey(meetingNumber: string): string {
  return normalizeDigitsToEn(meetingNumber).replace(/\s+/g, '').toLowerCase();
}

export function getTodayShamsiEn(): string {
  return formatToJalali(new Date(), false); // e.g., 1405/08/30
}

export function isShamsiDatePast(dateStr?: string): boolean {
  if (!dateStr) return false;
  const clean = normalizeDigitsToEn(dateStr).replace(/-/g, '/');
  const match = clean.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  if (!match) return false;
  const normalizedTarget = `${match[1]}/${match[2].padStart(2, '0')}/${match[3].padStart(2, '0')}`;
  const today = getTodayShamsiEn();
  return normalizedTarget < today;
}

export function computeEffectiveResolutionStatus(
  row: CommitteeActionRow
): CommitteeResolutionStatus {
  if (row.followupStatus === 'completed' || row.followupStatus === 'cancelled') {
    return row.followupStatus;
  }
  if (row.noActionRequired) {
    return row.followupStatus;
  }
  if (row.dueDate && isShamsiDatePast(row.dueDate)) {
    return 'overdue';
  }
  return row.followupStatus;
}

export function generateNextResolutionCode(
  meetingNumber: string,
  existingRows: CommitteeActionRow[]
): string {
  const cleanNum = normalizeDigitsToEn(meetingNumber || '1405-01')
    .replace(/\//g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '');
  const prefix = `RES-${cleanNum || '1405'}`;
  let seq = existingRows.length + 1;
  let candidate = `${prefix}-${String(seq).padStart(2, '0')}`;
  const existingSet = new Set(existingRows.map(r => r.resolutionCode));
  while (existingSet.has(candidate)) {
    seq += 1;
    candidate = `${prefix}-${String(seq).padStart(2, '0')}`;
  }
  return candidate;
}

// ============================================================================
// 4. Validation Rules Engine
// ============================================================================

export interface CommitteeValidationIssue {
  section: 'header' | 'agenda' | 'actions' | 'members' | 'closing';
  severity: 'error' | 'warning';
  message: string;
}

export function validateCommitteeMeeting(
  meeting: CommitteeMeeting,
  allCompanyMeetings: CommitteeMeeting[],
  mode: 'save_draft' | 'ready_or_finalize'
): CommitteeValidationIssue[] {
  const issues: CommitteeValidationIssue[] = [];

  // 1. Unique meetingNumber per workshop/company
  const cleanNum = normalizeMeetingNumberKey(meeting.meetingNumber);
  if (!cleanNum) {
    issues.push({
      section: 'header',
      severity: 'error',
      message: 'شماره جلسه الزامی است و نمی‌تواند خالی باشد.'
    });
  } else {
    const duplicate = allCompanyMeetings.find(
      m => m.id !== meeting.id && normalizeMeetingNumberKey(m.meetingNumber) === cleanNum
    );
    if (duplicate) {
      issues.push({
        section: 'header',
        severity: 'error',
        message: `شماره جلسه «${toPersianDigits(meeting.meetingNumber)}» در این کارگاه تکراری است (در تاریخ ${toPersianDigits(duplicate.meetingDate)} ثبت شده).`
      });
    }
  }

  // Workshop name check
  if (!meeting.workshopInfo.workshopName.trim()) {
    issues.push({
      section: 'header',
      severity: 'error',
      message: 'نام کارگاه در سربرگ جلسه باید مشخص باشد.'
    });
  }

  // Worker gender sum sanity check
  const genderSum =
    Number(meeting.workshopInfo.maleWorkers || 0) +
    Number(meeting.workshopInfo.femaleWorkers || 0);
  if (
    meeting.workshopInfo.totalWorkers > 0 &&
    genderSum > 0 &&
    genderSum !== Number(meeting.workshopInfo.totalWorkers)
  ) {
    issues.push({
      section: 'header',
      severity: 'warning',
      message: `مجموع کارگران مرد و زن (${toPersianDigits(genderSum)}) با تعداد کل کارگران (${toPersianDigits(meeting.workshopInfo.totalWorkers)}) برابر نیست.`
    });
  }

  // Time comparison when both are provided
  if (meeting.startTime && meeting.endTime) {
    const s = normalizeDigitsToEn(meeting.startTime);
    const e = normalizeDigitsToEn(meeting.endTime);
    if (e <= s) {
      issues.push({
        section: 'header',
        severity: 'error',
        message: 'ساعت پایان جلسه باید بزرگ‌تر از ساعت شروع باشد.'
      });
    }
  }

  if (mode === 'save_draft') {
    return issues;
  }

  // Strict rules for «آماده تأیید», «تأییدشده» و «ثبت نهایی»
  if (!meeting.meetingDate.trim()) {
    issues.push({
      section: 'header',
      severity: 'error',
      message: 'تکمیل تاریخ برگزاری جلسه برای تأیید یا ثبت نهایی الزامی است.'
    });
  }
  if (!meeting.startTime.trim() || !meeting.endTime.trim()) {
    issues.push({
      section: 'header',
      severity: 'error',
      message: 'تکمیل ساعت شروع و ساعت پایان جلسه الزامی است.'
    });
  }
  if (!meeting.location.trim()) {
    issues.push({
      section: 'header',
      severity: 'error',
      message: 'مشخص کردن مکان تشکیل جلسه الزامی است.'
    });
  }

  // At least one member or invitee present
  const totalParticipants = meeting.members.length + meeting.invitees.length;
  const presentCount =
    meeting.members.filter(m => m.attendanceStatus === 'present').length +
    meeting.invitees.filter(i => i.attendanceStatus === 'present').length;

  if (totalParticipants === 0 || presentCount === 0) {
    issues.push({
      section: 'members',
      severity: 'error',
      message: 'حداقل یک عضو یا شرکت‌کننده «حاضر» باید در صورت‌جلسه مشخص شود.'
    });
  }

  // Resolution / Action completeness
  meeting.actionItems.forEach((row, idx) => {
    const rowLabel = `ردیف ${toPersianDigits(idx + 1)} (${row.resolutionCode || row.topicTitle || 'بدون کد'})`;
    if (row.noActionRequired) {
      if (!row.noActionReason?.trim()) {
        issues.push({
          section: 'actions',
          severity: 'error',
          message: `${rowLabel} به‌عنوان «بدون اقدام» ثبت شده اما دلیل آن وارد نشده است.`
        });
      }
      return;
    }

    if (!row.description.trim()) {
      issues.push({
        section: 'actions',
        severity: 'error',
        message: `${rowLabel}: شرح اقدام یا مصوبه الزامی است.`
      });
    }
    if (row.category !== 'completed') {
      if (!row.executorUnitOrPerson.trim()) {
        issues.push({
          section: 'actions',
          severity: 'error',
          message: `${rowLabel}: واحد یا شخص اقدام‌کننده (مسئول اجرا) الزامی است.`
        });
      }
      if (!row.dueDate.trim()) {
        issues.push({
          section: 'actions',
          severity: 'error',
          message: `${rowLabel}: مهلت انجام مصوبه الزامی است.`
        });
      }
    }
  });

  return issues;
}

export function validateResolutionClosure(row: CommitteeActionRow): string[] {
  const errors: string[] = [];
  const hasEvidence =
    Boolean(row.executionEvidenceText?.trim()) || (row.attachments && row.attachments.length > 0);
  if (!hasEvidence) {
    errors.push('برای بستن مصوبه، ثبت «شواهد اجرا» (متن یا پیوست مستندات) الزامی است.');
  }
  if (!row.verificationResult?.trim()) {
    errors.push('ثبت «نتیجه راستی‌آزمایی» پیش از بستن مصوبه الزامی است.');
  }
  if (!row.verifiedByName?.trim()) {
    errors.push('نام تأییدکننده راستی‌آزمایی باید مشخص باشد.');
  }
  return errors;
}

// ============================================================================
// 5. Zero-Duplication Cross-Module Record Aggregator
// ============================================================================

export function getAvailableSystemRecordsForLink(
  recordType: CommitteeLinkedRecordType
): CommitteeLinkedSystemRecord[] {
  switch (recordType) {
    case 'capa':
      return db.getCAPAs().map(c => ({
        recordType: 'capa',
        recordId: c.id,
        recordCode: c.code,
        recordTitle: c.title,
        moduleKey: 'mod-capa'
      }));
    case 'inspection':
      return db.getInspectionRecords().map(r => ({
        recordType: 'inspection',
        recordId: r.id,
        recordCode: r.uniqueNumber,
        recordTitle: `${r.checklistTitle} — ${r.workshopName}`,
        moduleKey: 'mod-ins'
      }));
    case 'incident':
      return db.getIncidents().map(i => ({
        recordType: 'incident',
        recordId: i.id,
        recordCode: i.incidentNumber,
        recordTitle: `${i.title} (${i.location})`,
        moduleKey: 'mod-inc'
      }));
    case 'risk':
      return db.getRisks().map(r => ({
        recordType: 'risk',
        recordId: r.id,
        recordCode: `RSK-${r.id.slice(-4).toUpperCase()}`,
        recordTitle: `${r.activityOrProcess} — ${r.hazardDescription}`,
        moduleKey: 'mod-risk'
      }));
    case 'hazard':
      return db.getHazards().map(h => ({
        recordType: 'hazard',
        recordId: h.id,
        recordCode: h.samplePointCode,
        recordTitle: `${h.hazardNameFa} (${h.workshopName})`,
        moduleKey: 'mod-oh'
      }));
    case 'document':
      return db.getAllDocumentsForRepository(false).map(d => ({
        recordType: 'document',
        recordId: d.id,
        recordCode: d.referenceCode || d.id.slice(-6).toUpperCase(),
        recordTitle: d.title,
        moduleKey: 'mod-doc'
      }));
    default:
      return [];
  }
}

export function buildCarryOverRowsFromPreviousMeetings(
  previousMeetings: CommitteeMeeting[],
  targetMeetingId: string,
  targetMeetingNumber: string,
  targetMeetingDate: string,
  existingActionItems: CommitteeActionRow[]
): CommitteeActionRow[] {
  const alreadyCarriedCodes = new Set(
    existingActionItems
      .map(a => a.carriedOverFromResolutionCode || a.resolutionCode)
      .filter(Boolean)
  );

  const openResolutions: CommitteeActionRow[] = [];
  const seenSourceCodes = new Set<string>();

  // Sort meetings newest first so we carry over the most recent state of each open resolution
  const sorted = [...previousMeetings].sort((a, b) =>
    normalizeDigitsToEn(b.meetingDate).localeCompare(normalizeDigitsToEn(a.meetingDate))
  );

  for (const m of sorted) {
    if (m.id === targetMeetingId) continue;
    for (const row of m.actionItems) {
      const effStatus = computeEffectiveResolutionStatus(row);
      if (effStatus === 'completed' || effStatus === 'cancelled' || row.noActionRequired) {
        continue;
      }
      const rootCode = row.carriedOverFromResolutionCode || row.resolutionCode;
      if (alreadyCarriedCodes.has(rootCode) || seenSourceCodes.has(rootCode)) {
        continue;
      }
      seenSourceCodes.add(rootCode);
      const nextCode = generateNextResolutionCode(targetMeetingNumber, [
        ...existingActionItems,
        ...openResolutions
      ]);
      openResolutions.push({
        ...row,
        id: `act_carry_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        resolutionCode: nextCode,
        meetingId: targetMeetingId,
        meetingNumber: targetMeetingNumber,
        meetingDate: targetMeetingDate,
        category: 'in_progress',
        followupStatus: effStatus === 'overdue' ? 'overdue' : 'in_progress',
        previousStatus:
          row.followupResult ||
          `منتقل‌شده از جلسه ${toPersianDigits(m.meetingNumber)} (${RESOLUTION_STATUS_META[effStatus].labelFa})`,
        carriedOverFromMeetingId: m.id,
        carriedOverFromResolutionCode: rootCode,
        attachments: [...(row.attachments || [])]
      });
    }
  }

  return openResolutions;
}
