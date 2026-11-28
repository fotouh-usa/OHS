// ============================================================================
// MOD-COUNTY: Comprehensive Company Supervision Dossier (8 Read-Only Sections
// + Dedicated Inspector Writable Section for Visits, Notices, Trainings & Review)
// پرونده جامع نظارتی هر شرکت در سامانه مرکزی شبکه بهداشت
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Flame,
  FlaskConical,
  GraduationCap,
  HardHat,
  HeartPulse,
  Lock,
  Mail,
  Plus,
  Send,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import {
  CountyDrillReportRecord,
  CountyEnterpriseRecord,
  CountyInspectorNotice
} from '../../../services/countyHealthEngine';
import {
  CompanyCommitteeSubmission,
  CompanySupervisionProfile,
  CountyInspectorInspection,
  CountyInspectorTrainingDirective
} from '../../../services/countyPortalDataEngine';
import { WorkshopAuditRecord } from '../../../services/ohOfficerAuditEngine';
import { formatPersianNumber, toPersianDigits } from '../../../utils/persianDate';

interface CountyCompanyDrillDownProps {
  enterprise: CountyEnterpriseRecord;
  profile: CompanySupervisionProfile;
  auditRecord?: WorkshopAuditRecord;
  notices: CountyInspectorNotice[];
  inspections: CountyInspectorInspection[];
  trainingDirectives: CountyInspectorTrainingDirective[];
  committeeSubmissions: CompanyCommitteeSubmission[];
  inspectorName: string;
  onBack: () => void;
  onOpenDrillReport: (report: CountyDrillReportRecord) => void;
  onAddNotice: (notice: Omit<CountyInspectorNotice, 'id' | 'code' | 'issuedDate'>) => void;
  onUpdateNoticeStatus: (noticeId: string, status: CountyInspectorNotice['capaStatus']) => void;
  onAddInspection: (input: Omit<CountyInspectorInspection, 'id' | 'code'>) => void;
  onAddTrainingDirective: (
    input: Omit<CountyInspectorTrainingDirective, 'id' | 'code' | 'sentDateFa' | 'status'>
  ) => void;
  onReviewCommitteeSubmission: (
    submissionId: string,
    status: 'approved' | 'needs_revision',
    inspectorNote: string
  ) => void;
}

type DossierTab =
  | 'all_readonly'
  | 'hazards'
  | 'medical'
  | 'incidents_hard'
  | 'training_drills_chem_com'
  | 'inspector_actions';

function noticeSeverityMeta(sev: CountyInspectorNotice['severity']) {
  if (sev === 'urgent_order') {
    return { label: 'اخطار مهلت‌دار (فوری)', textClass: 'text-rose-700', bgClass: 'bg-rose-50 border-rose-200' };
  }
  if (sev === 'warning') {
    return { label: 'اخطار رسمی بهداشتی', textClass: 'text-amber-800', bgClass: 'bg-amber-50 border-amber-200' };
  }
  return { label: 'نامه / توصیه اصلاحی', textClass: 'text-sky-800', bgClass: 'bg-sky-50 border-sky-200' };
}

function noticeCategoryFa(cat: CountyInspectorNotice['category']): string {
  switch (cat) {
    case 'medical':
      return 'طب کار و سلامت شغلی';
    case 'hygiene_oel':
      return 'عوامل زیان‌آور و OEL';
    case 'ergonomics':
      return 'ارگونومی';
    case 'emergency_drill':
      return 'مانور و شرایط اضطراری';
    case 'committee_capa':
      return 'کمیته حفاظت فنی و CAPA';
  }
}

