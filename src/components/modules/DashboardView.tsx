// ============================================================================
// Executive Management & Macro OHS Schematic Visual Dashboard
// داشبورد مدیریتی و نمای کلان — تماماً نموداری، رنگی، شماتیک و عدد‌محور (بدون متن لیستی)
// ============================================================================

import React, { useMemo } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowUpLeft,
  CalendarCheck,
  CheckSquare,
  FileWarning,
  Flame,
  HardHat,
  HeartPulse,
  Landmark,
  ShieldAlert
} from 'lucide-react';
import { Company, UserProfile } from '../../types';
import { db } from '../../services/storage';
import { collectAllSourceDeficiencies, isCapaOverdue } from '../../services/capaEngine';
import { buildCountyDashboardSnapshot, loadCountyNotices } from '../../services/countyHealthEngine';
import {
  buildCompanySupervisionProfile,
  loadCommitteeSubmissions,
  loadInspectorInspections,
  loadInspectorTrainings
} from '../../services/countyPortalDataEngine';
import { computeExecutiveAnalytics } from '../../utils/executiveAnalytics';
import { formatPersianNumber, toPersianDigits } from '../../utils/persianDate';

interface DashboardViewProps {
  currentUser: UserProfile;
  currentCompany: Company;
  onNavigate: (moduleKey: string) => void;
  onQuickAction: (actionType: 'incident' | 'permit' | 'hazard' | 'clinic') => void;
  onDataChanged?: () => void;
}

