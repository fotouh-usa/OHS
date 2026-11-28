// ============================================================================
// HSE KPI & Statistical Engine
// فرمول‌ها و شاخص‌های کلیدی عملکرد ایمنی، بهداشت و محیط زیست
// ============================================================================

import { IncidentMetricsResult } from '../types';

export interface HSEKpiReport {
  totalWorkedHours: number;
  totalIncidents: number;
  lostTimeInjuries: number;
  lostWorkDays: number;
  afr: number; // FR (ILO / ANSI — 1,000,000 man-hours)
  asr: number; // SR (ILO — 1,000 man-hours)
  frOsha: number; // FR (OSHA — 200,000 man-hours)
  srOsha: number; // SR (OSHA — 200,000 man-hours)
  srUs: number; // SR (US / ANSI — 1,000,000 man-hours)
  fsi: number; // Frequency-Severity Index
  incidentRate: number; // IR — per 1,000 average workers
  safeHoursWithoutLTI: number;
  capaTotal: number;
  capaClosed: number;
  capaClosurePercentage: number;
  inspectionsTotal: number;
  inspectionsPassedPercentage: number;
  medicalExamsCompletedPct: number;
  hazardExceededCount: number;
  hazardCompliancePercentage: number;
  activePermitsCount: number;
  highRiskActionsCount: number;
}

export function calculateHSEKPIs(params: {
  employeeCount: number;
  workingDaysInPeriod?: number; // default 90 days (1 season)
  incidentsCount: number;
  lostWorkDays: number;
  incidentMetrics?: IncidentMetricsResult;
  capaTotal: number;
  capaClosed: number;
  inspectionsTotal: number;
  inspectionsPassed: number;
  employeesExamined: number;
  hazardMeasurementsTotal: number;
  hazardMeasurementsExceeded: number;
  activePermits: number;
  highRisks: number;
}): HSEKpiReport {
  const m = params.incidentMetrics;
  const days = params.workingDaysInPeriod || 90;
  const workedHours = m
    ? m.exposure.totalManHours
    : Math.max(params.employeeCount * days * 8, 1000);

  const ltiCount = m ? m.qualifyingLtiCount : params.incidentsCount;
  const totalLostDays = m ? m.totalDaysLost : params.lostWorkDays;

  const afr = m ? m.frIlo : Number(((ltiCount * 1000000) / workedHours).toFixed(2));
  const asr = m ? m.srIlo : Number(((totalLostDays * 1000) / workedHours).toFixed(3));
  const frOsha = m ? m.frOsha : Number(((ltiCount * 200000) / workedHours).toFixed(2));
  const srOsha = m ? m.srOsha : Number(((totalLostDays * 200000) / workedHours).toFixed(2));
  const srUs = m ? m.srUs : Number(((totalLostDays * 1000000) / workedHours).toFixed(2));
  const incidentRate = m
    ? m.ir
    : Number(((ltiCount * 1000) / Math.max(params.employeeCount, 1)).toFixed(2));
  const fsi = m ? m.fsi : Number(Math.sqrt((afr * asr) / 1000).toFixed(3));

  const safeHoursWithoutLTI =
    ltiCount === 0
      ? workedHours
      : Math.max(0, Math.round(workedHours / (ltiCount + 1)));

  const capaClosurePercentage = params.capaTotal > 0
    ? Math.round((params.capaClosed / params.capaTotal) * 100)
    : 100;

  const inspectionsPassedPercentage = params.inspectionsTotal > 0
    ? Math.round((params.inspectionsPassed / params.inspectionsTotal) * 100)
    : 100;

  const medicalExamsCompletedPct = params.employeeCount > 0
    ? Math.min(100, Math.round((params.employeesExamined / params.employeeCount) * 100))
    : 0;

  const hazardCompliancePercentage = params.hazardMeasurementsTotal > 0
    ? Math.round(((params.hazardMeasurementsTotal - params.hazardMeasurementsExceeded) / params.hazardMeasurementsTotal) * 100)
    : 100;

  return {
    totalWorkedHours: workedHours,
    totalIncidents: m ? m.totalIncidents : params.incidentsCount,
    lostTimeInjuries: ltiCount,
    lostWorkDays: totalLostDays,
    afr,
    asr,
    frOsha,
    srOsha,
    srUs,
    fsi,
    incidentRate,
    safeHoursWithoutLTI,
    capaTotal: params.capaTotal,
    capaClosed: params.capaClosed,
    capaClosurePercentage,
    inspectionsTotal: params.inspectionsTotal,
    inspectionsPassedPercentage,
    medicalExamsCompletedPct,
    hazardExceededCount: params.hazardMeasurementsExceeded,
    hazardCompliancePercentage,
    activePermitsCount: params.activePermits,
    highRiskActionsCount: params.highRisks,
  };
}
