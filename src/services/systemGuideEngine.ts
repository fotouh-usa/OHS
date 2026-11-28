// ============================================================================
// System Guide Verification & Universal Compliance Rule Engine
// موتور هوشمند بررسی و تایید قوانین راهنمای سیستم + پایش نواقص و هشدار قرمز در تمامی ماژول‌ها و فیلدها
// ============================================================================

import { GoogleGenAI } from '@google/genai';
import {
  SystemComplianceViolation,
  SystemGuideEntry,
  SystemGuideValidationRule,
  SystemGuideVerificationStatus
} from '../types';
import { db } from './storage';
import { evaluateSdsFreshness } from '../data/chemicalSeeds';

// Convert Persian/Arabic digits to English digits for numeric rule evaluation
export function normalizeDigits(input: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return input
    .replace(/[۰-۹]/g, d => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, d => String(arabic.indexOf(d)))
    .trim();
}

export interface VerificationOutcome {
  status: SystemGuideVerificationStatus;
  systemCheckReport: string;
  systemCheckScore: number;
  issuedInstructions: string[];
  validationRules: SystemGuideValidationRule[];
}

/**
 * Checks and validates a System Guide entry added by the System Head (رئیس سیستم).
 * Extracts actionable instructions & validation rules before approving it for system-wide enforcement.
 */
