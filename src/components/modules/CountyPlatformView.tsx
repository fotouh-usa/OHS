// ============================================================================
// MOD-COUNTY: Central Occupational Health Network Portal
// سامانه مرکزی شبکه بهداشت کار شهرستان — داشبورد مدیریتی، فهرست جامع شرکت‌ها، مانورها و گزارش وزارتی
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpLeft,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  Code2,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Flame,
  HeartPulse,
  History,
  Landmark,
  LayoutDashboard,
  Search,
  ShieldCheck,
  UploadCloud,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { db } from '../../services/storage';
import {
  addCountyNotice,
  buildCountyDashboardSnapshot,
  CountyDrillReportRecord,
  CountyEnterpriseRecord,
  CountyInspectorNotice,
  downloadCountyMinistryExcel,
  loadCountyNotices,
  MinistryReportPeriodType,
  updateCountyNoticeStatus,
  WorkforceSizeFilter
} from '../../services/countyHealthEngine';
import {
  AuditQualificationStatus,
  buildCountyOfficerAuditSnapshot,
  buildWorkshopAuditJsonSchema,
  downloadAuditJsonFile,
  OH_CHECKLIST_44_ITEMS,
  WorkshopAuditRecord
} from '../../services/ohOfficerAuditEngine';
import {
  addInspectorInspection,
  addInspectorTraining,
  buildCountyExecutiveAggregation,
  CompanyCommitteeSubmission,
  CountyInspectorInspection,
  CountyInspectorTrainingDirective,
  loadCommitteeSubmissions,
  loadInspectorInspections,
  loadInspectorTrainings,
  reviewCommitteeSubmission
} from '../../services/countyPortalDataEngine';
import { Company, CountyHealthDataExchange, UserProfile } from '../../types';
import { formatPersianNumber, toPersianDigits } from '../../utils/persianDate';
import { CountyDrillCadenceRings } from '../common/CountyHealthCharts';
import { CountyCompanyDrillDown } from './county/CountyCompanyDrillDown';
import { CountySchematicDashboard } from './county/CountySchematicDashboard';

interface CountyPlatformViewProps {
  currentUser?: UserProfile;
  currentCompany?: Company;
}

type CountyWorkspaceTab = 'dashboard' | 'companies' | 'drills' | 'ministry' | 'company';
type CompanySortKey = 'score_desc' | 'score_asc' | 'exams_desc' | 'employees_desc' | 'lti_desc';
type UnifiedStatusFilter = 'all' | 'approved' | 'conditional' | 'rejected';

function qualificationMeta(status: AuditQualificationStatus) {
  if (status === 'APPROVED') {
    return {
      labelFa: 'تأیید صلاحیت شده',
      shortFa: 'تأیید شده',
      textClass: 'text-emerald-700',
      dotClass: 'bg-emerald-600'
    };
  }
  if (status === 'CONDITIONAL') {
    return {
      labelFa: 'تأیید مشروط',
      shortFa: 'مشروط',
      textClass: 'text-amber-700',
      dotClass: 'bg-amber-500'
    };
  }
  return {
    labelFa: 'عدم تأیید صلاحیت',
    shortFa: 'عدم تأیید',
    textClass: 'text-rose-700',
    dotClass: 'bg-rose-600'
  };
}

function drillTypeLabelFa(t: CountyDrillReportRecord['drillType']): string {
  if (t === 'tabletop') return 'مانور رومیزی (فصلی — ۳ ماهه)';
  if (t === 'functional') return 'مانور عملیاتی محلی (۶ ماهه)';
  return 'مانور جامع سراسری (سالانه — ۱۲ ماهه)';
}

interface UnifiedCompanyRow {
  enterprise: CountyEnterpriseRecord;
  audit: WorkshopAuditRecord | undefined;
  openNoticesCount: number;
}

