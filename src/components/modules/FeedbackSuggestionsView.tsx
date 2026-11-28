// ============================================================================
// IOHSE Module: Feedback, Critique & Efficiency Suggestions
// سامانه دریافت و مدیریت انتقادات و پیشنهادات بهبود کارایی سیستم به همراه بارگذاری فایل
// ============================================================================

import React, { useState, useRef } from 'react';
import {
  Lightbulb,
  MessageSquarePlus,
  TrendingUp,
  Upload,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  File,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ThumbsUp,
  Filter,
  Search,
  Plus,
  Paperclip,
  Trash2,
  Download,
  Eye,
  Send,
  Building,
  User,
  Check,
  X,
  Share2,
  HelpCircle,
  Zap,
  ShieldCheck,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  FeedbackSuggestion,
  FeedbackType,
  FeedbackStatus,
  FeedbackPriority,
  FeedbackAttachment,
  FeedbackComment,
  Company,
  UserProfile
} from '../../types';
import { db } from '../../services/storage';
import { SmartNumberInput } from '../common/SmartNumberInput';

interface FeedbackSuggestionsViewProps {
  currentUser: UserProfile;
  currentCompany: Company;
}

export const FeedbackSuggestionsView: React.FC<FeedbackSuggestionsViewProps> = ({
  currentUser,
  currentCompany
}) => {
  // Data state
  const [feedbacks, setFeedbacks] = useState<FeedbackSuggestion[]>(db.getFeedbacks());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Modal states
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedFeedbackForDetails, setSelectedFeedbackForDetails] = useState<FeedbackSuggestion | null>(null);
  const [previewAttachment, setPreviewAttachment] = useState<FeedbackAttachment | null>(null);

  // Form State for new Suggestion
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<FeedbackType>('efficiency_proposal');
  const [newCategory, setNewCategory] = useState('مجوز کارهای پرخطر (PTW)');
  const [newCurrentProblem, setNewCurrentProblem] = useState('');
  const [newProposedSolution, setNewProposedSolution] = useState('');
  const [newEfficiencyImpact, setNewEfficiencyImpact] = useState('');
  const [newEstimatedHours, setNewEstimatedHours] = useState<number | ''>(20);
  const [newPriority, setNewPriority] = useState<FeedbackPriority>('medium');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<FeedbackAttachment[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');

  // AI analysis simulation
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Refresh data from storage
  const reloadData = () => {
    const list = db.getFeedbacks();
    setFeedbacks([...list]);
    if (selectedFeedbackForDetails) {
      const updated = list.find(f => f.id === selectedFeedbackForDetails.id);
      setSelectedFeedbackForDetails(updated || null);
    }
  };

  // Categories list
  const categories = [
    'همه حوزه‌ها',
    'مجوز کارهای پرخطر (PTW)',
    'طب کار و پرونده سلامت',
    'بهداشت حرفه‌ای و پایش عوامل زیان‌آور',
    'حوادث، شبه‌حوادث و علل ریشه‌ای',
    'ایمنی تجهیزات و بازرسی',
    'ارگونومی و محیط کار',
    'پایش عوامل زیان‌آور شیمیایی',
    'فرآیندها و گردش‌کار اداری',
    'سرعت، کارایی و رابط کاربری سامانه',
    'سایر حوزه‌های بهره‌وری'
  ];

  // Handle real file uploading (supports drag-and-drop & file picker)
  const handleFilesChosen = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const newAttachment: FeedbackAttachment = {
          id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          name: file.name,
          size: file.size,
          type: file.type || getFallbackFileType(file.name),
          uploadedAt: new Date().toLocaleDateString('fa-IR'),
          dataUrl: dataUrl
        };
        setUploadedFiles(prev => [...prev, newAttachment]);
      };
      // Read data URL for preview and downloading
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getFallbackFileType = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '')) return 'image/png';
    if (['pdf'].includes(ext || '')) return 'application/pdf';
    if (['xlsx', 'xls', 'csv'].includes(ext || '')) return 'application/vnd.ms-excel';
    if (['doc', 'docx'].includes(ext || '')) return 'application/msword';
    return 'application/octet-stream';
  };

  const removeUploadedFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  // Submit new proposal/critique
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCurrentProblem.trim() || !newProposedSolution.trim()) return;

    setIsSubmitting(true);

    const submitterName = isAnonymous ? 'کارمند ناشناس (محرمانه)' : currentUser.name;
    const submitterRole = isAnonymous ? 'همکار سازمانی' : currentUser.roleTitleFa;
    const submitterDept = isAnonymous ? 'ثبت محرمانه' : (currentUser.departmentNameFa || 'عمومی سازمانی');

    db.addFeedback({
      companyId: currentCompany.id,
      title: newTitle.trim(),
      type: newType,
      category: newCategory,
      currentProblem: newCurrentProblem.trim(),
      proposedSolution: newProposedSolution.trim(),
      efficiencyImpact: newEfficiencyImpact.trim() || 'بهینه‌سازی زمان، کاهش خطاهای دستی و تسریع فرآیند سازمانی',
      estimatedTimeSavingsHours: Number(newEstimatedHours) || 10,
      priority: newPriority,
      status: 'pending_review',
      submitterName: submitterName,
      submitterRole: submitterRole,
      submitterDepartment: submitterDept,
      isAnonymous: isAnonymous,
      attachments: [...uploadedFiles]
    });

    // Reset Form
    setNewTitle('');
    setNewCurrentProblem('');
    setNewProposedSolution('');
    setNewEfficiencyImpact('');
    setNewEstimatedHours(20);
    setUploadedFiles([]);
    setIsAnonymous(false);
    setIsSubmitting(false);
    setIsNewModalOpen(false);

    reloadData();
  };

  // Handle status update
  const handleUpdateStatus = (feedbackId: string, status: FeedbackStatus, note?: string) => {
    db.updateFeedbackStatus(feedbackId, status, note, currentUser.name);
    reloadData();
  };

  // Handle upvote
  const handleUpvote = (feedbackId: string) => {
    db.toggleUpvoteFeedback(feedbackId, currentUser.id);
    reloadData();
  };

  // Handle add comment
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFeedbackForDetails || !newCommentText.trim()) return;

    db.addFeedbackComment(selectedFeedbackForDetails.id, {
      authorName: currentUser.name,
      authorRole: currentUser.roleTitleFa,
      authorCompany: currentCompany.nameFa,
      content: newCommentText.trim(),
      isOfficialReview: ['system_admin', 'hse_manager', 'occupational_physician'].includes(currentUser.role)
    });

    setNewCommentText('');
    reloadData();
  };

  // AI helper simulation to analyze suggestion efficiency impact
  const handleAiAnalyze = (feedback: FeedbackSuggestion) => {
    setIsAnalyzingAi(true);
    setAiAnalysisResult(null);

    setTimeout(() => {
      setAiAnalysisResult(
        `تحلیل هوشمند موتور بهره‌وری IOHSE:
۱. همسویی راهکار: راهکار «${feedback.title}» با استانداردهای ISO 45001 و رهنمودهای Lean Six Sigma تطابق ۹۲ درصدی دارد.
۲. بازگشت سرمایه (ROI): صرفه‌جویی تخمینی ${feedback.estimatedTimeSavingsHours || 20} ساعت کاری در ماه معادل آزادسازی ظرفیت ۱.۵ نفرساعت در هفته است.
۳. پیشنهاد گام‌های اجرایی:
  - تعریف پایلوت ۲ هفته‌ای در یک خط یا واحد منتخب
  - تدوین پروتکل یک‌صفحه‌ای (SOP) برای کاربران مرتبط
  - تعریف اقدام اصلاحی متصل در ماژول CAPA سامانه.`
      );
      setIsAnalyzingAi(false);
    }, 900);
  };

  // Filter calculations
  const filteredFeedbacks = feedbacks.filter(item => {
    const matchesSearch =
      searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.currentProblem.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.proposedSolution.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.submitterName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = selectedTypeFilter === 'all' || item.type === selectedTypeFilter;
    const matchesStatus = selectedStatusFilter === 'all' || item.status === selectedStatusFilter;
    const matchesCategory =
      selectedCategoryFilter === 'all' ||
      selectedCategoryFilter === 'همه حوزه‌ها' ||
      item.category === selectedCategoryFilter;

    return matchesSearch && matchesType && matchesStatus && matchesCategory;
  });

  // Calculate Metrics
  const totalCount = feedbacks.length;
  const implementedCount = feedbacks.filter(f => f.status === 'implemented').length;
  const inReviewCount = feedbacks.filter(f => ['pending_review', 'under_evaluation', 'in_progress', 'committee_approved'].includes(f.status)).length;
  const totalHoursSaved = feedbacks.reduce((acc, f) => acc + (f.estimatedTimeSavingsHours || 0), 0);
  const totalAttachmentsCount = feedbacks.reduce((acc, f) => acc + (f.attachments ? f.attachments.length : 0), 0);

  // Format File Size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Get File Icon
  const getFileIcon = (mimeType: string, filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (mimeType.includes('image') || ['png', 'jpg', 'jpeg', 'webp'].includes(ext || '')) {
      return <ImageIcon className="w-5 h-5 text-indigo-500" />;
    }
    if (mimeType.includes('pdf') || ext === 'pdf') {
      return <FileText className="w-5 h-5 text-rose-500" />;
    }
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet') || ['xlsx', 'xls', 'csv'].includes(ext || '')) {
      return <FileSpreadsheet className="w-5 h-5 text-emerald-600" />;
    }
    return <File className="w-5 h-5 text-amber-500" />;
  };

  // Type labels and badges
  const getTypeBadge = (type: FeedbackType) => {
    switch (type) {
      case 'efficiency_proposal':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            پیشنهاد افزایش کارایی
          </span>
        );
      case 'critique':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            انتقاد و آسیب‌شناسی فرآیند
          </span>
        );
      case 'kaizen':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            ایده کایزن (بهبود مستمر)
          </span>
        );
      case 'bottleneck_report':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <Clock className="w-3.5 h-3.5 text-rose-600" />
            گزارش گلوگاه و اتلاف وقت
          </span>
        );
      case 'feature_request':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Zap className="w-3.5 h-3.5 text-blue-600" />
            درخواست قابلیت کاربردی
          </span>
        );
    }
  };

  // Status labels and colors
  const getStatusBadge = (status: FeedbackStatus) => {
    switch (status) {
      case 'implemented':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            پیاده‌سازی و اجرا شده
          </span>
        );
      case 'committee_approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-100 text-indigo-800">
            <Check className="w-3.5 h-3.5" />
            تصویب در کمیته بهره‌وری
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-blue-100 text-blue-800">
            <Clock className="w-3.5 h-3.5" />
            در حال پیاده‌سازی فنی
          </span>
        );
      case 'under_evaluation':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-800">
            <Search className="w-3.5 h-3.5" />
            در حال ارزیابی کارشناسی
          </span>
        );
      case 'pending_review':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700">
            <Clock className="w-3.5 h-3.5" />
            در انتظار بررسی
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-100 text-rose-800">
            <X className="w-3.5 h-3.5" />
            رد شده / غیرقابل اجرا
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Module Header */}
      <div className="bg-gradient-to-l from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-6 lg:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute left-0 bottom-0 top-0 w-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <Lightbulb className="w-4 h-4 text-emerald-400" />
              ماژول بهبود مستمر، بهره‌وری و کایزن
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              انتقادات و پیشنهادات جهت افزایش کارایی سیستم
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              سامانه مشارکت همگانی پرسنل و مدیران جهت رفع گلوگاه‌های کاری، افزایش سرعت سامانه‌های HSE و طب کار، کاهش دوباره‌کاری‌ها و حذف کاغذبازی اداری به همراه امکان بارگذاری فایل‌های مستندات و نقشه‌ها.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <button
              onClick={() => setIsNewModalOpen(true)}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>ثبت پیشنهاد یا انتقاد جدید</span>
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-700/60">
          <div className="bg-slate-800/60 backdrop-blur rounded-xl p-4 border border-slate-700/50">
            <div className="text-xs text-slate-400 font-medium">کل پیشنهادات و انتقادات</div>
            <div className="text-2xl font-black text-white mt-1">{totalCount} مورد</div>
            <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
              <MessageSquarePlus className="w-3 h-3" />
              در کل شرکت
            </div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur rounded-xl p-4 border border-slate-700/50">
            <div className="text-xs text-slate-400 font-medium">در دست بررسی کمیته</div>
            <div className="text-2xl font-black text-amber-400 mt-1">{inReviewCount} مورد</div>
            <div className="text-[11px] text-slate-400 mt-1">در چرخه ارزیابی فنی</div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur rounded-xl p-4 border border-slate-700/50">
            <div className="text-xs text-slate-400 font-medium">اجرا و پیاده‌سازی شده</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">{implementedCount} مورد</div>
            <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              بهبود قطعی کارایی
            </div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur rounded-xl p-4 border border-slate-700/50">
            <div className="text-xs text-slate-400 font-medium">صرفه‌جویی زمانی ماهانه</div>
            <div className="text-2xl font-black text-teal-300 mt-1">{totalHoursSaved}+ ساعت</div>
            <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <Paperclip className="w-3 h-3" />
              {totalAttachmentsCount} فایل مستند ضمیمه
            </div>
          </div>
        </div>
      </div>

      {/* Control Panel: Filters & Search */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-4">
        {/* Search & Top Action */}
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو در عنوان، چالش، راهکار پیشنهادی یا نام پیشنهاددهنده..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-10 pl-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
            />
          </div>

          {/* Category Filter */}
          <div className="w-full md:w-64">
            <select
              value={selectedCategoryFilter}
              onChange={e => setSelectedCategoryFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-700 focus:outline-none focus:border-emerald-500"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="w-full md:w-48">
            <select
              value={selectedStatusFilter}
              onChange={e => setSelectedStatusFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-700 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="pending_review">در انتظار بررسی</option>
              <option value="under_evaluation">در حال ارزیابی</option>
              <option value="committee_approved">تصویب در کمیته</option>
              <option value="in_progress">در حال پیاده‌سازی</option>
              <option value="implemented">پیاده‌سازی شده</option>
              <option value="rejected">رد شده</option>
            </select>
          </div>
        </div>

        {/* Quick Filter Tabs for Feedback Type */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-500 ml-2">دسته‌بندی نوع:</span>
          {[
            { id: 'all', label: 'همه موارد' },
            { id: 'efficiency_proposal', label: 'پیشنهادات بهبود کارایی' },
            { id: 'critique', label: 'انتقادات و آسیب‌شناسی' },
            { id: 'kaizen', label: 'ایده‌های کایزن' },
            { id: 'bottleneck_report', label: 'گلوگاه‌های زمانی' },
            { id: 'feature_request', label: 'قابلیت‌های جدید' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedTypeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedTypeFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main List of Feedback Items */}
      {filteredFeedbacks.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Lightbulb className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">هیچ مورد منطبقی با فیلترها یافت نشد</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            موردی مطابق با شرایط جستجو وجود ندارد. می‌توانید فیلترها را ریست کنید یا اولین ایده جهت بهبود کارایی را ثبت نمایید.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedTypeFilter('all');
              setSelectedStatusFilter('all');
              setSelectedCategoryFilter('all');
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            پاک کردن تمام فیلترها
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredFeedbacks.map(item => {
            const isUpvotedByMe = item.upvotedByUsers?.includes(currentUser.id);
            const attachmentsCount = item.attachments?.length || 0;
            const commentsCount = item.comments?.length || 0;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all space-y-4"
              >
                {/* Header row of card */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {getTypeBadge(item.type)}
                      <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
                        {item.category}
                      </span>
                      {getStatusBadge(item.status)}
                      {item.estimatedTimeSavingsHours && (
                        <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                          صرفه‌جویی: {item.estimatedTimeSavingsHours} ساعت/ماه
                        </span>
                      )}
                    </div>

                    <h2
                      onClick={() => setSelectedFeedbackForDetails(item)}
                      className="text-base font-bold text-slate-900 hover:text-emerald-600 transition-colors cursor-pointer pt-1"
                    >
                      {item.title}
                    </h2>
                  </div>

                  {/* Upvote & Action buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleUpvote(item.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isUpvotedByMe
                          ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                      title="حمایت از این ایده و افزایش اولویت در کمیته"
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${isUpvotedByMe ? 'fill-current' : ''}`} />
                      <span>{item.upvotes} رأی</span>
                    </button>

                    <button
                      onClick={() => setSelectedFeedbackForDetails(item)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <span>بررسی و جزئیات</span>
                      <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                    </button>
                  </div>
                </div>

                {/* Problem & Proposed Solution Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-50/80 p-3.5 rounded-xl border border-slate-100">
                  <div className="space-y-1">
                    <span className="font-bold text-rose-700 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      چالش و وضع موجود:
                    </span>
                    <p className="text-slate-600 leading-relaxed line-clamp-2">
                      {item.currentProblem}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      راهکار پیشنهادی بهبود کارایی:
                    </span>
                    <p className="text-slate-600 leading-relaxed line-clamp-2">
                      {item.proposedSolution}
                    </p>
                  </div>
                </div>

                {/* Attached Files & Footer Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs border-t border-slate-100">
                  {/* Submitter info */}
                  <div className="flex items-center gap-3 text-slate-500">
                    <div className="flex items-center gap-1 font-medium">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.submitterName}</span>
                      <span className="text-slate-400">({item.submitterRole})</span>
                    </div>
                    <span className="text-slate-300">•</span>
                    <span>{item.createdAt}</span>
                  </div>

                  {/* Attachments and Comments counter */}
                  <div className="flex items-center gap-4">
                    {attachmentsCount > 0 && (
                      <div className="flex items-center gap-1 text-slate-700 font-semibold bg-slate-100 px-2.5 py-1 rounded-lg">
                        <Paperclip className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{attachmentsCount} فایل ضمیمه</span>
                      </div>
                    )}

                    {commentsCount > 0 && (
                      <div className="flex items-center gap-1 text-slate-700 font-semibold bg-slate-100 px-2.5 py-1 rounded-lg">
                        <MessageSquarePlus className="w-3.5 h-3.5 text-teal-600" />
                        <span>{commentsCount} دیدگاه کارشناسی</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Preview Chips of Uploaded Files */}
                {attachmentsCount > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.attachments.map(att => (
                      <div
                        key={att.id}
                        onClick={() => setPreviewAttachment(att)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100/90 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-900 transition-colors cursor-pointer group text-xs"
                      >
                        {getFileIcon(att.type, att.name)}
                        <span className="font-medium truncate max-w-xs">{att.name}</span>
                        <span className="text-[10px] text-slate-400 group-hover:text-indigo-500">
                          ({formatFileSize(att.size)})
                        </span>
                        <Eye className="w-3 h-3 text-slate-400 group-hover:text-indigo-600" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ====================================================================== */}
      {/* MODAL 1: CREATE NEW SUGGESTION / CRITIQUE WITH FILE UPLOADS           */}
      {/* ====================================================================== */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl border border-slate-100 overflow-hidden my-8 max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-l from-slate-900 to-indigo-950 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">ثبت پیشنهاد یا انتقاد جهت افزایش کارایی سیستم</h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    ایده‌ها و آسیب‌شناسی‌های شما در کمیته بهره‌وری و بهبود مستمر HSE بررسی و پیگیری خواهد شد.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsNewModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleCreateSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Type and Category Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    نوع مورد <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as FeedbackType)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:border-emerald-500 focus:bg-white"
                  >
                    <option value="efficiency_proposal">پیشنهاد بهبود کارایی و بهره‌وری (Efficiency Proposal)</option>
                    <option value="critique">انتقاد و آسیب‌شناسی فرآیند (Process Critique)</option>
                    <option value="kaizen">ایده نوآورانه کایزن (Kaizen / Continuous Improvement)</option>
                    <option value="bottleneck_report">گزارش گلوگاه زمانی یا اتلاف وقت (Bottleneck Report)</option>
                    <option value="feature_request">درخواست قابلیت یا ابزار جدید (Feature Request)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    بخش یا ماژول مرتبط <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white"
                  >
                    {categories.filter(c => c !== 'همه حوزه‌ها').map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  عنوان خلاصه و گویای پیشنهاد یا انتقاد <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="مثلاً: راه‌اندازی امضای دیجیتال مجوز کار (PTW) روی تبلت‌های کارگاهی"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              {/* Problem / Current State */}
              <div>
                <label className="block text-xs font-bold text-rose-700 mb-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  شرح وضع موجود، چالش یا ناکارآمدی فعلی <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={newCurrentProblem}
                  onChange={e => setNewCurrentProblem(e.target.value)}
                  placeholder="مشکل فعلی چیست؟ چه میزان زمان تلف می‌شود؟ کجای فرآیند دچار دوباره‌کاری یا خطا است؟"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              {/* Solution / Proposed Idea */}
              <div>
                <label className="block text-xs font-bold text-emerald-700 mb-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  راهکار پیشنهادی جهت افزایش کارایی سیستم <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={newProposedSolution}
                  onChange={e => setNewProposedSolution(e.target.value)}
                  placeholder="راهکار دقیق شما برای حل این مشکل و تسریع امور چیست؟ چه مراحلی باید اصلاح شوند؟"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              {/* Impact & Estimated Time Savings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    دستاورد و اثر مورد انتظار بر بهره‌وری
                  </label>
                  <input
                    type="text"
                    value={newEfficiencyImpact}
                    onChange={e => setNewEfficiencyImpact(e.target.value)}
                    placeholder="مثلاً: کاهش زمان صدور مجوز از ۴۵ به ۵ دقیقه و حذف کاغذبازی"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    تخمین صرفه‌جویی زمان (ساعت/ماه)
                  </label>
                  <SmartNumberInput
                    min={1}
                    max={5000}
                    allowDecimal={false}
                    value={newEstimatedHours}
                    onTextChange={txt => setNewEstimatedHours(txt === '' ? '' : Number(txt))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Priority & Anonymous Checkbox */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    میزان اهمیت و فوریت
                  </label>
                  <select
                    value={newPriority}
                    onChange={e => setNewPriority(e.target.value as FeedbackPriority)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="low">عادی (پایین)</option>
                    <option value="medium">متوسط (پیشنهادی)</option>
                    <option value="high">زیاد (اولویت بالا)</option>
                    <option value="urgent">فوری / اضطراری (بحرانی)</option>
                  </select>
                </div>

                <div className="pt-4 sm:pt-0">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={e => setIsAnonymous(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-800">ثبت به صورت محرمانه (بی‌نام)</span>
                      <p className="text-[11px] text-slate-500">
                        نام و سمت شما در کارت نمایش داده نخواهد شد تا با خیالی آسوده نظرات خود را بیان کنید.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* ======================================================== */}
              {/* FILE UPLOAD COMPONENT                                   */}
              {/* ======================================================== */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4 text-emerald-600" />
                    بارگذاری فایل‌های ضمیمه، مستندات، اسکرین‌شات یا فرم‌های نمونه
                  </label>
                  <span className="text-[11px] text-slate-400">
                    پشتیبانی از PDF, Excel, تصاویر, Word
                  </span>
                </div>

                {/* Drag and drop / Click container */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => {
                    e.preventDefault();
                    handleFilesChosen(e.dataTransfer.files);
                  }}
                  className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 text-center bg-slate-50 hover:bg-emerald-50/30 transition-all cursor-pointer group"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    onChange={e => handleFilesChosen(e.target.files)}
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg,.xlsx,.xls,.doc,.docx,.csv"
                  />
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-bold text-slate-800 mt-3">
                    برای انتخاب فایل کلیک کنید یا فایل‌ها را به اینجا بکشید و رها کنید
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    تصاویر قبل و بعد، نمودارها، فلوچارت گردش‌کار یا فایل‌های اکسل پیشنهادی
                  </div>
                </div>

                {/* List of uploaded files */}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-xs font-bold text-slate-600">
                      فایل‌های آماده ارسال ({uploadedFiles.length} مورد):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {uploadedFiles.map(file => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {getFileIcon(file.type, file.name)}
                            <div className="truncate">
                              <div className="font-semibold text-slate-800 truncate">{file.name}</div>
                              <div className="text-[10px] text-slate-500">{formatFileSize(file.size)}</div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeUploadedFile(file.id)}
                            className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-200 transition-colors cursor-pointer shrink-0"
                            title="حذف فایل"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>ثبت نهایی و ارسال به کمیته بهره‌وری</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* MODAL 2: FULL DETAILS, REVIEW & COMMENTS MODAL                        */}
      {/* ====================================================================== */}
      {selectedFeedbackForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl border border-slate-100 overflow-hidden my-8 max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="p-5 bg-gradient-to-l from-slate-900 to-indigo-950 text-white flex items-center justify-between shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {getTypeBadge(selectedFeedbackForDetails.type)}
                  {getStatusBadge(selectedFeedbackForDetails.status)}
                </div>
                <h3 className="text-lg font-bold text-white mt-1">
                  {selectedFeedbackForDetails.title}
                </h3>
              </div>
              <button
                onClick={() => {
                  setSelectedFeedbackForDetails(null);
                  setAiAnalysisResult(null);
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Meta details bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-xl text-xs border border-slate-200/80">
                <div>
                  <span className="text-slate-400 block">ثبت‌کننده:</span>
                  <span className="font-bold text-slate-800">{selectedFeedbackForDetails.submitterName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">واحد سازمانی:</span>
                  <span className="font-bold text-slate-800">{selectedFeedbackForDetails.submitterDepartment}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">تاریخ ثبت:</span>
                  <span className="font-bold text-slate-800">{selectedFeedbackForDetails.createdAt}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">صرفه‌جویی زمانی:</span>
                  <span className="font-bold text-teal-700">
                    {selectedFeedbackForDetails.estimatedTimeSavingsHours || 0} ساعت/ماه
                  </span>
                </div>
              </div>

              {/* Problem Details */}
              <div className="bg-rose-50/70 p-4 rounded-xl border border-rose-200/80 space-y-1.5">
                <div className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  شرح وضع موجود و چالش کارایی:
                </div>
                <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                  {selectedFeedbackForDetails.currentProblem}
                </p>
              </div>

              {/* Solution Details */}
              <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200/80 space-y-1.5">
                <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  راهکار پیشنهادی جهت افزایش کارایی:
                </div>
                <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                  {selectedFeedbackForDetails.proposedSolution}
                </p>
              </div>

              {/* Efficiency Impact */}
              {selectedFeedbackForDetails.efficiencyImpact && (
                <div className="bg-indigo-50/70 p-4 rounded-xl border border-indigo-200/80 space-y-1.5">
                  <div className="text-xs font-bold text-indigo-800 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-indigo-600" />
                    دستاورد و اثر بر بهره‌وری سامانه:
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {selectedFeedbackForDetails.efficiencyImpact}
                  </p>
                </div>
              )}

              {/* Official Review Notes (if any) */}
              {selectedFeedbackForDetails.reviewNotes && (
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 space-y-1">
                  <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    نتیجه بررسی کمیته بهبود و بهره‌وری:
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    {selectedFeedbackForDetails.reviewNotes}
                  </p>
                  <div className="text-[11px] text-amber-700 mt-1 font-medium">
                    بررسی‌شده توسط: {selectedFeedbackForDetails.reviewedBy} در تاریخ {selectedFeedbackForDetails.reviewedAt}
                  </div>
                </div>
              )}

              {/* Attached Files Section */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Paperclip className="w-4 h-4 text-emerald-600" />
                  مستندات و فایل‌های بارگذاری‌شده ({selectedFeedbackForDetails.attachments?.length || 0} فایل):
                </h4>

                {(!selectedFeedbackForDetails.attachments || selectedFeedbackForDetails.attachments.length === 0) ? (
                  <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-400 border border-slate-200">
                    هیچ فایلی برای این پیشنهاد بارگذاری نشده است.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedFeedbackForDetails.attachments.map(att => (
                      <div
                        key={att.id}
                        className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {getFileIcon(att.type, att.name)}
                          <div className="truncate text-xs">
                            <div className="font-bold text-slate-800 truncate">{att.name}</div>
                            <div className="text-[10px] text-slate-500">
                              {formatFileSize(att.size)} • تاریخ: {att.uploadedAt}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => setPreviewAttachment(att)}
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                            title="مشاهده"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <a
                            href={att.dataUrl || '#'}
                            download={att.name}
                            className="p-1.5 text-slate-600 hover:text-emerald-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                            title="دریافت فایل"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* AI Efficiency Analysis Tool */}
              <div className="p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-900">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    تحلیل هوشمند ایده با موتور هوش مصنوعی IOHSE AI
                  </div>
                  <button
                    onClick={() => handleAiAnalyze(selectedFeedbackForDetails)}
                    disabled={isAnalyzingAi}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1"
                  >
                    {isAnalyzingAi ? 'در حال تحلیل...' : 'اجرای تحلیل هوشمند'}
                  </button>
                </div>

                {aiAnalysisResult && (
                  <div className="mt-3 p-3 bg-white rounded-lg border border-purple-200 text-xs text-slate-800 whitespace-pre-line leading-relaxed font-mono">
                    {aiAnalysisResult}
                  </div>
                )}
              </div>

              {/* Status Update Controls for Admins & HSE Managers */}
              {['system_admin', 'hse_manager', 'occupational_physician'].includes(currentUser.role) && (
                <div className="p-4 bg-slate-100 rounded-xl border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-800">
                    کنترل وضعیت توسط کمیته بهره‌وری ({currentUser.roleTitleFa}):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleUpdateStatus(selectedFeedbackForDetails.id, 'under_evaluation', 'در دستور جلسه کمیته بهره‌وری قرار گرفت.')}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      تغییر به: در حال ارزیابی
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedFeedbackForDetails.id, 'committee_approved', 'طرح در جلسه کمیته حفاظت فنی و بهره‌وری تصویب شد.')}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      تغییر به: تصویب در کمیته
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedFeedbackForDetails.id, 'in_progress', 'اقدامات فنی پیاده‌سازی آغاز گردید.')}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      تغییر به: در حال پیاده‌سازی
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedFeedbackForDetails.id, 'implemented', 'راهکار با موفقیت عملیاتی شد و کارایی سیستم ارتقا یافت.')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      تغییر به: پیاده‌سازی شده
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedFeedbackForDetails.id, 'rejected', 'به دلیل عدم تطابق با محدودیت‌های فنی فعلاً متوقف شد.')}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      تغییر به: رد شده
                    </button>
                  </div>
                </div>
              )}

              {/* Comments & Discussion */}
              <div className="space-y-4 pt-2 border-t border-slate-200">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <MessageSquarePlus className="w-4 h-4 text-teal-600" />
                  دیدگاه‌ها و نظرات کارشناسی ({selectedFeedbackForDetails.comments?.length || 0}):
                </h4>

                {/* List Comments */}
                <div className="space-y-2.5">
                  {(!selectedFeedbackForDetails.comments || selectedFeedbackForDetails.comments.length === 0) ? (
                    <div className="text-xs text-slate-400 italic p-3 bg-slate-50 rounded-lg">
                      هنوز دیدگاهی ثبت نشده است. اولین نظر را ثبت کنید.
                    </div>
                  ) : (
                    selectedFeedbackForDetails.comments.map(c => (
                      <div
                        key={c.id}
                        className={`p-3.5 rounded-xl text-xs space-y-1.5 border ${
                          c.isOfficialReview
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800">{c.authorName}</span>
                            <span className="text-slate-500">({c.authorRole})</span>
                            {c.isOfficialReview && (
                              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-600 text-white font-bold">
                                نظر رسمی کمیته
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400">{c.createdAt}</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{c.content}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* New Comment Input */}
                <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newCommentText}
                    onChange={e => setNewCommentText(e.target.value)}
                    placeholder="ثبت دیدگاه یا راهکار تکمیلی کارشناسی..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={!newCommentText.trim()}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>ارسال نظر</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <div className="text-xs text-slate-500">
                شناسه مورد: <span className="font-mono">{selectedFeedbackForDetails.id}</span>
              </div>
              <button
                onClick={() => {
                  setSelectedFeedbackForDetails(null);
                  setAiAnalysisResult(null);
                }}
                className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                بستن پنجره
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* MODAL 3: FILE PREVIEW MODAL                                            */}
      {/* ====================================================================== */}
      {previewAttachment && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                {getFileIcon(previewAttachment.type, previewAttachment.name)}
                <span className="font-bold text-xs truncate">{previewAttachment.name}</span>
                <span className="text-[10px] text-slate-400">({formatFileSize(previewAttachment.size)})</span>
              </div>
              <button
                onClick={() => setPreviewAttachment(null)}
                className="text-slate-400 hover:text-white p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 p-6 flex items-center justify-center overflow-auto bg-slate-100 min-h-[300px]">
              {previewAttachment.type.includes('image') && previewAttachment.dataUrl ? (
                <img
                  src={previewAttachment.dataUrl}
                  alt={previewAttachment.name}
                  className="max-h-[60vh] max-w-full rounded-lg shadow-sm object-contain"
                />
              ) : (
                <div className="text-center space-y-3 p-6 bg-white rounded-2xl shadow-sm border border-slate-200 max-w-md">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 mx-auto flex items-center justify-center">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 text-sm">{previewAttachment.name}</h5>
                    <p className="text-xs text-slate-500 mt-1">
                      نوع فایل: {previewAttachment.type || 'سند دیجیتال'}
                    </p>
                    <p className="text-xs text-slate-500">
                      حجم: {formatFileSize(previewAttachment.size)} • تاریخ بارگذاری: {previewAttachment.uploadedAt}
                    </p>
                  </div>
                  <div className="pt-2">
                    <a
                      href={previewAttachment.dataUrl || '#'}
                      download={previewAttachment.name}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
                    >
                      <Download className="w-4 h-4" />
                      <span>دریافت و ذخیره فایل</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setPreviewAttachment(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
