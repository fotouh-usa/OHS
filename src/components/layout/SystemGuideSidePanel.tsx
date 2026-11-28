// ============================================================================
// System Guide Side Panel (راهنمای سیستم - دسترسی انحصاری رئیس سیستم)
// مدیریت قوانین، استانداردها، آیین‌نامه‌ها، دستورالعمل‌ها (متن، عکس، فایل، فیلم)
// و موتور چک و تایید هوشمند پیش از ابلاغ به بخش‌های سامانه
// ============================================================================

import React, { useState, useRef } from 'react';
import {
  BookOpenCheck,
  ShieldCheck,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Image as ImageIcon,
  Film,
  Paperclip,
  Trash2,
  Sparkles,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  ScanSearch,
  Layers,
  Archive,
  Calendar
} from 'lucide-react';
import {
  DocumentLifecycleStatus,
  RuleOperator,
  SystemGuideAttachment,
  SystemGuideCategory,
  SystemGuideEntry,
  SystemGuideMediaType,
  SystemGuideValidationRule,
  UserProfile
} from '../../types';
import { db } from '../../services/storage';
import { getModuleTitleFa, SYSTEM_MODULE_CATALOG } from '../../data/systemGuideSeeds';
import { verifySystemGuideEntryWithSystem } from '../../services/systemGuideEngine';
import { toPersianDigits } from '../../utils/persianDate';
import { SmartNumberInput } from '../common/SmartNumberInput';

interface SystemGuideSidePanelProps {
  activeModule: string;
  currentUser: UserProfile;
  companyId: string;
  guideVersion: number;
  onGuideUpdated: () => void;
  onNavigate?: (moduleKey: string) => void;
  violationCount: number;
}