export const CountyPlatformView: React.FC<CountyPlatformViewProps> = ({
  currentUser,
  currentCompany
}) => {
  const user = currentUser || db.getCurrentUser();
  const activeCompany = currentCompany || db.getActiveCompany();

  const canIssueNotices =
    user.role === 'county_officer' ||
    user.role === 'inspector' ||
    user.role === 'system_admin';

  // Primary Portal Navigation & Period State (First Page = Executive Dashboard)
  const [activeTab, setActiveTab] = useState<CountyWorkspaceTab>('dashboard');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [periodType, setPeriodType] = useState<MinistryReportPeriodType>('quarterly');
  const [periodLabel, setPeriodLabel] = useState('پاییز ۱۴۰۵');

  // Evaluation Engine Configuration
  const baseDenominator: 100 | 98 = 100;

  // Unified Companies Directory Filters & Sort State
  const [companySearch, setCompanySearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<UnifiedStatusFilter>('all');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [sizeFilter, setSizeFilter] = useState<WorkforceSizeFilter>('all');
  const [attendanceFilter, setAttendanceFilter] = useState<'all' | 'full_time' | 'part_time'>('all');
  const [weaknessBandFilter, setWeaknessBandFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<CompanySortKey>('score_desc');

  // Drill Report Modal State
  const [activeDrillReport, setActiveDrillReport] = useState<CountyDrillReportRecord | null>(null);

  // Bidirectional Inspector <-> Company Live Persistent State
  const [notices, setNotices] = useState<CountyInspectorNotice[]>(() => loadCountyNotices());
  const [inspections, setInspections] = useState<CountyInspectorInspection[]>(() =>
    loadInspectorInspections()
  );
  const [trainingDirectives, setTrainingDirectives] = useState<CountyInspectorTrainingDirective[]>(
    () => loadInspectorTrainings()
  );
  const [committeeSubmissions, setCommitteeSubmissions] = useState<CompanyCommitteeSubmission[]>(
    () => loadCommitteeSubmissions()
  );
  const [transfers, setTransfers] = useState<CountyHealthDataExchange[]>(() =>
    db.getCountyTransfers()
  );
  const [isSendingSync, setIsSendingSync] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportMessage, setExportMessage] = useState('');

  // Aggregated County Snapshot + OH Officer Audit Snapshot + Full 8-Axis Aggregation
  const snapshot = useMemo(
    () => buildCountyDashboardSnapshot(periodType, periodLabel),
    [periodType, periodLabel]
  );

  const auditSnapshot = useMemo(
    () => buildCountyOfficerAuditSnapshot(snapshot, baseDenominator),
    [snapshot]
  );

  const executiveAggregation = useMemo(
    () =>
      buildCountyExecutiveAggregation(
        snapshot,
        notices,
        inspections,
        trainingDirectives,
        committeeSubmissions
      ),
    [snapshot, notices, inspections, trainingDirectives, committeeSubmissions]
  );

  const auditByCompanyId = useMemo(() => {
    const map = new Map<string, WorkshopAuditRecord>();
    auditSnapshot.records.forEach(rec => map.set(rec.companyId, rec));
    return map;
  }, [auditSnapshot.records]);

  const industries = useMemo(
    () => Array.from(new Set(snapshot.enterprises.map(e => e.industry))),
    [snapshot.enterprises]
  );

  // Unified Company Rows combining Enterprise KPIs + OH Audit + Open Notices
  const unifiedRows: UnifiedCompanyRow[] = useMemo(() => {
    return snapshot.enterprises.map(enterprise => ({
      enterprise,
      audit: auditByCompanyId.get(enterprise.id),
      openNoticesCount: notices.filter(
        n => n.companyId === enterprise.id && n.capaStatus !== 'verified_closed'
      ).length
    }));
  }, [snapshot.enterprises, auditByCompanyId, notices]);

  const filteredUnifiedRows = useMemo(() => {
    const filtered = unifiedRows.filter(({ enterprise, audit }) => {
      if (industryFilter !== 'all' && enterprise.industry !== industryFilter) return false;

      if (sizeFilter === 'small' && enterprise.employeeCount >= 300) return false;
      if (
        sizeFilter === 'medium' &&
        (enterprise.employeeCount < 300 || enterprise.employeeCount > 550)
      ) {
        return false;
      }
      if (sizeFilter === 'large' && enterprise.employeeCount <= 550) return false;

      if (statusFilter !== 'all') {
        const st = audit?.status;
        if (statusFilter === 'approved' && st !== 'APPROVED' && enterprise.riskTier !== 'safe') {
          return false;
        }
        if (
          statusFilter === 'conditional' &&
          st !== 'CONDITIONAL' &&
          enterprise.riskTier !== 'monitoring'
        ) {
          return false;
        }
        if (
          statusFilter === 'rejected' &&
          st !== 'REJECTED' &&
          enterprise.riskTier !== 'critical'
        ) {
          return false;
        }
      }

      if (attendanceFilter !== 'all' && audit?.officer.attendance_type !== attendanceFilter) {
        return false;
      }

      if (weaknessBandFilter !== null) {
        if (!audit) return false;
        const targetItem = audit.items.find(it => it.itemId === weaknessBandFilter);
        const itemDef = OH_CHECKLIST_44_ITEMS.find(d => d.itemId === weaknessBandFilter);
        const maxScore = itemDef?.maxScore ?? 1;
        if (!targetItem || targetItem.isNA || targetItem.scoreGiven >= maxScore) {
          return false;
        }
      }

      if (companySearch.trim()) {
        const q = companySearch.trim().toLowerCase();
        const hay = [
          enterprise.nameFa,
          enterprise.countyHealthCode,
          enterprise.industry,
          enterprise.city,
          audit?.workshopCode || '',
          audit?.officer.full_name || '',
          audit?.officer.approval_letter_no || ''
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const scoreA = a.audit?.compliancePercentage ?? a.enterprise.compositeHealthSafetyScore;
      const scoreB = b.audit?.compliancePercentage ?? b.enterprise.compositeHealthSafetyScore;
      if (sortBy === 'score_desc') return scoreB - scoreA;
      if (sortBy === 'score_asc') return scoreA - scoreB;
      if (sortBy === 'exams_desc') {
        return b.enterprise.periodicExamCoveragePct - a.enterprise.periodicExamCoveragePct;
      }
      if (sortBy === 'employees_desc') {
        return b.enterprise.employeeCount - a.enterprise.employeeCount;
      }
      return b.enterprise.ltiCountThisYear - a.enterprise.ltiCountThisYear;
    });
  }, [
    unifiedRows,
    industryFilter,
    sizeFilter,
    statusFilter,
    attendanceFilter,
    weaknessBandFilter,
    companySearch,
    sortBy
  ]);

  // Filtered Summary Metrics for Companies Directory Header Strip
  const filteredSummary = useMemo(() => {
    const count = filteredUnifiedRows.length;
    const workforce = filteredUnifiedRows.reduce((s, r) => s + r.enterprise.employeeCount, 0);
    const avgScore =
      count > 0
        ? Math.round(
            (filteredUnifiedRows.reduce(
              (s, r) => s + (r.audit?.compliancePercentage ?? r.enterprise.compositeHealthSafetyScore),
              0
            ) /
              count) *
              10
          ) / 10
        : 0;
    const avgExams =
      count > 0
        ? Math.round(
            filteredUnifiedRows.reduce((s, r) => s + r.enterprise.periodicExamCoveragePct, 0) /
              count
          )
        : 0;
    const openNotices = filteredUnifiedRows.reduce((s, r) => s + r.openNoticesCount, 0);
    return { count, workforce, avgScore, avgExams, openNotices };
  }, [filteredUnifiedRows]);

  const selectedEnterprise: CountyEnterpriseRecord | null = useMemo(
    () => snapshot.enterprises.find(e => e.id === selectedCompanyId) || null,
    [snapshot.enterprises, selectedCompanyId]
  );

  const selectedAuditRecord: WorkshopAuditRecord | undefined = useMemo(
    () => (selectedCompanyId ? auditByCompanyId.get(selectedCompanyId) : undefined),
    [auditByCompanyId, selectedCompanyId]
  );

  const activeWeaknessMeta = useMemo(
    () =>
      weaknessBandFilter !== null
        ? OH_CHECKLIST_44_ITEMS.find(it => it.itemId === weaknessBandFilter) || null
        : null,
    [weaknessBandFilter]
  );

  // Handlers
  const openCompanyDrillDown = (companyId: string) => {
    setSelectedCompanyId(companyId);
    setActiveTab('company');
  };

  const handlePeriodTypeChange = (nextType: MinistryReportPeriodType) => {
    setPeriodType(nextType);
    if (nextType === 'monthly') setPeriodLabel('آبان ۱۴۰۵');
    else if (nextType === 'quarterly') setPeriodLabel('پاییز ۱۴۰۵');
    else setPeriodLabel('سال ۱۴۰۵');
  };

  const handleTransmitActiveCompany = () => {
    setIsSendingSync(true);
    setSyncMessage('');
    setTimeout(() => {
      db.transmitToCountyHealth(periodLabel);
      setTransfers([...db.getCountyTransfers()]);
      setIsSendingSync(false);
      setSyncMessage(
        `بسته تجمیعی «${activeCompany.nameFa}» برای دوره «${periodLabel}» بدون اطلاعات هویتی بیماران با موفقیت در شبکه بهداشت ثبت شد.`
      );
    }, 450);
  };

  const handleDownloadMinistryPdf = async () => {
    setIsExportingPdf(true);
    setExportMessage('');
    try {
      const res = await fetch('/api/county/export-ministry-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ snapshot })
      });
      if (!res.ok) {
        throw new Error('خطا در تولید فایل PDF');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `County-Ministry-Report-${snapshot.periodType}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportMessage('گزارش رسمی PDF مورد تأیید وزارت بهداشت و وزارت کار با موفقیت دانلود شد.');
    } catch {
      setExportMessage('تولید فایل PDF با خطا مواجه شد؛ لطفاً از خروجی اکسل یا چاپ استفاده کنید.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadMinistryExcel = () => {
    downloadCountyMinistryExcel(snapshot);
    setExportMessage('فایل استاندارد اکسل (RTL) گزارش تجمیعی وزارتخانه با موفقیت دانلود شد.');
  };

  const handleDownloadCountyJson = () => {
    const payload = {
      county_network: 'سامانه مرکزی شبکه بهداشت کار شهرستان البرز',
      report_period: periodLabel,
      period_type: periodType,
      base_denominator: baseDenominator,
      summary: {
        connected_enterprises: snapshot.totalConnectedEnterprises,
        covered_workforce: snapshot.totalCoveredWorkforce,
        avg_health_performance_pct: auditSnapshot.avgOfficerScorePct,
        periodic_exam_coverage_pct: snapshot.countyExamCoveragePct,
        oel_controlled_pct: auditSnapshot.oelControlledPct,
        committee_compliance_pct: auditSnapshot.committeeCompliancePct,
        hypertension_cases: snapshot.totalHypertensionCases,
        diabetes_cases: snapshot.totalDiabetesCases,
        lti_count_year: snapshot.totalLtiYear
      },
      workshops: auditSnapshot.records.map(rec => buildWorkshopAuditJsonSchema(rec))
    };
    downloadAuditJsonFile(payload, `County-OH-Network-Report-${periodType}.json`);
    setExportMessage('بسته استاندارد JSON تجمیعی شبکه بهداشت شهرستان با موفقیت دانلود شد.');
  };

  const handleAddNotice = (input: Omit<CountyInspectorNotice, 'id' | 'code' | 'issuedDate'>) => {
    addCountyNotice(input);
    setNotices(loadCountyNotices());
  };

  const handleUpdateNoticeStatus = (
    noticeId: string,
    status: CountyInspectorNotice['capaStatus']
  ) => {
    const updated = updateCountyNoticeStatus(noticeId, status);
    setNotices(updated);
  };

  const handleAddInspection = (input: Omit<CountyInspectorInspection, 'id' | 'code'>) => {
    setInspections(addInspectorInspection(input));
  };

  const handleAddTrainingDirective = (
    input: Omit<CountyInspectorTrainingDirective, 'id' | 'code' | 'sentDateFa' | 'status'>
  ) => {
    setTrainingDirectives(addInspectorTraining(input));
  };

  const handleReviewCommitteeSubmission = (
    submissionId: string,
    status: 'approved' | 'needs_revision',
    inspectorNote: string
  ) => {
    setCommitteeSubmissions(reviewCommitteeSubmission(submissionId, status, inspectorNote));
  };

  const selectedCompanyProfile = selectedEnterprise
    ? executiveAggregation.profilesByCompanyId[selectedEnterprise.id]
    : null;

  return (
    <div className="space-y-5">
      {/* ==================================================================== */}
      {/* FORMAL INSTITUTIONAL HEADER & PORTAL NAVIGATION                      */}
      {/* ==================================================================== */}
      <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
        {/* Top Institutional Seal & Executive Control Bar (Deep Navy/Slate) */}
        <div className="bg-[#0F172A] text-white relative">
          <div
            className="h-1 w-full"
            style={{
              background: 'linear-gradient(90deg, #10B981 0%, #0D9488 45%, #0284C7 100%)'
            }}
          />
          <div className="px-5 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-teal-500/15 border border-teal-400/30 text-teal-300 flex items-center justify-center shrink-0">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-teal-300 tracking-tight">
                  معاونت بهداشت · مرکز جامع نظارت، پایش سلامت شغلی و ارزیابی عملکرد صنایع
                </div>
                <h1 className="text-lg sm:text-xl font-black text-white mt-0.5">
                  سامانه مرکزی بهداشت کار شبکه بهداشت شهرستان البرز
                </h1>
                <div className="text-[11px] text-slate-300 mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-emerald-300 font-semibold inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>داده‌های تجمیعی و محرمانه (بدون افشای هویت پزشکی افراد)</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Period Selector & Primary Ministry Report Action */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center bg-slate-800/90 border border-slate-700 rounded-xl p-1 text-xs font-bold">
                {(
                  [
                    { id: 'monthly', label: 'ماهانه' },
                    { id: 'quarterly', label: 'فصلی' },
                    { id: 'annual', label: 'سالانه' }
                  ] as const
                ).map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePeriodTypeChange(p.id)}
                    className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                      periodType === p.id
                        ? 'bg-teal-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('ministry')}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>گزارش رسمی وزارتخانه ({periodLabel})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Clean Formal Portal Navigation Bar (No Workshop Modules, No "۴۴ بندی" Naming) */}
        <div className="px-5 bg-white border-t border-slate-200 flex items-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-3 text-xs font-black transition-colors whitespace-nowrap flex items-center gap-2 border-b-2 ${
              activeTab === 'dashboard'
                ? 'border-teal-600 text-teal-800 bg-teal-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>داشبورد مدیریتی</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('companies')}
            className={`px-4 py-3 text-xs font-black transition-colors whitespace-nowrap flex items-center gap-2 border-b-2 ${
              activeTab === 'companies'
                ? 'border-teal-600 text-teal-800 bg-teal-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>اطلاعات و فهرست شرکت‌ها</span>
            <span className="font-mono tabular-nums text-[11px] font-bold text-slate-500">
              ({toPersianDigits(snapshot.totalConnectedEnterprises)})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('drills')}
            className={`px-4 py-3 text-xs font-black transition-colors whitespace-nowrap flex items-center gap-2 border-b-2 ${
              activeTab === 'drills'
                ? 'border-teal-600 text-teal-800 bg-teal-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>پایش مانورها و آمادگی بحران</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ministry')}
            className={`px-4 py-3 text-xs font-black transition-colors whitespace-nowrap flex items-center gap-2 border-b-2 ${
              activeTab === 'ministry'
                ? 'border-teal-600 text-teal-800 bg-teal-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>گزارش‌ساز وزارتی و تبادل داده</span>
          </button>

          {selectedEnterprise && (
            <button
              type="button"
              onClick={() => setActiveTab('company')}
              className={`px-4 py-3 text-xs font-black transition-colors whitespace-nowrap flex items-center gap-2 border-b-2 mr-auto ${
                activeTab === 'company'
                  ? 'border-slate-900 text-slate-900 bg-slate-100/80'
                  : 'border-transparent text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>پرونده جامع: {selectedEnterprise.nameFa}</span>
            </button>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1 (DEFAULT FIRST PAGE): COLORFUL SCHEMATIC EXECUTIVE DASHBOARD   */}
      {/* داشبورد مدیریتی شماتیک، رنگی و تجمیعی کل شرکت‌های شهرستان             */}
      {/* ==================================================================== */}
      {activeTab === 'dashboard' && (
        <CountySchematicDashboard
          snapshot={snapshot}
          aggregation={executiveAggregation}
          notices={notices}
          inspections={inspections}
          trainingDirectives={trainingDirectives}
          committeeSubmissions={committeeSubmissions}
          onSelectEnterprise={openCompanyDrillDown}
          onOpenCompaniesList={() => setActiveTab('companies')}
        />
      )}

      {/* ==================================================================== */}
      {/* TAB 2: COMPREHENSIVE COMPANIES INFORMATION & DIRECTORY MODULE        */}
      {/* ماژول اطلاعات دقیق و فهرست جامع شرکت‌های تحت پوشش شهرستان             */}
      {/* ==================================================================== */}
      {activeTab === 'companies' && (
        <div className="space-y-4">
          {/* Filtered Live Executive Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <div className="bg-white rounded-xl border border-slate-200 p-3.5">
              <div className="text-slate-500 font-bold">شرکت‌های نمایش‌داده‌شده</div>
              <div className="text-xl font-black text-slate-900 font-mono tabular-nums mt-1">
                {toPersianDigits(filteredSummary.count)}{' '}
                <span className="text-[11px] font-sans font-normal text-slate-500">
                  از {toPersianDigits(snapshot.totalConnectedEnterprises)}
                </span>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3.5">
              <div className="text-slate-500 font-bold">مجموع نیروی انسانی</div>
              <div className="text-xl font-black text-sky-700 font-mono tabular-nums mt-1">
                {formatPersianNumber(filteredSummary.workforce)}{' '}
                <span className="text-[11px] font-sans font-normal text-slate-500">نفر</span>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3.5">
              <div className="text-slate-500 font-bold">میانگین امتیاز عملکرد</div>
              <div className="text-xl font-black text-emerald-700 font-mono tabular-nums mt-1">
                ٪{toPersianDigits(filteredSummary.avgScore)}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3.5">
              <div className="text-slate-500 font-bold">میانگین پوشش معاینات</div>
              <div className="text-xl font-black text-teal-700 font-mono tabular-nums mt-1">
                ٪{toPersianDigits(filteredSummary.avgExams)}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 col-span-2 lg:col-span-1">
              <div className="text-slate-500 font-bold">اخطاریه‌های باز فعال</div>
              <div className="text-xl font-black text-rose-700 font-mono tabular-nums mt-1">
                {toPersianDigits(filteredSummary.openNotices)}{' '}
                <span className="text-[11px] font-sans font-normal text-slate-500">مورد</span>
              </div>
            </div>
          </div>

          {/* Unified Companies Directory Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            {/* Title, Status Filter Segmented Buttons & Export Actions */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  بانک اطلاعات جامع و خلاصه وضعیت نظارتی شرکت‌های شهرستان
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  اطلاعات دقیق هر شرکت شامل کد کارگاه، مسئول بهداشت حرفه‌ای، پوشش معاینات، بیماری‌های مزمن، OEL، ارگونومی، حوادث، مانورها و نمره ارزیابی عملکرد · با کلیک روی هر شرکت وارد پرونده جامع آن شوید
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCountyJson}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Code2 className="w-4 h-4 text-teal-700" />
                  <span>خروجی JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMinistryExcel}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>خروجی اکسل شرکت‌ها</span>
                </button>
              </div>
            </div>

            {exportMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{exportMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setExportMessage('')}
                  className="text-emerald-700 hover:text-emerald-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Active Weakness Band Filter Banner (when clicked from Dashboard Root-Cause Chart) */}
            {activeWeaknessMeta && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-rose-900 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    فیلتر فعال بر اساس عدم‌انطباق در بند {toPersianDigits(activeWeaknessMeta.itemId)}:{' '}
                    {activeWeaknessMeta.titleFa}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setWeaknessBandFilter(null)}
                  className="px-3 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 font-bold hover:bg-rose-100"
                >
                  حذف فیلتر نقص
                </button>
              </div>
            )}

            {/* Status Filter Buttons + Search + Multi-Facet Dropdowns */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                  {(
                    [
                      { id: 'all', label: `همه شرکت‌ها (${toPersianDigits(snapshot.totalConnectedEnterprises)})` },
                      { id: 'approved', label: `تأیید شده / ایمن (${toPersianDigits(auditSnapshot.greenCount)})` },
                      { id: 'conditional', label: `مشروط / پایش (${toPersianDigits(auditSnapshot.amberCount)})` },
                      { id: 'rejected', label: `عدم تأیید / بحرانی (${toPersianDigits(auditSnapshot.redCount)})` }
                    ] as const
                  ).map(btn => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => setStatusFilter(btn.id)}
                      className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                        statusFilter === btn.id
                          ? btn.id === 'rejected'
                            ? 'bg-rose-600 text-white'
                            : btn.id === 'conditional'
                            ? 'bg-amber-500 text-white'
                            : btn.id === 'approved'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                {/* Sort Selector */}
                <div className="flex items-center gap-1.5 text-xs">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value as CompanySortKey)}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-slate-700"
                  >
                    <option value="score_desc">مرتب‌سازی: بیشترین امتیاز عملکرد</option>
                    <option value="score_asc">مرتب‌سازی: کمترین امتیاز (اولویت بازرسی)</option>
                    <option value="exams_desc">مرتب‌سازی: بیشترین پوشش معاینات</option>
                    <option value="employees_desc">مرتب‌سازی: بیشترین نیروی کار</option>
                    <option value="lti_desc">مرتب‌سازی: بیشترین حوادث LTI</option>
                  </select>
                </div>
              </div>

              {/* Search & Secondary Facet Filters */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
                <div className="relative md:col-span-5">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                  <input
                    type="text"
                    value={companySearch}
                    onChange={e => setCompanySearch(e.target.value)}
                    placeholder="جستجوی نام شرکت، کد کارگاه (W-104)، مسئول بهداشت، صنعت یا شهر..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-slate-800 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div className="md:col-span-3 flex items-center gap-1.5">
                  <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                  <select
                    value={industryFilter}
                    onChange={e => setIndustryFilter(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold text-slate-700"
                  >
                    <option value="all">همه صنایع</option>
                    {industries.map(ind => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <select
                    value={sizeFilter}
                    onChange={e => setSizeFilter(e.target.value as WorkforceSizeFilter)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold text-slate-700"
                  >
                    <option value="all">همه اندازه‌ها</option>
                    <option value="small">کوچک (زیر ۳۰۰)</option>
                    <option value="medium">متوسط (۳۰۰ تا ۵۵۰)</option>
                    <option value="large">بزرگ (بالای ۵۵۰)</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <select
                    value={attendanceFilter}
                    onChange={e =>
                      setAttendanceFilter(e.target.value as 'all' | 'full_time' | 'part_time')
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold text-slate-700"
                  >
                    <option value="all">حضور مسئول (همه)</option>
                    <option value="full_time">مسئول تمام‌وقت</option>
                    <option value="part_time">مسئول پاره‌وقت</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Comprehensive High-Precision Companies Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-700 font-black border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">کد و مشخصات شرکت</th>
                    <th className="py-3 px-3">مسئول بهداشت حرفه‌ای</th>
                    <th className="py-3 px-3">شاغلین و معاینات</th>
                    <th className="py-3 px-3">بیماری‌های مزمن</th>
                    <th className="py-3 px-3">OEL / ارگونومی / حوادث</th>
                    <th className="py-3 px-3">ارزیابی عملکرد (اولیه ← پیگیری)</th>
                    <th className="py-3 px-3">مانور و کمیته</th>
                    <th className="py-3 px-3 text-center">پرونده شرکت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUnifiedRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        شرکتی با شرایط فیلتر انتخابی یافت نشد.
                      </td>
                    </tr>
                  ) : (
                    filteredUnifiedRows.map(({ enterprise: ent, audit, openNoticesCount }) => {
                      const qMeta = audit
                        ? qualificationMeta(audit.status)
                        : {
                            labelFa:
                              ent.riskTier === 'safe'
                                ? 'ایمن و استاندارد'
                                : ent.riskTier === 'monitoring'
                                ? 'نیازمند پایش'
                                : 'پرخطر و بحرانی',
                            shortFa:
                              ent.riskTier === 'safe'
                                ? 'ایمن'
                                : ent.riskTier === 'monitoring'
                                ? 'پایش'
                                : 'بحرانی',
                            textClass:
                              ent.riskTier === 'safe'
                                ? 'text-emerald-700'
                                : ent.riskTier === 'monitoring'
                                ? 'text-amber-700'
                                : 'text-rose-700',
                            dotClass:
                              ent.riskTier === 'safe'
                                ? 'bg-emerald-600'
                                : ent.riskTier === 'monitoring'
                                ? 'bg-amber-500'
                                : 'bg-rose-600'
                          };

                      const finalPct = audit
                        ? audit.compliancePercentage
                        : ent.compositeHealthSafetyScore;

                      return (
                        <tr
                          key={ent.id}
                          onClick={() => openCompanyDrillDown(ent.id)}
                          className="hover:bg-teal-50/40 cursor-pointer transition-colors group"
                        >
                          {/* 1. Workshop Code & Company Identity */}
                          <td className="py-3.5 px-3 align-top">
                            <div className="flex items-center gap-2">
                              {audit && (
                                <span
                                  dir="ltr"
                                  className="font-mono text-[11px] font-black text-slate-700 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md shrink-0"
                                >
                                  {audit.workshopCode}
                                </span>
                              )}
                              <span className="font-black text-slate-900 group-hover:text-teal-800">
                                {ent.nameFa}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              <span>{ent.industry}</span>
                              <span>·</span>
                              <span>{ent.city}</span>
                              <span>·</span>
                              <span className="font-mono text-slate-400">{ent.countyHealthCode}</span>
                            </div>
                            {openNoticesCount > 0 && (
                              <div className="text-[11px] font-bold text-rose-700 mt-1">
                                {toPersianDigits(openNoticesCount)} اخطاریه باز در انتظار رفع نقص
                              </div>
                            )}
                          </td>

                          {/* 2. OH Officer & Attendance */}
                          <td className="py-3.5 px-3 align-top">
                            {audit ? (
                              <>
                                <div className="font-bold text-slate-900">
                                  {audit.officer.full_name}
                                </div>
                                <div className="text-[11px] text-slate-600 mt-0.5">
                                  {audit.officer.attendance_type === 'full_time'
                                    ? 'حضور تمام‌وقت'
                                    : 'حضور پاره‌وقت'}{' '}
                                  · {audit.officer.degree}
                                </div>
                                <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                  تأییدیه: {audit.officer.approval_letter_no}
                                </div>
                              </>
                            ) : (
                              <span className="text-slate-400">ثبت‌نشده</span>
                            )}
                          </td>

                          {/* 3. Workforce & Periodic Exam Progress */}
                          <td className="py-3.5 px-3 align-top font-mono tabular-nums">
                            <div className="font-black text-slate-900">
                              {formatPersianNumber(ent.employeeCount)}{' '}
                              <span className="font-sans font-normal text-[11px] text-slate-500">
                                نفر
                              </span>
                            </div>
                            <div className="mt-1.5 w-28 space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-sans text-slate-500">معاینات:</span>
                                <span
                                  className={`font-black ${
                                    ent.periodicExamCoveragePct >= 95
                                      ? 'text-emerald-700'
                                      : ent.periodicExamCoveragePct >= 85
                                      ? 'text-amber-700'
                                      : 'text-rose-700'
                                  }`}
                                >
                                  ٪{toPersianDigits(ent.periodicExamCoveragePct)}
                                </span>
                              </div>
                              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    ent.periodicExamCoveragePct >= 95
                                      ? 'bg-emerald-500'
                                      : ent.periodicExamCoveragePct >= 85
                                      ? 'bg-amber-500'
                                      : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${Math.min(100, ent.periodicExamCoveragePct)}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          {/* 4. Aggregated Chronic Diseases */}
                          <td className="py-3.5 px-3 align-top font-mono tabular-nums">
                            <div className="text-rose-700 font-bold">
                              فشار خون: {toPersianDigits(ent.hypertensionCases)} نفر
                            </div>
                            <div className="text-[10px] text-slate-500">
                              نرخ {toPersianDigits(ent.hypertensionRatePer1000)} در ۱۰۰۰ نفر
                            </div>
                            <div className="text-amber-700 font-bold mt-1">
                              دیابت: {toPersianDigits(ent.diabetesCases)} نفر
                            </div>
                          </td>

                          {/* 5. OEL, Ergonomics & Incidents */}
                          <td className="py-3.5 px-3 align-top font-mono tabular-nums">
                            <div className="text-[11px]">
                              <span className="font-sans text-slate-500">صدای بالای OEL: </span>
                              <strong
                                className={
                                  ent.noiseAboveOelPct <= 12
                                    ? 'text-emerald-700'
                                    : ent.noiseAboveOelPct <= 25
                                    ? 'text-amber-700'
                                    : 'text-rose-700'
                                }
                              >
                                ٪{toPersianDigits(ent.noiseAboveOelPct)}
                              </strong>
                              {ent.chemicalAboveOelCount > 0 && (
                                <span className="text-rose-700 font-bold mr-1">
                                  ({toPersianDigits(ent.chemicalAboveOelCount)} شیمیایی)
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-600 mt-0.5">
                              <span className="font-sans text-slate-500">ارگونومی پرخطر RULA: </span>
                              <strong
                                className={
                                  ent.rulaHighRiskPct <= 15
                                    ? 'text-emerald-700'
                                    : ent.rulaHighRiskPct <= 30
                                    ? 'text-amber-700'
                                    : 'text-rose-700'
                                }
                              >
                                ٪{toPersianDigits(ent.rulaHighRiskPct)}
                              </strong>
                            </div>
                            <div className="text-[11px] mt-0.5">
                              <strong
                                className={
                                  ent.ltiCountThisYear === 0
                                    ? 'text-emerald-700'
                                    : ent.frIlo > 10
                                    ? 'text-rose-700'
                                    : 'text-amber-700'
                                }
                              >
                                {toPersianDigits(ent.ltiCountThisYear)} LTI
                              </strong>
                              <span className="text-slate-400"> · </span>
                              <span className="text-slate-500">FR: {toPersianDigits(ent.frIlo)}</span>
                            </div>
                          </td>

                          {/* 6. Official Performance Evaluation & Qualification Status */}
                          <td className="py-3.5 px-3 align-top font-mono tabular-nums">
                            <div className="flex items-center gap-1.5">
                              <span className={`w-2 h-2 rounded-full shrink-0 ${qMeta.dotClass}`} />
                              <span className={`text-sm font-black ${qMeta.textClass}`}>
                                ٪{toPersianDigits(finalPct)}
                              </span>
                              <span className={`font-sans text-[11px] font-bold ${qMeta.textClass}`}>
                                ({qMeta.shortFa})
                              </span>
                            </div>
                            {audit && (
                              <div className="text-[11px] text-slate-500 mt-1">
                                اولیه: ٪{toPersianDigits(audit.initialScorePct)}
                                {' ← '}
                                پیگیری:{' '}
                                {audit.followupScorePct !== null
                                  ? `٪${toPersianDigits(audit.followupScorePct)}`
                                  : 'در انتظار'}
                              </div>
                            )}
                            {audit && audit.flaggedNonConformances.length > 0 && (
                              <div className="text-[10px] font-sans text-rose-600 font-bold mt-0.5">
                                {toPersianDigits(audit.flaggedNonConformances.length)} بند نیازمند اصلاح
                              </div>
                            )}
                          </td>

                          {/* 7. Drills Cadence & Safety Committee */}
                          <td className="py-3.5 px-3 align-top font-mono tabular-nums">
                            <div className="font-bold text-slate-800">
                              مانور: {toPersianDigits(ent.drillsTabletopQuarterDone)} /{' '}
                              {toPersianDigits(ent.drillsFunctionalHalfDone)} /{' '}
                              {toPersianDigits(ent.drillsFullScaleYearDone)}
                            </div>
                            <div className="text-[11px] text-teal-700 font-bold mt-0.5">
                              آمادگی ٪{toPersianDigits(ent.drillReadinessScorePct)}
                            </div>
                            {audit && (
                              <div
                                className={`text-[10px] font-sans font-bold mt-0.5 ${
                                  audit.committeeOnTimeSubmission
                                    ? 'text-emerald-700'
                                    : 'text-amber-700'
                                }`}
                              >
                                کمیته حفاظت:{' '}
                                {audit.committeeOnTimeSubmission ? 'منظم و به‌موقع' : 'دارای تأخیر'}
                              </div>
                            )}
                          </td>

                          {/* 8. Comprehensive Dossier Button */}
                          <td className="py-3.5 px-3 align-middle text-center">
                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                openCompanyDrillDown(ent.id);
                              }}
                              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-teal-700 text-white text-[11px] font-bold transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <span>پرونده جامع</span>
                              <ArrowUpLeft className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: EMERGENCY DRILLS & CRISIS PREPAREDNESS MONITORING             */}
      {/* ==================================================================== */}
      {activeTab === 'drills' && (
        <div className="space-y-5">
          <CountyDrillCadenceRings snapshot={snapshot} />

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  پایش وضعیت مانورها و دسترسی مستقیم به فرم‌های گزارش ارزیابی (AAR)
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  انطباق با ۴ سند استاندارد مدیریت بحران: رومیزی (هر ۳ ماه)، عملیاتی محلی (هر ۶ ماه) و جامع سراسری (هر ۱۲ ماه)
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums font-black text-teal-700">
                میانگین آمادگی شهرستان: ٪{toPersianDigits(snapshot.avgDrillReadinessPct)}
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">شرکت و کد گزارش</th>
                    <th className="py-3 px-3">نوع مانور و تناوب استاندارد</th>
                    <th className="py-3 px-3">عنوان و سناریو</th>
                    <th className="py-3 px-3">تاریخ اجرا</th>
                    <th className="py-3 px-3">زمان تخلیه</th>
                    <th className="py-3 px-3">امتیاز ارزیابی</th>
                    <th className="py-3 px-3">گزارش استاندارد</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {snapshot.allDrillReports.map(rep => (
                    <tr key={rep.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => openCompanyDrillDown(rep.companyId)}
                          className="font-black text-slate-900 hover:text-teal-700 text-right"
                        >
                          {rep.companyNameFa}
                        </button>
                        <div className="text-[10px] font-mono text-slate-500">{rep.code}</div>
                      </td>

                      <td className="py-3 px-3 font-bold">
                        <span
                          className={
                            rep.drillType === 'full_scale'
                              ? 'text-emerald-700'
                              : rep.drillType === 'functional'
                              ? 'text-amber-700'
                              : 'text-sky-700'
                          }
                        >
                          {drillTypeLabelFa(rep.drillType)}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">{rep.title}</div>
                        <div className="text-[11px] text-slate-500">{rep.scenarioTitle}</div>
                      </td>

                      <td className="py-3 px-3 font-mono tabular-nums text-slate-700">
                        {toPersianDigits(rep.executedDate)}
                      </td>

                      <td className="py-3 px-3 font-mono tabular-nums font-bold text-slate-800">
                        {toPersianDigits(rep.evacuationTimeMin)} دقیقه
                      </td>

                      <td className="py-3 px-3 font-mono tabular-nums">
                        <span
                          className={`font-black ${
                            rep.overallScorePct >= 85
                              ? 'text-emerald-700'
                              : rep.overallScorePct >= 70
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          ٪{toPersianDigits(rep.overallScorePct)}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => setActiveDrillReport(rep)}
                          className="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>فرم گزارش مانور</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: MINISTRY AUTO-REPORTER & PERIODIC DATA EXCHANGE               */}
      {/* ==================================================================== */}
      {activeTab === 'ministry' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  گزارش‌ساز خودکار وزارت بهداشت، درمان و آموزش پزشکی و وزارت کار
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  تجمیع خودکار آمار بیماری‌های زمینه‌ای (فشار خون و دیابت)، پوشش معاینات، امتیاز ارزیابی عملکرد واحدهای بهداشت، حوادث شغلی و آمادگی بحران تمامی صنایع شهرستان
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCountyJson}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Code2 className="w-4 h-4 text-teal-700" />
                  <span>بسته استاندارد JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadMinistryExcel}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>دانلود خروجی Excel</span>
                </button>

                <button
                  type="button"
                  disabled={isExportingPdf}
                  onClick={handleDownloadMinistryPdf}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-4 h-4 text-teal-400" />
                  <span>
                    {isExportingPdf ? 'در حال تولید PDF رسمی...' : 'دانلود گزارش رسمی PDF وزارتی'}
                  </span>
                </button>
              </div>
            </div>

            {exportMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{exportMessage}</span>
              </div>
            )}

            {/* Live Ministry Report Preview Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-sans text-slate-500">دوره و نوع گزارش</div>
                <div className="font-sans text-sm font-black text-slate-900 mt-1">
                  {periodType === 'monthly'
                    ? 'ماهانه'
                    : periodType === 'quarterly'
                    ? 'فصلی'
                    : 'سالانه'}{' '}
                  — {periodLabel}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-sans text-slate-500">مجموع شاغلین / معاینات</div>
                <div className="text-sm font-black text-emerald-700 mt-1">
                  {formatPersianNumber(snapshot.totalPeriodicExamsCompleted)} از{' '}
                  {formatPersianNumber(snapshot.totalCoveredWorkforce)} (٪
                  {toPersianDigits(snapshot.countyExamCoveragePct)})
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-sans text-slate-500">بیماری‌های مزمن تجمیعی</div>
                <div className="text-sm font-black text-rose-700 mt-1">
                  فشار خون: {formatPersianNumber(snapshot.totalHypertensionCases)} · دیابت:{' '}
                  {formatPersianNumber(snapshot.totalDiabetesCases)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-sans text-slate-500">عملکرد بهداشتی و حوادث</div>
                <div className="text-sm font-black text-indigo-700 mt-1">
                  عملکرد ٪{toPersianDigits(auditSnapshot.avgOfficerScorePct)} ·{' '}
                  {toPersianDigits(snapshot.totalLtiYear)} LTI
                </div>
              </div>
            </div>
          </div>

          {/* Periodic Data Package Sync & Transfer Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <UploadCloud className="w-5 h-5 text-teal-600" />
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    ثبت و همگام‌سازی بسته دوره‌ای واحد متصل
                  </h3>
                  <p className="text-[11px] text-slate-500">{activeCompany.nameFa}</p>
                </div>
              </div>

              <div className="text-xs space-y-2">
                <label className="block font-bold text-slate-700">عنوان دوره ارسال</label>
                <input
                  type="text"
                  value={periodLabel}
                  onChange={e => setPeriodLabel(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold"
                />
              </div>

              <button
                type="button"
                disabled={isSendingSync}
                onClick={handleTransmitActiveCompany}
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:bg-slate-400 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2"
              >
                <UploadCloud className="w-4 h-4" />
                <span>
                  {isSendingSync
                    ? 'در حال رمزنگاری و ثبت بسته تجمیعی...'
                    : 'دریافت و ثبت بسته تجمیعی مجاز در شبکه بهداشت'}
                </span>
              </button>

              {syncMessage && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                  {syncMessage}
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  در این تبادل هیچ‌گونه نام، کد ملی یا فایل آزمایشگاهی فردی منتقل نمی‌شود و صرفاً شاخص‌های تجمیعی و آماری دریافت می‌گردد.
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <History className="w-4 h-4 text-slate-600" />
                  <span>تاریخچه دریافت بسته‌های تجمیعی شرکت‌ها</span>
                </h3>
                <span className="text-[11px] font-mono tabular-nums text-slate-500">
                  {toPersianDigits(transfers.length)} بسته ثبت‌شده
                </span>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-0.5">
                {transfers.map(tx => (
                  <div
                    key={tx.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {tx.companyName}{' '}
                        <span className="text-teal-700 font-normal">· دوره {tx.reportPeriod}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                        شاغلین: {toPersianDigits(tx.totalEmployeesCovered)} · معاینات: ٪
                        {toPersianDigits(tx.periodicExamsCompletedPct)} · حوادث:{' '}
                        {toPersianDigits(tx.injuriesCount)}
                      </div>
                    </div>
                    <div className="text-left shrink-0">
                      <div className="text-[11px] font-bold text-emerald-700">تأیید و ثبت‌شده</div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {toPersianDigits(tx.transferredAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: COMPREHENSIVE COMPANY SUPERVISION DOSSIER                     */}
      {/* پرونده جامع و دقیق نظارتی شرکت انتخاب‌شده                              */}
      {/* ==================================================================== */}
      {activeTab === 'company' && selectedEnterprise && selectedCompanyProfile && (
        <CountyCompanyDrillDown
          enterprise={selectedEnterprise}
          profile={selectedCompanyProfile}
          auditRecord={selectedAuditRecord}
          notices={notices}
          inspections={inspections}
          trainingDirectives={trainingDirectives}
          committeeSubmissions={committeeSubmissions}
          inspectorName={`${user.name} (${user.roleTitleFa})`}
          onBack={() => setActiveTab('dashboard')}
          onOpenDrillReport={setActiveDrillReport}
          onAddNotice={handleAddNotice}
          onUpdateNoticeStatus={handleUpdateNoticeStatus}
          onAddInspection={handleAddInspection}
          onAddTrainingDirective={handleAddTrainingDirective}
          onReviewCommitteeSubmission={handleReviewCommitteeSubmission}
        />
      )}

      {/* ==================================================================== */}
      {/* STANDARD DRILL EVALUATION REPORT (AAR) MODAL                         */}
      {/* ==================================================================== */}
      {activeDrillReport && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <div className="text-xs font-mono font-bold text-teal-700">
                  {activeDrillReport.code} · {drillTypeLabelFa(activeDrillReport.drillType)}
                </div>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  {activeDrillReport.title}
                </h3>
                <div className="text-xs text-slate-500 mt-0.5">
                  شرکت: {activeDrillReport.companyNameFa} · سناریو: {activeDrillReport.scenarioTitle}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveDrillReport(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs font-mono tabular-nums">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="font-sans text-[11px] text-emerald-800">امتیاز ارزیابی</div>
                <div className="text-xl font-black text-emerald-700 mt-0.5">
                  ٪{toPersianDigits(activeDrillReport.overallScorePct)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <div className="font-sans text-[11px] text-sky-800">زمان تخلیه</div>
                <div className="text-xl font-black text-sky-700 mt-0.5">
                  {toPersianDigits(activeDrillReport.evacuationTimeMin)} دقیقه
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-sans text-[11px] text-slate-600">شرکت‌کنندگان</div>
                <div className="text-xl font-black text-slate-900 mt-0.5">
                  {toPersianDigits(activeDrillReport.participantCount)} نفر
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-sans text-[11px] text-slate-600">تاریخ اجرا</div>
                <div className="text-sm font-black text-slate-900 mt-1.5">
                  {toPersianDigits(activeDrillReport.executedDate)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs text-center font-bold">
              <div
                className={`p-2 rounded-xl border ${
                  activeDrillReport.icsActivated
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                فرماندهی صحنه (ICS): {activeDrillReport.icsActivated ? 'فعال شد' : 'غیرفعال'}
              </div>
              <div
                className={`p-2 rounded-xl border ${
                  activeDrillReport.eccActivated
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                مرکز کنترل (ECC): {activeDrillReport.eccActivated ? 'فعال شد' : 'غیرفعال'}
              </div>
              <div
                className={`p-2 rounded-xl border ${
                  activeDrillReport.recoveryTested
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                فاز بازیابی (PSSR): {activeDrillReport.recoveryTested ? 'آزمون شد' : 'آزمون نشد'}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                <div className="font-black text-emerald-900">نقاط قوت ثبت‌شده در مانور:</div>
                <ul className="list-disc pr-4 space-y-1 text-emerald-950">
                  {activeDrillReport.strengths.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-1.5">
                <div className="font-black text-rose-900">نقاط ضعف و نواقص شناسایی‌شده:</div>
                <ul className="list-disc pr-4 space-y-1 text-rose-950">
                  {activeDrillReport.weaknesses.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs space-y-1.5">
              <div className="font-black text-amber-900">اقدامات اصلاحی مصوب (متصل به CAPA):</div>
              <ul className="list-disc pr-4 space-y-1 text-amber-950">
                {activeDrillReport.correctiveActions.map((act, idx) => (
                  <li key={idx}>{act}</li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">ارزیاب مانور: {activeDrillReport.evaluatorName}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const compId = activeDrillReport.companyId;
                    setActiveDrillReport(null);
                    openCompanyDrillDown(compId);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold"
                >
                  ورود به پرونده جامع شرکت
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDrillReport(null)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  بستن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