export async function verifySystemGuideEntryWithSystem(
  entry: SystemGuideEntry
): Promise<VerificationOutcome> {
  const text = (entry.contentText || '').trim();
  const hasAttachments = entry.attachments && entry.attachments.length > 0;

  // Reject empty or invalid entries during system verification
  if (text.length < 15 && !hasAttachments) {
    return {
      status: 'system_checked_failed',
      systemCheckReport:
        'رد در بررسی سیستم: متن قانون/دستورالعمل بسیار کوتاه است و هیچ فایل، عکس یا فیلمی پیوست نشده است. لطفاً مستندات قانونی را تکمیل و مجدداً بررسی نمایید.',
      systemCheckScore: 20,
      issuedInstructions: [],
      validationRules: entry.validationRules || []
    };
  }

  // Optional Gemini AI extraction if key is available in runtime env
  const apiKey = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GEMINI_API_KEY || '';
  let aiInstructions: string[] = [];
  if (apiKey && text.length >= 20) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `شما موتور تطبیق قوانین سامانه مدیریت هوشمند بهداشت حرفه‌ای و ایمنی کار (OHS) هستید.
مطلب زیر توسط رئیس سیستم برای بخش «${entry.moduleTitleFa}» ثبت شده است:
عنوان: ${entry.title}
متن: ${text}
تعداد پیوست‌ها: ${entry.attachments.length} (${entry.attachments.map(a => `${a.mediaType}:${a.name}`).join(', ')})

حداکثر ۴ دستورالعمل اجرایی کوتاه و روشن به فارسی (هر خط با - شروع شود) جهت ابلاغ به مجریان استخراج کن.`;
      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });
      const raw = res.text || '';
      aiInstructions = raw
        .split('\n')
        .map(l => l.replace(/^[-•*\d۰-۹.]+\s*/, '').trim())
        .filter(l => l.length > 8)
        .slice(0, 4);
    } catch {
      // Fall back cleanly to deterministic parser
    }
  }

  // Deterministic Persian HSE rule & instruction extraction
  const existingRules = [...(entry.validationRules || [])];
  const generatedRules: SystemGuideValidationRule[] = [...existingRules];
  const extractedInstructions: string[] =
    aiInstructions.length > 0
      ? aiInstructions
      : [...(entry.issuedInstructions || [])];

  // Extract sentences from contentText as official instructions if none present
  if (extractedInstructions.length === 0 && text.length > 0) {
    const sentences = text
      .split(/[.؛!\n]+/)
      .map(s => s.trim())
      .filter(s => s.length >= 12)
      .slice(0, 4);
    extractedInstructions.push(...sentences);
  }

  if (hasAttachments && extractedInstructions.length < 4) {
    const mediaLabels = entry.attachments.map(a =>
      a.mediaType === 'video' ? `فیلم آموزشی «${a.name}»` :
      a.mediaType === 'image' ? `تصویر راهنما «${a.name}»` :
      `سند پیوست «${a.name}»`
    );
    extractedInstructions.push(`رعایت دقیق مفاد مندرج در پیوست‌های تاییدشده: ${mediaLabels.join('، ')}.`);
  }

  // Auto-generate structural validation rules from Persian regulatory text if none defined yet
  const normalizedText = normalizeDigits(text);
  const lowerText = normalizedText.toLowerCase();

  if (generatedRules.length === 0) {
    // Check if text specifies mandatory LOTO
    if (lowerText.includes('loto') || normalizedText.includes('قفل') || normalizedText.includes('ایزولاسیون')) {
      generatedRules.push({
        id: `auto_loto_${Date.now()}`,
        targetModuleKey: entry.moduleKey,
        fieldKey: 'loto',
        fieldLabelFa: 'قفل‌گذاری و برچسب‌زنی (LOTO)',
        fieldMatchers: ['loto', 'قفل', 'پلاک'],
        operator: 'boolean_must_be_true',
        expectedInstructionFa: `طبق «${entry.title}»، اجرای LOTO و ثبت شماره پلاک الزامی است.`,
        redWarningMessageFa: `تخطی از ${entry.title}: قفل‌گذاری ایمنی (LOTO) اعمال یا ثبت نشده است!`,
        correctiveReminderFa: 'یادآوری روش صحیح: پیش از شروع کار، منابع انرژی را قفل و شماره پلاک LOTO را در فیلد مربوطه وارد نمایید.',
        severity: 'critical'
      });
    }

    // Check if text specifies noise / 85 dBA
    if (normalizedText.includes('85') && (normalizedText.includes('صوت') || normalizedText.includes('صدا') || lowerText.includes('dba'))) {
      generatedRules.push({
        id: `auto_noise_${Date.now()}`,
        targetModuleKey: entry.moduleKey,
        fieldKey: 'noise_limit',
        fieldLabelFa: 'تراز صوتی / مقدار اندازه‌گیری',
        fieldMatchers: ['اندازه‌گیری', 'تراز', 'صدا'],
        operator: 'numeric_max',
        maxValue: 85,
        expectedInstructionFa: `طبق «${entry.title}»، حداکثر تراز صوتی مجاز ۸۵ dBA است.`,
        redWarningMessageFa: `هشدار قرمز مغایرت با ${entry.title}: مقدار از حد مجاز ۸۵ dBA تجاوز کرده است!`,
        correctiveReminderFa: 'یادآوری روش صحیح: اقدام کنترلی مهندسی و محافظ گوش متناسب را ثبت و اعمال نمایید.',
        severity: 'warning'
      });
    }

    // Check if text mentions mandatory keyword or forbidden words
    const prohibitedMatch = normalizedText.match(/ممنوع|نباید|مجاز نیست/);
    if (prohibitedMatch || normalizedText.includes('الزامی') || normalizedText.includes('اجباری')) {
      generatedRules.push({
        id: `auto_req_${Date.now()}`,
        targetModuleKey: entry.moduleKey,
        fieldKey: 'required_compliance_text',
        fieldLabelFa: 'شرح عملیات و تمهیدات کنترلی',
        fieldMatchers: ['عنوان', 'شرح', 'اقدام', 'تمهیدات', 'کنترلی', 'توضیح'],
        operator: 'must_not_contain',
        keywords: ['نیاز ندارد', 'فاقد کنترل', 'مهم نیست', 'بدون بررسی'],
        expectedInstructionFa: extractedInstructions[0] || `رعایت کامل مفاد ${entry.title} در این بخش الزامی است.`,
        redWarningMessageFa: `هشدار مغایرت با قانون «${entry.title}»: ثبت عبارت غیرمجاز یا نادیده‌انگاری الزامات ایمنی مجاز نیست!`,
        correctiveReminderFa: `یادآوری روش صحیح: طبق ${entry.title}، تمهیدات کنترلی واقعی را با جزئیات کامل در فیلد وارد کنید.`,
        severity: 'critical'
      });
    }
  }

  const score = Math.min(
    100,
    78 +
      (text.length >= 60 ? 10 : 4) +
      (hasAttachments ? 6 : 0) +
      (generatedRules.length > 0 ? 6 : 0)
  );

  const report = `تایید موفق توسط موتور تطبیق قوانین OHS: سند با امتیاز انطباق ${score}٪ بررسی شد، ${extractedInstructions.length} دستورالعمل اجرایی صادر و ${generatedRules.length} ضابطه کنترلی خودکار در بخش «${entry.moduleTitleFa}» فعال گردید.`;

  return {
    status: 'verified_approved',
    systemCheckReport: report,
    systemCheckScore: score,
    issuedInstructions: extractedInstructions,
    validationRules: generatedRules
  };
}