const CATEGORY_LABELS: Record<SystemGuideCategory, { label: string; color: string }> = {
  standard: { label: 'استاندارد', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  law: { label: 'قانون', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  regulation: { label: 'آیین‌نامه', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  instruction: { label: 'دستورالعمل اجرایی', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  procedure: { label: 'روش اجرایی', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
  iso: { label: 'مستندات ISO', color: 'bg-violet-100 text-violet-800 border-violet-200' }
};

const LIFECYCLE_BADGE: Record<DocumentLifecycleStatus, { label: string; cls: string }> = {
  valid: { label: 'معتبر', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  new: { label: 'جدید', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  invalid: { label: 'نامعتبر', cls: 'bg-rose-50 text-rose-800 border-rose-200' },
  obsolete: { label: 'منسوخ', cls: 'bg-slate-200 text-slate-700 border-slate-300' }
};

export const SystemGuideSidePanel: React.FC<SystemGuideSidePanelProps> = ({
  activeModule,
  currentUser,
  guideVersion: _guideVersion,
  onGuideUpdated,
  onNavigate,
  violationCount
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [scopeFilter, setScopeFilter] = useState<'module' | 'all'>('module');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [panelFeedback, setPanelFeedback] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Add Entry Form State
  const [title, setTitle] = useState('');
  const [referenceCode, setReferenceCode] = useState('');
  const [subjectTopic, setSubjectTopic] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [creationYear, setCreationYear] = useState('1405');
  const [documentLifecycle, setDocumentLifecycle] = useState<DocumentLifecycleStatus>('new');
  const [category, setCategory] = useState<SystemGuideCategory>('instruction');
  const [targetScope, setTargetScope] = useState<'current' | '*'>('current');
  const [contentText, setContentText] = useState('');
  const [attachments, setAttachments] = useState<SystemGuideAttachment[]>([]);

  // Optional Custom Field Enforcement Rule Builder
  const [enableCustomRule, setEnableCustomRule] = useState(false);
  const [ruleFieldLabel, setRuleFieldLabel] = useState('');
  const [ruleMatchersText, setRuleMatchersText] = useState('');
  const [ruleOperator, setRuleOperator] = useState<RuleOperator>('must_not_contain');
  const [ruleMin, setRuleMin] = useState<string>('');
  const [ruleMax, setRuleMax] = useState<string>('');
  const [ruleKeywords, setRuleKeywords] = useState<string>('');
  const [ruleRedWarning, setRuleRedWarning] = useState('');
  const [ruleCorrectReminder, setRuleCorrectReminder] = useState('');

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // STRICT ACCESS CONTROL: Regular users have ZERO access to System Guide management
  if (currentUser.role !== 'system_admin') {
    return null;
  }

  const activeModuleMeta = SYSTEM_MODULE_CATALOG.find(m => m.key === activeModule);
  const activeModuleTitle = getModuleTitleFa(activeModule);

  // Fetch all entries (including unapproved pending entries, ONLY permitted because role === 'system_admin')
  const entries =
    scopeFilter === 'module'
      ? db.getSystemGuideEntries(activeModule, true)
      : db.getSystemGuideEntries(undefined, true);

  const pendingCount = entries.filter(e => e.status !== 'verified_approved').length;
  const approvedCount = entries.filter(e => e.status === 'verified_approved').length;

  const notify = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setPanelFeedback({ text, type });
    setTimeout(() => setPanelFeedback(null), 4500);
  };

  const handleMediaUpload = (files: FileList | null, mediaType: SystemGuideMediaType) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        const newAtt: SystemGuideAttachment = {
          id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          name: file.name,
          mediaType,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          uploadedAt: new Date().toLocaleDateString('fa-IR'),
          dataUrl
        };
        setAttachments(prev => [...prev, newAtt]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      notify('لطفاً عنوان قانون یا دستورالعمل را وارد نمایید.', 'error');
      return;
    }

    const effectiveModuleKey = targetScope === '*' ? '*' : activeModule;
    const effectiveModuleTitle = getModuleTitleFa(effectiveModuleKey);

    const validationRules: SystemGuideValidationRule[] = [];
    if (enableCustomRule && ruleFieldLabel.trim()) {
      const matchers = ruleMatchersText
        .split(/[،,]+/)
        .map(s => s.trim())
        .filter(Boolean);
      const keywords = ruleKeywords
        .split(/[،,]+/)
        .map(s => s.trim())
        .filter(Boolean);

      validationRules.push({
        id: `custom_rule_${Date.now()}`,
        targetModuleKey: effectiveModuleKey,
        fieldKey: `custom_${Date.now()}`,
        fieldLabelFa: ruleFieldLabel.trim(),
        fieldMatchers: matchers.length > 0 ? matchers : [ruleFieldLabel.trim()],
        operator: ruleOperator,
        minValue: ruleMin !== '' ? Number(ruleMin) : undefined,
        maxValue: ruleMax !== '' ? Number(ruleMax) : undefined,
        keywords: keywords.length > 0 ? keywords : undefined,
        expectedInstructionFa: ruleCorrectReminder.trim() || `رعایت ضابطه فیلد «${ruleFieldLabel.trim()}» مطابق ${title.trim()}`,
        redWarningMessageFa:
          ruleRedWarning.trim() ||
          `هشدار قرمز تخلف از «${title.trim()}»: مقدار ثبت‌شده در فیلد «${ruleFieldLabel.trim()}» مغایر با قانون سیستم است!`,
        correctiveReminderFa:
          ruleCorrectReminder.trim() ||
          `یادآوری روش صحیح: لطفاً مقدار «${ruleFieldLabel.trim()}» را طبق ضوابط ${title.trim()} اصلاح نمایید.`,
        severity: 'critical'
      });
    }

    const parsedKeywords = keywordsText
      .split(/[،,]+/)
      .map(s => s.trim())
      .filter(Boolean);

    const created = db.addSystemGuideEntry({
      moduleKey: effectiveModuleKey,
      moduleTitleFa: effectiveModuleTitle,
      title: title.trim(),
      referenceCode: referenceCode.trim() || undefined,
      subjectTopic: subjectTopic.trim() || undefined,
      keywords: parsedKeywords.length > 0 ? parsedKeywords : undefined,
      creationYear: creationYear.trim() || '1405',
      documentLifecycle,
      category,
      contentText: contentText.trim(),
      issuedInstructions: [],
      attachments,
      validationRules
    });

    if (created) {
      setTitle('');
      setReferenceCode('');
      setSubjectTopic('');
      setKeywordsText('');
      setCreationYear('1405');
      setDocumentLifecycle('new');
      setContentText('');
      setAttachments([]);
      setEnableCustomRule(false);
      setRuleFieldLabel('');
      setRuleMatchersText('');
      setRuleMin('');
      setRuleMax('');
      setRuleKeywords('');
      setRuleRedWarning('');
      setRuleCorrectReminder('');
      setShowAddForm(false);
      notify('پیش‌نویس در راهنمای سیستم و مخزن مدیریت اسناد ثبت شد. پس از چک و تایید سیستم در سامانه فعال می‌شود.', 'info');
      onGuideUpdated();
    }
  };

  const handleRunSystemVerification = async (entry: SystemGuideEntry) => {
    setVerifyingId(entry.id);
    try {
      const outcome = await verifySystemGuideEntryWithSystem(entry);
      db.finalizeSystemGuideCheck(entry.id, outcome);
      onGuideUpdated();
      if (outcome.status === 'verified_approved') {
        notify(`«${entry.title}» توسط سیستم بررسی، تایید و دستورالعمل‌های آن در ماژول لحاظ شد.`, 'success');
      } else {
        notify(`«${entry.title}» در بررسی سیستم تایید نشد: ${outcome.systemCheckReport}`, 'error');
      }
    } finally {
      setVerifyingId(null);
    }
  };

  const handleDeleteEntry = (id: string) => {
    if (db.deleteSystemGuideEntry(id)) {
      onGuideUpdated();
      notify('مطلب از راهنمای سیستم حذف گردید.', 'info');
    }
  };

  const applySuggestedField = (fieldLabel: string, matchers: string[]) => {
    setEnableCustomRule(true);
    setRuleFieldLabel(fieldLabel);
    setRuleMatchersText(matchers.join('، '));
  };

  // Collapsed Floating Trigger Tab for System Head
  if (!isOpen) {
    return (
      <div className="shrink-0 flex flex-col items-center bg-slate-900 text-white border-r border-slate-800 w-12 py-4 gap-4 z-10">
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition-colors cursor-pointer"
          title="باز کردن پنل راهنمای سیستم"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <div className="flex flex-col items-center gap-2 text-center">
          <BookOpenCheck className="w-5 h-5 text-emerald-400" />
          <span
            className="text-[11px] font-bold tracking-wide text-slate-200 whitespace-nowrap"
            style={{ writingMode: 'vertical-rl' }}
          >
            راهنمای سیستم (رئیس سیستم)
          </span>
        </div>
        {pendingCount > 0 && (
          <span className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-black text-[11px] flex items-center justify-center">
            {toPersianDigits(pendingCount)}
          </span>
        )}
        {violationCount > 0 && (
          <span className="w-6 h-6 rounded-full bg-rose-600 text-white font-black text-[11px] flex items-center justify-center">
            {toPersianDigits(violationCount)}
          </span>
        )}
      </div>
    );
  }

  return (
    <aside
      className="w-full lg:w-[390px] xl:w-[420px] shrink-0 bg-white border-r border-slate-200 flex flex-col lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] overflow-hidden shadow-lg z-10"
      aria-label="پنل اختصاصی راهنمای سیستم"
    >
      {/* Top Exclusive System Head Banner */}
      <div className="p-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-black text-white truncate">راهنمای سیستم</h2>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30 font-bold flex items-center gap-1 shrink-0">
                  <Lock className="w-2.5 h-2.5" />
                  <span>اختصاصی رئیس سیستم</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate mt-0.5">
                بخش انتخابی: <span className="text-emerald-300 font-bold">{activeModuleTitle}</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="جمع کردن پنل راهنمای سیستم"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Status Summary Counters */}
        <div className="grid grid-cols-3 gap-2 mt-3 text-center text-[11px]">
          <div className="bg-slate-800/80 border border-slate-700 rounded-lg py-1.5 px-2">
            <div className="text-slate-400 text-[10px]">تایید و فعال</div>
            <div className="font-black text-emerald-400 text-sm tabular-nums">{toPersianDigits(approvedCount)}</div>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-lg py-1.5 px-2">
            <div className="text-slate-400 text-[10px]">در انتظار چک</div>
            <div className="font-black text-amber-400 text-sm tabular-nums">{toPersianDigits(pendingCount)}</div>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-lg py-1.5 px-2">
            <div className="text-slate-400 text-[10px]">نواقص این بخش</div>
            <div className={`font-black text-sm tabular-nums ${violationCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {toPersianDigits(violationCount)}
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between gap-2 mt-3">
          <div className="flex bg-slate-800 p-0.5 rounded-lg text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setScopeFilter('module')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                scopeFilter === 'module' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              مربوط به این بخش
            </button>
            <button
              type="button"
              onClick={() => setScopeFilter('all')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                scopeFilter === 'all' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              کل قوانین سامانه
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddForm ? 'بستن فرم' : 'افزودن سند / قانون'}</span>
          </button>
        </div>

        {/* Direct Sync Link to Unified Documents Repository (mod-doc) */}
        {onNavigate && activeModule !== 'mod-doc' && (
          <button
            type="button"
            onClick={() => onNavigate('mod-doc')}
            className="mt-2.5 w-full py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-emerald-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>آرشیو کامل در مدیریت اسناد و مستندات (متصل به این پنل)</span>
          </button>
        )}
      </div>

      {/* Feedback Banner */}
      {panelFeedback && (
        <div
          className={`mx-3 mt-3 p-2.5 rounded-xl border text-[11px] font-bold flex items-start gap-2 shrink-0 ${
            panelFeedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : panelFeedback.type === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{panelFeedback.text}</span>
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-slate-50/70">
        {/* Privacy & Governance Notice */}
        <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] text-slate-700 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>
            کاربران عادی هیچ دسترسی به این بخش ندارند. هر قانون، استاندارد یا فایلی که اضافه کنید ابتدا باید توسط سیستم{' '}
            <strong>چک و تایید</strong> شود تا در دستورالعمل‌ها و کنترل فیلدها اعمال گردد.
          </span>
        </div>

        {/* Add New Entry Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateEntry}
            className="bg-white rounded-2xl border-2 border-emerald-500/70 p-3.5 space-y-3 shadow-md text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="font-black text-slate-900 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-emerald-600" />
                <span>ثبت قانون / آیین‌نامه / دستورالعمل جدید</span>
              </span>
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                وضعیت اولیه: در انتظار چک
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                عنوان مطلب / قانون / استاندارد <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="مثال: آیین‌نامه الزامی پایش گاز و LOTO در مجوز کار"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">نوع سند</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as SystemGuideCategory)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                >
                  <option value="standard">استاندارد</option>
                  <option value="law">قانون</option>
                  <option value="regulation">آیین‌نامه</option>
                  <option value="instruction">دستورالعمل</option>
                  <option value="procedure">روش اجرایی</option>
                  <option value="iso">مستندات ISO</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">شماره / کد مدرک</label>
                <input
                  type="text"
                  value={referenceCode}
                  onChange={e => setReferenceCode(e.target.value)}
                  placeholder="مثال: PRO-HSE-1405-01"
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">وضعیت اعتبار سند</label>
                <select
                  value={documentLifecycle}
                  onChange={e => setDocumentLifecycle(e.target.value as DocumentLifecycleStatus)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                >
                  <option value="new">جدید</option>
                  <option value="valid">معتبر و جاری</option>
                  <option value="invalid">نامعتبر</option>
                  <option value="obsolete">از دور خارج‌شده (منسوخ)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">سال ایجاد</label>
                <input
                  type="text"
                  value={creationYear}
                  onChange={e => setCreationYear(e.target.value)}
                  placeholder="1405"
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">موضوع سند</label>
                <input
                  type="text"
                  value={subjectTopic}
                  onChange={e => setSubjectTopic(e.target.value)}
                  placeholder="مثال: ایمنی کار در ارتفاع"
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">کلمات کلیدی (با ویرگول)</label>
                <input
                  type="text"
                  value={keywordsText}
                  onChange={e => setKeywordsText(e.target.value)}
                  placeholder="گازسنجی، ارتفاع، LOTO"
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">محدوده اعمال در سیستم</label>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setTargetScope('current')}
                  className={`p-2 rounded-xl border font-bold text-right transition-colors cursor-pointer ${
                    targetScope === 'current'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  فقط بخش فعلی ({activeModuleTitle})
                </button>
                <button
                  type="button"
                  onClick={() => setTargetScope('*')}
                  className={`p-2 rounded-xl border font-bold text-right transition-colors cursor-pointer ${
                    targetScope === '*'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  سراسری (همه بخش‌ها و فیلدها)
                </button>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">متن کامل قانون، ضوابط و دستورات اجرایی</label>
              <textarea
                rows={3}
                value={contentText}
                onChange={e => setContentText(e.target.value)}
                placeholder="ضوابط، مقادیر مجاز، الزامات ایمنی و موارد ممنوعه را شرح دهید تا سیستم بر اساس آن دستورالعمل صادر و فیلدها را کنترل کند..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-emerald-500 leading-relaxed"
              />
            </div>

            {/* Multi-format Attachments: Image, File, Video */}
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-800 text-[11px]">پیوست محتوا (عکس، فایل، فیلم):</div>
              <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="p-2 rounded-lg bg-white border border-slate-300 hover:border-emerald-500 text-slate-700 font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                  <span>عکس</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 rounded-lg bg-white border border-slate-300 hover:border-emerald-500 text-slate-700 font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Paperclip className="w-3.5 h-3.5 text-amber-600" />
                  <span>فایل</span>
                </button>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="p-2 rounded-lg bg-white border border-slate-300 hover:border-emerald-500 text-slate-700 font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-rose-600" />
                  <span>فیلم</span>
                </button>
              </div>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={e => handleMediaUpload(e.target.files, 'image')}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
                multiple
                className="hidden"
                onChange={e => handleMediaUpload(e.target.files, 'file')}
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                multiple
                className="hidden"
                onChange={e => handleMediaUpload(e.target.files, 'video')}
              />

              {attachments.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {attachments.map(att => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                    >
                      <span className="truncate font-medium text-slate-700">
                        [{att.mediaType === 'image' ? 'عکس' : att.mediaType === 'video' ? 'فیلم' : 'فایل'}] {att.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAttachments(prev => prev.filter(a => a.id !== att.id))}
                        className="text-rose-500 hover:text-rose-700 mr-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Structured Field Enforcement Rule Builder */}
            <div className="p-2.5 rounded-xl bg-rose-50/60 border border-rose-200 space-y-2">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-bold text-rose-900 text-[11px] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  <span>تعریف ضابطه کنترلی و هشدار قرمز برای فیلدها</span>
                </span>
                <input
                  type="checkbox"
                  checked={enableCustomRule}
                  onChange={e => setEnableCustomRule(e.target.checked)}
                  className="w-4 h-4 rounded text-rose-600"
                />
              </label>

              {activeModuleMeta && activeModuleMeta.suggestedFields.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  <span className="text-[10px] text-slate-500 w-full">فیلدهای پیشنهادی این بخش:</span>
                  {activeModuleMeta.suggestedFields.map(sf => (
                    <button
                      key={sf.fieldKey}
                      type="button"
                      onClick={() => applySuggestedField(sf.fieldLabelFa, sf.matchers)}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-white border border-rose-200 hover:border-rose-400 text-rose-800 font-semibold cursor-pointer"
                    >
                      + {sf.fieldLabelFa}
                    </button>
                  ))}
                </div>
              )}

              {enableCustomRule && (
                <div className="space-y-2 pt-1 border-t border-rose-200/70">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={ruleFieldLabel}
                      onChange={e => setRuleFieldLabel(e.target.value)}
                      placeholder="نام فیلد (مثلاً اکسیژن یا عنوان)"
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px]"
                    />
                    <input
                      type="text"
                      value={ruleMatchersText}
                      onChange={e => setRuleMatchersText(e.target.value)}
                      placeholder="کلیدواژه تطبیق فیلد (با ویرگول)"
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px]"
                    />
                  </div>

                  <select
                    value={ruleOperator}
                    onChange={e => setRuleOperator(e.target.value as RuleOperator)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px]"
                  >
                    <option value="must_not_contain">منع عبارات غیرمجاز در فیلد</option>
                    <option value="must_contain_any">الزام وجود یکی از واژه‌های قانونی در فیلد</option>
                    <option value="required_non_empty">الزام پر بودن (خالی نماندن) فیلد</option>
                    <option value="numeric_range">محدوده عددی مجاز (حداقل تا حداکثر)</option>
                    <option value="numeric_max">سقف عددی مجاز (حداکثر)</option>
                    <option value="numeric_min">کف عددی مجاز (حداقل)</option>
                    <option value="boolean_must_be_true">الزام فعال بودن (چک‌باکس / پلاک)</option>
                  </select>

                  {(ruleOperator === 'numeric_range' || ruleOperator === 'numeric_min' || ruleOperator === 'numeric_max') && (
                    <div className="grid grid-cols-2 gap-2">
                      {ruleOperator !== 'numeric_max' && (
                        <SmartNumberInput
                          allowNegative
                          value={ruleMin}
                          onTextChange={setRuleMin}
                          placeholder="حداقل مجاز"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] font-mono"
                        />
                      )}
                      {ruleOperator !== 'numeric_min' && (
                        <SmartNumberInput
                          allowNegative
                          value={ruleMax}
                          onTextChange={setRuleMax}
                          placeholder="حداکثر مجاز"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] font-mono"
                        />
                      )}
                    </div>
                  )}

                  {(ruleOperator === 'must_not_contain' || ruleOperator === 'must_contain_any') && (
                    <input
                      type="text"
                      value={ruleKeywords}
                      onChange={e => setRuleKeywords(e.target.value)}
                      placeholder="کلمات کلیدی جداشده با ویرگول (،)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px]"
                    />
                  )}

                  <input
                    type="text"
                    value={ruleRedWarning}
                    onChange={e => setRuleRedWarning(e.target.value)}
                    placeholder="متن هشدار قرمز در صورت تخطی کاربر..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-rose-300 bg-white text-[11px]"
                  />

                  <input
                    type="text"
                    value={ruleCorrectReminder}
                    onChange={e => setRuleCorrectReminder(e.target.value)}
                    placeholder="یادآوری کار درست و روش صحیح طبق قانون..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-white text-[11px]"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-bold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
              >
                ثبت در صف بررسی سیستم
              </button>
            </div>
          </form>
        )}

        {/* Entries List */}
        {entries.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
            <Layers className="w-8 h-8 text-slate-300 mx-auto" />
            <div className="text-xs font-bold text-slate-700">هنوز قانونی برای این بخش ثبت نشده است</div>
            <p className="text-[11px] text-slate-500">
              از دکمه «افزودن قانون / دستورالعمل» استفاده کنید تا قوانین و فایل‌ها پس از چک سیستم در این بخش لحاظ شوند.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map(entry => {
              const catMeta = CATEGORY_LABELS[entry.category] || CATEGORY_LABELS.instruction;
              const lifecycleKey: DocumentLifecycleStatus = entry.documentLifecycle || 'valid';
              const lifecycleMeta = LIFECYCLE_BADGE[lifecycleKey];
              const isVerified = entry.status === 'verified_approved';
              const isFailed = entry.status === 'system_checked_failed';
              const isPending = entry.status === 'pending_check';

              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl border p-3.5 space-y-2.5 bg-white transition-all shadow-xs ${
                    isVerified
                      ? 'border-emerald-300'
                      : isFailed
                      ? 'border-rose-300 bg-rose-50/30'
                      : 'border-amber-400 bg-amber-50/30'
                  }`}
                >
                  {/* Entry Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${catMeta.color}`}>
                        {catMeta.label}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${lifecycleMeta.cls}`}>
                        {lifecycleMeta.label}
                      </span>
                      {entry.creationYear && (
                        <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md flex items-center gap-0.5 tabular-nums">
                          <Calendar className="w-2.5 h-2.5" />
                          <span>{toPersianDigits(entry.creationYear)}</span>
                        </span>
                      )}
                      {entry.moduleKey === '*' && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-800 text-white">
                          فرابخشی
                        </span>
                      )}
                      {entry.referenceCode && (
                        <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {entry.referenceCode}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {isVerified ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>تایید و فعال</span>
                        </span>
                      ) : isFailed ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          <span>رد در چک سیستم</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>در انتظار چک سیستم (مخفی برای کاربر)</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                        title="حذف از راهنمای سیستم"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Title & Scope */}
                  <div>
                    <h3 className="text-xs font-black text-slate-900 leading-snug">{entry.title}</h3>
                    {scopeFilter === 'all' && (
                      <div className="text-[10px] text-slate-500 mt-0.5">بخش هدف: {entry.moduleTitleFa}</div>
                    )}
                  </div>

                  {/* Content Text */}
                  {entry.contentText && (
                    <p className="text-[11px] text-slate-700 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      {entry.contentText}
                    </p>
                  )}

                  {/* Attachments Preview (Image / Video / File) */}
                  {entry.attachments && entry.attachments.length > 0 && (
                    <div className="space-y-2">
                      {entry.attachments.map(att => (
                        <div key={att.id} className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-[11px]">
                          {att.mediaType === 'image' && att.dataUrl && (
                            <div className="space-y-1.5">
                              <img
                                src={att.dataUrl}
                                alt={att.name}
                                className="w-full max-h-36 object-cover rounded-lg border border-slate-200"
                              />
                              <div className="flex items-center justify-between text-slate-600">
                                <span className="truncate">{att.name}</span>
                                <a href={att.dataUrl} download={att.name} className="text-emerald-700 font-bold flex items-center gap-1">
                                  <Download className="w-3 h-3" />
                                  <span>دانلود</span>
                                </a>
                              </div>
                            </div>
                          )}

                          {att.mediaType === 'video' && att.dataUrl && (
                            <div className="space-y-1.5">
                              <video src={att.dataUrl} controls className="w-full max-h-40 rounded-lg bg-black" />
                              <div className="text-slate-600 truncate font-medium">{att.name}</div>
                            </div>
                          )}

                          {att.mediaType === 'file' && (
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <FileText className="w-4 h-4 text-amber-600 shrink-0" />
                                <span className="truncate font-medium text-slate-800">{att.name}</span>
                              </div>
                              <a
                                href={att.dataUrl}
                                download={att.name}
                                className="text-emerald-700 font-bold flex items-center gap-1 shrink-0"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>دریافت</span>
                              </a>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Extracted Instructions & Validation Rules Count */}
                  {isVerified && entry.issuedInstructions.length > 0 && (
                    <div className="p-2 rounded-xl bg-emerald-50/70 border border-emerald-200 text-[11px] space-y-1">
                      <div className="font-bold text-emerald-900">
                        دستورالعمل‌های صادره فعال ({toPersianDigits(entry.issuedInstructions.length)} مورد) • ضوابط فیلدها ({toPersianDigits(entry.validationRules.length)}):
                      </div>
                      <ul className="list-disc pr-4 space-y-0.5 text-emerald-800">
                        {entry.issuedInstructions.slice(0, 2).map((ins, i) => (
                          <li key={i}>{ins}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* System Check Report */}
                  {entry.systemCheckReport && (
                    <div
                      className={`p-2 rounded-xl text-[10px] leading-relaxed border ${
                        isVerified
                          ? 'bg-slate-50 border-slate-200 text-slate-700'
                          : 'bg-rose-50 border-rose-200 text-rose-800'
                      }`}
                    >
                      <strong>گزارش چک سیستم: </strong>
                      {entry.systemCheckReport}
                    </div>
                  )}

                  {/* System Verification Trigger Button */}
                  {(isPending || isFailed) && (
                    <button
                      type="button"
                      disabled={verifyingId === entry.id}
                      onClick={() => handleRunSystemVerification(entry)}
                      className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <ScanSearch className="w-4 h-4 text-emerald-400" />
                      <span>
                        {verifyingId === entry.id
                          ? 'در حال بررسی هوشمند توسط سیستم...'
                          : 'چک توسط سیستم، استخراج دستورالعمل و تایید نهایی'}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
