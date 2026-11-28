// ============================================================================
// CAPA Unified Engine: Extensible Source Registry, Deficiency Aggregator,
// Duplicate Prevention, Source Integrity Checker, RBAC Matrix & Assistive Suggestions
// موتور یکپارچه اقدامات اصلاحی و پیشگیرانه (CAPA)
// ============================================================================

import {
  CAPAAuditEntry,
  CAPAItem,
  CAPAPermissionSet,
  CAPASourceDeficiencyItem,
  CAPASourceType,
  CAPASuggestionBundle,
  CAPASuggestionOption,
  CAPAWorkflowStage,
  UserProfile
} from '../types';
import { db } from './storage';

// ----------------------------------------------------------------------------
// 1. WORKFLOW STAGE DEFINITIONS & STATUS MAPPING
// ----------------------------------------------------------------------------

export interface CapaStageMeta {
  key: CAPAWorkflowStage;
  labelFa: string;
  shortLabelFa: string;
  stepOrder: number; // 1..7 for main linear flow, 0 for exception states
  isException?: boolean;
  toneCls: string;
}

export const CAPA_MAIN_STAGES: CapaStageMeta[] = [
  {
    key: 'new',
    labelFa: 'جدید',
    shortLabelFa: 'جدید',
    stepOrder: 1,
    toneCls: 'text-slate-700 bg-slate-100 border-slate-300'
  },
  {
    key: 'under_review',
    labelFa: 'در حال بررسی',
    shortLabelFa: 'بررسی',
    stepOrder: 2,
    toneCls: 'text-sky-800 bg-sky-50 border-sky-200'
  },
  {
    key: 'root_cause_analysis',
    labelFa: 'تعیین علت ریشه‌ای',
    shortLabelFa: 'علت ریشه‌ای',
    stepOrder: 3,
    toneCls: 'text-indigo-800 bg-indigo-50 border-indigo-200'
  },
  {
    key: 'pending_approval',
    labelFa: 'در انتظار تأیید اقدام',
    shortLabelFa: 'تأیید اقدام',
    stepOrder: 4,
    toneCls: 'text-amber-800 bg-amber-50 border-amber-200'
  },
  {
    key: 'in_progress',
    labelFa: 'در حال اجرا',
    shortLabelFa: 'در حال اجرا',
    stepOrder: 5,
    toneCls: 'text-teal-800 bg-teal-50 border-teal-200'
  },
  {
    key: 'pending_verification',
    labelFa: 'در انتظار راستی‌آزمایی',
    shortLabelFa: 'راستی‌آزمایی',
    stepOrder: 6,
    toneCls: 'text-violet-800 bg-violet-50 border-violet-200'
  },
  {
    key: 'closed',
    labelFa: 'بسته‌شده',
    shortLabelFa: 'بسته‌شده',
    stepOrder: 7,
    toneCls: 'text-emerald-800 bg-emerald-50 border-emerald-200'
  }
];

export const CAPA_EXCEPTION_STAGES: CapaStageMeta[] = [
  {
    key: 'needs_revision',
    labelFa: 'نیازمند اصلاح',
    shortLabelFa: 'نیازمند اصلاح',
    stepOrder: 0,
    isException: true,
    toneCls: 'text-amber-900 bg-amber-100 border-amber-300'
  },
  {
    key: 'on_hold',
    labelFa: 'متوقف‌شده',
    shortLabelFa: 'متوقف',
    stepOrder: 0,
    isException: true,
    toneCls: 'text-slate-700 bg-slate-200 border-slate-300'
  },
  {
    key: 'rejected',
    labelFa: 'ردشده',
    shortLabelFa: 'ردشده',
    stepOrder: 0,
    isException: true,
    toneCls: 'text-rose-800 bg-rose-50 border-rose-200'
  }
];

export const ALL_CAPA_STAGES: CapaStageMeta[] = [...CAPA_MAIN_STAGES, ...CAPA_EXCEPTION_STAGES];

export function resolveCapaWorkflowStage(capa: CAPAItem): CAPAWorkflowStage {
  if (capa.workflowStage) return capa.workflowStage;
  switch (capa.status) {
    case 'closed':
      return 'closed';
    case 'pending_verification':
      return 'pending_verification';
    case 'in_progress':
      return 'in_progress';
    default:
      return 'new';
  }
}

export function getStageMeta(stage: CAPAWorkflowStage): CapaStageMeta {
  return ALL_CAPA_STAGES.find(s => s.key === stage) || CAPA_MAIN_STAGES[0];
}

export function workflowStageToLegacyStatus(
  stage: CAPAWorkflowStage,
  dueDate?: string
): CAPAItem['status'] {
  if (stage === 'closed' || stage === 'rejected') return 'closed';
  if (stage === 'pending_verification') return 'pending_verification';
  if (dueDate && isIsoDatePast(dueDate)) return 'overdue';
  if (stage === 'in_progress' || stage === 'root_cause_analysis' || stage === 'pending_approval') {
    return 'in_progress';
  }
  return 'open';
}

export function isIsoDatePast(dateStr?: string): boolean {
  if (!dateStr) return false;
  const trimmed = dateStr.trim();
  // Only evaluate standard YYYY-MM-DD dates against today
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;
  const todayIso = new Date().toISOString().substring(0, 10);
  return trimmed < todayIso;
}

export function isCapaOverdue(capa: CAPAItem): boolean {
  const stage = resolveCapaWorkflowStage(capa);
  if (stage === 'closed' || stage === 'rejected') return false;
  return capa.status === 'overdue' || isIsoDatePast(capa.dueDate);
}

export function getRiskLabelFa(level?: 'low' | 'medium' | 'high' | 'critical'): string {
  switch (level) {
    case 'critical':
      return 'بحرانی';
    case 'high':
      return 'بالا';
    case 'medium':
      return 'متوسط';
    default:
      return 'پایین';
  }
}

export function getEffectivenessLabelFa(res?: CAPAItem['effectivenessResult']): string {
  switch (res) {
    case 'effective':
      return 'اثربخش (تأیید کامل)';
    case 'partially_effective':
      return 'اثربخشی نسبی (نیازمند پایش)';
    case 'ineffective':
      return 'غیراثربخش (نیازمند اقدام مجدد)';
    default:
      return 'در انتظار راستی‌آزمایی';
  }
}

// ----------------------------------------------------------------------------
// 2. ROLE-BASED ACCESS CONTROL (RBAC) FOR CAPA
// ----------------------------------------------------------------------------

export function getCapaPermissions(user: UserProfile): CAPAPermissionSet {
  const role = user.role;

  const isExecutiveOrAdmin =
    role === 'system_admin' || role === 'ceo' || role === 'plant_manager' || role === 'hse_manager';
  const isHseSpecialist =
    isExecutiveOrAdmin || role === 'hse_expert' || role === 'oh_engineer' || role === 'inspector';
  const isMedical = role === 'occ_physician' || role === 'clinic_doctor' || role === 'clinic_nurse';
  const isOperational = role === 'unit_supervisor' || role === 'contractor';
  const isExternalReadOnly = role === 'county_officer' || role === 'measuring_company';

  return {
    canView: true,
    canCreate: !isExternalReadOnly,
    canCreateDuplicateForSameSource: isExecutiveOrAdmin,
    canEditDetails: isHseSpecialist || isMedical || role === 'unit_supervisor',
    canApproveAction:
      isExecutiveOrAdmin || role === 'oh_engineer' || Boolean(user.canSignCapa),
    canSubmitExecution: !isExternalReadOnly,
    canVerifyAndClose:
      isExecutiveOrAdmin ||
      role === 'oh_engineer' ||
      role === 'inspector' ||
      role === 'occ_physician' ||
      Boolean(user.canSignCapa),
    canCloseWithException: isExecutiveOrAdmin,
    canViewConfidentialMedical: Boolean(user.canAccessMedicalData),
    roleSummaryFa: isExecutiveOrAdmin
      ? 'دسترسی کامل مدیریت، تأیید، راستی‌آزمایی، بستن و استثنا'
      : isHseSpecialist
      ? 'ایجاد، تحلیل علت ریشه‌ای، پیگیری و راستی‌آزمایی تخصصی HSE'
      : isMedical
      ? 'ایجاد و پیگیری اقدامات سلامت شغلی با دسترسی مجاز پزشکی'
      : isOperational
      ? 'ثبت گزارش، اجرای اقدام و بارگذاری شواهد اجرا'
      : 'مشاهده و گزارش‌گیری نظارتی (فقط خواندنی)'
  };
}

// ----------------------------------------------------------------------------
// 3. EXTENSIBLE SOURCE REGISTRY (ACTIVE SYSTEM MODULES ONLY)
// ----------------------------------------------------------------------------

export interface CapaSourceDefinition {
  sourceType: CAPASourceType;
  moduleKey: string;
  labelFa: string;
  shortLabelFa: string;
  descriptionFa: string;
  isConfidentialMedical?: boolean;
  extractDeficiencies: (user: UserProfile, allCapas: CAPAItem[]) => CAPASourceDeficiencyItem[];
}

export function findExistingCapasForSource(
  capas: CAPAItem[],
  sourceType: CAPASourceType,
  sourceRecordId: string,
  sourceSubItemId?: string
): CAPAItem[] {
  return capas.filter(c => {
    if (c.sourceRef) {
      const sameRecord = c.sourceRef.sourceRecordId === sourceRecordId;
      const sameSub = sourceSubItemId
        ? c.sourceRef.sourceSubItemId === sourceSubItemId
        : !c.sourceRef.sourceSubItemId;
      if (sameRecord && sameSub && (c.sourceRef.sourceType === sourceType || c.origin === sourceType)) {
        return true;
      }
    }
    // Backward compatibility with legacy CAPAs that embedded record ID in description
    if (!sourceSubItemId && c.origin === sourceType && c.description.includes(sourceRecordId)) {
      return true;
    }
    return false;
  });
}