export interface ModuleComplianceReport {
  approvedGuides: SystemGuideEntry[];
  issuedInstructions: {
    entryId: string;
    entryTitle: string;
    referenceCode?: string;
    category: SystemGuideEntry['category'];
    instruction: string;
  }[];
  approvedAttachments: {
    entryId: string;
    entryTitle: string;
    attachment: SystemGuideEntry['attachments'][number];
  }[];
  violations: SystemComplianceViolation[];
}

/**
 * Evaluates ALL approved rules for a given module against real records in IsolatedCompanyDB.
 * Unapproved (pending_check / failed) entries are STRICTLY ignored.
 */
export function evaluateModuleCompliance(moduleKey: string): ModuleComplianceReport {
  const approvedGuides = db.getApprovedGuidesForModule(moduleKey);

  const issuedInstructions: ModuleComplianceReport['issuedInstructions'] = [];
  const approvedAttachments: ModuleComplianceReport['approvedAttachments'] = [];
  const allRules: { rule: SystemGuideValidationRule; entry: SystemGuideEntry }[] = [];

  for (const entry of approvedGuides) {
    for (const instr of entry.issuedInstructions || []) {
      issuedInstructions.push({
        entryId: entry.id,
        entryTitle: entry.title,
        referenceCode: entry.referenceCode,
        category: entry.category,
        instruction: instr
      });
    }
    for (const att of entry.attachments || []) {
      approvedAttachments.push({
        entryId: entry.id,
        entryTitle: entry.title,
        attachment: att
      });
    }
    for (const rule of entry.validationRules || []) {
      allRules.push({ rule, entry });
    }
  }

  const violations: SystemComplianceViolation[] = [];

  const pushViolation = (
    rule: SystemGuideValidationRule,
    entry: SystemGuideEntry,
    recordId: string,
    recordLabel: string,
    detectedValue: string,
    customWarning?: string
  ) => {
    violations.push({
      id: `v_${rule.id}_${recordId}_${violations.length}`,
      ruleId: rule.id,
      entryId: entry.id,
      entryTitle: entry.title,
      referenceCode: entry.referenceCode,
      moduleKey,
      recordId,
      recordLabel,
      fieldKey: rule.fieldKey,
      fieldLabelFa: rule.fieldLabelFa,
      detectedValue,
      redWarningMessage: customWarning || rule.redWarningMessageFa,
      correctReminder: rule.correctiveReminderFa,
      severity: rule.severity
    });
  };

  // Module-specific real record inspection against approved rules
  if (moduleKey === 'mod-ptw') {
    const permits = db.getPermits();
    for (const p of permits) {
      for (const { rule, entry } of allRules) {
        if (rule.fieldKey === 'o2' && p.gasTestResults) {
          const val = p.gasTestResults.o2Percentage;
          if ((rule.minValue !== undefined && val < rule.minValue) || (rule.maxValue !== undefined && val > rule.maxValue)) {
            pushViolation(rule, entry, p.id, `${p.permitNumber} - ${p.title}`, `${val}%`);
          }
        }
        if (rule.fieldKey === 'lel' && p.gasTestResults) {
          const val = p.gasTestResults.lelPercentage;
          if (rule.maxValue !== undefined && val > rule.maxValue) {
            pushViolation(rule, entry, p.id, `${p.permitNumber} - ${p.title}`, `${val}% LEL`);
          }
        }
        if (rule.fieldKey === 'co' && p.gasTestResults) {
          const val = p.gasTestResults.coPpm;
          if (rule.maxValue !== undefined && val > rule.maxValue) {
            pushViolation(rule, entry, p.id, `${p.permitNumber} - ${p.title}`, `${val} ppm`);
          }
        }
        if (rule.fieldKey === 'h2s' && p.gasTestResults) {
          const val = p.gasTestResults.h2sPpm;
          if (rule.maxValue !== undefined && val > rule.maxValue) {
            pushViolation(rule, entry, p.id, `${p.permitNumber} - ${p.title}`, `${val} ppm`);
          }
        }
        if (rule.fieldKey === 'loto') {
          if (!p.lotoApplied || !p.lotoLockNumber?.trim()) {
            pushViolation(rule, entry, p.id, `${p.permitNumber} - ${p.title}`, p.lotoApplied ? 'بدون شماره پلاک' : 'LOTO غیرفعال');
          }
        }
        if (rule.operator === 'must_not_contain' && rule.keywords) {
          const combined = `${p.title} ${p.location} ${p.contractorOrTeam}`;
          const hit = rule.keywords.find(k => combined.includes(k));
          if (hit) {
            pushViolation(rule, entry, p.id, `${p.permitNumber} - ${p.title}`, `عبارت غیرمجاز «${hit}»`);
          }
        }
        if (rule.operator === 'must_contain_any' && rule.keywords && rule.keywords.length > 0) {
          const combined = `${p.title} ${p.location}`;
          if (!rule.keywords.some(k => combined.includes(k))) {
            pushViolation(rule, entry, p.id, `${p.permitNumber} - ${p.title}`, p.title);
          }
        }
      }
      // Also check unverified precautions in active permits whenever any PTW guide is approved
      const unverifiedPrecautions = p.requiredPrecautionChecklist.filter(item => !item.verified);
      if (p.status === 'active' && unverifiedPrecautions.length > 0 && approvedGuides.length > 0) {
        violations.push({
          id: `v_ptw_prec_${p.id}`,
          ruleId: 'ptw_precautions_check',
          entryId: approvedGuides[0].id,
          entryTitle: approvedGuides[0].title,
          referenceCode: approvedGuides[0].referenceCode,
          moduleKey,
          recordId: p.id,
          recordLabel: `${p.permitNumber} - ${p.title}`,
          fieldKey: 'precautions',
          fieldLabelFa: 'چک‌لیست تمهیدات کنترلی مجوز',
          detectedValue: `${unverifiedPrecautions.length} بند تاییدنشده`,
          redWarningMessage: `نقص در مجوز فعال ${p.permitNumber}: ${unverifiedPrecautions.length} مورد از تمهیدات ایمنی هنوز بازرسی و تایید نشده‌اند!`,
          correctReminder: `یادآوری روش صحیح: پیش از شروع عملیات، مورد «${unverifiedPrecautions[0].item}» را در محل کارگاه اجرایی و تیک تایید بزنید.`,
          severity: 'critical'
        });
      }
    }
  } else if (moduleKey === 'mod-oh') {
    const hazards = db.getHazards();
    for (const h of hazards) {
      for (const { rule, entry } of allRules) {
        if (rule.fieldKey === 'noise_oel' && h.hazardType === 'physical_noise') {
          if (rule.maxValue !== undefined && h.measuredValue > rule.maxValue) {
            pushViolation(rule, entry, h.id, `${h.samplePointCode} - ${h.workshopName}`, `${h.measuredValue} ${h.unit} (حد مجاز: ${rule.maxValue})`);
          }
        }
        if (rule.fieldKey === 'controlMeasure' && (!h.controlMeasure || !h.controlMeasure.trim())) {
          pushViolation(rule, entry, h.id, `${h.samplePointCode} - ${h.workshopName}`, 'فیلد خالی');
        }
        if (rule.operator === 'must_not_contain' && rule.keywords) {
          const combined = `${h.hazardNameFa} ${h.controlMeasure || ''}`;
          const hit = rule.keywords.find(k => combined.includes(k));
          if (hit) {
            pushViolation(rule, entry, h.id, `${h.samplePointCode} - ${h.workshopName}`, `عبارت «${hit}»`);
          }
        }
      }
    }
  } else if (moduleKey === 'mod-ins') {
    const records = db.getInspectionRecords();
    for (const r of records) {
      for (const { rule, entry } of allRules) {
        if (rule.fieldKey === 'scorePercentage' && rule.minValue !== undefined && r.scorePercentage < rule.minValue) {
          pushViolation(rule, entry, r.id, `${r.uniqueNumber} - ${r.workshopName}`, `${r.scorePercentage}% (حداقل مجاز: ${rule.minValue}%)`);
        }
        if (rule.fieldKey === 'unitManagerName' && (!r.unitManagerName || !r.unitManagerName.trim())) {
          pushViolation(rule, entry, r.id, `${r.uniqueNumber} - ${r.workshopName}`, 'نام مسئول واحد خالی است');
        }
        if (rule.operator === 'record_defect_check') {
          const missingAction = r.findings.filter(
            f => (f.status === 'non_compliant' || f.status === 'partial') && (!f.correctiveAction || !f.correctiveAction.trim())
          );
          if (missingAction.length > 0) {
            pushViolation(
              rule,
              entry,
              r.id,
              `${r.uniqueNumber} - ${r.workshopName}`,
              `${missingAction.length} نقص بدون اقدام اصلاحی`
            );
          }
        }
      }
    }
  } else if (moduleKey === 'mod-chem') {
    const chems = db.getChemicals();
    for (const c of chems) {
      for (const { rule, entry } of allRules) {
        if (rule.fieldKey === 'firstAidMeasures' && (!c.firstAidMeasures || !c.firstAidMeasures.trim())) {
          pushViolation(rule, entry, c.id, `${c.tradeName} (${c.casNumber})`, 'کمک‌های اولیه ثبت نشده');
        }
        if (rule.operator === 'must_not_contain' && rule.keywords) {
          const combined = `${c.tradeName} ${c.firstAidMeasures} ${c.storageLocation}`;
          const hit = rule.keywords.find(k => combined.includes(k));
          if (hit) pushViolation(rule, entry, c.id, c.tradeName, `عبارت «${hit}»`);
        }
      }
      const freshness = evaluateSdsFreshness(c.sdsRevisionDate);
      if (freshness.status === 'expired' && approvedGuides.length > 0) {
        violations.push({
          id: `v_chem_age_${c.id}`,
          ruleId: 'chem_3yr_whmis_rule',
          entryId: approvedGuides[0].id,
          entryTitle: approvedGuides[0].title,
          moduleKey,
          recordId: c.id,
          recordLabel: `${c.tradeName} (${c.casNumber || 'بدون CAS'})`,
          fieldKey: 'sdsRevisionDate',
          fieldLabelFa: 'تاریخ بازنگری SDS/MSDS (قاعده ۳ ساله)',
          detectedValue: c.sdsRevisionDate || 'ثبت‌نشده',
          redWarningMessage: `هشدار انقضای برگه ایمنی ماده «${c.tradeName}»: قدمت برگه (${freshness.ageYears} سال) بیش از ۳ سال است و استفاده از MSDS/SDS قدیمی مجاز نیست!`,
          correctReminder: 'یادآوری روش صحیح: طبق قانون WHMIS و الزام کارفرما، برگه را فوراً توسط کارشناس ایمنی و بهداشت بازنگری و تاریخ آن را به‌روز نمایید.',
          severity: 'warning'
        });
      }
    }
  } else if (moduleKey === 'mod-inc') {
    const incidents = db.getIncidents();
    for (const inc of incidents) {
      for (const { rule, entry } of allRules) {
        if (rule.fieldKey === 'immediateActionsTaken' && (!inc.immediateActionsTaken || !inc.immediateActionsTaken.trim())) {
          pushViolation(rule, entry, inc.id, `${inc.incidentNumber} - ${inc.title}`, 'اقدام فوری ثبت نشده');
        }
        if (rule.operator === 'must_not_contain' && rule.keywords) {
          const combined = `${inc.title} ${inc.description} ${inc.immediateActionsTaken}`;
          const hit = rule.keywords.find(k => combined.includes(k));
          if (hit) pushViolation(rule, entry, inc.id, inc.incidentNumber, `عبارت «${hit}»`);
        }
      }
    }
  } else if (moduleKey === 'mod-risk') {
    const risks = db.getRisks();
    for (const rk of risks) {
      for (const { rule, entry } of allRules) {
        if (rule.operator === 'must_not_contain' && rule.keywords) {
          const combined = `${rk.activityOrProcess} ${rk.existingControls} ${rk.proposedAdditionalControls}`;
          const hit = rule.keywords.find(k => combined.includes(k));
          if (hit) pushViolation(rule, entry, rk.id, rk.activityOrProcess, `عبارت «${hit}»`);
        }
      }
    }
  } else if (moduleKey === 'mod-equip') {
    const equip = db.getEquipment();
    for (const eq of equip) {
      if (eq.status === 'out_of_service' && approvedGuides.length > 0) {
        violations.push({
          id: `v_eq_oos_${eq.id}`,
          ruleId: 'eq_service_check',
          entryId: approvedGuides[0].id,
          entryTitle: approvedGuides[0].title,
          moduleKey,
          recordId: eq.id,
          recordLabel: `${eq.code} - ${eq.typeNameFa}`,
          fieldKey: 'status',
          fieldLabelFa: 'وضعیت عملیاتی تجهیز',
          detectedValue: 'خارج از سرویس / نقص گواهی',
          redWarningMessage: `هشدار تجهیز بحرانی ${eq.code}: وضعیت تجهیز خارج از سرویس است و استفاده از آن تا رفع نقص ممنوع است!`,
          correctReminder: 'یادآوری روش صحیح: تگ قرمز منع بهره‌برداری نصب و تست/سرویس ایمنی را ثبت نمایید.',
          severity: 'critical'
        });
      }
    }
  }

  return {
    approvedGuides,
    issuedInstructions,
    approvedAttachments,
    violations
  };
}