// ----------------------------------------------------------------------------
// 1. Multi-Segment Donut Chart SVG (Job Fitness & CAPA)
// ----------------------------------------------------------------------------
const SchematicDonut: React.FC<{
  segments: { label: string; value: number; color: string }[];
  centerValue: string;
  centerLabel: string;
  size?: number;
  strokeWidth?: number;
}> = ({ segments, centerValue, centerLabel, size = 112, strokeWidth = 13 }) => {
  const total = Math.max(
    1,
    segments.reduce((sum, s) => sum + Math.max(0, s.value), 0)
  );
  const r = 42;
  const circ = 2 * Math.PI * r;
  let acc = 0;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90">
        <circle cx="54" cy="54" r={r} fill="none" stroke="#F1F5F9" strokeWidth={strokeWidth} />
        {segments.map((seg, idx) => {
          if (seg.value <= 0) return null;
          const len = (seg.value / total) * circ;
          const offset = -acc;
          acc += len;
          return (
            <circle
              key={idx}
              cx="54"
              cy="54"
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${Math.max(1.5, len - 1.2)} ${circ}`}
              strokeDashoffset={offset}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center font-mono tabular-nums leading-tight">
        <span className="text-lg font-black text-slate-900">{centerValue}</span>
        <span className="text-[10px] font-sans font-bold text-slate-500">{centerLabel}</span>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 3. Speedometer Semi-Circular Gauge SVG (Incidents FR / SR)
// ----------------------------------------------------------------------------
const SpeedArcGauge: React.FC<{
  code: string;
  titleFa: string;
  value: number;
  maxScale: number;
  zones: { to: number; color: string }[];
  accentHex: string;
}> = ({ code, titleFa, value, maxScale, zones, accentHex }) => {
  const clamped = Math.max(0, Math.min(value, maxScale));
  const ratio = maxScale > 0 ? clamped / maxScale : 0;
  const cx = 70;
  const cy = 62;
  const r = 44;

  const polar = (pct: number, rad = r) => {
    const angle = Math.PI * (1 - pct);
    return {
      x: cx + rad * Math.cos(angle),
      y: cy - rad * Math.sin(angle)
    };
  };

  const arcPath = (startPct: number, endPct: number) => {
    const p1 = polar(startPct);
    const p2 = polar(endPct);
    const largeArc = endPct - startPct > 0.5 ? 1 : 0;
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  };

  let prev = 0;
  const segs = zones.map(z => {
    const next = Math.min(1, z.to / maxScale);
    const d = arcPath(prev, next);
    prev = next;
    return { d, color: z.color };
  });

  const tip = polar(ratio, r - 9);
  const dot = polar(ratio, r);

  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 flex flex-col items-center">
      <div className="w-full flex items-center justify-between text-[10px] font-bold">
        <span className="text-slate-600 truncate">{titleFa}</span>
        <span className="font-mono text-slate-400">{code}</span>
      </div>
      <svg viewBox="0 0 140 74" className="w-full max-w-[136px] h-[72px] overflow-visible">
        <path d={arcPath(0, 1)} fill="none" stroke="#E2E8F0" strokeWidth="9" strokeLinecap="round" />
        {segs.map((s, idx) => (
          <path key={idx} d={s.d} fill="none" stroke={s.color} strokeWidth="9" />
        ))}
        <line
          x1={cx}
          y1={cy}
          x2={tip.x}
          y2={tip.y}
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="4" fill="#0F172A" />
        <circle cx={dot.x} cy={dot.y} r="4" fill={accentHex} stroke="#FFFFFF" strokeWidth="1.8" />
        <text
          x={cx}
          y={cy - 13}
          textAnchor="middle"
          className="font-mono font-black"
          style={{ fontSize: '16px', fill: accentHex, fontVariantNumeric: 'tabular-nums' }}
        >
          {toPersianDigits(value)}
        </text>
      </svg>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 4. Mini Radial Progress Ring SVG (Committee / PPE / Hard Jobs)
// ----------------------------------------------------------------------------
const MiniArcRing: React.FC<{
  pct: number;
  color: string;
  centerText: string;
  size?: number;
}> = ({ pct, color, centerText, size = 56 }) => {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = 22;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#E2E8F0" strokeWidth="5.5" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-mono tabular-nums text-[12px] font-black" style={{ color }}>
        {centerText}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// Helper: Read PPE Inventory & Low-Stock / Expired Records
// ----------------------------------------------------------------------------
interface PpeSummaryStats {
  totalItems: number;
  readyCount: number;
  lowStockCount: number;
  expiredCount: number;
  deliveredCount: number;
  itemsBar: { shortName: string; qty: number; maxQty: number; tone: 'good' | 'warn' | 'crit' }[];
}

function parsePersianOrLatinInt(str: string): number {
  const norm = str.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const m = norm.match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

function readCompanyPpeSummary(companyId: string): PpeSummaryStats {
  const fallback = [
    { title: 'کلاه‌خود ایمنی', meta: 'موجودی انبار: ۱۲۰ عدد', status: 'موجود و آماده تحویل' },
    { title: 'ایرماف NRR 30', meta: 'موجودی انبار: ۸۵ عدد', status: 'موجود و آماده تحویل' },
    { title: 'کفش نسوز S3', meta: 'موجودی انبار: ۲۴ جفت', status: 'نیاز به شارژ انبار' },
    { title: 'ماسک FFP3', meta: 'موجودی انبار: ۱۲ عدد', status: 'نیاز به شارژ انبار' },
    { title: 'دستکش ضدبرش', meta: 'موجودی انبار: ۶ جفت', status: 'منقضی / مستهلک' }
  ];

  let list = fallback;
  try {
    const raw = window.localStorage.getItem(`iohse_other_records_${companyId}_mod-ppe`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        list = parsed;
      }
    }
  } catch {
    // fallback
  }

  let readyCount = 0;
  let lowStockCount = 0;
  let expiredCount = 0;
  let deliveredCount = 0;

  const itemsBar = list.slice(0, 4).map((item: any) => {
    const st = String(item.status || '');
    const qty = parsePersianOrLatinInt(String(item.meta || ''));
    let tone: 'good' | 'warn' | 'crit' = 'good';
    if (st.includes('منقضی') || st.includes('مستهلک')) {
      tone = 'crit';
    } else if (st.includes('شارژ') || st.includes('کمبود') || (qty > 0 && qty < 30)) {
      tone = 'warn';
    }
    return {
      shortName: String(item.title || 'تجهیز').split(' ').slice(0, 2).join(' '),
      qty: qty || 15,
      maxQty: 120,
      tone
    };
  });

  list.forEach((item: any) => {
    const st = String(item.status || '');
    if (st.includes('منقضی') || st.includes('مستهلک')) expiredCount += 1;
    else if (st.includes('شارژ') || st.includes('نیاز')) lowStockCount += 1;
    else if (st.includes('تحویل')) deliveredCount += 1;
    else readyCount += 1;
  });

  return {
    totalItems: list.length,
    readyCount,
    lowStockCount,
    expiredCount,
    deliveredCount,
    itemsBar
  };
}

// ----------------------------------------------------------------------------
// Outcome Colors Palette (10 Distinct Vibrant Colors for Occupational Medicine)
// ----------------------------------------------------------------------------
const OUTCOME_COLORS = [
  '#E11D48', // فشار خون
  '#F97316', // دیابت
  '#7C3AED', // اعتیاد
  '#0284C7', // شنوایی‌سنجی
  '#0D9488', // بینایی‌سنجی
  '#BE123C', // سرطان
  '#D97706', // چاقی
  '#9333EA', // بیماری‌های خاص
  '#2563EB', // اسکلتی-عضلانی
  '#059669'  // اسپیرومتری
];

const EXAM_TYPE_COLORS = ['#0D9488', '#0284C7', '#6366F1', '#D97706', '#EC4899'];

// ----------------------------------------------------------------------------
// MAIN EXECUTIVE SCHEMATIC DASHBOARD
// ----------------------------------------------------------------------------
export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  currentCompany,
  onNavigate,
  onQuickAction
}) => {
  const analytics = useMemo(
    () => computeExecutiveAnalytics(currentCompany.id),
    [currentCompany.id, currentUser.id]
  );

  // Full Company Supervision Profile (9 Harmful Factors + 10 Medical Outcomes + Exam Types + Referrals)
  const supervisionProfile = useMemo(() => {
    const snapshot = buildCountyDashboardSnapshot('quarterly', 'پاییز ۱۴۰۵');
    const matchedEnterprise =
      snapshot.enterprises.find(e => e.id === currentCompany.id) || snapshot.enterprises[0];
    return buildCompanySupervisionProfile(matchedEnterprise);
  }, [currentCompany.id]);

  // Live Deficiencies & CAPAs (Exact 46 deficiencies / 20 CAPAs)
  const capaStats = useMemo(() => {
    const allCapas = db.getCAPAs();
    const { all: allDeficiencies } = collectAllSourceDeficiencies(currentUser, allCapas);
    const linkedDefs = allDeficiencies.filter(d => d.existingCapaIds.length > 0).length;
    const unlinkedDefs = allDeficiencies.length - linkedDefs;
    const closed = allCapas.filter(c => c.status === 'closed').length;
    const overdue = allCapas.filter(c => isCapaOverdue(c)).length;
    const inProgress = Math.max(0, allCapas.length - closed - overdue);
    const coveragePct = Math.round((linkedDefs / Math.max(1, allDeficiencies.length)) * 100);
    return {
      totalDeficiencies: allDeficiencies.length,
      totalCapas: allCapas.length,
      linkedDefs,
      unlinkedDefs,
      closed,
      inProgress,
      overdue,
      coveragePct
    };
  }, [currentCompany.id, currentUser]);

  // Live Risks (5x5 Matrix Heatmap + FMEA Critical/High)
  const riskStats = useMemo(() => {
    const risks = db.getRisks();
    const fmeas = db.getFmeaAssessments();
    const fmeaRows = fmeas.flatMap(a => a.rows);
    const openFmeaRows = fmeaRows.filter(
      r => r.actionStatus !== 'verified_closed' && r.actionStatus !== 'cancelled'
    );

    // 5x5 matrix grid [severity 5..1][likelihood 1..5]
    const grid: number[][] = Array.from({ length: 5 }, () => Array(5).fill(0));
    risks.forEach(r => {
      const s = Math.max(1, Math.min(5, Math.round(r.initialSeverity || 3)));
      const l = Math.max(1, Math.min(5, Math.round(r.initialProbability || 3)));
      grid[5 - s][l - 1] += 1;
    });
    // Also map open FMEA rows onto 5x5 scale (S/2, O/2)
    openFmeaRows.forEach(row => {
      const s = Math.max(1, Math.min(5, Math.ceil((row.initialSeverity || 6) / 2)));
      const l = Math.max(1, Math.min(5, Math.ceil((row.initialOccurrence || 4) / 2)));
      grid[5 - s][l - 1] += 1;
    });

    const critical =
      risks.filter(r => r.initialRiskLevel === 'critical').length +
      openFmeaRows.filter(r => r.initialRiskLevelKey === 'critical' || (r.initialSeverity ?? 0) >= 9).length;
    const high =
      risks.filter(r => r.initialRiskLevel === 'high').length +
      openFmeaRows.filter(r => r.initialRiskLevelKey === 'high' && (r.initialSeverity ?? 0) < 9).length;
    const medium =
      risks.filter(r => r.initialRiskLevel === 'medium').length +
      openFmeaRows.filter(r => r.initialRiskLevelKey === 'medium').length;
    const low =
      risks.filter(r => r.initialRiskLevel === 'low').length +
      openFmeaRows.filter(r => r.initialRiskLevelKey === 'low').length;

    return {
      grid,
      total: critical + high + medium + low,
      critical,
      high,
      medium,
      low,
      fmeaOpenCount: openFmeaRows.length
    };
  }, [currentCompany.id]);

  // Live Committee Stats
  const committeeStats = useMemo(() => {
    const meetings = db.getCommitteeMeetings(currentCompany.id);
    const resolutions = db.getAllCommitteeResolutions();
    const completed = resolutions.filter(r => r.followupStatus === 'completed').length;
    const overdue = resolutions.filter(r => r.followupStatus === 'overdue').length;
    const open = Math.max(0, resolutions.length - completed - overdue);
    const pct = Math.round((completed / Math.max(1, resolutions.length)) * 100);
    const sentToHealth = loadCommitteeSubmissions().filter(
      s => s.companyId === currentCompany.id
    ).length;
    return {
      meetingsCount: meetings.length || supervisionProfile.committee.meetingsHeld,
      totalRes: resolutions.length || supervisionProfile.committee.resolutionsTotal,
      completed: resolutions.length > 0 ? completed : supervisionProfile.committee.resolutionsImplemented,
      open,
      overdue,
      pct: resolutions.length > 0 ? pct : Math.round((supervisionProfile.committee.resolutionsImplemented / Math.max(1, supervisionProfile.committee.resolutionsTotal)) * 100),
      sentToHealth
    };
  }, [currentCompany.id, supervisionProfile.committee]);

  // Live PTW Permits Stats
  const ptwStats = useMemo(() => {
    const permits = db.getPermits();
    const active = permits.filter(p => p.status === 'active').length;
    const pending = permits.filter(p => p.status === 'pending_approval').length;
    const suspended = permits.filter(p => p.status === 'suspended').length;
    const closed = permits.filter(p => p.status === 'closed').length;
    return {
      total: permits.length,
      active,
      pending,
      suspended,
      closed
    };
  }, [currentCompany.id]);

  // Live Hard & Hazardous Jobs Stats
  const hardJobsStats = useMemo(() => {
    const liveHard = db.getHardJobs();
    if (liveHard.length > 0) {
      const totalPersonnel = liveHard.reduce((s, h) => s + (h.exposedWorkersCount || 0), 0);
      const approved = liveHard.filter(h => h.preliminaryCommitteeStatus === 'approved').length;
      const pending = liveHard.filter(h => h.preliminaryCommitteeStatus === 'pending').length;
      const groupA = liveHard.filter(h => h.classificationGroup === 'group_a').length;
      const groupB = liveHard.length - groupA;
      return {
        dossiers: liveHard.length,
        totalPersonnel,
        approved,
        pending,
        groupA,
        groupB
      };
    }
    return {
      dossiers: supervisionProfile.hardJobs.items.length,
      totalPersonnel: supervisionProfile.hardJobs.totalPersonnel,
      approved: supervisionProfile.hardJobs.items.filter(i => i.approvalStatusFa === 'تأییدشده کمیته').length,
      pending: supervisionProfile.hardJobs.items.filter(i => i.approvalStatusFa !== 'تأییدشده کمیته').length,
      groupA: Math.max(1, supervisionProfile.hardJobs.items.length - 1),
      groupB: 1
    };
  }, [currentCompany.id, supervisionProfile.hardJobs]);

  // Live PPE Inventory Stats
  const ppeStats = useMemo(() => readCompanyPpeSummary(currentCompany.id), [currentCompany.id]);

  // Live Health Center Notices & Interactions Stats
  const healthCenterStats = useMemo(() => {
    const notices = loadCountyNotices().filter(n => n.companyId === currentCompany.id);
    const inspections = loadInspectorInspections().filter(i => i.companyId === currentCompany.id);
    const trainings = loadInspectorTrainings().filter(t => t.companyId === currentCompany.id);
    const criticalActive = notices.filter(
      n => n.capaStatus !== 'verified_closed' && (n.severity === 'urgent_order' || n.severity === 'warning')
    ).length;
    const awaitingReply = notices.filter(
      n => n.capaStatus !== 'verified_closed' && !n.companyResponse
    ).length;
    const resolved = notices.filter(n => n.capaStatus === 'verified_closed').length;
    return {
      totalNotices: notices.length,
      criticalActive,
      awaitingReply,
      resolved,
      inspectionsCount: inspections.length,
      trainingsCount: trainings.length
    };
  }, [currentCompany.id]);

  // Medical Referral Grouping by Specialty (Numbers Only — Zero PII, Zero Lists)
  const referralGroups = useMemo(() => {
    const map = new Map<string, { label: string; count: number; highUrgency: number }>();
    supervisionProfile.occupationalMedicine.referrals.forEach(ref => {
      const key = ref.specialtyFa.split('(')[0].trim();
      const existing = map.get(key) || { label: key, count: 0, highUrgency: 0 };
      existing.count += 1;
      if (ref.urgency === 'high') existing.highUrgency += 1;
      map.set(key, existing);
    });
    return Array.from(map.values());
  }, [supervisionProfile.occupationalMedicine.referrals]);

  // Derived Totals for Charts
  const med = supervisionProfile.occupationalMedicine;
  const maxOutcomeCount = Math.max(1, ...med.outcomes.map(o => o.count));
  const totalExamTypes = Math.max(1, med.examTypes.reduce((s, e) => s + e.count, 0));
  const fitnessTotal = Math.max(1, med.fitCount + med.conditionalCount + med.unfitCount);

  const factors = supervisionProfile.harmfulFactors;
  const maxFactorDone = Math.max(1, ...factors.map(f => f.totalDone));
  const factorActionsDone = factors.filter(f => f.correctiveActionStatus === 'completed').length;
  const factorActionsInProgress = factors.filter(
    f => f.correctiveActionStatus === 'in_progress' || f.correctiveActionStatus === 'planned'
  ).length;

  const frHex =
    analytics.incidentMetrics.evaluation.frTone === 'good'
      ? '#059669'
      : analytics.incidentMetrics.evaluation.frTone === 'warning'
      ? '#D97706'
      : '#E11D48';
  const srHex =
    analytics.incidentMetrics.evaluation.srTone === 'good' ? '#0D9488' : '#E11D48';

  const incidentsList = db.getIncidents();
  const nearMissCount = incidentsList.filter(i => i.type === 'near_miss' || i.type === 'unsafe_condition').length;

  const maxPtwBar = Math.max(1, ptwStats.active, ptwStats.pending, ptwStats.suspended, ptwStats.closed);

  return (
    <div className="space-y-4">
      {/* ==================================================================== */}
      {/* 1. EXECUTIVE COMMAND HERO STRIP (COMPACT NUMERIC PULSE)              */}
      {/* ==================================================================== */}
      <div className="rounded-2xl overflow-hidden border border-slate-800 bg-gradient-to-l from-[#0F172A] via-[#132238] to-[#0F172A] text-white">
        <div
          className="h-1.5 w-full"
          style={{
            background:
              'linear-gradient(90deg, #10B981 0%, #06B6D4 25%, #6366F1 55%, #F59E0B 80%, #E11D48 100%)'
          }}
        />
        <div className="px-5 py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-teal-300 flex flex-wrap items-center gap-x-2">
                <span>{currentCompany.nameFa}</span>
                <span className="text-slate-600" aria-hidden="true">|</span>
                <span className="font-mono tabular-nums text-sky-300">
                  {formatPersianNumber(analytics.kpis.safeHoursWithoutLTI)} نفر-ساعت ایمن
                </span>
                <span className="text-slate-600" aria-hidden="true">|</span>
                <span className="font-mono tabular-nums text-emerald-300">
                  {toPersianDigits(med.totalFilesCompleted)} پرونده سلامت
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-white mt-0.5 truncate">
                داشبورد مدیریتی و نمای کلان OHS
              </h1>
            </div>
          </div>

          {/* 5 Instant Color-Coded Numeric Counters */}
          <div className="grid grid-cols-5 gap-2 shrink-0">
            {[
              {
                label: 'غیرمجاز عوامل',
                val: supervisionProfile.totalNonPermittedMeasurements,
                color: '#FB7185',
                target: 'mod-oh'
              },
              {
                label: 'ارجاع طب کار',
                val: med.unfitCount,
                color: '#FBBF24',
                target: 'mod-ohm'
              },
              {
                label: 'CAPA / نقص',
                val: `${capaStats.totalCapas}/${capaStats.totalDeficiencies}`,
                color: '#38BDF8',
                target: 'mod-capa'
              },
              {
                label: 'ریسک بحرانی',
                val: riskStats.critical,
                color: '#F43F5E',
                target: 'mod-risk'
              },
              {
                label: 'اخطار بهداشت',
                val: healthCenterStats.awaitingReply,
                color: '#34D399',
                target: 'mod-health-center'
              }
            ].map(item => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.target)}
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-center transition-colors cursor-pointer"
              >
                <div
                  className="text-sm sm:text-base font-mono tabular-nums font-black leading-tight"
                  style={{ color: item.color }}
                >
                  {toPersianDigits(item.val)}
                </div>
                <div className="text-[9px] text-slate-300 truncate mt-0.5">{item.label}</div>
              </button>
            ))}
          </div>

          {/* Primary Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onQuickAction('incident')}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              <span>ثبت حادثه</span>
            </button>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. ROW 1: OCCUPATIONAL MEDICINE (7) + 9 HARMFUL FACTORS (5)          */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* PANEL A: طب کار — خروجی‌ها، تناسب شغلی، انواع معاینه و ارجاعات (کاملاً نموداری) */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
          <div
            className="h-1.5 w-full"
            style={{ background: 'linear-gradient(90deg, #7C3AED 0%, #0EA5E9 50%, #10B981 100%)' }}
          />
          <div className="p-4 space-y-4 flex-1 flex flex-col justify-between">
            {/* Header + Top Numbers */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-violet-600 shrink-0" />
                <h2 className="text-sm font-black text-slate-900">
                  طب کار، تناسب شغلی و خروجی‌های سلامت
                </h2>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums">
                <span className="text-slate-600">
                  پرونده: <strong className="text-violet-700 text-xs">{toPersianDigits(med.totalFilesCompleted)}</strong>
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-slate-600">
                  پوشش: <strong className="text-emerald-700 text-xs">٪{toPersianDigits(med.coveragePct)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('mod-ohm')}
                  className="text-violet-700 hover:text-violet-900 font-sans font-bold inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>ورود</span>
                  <ArrowUpLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Sub-grid: Fitness Donut (Left) + Exam Types & Referral Numbers (Right) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
              {/* Fitness Donut Chart */}
              <div className="md:col-span-6 rounded-xl bg-slate-50/90 border border-slate-200/80 p-3 flex items-center gap-3.5">
                <SchematicDonut
                  size={104}
                  strokeWidth={13}
                  centerValue={toPersianDigits(med.totalFilesCompleted)}
                  centerLabel="پرونده"
                  segments={[
                    { label: 'مناسب', value: med.fitCount, color: '#10B981' },
                    { label: 'مشروط', value: med.conditionalCount, color: '#F59E0B' },
                    { label: 'نامناسب', value: med.unfitCount, color: '#E11D48' }
                  ]}
                />
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="text-[11px] font-black text-slate-700">تناسب شغل با شرایط بدنی</div>
                  {[
                    {
                      label: 'مناسب با شغل',
                      val: med.fitCount,
                      pct: Math.round((med.fitCount / fitnessTotal) * 100),
                      color: '#10B981',
                      textCls: 'text-emerald-700'
                    },
                    {
                      label: 'مناسب مشروط',
                      val: med.conditionalCount,
                      pct: Math.round((med.conditionalCount / fitnessTotal) * 100),
                      color: '#F59E0B',
                      textCls: 'text-amber-700'
                    },
                    {
                      label: 'نامناسب / ارجاع',
                      val: med.unfitCount,
                      pct: Math.round((med.unfitCount / fitnessTotal) * 100),
                      color: '#E11D48',
                      textCls: 'text-rose-700'
                    }
                  ].map(row => (
                    <div key={row.label} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-700 flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: row.color }} />
                          <span>{row.label}</span>
                        </span>
                        <span className={`font-mono tabular-nums font-black ${row.textCls}`}>
                          {toPersianDigits(row.val)} ({toPersianDigits(row.pct)}٪)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-white rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.max(4, row.pct)}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Exam Types Stacked Bar + Referral Specialty Counts */}
              <div className="md:col-span-6 space-y-3">
                {/* Exam Types Segmented Bar */}
                <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-black text-slate-700">نوع طب کار انجام‌شده</span>
                    <span className="font-mono tabular-nums font-bold text-slate-500">
                      {toPersianDigits(med.examTypes.length)} نوع
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-lg overflow-hidden flex gap-0.5 bg-white p-0.5 border border-slate-200">
                    {med.examTypes.map((et, idx) => {
                      const wPct = Math.max(4, (et.count / totalExamTypes) * 100);
                      return (
                        <div
                          key={et.labelFa}
                          className="h-full rounded-sm"
                          style={{
                            width: `${wPct}%`,
                            backgroundColor: EXAM_TYPE_COLORS[idx % EXAM_TYPE_COLORS.length]
                          }}
                          title={`${et.labelFa}: ${et.count}`}
                        />
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-2 gap-y-1 text-[10px]">
                    {med.examTypes.map((et, idx) => (
                      <div key={et.labelFa} className="flex items-center justify-between gap-1 min-w-0">
                        <span className="flex items-center gap-1 text-slate-600 truncate">
                          <span
                            className="w-2 h-2 rounded-sm shrink-0"
                            style={{ backgroundColor: EXAM_TYPE_COLORS[idx % EXAM_TYPE_COLORS.length] }}
                          />
                          <span className="truncate">{et.labelFa.replace('معاینات ', '')}</span>
                        </span>
                        <span className="font-mono tabular-nums font-black text-slate-900 shrink-0">
                          {toPersianDigits(et.count)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Referrals Summary Blocks (Zero PII, Pure Visual Counts) */}
                <div className="rounded-xl bg-rose-50/60 border border-rose-200/80 p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-black text-rose-800">نیازمند ارجاع تخصصی</span>
                    <span className="font-mono tabular-nums font-black text-rose-700">
                      {toPersianDigits(med.referrals.length)} مورد فعال
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                    {referralGroups.slice(0, 5).map(rg => (
                      <div
                        key={rg.label}
                        className="rounded-lg bg-white border border-rose-200/70 px-1.5 py-1.5 text-center"
                      >
                        <div className="text-sm font-mono tabular-nums font-black text-rose-700 leading-none">
                          {toPersianDigits(rg.count)}
                        </div>
                        <div className="text-[9px] font-bold text-slate-600 truncate mt-1" title={rg.label}>
                          {rg.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Vertical Colorful Column Chart for ALL 10 Medical Outcomes */}
            <div className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-black text-slate-800">
                  نمودار ستونی تمام خروجی‌های طب کار (تعداد موارد شناسایی‌شده)
                </span>
                <span className="font-mono tabular-nums text-slate-500">
                  {toPersianDigits(med.outcomes.length)} شاخص بالینی
                </span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 items-end pt-2" style={{ minHeight: '132px' }}>
                {med.outcomes.map((o, idx) => {
                  const colColor = OUTCOME_COLORS[idx % OUTCOME_COLORS.length];
                  const barHeightPct = Math.max(12, Math.round((o.count / maxOutcomeCount) * 100));
                  return (
                    <div
                      key={o.key}
                      className="flex flex-col items-center justify-end gap-1 h-full"
                      title={`${o.labelFa}: ${o.count} نفر (${o.pctOfExamined}٪)`}
                    >
                      <span
                        className="text-[11px] font-mono tabular-nums font-black leading-none"
                        style={{ color: colColor }}
                      >
                        {toPersianDigits(o.count)}
                      </span>
                      <div className="w-full h-20 flex items-end justify-center px-1">
                        <div
                          className="w-full max-w-[26px] rounded-t-md transition-all"
                          style={{
                            height: `${barHeightPct}%`,
                            backgroundColor: colColor
                          }}
                        />
                      </div>
                      <span className="text-[9px] font-bold text-slate-700 text-center leading-tight line-clamp-2 min-h-[24px]">
                        {o.labelFa
                          .replace('اختلال ', '')
                          .replace('بیماری‌های ', '')
                          .replace('بیماری ', '')
                          .replace('غربالگری ', '')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* PANEL B: 9 عوامل زیان‌آور شغلی — نمودار میله‌ای پشته‌ای مجاز/غیرمجاز + اقدام اصلاحی */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
          <div
            className="h-1.5 w-full"
            style={{ background: 'linear-gradient(90deg, #10B981 0%, #F59E0B 55%, #E11D48 100%)' }}
          />
          <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-600 shrink-0" />
                <h2 className="text-sm font-black text-slate-900">
                  عوامل زیان‌آور محیط کار (۹ محور)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('mod-oh')}
                className="text-[11px] text-teal-700 hover:text-teal-900 font-bold inline-flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
              >
                <span>جزئیات</span>
                <ArrowUpLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 4 Color Numeric Summary Counters */}
            <div className="grid grid-cols-4 gap-2 font-mono tabular-nums text-center">
              <div className="rounded-xl bg-slate-50 border border-slate-200 py-1.5 px-1">
                <div className="text-base font-black text-slate-900">
                  {toPersianDigits(supervisionProfile.totalMeasurementsDone)}
                </div>
                <div className="text-[9px] font-sans font-bold text-slate-500">انجام‌شده</div>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 py-1.5 px-1">
                <div className="text-base font-black text-emerald-700">
                  {toPersianDigits(supervisionProfile.totalPermittedMeasurements)}
                </div>
                <div className="text-[9px] font-sans font-bold text-emerald-700">مجاز</div>
              </div>
              <div className="rounded-xl bg-rose-50 border border-rose-200 py-1.5 px-1">
                <div className="text-base font-black text-rose-700">
                  {toPersianDigits(supervisionProfile.totalNonPermittedMeasurements)}
                </div>
                <div className="text-[9px] font-sans font-bold text-rose-700">غیرمجاز</div>
              </div>
              <div className="rounded-xl bg-sky-50 border border-sky-200 py-1.5 px-1">
                <div className="text-base font-black text-sky-700">
                  {toPersianDigits(factorActionsDone + factorActionsInProgress)}
                </div>
                <div className="text-[9px] font-sans font-bold text-sky-700">اقدام اصلاحی</div>
              </div>
            </div>

            {/* 9-Factor Stacked Bar Chart */}
            <div className="space-y-2 flex-1 flex flex-col justify-center">
              {factors.map(f => {
                const permPct = (f.permittedCount / maxFactorDone) * 100;
                const nonPct = (f.nonPermittedCount / maxFactorDone) * 100;
                const actionColor =
                  f.correctiveActionStatus === 'completed'
                    ? 'text-emerald-700'
                    : f.correctiveActionStatus === 'in_progress'
                    ? 'text-sky-700'
                    : f.correctiveActionStatus === 'planned'
                    ? 'text-amber-700'
                    : 'text-slate-400';
                const actionLabel =
                  f.correctiveActionStatus === 'completed'
                    ? 'اصلاح‌شده'
                    : f.correctiveActionStatus === 'in_progress'
                    ? 'در حال اصلاح'
                    : f.correctiveActionStatus === 'planned'
                    ? 'برنامه‌ریزی'
                    : '—';

                return (
                  <div key={f.factorKey} className="grid grid-cols-12 items-center gap-2 text-[11px]">
                    <div className="col-span-4 font-bold text-slate-800 truncate" title={f.labelFa}>
                      {f.labelFa}
                    </div>
                    <div className="col-span-4">
                      <div className="h-3.5 w-full bg-slate-100 rounded-md overflow-hidden flex">
                        <div
                          className="h-full bg-emerald-500"
                          style={{ width: `${permPct}%` }}
                          title={`مجاز: ${f.permittedCount}`}
                        />
                        {f.nonPermittedCount > 0 && (
                          <div
                            className="h-full bg-rose-500"
                            style={{ width: `${Math.max(4, nonPct)}%` }}
                            title={`غیرمجاز: ${f.nonPermittedCount}`}
                          />
                        )}
                      </div>
                    </div>
                    <div className="col-span-2 font-mono tabular-nums text-[10px] flex items-center justify-end gap-1 whitespace-nowrap">
                      <span className="font-black text-emerald-700">{toPersianDigits(f.permittedCount)}</span>
                      <span className="text-slate-300">/</span>
                      <span className={`font-black ${f.nonPermittedCount > 0 ? 'text-rose-700' : 'text-slate-400'}`}>
                        {toPersianDigits(f.nonPermittedCount)}
                      </span>
                    </div>
                    <div className={`col-span-2 text-[9px] font-black text-left truncate ${actionColor}`}>
                      {actionLabel}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Compact Legend */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> مجاز
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-rose-700">
                  <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> غیرمجاز
                </span>
              </div>
              <span className="font-mono tabular-nums font-bold text-sky-700">
                {toPersianDigits(factorActionsDone)} اصلاح قطعی · {toPersianDigits(factorActionsInProgress)} در جریان
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 3. ROW 2: INCIDENTS (4) + DEFECTS & CAPA (4) + 5x5 RISK HEATMAP (4)  */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* PANEL C: حوادث و ضرایب ایمنی */}
        <div
          onClick={() => onNavigate('mod-inc')}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && onNavigate('mod-inc')}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 overflow-hidden transition-colors cursor-pointer flex flex-col justify-between"
        >
          <div
            className="h-1.5 w-full"
            style={{ background: 'linear-gradient(90deg, #6366F1 0%, #0EA5E9 55%, #E11D48 100%)' }}
          />
          <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 text-indigo-600 shrink-0" />
                <h2 className="text-sm font-black text-slate-900">حوادث و شاخص‌های ایمنی</h2>
              </div>
              <span className="font-mono tabular-nums text-[11px] font-black text-indigo-700">
                FSI: {toPersianDigits(analytics.incidentMetrics.fsi)}
              </span>
            </div>

            {/* Dual Speedometer Arc Gauges */}
            <div className="grid grid-cols-2 gap-2.5">
              <SpeedArcGauge
                code="FR"
                titleFa="ضریب تکرار"
                value={analytics.incidentMetrics.frIlo}
                maxScale={25}
                zones={[
                  { to: 5, color: '#10B981' },
                  { to: 12, color: '#F59E0B' },
                  { to: 25, color: '#E11D48' }
                ]}
                accentHex={frHex}
              />
              <SpeedArcGauge
                code="SR"
                titleFa="ضریب شدت"
                value={analytics.incidentMetrics.srIlo}
                maxScale={350}
                zones={[
                  { to: 100, color: '#0D9488' },
                  { to: 220, color: '#F59E0B' },
                  { to: 350, color: '#E11D48' }
                ]}
                accentHex={srHex}
              />
            </div>

            {/* 4 Color-Coded Numeric Tiles */}
            <div className="grid grid-cols-4 gap-1.5 font-mono tabular-nums text-center">
              <div className="rounded-xl bg-indigo-50 border border-indigo-200/70 py-2 px-1">
                <div className="text-base font-black text-indigo-700">
                  {toPersianDigits(analytics.incidentMetrics.totalIncidents)}
                </div>
                <div className="text-[9px] font-sans font-bold text-slate-600">کل حوادث</div>
              </div>
              <div className="rounded-xl bg-rose-50 border border-rose-200/70 py-2 px-1">
                <div className="text-base font-black text-rose-700">
                  {toPersianDigits(analytics.incidentMetrics.qualifyingLtiCount)}
                </div>
                <div className="text-[9px] font-sans font-bold text-rose-700">ناتوان‌کننده</div>
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200/70 py-2 px-1">
                <div className="text-base font-black text-amber-700">
                  {toPersianDigits(nearMissCount)}
                </div>
                <div className="text-[9px] font-sans font-bold text-amber-800">شبه‌حادثه</div>
              </div>
              <div className="rounded-xl bg-slate-100 border border-slate-200 py-2 px-1">
                <div className="text-base font-black text-slate-900">
                  {toPersianDigits(analytics.incidentMetrics.totalDaysLost)}
                </div>
                <div className="text-[9px] font-sans font-bold text-slate-600">روز تلف‌شده</div>
              </div>
            </div>
          </div>
        </div>

        {/* PANEL D: نواقص سیستم و اقدامات اصلاحی CAPA (46 نقص / 20 CAPA) */}
        <div
          onClick={() => onNavigate('mod-capa')}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && onNavigate('mod-capa')}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 hover:border-sky-300 overflow-hidden transition-colors cursor-pointer flex flex-col justify-between"
        >
          <div
            className="h-1.5 w-full"
            style={{ background: 'linear-gradient(90deg, #0284C7 0%, #10B981 55%, #F59E0B 100%)' }}
          />
          <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-sky-600 shrink-0" />
                <h2 className="text-sm font-black text-slate-900">نواقص و اقدامات اصلاحی (CAPA)</h2>
              </div>
              <span className="font-mono tabular-nums text-[11px] font-black text-sky-700">
                ٪{toPersianDigits(capaStats.coveragePct)} پوشش
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <SchematicDonut
                size={108}
                strokeWidth={13}
                centerValue={`${toPersianDigits(capaStats.totalCapas)}/${toPersianDigits(capaStats.totalDeficiencies)}`}
                centerLabel="CAPA از نقص"
                segments={[
                  { label: 'بسته اثربخش', value: capaStats.closed, color: '#10B981' },
                  { label: 'در جریان', value: capaStats.inProgress, color: '#0284C7' },
                  { label: 'تأخیردار', value: capaStats.overdue, color: '#E11D48' },
                  { label: 'بدون CAPA', value: capaStats.unlinkedDefs, color: '#CBD5E1' }
                ]}
              />

              <div className="flex-1 space-y-2 text-[11px]">
                {[
                  { label: 'بسته و اثربخش', val: capaStats.closed, color: '#10B981', cls: 'text-emerald-700' },
                  { label: 'در حال اجرا / بررسی', val: capaStats.inProgress, color: '#0284C7', cls: 'text-sky-700' },
                  { label: 'تأخیردار (معوق)', val: capaStats.overdue, color: '#E11D48', cls: 'text-rose-700' },
                  { label: 'نقص بدون CAPA', val: capaStats.unlinkedDefs, color: '#94A3B8', cls: 'text-slate-600' }
                ].map(item => (
                  <div key={item.label} className="space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-700 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
                        <span>{item.label}</span>
                      </span>
                      <span className={`font-mono tabular-nums font-black ${item.cls}`}>
                        {toPersianDigits(item.val)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(item.val > 0 ? 6 : 0, Math.round((item.val / Math.max(1, capaStats.totalDeficiencies)) * 100))}%`,
                          backgroundColor: item.color
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-slate-600">
                کل نواقص: <strong className="text-slate-900">{toPersianDigits(capaStats.totalDeficiencies)}</strong>
              </span>
              <span className="text-emerald-700 font-bold">
                CAPA ثبت‌شده: {toPersianDigits(capaStats.totalCapas)}
              </span>
            </div>
          </div>
        </div>

        {/* PANEL E: ریسک‌های خطرناک شرکت — ماتریس حرارتی شماتیک ۵×۵ + FMEA */}
        <div
          onClick={() => onNavigate('mod-risk')}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && onNavigate('mod-risk')}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 overflow-hidden transition-colors cursor-pointer flex flex-col justify-between"
        >
          <div
            className="h-1.5 w-full"
            style={{ background: 'linear-gradient(90deg, #E11D48 0%, #F97316 50%, #F59E0B 100%)' }}
          />
          <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                <h2 className="text-sm font-black text-slate-900">ریسک‌های خطرناک (۵×۵ و FMEA)</h2>
              </div>
              <span className="font-mono tabular-nums text-[11px] font-black text-rose-700">
                {toPersianDigits(riskStats.critical)} بحرانی
              </span>
            </div>

            {/* 5x5 Color Schematic Heatmap + Tier Numbers */}
            <div className="flex items-center gap-3.5">
              {/* 5x5 Matrix */}
              <div className="shrink-0">
                <div className="grid grid-cols-5 gap-1">
                  {riskStats.grid.map((rowArr, rIdx) => {
                    const sev = 5 - rIdx;
                    return rowArr.map((cnt, cIdx) => {
                      const lik = cIdx + 1;
                      const score = sev * lik;
                      const bgHex =
                        score >= 15
                          ? '#E11D48'
                          : score >= 10
                          ? '#F97316'
                          : score >= 5
                          ? '#FBBF24'
                          : '#10B981';
                      return (
                        <div
                          key={`${rIdx}-${cIdx}`}
                          className="w-6 h-6 rounded flex items-center justify-center font-mono tabular-nums text-[10px] font-black transition-transform"
                          style={{
                            backgroundColor: cnt > 0 ? bgHex : `${bgHex}26`,
                            color: cnt > 0 ? '#FFFFFF' : '#64748B'
                          }}
                          title={`شدت ${sev} × احتمال ${lik} = ${score} | تعداد: ${cnt}`}
                        >
                          {cnt > 0 ? toPersianDigits(cnt) : ''}
                        </div>
                      );
                    });
                  })}
                </div>
                <div className="flex items-center justify-between text-[9px] text-slate-400 mt-1 px-0.5">
                  <span>احتمال ۱</span>
                  <span>شدت × احتمال</span>
                  <span>۵</span>
                </div>
              </div>

              {/* 4 Risk Level Numeric Bars */}
              <div className="flex-1 space-y-2 text-[11px]">
                {[
                  { label: 'بحرانی', val: riskStats.critical, color: '#E11D48', cls: 'text-rose-700' },
                  { label: 'بالا', val: riskStats.high, color: '#F97316', cls: 'text-orange-700' },
                  { label: 'متوسط', val: riskStats.medium, color: '#F59E0B', cls: 'text-amber-700' },
                  { label: 'پایین', val: riskStats.low, color: '#10B981', cls: 'text-emerald-700' }
                ].map(r => (
                  <div key={r.label} className="space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-700">{r.label}</span>
                      <span className={`font-mono tabular-nums font-black ${r.cls}`}>
                        {toPersianDigits(r.val)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(r.val > 0 ? 10 : 0, Math.round((r.val / Math.max(1, riskStats.total)) * 100))}%`,
                          backgroundColor: r.color
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-slate-600">
                کل ریسک‌ها: <strong className="text-slate-900">{toPersianDigits(riskStats.total)}</strong>
              </span>
              <span className="text-rose-700 font-bold">
                FMEA باز: {toPersianDigits(riskStats.fmeaOpenCount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 4. ROW 3: 5 DIVERSE SCHEMATIC MICRO-VISUAL PANELS                    */}
      {/*    کمیته حفاظت فنی · مجوزهای PTW · مشاغل سخت · اتمام PPE · مرکز بهداشت */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5 items-stretch">
        {/* CARD 1: کمیته حفاظت فنی و بهداشت کار */}
        <button
          type="button"
          onClick={() => onNavigate('mod-com')}
          className="text-right bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 overflow-hidden transition-colors cursor-pointer flex flex-col justify-between"
        >
          <div className="h-1.5 w-full bg-gradient-to-l from-indigo-600 to-violet-500" />
          <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 truncate">
                <CalendarCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="truncate">کمیته حفاظت فنی</span>
              </span>
              <ArrowUpLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>

            <div className="flex items-center justify-between gap-2">
              <MiniArcRing
                pct={committeeStats.pct}
                color="#4F46E5"
                centerText={`٪${toPersianDigits(committeeStats.pct)}`}
              />
              <div className="flex-1 grid grid-cols-2 gap-1.5 font-mono tabular-nums text-center">
                <div className="rounded-lg bg-indigo-50 py-1.5">
                  <div className="text-sm font-black text-indigo-700">
                    {toPersianDigits(committeeStats.meetingsCount)}
                  </div>
                  <div className="text-[9px] font-sans font-bold text-slate-600">جلسه</div>
                </div>
                <div className="rounded-lg bg-emerald-50 py-1.5">
                  <div className="text-sm font-black text-emerald-700">
                    {toPersianDigits(committeeStats.completed)}
                  </div>
                  <div className="text-[9px] font-sans font-bold text-emerald-700">اجراشده</div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono tabular-nums">
              <span className="text-amber-700 font-bold">
                باز: {toPersianDigits(committeeStats.open + committeeStats.overdue)}
              </span>
              <span className="text-teal-700 font-bold">
                ارسالی بهداشت: {toPersianDigits(committeeStats.sentToHealth)}
              </span>
            </div>
          </div>
        </button>

        {/* CARD 2: مجوز کارهای در حال انجام (PTW) — Mini Vertical Bar Chart */}
        <button
          type="button"
          onClick={() => onNavigate('mod-ptw')}
          className="text-right bg-white rounded-2xl border border-slate-200 hover:border-amber-300 overflow-hidden transition-colors cursor-pointer flex flex-col justify-between"
        >
          <div className="h-1.5 w-full bg-gradient-to-l from-amber-500 to-orange-500" />
          <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 truncate">
                <Flame className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="truncate">مجوزهای کار (PTW)</span>
              </span>
              <span className="font-mono tabular-nums text-xs font-black text-amber-700">
                {toPersianDigits(ptwStats.active)} فعال
              </span>
            </div>

            {/* 4 Vertical Mini Bars */}
            <div className="grid grid-cols-4 gap-1.5 items-end h-16 pt-1">
              {[
                { label: 'فعال', val: ptwStats.active, color: '#F59E0B' },
                { label: 'انتظار', val: ptwStats.pending, color: '#0EA5E9' },
                { label: 'تعلیق', val: ptwStats.suspended, color: '#E11D48' },
                { label: 'بسته', val: ptwStats.closed, color: '#10B981' }
              ].map(bar => (
                <div key={bar.label} className="flex flex-col items-center justify-end gap-0.5 h-full">
                  <span className="text-[10px] font-mono tabular-nums font-black" style={{ color: bar.color }}>
                    {toPersianDigits(bar.val)}
                  </span>
                  <div className="w-full h-8 flex items-end justify-center">
                    <div
                      className="w-4 rounded-t"
                      style={{
                        height: `${Math.max(bar.val > 0 ? 24 : 8, Math.round((bar.val / maxPtwBar) * 100))}%`,
                        backgroundColor: bar.val > 0 ? bar.color : '#E2E8F0'
                      }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-slate-500">{bar.label}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono tabular-nums">
              <span className="text-slate-600">کل مجوزها: {toPersianDigits(ptwStats.total)}</span>
              <span className="text-amber-700 font-bold">در حال انجام: {toPersianDigits(ptwStats.active)}</span>
            </div>
          </div>
        </button>

        {/* CARD 3: مشاغل سخت و زیان‌آور — Stacked Group Split Bar */}
        <button
          type="button"
          onClick={() => onNavigate('mod-hard')}
          className="text-right bg-white rounded-2xl border border-slate-200 hover:border-orange-300 overflow-hidden transition-colors cursor-pointer flex flex-col justify-between"
        >
          <div className="h-1.5 w-full bg-gradient-to-l from-orange-600 to-rose-500" />
          <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 truncate">
                <FileWarning className="w-4 h-4 text-orange-600 shrink-0" />
                <span className="truncate">مشاغل سخت و زیان‌آور</span>
              </span>
              <ArrowUpLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between font-mono tabular-nums">
                <div>
                  <span className="text-2xl font-black text-orange-700">
                    {toPersianDigits(hardJobsStats.totalPersonnel)}
                  </span>
                  <span className="text-[10px] font-sans font-bold text-slate-500 mr-1">نفر شاغل</span>
                </div>
                <span className="text-xs font-black text-slate-700">
                  {toPersianDigits(hardJobsStats.dossiers)} پرونده
                </span>
              </div>

              {/* Group A / Group B Split Bar */}
              <div className="h-3 w-full rounded-md overflow-hidden flex gap-0.5 bg-slate-100">
                <div
                  className="h-full bg-orange-500"
                  style={{
                    width: `${Math.round((hardJobsStats.groupA / Math.max(1, hardJobsStats.dossiers)) * 100)}%`
                  }}
                />
                <div
                  className="h-full bg-rose-600"
                  style={{
                    width: `${Math.round((hardJobsStats.groupB / Math.max(1, hardJobsStats.dossiers)) * 100)}%`
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                <span className="font-bold text-orange-700">
                  گروه الف: {toPersianDigits(hardJobsStats.groupA)}
                </span>
                <span className="font-bold text-rose-700">
                  گروه ب: {toPersianDigits(hardJobsStats.groupB)}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono tabular-nums">
              <span className="text-emerald-700 font-bold">
                تأییدشده: {toPersianDigits(hardJobsStats.approved)}
              </span>
              <span className="text-amber-700 font-bold">
                در بررسی: {toPersianDigits(hardJobsStats.pending)}
              </span>
            </div>
          </div>
        </button>

        {/* CARD 4: اتمام و وضعیت وسایل حفاظت فردی (PPE) */}
        <button
          type="button"
          onClick={() => onNavigate('mod-ppe')}
          className="text-right bg-white rounded-2xl border border-slate-200 hover:border-cyan-300 overflow-hidden transition-colors cursor-pointer flex flex-col justify-between"
        >
          <div className="h-1.5 w-full bg-gradient-to-l from-cyan-600 to-amber-500" />
          <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 truncate">
                <HardHat className="w-4 h-4 text-cyan-600 shrink-0" />
                <span className="truncate">اتمام وسایل PPE</span>
              </span>
              <span className="font-mono tabular-nums text-[11px] font-black text-rose-700">
                {toPersianDigits(ppeStats.lowStockCount + ppeStats.expiredCount)} هشدار
              </span>
            </div>

            {/* Mini Stock Level Bars per Item */}
            <div className="space-y-1.5">
              {ppeStats.itemsBar.slice(0, 3).map(it => {
                const pct = Math.max(10, Math.min(100, Math.round((it.qty / it.maxQty) * 100)));
                const barColor =
                  it.tone === 'crit' ? '#E11D48' : it.tone === 'warn' ? '#F59E0B' : '#06B6D4';
                return (
                  <div key={it.shortName} className="space-y-0.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-slate-700 truncate">{it.shortName}</span>
                      <span className="font-mono tabular-nums font-black" style={{ color: barColor }}>
                        {toPersianDigits(it.qty)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: barColor }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono tabular-nums">
              <span className="text-amber-700 font-bold">
                نیاز شارژ: {toPersianDigits(ppeStats.lowStockCount)}
              </span>
              <span className="text-rose-700 font-bold">
                منقضی: {toPersianDigits(ppeStats.expiredCount)}
              </span>
            </div>
          </div>
        </button>

        {/* CARD 5: اخطاریه‌ها و مکاتبات مرکز بهداشت */}
        <button
          type="button"
          onClick={() => onNavigate('mod-health-center')}
          className="text-right bg-white rounded-2xl border border-slate-200 hover:border-teal-400 overflow-hidden transition-colors cursor-pointer flex flex-col justify-between"
        >
          <div className="h-1.5 w-full bg-gradient-to-l from-teal-600 via-emerald-500 to-rose-500" />
          <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 truncate">
                <Landmark className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="truncate">اخطاریه‌های مرکز بهداشت</span>
              </span>
              <ArrowUpLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>

            {/* 3-Tile Alert Matrix */}
            <div className="grid grid-cols-3 gap-1.5 font-mono tabular-nums text-center">
              <div className="rounded-xl bg-rose-50 border border-rose-200/80 py-2 px-1">
                <div className="text-base font-black text-rose-700">
                  {toPersianDigits(healthCenterStats.criticalActive)}
                </div>
                <div className="text-[9px] font-sans font-bold text-rose-700">اخطار فعال</div>
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200/80 py-2 px-1">
                <div className="text-base font-black text-amber-700">
                  {toPersianDigits(healthCenterStats.awaitingReply)}
                </div>
                <div className="text-[9px] font-sans font-bold text-amber-800">بی‌پاسخ</div>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 py-2 px-1">
                <div className="text-base font-black text-emerald-700">
                  {toPersianDigits(healthCenterStats.resolved)}
                </div>
                <div className="text-[9px] font-sans font-bold text-emerald-700">رفع‌شده</div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono tabular-nums">
              <span className="text-teal-700 font-bold">
                بازرسی: {toPersianDigits(healthCenterStats.inspectionsCount)}
              </span>
              <span className="text-indigo-700 font-bold">
                آموزش ابلاغی: {toPersianDigits(healthCenterStats.trainingsCount)}
              </span>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