export const CountyCompanyDrillDown: React.FC<CountyCompanyDrillDownProps> = ({
  enterprise,
  profile,
  auditRecord,
  notices,
  inspections,
  trainingDirectives,
  committeeSubmissions,
  inspectorName,
  onBack,
  onOpenDrillReport,
  onAddNotice,
  onUpdateNoticeStatus,
  onAddInspection,
  onAddTrainingDirective,
  onReviewCommitteeSubmission
}) => {
  const [activeTab, setActiveTab] = useState<DossierTab>('all_readonly');

  // Writable Inspector Forms State
  const [showInspectionForm, setShowInspectionForm] = useState(false);
  const [inspDate, setInspDate] = useState('۱۴۰۵/۰۸/۲۸');
  const [inspType, setInspType] =
    useState<CountyInspectorInspection['inspectionTypeFa']>('بازرسی دوره‌ای');
  const [inspResult, setInspResult] =
    useState<CountyInspectorInspection['resultStatus']>('minor_defects');
  const [inspSummary, setInspSummary] = useState('');

  const [showNoticeForm, setShowNoticeForm] = useState(false);
  const [noticeSeverity, setNoticeSeverity] =
    useState<CountyInspectorNotice['severity']>('warning');
  const [noticeCategory, setNoticeCategory] =
    useState<CountyInspectorNotice['category']>('hygiene_oel');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeDetails, setNoticeDetails] = useState('');
  const [noticeDueDate, setNoticeDueDate] = useState('۱۴۰۵/۰۹/۳۰');

  const [showTrainingForm, setShowTrainingForm] = useState(false);
  const [trnTopic, setTrnTopic] = useState('');
  const [trnAudience, setTrnAudience] = useState('کلیه پرسنل خطوط تولید و واحد HSE');
  const [trnDueDate, setTrnDueDate] = useState('۱۴۰۵/۰۹/۲۵');
  const [trnDetails, setTrnDetails] = useState('');

  const [reviewDrafts, setReviewDrafts] = useState<Record<string, string>>({});
  const [feedbackBanner, setFeedbackBanner] = useState('');

  const companyNotices = useMemo(
    () => notices.filter(n => n.companyId === enterprise.id),
    [notices, enterprise.id]
  );
  const companyInspections = useMemo(
    () => inspections.filter(i => i.companyId === enterprise.id),
    [inspections, enterprise.id]
  );
  const companyTrainings = useMemo(
    () => trainingDirectives.filter(t => t.companyId === enterprise.id),
    [trainingDirectives, enterprise.id]
  );
  const companyCommitteeSubs = useMemo(
    () => committeeSubmissions.filter(s => s.companyId === enterprise.id),
    [committeeSubmissions, enterprise.id]
  );

  const openNoticesCount = companyNotices.filter(n => n.capaStatus !== 'verified_closed').length;
  const med = profile.occupationalMedicine;
  const medFitTotal = Math.max(1, med.fitCount + med.conditionalCount + med.unfitCount);
  const fitPct = Math.round((med.fitCount / medFitTotal) * 100);
  const condPct = Math.round((med.conditionalCount / medFitTotal) * 100);
  const unfitPct = Math.max(0, 100 - fitPct - condPct);

  const flashBanner = (msg: string) => {
    setFeedbackBanner(msg);
    setTimeout(() => setFeedbackBanner(''), 4500);
  };

  // Writable Inspector Submit Handlers
  const handleCreateInspection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspSummary.trim()) return;
    onAddInspection({
      companyId: enterprise.id,
      dateFa: inspDate.trim() || '۱۴۰۵/۰۸/۲۸',
      inspectionTypeFa: inspType,
      inspectorName,
      summaryFa: inspSummary.trim(),
      resultStatus: inspResult
    });
    setInspSummary('');
    setShowInspectionForm(false);
    setActiveTab('inspector_actions');
    flashBanner(`گزارش بازرسی جدید برای «${enterprise.nameFa}» ثبت و در پرونده شرکت درج شد.`);
  };

  const handleCreateNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeDetails.trim()) return;
    onAddNotice({
      companyId: enterprise.id,
      dueDate: noticeDueDate.trim() || '۱۴۰۵/۰۹/۳۰',
      severity: noticeSeverity,
      category: noticeCategory,
      title: noticeTitle.trim(),
      details: noticeDetails.trim(),
      inspectorName,
      capaStatus: 'open'
    });
    setNoticeTitle('');
    setNoticeDetails('');
    setShowNoticeForm(false);
    setActiveTab('inspector_actions');
    flashBanner(`اخطاریه / نامه رسمی به ماژول «مرکز بهداشت» شرکت «${enterprise.nameFa}» ارسال شد.`);
  };

  const handleCreateTraining = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trnTopic.trim() || !trnDetails.trim()) return;
    onAddTrainingDirective({
      companyId: enterprise.id,
      dueDateFa: trnDueDate.trim() || '۱۴۰۵/۰۹/۲۵',
      topicFa: trnTopic.trim(),
      targetAudienceFa: trnAudience.trim() || 'کارکنان شرکت',
      contentDetailsFa: trnDetails.trim(),
      inspectorName
    });
    setTrnTopic('');
    setTrnDetails('');
    setShowTrainingForm(false);
    setActiveTab('inspector_actions');
    flashBanner(`بسته آموزشی جدید به ماژول «مرکز بهداشت» شرکت «${enterprise.nameFa}» ارسال شد.`);
  };

  const showHazards = activeTab === 'all_readonly' || activeTab === 'hazards';
  const showMedical = activeTab === 'all_readonly' || activeTab === 'medical';
  const showIncidentsHard = activeTab === 'all_readonly' || activeTab === 'incidents_hard';
  const showOtherFour = activeTab === 'all_readonly' || activeTab === 'training_drills_chem_com';
  const showInspector = activeTab === 'inspector_actions';

  return (
    <div className="space-y-5">
      {/* ==================================================================== */}
      {/* TOP COMPANY HEADER & READ-ONLY ENFORCEMENT BANNER                    */}
      {/* ==================================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-bold text-teal-300 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت به سامانه مرکزی شبکه بهداشت</span>
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-teal-500/20 border border-teal-400/30 text-teal-300 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">{enterprise.nameFa}</h2>
                <div className="text-xs text-slate-300 flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="font-mono text-teal-300 font-bold">
                    کد شبکه: {enterprise.countyHealthCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{enterprise.industry}</span>
                  <span aria-hidden="true">·</span>
                  <span>{enterprise.city}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatPersianNumber(enterprise.employeeCount)} نفر شاغل
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    مسئول بهداشت: {auditRecord?.officer.full_name || enterprise.hseManagerName}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Inspector Quick Write Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('inspector_actions');
                setShowInspectionForm(true);
                setShowNoticeForm(false);
                setShowTrainingForm(false);
              }}
              className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>ثبت بازرسی جدید</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('inspector_actions');
                setShowNoticeForm(true);
                setShowInspectionForm(false);
                setShowTrainingForm(false);
              }}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Mail className="w-4 h-4" />
              <span>ارسال اخطاریه / نامه</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('inspector_actions');
                setShowTrainingForm(true);
                setShowInspectionForm(false);
                setShowNoticeForm(false);
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <GraduationCap className="w-4 h-4" />
              <span>ارسال آموزش به شرکت</span>
            </button>
          </div>
        </div>

        {/* Strict Read-Only Lock Strip + Inspector Live Counts */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700 font-bold">
            <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              حالت نظارتی فقط‌خواندنی (Read-Only): بازرس بهداشت مجاز به تغییر داده‌های ۸ محور عملیاتی شرکت نیست و تنها می‌تواند بازرسی، اخطاریه/نامه و آموزش برای شرکت ثبت و ارسال نماید.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums text-[11px] font-bold">
            <span className="text-sky-700">بازرسی‌ها: {toPersianDigits(companyInspections.length)}</span>
            <span className="text-rose-700">نامه‌ها/اخطارها: {toPersianDigits(companyNotices.length)}</span>
            <span className="text-emerald-700">آموزش ارسالی: {toPersianDigits(companyTrainings.length)}</span>
            <span className="text-indigo-700">کمیته دریافتی: {toPersianDigits(companyCommitteeSubs.length)}</span>
          </div>
        </div>

        {/* Internal Section Switcher */}
        <div className="px-5 py-2.5 bg-white flex flex-wrap items-center gap-1.5 text-xs font-bold">
          {(
            [
              { id: 'all_readonly', label: 'نمای کامل ۸ محور شرکت (فقط‌خواندنی)', icon: ShieldCheck },
              { id: 'hazards', label: '۱. عوامل زیان‌آور (۹ محور)', icon: Activity },
              { id: 'medical', label: '۲. آمار طب کار و ارجاع', icon: HeartPulse },
              { id: 'incidents_hard', label: '۳ و ۴. حوادث، CAPA و مشاغل سخت', icon: AlertOctagon },
              { id: 'training_drills_chem_com', label: '۵ تا ۸. آموزش، مانور، SDS و کمیته', icon: FlaskConical },
              {
                id: 'inspector_actions',
                label: `اقدامات بازرس و مکاتبات شرکت (${toPersianDigits(
                  companyInspections.length + companyNotices.length + companyTrainings.length
                )})`,
                icon: Mail
              }
            ] as const
          ).map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 rounded-xl transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? tab.id === 'inspector_actions'
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-teal-300' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {feedbackBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 8-POINT AT-A-GLANCE COMPANY SUMMARY BAR                              */}
      {/* ==================================================================== */}
      {!showInspector && (
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5 text-xs font-mono tabular-nums">
          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="font-sans text-[10px] font-bold text-slate-500">۱. سنجش عوامل زیان‌آور</div>
            <div className="text-lg font-black text-indigo-700 mt-0.5">
              {toPersianDigits(profile.totalMeasurementsDone)}
            </div>
            <div className="font-sans text-[10px] font-bold text-rose-700">
              {toPersianDigits(profile.totalNonPermittedMeasurements)} غیرمجاز
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="font-sans text-[10px] font-bold text-slate-500">۲. پرونده طب کار</div>
            <div className="text-lg font-black text-emerald-700 mt-0.5">
              {formatPersianNumber(med.totalFilesCompleted)}
            </div>
            <div className="font-sans text-[10px] font-bold text-rose-700">
              {toPersianDigits(med.unfitCount)} ارجاع/نامناسب
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="font-sans text-[10px] font-bold text-slate-500">۳. حوادث / CAPA</div>
            <div className="text-lg font-black text-rose-700 mt-0.5">
              {toPersianDigits(enterprise.incidentsThisYear)}
            </div>
            <div className="font-sans text-[10px] font-bold text-slate-600">
              CAPA بسته ٪{toPersianDigits(enterprise.capaClosurePct)}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="font-sans text-[10px] font-bold text-slate-500">۴. مشاغل سخت</div>
            <div className="text-lg font-black text-amber-700 mt-0.5">
              {toPersianDigits(profile.hardJobs.totalPersonnel)} نفر
            </div>
            <div className="font-sans text-[10px] font-bold text-emerald-700">
              {toPersianDigits(profile.hardJobs.approvedPersonnel)} تأییدشده
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="font-sans text-[10px] font-bold text-slate-500">۵. دوره‌های آموزشی</div>
            <div className="text-lg font-black text-violet-700 mt-0.5">
              {toPersianDigits(profile.trainings.totalCourses)} دوره
            </div>
            <div className="font-sans text-[10px] font-bold text-slate-600">
              پوشش ٪{toPersianDigits(profile.trainings.coveragePct)}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="font-sans text-[10px] font-bold text-slate-500">۶. مانورهای اجراشده</div>
            <div className="text-lg font-black text-teal-700 mt-0.5">
              {toPersianDigits(profile.drills.totalExecuted)} مانور
            </div>
            <div className="font-sans text-[10px] font-bold text-emerald-700">
              آمادگی ٪{toPersianDigits(profile.drills.readinessPct)}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="font-sans text-[10px] font-bold text-slate-500">۷. SDS / مواد پرخطر</div>
            <div className="text-lg font-black text-cyan-700 mt-0.5">
              {toPersianDigits(profile.chemicals.totalSdsCount)} SDS
            </div>
            <div className="font-sans text-[10px] font-bold text-rose-700">
              {toPersianDigits(profile.chemicals.hazardousCount)} ماده پرخطر
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="font-sans text-[10px] font-bold text-slate-500">۸. کمیته حفاظت فنی</div>
            <div className="text-lg font-black text-sky-700 mt-0.5">
              {toPersianDigits(profile.committee.meetingsHeld)}/{toPersianDigits(profile.committee.targetMeetings)}
            </div>
            <div className="font-sans text-[10px] font-bold text-emerald-700">
              {toPersianDigits(profile.committee.resolutionsImplemented)} مصوبه اجراشده
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SECTION 1 (READ-ONLY): 9 HARMFUL OCCUPATIONAL FACTORS + CAPA         */}
      {/* ==================================================================== */}
      {showHazards && (
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Activity className="w-5 h-5 text-indigo-600 shrink-0" />
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  ۱. خلاصه عوامل زیان‌آور شغلی شرکت (۹ محور تخصصی و اقدامات اصلاحی انجام‌شده)
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  صدا، ارتعاش، روشنایی، پرتو، تنش حرارتی، نمونه‌برداری محیط کار، تهویه هوا، آئروسول و بیوآئروسول‌ها و سنجش ارگونومی
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums font-bold">
              <span className="text-slate-700">کل: {toPersianDigits(profile.totalMeasurementsDone)}</span>
              <span className="text-emerald-700">مجاز: {toPersianDigits(profile.totalPermittedMeasurements)}</span>
              <span className="text-rose-700">غیرمجاز: {toPersianDigits(profile.totalNonPermittedMeasurements)}</span>
              <span className="inline-flex items-center gap-1 font-sans text-[11px] text-slate-500">
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                فقط خواندنی
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="py-3 px-4">عامل زیان‌آور شغلی</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">انجام‌شده</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">مجاز (سبز)</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">غیرمجاز (قرمز)</th>
                  <th className="py-3 px-3 whitespace-nowrap">نسبت وضعیت رنگی</th>
                  <th className="py-3 px-4">اقدام اصلاحی انجام‌شده / وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profile.harmfulFactors.map(row => {
                  const okPct = Math.round((row.permittedCount / Math.max(1, row.totalDone)) * 100);
                  const badPct = Math.max(0, 100 - okPct);
                  const statusColor =
                    row.status === 'safe'
                      ? 'text-emerald-700'
                      : row.status === 'warning'
                      ? 'text-amber-700'
                      : 'text-rose-700';
                  const statusLabel =
                    row.status === 'safe'
                      ? 'کاملاً مجاز'
                      : row.status === 'warning'
                      ? 'دارای موارد غیرمجاز'
                      : 'بحرانی / فراتر از حد مجاز';

                  return (
                    <tr key={row.factorKey} className="hover:bg-slate-50/70 align-top">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{row.labelFa}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{row.unitHintFa}</div>
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums font-black text-slate-900">
                        {toPersianDigits(row.totalDone)}
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums font-black text-emerald-700 bg-emerald-50/40">
                        {toPersianDigits(row.permittedCount)}
                      </td>
                      <td
                        className={`py-3 px-3 text-center font-mono tabular-nums font-black ${
                          row.nonPermittedCount > 0
                            ? 'text-rose-700 bg-rose-50/60'
                            : 'text-emerald-700 bg-emerald-50/40'
                        }`}
                      >
                        {toPersianDigits(row.nonPermittedCount)}
                      </td>
                      <td className="py-3 px-3 min-w-[155px]">
                        <div className={`text-[11px] font-bold mb-1 ${statusColor}`}>{statusLabel}</div>
                        <div className="h-2.5 w-full bg-slate-100 rounded-md overflow-hidden flex">
                          <div className="h-full bg-emerald-500" style={{ width: `${okPct}%` }} />
                          {badPct > 0 && (
                            <div className="h-full bg-rose-600" style={{ width: `${badPct}%` }} />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 max-w-md">
                        <div className="text-slate-800 leading-relaxed">
                          {row.correctiveActionDone || '—'}
                        </div>
                        <div
                          className={`text-[11px] font-bold mt-1 ${
                            row.correctiveActionStatus === 'completed'
                              ? 'text-emerald-700'
                              : row.correctiveActionStatus === 'in_progress'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          وضعیت اقدام:{' '}
                          {row.correctiveActionStatus === 'completed'
                            ? 'اجرا و تأیید شده'
                            : row.correctiveActionStatus === 'in_progress'
                            ? 'در حال اجرای اقدام اصلاحی'
                            : 'برنامه‌ریزی شده'}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ==================================================================== */}
      {/* SECTION 2 (READ-ONLY): OCCUPATIONAL MEDICINE OUTCOMES & REFERRALS    */}
      {/* ==================================================================== */}
      {showMedical && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <HeartPulse className="w-5 h-5 text-rose-600 shrink-0" />
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  ۲. آمار خروجی طب کار شرکت (خلاصه تجمیعی، تناسب شغل با شرایط بدنی و موارد ارجاع)
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  گزارش کلی و محرمانه بدون افشای هویت فردی بیماران · شامل تمام خروجی‌های بالینی و نوع معاینات انجام‌شده
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              فقط خواندنی
            </span>
          </div>

          {/* Exam Types + Job Fitness Color Schematic */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Total Files & Exam Types */}
            <div className="lg:col-span-5 bg-slate-50/80 rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-baseline justify-between font-mono tabular-nums">
                <span className="font-sans text-xs font-black text-slate-900">
                  تعداد کل پرونده‌های طب کار انجام‌شده
                </span>
                <span className="text-xl font-black text-emerald-700">
                  {formatPersianNumber(med.totalFilesCompleted)} پرونده (٪{toPersianDigits(med.coveragePct)})
                </span>
              </div>
              <div className="space-y-1.5 text-xs pt-2 border-t border-slate-200/80">
                <div className="text-[11px] font-bold text-slate-500">نوع طب کار انجام‌شده:</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono tabular-nums">
                  {med.examTypes.map(et => (
                    <div
                      key={et.labelFa}
                      className="p-2 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-1"
                    >
                      <span className="font-sans text-[11px] font-semibold text-slate-700 truncate">
                        {et.labelFa}
                      </span>
                      <strong className="text-slate-900">{toPersianDigits(et.count)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Job Fitness Color-Coded Indicator (مناسب / مشروط / نامناسب) */}
            <div className="lg:col-span-7 bg-slate-50/80 rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="text-xs font-black text-slate-900">
                تناسب شغل فرد با شرایط بدنی (تفکیک رنگی تعداد پرسنل)
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center font-mono tabular-nums">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="font-sans text-[11px] font-bold text-emerald-800">
                    مناسب با شغل (بلامانع)
                  </div>
                  <div className="text-2xl font-black text-emerald-700 mt-1">
                    {formatPersianNumber(med.fitCount)}
                  </div>
                  <div className="text-[11px] font-bold text-emerald-700">٪{toPersianDigits(fitPct)}</div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="font-sans text-[11px] font-bold text-amber-800">
                    مناسب با شرط / محدودیت
                  </div>
                  <div className="text-2xl font-black text-amber-700 mt-1">
                    {formatPersianNumber(med.conditionalCount)}
                  </div>
                  <div className="text-[11px] font-bold text-amber-700">٪{toPersianDigits(condPct)}</div>
                </div>

                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                  <div className="font-sans text-[11px] font-bold text-rose-800">
                    نامناسب / نیازمند ارجاع
                  </div>
                  <div className="text-2xl font-black text-rose-700 mt-1">
                    {formatPersianNumber(med.unfitCount)}
                  </div>
                  <div className="text-[11px] font-bold text-rose-700">٪{toPersianDigits(unfitPct)}</div>
                </div>
              </div>
              <div className="h-3.5 w-full bg-slate-200 rounded-lg overflow-hidden flex">
                <div className="h-full bg-emerald-500" style={{ width: `${fitPct}%` }} />
                <div className="h-full bg-amber-500" style={{ width: `${condPct}%` }} />
                <div className="h-full bg-rose-600" style={{ width: `${Math.max(2, unfitPct)}%` }} />
              </div>
            </div>
          </div>

          {/* All 10 Clinical / Paraclincal Outcomes Grid */}
          <div className="space-y-2.5">
            <div className="text-xs font-black text-slate-800">
              آمار کلی خروجی‌های طب کار و غربالگری بیماری‌ها:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 font-mono tabular-nums">
              {med.outcomes.map(out => {
                const isCrit = out.severity === 'critical';
                return (
                  <div
                    key={out.key}
                    className={`p-3 rounded-xl border ${
                      isCrit
                        ? 'bg-rose-50/70 border-rose-200'
                        : 'bg-amber-50/50 border-amber-200/80'
                    }`}
                  >
                    <div className="font-sans text-[11px] font-bold text-slate-800 leading-snug">
                      {out.labelFa}
                    </div>
                    <div className="flex items-baseline justify-between mt-2">
                      <span
                        className={`text-xl font-black ${
                          isCrit ? 'text-rose-700' : 'text-amber-800'
                        }`}
                      >
                        {toPersianDigits(out.count)} نفر
                      </span>
                      <span className="text-[11px] font-bold text-slate-600">
                        ٪{toPersianDigits(out.pctOfExamined)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Referral List (Anonymized) */}
          <div className="space-y-2">
            <div className="text-xs font-black text-slate-800">
              لیست خلاصه موارد نیازمند ارجاع تخصصی (بدون افشای هویت فردی):
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-right text-xs border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th className="py-2.5 px-3">کد ارجاع</th>
                    <th className="py-2.5 px-3">واحد / بخش</th>
                    <th className="py-2.5 px-3">نوع معاینه</th>
                    <th className="py-2.5 px-3">متخصص مقصد</th>
                    <th className="py-2.5 px-3">علت کلی ارجاع</th>
                    <th className="py-2.5 px-3">وضعیت پیگیری</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {med.referrals.map(ref => (
                    <tr key={ref.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-800 whitespace-nowrap">
                        {ref.referralCode}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{ref.unitFa}</td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{ref.examTypeFa}</td>
                      <td className="py-2.5 px-3 font-bold text-indigo-700">{ref.specialtyFa}</td>
                      <td className="py-2.5 px-3 text-slate-700">{ref.reasonFa}</td>
                      <td
                        className={`py-2.5 px-3 font-bold whitespace-nowrap ${
                          ref.urgency === 'high' ? 'text-rose-700' : 'text-amber-700'
                        }`}
                      >
                        {ref.statusFa}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ==================================================================== */}
      {/* SECTIONS 3 & 4 (READ-ONLY): INCIDENTS + CAPA & HAZARDOUS JOBS        */}
      {/* ==================================================================== */}
      {showIncidentsHard && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Section 3: Incidents & Corrective Actions */}
          <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    ۳. لیست حوادث و اقدامات اصلاحی شرکت
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                    کل حوادث سال: {toPersianDigits(enterprise.incidentsThisYear)} · LTI:{' '}
                    {toPersianDigits(enterprise.ltiCountThisYear)} · CAPA بسته:{' '}
                    {toPersianDigits(enterprise.capaClosedCount)} / باز:{' '}
                    {toPersianDigits(enterprise.capaOpenCount)}
                  </div>
                </div>
              </div>
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            </div>

            {profile.incidents.length === 0 ? (
              <div className="p-8 text-center text-xs font-bold text-emerald-700">
                هیچ حادثه ثبت‌شده‌ای در سال جاری برای این شرکت گزارش نشده است.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {profile.incidents.map(inc => (
                  <div key={inc.id} className="p-4 space-y-1.5 hover:bg-slate-50/70">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{inc.titleFa}</span>
                      <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                        {inc.code} · {toPersianDigits(inc.dateFa)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      نوع: <strong className="text-rose-700">{inc.typeFa}</strong>
                    </div>
                    <div className="text-[11px] text-slate-700 bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
                      <span className="font-bold text-slate-900">اقدام اصلاحی: </span>
                      {inc.correctiveActionFa}
                      <span
                        className={`mr-2 font-black ${
                          inc.isClosed ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        ({inc.capaStatusFa})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 4: Hazardous & Arduous Jobs Personnel + Actions */}
          <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HardHat className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    ۴. پرسنل دارای شرایط سخت و زیان‌آور و اقدامات انجام‌شده
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                    مجموع پرسنل سخت و زیان‌آور: {toPersianDigits(profile.hardJobs.totalPersonnel)} نفر ·
                    تأییدشده کمیته: {toPersianDigits(profile.hardJobs.approvedPersonnel)} نفر
                  </div>
                </div>
              </div>
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {profile.hardJobs.items.map(hj => (
                <div key={hj.id} className="p-4 space-y-1.5 hover:bg-slate-50/70">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      {hj.jobTitleFa}{' '}
                      <span className="font-normal text-slate-500">({hj.unitFa})</span>
                    </div>
                    <span className="font-mono tabular-nums font-black text-amber-800 shrink-0">
                      {toPersianDigits(hj.personnelCount)} نفر
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600">
                    عامل سختی کار: <strong className="text-slate-800">{hj.hazardFactorFa}</strong> ·{' '}
                    <span
                      className={
                        hj.approvalStatusFa === 'تأییدشده کمیته'
                          ? 'text-emerald-700 font-bold'
                          : 'text-amber-700 font-bold'
                      }
                    >
                      {hj.approvalStatusFa}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-700 bg-amber-50/50 border border-amber-200/70 rounded-lg p-2.5">
                    <span className="font-bold text-amber-900">اقدامات انجام‌شده: </span>
                    {hj.actionsTakenFa}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SECTIONS 5, 6, 7 & 8 (READ-ONLY): TRAINING, DRILLS, SDS, COMMITTEE   */}
      {/* ==================================================================== */}
      {showOtherFour && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Section 5: Trainings Summary */}
          <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-violet-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    ۵. خلاصه دوره‌های آموزشی در شرکت
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                    کل دوره‌ها: {toPersianDigits(profile.trainings.totalCourses)} · نفر-ساعت:{' '}
                    {formatPersianNumber(profile.trainings.totalPersonHours)} · پوشش: ٪
                    {toPersianDigits(profile.trainings.coveragePct)}
                  </div>
                </div>
              </div>
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {profile.trainings.items.map(tr => (
                <div key={tr.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">{tr.titleFa}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {tr.categoryFa} · تاریخ: {toPersianDigits(tr.dateFa)} · مدت:{' '}
                      {toPersianDigits(tr.durationHours)} ساعت
                    </div>
                  </div>
                  <div className="text-left shrink-0 font-mono tabular-nums">
                    <div className="font-black text-violet-700">
                      {toPersianDigits(tr.participantsCount)} نفر
                    </div>
                    <div
                      className={`text-[10px] font-sans font-bold ${
                        tr.statusFa === 'برگزار شده' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {tr.statusFa}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 6: Executed Drills */}
          <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-teal-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    ۶. تعداد و گزارش مانورهای انجام‌شده شرکت
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                    مجموع: {toPersianDigits(profile.drills.totalExecuted)} مانور (رومیزی{' '}
                    {toPersianDigits(profile.drills.tabletopCount)} · عملیاتی{' '}
                    {toPersianDigits(profile.drills.functionalCount)} · جامع{' '}
                    {toPersianDigits(profile.drills.fullScaleCount)}) · آمادگی ٪
                    {toPersianDigits(profile.drills.readinessPct)}
                  </div>
                </div>
              </div>
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {profile.drills.reports.map(dr => (
                <div key={dr.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">{dr.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                      تاریخ: {toPersianDigits(dr.executedDate)} · زمان تخلیه:{' '}
                      {toPersianDigits(dr.evacuationTimeMin)} دقیقه · امتیاز: ٪
                      {toPersianDigits(dr.overallScorePct)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDrillReport(dr)}
                    className="px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 font-bold whitespace-nowrap cursor-pointer shrink-0 inline-flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>گزارش</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Section 7: SDS & Hazardous Chemicals */}
          <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-cyan-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    ۷. تعداد SDSها و لیست مواد شیمیایی خطرناک شرکت
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                    کل برگه‌های SDS: {toPersianDigits(profile.chemicals.totalSdsCount)} (به‌روز:{' '}
                    {toPersianDigits(profile.chemicals.updatedSdsCount)}) · مواد پرخطر:{' '}
                    {toPersianDigits(profile.chemicals.hazardousCount)}
                  </div>
                </div>
              </div>
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th className="py-2.5 px-3">نام ماده و CAS</th>
                    <th className="py-2.5 px-3">کلاس خطر</th>
                    <th className="py-2.5 px-3 text-center">NFPA (H/F/I)</th>
                    <th className="py-2.5 px-3">وضعیت SDS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {profile.chemicals.items.map(ch => (
                    <tr key={ch.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900">{ch.nameFa}</div>
                        <div className="text-[10px] font-mono text-slate-500">
                          CAS: {ch.casNumber} · {ch.storageLocationFa}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-rose-700">{ch.hazardClassFa}</td>
                      <td className="py-2.5 px-3 text-center font-mono tabular-nums font-black">
                        <span className="text-sky-700">{ch.nfpaHealth}</span> /{' '}
                        <span className="text-rose-700">{ch.nfpaFlammability}</span> /{' '}
                        <span className="text-amber-700">{ch.nfpaInstability}</span>
                      </td>
                      <td className="py-2.5 px-3 font-bold whitespace-nowrap">
                        <span className={ch.sdsUpdated ? 'text-emerald-700' : 'text-rose-700'}>
                          {ch.sdsUpdated ? 'SDS به‌روز' : 'نیاز به به‌روزرسانی'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 8: Technical Protection Committee */}
          <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-sky-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    ۸. کمیته‌های حفاظت فنی و بهداشت کار شرکت
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                    جلسات برگزارشده: {toPersianDigits(profile.committee.meetingsHeld)} از{' '}
                    {toPersianDigits(profile.committee.targetMeetings)} · مصوبات اجراشده:{' '}
                    {toPersianDigits(profile.committee.resolutionsImplemented)} از{' '}
                    {toPersianDigits(profile.committee.resolutionsTotal)}
                  </div>
                </div>
              </div>
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {profile.committee.meetings.map(cm => (
                <div key={cm.id} className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      جلسه شماره {toPersianDigits(cm.meetingNumber)} — تاریخ{' '}
                      {toPersianDigits(cm.dateFa)}
                    </div>
                    <span
                      className={`text-[11px] font-bold shrink-0 ${
                        cm.sentToHealthCenter ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {cm.sentToHealthCenter ? 'ارسال‌شده به مرکز بهداشت' : 'ثبت‌شده در شرکت'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 font-mono tabular-nums">
                    حاضرین: {toPersianDigits(cm.attendeesCount)} نفر · مصوبات اجراشده:{' '}
                    {toPersianDigits(cm.resolutionsDone)} از {toPersianDigits(cm.resolutionsTotal)}
                  </div>
                  <div className="text-[11px] text-slate-700 leading-relaxed">{cm.summaryFa}</div>
                  {cm.inspectorNote && (
                    <div className="text-[11px] text-teal-800 bg-teal-50/70 border border-teal-200 rounded-lg p-2">
                      <strong>نظر ثبت‌شده بازرس:</strong> {cm.inspectorNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================================================================== */}
      {/* INSPECTOR WRITABLE WORKSPACE (VISITS, LETTERS, TRAININGS, REVIEWS)   */}
      {/* بخش اختصاصی قابل نوشتن و ثبت توسط بازرس بهداشت برای این شرکت        */}
      {/* ==================================================================== */}
      {showInspector && (
        <div className="space-y-5">
          {/* Inspector Activity Counters */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="font-sans text-[11px] font-bold text-slate-500">
                بازرسی‌های انجام‌شده بازرس از این شرکت
              </div>
              <div className="text-2xl font-black text-sky-700 mt-1">
                {toPersianDigits(companyInspections.length)}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="font-sans text-[11px] font-bold text-slate-500">
                اخطاریه‌ها و نامه‌های ارسالی به شرکت
              </div>
              <div className="text-2xl font-black text-rose-700 mt-1">
                {toPersianDigits(companyNotices.length)}{' '}
                <span className="font-sans text-[11px] font-bold text-amber-700">
                  ({toPersianDigits(openNoticesCount)} باز)
                </span>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="font-sans text-[11px] font-bold text-slate-500">
                آموزش‌های ارسالی بازرس به شرکت
              </div>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {toPersianDigits(companyTrainings.length)}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="font-sans text-[11px] font-bold text-slate-500">
                صورتجلسات کمیته دریافتی از شرکت
              </div>
              <div className="text-2xl font-black text-indigo-700 mt-1">
                {toPersianDigits(companyCommitteeSubs.length)}
              </div>
            </div>
          </div>

          {/* Form 1: Add New Field Inspection */}
          {showInspectionForm && (
            <form
              onSubmit={handleCreateInspection}
              className="bg-white rounded-2xl border border-sky-300 p-5 space-y-3.5 text-xs"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="font-black text-sky-900 text-sm">
                  ثبت گزارش بازرسی جدید بازرس مرکز بهداشت از «{enterprise.nameFa}»
                </h3>
                <button
                  type="button"
                  onClick={() => setShowInspectionForm(false)}
                  className="text-slate-500 hover:text-slate-800 font-bold cursor-pointer"
                >
                  بستن
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تاریخ بازرسی</label>
                  <input
                    type="text"
                    value={inspDate}
                    onChange={e => setInspDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نوع بازرسی</label>
                  <select
                    value={inspType}
                    onChange={e =>
                      setInspType(e.target.value as CountyInspectorInspection['inspectionTypeFa'])
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                  >
                    <option value="بازرسی دوره‌ای">بازرسی دوره‌ای</option>
                    <option value="بازرسی پیگیری اخطاریه">بازرسی پیگیری اخطاریه</option>
                    <option value="بازرسی موردی / شکایت">بازرسی موردی / شکایت</option>
                    <option value="بازرسی مشترک">بازرسی مشترک</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نتیجه کلی بازرسی</label>
                  <select
                    value={inspResult}
                    onChange={e =>
                      setInspResult(e.target.value as CountyInspectorInspection['resultStatus'])
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                  >
                    <option value="compliant">مطلوب و منطبق</option>
                    <option value="minor_defects">دارای نواقص جزئی نیازمند اصلاح</option>
                    <option value="major_defects">دارای نواقص بحرانی / نیازمند اخطار</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">شرح مشاهدات و یافته‌های بازرس</label>
                <textarea
                  value={inspSummary}
                  onChange={e => setInspSummary(e.target.value)}
                  rows={2}
                  required
                  placeholder="مشاهدات میدانی بازرس، واحدهای بازدیدشده و موارد نیازمند پیگیری..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInspectionForm(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>ثبت بازرسی در پرونده شرکت</span>
                </button>
              </div>
            </form>
          )}

          {/* Form 2: Issue Official Letter / Notice to Company */}
          {showNoticeForm && (
            <form
              onSubmit={handleCreateNotice}
              className="bg-white rounded-2xl border border-rose-300 p-5 space-y-3.5 text-xs"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="font-black text-rose-900 text-sm">
                  ارسال اخطاریه یا نامه رسمی مرکز بهداشت به «{enterprise.nameFa}»
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNoticeForm(false)}
                  className="text-slate-500 hover:text-slate-800 font-bold cursor-pointer"
                >
                  بستن
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نوع نامه / اخطاریه</label>
                  <select
                    value={noticeSeverity}
                    onChange={e =>
                      setNoticeSeverity(e.target.value as CountyInspectorNotice['severity'])
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                  >
                    <option value="advisory">نامه رسمی / توصیه اصلاحی</option>
                    <option value="warning">اخطار رسمی بهداشتی</option>
                    <option value="urgent_order">اخطار مهلت‌دار فوری</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">موضوع تخصصی</label>
                  <select
                    value={noticeCategory}
                    onChange={e =>
                      setNoticeCategory(e.target.value as CountyInspectorNotice['category'])
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                  >
                    <option value="hygiene_oel">عوامل زیان‌آور و OEL</option>
                    <option value="medical">طب کار و سلامت شغلی</option>
                    <option value="ergonomics">ارگونومی</option>
                    <option value="emergency_drill">مانور و شرایط اضطراری</option>
                    <option value="committee_capa">کمیته حفاظت فنی و CAPA</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">مهلت پاسخ و رفع نقص</label>
                  <input
                    type="text"
                    value={noticeDueDate}
                    onChange={e => setNoticeDueDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">عنوان نامه / اخطاریه</label>
                <input
                  type="text"
                  value={noticeTitle}
                  onChange={e => setNoticeTitle(e.target.value)}
                  required
                  placeholder="مثلاً: الزام کنترل مهندسی صدا و ارسال مستندات معاینات ادواری"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">متن کامل نامه و الزامات</label>
                <textarea
                  value={noticeDetails}
                  onChange={e => setNoticeDetails(e.target.value)}
                  rows={2}
                  required
                  placeholder="شرح دقیق درخواست مرکز بهداشت که در ماژول «مرکز بهداشت» شرکت نمایش داده می‌شود..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNoticeForm(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>ارسال رسمی به شرکت</span>
                </button>
              </div>
            </form>
          )}

          {/* Form 3: Send Training Package / Directive to Company */}
          {showTrainingForm && (
            <form
              onSubmit={handleCreateTraining}
              className="bg-white rounded-2xl border border-emerald-300 p-5 space-y-3.5 text-xs"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="font-black text-emerald-900 text-sm">
                  ارسال بسته آموزشی / دستورالعمل آموزشی به «{enterprise.nameFa}»
                </h3>
                <button
                  type="button"
                  onClick={() => setShowTrainingForm(false)}
                  className="text-slate-500 hover:text-slate-800 font-bold cursor-pointer"
                >
                  بستن
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-1">
                  <label className="block font-bold text-slate-700 mb-1">مهلت اجرا</label>
                  <input
                    type="text"
                    value={trnDueDate}
                    onChange={e => setTrnDueDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">گروه هدف آموزش</label>
                  <input
                    type="text"
                    value={trnAudience}
                    onChange={e => setTrnAudience(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">عنوان دوره / بسته آموزشی ارسالی</label>
                <input
                  type="text"
                  value={trnTopic}
                  onChange={e => setTrnTopic(e.target.value)}
                  required
                  placeholder="مثلاً: آموزش پیشگیری از استرس گرمایی و استفاده صحیح از ماسک تنفسی"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">محتوا، سرفصل‌ها و مستندات مورد انتظار</label>
                <textarea
                  value={trnDetails}
                  onChange={e => setTrnDetails(e.target.value)}
                  rows={2}
                  required
                  placeholder="توضیحات آموزشی که در ماژول «مرکز بهداشت» شرکت جهت اجرا و پاسخ‌دهی نمایش داده می‌شود..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTrainingForm(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>ارسال آموزش به شرکت</span>
                </button>
              </div>
            </form>
          )}

          {/* Inspector Lists Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {/* 1. Notices & Official Letters List (with Company Replies) */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-rose-600" />
                  <span>اخطاریه‌ها و نامه‌های ارسالی به شرکت ({toPersianDigits(companyNotices.length)})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNoticeForm(v => !v)}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                >
                  + نامه / اخطاریه جدید
                </button>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {companyNotices.length === 0 ? (
                  <div className="p-6 text-center text-slate-500">
                    هنوز نامه یا اخطاریه‌ای برای این شرکت ثبت نشده است.
                  </div>
                ) : (
                  companyNotices.map(ntc => {
                    const sev = noticeSeverityMeta(ntc.severity);
                    return (
                      <div key={ntc.id} className="p-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">{ntc.title}</span>
                          <span className={`text-[11px] font-black ${sev.textClass}`}>
                            {sev.label}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                          {ntc.code} · {noticeCategoryFa(ntc.category)} · صدور: {ntc.issuedDate} ·
                          مهلت: {ntc.dueDate}
                        </div>
                        <p className="text-slate-700 leading-relaxed">{ntc.details}</p>

                        {ntc.companyResponse ? (
                          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950">
                            <span className="font-black text-emerald-800">پاسخ ثبت‌شده شرکت: </span>
                            {ntc.companyResponse}
                          </div>
                        ) : (
                          <div className="text-[11px] text-amber-700 font-semibold">
                            در انتظار پاسخ از ماژول «مرکز بهداشت» شرکت
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-slate-500">
                            بازرس: {ntc.inspectorName}
                          </span>
                          <select
                            value={ntc.capaStatus}
                            onChange={e =>
                              onUpdateNoticeStatus(
                                ntc.id,
                                e.target.value as CountyInspectorNotice['capaStatus']
                              )
                            }
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-800"
                          >
                            <option value="open">باز / در انتظار اقدام</option>
                            <option value="in_progress">در حال پیگیری شرکت</option>
                            <option value="verified_closed">تأیید و بسته‌شدن توسط بازرس</option>
                          </select>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 2. Inspector Field Visits List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-sky-600" />
                  <span>بازرسی‌های انجام‌شده از شرکت ({toPersianDigits(companyInspections.length)})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowInspectionForm(v => !v)}
                  className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold cursor-pointer"
                >
                  + ثبت بازرسی
                </button>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {companyInspections.length === 0 ? (
                  <div className="p-6 text-center text-slate-500">
                    هنوز بازرسی میدانی برای این شرکت ثبت نشده است.
                  </div>
                ) : (
                  companyInspections.map(ins => (
                    <div key={ins.id} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {ins.inspectionTypeFa} ({ins.code})
                        </span>
                        <span
                          className={`text-[11px] font-black ${
                            ins.resultStatus === 'compliant'
                              ? 'text-emerald-700'
                              : ins.resultStatus === 'minor_defects'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {ins.resultStatus === 'compliant'
                            ? 'منطبق و مطلوب'
                            : ins.resultStatus === 'minor_defects'
                            ? 'نواقص جزئی'
                            : 'نواقص بحرانی'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        تاریخ: {toPersianDigits(ins.dateFa)} · {ins.inspectorName}
                      </div>
                      <p className="text-slate-700 leading-relaxed">{ins.summaryFa}</p>
                      {ins.companyFollowupNote && (
                        <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-[11px]">
                          <strong>پیگیری شرکت ({ins.companyFollowupDate || 'ثبت‌شده'}):</strong>{' '}
                          {ins.companyFollowupNote}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 3. Training Directives Sent by Inspector */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-emerald-600" />
                  <span>آموزش‌های ارسالی به شرکت ({toPersianDigits(companyTrainings.length)})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowTrainingForm(v => !v)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold cursor-pointer"
                >
                  + ارسال آموزش
                </button>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {companyTrainings.length === 0 ? (
                  <div className="p-6 text-center text-slate-500">
                    هنوز بسته آموزشی برای این شرکت ارسال نشده است.
                  </div>
                ) : (
                  companyTrainings.map(tr => (
                    <div key={tr.id} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">{tr.topicFa}</span>
                        <span
                          className={`text-[11px] font-black shrink-0 ${
                            tr.status === 'completed'
                              ? 'text-emerald-700'
                              : tr.status === 'in_progress'
                              ? 'text-amber-700'
                              : 'text-sky-700'
                          }`}
                        >
                          {tr.status === 'completed'
                            ? 'اجرا و گزارش شد'
                            : tr.status === 'in_progress'
                            ? 'در حال اجرا'
                            : 'ارسال‌شده'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {tr.code} · ارسال: {tr.sentDateFa} · مهلت: {tr.dueDateFa} · هدف:{' '}
                        {tr.targetAudienceFa}
                      </div>
                      <p className="text-slate-700 leading-relaxed">{tr.contentDetailsFa}</p>
                      {tr.companyReply && (
                        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 text-[11px]">
                          <strong>گزارش اجرای شرکت</strong>
                          {tr.trainedPersonnelCount
                            ? ` (${toPersianDigits(tr.trainedPersonnelCount)} نفر آموزش‌دیده)`
                            : ''}
                          : {tr.companyReply}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 4. Committee Minutes Received from Company (Inspector Review) */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-indigo-600" />
                  <span>
                    صورتجلسات کمیته حفاظت فنی دریافتی از شرکت ({toPersianDigits(companyCommitteeSubs.length)})
                  </span>
                </h3>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {companyCommitteeSubs.length === 0 ? (
                  <div className="p-6 text-center text-slate-500">
                    هنوز صورتجلسه‌ای از ماژول «مرکز بهداشت» این شرکت ارسال نشده است.
                  </div>
                ) : (
                  companyCommitteeSubs.map(sub => (
                    <div key={sub.id} className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          جلسه شماره {toPersianDigits(sub.meetingNumber)} ({toPersianDigits(sub.meetingDateFa)})
                        </span>
                        <span
                          className={`text-[11px] font-black ${
                            sub.inspectorReviewStatus === 'approved'
                              ? 'text-emerald-700'
                              : sub.inspectorReviewStatus === 'needs_revision'
                              ? 'text-rose-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {sub.inspectorReviewStatus === 'approved'
                            ? 'تأیید و ثبت در پرونده'
                            : sub.inspectorReviewStatus === 'needs_revision'
                            ? 'نیازمند اصلاح / تکمیل'
                            : 'در انتظار بررسی بازرس'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        ارسال: {toPersianDigits(sub.sentDateFa)} · حاضرین:{' '}
                        {toPersianDigits(sub.attendeesCount)} · مصوبات:{' '}
                        {toPersianDigits(sub.resolutionsImplemented)}/{toPersianDigits(sub.resolutionsTotal)}
                      </div>
                      <p className="text-slate-700 leading-relaxed">{sub.keyResolutionsFa}</p>

                      {sub.inspectorNote && (
                        <div className="p-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 text-[11px]">
                          <strong>نظر بازرس ({sub.inspectorReviewedAt}):</strong> {sub.inspectorNote}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={reviewDrafts[sub.id] ?? sub.inspectorNote ?? ''}
                          onChange={e =>
                            setReviewDrafts(prev => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          placeholder="ثبت یادداشت یا نظر بررسی بازرس روی صورتجلسه..."
                          className="flex-1 min-w-[180px] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onReviewCommitteeSubmission(
                              sub.id,
                              'approved',
                              reviewDrafts[sub.id]?.trim() || 'صورتجلسه بررسی و در پرونده ثبت شد.'
                            );
                            flashBanner('صورتجلسه کمیته حفاظت فنی تأیید و ثبت شد.');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                        >
                          تأیید و ثبت
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onReviewCommitteeSubmission(
                              sub.id,
                              'needs_revision',
                              reviewDrafts[sub.id]?.trim() || 'نیازمند تکمیل مستندات مصوبات است.'
                            );
                            flashBanner('درخواست اصلاح صورتجلسه برای شرکت ارسال شد.');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer"
                        >
                          نیاز به تکمیل
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
