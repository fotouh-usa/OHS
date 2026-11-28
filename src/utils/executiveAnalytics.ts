// ============================================================================
// Algorithmic Executive HSE & BI Analytics Engine
// موتور محاسبات الگوریتمی مدیریت، امتیازدهی ترکیبی HSE، کارنامه واحدها و تحلیل پارتو
// ============================================================================

import { db } from '../services/storage';
import {
  calculateIncidentMetrics,
  getWorkplaceExposure
} from '../services/incidentMetricsEngine';
import { calculateHSEKPIs, HSEKpiReport } from './kpiEngine';
import {
  extractDetailedDefectsFromVersion,
  extractSummaryRowsFromVersion,
  HygieneDetailedDefect
} from './hygieneCalculations';
import { HygieneReportVersion, IncidentMetricsResult } from '../types';

export interface ExecutivePillarScore {
  key: 'hygiene' | 'risk_safety' | 'capa' | 'equipment_ins' | 'medical';
  labelFa: string;
  weightPct: number;
  score: number; // 0..100
  detailFa: string;
}

export interface UnitAlgorithmicScorecard {
  unitName: string;
  employeeCount: number;
  chemicalDefects: number;
  physicalDefects: number;
  highRisks: number;
  openPermits: number;
  equipmentIssues: number;
  compositeLoad: number; // 0..100 (higher = higher risk/exposure load)
  healthScore: number; // 0..100 (100 = cleanest/safest)
  grade: 'A' | 'B' | 'C' | 'D';
  topIssueFa: string;
}

export interface ParetoCategoryItem {
  key: string;
  labelFa: string;
  count: number;
  pct: number;
  cumulativePct: number;
  criticalCount: number;
  domain: 'chemical' | 'physical_ergonomic';
}

export interface RiskMitigationPair {
  id: string;
  labelFa: string;
  workshopName: string;
  initialScore: number;
  residualScore: number;
  reductionPct: number;
}

export interface YoYUnitShiftItem {
  id: string;
  unitName: string;
  parameterFa: string;
  prevVal: number;
  currVal: number;
  unitLabel: string;
  deltaPct: number;
  improved: boolean;
}

export interface ExecutiveAnalyticsSnapshot {
  companyNameFa: string;
  activeYearShamsi: string;
  kpis: HSEKpiReport;
  incidentMetrics: IncidentMetricsResult;
  compositeScore: number;
  compositeGrade: 'A' | 'B' | 'C' | 'D';
  compositeStatusFa: string;
  pillars: ExecutivePillarScore[];
  unitScorecards: UnitAlgorithmicScorecard[];
  paretoDefects: ParetoCategoryItem[];
  allDefects: HygieneDetailedDefect[];
  chemicalDefectCount: number;
  physicalDefectCount: number;
  compliantStationsCount: number;
  totalStationsCount: number;
  riskMitigationPairs: RiskMitigationPair[];
  avgRiskReductionPct: number;
  capaFunnel: {
    total: number;
    open: number;
    inProgress: number;
    closed: number;
    overdue: number;
  };
  equipmentSummary: {
    total: number;
    operational: number;
    needsService: number;
    outOfService: number;
    readinessPct: number;
  };
  medicalSummary: {
    totalEmployees: number;
    examined: number;
    fit: number;
    restricted: number;
    unfit: number;
  };
  chemicalInventorySummary: {
    total: number;
    highToxicityOrFlammable: number;
    hasSdsPct: number;
  };
  yoyImprovements: YoYUnitShiftItem[];
  executivePriorities: {
    priority: 'critical' | 'high' | 'medium';
    unitName: string;
    titleFa: string;
    metricFa: string;
    recommendedModule: string;
  }[];
}

function normalizeUnitKey(name: string): string {
  if (/ذوب|کوره|ریخته/.test(name)) return 'سالن ذوب و کوره قوس';
  if (/ماشین|CNC|تراش/.test(name)) return 'کارگاه ماشین‌کاری و CNC';
  if (/جوش|ورق|برش/.test(name)) return 'سالن جوشکاری و ورق‌کاری';
  if (/رنگ|پوشش|شیمیایی|اسید/.test(name)) return 'سالن رنگ، پوشش و انبار شیمیایی';
  if (/لجستیک|انبار/.test(name)) return 'انبار مرکزی و لجستیک';
  if (/اداری|مهندسی|آزمایشگاه/.test(name)) return 'ساختمان اداری و مهندسی';
  return name.trim() || 'عمومی';
}

