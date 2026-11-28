// ============================================================================
// MOD-DOC: Unified Enterprise Documents, Standards, Laws & ISO Repository
// مدیریت یکپارچه اسناد، استانداردها، قوانین، آیین‌نامه‌ها، روش‌های اجرایی و مستندات ISO
// منبع واحد متصل به «راهنمای سیستم» و «دستورالعمل‌های لازم‌الاجرای صادره»
// ============================================================================

import React, { useMemo, useRef, useState } from 'react';
import {
  Archive,
  Ban,
  BookOpen,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Filter,
  Image as ImageIcon,
  Lock,
  Paperclip,
  Plus,
  ScanSearch,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Film,
  X,
  XCircle
} from 'lucide-react';
import {
  DocumentLifecycleStatus,
  SystemGuideAttachment,
  SystemGuideCategory,
  SystemGuideEntry,
  SystemGuideMediaType,
  UserProfile
} from '../../types';
import { db } from '../../services/storage';
import { getModuleTitleFa, SYSTEM_MODULE_CATALOG } from '../../data/systemGuideSeeds';
import { verifySystemGuideEntryWithSystem } from '../../services/systemGuideEngine';
import { toPersianDigits } from '../../utils/persianDate';

interface DocumentsRepositoryViewProps {
  currentUser: UserProfile;
  guideVersion: number;
  onGuideUpdated: () => void;
  onNavigate?: (moduleKey: string) => void;
}

type SearchFieldScope = 'all' | 'code' | 'subject' | 'keywords';

export const DOC_CATEGORY_META: Record<
  SystemGuideCategory,
  { label: string; shortLabel: string; accentCls: string }
> = {
  law: { label: 'قانون', shortLabel: 'قانون', accentCls: 'text-rose-700 bg-rose-50 border-rose-200' },
  regulation: {
    label: 'آیین‌نامه',
    shortLabel: 'آیین‌نامه',
    accentCls: 'text-amber-800 bg-amber-50 border-amber-200'
  },
  standard: {
    label: 'استاندارد',
    shortLabel: 'استاندارد',
    accentCls: 'text-indigo-700 bg-indigo-50 border-indigo-200'
  },
  procedure: {
    label: 'روش اجرایی',
    shortLabel: 'روش اجرایی',
    accentCls: 'text-sky-700 bg-sky-50 border-sky-200'
  },
  instruction: {
    label: 'دستورالعمل اجرایی',
    shortLabel: 'دستورالعمل',
    accentCls: 'text-emerald-700 bg-emerald-50 border-emerald-200'
  },
  iso: {
    label: 'مستندات ISO',
    shortLabel: 'ISO',
    accentCls: 'text-violet-700 bg-violet-50 border-violet-200'
  }
};

export const DOC_LIFECYCLE_META: Record<
  DocumentLifecycleStatus,
  { label: string; desc: string; badgeCls: string; borderCls: string }
> = {
  valid: {
    label: 'معتبر و جاری',
    desc: 'سند فعال و متصل به دستورالعمل‌های لازم‌الاجرا',
    badgeCls: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    borderCls: 'border-slate-200'
  },
  new: {
    label: 'جدید (تازه‌ابلاغ)',
    desc: 'سند جدیدالتصویب و فعال در دستورالعمل‌های سامانه',
    badgeCls: 'bg-sky-100 text-sky-800 border-sky-200',
    borderCls: 'border-sky-300'
  },
  invalid: {
    label: 'نامعتبر',
    desc: 'فاقد اعتبار اجرایی — در دستورالعمل‌های لازم‌الاجرا لحاظ نمی‌شود',
    badgeCls: 'bg-rose-100 text-rose-800 border-rose-200',
    borderCls: 'border-rose-300 bg-rose-50/20'
  },
  obsolete: {
    label: 'از دور خارج‌شده (منسوخ)',
    desc: 'بایگانی‌شده جهت سوابق ممیزی — جایگزین‌شده با نسخه جدیدتر',
    badgeCls: 'bg-slate-200 text-slate-700 border-slate-300',
    borderCls: 'border-slate-300 bg-slate-50/70'
  }
};

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .trim();
}