/**
 * Evaluates a live user input value in ANY field of ANY module against all approved rules
 * (both module-specific rules and global '*' rules).
 */
export function evaluateLiveFieldInput(
  moduleKey: string,
  fieldMeta: {
    label: string;
    name?: string;
    placeholder?: string;
    value: string;
    inputType?: string;
    isCheckbox?: boolean;
    checked?: boolean;
  }
): SystemComplianceViolation[] {
  const approvedGuides = db.getApprovedGuidesForModule(moduleKey);
  if (approvedGuides.length === 0) return [];

  const descriptor = `${fieldMeta.label} ${fieldMeta.name || ''} ${fieldMeta.placeholder || ''}`.toLowerCase();
  const rawVal = fieldMeta.value || '';
  const normVal = normalizeDigits(rawVal);
  const numericVal = normVal !== '' && !Number.isNaN(Number(normVal)) ? Number(normVal) : null;

  const violations: SystemComplianceViolation[] = [];
  const makeLiveId = (ruleId: string) =>
    `live_${ruleId}_${(fieldMeta.label || 'field').replace(/\s+/g, '_')}`;

  for (const entry of approvedGuides) {
    for (const rule of entry.validationRules || []) {
      const matchers = rule.fieldMatchers || [];
      const isGlobalTextRule =
        rule.targetModuleKey === '*' &&
        rule.operator === 'must_not_contain' &&
        fieldMeta.inputType !== 'checkbox' &&
        fieldMeta.inputType !== 'search';

      const matchesField =
        isGlobalTextRule ||
        matchers.some(m => descriptor.includes(m.toLowerCase()));

      if (!matchesField) continue;

      if (rule.operator === 'must_not_contain' && rule.keywords && rawVal.trim().length > 0) {
        const hit = rule.keywords.find(k => rawVal.includes(k));
        if (hit) {
          violations.push({
            id: makeLiveId(rule.id),
            ruleId: rule.id,
            entryId: entry.id,
            entryTitle: entry.title,
            referenceCode: entry.referenceCode,
            moduleKey,
            fieldKey: rule.fieldKey,
            fieldLabelFa: fieldMeta.label || rule.fieldLabelFa,
            detectedValue: `«${hit}»`,
            redWarningMessage: rule.redWarningMessageFa,
            correctReminder: rule.correctiveReminderFa,
            severity: rule.severity
          });
        }
      }

      if (rule.operator === 'must_contain_any' && rule.keywords && rule.keywords.length > 0 && rawVal.trim().length >= 3) {
        if (!rule.keywords.some(k => rawVal.includes(k))) {
          violations.push({
            id: makeLiveId(rule.id),
            ruleId: rule.id,
            entryId: entry.id,
            entryTitle: entry.title,
            referenceCode: entry.referenceCode,
            moduleKey,
            fieldKey: rule.fieldKey,
            fieldLabelFa: fieldMeta.label || rule.fieldLabelFa,
            detectedValue: rawVal,
            redWarningMessage: rule.redWarningMessageFa,
            correctReminder: rule.correctiveReminderFa,
            severity: rule.severity
          });
        }
      }

      if (rule.operator === 'required_non_empty' && !fieldMeta.isCheckbox && rawVal.trim() === '') {
        violations.push({
          id: makeLiveId(rule.id),
          ruleId: rule.id,
          entryId: entry.id,
          entryTitle: entry.title,
          referenceCode: entry.referenceCode,
          moduleKey,
          fieldKey: rule.fieldKey,
          fieldLabelFa: fieldMeta.label || rule.fieldLabelFa,
          detectedValue: 'فیلد خالی',
          redWarningMessage: rule.redWarningMessageFa,
          correctReminder: rule.correctiveReminderFa,
          severity: rule.severity
        });
      }

      if (rule.operator === 'boolean_must_be_true') {
        if (fieldMeta.isCheckbox && fieldMeta.checked === false) {
          violations.push({
            id: makeLiveId(rule.id),
            ruleId: rule.id,
            entryId: entry.id,
            entryTitle: entry.title,
            referenceCode: entry.referenceCode,
            moduleKey,
            fieldKey: rule.fieldKey,
            fieldLabelFa: fieldMeta.label || rule.fieldLabelFa,
            detectedValue: 'غیرفعال',
            redWarningMessage: rule.redWarningMessageFa,
            correctReminder: rule.correctiveReminderFa,
            severity: rule.severity
          });
        } else if (!fieldMeta.isCheckbox && rawVal.trim() === '') {
          violations.push({
            id: makeLiveId(rule.id),
            ruleId: rule.id,
            entryId: entry.id,
            entryTitle: entry.title,
            referenceCode: entry.referenceCode,
            moduleKey,
            fieldKey: rule.fieldKey,
            fieldLabelFa: fieldMeta.label || rule.fieldLabelFa,
            detectedValue: 'خالی',
            redWarningMessage: rule.redWarningMessageFa,
            correctReminder: rule.correctiveReminderFa,
            severity: rule.severity
          });
        }
      }

      if (numericVal !== null) {
        if (
          rule.operator === 'numeric_range' &&
          ((rule.minValue !== undefined && numericVal < rule.minValue) ||
            (rule.maxValue !== undefined && numericVal > rule.maxValue))
        ) {
          violations.push({
            id: makeLiveId(rule.id),
            ruleId: rule.id,
            entryId: entry.id,
            entryTitle: entry.title,
            referenceCode: entry.referenceCode,
            moduleKey,
            fieldKey: rule.fieldKey,
            fieldLabelFa: fieldMeta.label || rule.fieldLabelFa,
            detectedValue: String(numericVal),
            redWarningMessage: rule.redWarningMessageFa,
            correctReminder: rule.correctiveReminderFa,
            severity: rule.severity
          });
        } else if (rule.operator === 'numeric_max' && rule.maxValue !== undefined && numericVal > rule.maxValue) {
          violations.push({
            id: makeLiveId(rule.id),
            ruleId: rule.id,
            entryId: entry.id,
            entryTitle: entry.title,
            referenceCode: entry.referenceCode,
            moduleKey,
            fieldKey: rule.fieldKey,
            fieldLabelFa: fieldMeta.label || rule.fieldLabelFa,
            detectedValue: String(numericVal),
            redWarningMessage: rule.redWarningMessageFa,
            correctReminder: rule.correctiveReminderFa,
            severity: rule.severity
          });
        } else if (rule.operator === 'numeric_min' && rule.minValue !== undefined && numericVal < rule.minValue) {
          violations.push({
            id: makeLiveId(rule.id),
            ruleId: rule.id,
            entryId: entry.id,
            entryTitle: entry.title,
            referenceCode: entry.referenceCode,
            moduleKey,
            fieldKey: rule.fieldKey,
            fieldLabelFa: fieldMeta.label || rule.fieldLabelFa,
            detectedValue: String(numericVal),
            redWarningMessage: rule.redWarningMessageFa,
            correctReminder: rule.correctiveReminderFa,
            severity: rule.severity
          });
        }
      }
    }
  }

  return violations;
}