export function computeExecutiveAnalytics(companyId?: string): ExecutiveAnalyticsSnapshot {
  const company = db.getActiveCompany();
  const targetCompId = companyId || company.id;

  const employees = db.getEmployees();
  const hazards = db.getHazards();
  const permits = db.getPermits();
  const incidents = db.getIncidents();
  const capas = db.getCAPAs();
  const exams = db.getMedicalExams();
  const risks = db.getRisks();
  const equipment = db.getEquipment();
  const inspectionRecords = db.getInspectionRecords();
  const chemicals = db.getChemicals();
  const departments = db.getDepartments();
  const versions: HygieneReportVersion[] = db.getHygieneReportVersions(targetCompId);

  const activeVersion = versions[0];
  const prevVersion = versions[1];

  const exposure = getWorkplaceExposure(targetCompId, employees.length);
  const incidentMetrics = calculateIncidentMetrics(incidents, exposure);
  const activePermitsCount = permits.filter(p => p.status === 'active').length;
  const closedCapasCount = capas.filter(c => c.status === 'closed').length;
  const exceededHazards = hazards.filter(h => h.isExceeded).length;
  const highRisksCount = risks.filter(
    r => r.initialRiskLevel === 'critical' || r.initialRiskLevel === 'high'
  ).length;
  const passedInspectionsCount = inspectionRecords.filter(r => r.status === 'passed').length;

  const kpis = calculateHSEKPIs({
    employeeCount: employees.length,
    incidentsCount: incidents.length,
    lostWorkDays: incidentMetrics.totalDaysLost,
    incidentMetrics,
    capaTotal: capas.length,
    capaClosed: closedCapasCount,
    inspectionsTotal: inspectionRecords.length || 1,
    inspectionsPassed: passedInspectionsCount,
    employeesExamined: exams.length,
    hazardMeasurementsTotal: hazards.length,
    hazardMeasurementsExceeded: exceededHazards,
    activePermits: activePermitsCount,
    highRisks: highRisksCount
  });

  // Extract detailed hygiene defects from active HygieneReportVersion
  const allDefects = activeVersion ? extractDetailedDefectsFromVersion(activeVersion) : [];
  const summaryRows = activeVersion ? extractSummaryRowsFromVersion(activeVersion) : [];
  const totalStationsCount = Math.max(summaryRows.length, hazards.length);
  const compliantStationsCount = summaryRows.length
    ? summaryRows.filter(r => r.status === 'compliant').length
    : Math.max(0, hazards.length - exceededHazards);

  const chemicalDefectCount = allDefects.filter(d => d.domain === 'chemical').length;
  const physicalDefectCount = allDefects.filter(d => d.domain === 'physical_ergonomic').length;

  // 1. Algorithmic 5-Pillar Scoring (Weights sum to 100%)
  const hygieneComplianceRatio =
    totalStationsCount > 0 ? (compliantStationsCount / totalStationsCount) * 100 : 85;
  const hygieneScore = Math.max(
    18,
    Math.min(100, Math.round(hygieneComplianceRatio - Math.min(25, chemicalDefectCount * 3)))
  );

  const residualHighRisks = risks.filter(
    r => r.residualRiskScore >= 12 || r.initialRiskLevel === 'critical'
  ).length;
  const riskPenalty = Math.min(
    55,
    incidentMetrics.qualifyingLtiCount * 7 +
      incidentMetrics.fatalityCount * 25 +
      residualHighRisks * 5 +
      Math.min(20, incidentMetrics.frIlo * 0.8) +
      Math.min(15, incidentMetrics.srIlo * 4)
  );
  const riskSafetyScore = Math.max(15, Math.min(100, Math.round(100 - riskPenalty)));

  const weightedCapaProgress =
    capas.length > 0
      ? capas.reduce((sum, c) => sum + (c.status === 'closed' ? 100 : c.completionPercentage || 10), 0) /
        capas.length
      : 100;
  const capaScore = Math.max(15, Math.min(100, Math.round(weightedCapaProgress)));

  const operationalEq = equipment.filter(e => e.status === 'operational').length;
  const eqReadinessPct =
    equipment.length > 0 ? Math.round((operationalEq / equipment.length) * 100) : 100;
  const equipmentInsScore = Math.max(
    20,
    Math.min(100, Math.round(eqReadinessPct * 0.6 + kpis.inspectionsPassedPercentage * 0.4))
  );

  const fitExams = exams.filter(ex => ex.fitnessVerdict === 'fit').length;
  const fitRatio = exams.length > 0 ? (fitExams / exams.length) * 100 : 100;
  const medicalScore = Math.max(
    25,
    Math.min(100, Math.round(kpis.medicalExamsCompletedPct * 0.55 + fitRatio * 0.45))
  );

  const pillars: ExecutivePillarScore[] = [
    {
      key: 'hygiene',
      labelFa: 'بهداشت محیط کار',
      weightPct: 25,
      score: hygieneScore,
      detailFa: `${compliantStationsCount} از ${totalStationsCount} ایستگاه منطبق (${chemicalDefectCount} نقص شیمیایی)`
    },
    {
      key: 'risk_safety',
      labelFa: 'کنترل ریسک و حوادث',
      weightPct: 25,
      score: riskSafetyScore,
      detailFa: `FR=${incidentMetrics.frIlo} · SR=${incidentMetrics.srIlo} · FSI=${incidentMetrics.fsi}`
    },
    {
      key: 'capa',
      labelFa: 'اجرای CAPA',
      weightPct: 20,
      score: capaScore,
      detailFa: `${closedCapasCount} بسته از ${capas.length} اقدام اصلاحی`
    },
    {
      key: 'equipment_ins',
      labelFa: 'ایمنی تجهیزات و بازرسی',
      weightPct: 15,
      score: equipmentInsScore,
      detailFa: `${eqReadinessPct}٪ تجهیز آماده · ${kpis.inspectionsPassedPercentage}٪ انطباق چک‌لیست`
    },
    {
      key: 'medical',
      labelFa: 'طب کار و سلامت شغلی',
      weightPct: 15,
      score: medicalScore,
      detailFa: `${exams.length} معاینه از ${employees.length} پرسنل`
    }
  ];

  const compositeScore = Math.round(
    pillars.reduce((acc, p) => acc + (p.score * p.weightPct) / 100, 0)
  );
  const compositeGrade: 'A' | 'B' | 'C' | 'D' =
    compositeScore >= 85 ? 'A' : compositeScore >= 70 ? 'B' : compositeScore >= 55 ? 'C' : 'D';
  const compositeStatusFa =
    compositeScore >= 85
      ? 'وضعیت مطلوب و تحت کنترل'
      : compositeScore >= 70
      ? 'وضعیت پایدار — نیازمند رفع گلوگاه‌های منتخب'
      : compositeScore >= 55
      ? 'وضعیت هشدار — اولویت مداخله مهندسی'
      : 'وضعیت بحرانی — اقدام فوری مدیریت';

  // 2. Unit-by-Unit Algorithmic Scorecard
  const unitBuckets = new Map<
    string,
    {
      employees: number;
      chem: number;
      phys: number;
      risks: number;
      permits: number;
      eqIssues: number;
      topIssue: string;
    }
  >();

  const ensureBucket = (rawName: string) => {
    const key = normalizeUnitKey(rawName);
    if (!unitBuckets.has(key)) {
      unitBuckets.set(key, {
        employees: 0,
        chem: 0,
        phys: 0,
        risks: 0,
        permits: 0,
        eqIssues: 0,
        topIssue: 'پایدار و منطبق'
      });
    }
    return unitBuckets.get(key)!;
  };

  departments.forEach(d => {
    const b = ensureBucket(d.name);
    b.employees = Math.max(b.employees, d.employeeCount || 0);
  });

  if (activeVersion) {
    activeVersion.units.forEach(u => {
      const b = ensureBucket(u.unitName);
      b.employees = Math.max(b.employees, u.employeeCount);
    });
  }

  allDefects.forEach(def => {
    const b = ensureBucket(def.unitName);
    if (def.domain === 'chemical') {
      b.chem += 1;
      if (def.status === 'exceeded' || def.status === 'danger') {
        b.topIssue = `${def.agentNameFa} (${def.measuredText})`;
      }
    } else {
      b.phys += 1;
      if (b.topIssue === 'پایدار و منطبق') {
        b.topIssue = `${def.agentNameFa} (${def.measuredText})`;
      }
    }
  });

  risks.forEach(r => {
    if (r.initialRiskLevel === 'critical' || r.initialRiskLevel === 'high') {
      const b = ensureBucket(r.workshopName);
      b.risks += 1;
      if (b.topIssue === 'پایدار و منطبق') {
        b.topIssue = r.hazardDescription;
      }
    }
  });

  permits.forEach(p => {
    if (p.status === 'active') {
      const b = ensureBucket(p.location);
      b.permits += 1;
    }
  });

  equipment.forEach(eq => {
    if (eq.status !== 'operational') {
      const b = ensureBucket(eq.departmentName || eq.location);
      b.eqIssues += 1;
      if (b.topIssue === 'پایدار و منطبق') {
        b.topIssue = `تجهیز نیازمند سرویس: ${eq.typeNameFa}`;
      }
    }
  });

  const unitScorecards: UnitAlgorithmicScorecard[] = Array.from(unitBuckets.entries())
    .map(([unitName, b]) => {
      const rawLoad = b.chem * 18 + b.phys * 12 + b.risks * 16 + b.eqIssues * 14 + b.permits * 6;
      const compositeLoad = Math.min(100, rawLoad);
      const healthScore = Math.max(12, 100 - compositeLoad);
      const grade: 'A' | 'B' | 'C' | 'D' =
        healthScore >= 85 ? 'A' : healthScore >= 70 ? 'B' : healthScore >= 50 ? 'C' : 'D';
      return {
        unitName,
        employeeCount: b.employees,
        chemicalDefects: b.chem,
        physicalDefects: b.phys,
        highRisks: b.risks,
        openPermits: b.permits,
        equipmentIssues: b.eqIssues,
        compositeLoad,
        healthScore,
        grade,
        topIssueFa: b.topIssue
      };
    })
    .sort((a, b) => b.compositeLoad - a.compositeLoad);

  // 3. Pareto Breakdown of Defects by Subgroup
  const subgroupMap = new Map<
    string,
    { labelFa: string; count: number; criticalCount: number; domain: 'chemical' | 'physical_ergonomic' }
  >();
  allDefects.forEach(def => {
    const existing = subgroupMap.get(def.subgroup) || {
      labelFa: def.subgroupLabelFa,
      count: 0,
      criticalCount: 0,
      domain: def.domain
    };
    existing.count += 1;
    if (def.status === 'exceeded' || def.status === 'danger') {
      existing.criticalCount += 1;
    }
    subgroupMap.set(def.subgroup, existing);
  });

  const sortedParetoRaw = Array.from(subgroupMap.entries())
    .map(([key, val]) => ({ key, ...val }))
    .sort((a, b) => b.count - a.count);

  const totalPareto = Math.max(
    1,
    sortedParetoRaw.reduce((acc, item) => acc + item.count, 0)
  );
  let running = 0;
  const paretoDefects: ParetoCategoryItem[] = sortedParetoRaw.map(item => {
    running += item.count;
    return {
      key: item.key,
      labelFa: item.labelFa,
      count: item.count,
      pct: Math.round((item.count / totalPareto) * 100),
      cumulativePct: Math.min(100, Math.round((running / totalPareto) * 100)),
      criticalCount: item.criticalCount,
      domain: item.domain
    };
  });

  // 4. Risk Mitigation Pairs (Initial vs Residual)
  const riskMitigationPairs: RiskMitigationPair[] = risks.slice(0, 6).map(r => {
    const init = Math.max(1, r.initialRiskScore);
    const res = Math.max(1, r.residualRiskScore || Math.round(init * 0.5));
    const reductionPct = Math.max(0, Math.round(((init - res) / init) * 100));
    return {
      id: r.id,
      labelFa: r.hazardDescription,
      workshopName: normalizeUnitKey(r.workshopName),
      initialScore: init,
      residualScore: res,
      reductionPct
    };
  });

  const avgRiskReductionPct = riskMitigationPairs.length
    ? Math.round(
        riskMitigationPairs.reduce((acc, p) => acc + p.reductionPct, 0) / riskMitigationPairs.length
      )
    : 0;

  // 5. CAPA Funnel
  const todayIso = new Date().toISOString().substring(0, 10);
  const capaFunnel = {
    total: capas.length,
    open: capas.filter(c => c.status === 'open').length,
    inProgress: capas.filter(
      c => c.status === 'in_progress' || c.status === 'pending_verification'
    ).length,
    closed: closedCapasCount,
    overdue: capas.filter(
      c => c.status === 'overdue' || (c.status !== 'closed' && c.dueDate < todayIso)
    ).length
  };

  // 6. Equipment & Medical & Chemicals summary
  const equipmentSummary = {
    total: equipment.length,
    operational: operationalEq,
    needsService: equipment.filter(e => e.status === 'needs_service').length,
    outOfService: equipment.filter(e => e.status === 'out_of_service').length,
    readinessPct: eqReadinessPct
  };

  const medicalSummary = {
    totalEmployees: employees.length,
    examined: exams.length,
    fit: fitExams,
    restricted: exams.filter(e => e.fitnessVerdict === 'fit_with_restriction').length,
    unfit: exams.filter(
      e => e.fitnessVerdict === 'unfit' || e.fitnessVerdict === 'referral_needed'
    ).length
  };

  const highRiskChems = chemicals.filter(
    c => (c.nfpa?.health ?? 0) >= 3 || (c.nfpa?.flammability ?? 0) >= 3
  ).length;
  const sdsChems = chemicals.filter(c =>
    Boolean(c.sdsDocumentUrl || c.ghsPictograms?.length || c.sds16Sections)
  ).length;
  const chemicalInventorySummary = {
    total: chemicals.length,
    highToxicityOrFlammable: highRiskChems,
    hasSdsPct: chemicals.length > 0 ? Math.round((sdsChems / chemicals.length) * 100) : 100
  };

  // 7. YoY Hygiene Improvements (activeVersion vs prevVersion)
  const yoyImprovements: YoYUnitShiftItem[] = [];
  if (activeVersion && prevVersion) {
    const prevRows = extractSummaryRowsFromVersion(prevVersion);
    summaryRows.forEach(curr => {
      const match = prevRows.find(
        p =>
          p.unitName === curr.unitName &&
          p.hazardFamily === curr.hazardFamily &&
          p.stationOrGroup === curr.stationOrGroup
      );
      if (match && match.numericMeasured > 0) {
        const higherIsBetter = curr.hazardFamily === 'physical_lux';
        const deltaPct = Math.round(
          ((curr.numericMeasured - match.numericMeasured) / match.numericMeasured) * 100
        );
        const improved = higherIsBetter ? deltaPct > 0 : deltaPct < 0;
        yoyImprovements.push({
          id: curr.id,
          unitName: normalizeUnitKey(curr.unitName),
          parameterFa: curr.parameterNameFa,
          prevVal: match.numericMeasured,
          currVal: curr.numericMeasured,
          unitLabel: curr.unitLabel,
          deltaPct,
          improved
        });
      }
    });
  }

  // 8. Top 3 Algorithmic Executive Priorities
  const executivePriorities: ExecutiveAnalyticsSnapshot['executivePriorities'] = [];
  const topChem = allDefects.find(d => d.domain === 'chemical' && (d.status === 'exceeded' || d.status === 'danger'));
  if (topChem) {
    executivePriorities.push({
      priority: 'critical',
      unitName: normalizeUnitKey(topChem.unitName),
      titleFa: `کنترل مهندسی تخطی شیمیایی: ${topChem.agentNameFa}`,
      metricFa: `${topChem.measuredText} (حد: ${topChem.oelText})`,
      recommendedModule: 'mod-oh'
    });
  }
  const topUnit = unitScorecards[0];
  if (topUnit && topUnit.compositeLoad > 0) {
    executivePriorities.push({
      priority: topUnit.grade === 'D' ? 'critical' : 'high',
      unitName: topUnit.unitName,
      titleFa: `واحد با بیشترین بار ریسک و مواجهه (${topUnit.topIssueFa})`,
      metricFa: `شاخص سلامت واحد: ${topUnit.healthScore} از ۱۰۰ (رتبه ${topUnit.grade})`,
      recommendedModule: 'mod-risk'
    });
  }
  if (capaFunnel.open + capaFunnel.inProgress > 0) {
    executivePriorities.push({
      priority: capaFunnel.overdue > 0 ? 'critical' : 'medium',
      unitName: 'کل سازمان',
      titleFa: `تکمیل و بستن ${capaFunnel.open + capaFunnel.inProgress} اقدام اصلاحی فعال`,
      metricFa: `نرخ بستن فعلی: ${kpis.capaClosurePercentage}٪`,
      recommendedModule: 'mod-capa'
    });
  }

  return {
    companyNameFa: company.nameFa,
    activeYearShamsi: activeVersion?.yearShamsi || '۱۴۰۲',
    kpis,
    incidentMetrics,
    compositeScore,
    compositeGrade,
    compositeStatusFa,
    pillars,
    unitScorecards,
    paretoDefects,
    allDefects,
    chemicalDefectCount,
    physicalDefectCount,
    compliantStationsCount,
    totalStationsCount,
    riskMitigationPairs,
    avgRiskReductionPct,
    capaFunnel,
    equipmentSummary,
    medicalSummary,
    chemicalInventorySummary,
    yoyImprovements: yoyImprovements.slice(0, 6),
    executivePriorities: executivePriorities.slice(0, 3)
  };
}