export const DocumentsRepositoryView: React.FC<DocumentsRepositoryViewProps> = ({
  currentUser,
  guideVersion,
  onGuideUpdated,
  onNavigate
}) => {
  const isSystemAdmin = currentUser.role === 'system_admin';

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchScope, setSearchScope] = useState<SearchFieldScope>('all');
  const [lifecycleFilter, setLifecycleFilter] = useState<'all' | DocumentLifecycleStatus | 'pending_draft'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SystemGuideCategory>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);

  // System Admin Add/Edit Modal State
  const [showEditorModal, setShowEditorModal] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formRefCode, setFormRefCode] = useState('');
  const [formCategory, setFormCategory] = useState<SystemGuideCategory>('standard');
  const [formLifecycle, setFormLifecycle] = useState<DocumentLifecycleStatus>('new');
  const [formYear, setFormYear] = useState('1405');
  const [formRevision, setFormRevision] = useState('Rev.01');
  const [formSupersededBy, setFormSupersededBy] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formKeywordsText, setFormKeywordsText] = useState('');
  const [formModuleKey, setFormModuleKey] = useState<string>('*');
  const [formContentText, setFormContentText] = useState('');
  const [formAttachments, setFormAttachments] = useState<SystemGuideAttachment[]>([]);

  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const notify = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback(null), 4500);
  };

  // Unified Single Source of Truth (synced with SystemGuideSidePanel & ModuleComplianceBanner)
  const allDocs = useMemo<SystemGuideEntry[]>(
    () => db.getAllDocumentsForRepository(isSystemAdmin),
    [isSystemAdmin, guideVersion, currentUser.role]
  );

  // Distinct creation years sorted descending
  const availableYears = useMemo(() => {
    const set = new Set<string>();
    allDocs.forEach(d => {
      const y = (d.creationYear || d.createdAt?.slice(0, 4) || '').trim();
      if (y) set.add(normalizeSearch(y));
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [allDocs]);

  // Top keywords extracted from repository for 1-click search
  const popularKeywords = useMemo(() => {
    const counts = new Map<string, number>();
    allDocs.forEach(d => {
      (d.keywords || []).forEach(kw => {
        const clean = kw.trim();
        if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([kw]) => kw);
  }, [allDocs]);

  // Real KPI counters
  const stats = useMemo(() => {
    const published = allDocs.filter(d => d.status === 'verified_approved');
    return {
      total: allDocs.length,
      valid: published.filter(d => (d.documentLifecycle || 'valid') === 'valid').length,
      newDocs: published.filter(d => d.documentLifecycle === 'new').length,
      invalid: published.filter(d => d.documentLifecycle === 'invalid').length,
      obsolete: published.filter(d => d.documentLifecycle === 'obsolete').length,
      pendingDrafts: allDocs.filter(d => d.status !== 'verified_approved').length
    };
  }, [allDocs]);

  // Filtered Documents List
  const filteredDocs = useMemo(() => {
    const q = normalizeSearch(searchQuery);
    return allDocs.filter(doc => {
      const lifecycle: DocumentLifecycleStatus = doc.documentLifecycle || 'valid';
      const docYear = normalizeSearch(doc.creationYear || doc.createdAt?.slice(0, 4) || '');

      if (lifecycleFilter === 'pending_draft') {
        if (doc.status === 'verified_approved') return false;
      } else if (lifecycleFilter !== 'all') {
        if (doc.status !== 'verified_approved' || lifecycle !== lifecycleFilter) return false;
      }

      if (categoryFilter !== 'all' && doc.category !== categoryFilter) return false;
      if (yearFilter !== 'all' && docYear !== yearFilter) return false;
      if (moduleFilter !== 'all' && doc.moduleKey !== moduleFilter) return false;

      if (!q) return true;

      const codeHaystack = normalizeSearch(`${doc.referenceCode || ''} ${doc.revisionNumber || ''} ${doc.id}`);
      const subjectHaystack = normalizeSearch(`${doc.title} ${doc.subjectTopic || ''} ${doc.moduleTitleFa}`);
      const keywordsHaystack = normalizeSearch((doc.keywords || []).join(' '));
      const bodyHaystack = normalizeSearch(
        `${doc.contentText} ${(doc.issuedInstructions || []).join(' ')} ${docYear}`
      );

      if (searchScope === 'code') return codeHaystack.includes(q);
      if (searchScope === 'subject') return subjectHaystack.includes(q);
      if (searchScope === 'keywords') return keywordsHaystack.includes(q) || subjectHaystack.includes(q);
      return (
        codeHaystack.includes(q) ||
        subjectHaystack.includes(q) ||
        keywordsHaystack.includes(q) ||
        bodyHaystack.includes(q)
      );
    });
  }, [allDocs, searchQuery, searchScope, lifecycleFilter, categoryFilter, yearFilter, moduleFilter]);

  // System Admin Modal Helpers
  const openCreateModal = () => {
    if (!isSystemAdmin) return;
    setEditingEntryId(null);
    setFormTitle('');
    setFormRefCode('');
    setFormCategory('standard');
    setFormLifecycle('new');
    setFormYear('1405');
    setFormRevision('Rev.01');
    setFormSupersededBy('');
    setFormSubject('');
    setFormKeywordsText('');
    setFormModuleKey('*');
    setFormContentText('');
    setFormAttachments([]);
    setShowEditorModal(true);
  };

  const openEditModal = (doc: SystemGuideEntry) => {
    if (!isSystemAdmin) return;
    setEditingEntryId(doc.id);
    setFormTitle(doc.title);
    setFormRefCode(doc.referenceCode || '');
    setFormCategory(doc.category);
    setFormLifecycle(doc.documentLifecycle || 'valid');
    setFormYear(doc.creationYear || doc.createdAt?.slice(0, 4) || '1405');
    setFormRevision(doc.revisionNumber || 'Rev.01');
    setFormSupersededBy(doc.supersededByCode || '');
    setFormSubject(doc.subjectTopic || '');
    setFormKeywordsText((doc.keywords || []).join('، '));
    setFormModuleKey(doc.moduleKey);
    setFormContentText(doc.contentText);
    setFormAttachments(doc.attachments || []);
    setShowEditorModal(true);
  };

  const handleUploadAttachment = (files: FileList | null, mediaType: SystemGuideMediaType) => {
    if (!isSystemAdmin || !files || files.length === 0) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        setFormAttachments(prev => [
          ...prev,
          {
            id: `doc_att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            mediaType,
            mimeType: file.type || 'application/octet-stream',
            size: file.size,
            uploadedAt: new Date().toLocaleDateString('fa-IR'),
            dataUrl
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSaveDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSystemAdmin) return;
    if (!formTitle.trim()) {
      notify('لطفاً عنوان سند یا استاندارد را وارد نمایید.', 'error');
      return;
    }

    const keywords = formKeywordsText
      .split(/[،,]+/)
      .map(s => s.trim())
      .filter(Boolean);
    const modTitle = getModuleTitleFa(formModuleKey);

    if (editingEntryId) {
      const updated = db.updateSystemGuideEntry(editingEntryId, {
        title: formTitle.trim(),
        referenceCode: formRefCode.trim() || undefined,
        category: formCategory,
        documentLifecycle: formLifecycle,
        creationYear: normalizeSearch(formYear) || '1405',
        revisionNumber: formRevision.trim() || undefined,
        supersededByCode: formSupersededBy.trim() || undefined,
        subjectTopic: formSubject.trim() || undefined,
        keywords,
        moduleKey: formModuleKey,
        moduleTitleFa: modTitle,
        contentText: formContentText.trim(),
        attachments: formAttachments
      });
      if (updated) {
        onGuideUpdated();
        setShowEditorModal(false);
        notify(`مستند «${updated.title}» با موفقیت به‌روزرسانی و در کل سامانه همگام‌سازی شد.`, 'success');
      }
      return;
    }

    const created = db.addSystemGuideEntry({
      moduleKey: formModuleKey,
      moduleTitleFa: modTitle,
      title: formTitle.trim(),
      referenceCode: formRefCode.trim() || `DOC-${formYear || '1405'}-${Date.now().toString().slice(-3)}`,
      subjectTopic: formSubject.trim() || undefined,
      keywords,
      creationYear: normalizeSearch(formYear) || '1405',
      revisionNumber: formRevision.trim() || 'Rev.01',
      documentLifecycle: formLifecycle,
      supersededByCode: formSupersededBy.trim() || undefined,
      category: formCategory,
      contentText: formContentText.trim(),
      issuedInstructions: [],
      attachments: formAttachments,
      validationRules: []
    });

    if (created) {
      onGuideUpdated();
      setShowEditorModal(false);
      notify(
        'سند با وضعیت «در انتظار چک و تایید سیستم» ثبت شد. پس از اجرای چک سیستم، به‌طور خودکار در راهنمای سیستم و دستورالعمل‌های لازم‌الاجرا اعمال می‌گردد.',
        'info'
      );
    }
  };

  const handleRunSystemVerify = async (doc: SystemGuideEntry) => {
    if (!isSystemAdmin) return;
    setVerifyingId(doc.id);
    try {
      const outcome = await verifySystemGuideEntryWithSystem(doc);
      db.finalizeSystemGuideCheck(doc.id, outcome);
      onGuideUpdated();
      if (outcome.status === 'verified_approved') {
        notify(
          `«${doc.title}» توسط سیستم تایید شد و در بخش دستورالعمل‌های لازم‌الاجرا و راهنمای سیستم فعال گردید.`,
          'success'
        );
      } else {
        notify(`«${doc.title}» تایید نشد: ${outcome.systemCheckReport}`, 'error');
      }
    } finally {
      setVerifyingId(null);
    }
  };

  const handleQuickLifecycleChange = (doc: SystemGuideEntry, nextLifecycle: DocumentLifecycleStatus) => {
    if (!isSystemAdmin) return;
    db.updateSystemGuideEntry(doc.id, { documentLifecycle: nextLifecycle });
    onGuideUpdated();
    const label = DOC_LIFECYCLE_META[nextLifecycle].label;
    notify(
      nextLifecycle === 'invalid' || nextLifecycle === 'obsolete'
        ? `وضعیت سند «${doc.title}» به «${label}» تغییر یافت و از دستورالعمل‌های لازم‌الاجرای فعال خارج شد.`
        : `وضعیت سند «${doc.title}» به «${label}» تغییر یافت و در دستورالعمل‌های سامانه فعال است.`,
      'info'
    );
  };

  const handleDeleteDoc = (doc: SystemGuideEntry) => {
    if (!isSystemAdmin) return;
    if (db.deleteSystemGuideEntry(doc.id)) {
      onGuideUpdated();
      notify(`سند «${doc.title}» از مخزن اسناد و راهنمای سیستم حذف گردید.`, 'info');
    }
  };

  return (
    <div className="space-y-5">
      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-bold flex items-start justify-between gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : feedback.type === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-900'
              : 'bg-sky-50 border-sky-300 text-sky-900'
          }`}
        >
          <div className="flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{feedback.text}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
            <BookOpenCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-black text-slate-900">
              مدیریت یکپارچه اسناد، استانداردها، قوانین و مستندات HSE
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              مخزن واحد کلیه قوانین، آیین‌نامه‌ها، استانداردها، روش‌های اجرایی، دستورالعمل‌ها و مستندات ISO — متصل مستقیم به «راهنمای سیستم» و «دستورالعمل‌های لازم‌الاجرای صادره» در کل سامانه
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isSystemAdmin ? (
            <button
              type="button"
              onClick={openCreateModal}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن سند / استاندارد / آیین‌نامه / ISO</span>
            </button>
          ) : (
            <div className="px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-[11px] text-slate-700 font-bold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>دسترسی مشاهده و جستجو · افزودن و ویرایش انحصاری رئیس سیستم</span>
            </div>
          )}
        </div>
      </div>

      {/* Governance & Read-Only Transparency Notice for Non-System-Admin Users */}
      {!isSystemAdmin && (
        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>حاکمیت اسناد سامانه:</strong> تمامی کاربران می‌توانند کلیه استانداردها، قوانین، آیین‌نامه‌ها، روش‌های اجرایی و مستندات ISO (معتبر، جدید، نامعتبر و از دور خارج‌شده) را در این بخش مشاهده، جستجو و دریافت کنند. افزودن، ویرایش، تغییر وضعیت اعتبار و ابلاغ دستورالعمل جدید منحصراً در اختیار <strong>رئیس سیستم</strong> است و اسناد معتبر و جدید تاییدشده به‌صورت خودکار در بخش «دستورالعمل‌های لازم‌الاجرای صادره» ماژول‌ها نمایش داده می‌شوند.
          </div>
        </div>
      )}

      {/* KPI Strip (Clickable Quick Filters) */}
      <div className={`grid grid-cols-2 sm:grid-cols-3 ${isSystemAdmin ? 'lg:grid-cols-6' : 'lg:grid-cols-5'} gap-3`}>
        {[
          {
            id: 'all' as const,
            label: 'کل مستندات سامانه',
            value: stats.total,
            tone: 'text-slate-900',
            activeRing: 'border-slate-900 bg-slate-50'
          },
          {
            id: 'valid' as const,
            label: 'معتبر و جاری',
            value: stats.valid,
            tone: 'text-emerald-700',
            activeRing: 'border-emerald-600 bg-emerald-50/60'
          },
          {
            id: 'new' as const,
            label: 'جدید (تازه‌ابلاغ)',
            value: stats.newDocs,
            tone: 'text-sky-700',
            activeRing: 'border-sky-600 bg-sky-50/60'
          },
          {
            id: 'invalid' as const,
            label: 'نامعتبر',
            value: stats.invalid,
            tone: 'text-rose-700',
            activeRing: 'border-rose-600 bg-rose-50/60'
          },
          {
            id: 'obsolete' as const,
            label: 'از دور خارج‌شده',
            value: stats.obsolete,
            tone: 'text-slate-600',
            activeRing: 'border-slate-500 bg-slate-100'
          },
          ...(isSystemAdmin
            ? [
                {
                  id: 'pending_draft' as const,
                  label: 'در انتظار چک سیستم',
                  value: stats.pendingDrafts,
                  tone: 'text-amber-700',
                  activeRing: 'border-amber-500 bg-amber-50/60'
                }
              ]
            : [])
        ].map(kpi => {
          const isActive = lifecycleFilter === kpi.id;
          return (
            <button
              key={kpi.id}
              type="button"
              onClick={() => setLifecycleFilter(kpi.id)}
              className={`p-3.5 rounded-xl border text-right transition-colors cursor-pointer ${
                isActive ? kpi.activeRing : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="text-[11px] font-bold text-slate-500">{kpi.label}</div>
              <div className={`text-2xl font-black mt-1 tabular-nums ${kpi.tone}`}>
                {toPersianDigits(kpi.value)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Advanced Search (By Number / Subject / Keywords) & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5 text-xs">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو بر اساس شماره/کد مدرک (مثلاً ISO 45001 یا REG-PTW)، موضوع، عنوان یا کلمات کلیدی..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl pr-9 pl-9 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute left-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Scope Selector */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl shrink-0 overflow-x-auto">
            {(
              [
                { id: 'all', label: 'همه فیلدها' },
                { id: 'code', label: 'شماره / کد مدرک' },
                { id: 'subject', label: 'موضوع و عنوان' },
                { id: 'keywords', label: 'کلمات کلیدی' }
              ] as const
            ).map(scope => (
              <button
                key={scope.id}
                type="button"
                onClick={() => setSearchScope(scope.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  searchScope === scope.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {scope.label}
              </button>
            ))}
          </div>
        </div>

        {/* Structured Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              <span>نوع مستند</span>
            </label>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value as 'all' | SystemGuideCategory)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">همه انواع (قانون، آیین‌نامه، استاندارد، ISO...)</option>
              {(Object.keys(DOC_CATEGORY_META) as SystemGuideCategory[]).map(cat => (
                <option key={cat} value={cat}>
                  {DOC_CATEGORY_META[cat].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>سال ایجاد</span>
            </label>
            <select
              value={yearFilter}
              onChange={e => setYearFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-mono"
            >
              <option value="all">همه سال‌ها</option>
              {availableYears.map(yr => (
                <option key={yr} value={yr}>
                  سال {toPersianDigits(yr)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
              <BookOpen className="w-3 h-3" />
              <span>بخش / ماژول مرتبط</span>
            </label>
            <select
              value={moduleFilter}
              onChange={e => setModuleFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">همه بخش‌های سامانه</option>
              {SYSTEM_MODULE_CATALOG.map(m => (
                <option key={m.key} value={m.key}>
                  {m.titleFa}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">وضعیت اعتبار سند</label>
            <select
              value={lifecycleFilter}
              onChange={e =>
                setLifecycleFilter(e.target.value as 'all' | DocumentLifecycleStatus | 'pending_draft')
              }
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="valid">معتبر و جاری</option>
              <option value="new">جدید (تازه‌ابلاغ)</option>
              <option value="invalid">نامعتبر</option>
              <option value="obsolete">از دور خارج‌شده (منسوخ)</option>
              {isSystemAdmin && <option value="pending_draft">در انتظار چک سیستم (پیش‌نویس)</option>}
            </select>
          </div>
        </div>

        {/* Clickable Keywords Strip */}
        {popularKeywords.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1 ml-1">
              <Tag className="w-3 h-3" />
              <span>کلمات کلیدی پرتکرار:</span>
            </span>
            {popularKeywords.map(kw => (
              <button
                key={kw}
                type="button"
                onClick={() => {
                  setSearchScope('keywords');
                  setSearchQuery(kw);
                }}
                className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-teal-50 hover:text-teal-800 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
              >
                {kw}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-1">
        <span className="font-bold tabular-nums">
          نمایش {toPersianDigits(filteredDocs.length)} مستند از مجموع {toPersianDigits(allDocs.length)} سند ثبت‌شده در سامانه
        </span>
        {(searchQuery || categoryFilter !== 'all' || yearFilter !== 'all' || moduleFilter !== 'all' || lifecycleFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSearchScope('all');
              setCategoryFilter('all');
              setYearFilter('all');
              setModuleFilter('all');
              setLifecycleFilter('all');
            }}
            className="text-teal-700 hover:underline font-bold cursor-pointer"
          >
            پاک کردن همه فیلترها
          </button>
        )}
      </div>

      {/* Documents List */}
      {filteredDocs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
          <FileText className="w-9 h-9 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-700">موردی مطابق جستجو و فیلترهای فعلی یافت نشد</div>
          <p className="text-xs text-slate-500">
            عبارت جستجو، سال ایجاد یا فیلتر نوع سند را تغییر دهید.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDocs.map(doc => {
            const catMeta = DOC_CATEGORY_META[doc.category] || DOC_CATEGORY_META.instruction;
            const lifecycle: DocumentLifecycleStatus = doc.documentLifecycle || 'valid';
            const lifeMeta = DOC_LIFECYCLE_META[lifecycle];
            const isVerified = doc.status === 'verified_approved';
            const isActiveInBanner = isVerified && (lifecycle === 'valid' || lifecycle === 'new');
            const isExpanded = expandedDocId === doc.id;
            const docYear = doc.creationYear || doc.createdAt?.slice(0, 4) || '۱۴۰۵';

            return (
              <div
                key={doc.id}
                className={`bg-white rounded-2xl border p-4 sm:p-5 transition-colors space-y-3 ${lifeMeta.borderCls}`}
              >
                {/* Top Row: Title + Status + Actions */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    {/* Clean inline metadata strip */}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                      <span className={`px-2 py-0.5 rounded-md border font-bold ${catMeta.accentCls}`}>
                        {catMeta.label}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md border font-bold ${lifeMeta.badgeCls}`}>
                        {lifeMeta.label}
                      </span>
                      {!isVerified && (
                        <span className="px-2 py-0.5 rounded-md border bg-amber-100 text-amber-900 border-amber-300 font-bold inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>
                            {doc.status === 'system_checked_failed'
                              ? 'رد در چک سیستم'
                              : 'در انتظار چک سیستم (مخفی برای کاربران)'}
                          </span>
                        </span>
                      )}
                      {doc.referenceCode && (
                        <span className="font-mono font-bold text-slate-800 tabular-nums">
                          شماره: {doc.referenceCode}
                        </span>
                      )}
                      {doc.revisionNumber && (
                        <span className="text-slate-500 font-mono">· {doc.revisionNumber}</span>
                      )}
                      <span className="text-slate-600 font-bold tabular-nums">
                        · سال ایجاد: {toPersianDigits(docYear)}
                      </span>
                    </div>

                    {/* Title */}
                    <h2
                      className={`text-sm sm:text-base font-black leading-snug ${
                        lifecycle === 'obsolete' || lifecycle === 'invalid'
                          ? 'text-slate-600'
                          : 'text-slate-900'
                      }`}
                    >
                      {doc.title}
                    </h2>

                    {/* Subject & Target Module */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      {doc.subjectTopic && (
                        <span>
                          <strong className="text-slate-700">موضوع:</strong> {doc.subjectTopic}
                        </span>
                      )}
                      <span className="text-slate-400">·</span>
                      <span className="inline-flex items-center gap-1">
                        <strong className="text-slate-700">بخش مرتبط:</strong>
                        <span>{doc.moduleTitleFa}</span>
                        {onNavigate && doc.moduleKey !== '*' && doc.moduleKey !== 'mod-doc' && (
                          <button
                            type="button"
                            onClick={() => onNavigate(doc.moduleKey)}
                            className="text-teal-700 hover:underline inline-flex items-center gap-0.5 mr-1 font-bold cursor-pointer"
                            title="رفتن به ماژول مرتبط"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>مشاهده بخش</span>
                          </button>
                        )}
                      </span>
                    </div>

                    {/* Superseding Notice for Invalid / Obsolete */}
                    {(lifecycle === 'obsolete' || lifecycle === 'invalid') && (
                      <div className="inline-flex flex-wrap items-center gap-2 text-[11px] text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1 mt-1">
                        {lifecycle === 'obsolete' ? (
                          <Archive className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Ban className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{lifeMeta.desc}</span>
                        {doc.supersededByCode && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchScope('code');
                              setSearchQuery(doc.supersededByCode || '');
                              setLifecycleFilter('all');
                            }}
                            className="font-mono font-bold text-teal-800 underline cursor-pointer"
                          >
                            سند جایگزین: {doc.supersededByCode}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {isActiveInBanner && (
                      <span className="text-[11px] text-emerald-700 font-bold inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>متصل به دستورالعمل لازم‌الاجرا</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpandedDocId(isExpanded ? null : doc.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      {isExpanded ? 'بستن جزئیات' : 'مشاهده متن و بندها'}
                    </button>

                    {/* Exclusive System Admin Controls */}
                    {isSystemAdmin && (
                      <>
                        {!isVerified && (
                          <button
                            type="button"
                            disabled={verifyingId === doc.id}
                            onClick={() => handleRunSystemVerify(doc)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <ScanSearch className="w-3.5 h-3.5" />
                            <span>
                              {verifyingId === doc.id ? 'در حال چک...' : 'چک و تایید سیستم'}
                            </span>
                          </button>
                        )}

                        <select
                          aria-label="تغییر وضعیت اعتبار سند"
                          value={lifecycle}
                          onChange={e =>
                            handleQuickLifecycleChange(doc, e.target.value as DocumentLifecycleStatus)
                          }
                          className="bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-[11px] font-bold text-slate-800 cursor-pointer"
                          title="تغییر وضعیت اعتبار سند (انحصاری رئیس سیستم)"
                        >
                          <option value="valid">معتبر</option>
                          <option value="new">جدید</option>
                          <option value="invalid">نامعتبر</option>
                          <option value="obsolete">از دور خارج‌شده</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => openEditModal(doc)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 cursor-pointer"
                          title="ویرایش سند (رئیس سیستم)"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(doc)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                          title="حذف سند (رئیس سیستم)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Keywords inline row */}
                {doc.keywords && doc.keywords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                    <Tag className="w-3 h-3 text-slate-400 shrink-0" />
                    {doc.keywords.map((kw, idx) => (
                      <button
                        key={`${doc.id}_kw_${idx}`}
                        type="button"
                        onClick={() => {
                          setSearchScope('keywords');
                          setSearchQuery(kw);
                        }}
                        className="hover:text-teal-700 hover:underline cursor-pointer"
                      >
                        #{kw}
                      </button>
                    ))}
                  </div>
                )}

                {/* Expanded Full Details: Content, Issued Instructions, Attachments & Audit Meta */}
                {isExpanded && (
                  <div className="pt-3 border-t border-slate-100 space-y-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-800 leading-relaxed whitespace-pre-line">
                      {doc.contentText}
                    </div>

                    {doc.issuedInstructions && doc.issuedInstructions.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                        <div className="font-black text-emerald-900 flex items-center justify-between">
                          <span>
                            بندهای ابلاغی در بخش «دستورالعمل‌های لازم‌الاجرای صادره» (
                            {toPersianDigits(doc.issuedInstructions.length)} بند)
                          </span>
                          {!isActiveInBanner && (
                            <span className="text-[10px] text-rose-700 font-bold">
                              غیرفعال در ماژول‌ها به علت وضعیت سند
                            </span>
                          )}
                        </div>
                        <ul className="space-y-1.5 list-disc pr-4 text-emerald-950 leading-relaxed">
                          {doc.issuedInstructions.map((inst, i) => (
                            <li key={i}>{inst}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {doc.attachments && doc.attachments.length > 0 && (
                      <div className="space-y-2">
                        <div className="font-bold text-slate-700">فایل‌ها و پیوست‌های مستند:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {doc.attachments.map(att => (
                            <div
                              key={att.id}
                              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                            >
                              {att.mediaType === 'image' && att.dataUrl && (
                                <img
                                  src={att.dataUrl}
                                  alt={att.name}
                                  className="w-full h-32 object-cover rounded-lg border border-slate-200"
                                />
                              )}
                              {att.mediaType === 'video' && att.dataUrl && (
                                <video src={att.dataUrl} controls className="w-full h-32 rounded-lg bg-black" />
                              )}
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-bold text-slate-800 text-[11px] flex items-center gap-1">
                                  <Paperclip className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                  <span className="truncate">{att.name}</span>
                                </span>
                                <a
                                  href={att.dataUrl}
                                  download={att.name}
                                  className="text-[11px] font-bold text-teal-700 hover:underline flex items-center gap-0.5 shrink-0"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>دریافت</span>
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                      <span>
                        ثبت‌کننده: {doc.createdBy} · آخرین بروزرسانی: {toPersianDigits(doc.updatedAt)}
                      </span>
                      {doc.validationRules && doc.validationRules.length > 0 && (
                        <span className="font-bold text-indigo-700 tabular-nums">
                          دارای {toPersianDigits(doc.validationRules.length)} قانون کنترل خودکار فیلد در سامانه
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SYSTEM ADMIN ONLY: Add / Edit Document Modal */}
      {isSystemAdmin && showEditorModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl shadow-2xl overflow-hidden my-6">
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <h3 className="font-black text-sm">
                  {editingEntryId
                    ? 'ویرایش مستند / استاندارد (انحصاری رئیس سیستم)'
                    : 'افزودن قانون، آیین‌نامه، استاندارد، روش اجرایی یا ISO جدید'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEditorModal(false)}
                className="text-slate-300 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDocument} className="p-5 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    عنوان کامل سند / استاندارد / دستورالعمل *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    placeholder="مثلاً: استاندارد ISO 45001:2018 یا دستورالعمل کار ایمن با جرثقیل"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">شماره / کد مدرک *</label>
                  <input
                    type="text"
                    required
                    value={formRefCode}
                    onChange={e => setFormRefCode(e.target.value)}
                    placeholder="مثلاً: STD-ISO-45001 یا WI-HSE-025"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900 focus:outline-none focus:border-teal-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">نوع مستند</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value as SystemGuideCategory)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  >
                    <option value="standard">استاندارد</option>
                    <option value="iso">مستندات ISO</option>
                    <option value="law">قانون</option>
                    <option value="regulation">آیین‌نامه</option>
                    <option value="procedure">روش اجرایی</option>
                    <option value="instruction">دستورالعمل اجرایی</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">وضعیت اعتبار سند</label>
                  <select
                    value={formLifecycle}
                    onChange={e => setFormLifecycle(e.target.value as DocumentLifecycleStatus)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  >
                    <option value="valid">معتبر و جاری (فعال در دستورالعمل‌ها)</option>
                    <option value="new">جدید / تازه‌ابلاغ (فعال در دستورالعمل‌ها)</option>
                    <option value="invalid">نامعتبر (غیرفعال در دستورالعمل‌ها)</option>
                    <option value="obsolete">از دور خارج‌شده / منسوخ (بایگانی)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">سال ایجاد *</label>
                    <input
                      type="text"
                      required
                      value={formYear}
                      onChange={e => setFormYear(e.target.value)}
                      placeholder="1405"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">شماره ویرایش</label>
                    <input
                      type="text"
                      value={formRevision}
                      onChange={e => setFormRevision(e.target.value)}
                      placeholder="Rev.01"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">بخش / ماژول هدف در سامانه</label>
                  <select
                    value={formModuleKey}
                    onChange={e => setFormModuleKey(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  >
                    {SYSTEM_MODULE_CATALOG.map(m => (
                      <option key={m.key} value={m.key}>
                        {m.titleFa}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">موضوع تخصصی سند</label>
                  <input
                    type="text"
                    value={formSubject}
                    onChange={e => setFormSubject(e.target.value)}
                    placeholder="مثلاً: ایمنی کار در ارتفاع و تجهیزات ضدسقوط"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    کلمات کلیدی جستجو (با کاما یا ویرگول فارسی جدا کنید)
                  </label>
                  <input
                    type="text"
                    value={formKeywordsText}
                    onChange={e => setFormKeywordsText(e.target.value)}
                    placeholder="مثلاً: ISO 45001، ارزیابی ریسک، مجوز کار، LOTO، ماده ۸۵"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>

                {(formLifecycle === 'invalid' || formLifecycle === 'obsolete') && (
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-rose-700 mb-1">
                      کد سند جایگزین (در صورت منسوخ یا نامعتبر شدن)
                    </label>
                    <input
                      type="text"
                      value={formSupersededBy}
                      onChange={e => setFormSupersededBy(e.target.value)}
                      placeholder="مثلاً: STD-ISO-45001 یا REG-PTW-1405-01"
                      className="w-full bg-rose-50/50 border border-rose-300 rounded-xl px-3 py-2 font-mono text-slate-900"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    شرح کامل ضوابط، مواد قانونی و مفاد مستند *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formContentText}
                    onChange={e => setFormContentText(e.target.value)}
                    placeholder="مفاد کامل سند یا استاندارد را وارد نمایید تا پس از چک سیستم، بندهای لازم‌الاجرای آن در ماژول مرتبط صادر شود..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 leading-relaxed focus:outline-none focus:border-teal-600 focus:bg-white"
                  />
                </div>

                {/* Attachments */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="block font-bold text-slate-700">پیوست فایل PDF، تصویر یا فیلم آموزشی</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={e => handleUploadAttachment(e.target.files, 'file')}
                    className="hidden"
                  />
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={e => handleUploadAttachment(e.target.files, 'image')}
                    className="hidden"
                  />
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={e => handleUploadAttachment(e.target.files, 'video')}
                    className="hidden"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>افزودن فایل سند</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>افزودن تصویر</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => videoInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>افزودن فیلم</span>
                    </button>
                  </div>

                  {formAttachments.length > 0 && (
                    <div className="space-y-1">
                      {formAttachments.map(att => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                        >
                          <span className="truncate font-medium text-slate-700">{att.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setFormAttachments(prev => prev.filter(item => item.id !== att.id))
                            }
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditorModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
                >
                  {editingEntryId ? 'ذخیره و همگام‌سازی' : 'ثبت در مخزن اسناد و راهنمای سیستم'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