function readOtherModuleRecords(
  companyId: string,
  moduleKey: string,
  fallbackSeeds: { id: string; title: string; subtitle: string; meta: string; status: string; notes: string; createdAt: string }[]
) {
  try {
    const raw = window.localStorage.getItem(`iohse_other_records_${companyId}_${moduleKey}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallbackSeeds;
}

const OTHER_MODULE_FALLBACK_DEFECT_SEEDS: Record<
  string,
  { id: string; title: string; subtitle: string; meta: string; status: string; notes: string; createdAt: string }[]
> = {
  'mod-com': [
    {
      id: 'com_1',
      title: 'صورت‌جلسه شماره ۸/۱۴۰۵ - نشست آبان ماه',
      subtitle: 'کمیته حفاظت فنی و بهداشت کار',
      meta: 'تاریخ: ۱۴۰۵/۰۸/۰۵',
      status: 'مصوب و ابلاغ‌شده',
      notes: 'تسریع در ساخت کابین آکوستیک سالن ذوب و تمدید کالیبراسیون سنسورهای گازسنجی.',
      createdAt: '۱۴۰۵/۰۸/۰۵'
    }
  ],
  'mod-trn': [
    {
      id: 'trn_2',
      title: 'ارگونومی پیشرفته و تکنیک‌های کاهش خستگی اسکلتی در صنایع فولاد',
      subtitle: 'مدرس: مهندس کاظمی',
      meta: 'مدت: ۶ ساعت • شیفت ۲',
      status: 'در حال ثبت‌نام',
      notes: 'تکمیل آموزش صلاحیت برای اپراتورهای بسته‌بندی و بارگیری نورد.',
      createdAt: '۱۴۰۵/۰۸/۰۸'
    }
  ],
  'mod-ppe': [
    {
      id: 'ppe_3',
      title: 'کفش نسوز سرپنجه کامپوزیت ریخته‌گری',
      subtitle: 'استاندارد EN ISO 20345 S3',
      meta: 'موجودی انبار: ۲۴ جفت',
      status: 'نیاز به شارژ انبار',
      notes: 'موجودی کمتر از نقطه سفارش ایمن؛ درخواست خرید ۵۰ جفت ثبت شده است.',
      createdAt: '۱۴۰۵/۰۸/۱۰'
    }
  ],
  'mod-moc': [
    {
      id: 'moc_1',
      title: 'MOC-1405-04: تعویض سیستم هیدرولیک بازوی لانس با مدل فشار بالا',
      subtitle: 'واحد ذوب و تعمیرات مکانیک',
      meta: 'کد پیگیری: MOC-1405-04',
      status: 'در مرحله ارزیابی ریسک HSE',
      notes: 'نیاز به اصلاح دستورالعمل نگهداری، بازنگری PPE و آموزش پرسنل پیش از بهره‌برداری.',
      createdAt: '۱۴۰۵/۰۸/۱۱'
    }
  ]
};

export const CAPA_SOURCE_REGISTRY: CapaSourceDefinition[] = [
  {
    sourceType: 'inspection',
    moduleKey: 'mod-ins',
    labelFa: 'چک‌لیست‌ها و بازرسی‌ها',
    shortLabelFa: 'چک‌لیست و بازرسی',
    descriptionFa: 'بندهای نامطلوب (امتیاز ۰) و ناقص (امتیاز ۱) ثبت‌شده در چک‌لیست‌های بازرسی واحدها',
    extractDeficiencies: (_user, allCapas) => {
      const items: CAPASourceDeficiencyItem[] = [];
      const records = db.getInspectionRecords();
      records.forEach(rec => {
        rec.findings.forEach(f => {
          if (f.isNotApplicable || f.status === 'compliant' || f.status === 'na') return;
          const subId = `row_${f.rowNumber}`;
          const linked = findExistingCapasForSource(allCapas, 'inspection', rec.id, subId);
          items.push({
            uniqueKey: `inspection::${rec.id}::${subId}`,
            sourceType: 'inspection',
            sourceModuleKey: 'mod-ins',
            sourceModuleLabelFa: 'چک‌لیست‌ها و بازرسی‌ها',
            sourceRecordId: rec.id,
            sourceSubItemId: subId,
            recordCode: `${rec.uniqueNumber} / ردیف ${f.rowNumber}`,
            defectTypeLabelFa: f.status === 'non_compliant' ? 'نامطلوب (امتیاز ۰)' : 'ناقص (امتیاز ۱)',
            title: `رفع نقص چک‌لیست «${rec.checklistTitle}» — ردیف ${f.rowNumber}`,
            deficiencyDescription: `${f.question}${f.comment ? ` | مشاهده بازرس: ${f.comment}` : ''}`,
            locationOrUnit: rec.workshopName,
            equipmentName: rec.equipmentName || f.equipmentCode,
            detectedDate: rec.inspectionDate,
            reporterName: rec.inspectorName,
            riskLevel:
              f.severity === 'high' || f.status === 'non_compliant'
                ? 'high'
                : f.severity === 'low'
                ? 'low'
                : 'medium',
            currentFollowupStatusFa:
              linked.length > 0
                ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                : 'بدون اقدام اصلاحی ثبت‌شده',
            suggestedActionHint: f.correctiveAction,
            existingCapaIds: linked.map(c => c.id)
          });
        });
      });
      return items;
    }
  },
  {
    sourceType: 'permit',
    moduleKey: 'mod-ptw',
    labelFa: 'مجوزهای کار و کارهای پرخطر (PTW)',
    shortLabelFa: 'مجوز کار پرخطر',
    descriptionFa: 'مغایرت‌های چک‌لیست ایمنی مجوزها، موارد تعلیق‌شده و انحرافات گازسنجی/ایزولاسیون',
    extractDeficiencies: (_user, allCapas) => {
      const items: CAPASourceDeficiencyItem[] = [];
      const permits = db.getPermits();
      permits.forEach(p => {
        const failedRows = (p.standardInspectionChecklist || []).filter(r => r.answer === 'no');
        const isSuspended =
          p.status === 'suspended' ||
          p.closureRecord?.outcome === 'suspended_cancelled' ||
          p.gasTestResults?.isSafe === false;

        if (failedRows.length === 0 && !isSuspended) return;

        const linked = findExistingCapasForSource(allCapas, 'permit', p.id);
        const failSummary = failedRows
          .map(r => `بند ${r.rowNumber}: ${r.question} (علت: ${r.whyNoReason || 'ثبت نشده'})`)
          .join(' ؛ ');

        items.push({
          uniqueKey: `permit::${p.id}`,
          sourceType: 'permit',
          sourceModuleKey: 'mod-ptw',
          sourceModuleLabelFa: 'مجوزهای کار و کارهای پرخطر',
          sourceRecordId: p.id,
          recordCode: p.permitNumber,
          defectTypeLabelFa: isSuspended ? 'مجوز تعلیق/مغایرت بحرانی' : `${failedRows.length} بند عدم انطباق بازرسی`,
          title: `رفع عدم انطباق مجوز کار «${p.title}» (${p.permitNumber})`,
          deficiencyDescription:
            failSummary ||
            `مجوز کار شماره ${p.permitNumber} به علت شرایط ناایمن یا تعلیق نیازمند بررسی ریشه‌ای و اقدام اصلاحی است.`,
          locationOrUnit: p.location,
          detectedDate: p.startDate,
          reporterName: p.safetyOfficerName || p.supervisorName,
          riskLevel: isSuspended || p.gasTestResults?.isSafe === false ? 'critical' : 'high',
          currentFollowupStatusFa:
            linked.length > 0
              ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
              : `وضعیت مجوز: ${p.status === 'suspended' ? 'تعلیق‌شده' : 'دارای بند عدم انطباق'}`,
          existingCapaIds: linked.map(c => c.id)
        });
      });
      return items;
    }
  },
  {
    sourceType: 'incident',
    moduleKey: 'mod-inc',
    labelFa: 'حوادث و خسارات تجهیزاتی/زیست‌محیطی',
    shortLabelFa: 'حوادث',
    descriptionFa: 'حوادث منجر به آسیب، خسارت تجهیزات و نشت زیست‌محیطی ثبت‌شده در ماژول حوادث',
    extractDeficiencies: (_user, allCapas) => {
      return db
        .getIncidents()
        .filter(
          inc =>
            inc.type === 'injury_incident' ||
            inc.type === 'equipment_damage' ||
            inc.type === 'environmental_spill'
        )
        .map(inc => {
          const linked = findExistingCapasForSource(allCapas, 'incident', inc.id);
          const legacyLinked =
            inc.capaCreatedId && allCapas.some(c => c.id === inc.capaCreatedId)
              ? Array.from(new Set([...linked.map(c => c.id), inc.capaCreatedId]))
              : linked.map(c => c.id);
          const firstCapa = allCapas.find(c => c.id === legacyLinked[0]);

          return {
            uniqueKey: `incident::${inc.id}`,
            sourceType: 'incident',
            sourceModuleKey: 'mod-inc',
            sourceModuleLabelFa: 'حوادث و شبه‌حوادث',
            sourceRecordId: inc.id,
            recordCode: inc.incidentNumber,
            defectTypeLabelFa:
              inc.type === 'injury_incident'
                ? 'حادثه منجر به آسیب'
                : inc.type === 'equipment_damage'
                ? 'خسارت تجهیزاتی'
                : 'نشت زیست‌محیطی',
            title: `پیشگیری از تکرار حادثه: ${inc.title}`,
            deficiencyDescription: inc.description,
            locationOrUnit: inc.location,
            detectedDate: inc.occurredDate,
            reporterName: inc.investigatorName,
            riskLevel:
              inc.severity === 'fatal' || inc.severity === 'major'
                ? 'critical'
                : inc.severity === 'moderate'
                ? 'high'
                : 'medium',
            currentFollowupStatusFa: firstCapa
              ? `متصل به ${firstCapa.code} (${getStageMeta(resolveCapaWorkflowStage(firstCapa)).labelFa})`
              : 'بدون اقدام اصلاحی متصل',
            existingRootCauses5Why: inc.rootCauses5Why,
            existingImmediateAction: inc.immediateActionsTaken,
            existingCapaIds: legacyLinked
          };
        });
    }
  },
  {
    sourceType: 'unsafe_act_condition',
    moduleKey: 'mod-inc',
    labelFa: 'رفتارها، شرایط ناایمن و شبه‌حوادث',
    shortLabelFa: 'شرایط ناایمن و شبه‌حادثه',
    descriptionFa: 'گزارش‌های شبه‌حادثه (Near Miss) و شرایط یا رفتارهای ناایمن ثبت‌شده در محیط کار',
    extractDeficiencies: (_user, allCapas) => {
      return db
        .getIncidents()
        .filter(inc => inc.type === 'near_miss' || inc.type === 'unsafe_condition')
        .map(inc => {
          const linked = findExistingCapasForSource(allCapas, 'unsafe_act_condition', inc.id);
          const alsoInc = findExistingCapasForSource(allCapas, 'incident', inc.id);
          const combinedIds = Array.from(
            new Set([
              ...linked.map(c => c.id),
              ...alsoInc.map(c => c.id),
              ...(inc.capaCreatedId && allCapas.some(c => c.id === inc.capaCreatedId)
                ? [inc.capaCreatedId]
                : [])
            ])
          );
          const firstCapa = allCapas.find(c => c.id === combinedIds[0]);

          return {
            uniqueKey: `unsafe_act_condition::${inc.id}`,
            sourceType: 'unsafe_act_condition',
            sourceModuleKey: 'mod-inc',
            sourceModuleLabelFa: 'رفتارها و شرایط ناایمن',
            sourceRecordId: inc.id,
            recordCode: inc.incidentNumber,
            defectTypeLabelFa: inc.type === 'near_miss' ? 'شبه‌حادثه (Near Miss)' : 'شرایط / رفتار ناایمن',
            title: `رفع ${inc.type === 'near_miss' ? 'علل شبه‌حادثه' : 'شرایط ناایمن'}: ${inc.title}`,
            deficiencyDescription: inc.description,
            locationOrUnit: inc.location,
            detectedDate: inc.occurredDate,
            reporterName: inc.investigatorName,
            riskLevel:
              inc.severity === 'major' || inc.severity === 'fatal'
                ? 'critical'
                : inc.severity === 'moderate'
                ? 'high'
                : 'medium',
            currentFollowupStatusFa: firstCapa
              ? `متصل به ${firstCapa.code} (${getStageMeta(resolveCapaWorkflowStage(firstCapa)).labelFa})`
              : 'نیازمند تعریف اقدام اصلاحی',
            existingRootCauses5Why: inc.rootCauses5Why,
            existingImmediateAction: inc.immediateActionsTaken,
            existingCapaIds: combinedIds
          };
        });
    }
  },
  {
    sourceType: 'risk_assessment',
    moduleKey: 'mod-risk',
    labelFa: 'ارزیابی ریسک‌ها (ماتریس ۵×۵ و FMEA)',
    shortLabelFa: 'ارزیابی ریسک / FMEA',
    descriptionFa: 'ریسک‌های باز در ماتریس ۵×۵ و ردیف‌های پرریسک/بحرانی یا شدت بالا در ارزیابی FMEA نیازمند پیاده‌سازی کنترل‌های مهندسی و مدیریتی',
    extractDeficiencies: (_user, allCapas) => {
      const matrixItems = db
        .getRisks()
        .filter(r => r.status !== 'verified_closed')
        .map(r => {
          const linked = findExistingCapasForSource(allCapas, 'risk_assessment', r.id);
          return {
            uniqueKey: `risk_assessment::${r.id}`,
            sourceType: 'risk_assessment' as const,
            sourceModuleKey: 'mod-risk',
            sourceModuleLabelFa: 'ارزیابی ریسک‌ها و مخاطرات (۵×۵)',
            sourceRecordId: r.id,
            recordCode: `RSK-${r.id.slice(-4).toUpperCase()}`,
            defectTypeLabelFa: `امتیاز ریسک ${r.initialRiskScore} (${getRiskLabelFa(r.initialRiskLevel)})`,
            title: `کنترل خطر «${r.activityOrProcess}» در ${r.workshopName}`,
            deficiencyDescription: `خطر شناسایی‌شده: ${r.hazardDescription} | پیامد احتمالی: ${r.potentialConsequences} | کنترل‌های فعلی: ${r.existingControls}`,
            locationOrUnit: r.workshopName,
            detectedDate: r.deadlineDate,
            reporterName: r.assignedResponsible,
            riskLevel: r.initialRiskLevel,
            currentFollowupStatusFa:
              linked.length > 0
                ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                : r.status === 'action_in_progress'
                ? 'در مرحله اقدام ریسک'
                : 'ریسک باز',
            suggestedActionHint: r.proposedAdditionalControls,
            existingCapaIds: linked.map(c => c.id)
          };
        });

      const fmeaCfg = db.getFmeaConfig();
      const fmeaItems = db.getFmeaAssessments().flatMap(a =>
        a.rows
          .filter(row => row.actionStatus !== 'verified_closed' && row.actionStatus !== 'cancelled')
          .map(row => {
            const linked = findExistingCapasForSource(allCapas, 'risk_assessment', a.id, row.id);
            const rpn =
              row.initialSeverity && row.initialOccurrence && row.initialDetection
                ? row.initialSeverity * row.initialOccurrence * row.initialDetection
                : null;
            const matchedLevel = rpn
              ? fmeaCfg.rpnLevels.find(l => rpn >= l.minRpn && rpn <= l.maxRpn)
              : null;
            const riskLevel: 'low' | 'medium' | 'high' | 'critical' =
              matchedLevel?.key === 'critical' || (row.initialSeverity ?? 0) >= fmeaCfg.highSeverityThreshold
                ? 'critical'
                : matchedLevel?.key === 'high'
                ? 'high'
                : matchedLevel?.key === 'medium'
                ? 'medium'
                : 'low';

            return {
              uniqueKey: `risk_assessment::${a.id}::${row.id}`,
              sourceType: 'risk_assessment' as const,
              sourceModuleKey: 'mod-risk',
              sourceModuleLabelFa: 'ارزیابی ریسک FMEA',
              sourceRecordId: a.id,
              sourceSubItemId: row.id,
              recordCode: `${a.assessmentNumber} #${row.rowNumber}`,
              defectTypeLabelFa: `FMEA — RPN: ${rpn ?? 'ناقص'} (S:${row.initialSeverity ?? '-'} O:${row.initialOccurrence ?? '-'} D:${row.initialDetection ?? '-'})`,
              title: `FMEA: ${row.failureMode || 'حالت شکست بدون عنوان'}`,
              deficiencyDescription: `فرایند/تجهیز: ${row.componentOrProcess} | علت بالقوه: ${row.potentialCause} | اثر بالقوه: ${row.potentialEffect}`,
              locationOrUnit: `${a.departmentName} — ${a.workshopOrArea}`,
              detectedDate: row.actionDueDate || a.startDate,
              reporterName: row.actionOwner || a.preparerName,
              riskLevel,
              currentFollowupStatusFa:
                linked.length > 0
                  ? `متصل به ${linked[0].code} (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                  : row.actionStatus === 'not_defined'
                  ? 'بدون اقدام اصلاحی — نیازمند CAPA'
                  : 'اقدام باز FMEA',
              suggestedActionHint: row.recommendedAction,
              existingCapaIds: linked.map(c => c.id)
            };
          })
      );

      return [...fmeaItems, ...matrixItems];
    }
  },
  {
    sourceType: 'hazard_monitoring',
    moduleKey: 'mod-oh',
    labelFa: 'عوامل زیان‌آور محیط کار و پایش‌های بهداشت حرفه‌ای',
    shortLabelFa: 'عوامل زیان‌آور و پایش',
    descriptionFa: 'اندازه‌گیری‌های فراتر از حد مجاز (OEL/TLV) در پایش‌های صدا، گردوغبار، گازها، روشنایی و تنش حرارتی',
    extractDeficiencies: (_user, allCapas) => {
      return db
        .getHazards()
        .filter(h => h.isExceeded || h.complianceStatus !== 'compliant')
        .map(h => {
          const linked = findExistingCapasForSource(allCapas, 'hazard_monitoring', h.id);
          return {
            uniqueKey: `hazard_monitoring::${h.id}`,
            sourceType: 'hazard_monitoring',
            sourceModuleKey: 'mod-oh',
            sourceModuleLabelFa: 'عوامل زیان‌آور و پایش بهداشت حرفه‌ای',
            sourceRecordId: h.id,
            recordCode: `OH-${h.samplePointCode || h.id.slice(-4).toUpperCase()}`,
            defectTypeLabelFa:
              h.complianceStatus === 'critical' ? 'فراتر از حد مجاز (بحرانی)' : 'سطح اقدام / هشدار (Action Level)',
            title: `کنترل عامل زیان‌آور «${h.hazardNameFa}» در ${h.workshopName}`,
            deficiencyDescription: `مقدار اندازه‌گیری‌شده: ${h.measuredValue} ${h.unit} در برابر حد مجاز استاندارد ${h.thresholdLimitValue} ${h.unit} (نقطه نمونه‌برداری: ${h.samplePointCode}، مرجع: ${h.referenceStandard}).`,
            locationOrUnit: `${h.workshopName} — ${h.samplePointCode}`,
            detectedDate: h.measurementDate,
            reporterName: h.surveyCompany,
            riskLevel: h.complianceStatus === 'critical' ? 'critical' : 'high',
            currentFollowupStatusFa:
              linked.length > 0
                ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                : 'نیازمند مداخله مهندسی و کنترل مواجهه',
            suggestedActionHint: h.controlMeasure,
            existingCapaIds: linked.map(c => c.id)
          };
        });
    }
  },
  {
    sourceType: 'ergonomics',
    moduleKey: 'mod-erg',
    labelFa: 'ارزیابی‌های ارگونومی ایستگاه‌های کار',
    shortLabelFa: 'ارگونومی',
    descriptionFa: 'ارزیابی‌های REBA/RULA/NIOSH/ROSA/OWAS/QEC با سطح اقدام ۲ و بالاتر نیازمند اصلاح ایستگاه کار',
    extractDeficiencies: (_user, allCapas) => {
      return db
        .getErgonomics()
        .filter(e => e.actionLevel >= 2 || (e.riskCategory !== 'low' && e.riskCategory !== 'negligible'))
        .map(e => {
          const linked = findExistingCapasForSource(allCapas, 'ergonomics', e.id);
          return {
            uniqueKey: `ergonomics::${e.id}`,
            sourceType: 'ergonomics',
            sourceModuleKey: 'mod-erg',
            sourceModuleLabelFa: 'ارزیابی ارگونومی',
            sourceRecordId: e.id,
            recordCode: `ERG-${e.method}-${e.id.slice(-3)}`,
            defectTypeLabelFa: `روش ${e.method} · سطح اقدام ${e.actionLevel}`,
            title: `اصلاح ارگونومیک ایستگاه کار «${e.jobTitle}» (${e.method})`,
            deficiencyDescription: `امتیاز ارزیابی ${e.method}: ${e.rawScore} (سطح اقدام ${e.actionLevel}). ${e.postureDescription || ''}`,
            locationOrUnit: e.workshopName,
            detectedDate: e.evaluationDate,
            reporterName: e.evaluatorName,
            riskLevel:
              e.riskCategory === 'very_high'
                ? 'critical'
                : e.riskCategory === 'high'
                ? 'high'
                : 'medium',
            currentFollowupStatusFa:
              linked.length > 0
                ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                : 'نیازمند اصلاح ایستگاه کار',
            suggestedActionHint: (e.correctiveProposals || []).join(' ؛ '),
            existingCapaIds: linked.map(c => c.id)
          };
        });
    }
  },
  {
    sourceType: 'occupational_medicine',
    moduleKey: 'mod-ohm',
    labelFa: 'معاینات و پرونده‌های طب کار (با حفظ محرمانگی)',
    shortLabelFa: 'طب کار (محرمانه)',
    descriptionFa: 'موارد دارای محدودیت شغلی یا عدم تناسب موقت نیازمند تطبیق محیط کار — بدون افشای جزئیات بالینی در CAPA عمومی',
    isConfidentialMedical: true,
    extractDeficiencies: (user, allCapas) => {
      const canSeeClinical = Boolean(user.canAccessMedicalData);
      return db
        .getMedicalExams()
        .filter(m => m.fitnessVerdict !== 'fit')
        .map(m => {
          const linked = findExistingCapasForSource(allCapas, 'occupational_medicine', m.id);
          const restrictionsText =
            m.workRestrictions && m.workRestrictions.length > 0
              ? m.workRestrictions.join(' ؛ ')
              : 'نیاز به تطبیق محیط کار و بررسی جابه‌جایی/کنترل مواجهه طبق نظر پزشک طب کار';

          // Strictly exclude clinical diagnoses for non-medical users and in public CAPA description
          const safeDescription = canSeeClinical
            ? `ارجاع پیگیری محیط کار از پرونده طب کار (شناسه ${m.id}): وضعیت تناسب شغلی «${
                m.fitnessVerdict === 'fit_with_restriction' ? 'بلامانع مشروط' : 'عدم صلاحیت موقت/دائم'
              }». محدودیت‌های شغلی اعلام‌شده: ${restrictionsText}. (جزئیات تشخیصی بالینی در پرونده الکترونیک سلامت محرمانه باقی می‌ماند)`
            : `مورد ارجاعی از واحد طب کار نیازمند تطبیق محیط کار / رعایت محدودیت شغلی (شناسه پیگیری ${m.id}). محدودیت اداری-شغلی: ${restrictionsText}. [اطلاعات بالینی مطابق اصول رازداری پزشکی محرمانه است]`;

          return {
            uniqueKey: `occupational_medicine::${m.id}`,
            sourceType: 'occupational_medicine',
            sourceModuleKey: 'mod-ohm',
            sourceModuleLabelFa: 'معاینات و پرونده‌های طب کار',
            sourceRecordId: m.id,
            recordCode: `OHM-${m.id.slice(-4).toUpperCase()}`,
            defectTypeLabelFa:
              m.fitnessVerdict === 'fit_with_restriction'
                ? 'تناسب شغلی مشروط (نیاز به تطبیق محیط کار)'
                : 'عدم صلاحیت شغلی (نیاز به پیگیری فوری)',
            title: `تطبیق محیط کار و اعمال محدودیت شغلی — کد ارجاع ${m.id.slice(-4).toUpperCase()}`,
            deficiencyDescription: safeDescription,
            locationOrUnit: canSeeClinical ? `شاغل: ${m.employeeName}` : 'واحد عملیاتی مرتبط (ارجاع محرمانه طب کار)',
            detectedDate: m.examDate,
            reporterName: m.physicianName,
            riskLevel: m.fitnessVerdict === 'unfit' ? 'critical' : 'high',
            currentFollowupStatusFa:
              linked.length > 0
                ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                : 'در انتظار اقدام تطبیق محیط کار',
            suggestedActionHint: restrictionsText,
            isConfidentialMedical: true,
            existingCapaIds: linked.map(c => c.id)
          };
        });
    }
  },
  {
    sourceType: 'equipment',
    moduleKey: 'mod-equip',
    labelFa: 'تجهیزات، ماشین‌آلات، تأسیسات و نگهداری',
    shortLabelFa: 'تجهیزات و نگهداری',
    descriptionFa: 'تجهیزات خارج از سرویس، نیازمند سرویس، دارای نقص فعال یا گواهی منقضی در شناسنامه بارکد دارایی‌ها',
    extractDeficiencies: (_user, allCapas) => {
      return db
        .getEquipment()
        .filter(eq => eq.status !== 'operational' || (eq.activeDefectsCount ?? 0) > 0)
        .map(eq => {
          const linked = findExistingCapasForSource(allCapas, 'equipment', eq.id);
          const latestDefectEvent = (eq.barcodeHistory || []).find(
            ev => ev.eventType === 'defect' || ev.eventType === 'malfunction'
          );
          return {
            uniqueKey: `equipment::${eq.id}`,
            sourceType: 'equipment',
            sourceModuleKey: 'mod-equip',
            sourceModuleLabelFa: 'ایمنی تجهیزات و دارایی‌ها',
            sourceRecordId: eq.id,
            recordCode: eq.code,
            defectTypeLabelFa:
              eq.status === 'out_of_service'
                ? 'خارج از سرویس'
                : eq.status === 'needs_service'
                ? 'نیازمند سرویس / تعمیر'
                : `${eq.activeDefectsCount || 1} نقص فعال ثبت‌شده`,
            title: `رفع نقص و بازگردانی ایمن تجهیز «${eq.typeNameFa}» (${eq.code})`,
            deficiencyDescription: latestDefectEvent
              ? `${latestDefectEvent.title}: ${latestDefectEvent.details}`
              : `تجهیز ${eq.typeNameFa} با کد ${eq.code} در موقعیت «${eq.location}» در وضعیت ${
                  eq.status === 'out_of_service' ? 'خارج از سرویس' : 'نیازمند سرویس'
                } قرار دارد. اعتبار گواهی: ${eq.certificateExpiryDate}.`,
            locationOrUnit: eq.departmentName || eq.location,
            equipmentName: `${eq.typeNameFa} (${eq.code})`,
            detectedDate: eq.lastInspectionDate,
            reporterName: eq.assignedPerson,
            riskLevel: eq.status === 'out_of_service' ? 'critical' : 'high',
            currentFollowupStatusFa:
              linked.length > 0
                ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                : eq.status === 'out_of_service'
                ? 'متوقف و نیازمند تعمیر فوری'
                : 'نیازمند سرویس و اقدام اصلاحی',
            suggestedActionHint: eq.lastCorrectiveAction,
            existingCapaIds: linked.map(c => c.id)
          };
        });
    }
  },
  {
    sourceType: 'legal_committee',
    moduleKey: 'mod-com',
    labelFa: 'الزامات قانونی و مصوبات کمیته حفاظت فنی',
    shortLabelFa: 'الزامات و کمیته',
    descriptionFa: 'مصوبات باز کمیته حفاظت فنی و بهداشت کار (ماده ۹۳ قانون کار) و تکالیف قانونی/آیین‌نامه‌ای',
    extractDeficiencies: (_user, allCapas) => {
      const resolutions = db.getAllCommitteeResolutions();
      return resolutions
        .filter(
          r =>
            !r.noActionRequired &&
            r.followupStatus !== 'completed' &&
            r.followupStatus !== 'cancelled'
        )
        .map(r => {
          const linked = findExistingCapasForSource(allCapas, 'legal_committee', r.meetingId, r.id);
          return {
            uniqueKey: `legal_committee::${r.meetingId}::${r.id}`,
            sourceType: 'legal_committee',
            sourceModuleKey: 'mod-com',
            sourceModuleLabelFa: 'کمیته حفاظت فنی و بهداشت کار',
            sourceRecordId: r.meetingId,
            sourceSubItemId: r.id,
            recordCode: r.resolutionCode,
            defectTypeLabelFa:
              r.followupStatus === 'overdue'
                ? 'مصوبه سررسیدگذشته کمیته'
                : r.category === 'in_progress'
                ? 'مورد در دست اقدام کمیته'
                : 'مصوبه جدید کمیته',
            title: `پیگیری اجرایی مصوبه کمیته (${r.resolutionCode}): ${r.topicTitle || r.description.slice(0, 50)}`,
            deficiencyDescription: `${r.description} — مسئول اجرا: ${r.executorUnitOrPerson || 'تعیین‌نشده'} | مهلت: ${r.dueDate || 'نامشخص'} (جلسه ${r.meetingNumber})`,
            locationOrUnit: r.executorUnitOrPerson || 'کمیته حفاظت فنی و بهداشت کار',
            detectedDate: r.meetingDate || new Date().toISOString().substring(0, 10),
            reporterName: r.followerUnitOrPerson || 'دبیر کمیته حفاظت فنی',
            riskLevel: r.followupStatus === 'overdue' ? 'critical' : 'high',
            currentFollowupStatusFa:
              linked.length > 0
                ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                : r.followupResult || 'مصوب و در انتظار اجرا',
            existingCapaIds: linked.map(c => c.id)
          };
        });
    }
  },
  {
    sourceType: 'training',
    moduleKey: 'mod-trn',
    labelFa: 'آموزش و صلاحیت‌های ایمنی',
    shortLabelFa: 'آموزش و صلاحیت',
    descriptionFa: 'دوره‌های آموزشی تکمیل‌نشده، لغو/تعویق‌شده یا شکاف‌های صلاحیت شغلی',
    extractDeficiencies: (_user, allCapas) => {
      const compId = db.getActiveCompanyId();
      const trnRecords = readOtherModuleRecords(
        compId,
        'mod-trn',
        OTHER_MODULE_FALLBACK_DEFECT_SEEDS['mod-trn']
      );
      return trnRecords
        .filter((r: any) => r.status !== 'تکمیل‌شده')
        .map((r: any) => {
          const linked = findExistingCapasForSource(allCapas, 'training', r.id);
          return {
            uniqueKey: `training::${r.id}`,
            sourceType: 'training',
            sourceModuleKey: 'mod-trn',
            sourceModuleLabelFa: 'آموزش و صلاحیت‌ها',
            sourceRecordId: r.id,
            recordCode: `TRN-${String(r.id).slice(-4).toUpperCase()}`,
            defectTypeLabelFa: r.status || 'نیاز آموزشی باز',
            title: `تکمیل و رفع شکاف آموزشی: ${r.title}`,
            deficiencyDescription: `${r.notes || r.title} | ${r.meta || ''}`,
            locationOrUnit: r.subtitle || 'واحد آموزش HSE',
            detectedDate: r.createdAt || new Date().toISOString().substring(0, 10),
            reporterName: 'مسئول آموزش ایمنی',
            riskLevel: String(r.status || '').includes('لغو') ? 'high' : 'medium',
            currentFollowupStatusFa:
              linked.length > 0
                ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                : r.status || 'تکمیل‌نشده',
            existingCapaIds: linked.map(c => c.id)
          };
        });
    }
  },
  {
    sourceType: 'other',
    moduleKey: 'mod-ppe',
    labelFa: 'سایر موارد ثبت‌شده (مواد شیمیایی، PPE، محیط زیست، MOC، پیمانکاران)',
    shortLabelFa: 'سایر ماژول‌ها',
    descriptionFa: 'عدم انطباق‌های مواد شیمیایی پرخطر، کمبود PPE، درخواست‌های MOC، پیمانکاران تعلیق‌شده و پسماند',
    extractDeficiencies: (_user, allCapas) => {
      const compId = db.getActiveCompanyId();
      const items: CAPASourceDeficiencyItem[] = [];

      // High-risk chemicals (NFPA >= 3)
      db.getChemicals()
        .filter(
          ch =>
            ch.nfpa.health >= 3 || ch.nfpa.flammability >= 3 || ch.nfpa.instability >= 3
        )
        .forEach(ch => {
          const linked = findExistingCapasForSource(allCapas, 'other', ch.id);
          const chemTitle = ch.chemicalName || ch.tradeName;
          items.push({
            uniqueKey: `other::${ch.id}`,
            sourceType: 'other',
            sourceModuleKey: 'mod-chem',
            sourceModuleLabelFa: 'مواد شیمیایی و SDS',
            sourceRecordId: ch.id,
            recordCode: `CHM-${ch.casNumber || ch.id.slice(-4)}`,
            defectTypeLabelFa: `ماده شیمیایی پرخطر (NFPA H:${ch.nfpa.health}/F:${ch.nfpa.flammability})`,
            title: `تکمیل کنترل‌های نگهداری و ایمنی ماده شیمیایی «${chemTitle}»`,
            deficiencyDescription: `ماده «${chemTitle}» (CAS: ${ch.casNumber}) با کلاس خطر «${ch.hazardClass}» دارای رتبه خطر بالای NFPA است. محل نگهداری: ${ch.storageLocation}.`,
            locationOrUnit: ch.storageLocation,
            detectedDate: ch.sdsRevisionDate || new Date().toISOString().substring(0, 10),
            reporterName: 'واحد مدیریت مواد شیمیایی',
            riskLevel: ch.nfpa.health >= 4 || ch.nfpa.flammability >= 4 ? 'critical' : 'high',
            currentFollowupStatusFa:
              linked.length > 0
                ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                : 'نیازمند ممیزی انبارش و SDS',
            existingCapaIds: linked.map(c => c.id)
          });
        });

      // PPE / MOC / ENV / CON non-compliant items from OtherModulesView
      const otherKeys: { key: string; label: string }[] = [
        { key: 'mod-ppe', label: 'وسایل حفاظت فردی (PPE)' },
        { key: 'mod-moc', label: 'مدیریت تغییر (MOC)' },
        { key: 'mod-env', label: 'محیط زیست و پسماند' },
        { key: 'mod-con', label: 'ایمنی پیمانکاران' },
        { key: 'mod-emg', label: 'شرایط اضطراری و مانور' }
      ];

      otherKeys.forEach(({ key, label }) => {
        const recs = readOtherModuleRecords(
          compId,
          key,
          OTHER_MODULE_FALLBACK_DEFECT_SEEDS[key] || []
        );
        recs
          .filter((r: any) => {
            const st = String(r.status || '');
            return (
              st.includes('نیاز') ||
              st.includes('تعلیق') ||
              st.includes('منقضی') ||
              st.includes('ارزیابی') ||
              st.includes('اصلاحی')
            );
          })
          .forEach((r: any) => {
            const linked = findExistingCapasForSource(allCapas, 'other', r.id);
            items.push({
              uniqueKey: `other::${r.id}`,
              sourceType: 'other',
              sourceModuleKey: key,
              sourceModuleLabelFa: label,
              sourceRecordId: r.id,
              recordCode: `${key.replace('mod-', '').toUpperCase()}-${String(r.id).slice(-4)}`,
              defectTypeLabelFa: r.status || 'نیازمند پیگیری',
              title: `پیگیری عدم انطباق: ${r.title}`,
              deficiencyDescription: `${r.notes || r.title} | ${r.meta || ''}`,
              locationOrUnit: r.subtitle || label,
              detectedDate: r.createdAt || new Date().toISOString().substring(0, 10),
              reporterName: label,
              riskLevel: String(r.status || '').includes('تعلیق') ? 'high' : 'medium',
              currentFollowupStatusFa:
                linked.length > 0
                  ? `دارای ${linked.length} اقدام اصلاحی (${getStageMeta(resolveCapaWorkflowStage(linked[0])).labelFa})`
                  : r.status || 'باز',
              existingCapaIds: linked.map(c => c.id)
            });
          });
      });

      return items;
    }
  }
];

export function getSourceLabelFa(origin: CAPASourceType): string {
  if (origin === 'manual') return 'ثبت دستی (مورد جدید)';
  if (origin === 'audit') return 'ممیزی‌ها و بازدیدها';
  return CAPA_SOURCE_REGISTRY.find(s => s.sourceType === origin)?.labelFa || 'سایر موارد';
}

export function getSourceShortLabelFa(origin: CAPASourceType): string {
  if (origin === 'manual') return 'ثبت دستی';
  if (origin === 'audit') return 'ممیزی و بازدید';
  return CAPA_SOURCE_REGISTRY.find(s => s.sourceType === origin)?.shortLabelFa || 'سایر';
}

export function collectAllSourceDeficiencies(
  user: UserProfile,
  allCapas?: CAPAItem[]
): {
  bySource: Record<CAPASourceType, CAPASourceDeficiencyItem[]>;
  all: CAPASourceDeficiencyItem[];
} {
  const capas = allCapas || db.getCAPAs();
  const bySource = {} as Record<CAPASourceType, CAPASourceDeficiencyItem[]>;
  const all: CAPASourceDeficiencyItem[] = [];

  CAPA_SOURCE_REGISTRY.forEach(def => {
    const items = def.extractDeficiencies(user, capas);
    bySource[def.sourceType] = items;
    all.push(...items);
  });

  return { bySource, all };
}

// ----------------------------------------------------------------------------
// 4. SOURCE RECORD LINK INTEGRITY VERIFIER
// ----------------------------------------------------------------------------

export interface SourceLinkIntegrityResult {
  hasSourceLink: boolean;
  isIntact: boolean;
  moduleKey?: string;
  warningFa?: string;
}

export function checkSourceRecordIntegrity(capa: CAPAItem): SourceLinkIntegrityResult {
  const ref = capa.sourceRef;
  if (!ref || ref.sourceType === 'manual' || !ref.sourceRecordId) {
    return { hasSourceLink: false, isIntact: true };
  }

  let exists = false;
  switch (ref.sourceType) {
    case 'inspection':
      exists = db.getInspectionRecords().some(r => r.id === ref.sourceRecordId);
      break;
    case 'permit':
      exists = db.getPermits().some(p => p.id === ref.sourceRecordId);
      break;
    case 'incident':
    case 'unsafe_act_condition':
      exists = db.getIncidents().some(i => i.id === ref.sourceRecordId);
      break;
    case 'risk_assessment':
      exists =
        db.getRisks().some(r => r.id === ref.sourceRecordId) ||
        db.getFmeaAssessments().some(a =>
          a.id === ref.sourceRecordId &&
          (!ref.sourceSubItemId || a.rows.some(row => row.id === ref.sourceSubItemId))
        );
      break;
    case 'hazard_monitoring':
      exists = db.getHazards().some(h => h.id === ref.sourceRecordId);
      break;
    case 'ergonomics':
      exists = db.getErgonomics().some(e => e.id === ref.sourceRecordId);
      break;
    case 'occupational_medicine':
      exists = db.getMedicalExams().some(m => m.id === ref.sourceRecordId);
      break;
    case 'equipment':
      exists = db.getEquipment().some(eq => eq.id === ref.sourceRecordId);
      break;
    case 'legal_committee':
      exists = db.getAllCommitteeResolutions().some(
        r =>
          r.meetingId === ref.sourceRecordId &&
          (!ref.sourceSubItemId || r.id === ref.sourceSubItemId)
      );
      break;
    default:
      // For localStorage-backed modules (training, other) or chemicals
      if (ref.sourceModuleKey === 'mod-chem') {
        exists = db.getChemicals().some(ch => ch.id === ref.sourceRecordId);
      } else {
        const compId = db.getActiveCompanyId();
        const recs = readOtherModuleRecords(
          compId,
          ref.sourceModuleKey,
          OTHER_MODULE_FALLBACK_DEFECT_SEEDS[ref.sourceModuleKey] || []
        );
        exists = recs.some((r: any) => r.id === ref.sourceRecordId);
      }
      break;
  }

  if (!exists) {
    return {
      hasSourceLink: true,
      isIntact: false,
      moduleKey: ref.sourceModuleKey,
      warningFa: `خطای پیوند رکورد مبدأ: رکورد «${ref.sourceRecordCode}» در ماژول «${ref.sourceModuleLabelFa}» حذف شده یا دیگر در دسترس نیست. تمامی اطلاعات، شواهد و تاریخچه این CAPA به‌صورت کامل حفظ شده‌اند.`
    };
  }

  return {
    hasSourceLink: true,
    isIntact: true,
    moduleKey: ref.sourceModuleKey
  };
}

// ----------------------------------------------------------------------------
// 5. ASSISTIVE HSE SUGGESTION ENGINE (GROUNDED, ZERO-FABRICATION, RBAC-AWARE)
// ----------------------------------------------------------------------------

export interface CapaSuggestionInput {
  sourceType: CAPASourceType;
  title: string;
  deficiencyDescription: string;
  locationOrUnit?: string;
  equipmentName?: string;
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  existingRootCause?: string;
  isConfidentialMedical?: boolean;
}

function addDaysIso(days: number): string {
  const dt = new Date(Date.now() + days * 86400000);
  return dt.toISOString().substring(0, 10);
}

export function generateCapaSuggestions(
  input: CapaSuggestionInput,
  user: UserProfile
): CAPASuggestionBundle {
  const nowIso = new Date().toLocaleString('fa-IR');
  const titleText = (input.title || '').trim();
  const descText = (input.deficiencyDescription || '').trim();
  const locText = (input.locationOrUnit || '').trim();
  const combined = `${titleText} ${descText} ${locText} ${input.equipmentName || ''}`.toLowerCase();

  const disclaimerFa =
    'توجه: این موارد صرفاً پیشنهاد کمکی بر پایه داده‌های ثبت‌شده همین رکورد هستند و جایگزین ارزیابی میدانی کارشناس HSE یا تأیید مسئول مجاز نمی‌باشند. هیچ پیشنهادی بدون انتخاب و تأیید شما اعمال نمی‌شود.';

  // Confidentiality check for medical records
  if (input.isConfidentialMedical && !user.canAccessMedicalData) {
    return {
      generatedAt: nowIso,
      disclaimerFa,
      isDataSufficient: false,
      insufficientDataReasonFa:
        'به دلیل محرمانگی اطلاعات پزشکی، جزئیات بالینی در دسترس نقش فعلی نیست و تنها پیشنهادهای کلی تطبیق اداری/محیطی قابل بررسی توسط پزشک طب کار و کارشناس بهداشت حرفه‌ای ارائه می‌شود.',
      clarifyingQuestions: [
        'آیا محدودیت شغلی اعلام‌شده توسط پزشک طب کار (بدون ذکر تشخیص پزشکی) در شرح اقدام ثبت شده است؟',
        'آیا امکان کاهش مواجهه محیطی یا جابه‌جایی موقت شاغل با هماهنگی منابع انسانی بررسی شده است؟'
      ],
      probableRootCauses: [],
      proposedActions: [
        {
          id: 'sug_med_1',
          title: 'هماهنگی با پزشک طب کار برای تعیین دقیق حدود تطبیق محیط کار',
          text: 'برگزاری جلسه هماهنگی محرمانه میان پزشک طب کار، مسئول بهداشت حرفه‌ای و سرپرست واحد جهت اجرای دقیق محدودیت شغلی بدون افشای داده‌های بالینی.',
          rationale: 'مستند به وضعیت محرمانه پرونده طب کار و الزام حفظ حریم خصوصی پزشکی.',
          needsExpertApproval: true,
          controlTierFa: 'اداری / پزشکی'
        }
      ],
      requiredEvidences: [
        {
          id: 'ev_med_1',
          title: 'صورتجلسه اعمال محدودیت شغلی (بدون اطلاعات بالینی)',
          text: 'تأییدیه کتبی سرپرست واحد و پزشک طب کار مبنی بر اجرای تطبیق محیط کار.',
          rationale: 'اثبات اجرای محدودیت شغلی بدون نقض رازداری پزشکی.',
          needsExpertApproval: true
        }
      ]
    };
  }

  // Check if data is sufficient — if not, ask clarifying questions instead of guessing!
  const clarifyingQuestions: string[] = [];
  if (descText.length < 25) {
    clarifyingQuestions.push(
      'شرح دقیق نقص یا عدم انطباق (چه چیزی، به چه میزان و در چه شرایطی مشاهده شده) را کامل‌تر بنویسید.'
    );
  }
  if (!locText && !input.equipmentName) {
    clarifyingQuestions.push(
      'محل دقیق، واحد سازمانی، ایستگاه کاری یا کد تجهیز درگیر در این نقص کدام است؟'
    );
  }
  if (!input.riskLevel) {
    clarifyingQuestions.push(
      'سطح ریسک یا شدت پیامد احتمالی (پایین، متوسط، بالا یا بحرانی) چقدر ارزیابی شده است؟'
    );
  }
  if (!input.existingRootCause || input.existingRootCause.trim().length < 10) {
    clarifyingQuestions.push(
      'آیا بررسی میدانی اولیه (مانند مصاحبه با اپراتور یا بازبینی دستورالعمل/سوابق نگهداری) جهت کشف علت ریشه‌ای انجام شده است؟'
    );
  }

  const isDataSufficient = descText.length >= 25 && (Boolean(locText) || Boolean(input.equipmentName));

  if (!isDataSufficient) {
    return {
      generatedAt: nowIso,
      disclaimerFa,
      isDataSufficient: false,
      insufficientDataReasonFa:
        'اطلاعات ثبت‌شده فعلی برای تولید پیشنهادهای دقیق مهندسی و علت ریشه‌ای کافی نیست. برای پرهیز از حدس‌زدن یا ارائه اطلاعات غیرمستند، لطفاً ابتدا به پرسش‌های زیر پاسخ دهید و سپس دوباره درخواست پیشنهاد دهید:',
      clarifyingQuestions,
      probableRootCauses: [],
      proposedActions: [],
      requiredEvidences: []
    };
  }

  // Risk-based due date recommendation
  const risk = input.riskLevel || 'medium';
  const daysByRisk =
    risk === 'critical' ? 3 : risk === 'high' ? 7 : risk === 'medium' ? 15 : 30;
  const dueDateSuggestion = {
    isoDate: addDaysIso(daysByRisk),
    daysFromNow: daysByRisk,
    rationale: `بر اساس سطح ریسک «${getRiskLabelFa(risk)}» ثبت‌شده برای این نقص، مهلت استاندارد پیشنهادی ${daysByRisk} روز تقویمی در نظر گرفته شده است.`,
    needsExpertApproval: true
  };

  // Pick realistic owner/unit from existing company departments & users/employees
  const activeCompany = db.getActiveCompany();
  const departments = db.getDepartments();
  const matchedDept = departments.find(
    d => locText && (locText.includes(d.name) || d.name.includes(locText))
  );
  const unitName = matchedDept?.name || locText || 'واحد مرتبط با محل نقص';
  let ownerName = activeCompany.hseManagerName || 'مدیر HSE / سرپرست واحد';
  let ownerRationale = 'بر اساس واحد ثبت‌شده در رکورد و ساختار سازمانی شرکت پیشنهاد شده است.';

  if (input.sourceType === 'equipment' || combined.includes('تجهیز') || combined.includes('پمپ') || combined.includes('جرثقیل') || combined.includes('کپسول')) {
    ownerName = 'سرپرست نگهداری و تعمیرات (نت) / مسئول تجهیز';
    ownerRationale = 'به علت ماهیت تجهیزاتی/فنی نقص ثبت‌شده، اجرای اصلاح در حیطه واحد نت و تعمیرات است.';
  } else if (input.sourceType === 'hazard_monitoring' || combined.includes('صدا') || combined.includes('غبار') || combined.includes('شیمیایی') || combined.includes('تهویه') || combined.includes('روشنایی')) {
    ownerName = 'کارشناس بهداشت حرفه‌ای و سرپرست مهندسی فرآیند';
    ownerRationale = 'به علت ارتباط مستقیم نقص با عوامل زیان‌آور محیط کار، هماهنگی بهداشت حرفه‌ای و مهندسی ضروری است.';
  } else if (input.sourceType === 'ergonomics' || combined.includes('ارگونوم') || combined.includes('پوسچر') || combined.includes('حمل بار')) {
    ownerName = 'کارشناس بهداشت حرفه‌ای (ارگونومی) و سرپرست تولید';
    ownerRationale = 'اصلاح ایستگاه کاری نیازمند طراحی ارگونومیک و همکاری سرپرست خط است.';
  } else if (input.sourceType === 'training' || combined.includes('آموزش') || combined.includes('صلاحیت')) {
    ownerName = 'مسئول آموزش HSE و سرپرست منابع انسانی';
    ownerRationale = 'رفع شکاف صلاحیت و برگزاری دوره در حوزه مسئولیت آموزش HSE است.';
  }

  // Domain-grounded immediate containment, probable root causes, candidate actions, evidences & verification
  let immediateContainment: CAPASuggestionOption;
  let probableRootCauses: CAPASuggestionOption[] = [];
  let proposedActions: CAPASuggestionOption[] = [];
  let requiredEvidences: CAPASuggestionOption[] = [];
  let verificationMethod: CAPASuggestionOption;

  if (
    input.sourceType === 'hazard_monitoring' ||
    combined.includes('صدا') ||
    combined.includes('دسی') ||
    combined.includes('غبار') ||
    combined.includes('سیلیس') ||
    combined.includes('گاز') ||
    combined.includes('تهویه')
  ) {
    immediateContainment = {
      id: 'cont_oh',
      title: 'محدودسازی فوری مواجهه و الزام PPE متناسب',
      text: `الزام فوری استفاده از وسایل حفاظت فردی استاندارد متناسب با عامل زیان‌آور در «${unitName}»، نصب تابلو هشدار مواجهه و محدودسازی زمان حضور نفرات غیرضروری تا تکمیل کنترل مهندسی.`,
      rationale: 'کاهش آنی دوز مواجهه شاغلان تا زمان پیاده‌سازی اصلاح مهندسی دائمی.',
      needsExpertApproval: true
    };
    probableRootCauses = [
      {
        id: 'rc_oh_1',
        title: 'احتمال نقص یا افت راندمان سیستم کنترل مهندسی (تهویه/آکوستیک/ایزولاسیون)',
        text: 'احتمالاً سیستم تهویه موضعی، عایق صوتی یا مهار منبع آلاینده دچار افت راندمان، گرفتگی فیلتر یا طراحی ناکافی است (نیازمند بررسی فنی میدانی).',
        rationale: 'مستند به فراتر رفتن مقدار پایش از حد مجاز در همین رکورد.',
        needsExpertApproval: true
      },
      {
        id: 'rc_oh_2',
        title: 'احتمال نبود برنامه نگهداری پیشگیرانه (PM) برای تجهیزات کنترلی',
        text: 'احتمالاً بازرسی دوره‌ای هودها، داکت‌ها، صداخفه‌کن‌ها یا آب‌بندهای منبع انتشار در برنامه PM پوشش داده نشده است (نیازمند بررسی سوابق نت).',
        rationale: 'تکرار خروج از حد استاندارد معمولاً به ضعف پایش و نگهداری سیستم کنترلی مرتبط است.',
        needsExpertApproval: true
      }
    ];
    proposedActions = [
      {
        id: 'act_oh_1',
        title: 'کنترل مهندسی در منبع / مسیر انتشار',
        text: `طراحی، اصلاح یا بهسازی سیستم مهار در منبع (مانند بهسازی هود و مکنده موضعی، عایق‌کاری صوتی/حرارتی یا آب‌بندی منبع انتشار) در ${unitName}.`,
        rationale: 'بالاترین اثربخشی پایدار مطابق سلسله‌مراتب کنترل خطرات (Engineering Controls).',
        needsExpertApproval: true,
        controlTierFa: 'کنترل مهندسی'
      },
      {
        id: 'act_oh_2',
        title: 'افزودن نقطه کنترلی به برنامه نگهداری پیشگیرانه (PM)',
        text: 'تعریف چک‌لیست بازرسی دوره‌ای ماهانه برای تجهیز کنترلی مرتبط (فیلتر، مکنده، درزگیر، عایق) و ثبت در برنامه نت.',
        rationale: 'پیشگیری از افت راندمان مجدد سیستم کنترلی پس از اصلاح.',
        needsExpertApproval: true,
        controlTierFa: 'کنترل اداری / نگهداری'
      },
      {
        id: 'act_oh_3',
        title: 'بازنگری چرخش شغلی و استاندارد PPE',
        text: 'تنظیم برنامه چرخش شغلی و تأیید ضریب کاهش مواجهه (NRR/APF) وسایل حفاظت فردی تا تثبیت کامل کنترل مهندسی.',
        rationale: 'حفظ ایمنی شاغلان به‌عنوان لایه حفاظتی مکمل.',
        needsExpertApproval: true,
        controlTierFa: 'اداری / PPE'
      }
    ];
    requiredEvidences = [
      {
        id: 'ev_oh_1',
        title: 'گزارش اندازه‌گیری مجدد پس از اصلاح (Post-Action Monitoring)',
        text: 'برگه نتایج سنجش مجدد عامل زیان‌آور با دستگاه کالیبره که قرارگیری مقدار را زیر حد مجاز OEL نشان دهد.',
        rationale: 'تنها معیار عینی اثبات کاهش مواجهه به محدوده استاندارد.',
        needsExpertApproval: true
      },
      {
        id: 'ev_oh_2',
        title: 'تصاویر قبل و بعد از اصلاح مهندسی و رسید تحویل نت',
        text: 'عکس مستند از اصلاح انجام‌شده روی تجهیز/ایستگاه کار همراه با شماره دستور کار نت.',
        rationale: 'اثبات فیزیکی تکمیل اقدام مهندسی.',
        needsExpertApproval: false
      }
    ];
    verificationMethod = {
      id: 'ver_oh',
      title: 'بازاندازه‌گیری محیطی و مقایسه با حد مجاز OEL',
      text: 'انجام پایش مجدد عامل زیان‌آور توسط کارشناس بهداشت حرفه‌ای در شرایط عادی کارکرد واحد و تأیید قرارگیری نتیجه در محدوده مجاز استاندارد (کمتر از حد اقدام).',
      rationale: 'راستی‌آزمایی کمی و قابل استناد ممیزی.',
      needsExpertApproval: true
    };
  } else if (
    input.sourceType === 'equipment' ||
    combined.includes('کپسول') ||
    combined.includes('جرثقیل') ||
    combined.includes('لیفتراک') ||
    combined.includes('تابلو برق') ||
    combined.includes('ارت') ||
    combined.includes('تجهیز') ||
    combined.includes('حفاظ')
  ) {
    immediateContainment = {
      id: 'cont_eq',
      title: 'خارج کردن ایمن از سرویس و نصب برچسب LOTO / عدم استفاده',
      text: `در صورت وجود خطر ایمنی فعال، تجهیز مرتبط در «${unitName}» با برچسب «خارج از سرویس / LOTO» ایزوله شود یا تجهیز پشتیبان سالم جایگزین گردد.`,
      rationale: 'جلوگیری از بهره‌برداری ناایمن از تجهیز معیوب پیش از تکمیل تعمیر.',
      needsExpertApproval: true
    };
    probableRootCauses = [
      {
        id: 'rc_eq_1',
        title: 'احتمال تأخیر در سرویس دوره‌ای یا فرسودگی قطعه',
        text: 'احتمالاً چرخه بازرسی پیشگیرانه (PM) یا تعویض قطعه مصرفی متناسب با شدت کارکرد تجهیز نبوده است (نیازمند بررسی سوابق تعمیر).',
        rationale: 'مستند به وضعیت نقص/خرابی ثبت‌شده برای تجهیز.',
        needsExpertApproval: true
      },
      {
        id: 'rc_eq_2',
        title: 'احتمال ضعف در چک‌لیست بازرسی پیش از شیفت اپراتور',
        text: 'احتمالاً عیب تدریجی در بازرسی چشمی ابتدای شیفت گزارش نشده یا معیار توقف کار شفاف نبوده است (نیازمند بررسی میدانی).',
        rationale: 'بخش مهمی از خرابی‌های ایمنی تجهیزات پیش از بحرانی شدن علائم اولیه دارند.',
        needsExpertApproval: true
      }
    ];
    proposedActions = [
      {
        id: 'act_eq_1',
        title: 'تعمیر استاندارد / تعویض قطعه معیوب و آزمون عملکرد',
        text: `اجرای تعمیر یا تعویض قطعه معیوب برای «${input.equipmentName || unitName}» مطابق دستورالعمل سازنده و انجام تست عملکرد ایمن پیش از تحویل.`,
        rationale: 'رفع مستقیم نقص فنی و بازگردانی ایمنی ذاتی تجهیز.',
        needsExpertApproval: true,
        controlTierFa: 'کنترل مهندسی / تعمیر'
      },
      {
        id: 'act_eq_2',
        title: 'به‌روزرسانی برنامه بازرسی دوره‌ای و شناسنامه بارکد تجهیز',
        text: 'بازنگری بازه زمانی سرویس دوره‌ای (PM)، ثبت رویداد اصلاح در بارکد تجهیز و تمدید گواهی سلامت/کالیبراسیون در صورت نیاز.',
        rationale: 'جلوگیری از تکرار خرابی مشابه در دوره‌های آتی.',
        needsExpertApproval: true,
        controlTierFa: 'کنترل اداری / PM'
      },
      {
        id: 'act_eq_3',
        title: 'بازآموزی اپراتور روی معیارهای توقف کار (Stop Work)',
        text: 'تفهیم چک‌لیست کنترل پیش از شروع کار به اپراتورهای واحد و الزام گزارش فوری نقص.',
        rationale: 'شناسایی زودهنگام نقص در آینده.',
        needsExpertApproval: true,
        controlTierFa: 'آموزش و کنترل اداری'
      }
    ];
    requiredEvidences = [
      {
        id: 'ev_eq_1',
        title: 'گزارش دستور کار نت و عکس تجهیز پس از رفع نقص',
        text: 'تصویر واضح از قطعه اصلاح‌شده/نصب‌شده و گزارش بسته شدن دستور کار تعمیرات.',
        rationale: 'تأیید فیزیکی انجام تعمیر مطابق استاندارد.',
        needsExpertApproval: false
      },
      {
        id: 'ev_eq_2',
        title: 'گواهی تست ایمنی / کالیبراسیون یا چک‌لیست تحویل',
        text: 'فرم تست عملکرد ایمن (یا گواهی بازرسی فنی معتبر) پیش از بازگرداندن تجهیز به سرویس.',
        rationale: 'اطمینان از سلامت کارکرد تجهیز زیر بار واقعی.',
        needsExpertApproval: true
      }
    ];
    verificationMethod = {
      id: 'ver_eq',
      title: 'بازرسی فیزیکی مجدد تجهیز و آزمون کارکرد ایمن',
      text: 'بازدید میدانی کارشناس HSE و نماینده نت، بررسی عملکرد حفاظ‌ها/تجهیزات ایمنی در حالت کارکرد و ثبت وضعیت «عملیاتی» در شناسنامه بارکد تجهیز.',
      rationale: 'اطمینان عملی از برطرف شدن کامل نقص فنی.',
      needsExpertApproval: true
    };
  } else if (
    input.sourceType === 'permit' ||
    input.sourceType === 'incident' ||
    input.sourceType === 'unsafe_act_condition'
  ) {
    immediateContainment = {
      id: 'cont_inc',
      title: 'توقف/ایمن‌سازی فوری محل و مهار شرایط ناایمن',
      text: `محصورسازی محدوده «${unitName}»، حذف فوری شرایط ناایمن مشاهده‌شده و برگزاری جلسه ایمنی ۵ دقیقه‌ای (TBM) با اکیپ اجرایی پیش از ادامه کار.`,
      rationale: 'جلوگیری از وقوع حادثه یا تکرار فوری رویداد در شیفت جاری.',
      needsExpertApproval: true
    };
    probableRootCauses = [
      {
        id: 'rc_inc_1',
        title: 'احتمال نقص در کنترل‌های مهندسی یا شرایط فیزیکی محیط کار',
        text: 'احتمالاً مانع فیزیکی، ایزولاسیون انرژی (LOTO)، چیدمان محیط یا ابزار مناسب برای انجام ایمن کار کافی نبوده است (نیازمند بررسی 5-Why میدانی).',
        rationale: 'همسو با داده‌های اولیه گزارش رویداد/مجوز.',
        needsExpertApproval: true
      },
      {
        id: 'rc_inc_2',
        title: 'احتمال ضعف در روش اجرایی، نظارت سرپرستی یا ارزیابی ریسک پیش از کار (JSA)',
        text: 'احتمالاً گام‌های پرخطر فعالیت در JSA پوشش داده نشده یا نظارت بر انطباق چک‌لیست پیش از شروع کار کافی نبوده است (نیازمند بررسی مستندات).',
        rationale: 'بخش عمده رویدادهای عملیاتی ریشه سیستمی در روش کار و نظارت دارند.',
        needsExpertApproval: true
      }
    ];
    proposedActions = [
      {
        id: 'act_inc_1',
        title: 'ایجاد مانع مهندسی یا تغییر فرآیند جهت حذف خطر',
        text: `طراحی یا نصب کنترل فیزیکی/مهندسی دائمی در «${unitName}» به گونه‌ای که امکان بروز مجدد شرایط ناایمن شرح‌داده‌شده به حداقل برسد.`,
        rationale: 'اولویت اول سلسله‌مراتب کنترل برای حذف ریشه‌ای احتمال تکرار.',
        needsExpertApproval: true,
        controlTierFa: 'حذف / کنترل مهندسی'
      },
      {
        id: 'act_inc_2',
        title: 'بازنگری دستورالعمل کار ایمن (SOP / JSA) و چک‌لیست پیش از کار',
        text: 'به‌روزرسانی فرم JSA و چک‌لیست پیش از شروع فعالیت با اضافه کردن بند کنترلی مرتبط با این نقص.',
        rationale: 'نهادینه‌سازی درس‌آموخته در سیستم مدیریت ایمنی.',
        needsExpertApproval: true,
        controlTierFa: 'کنترل سیستمی / اداری'
      },
      {
        id: 'act_inc_3',
        title: 'برگزاری TBM درس‌آموخته و بازآموزی اکیپ اجرایی',
        text: 'انتشار خلاصه درس‌آموخته در واحدهای مشابه و ثبت حضور و امضای تفهیم پرسنل درگیر.',
        rationale: 'پیشگیری افقی از وقوع رویداد مشابه در سایر شیفت‌ها و واحدها.',
        needsExpertApproval: true,
        controlTierFa: 'آموزش و فرهنگ ایمنی'
      }
    ];
    requiredEvidences = [
      {
        id: 'ev_inc_1',
        title: 'تصویر مستند از اصلاح فیزیکی/مهندسی اجراشده',
        text: 'عکس قبل و بعد از محل/تجهیز اصلاح‌شده با تاریخ.',
        rationale: 'اثبات عینی رفع شرایط ناایمن.',
        needsExpertApproval: false
      },
      {
        id: 'ev_inc_2',
        title: 'نسخه بازنگری‌شده JSA/SOP و برگه حضور جلسه TBM',
        text: 'فایل دستورالعمل به‌روزشده و لیست امضای نفرات آموزش‌دیده.',
        rationale: 'تأیید استقرار کنترل اداری و آگاهی کارکنان.',
        needsExpertApproval: true
      }
    ];
    verificationMethod = {
      id: 'ver_inc',
      title: 'ممیزی میدانی غیرمنتظره (Spot Audit) و پایش عدم تکرار',
      text: 'بازدید میدانی کارشناس HSE طی ۲ هفته پس از اجرا برای اطمینان از پایداری اصلاح مهندسی و رعایت عملی روش کار توسط نفرات.',
      rationale: 'تأیید اثربخشی واقعی در رفتار و شرایط محیطی.',
      needsExpertApproval: true
    };
  } else {
    // General checklist / risk / ergonomics / committee / training / manual
    immediateContainment = {
      id: 'cont_gen',
      title: 'اعلام هشدار و اعمال کنترل موقت در محل نقص',
      text: `اطلاع‌رسانی به سرپرست «${unitName}»، نشانه‌گذاری/ایمن‌سازی موقت نقطه دارای عدم انطباق و اعمال کنترل حفاظتی موقت تا تکمیل اقدام نهایی.`,
      rationale: 'مهار فوری ریسک در بازه زمانی بین شناسایی تا اجرای اقدام دائمی.',
      needsExpertApproval: true
    };
    probableRootCauses = [
      {
        id: 'rc_gen_1',
        title: 'احتمال نبود یا فرسودگی کنترل فنی/فیزیکی استاندارد',
        text: 'احتمالاً الزامات استاندارد ایمنی/بهداشتی در طراحی، چیدمان یا نگهداری محل به‌طور کامل مستقر نشده است (نیازمند بررسی میدانی).',
        rationale: 'استنتاج اولیه بر پایه شرح عدم انطباق ثبت‌شده در همین رکورد.',
        needsExpertApproval: true
      },
      {
        id: 'rc_gen_2',
        title: 'احتمال ضعف در بازبینی دوره‌ای، تخصیص مسئولیت یا آموزش اجرایی',
        text: 'احتمالاً شفافیت مسئولیت پیگیری یا پایش منظم در واحد کافی نبوده است (نیازمند تأیید با سرپرست واحد).',
        rationale: 'تحلیل سیستمی عوامل مدیریتی و اجرایی.',
        needsExpertApproval: true
      }
    ];
    proposedActions = [
      {
        id: 'act_gen_1',
        title: 'اصلاح فنی/فیزیکی نقطه دارای عدم انطباق',
        text: `رفع کامل عدم انطباق گزارش‌شده در «${unitName}» مطابق استاندارد مرجع و الزامات ایمنی/بهداشت حرفه‌ای.`,
        rationale: 'رفع مستقیم نقص شناسایی‌شده.',
        needsExpertApproval: true,
        controlTierFa: 'اصلاح فنی / مهندسی'
      },
      {
        id: 'act_gen_2',
        title: 'استانداردسازی و افزودن به برنامه پایش دوره‌ای واحد',
        text: 'ثبت مورد در چک‌لیست بازرسی دوره‌ای واحد و تعیین مسئول پایش مستمر جهت پیشگیری از بازگشت نقص.',
        rationale: 'جلوگیری از تکرار عدم انطباق در دوره‌های بعدی.',
        needsExpertApproval: true,
        controlTierFa: 'کنترل سیستمی'
      },
      {
        id: 'act_gen_3',
        title: 'بازنگری ارزیابی ریسک و اطلاع‌رسانی به کارکنان مرتبط',
        text: 'به‌روزرسانی ماتریس ریسک واحد پس از اصلاح و تفهیم الزامات جدید به پرسنل درگیر.',
        rationale: 'حفظ یکپارچگی سیستم مدیریت HSE.',
        needsExpertApproval: true,
        controlTierFa: 'کنترل اداری'
      }
    ];
    requiredEvidences = [
      {
        id: 'ev_gen_1',
        title: 'مستند تصویری یا فایل اثبات اجرا',
        text: 'عکس، صورتجلسه، فاکتور تجهیز یا گزارش فنی که تکمیل فیزیکی اقدام را نشان دهد.',
        rationale: 'پیش‌نیاز الزامی پیش از ارسال به مرحله راستی‌آزمایی.',
        needsExpertApproval: false
      }
    ];
    verificationMethod = {
      id: 'ver_gen',
      title: 'بازدید میدانی راستی‌آزمایی و تطبیق با معیار انطباق',
      text: 'بازرسی مجدد محل/فرآیند توسط کارشناس مجاز HSE و تأیید برطرف شدن کامل عدم انطباق بدون ایجاد ریسک جانبی جدید.',
      rationale: 'تأیید عینی اثربخشی پیش از بستن رسمی CAPA.',
      needsExpertApproval: true
    };
  }

  return {
    generatedAt: nowIso,
    disclaimerFa,
    isDataSufficient: true,
    clarifyingQuestions,
    immediateContainment,
    probableRootCauses,
    proposedActions,
    suggestedOwner: {
      ownerName,
      unitName,
      rationale: ownerRationale,
      needsExpertApproval: true
    },
    suggestedDueDate: dueDateSuggestion,
    requiredEvidences,
    verificationMethod
  };
}

// Helper to create an immutable audit entry
export function buildCapaAuditEntry(
  user: UserProfile,
  actionType: CAPAAuditEntry['actionType'],
  note: string,
  fieldChanged?: string,
  oldValue?: string,
  newValue?: string
): CAPAAuditEntry {
  return {
    id: `caud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleString('fa-IR'),
    actorName: user.name,
    actorRole: user.role,
    actionType,
    fieldChanged,
    oldValue,
    newValue,
    note
  };
}
