// ============================================================================
// Occupational Hygiene Calculation Engine (موتور محاسبات تخصصی بهداشت حرفه‌ای)
// Implements exact formulas: Noise Leq/Dose, Lighting Uniformity, Vibration A(8),
// Gravimetric Dust/Silica/Mist, NIOSH 7400 Asbestos, 16-Metal Fumes, BTEX, Brief & Scala / IRSST, REBA/ROSA
// ============================================================================

import type {
  HygieneNoiseForm,
  HygieneLightingForm,
  HygieneVibrationForm,
  HygieneParticulateForm,
  HygieneMetalFumesForm,
  HygieneBtexForm,
  HygieneGasForm,
  HygieneErgonomicsForm,
  HygieneFormRecord,
  HygieneUnitReport,
  HygieneReportVersion,
  HygieneSummaryRow,
  OelComplianceStatus
} from '../types/index.ts';
import { VIBRATION_STANDARDS } from '../data/oelStandards.ts';

const roundTo = (n: number, decimals = 3): number => {
  if (!Number.isFinite(n)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round(n * factor) / factor;
};

// Brief & Scala & IRSST Adjustment Factor
export function computeAdjustmentFactor(
  method: 'none' | 'brief_scala_daily' | 'brief_scala_weekly' | 'irsst_group',
  shiftHours: number,
  overtimeHoursPerWeek: number,
  workingDaysPerWeek = 6,
  irsstGroup?: '1A' | '1B' | '1C' | '2' | '3' | '4'
): number {
  const h = Math.max(1, shiftHours || 8);
  const hw = Math.max(h * workingDaysPerWeek + (overtimeHoursPerWeek || 0), 40);

  if (method === 'none') return 1;
  if (method === 'irsst_group') {
    if (irsstGroup === '1A' || irsstGroup === '1B' || irsstGroup === '1C') return 1;
    if (irsstGroup === '2') {
      return h > 8 ? roundTo((8 / h) * ((24 - h) / 16), 3) : 1;
    }
    if (irsstGroup === '3') {
      return hw > 40 ? roundTo((40 / hw) * ((168 - hw) / 128), 3) : 1;
    }
    if (irsstGroup === '4') {
      const daily = h > 8 ? (8 / h) * ((24 - h) / 16) : 1;
      const weekly = hw > 40 ? (40 / hw) * ((168 - hw) / 128) : 1;
      return roundTo(Math.min(daily, weekly), 3);
    }
    return 1;
  }
  if (method === 'brief_scala_daily') {
    return h > 8 ? roundTo((8 / h) * ((24 - h) / 16), 3) : 1;
  }
  if (method === 'brief_scala_weekly') {
    return hw > 40 ? roundTo((40 / hw) * ((168 - hw) / 128), 3) : 1;
  }
  return 1;
}

// 1. Noise Exposure Calculation (OEL-Iran / ACGIH 3dB Exchange Rate)
export function calculateNoiseForm(form: HygieneNoiseForm): HygieneNoiseForm {
  const oelLimit = form.oelLimitDb || 85;
  let totalTime = 0;
  let energySum = 0;
  let totalDosePct = 0;

  const updatedSegments = (form.segments || []).map(seg => {
    const spl = Number(seg.splDb) || 0;
    const expH = Math.max(0, Number(seg.exposureHours) || 0);
    const allowedHours = spl > 0 ? roundTo(8 / Math.pow(2, (spl - oelLimit) / 3), 3) : 24;
    const dosePct = allowedHours > 0 ? roundTo((expH / allowedHours) * 100, 1) : 0;
    totalTime += expH;
    energySum += expH * Math.pow(10, spl / 10);
    totalDosePct += dosePct;
    return {
      ...seg,
      allowedHours,
      dosePct
    };
  });

  const referenceHours = totalTime > 0 ? totalTime : Math.max(1, form.exposureDurationHours || 8);
  const leq =
    energySum > 0
      ? roundTo(10 * Math.log10(energySum / referenceHours), 1)
      : 0;
  const roundedDose = roundTo(totalDosePct, 1);

  const allowedLeqHours = leq > 0 ? 8 / Math.pow(2, (leq - oelLimit) / 3) : 24;
  const allowedExposureSummary =
    allowedLeqHours >= 1
      ? `${roundTo(allowedLeqHours, 1)} ساعت در روز`
      : `${Math.max(1, Math.round(allowedLeqHours * 60))} دقیقه در روز`;

  const actionLevel82Exceeded = leq >= 82;
  let status: OelComplianceStatus = 'compliant';
  if (leq >= 94 || roundedDose >= 200) {
    status = 'danger';
  } else if (leq >= oelLimit || roundedDose > 100) {
    status = 'exceeded';
  } else if (leq >= 82) {
    status = 'action_level';
  }

  return {
    ...form,
    segments: updatedSegments,
    leq8h: leq,
    totalDosePct: roundedDose,
    allowedExposureSummary,
    actionLevel82Exceeded,
    status
  };
}

// 2. Lighting Calculation (Average, Min, Uniformity Index Emin/Eavg)
export function calculateLightingForm(form: HygieneLightingForm): HygieneLightingForm {
  const reqLux = Math.max(1, Number(form.requiredLux) || 200);
  const uniThresh = form.uniformityThreshold || 0.6;

  const updatedStations = (form.stations || []).map(st => {
    const r1 = Number(st.reading1) || 0;
    const r2 = Number(st.reading2) || 0;
    const r3 = Number(st.reading3) || 0;
    const count = [st.reading1, st.reading2, st.reading3].filter(v => Number(v) > 0).length || 3;
    const meanLux = roundTo((r1 + r2 + r3) / count, 1);
    const req = Number(st.requiredLux) || reqLux;
    const status: OelComplianceStatus =
      meanLux < req * 0.7 ? 'exceeded' : meanLux < req ? 'caution' : 'compliant';
    return {
      ...st,
      meanLux,
      requiredLux: req,
      status
    };
  });

  const gridLuxValues = (form.gridCells || [])
    .filter(c => !c.isObstacle && Number(c.lux) > 0)
    .map(c => Number(c.lux));
  const stationMeans = updatedStations.map(s => s.meanLux).filter(v => v > 0);
  const pool = stationMeans.length > 0 ? stationMeans : gridLuxValues;

  const overallAvgLux =
    pool.length > 0 ? roundTo(pool.reduce((a, b) => a + b, 0) / pool.length, 1) : 0;
  const minLux = pool.length > 0 ? roundTo(Math.min(...pool), 1) : 0;
  const uniformityIndex = overallAvgLux > 0 ? roundTo(minLux / overallAvgLux, 2) : 0;

  let status: OelComplianceStatus = 'compliant';
  if (overallAvgLux < reqLux * 0.7 || uniformityIndex < uniThresh * 0.75) {
    status = 'exceeded';
  } else if (overallAvgLux < reqLux || uniformityIndex < uniThresh) {
    status = 'caution';
  }

  return {
    ...form,
    stations: updatedStations,
    overallAvgLux,
    minLux,
    uniformityIndex,
    status
  };
}

// 3. Vibration Calculation (ISO 2631-1 WBV & ISO 5349 HAV)
export function calculateVibrationForm(form: HygieneVibrationForm): HygieneVibrationForm {
  const ax = Number(form.ax) || 0;
  const ay = Number(form.ay) || 0;
  const az = Number(form.az) || 0;
  const expH = Math.max(0.1, Number(form.exposureHoursPerShift) || 8);

  const aTotal =
    form.vibrationMode === 'wbv'
      ? roundTo(Math.sqrt(Math.pow(1.4 * ax, 2) + Math.pow(1.4 * ay, 2) + Math.pow(az, 2)), 3)
      : roundTo(Math.sqrt(ax * ax + ay * ay + az * az), 3);

  const a8 = roundTo(aTotal * Math.sqrt(expH / 8), 3);

  const std = form.vibrationMode === 'wbv' ? VIBRATION_STANDARDS.wbv : VIBRATION_STANDARDS.hav;
  let status: OelComplianceStatus = 'compliant';
  if (a8 >= std.oelMs2) {
    status = 'exceeded';
  } else if (a8 >= std.actionLevelMs2) {
    status = 'action_level';
  }

  return {
    ...form,
    aTotal,
    a8,
    actionLevelLimit: std.actionLevelMs2,
    oelLimit: std.oelMs2,
    status
  };
}

// 4. Gravimetric Dust / Oil Mist / Silica / Asbestos (NIOSH 0600 / 5026 / 7601 / 7400)
export function calculateParticulateForm(form: HygieneParticulateForm): HygieneParticulateForm {
  const qAvg = ((Number(form.flowBeforeLpm) || 0) + (Number(form.flowAfterLpm) || 0)) / 2;
  const tSamp = Math.max(1, Number(form.samplingDurationMin) || 1);
  const tExp = Math.max(1, Number(form.exposureDurationMin) || tSamp);
  const airVolumeL = roundTo(qAvg * tSamp, 2);

  const rf = computeAdjustmentFactor(
    form.adjustmentMethod,
    form.shiftDurationHours,
    form.overtimeHoursPerWeek,
    6,
    form.irsstGroup
  );
  const adjustedOel = roundTo(form.baseOel * rf, 4);

  let netWeightMg = 0;
  let concentration = 0;

  if (form.subType === 'asbestos_fibers') {
    const F = Number(form.fiberCountF) || 0;
    const nf = Math.max(1, Number(form.fieldsCountNf) || 100);
    const B = Number(form.blankFiberCountB) || 0;
    const nb = Math.max(1, Number(form.blankFieldsNb) || 100);
    const Af = Number(form.fieldAreaAfMm2) || 0.00785;
    const Ac = Number(form.effectiveFilterAreaAcMm2) || 385;
    const fiberDensity = Math.max(0, (F / nf - B / nb) / Af);
    concentration = airVolumeL > 0 ? roundTo((fiberDensity * Ac) / (airVolumeL * 1000), 4) : 0;
  } else {
    const dSample = (Number(form.sampleWeightAfterMg) || 0) - (Number(form.sampleWeightBeforeMg) || 0);
    const dBlank = (Number(form.blankWeightAfterMg) || 0) - (Number(form.blankWeightBeforeMg) || 0);
    netWeightMg = roundTo(Math.max(0, dSample - dBlank), 4);
    concentration = airVolumeL > 0 ? roundTo((netWeightMg / airVolumeL) * 1000, 4) : 0;
  }

  const twa8h = roundTo((concentration * tExp) / 480, 4);
  let status: OelComplianceStatus = 'compliant';
  if (twa8h > adjustedOel * 1.5) {
    status = 'danger';
  } else if (twa8h > adjustedOel) {
    status = 'exceeded';
  } else if (twa8h >= adjustedOel * 0.5) {
    status = 'action_level';
  }

  return {
    ...form,
    airVolumeL,
    netWeightMg,
    concentration,
    twa8h,
    adjustedOel,
    status
  };
}

// 5. Metal Fumes 16-Element Matrix (NIOSH 7303 / OSHA ID-121)
export function calculateMetalFumesForm(form: HygieneMetalFumesForm): HygieneMetalFumesForm {
  const q = Math.max(0.1, Number(form.flowLpm) || 2);
  const tSamp = Math.max(1, Number(form.samplingDurationMin) || 60);
  const tExp = Math.max(1, Number(form.exposureDurationMin) || tSamp);
  const airVolumeL = roundTo(q * tSamp, 2);

  let exceededCount = 0;
  let worstStatus: OelComplianceStatus = 'compliant';

  const elements = (form.elements || []).map(el => {
    const netUg = Math.max(0, (Number(el.sampleUg) || 0) - (Number(el.blankUg) || 0));
    const concentrationMgM3 = airVolumeL > 0 ? roundTo(netUg / airVolumeL, 5) : 0; // µg / L === mg / m³
    const twaMgM3 = roundTo((concentrationMgM3 * tExp) / 480, 5);
    const rf = computeAdjustmentFactor(
      'irsst_group',
      form.shiftDurationHours,
      form.overtimeHoursPerWeek,
      6,
      el.irsstGroup
    );
    const adjustedOelMgM3 = roundTo(el.baseOelMgM3 * rf, 5);

    let status: OelComplianceStatus = 'compliant';
    if (twaMgM3 > adjustedOelMgM3) {
      status = 'exceeded';
      exceededCount += 1;
      worstStatus = 'exceeded';
    } else if (twaMgM3 >= adjustedOelMgM3 * 0.5) {
      status = 'action_level';
      if (worstStatus === 'compliant') worstStatus = 'action_level';
    }

    return {
      ...el,
      concentrationMgM3,
      twaMgM3,
      adjustedOelMgM3,
      status
    };
  });

  return {
    ...form,
    airVolumeL,
    exceededElementsCount: exceededCount,
    elements,
    status: worstStatus
  };
}

// 6. BTEX Charcoal Tube Calculation (NIOSH 1501)
export function calculateBtexForm(form: HygieneBtexForm): HygieneBtexForm {
  const q = Math.max(0.01, Number(form.flowLpm) || 0.2);
  const tSamp = Math.max(1, Number(form.samplingDurationMin) || 60);
  const tExp = Math.max(1, Number(form.exposureDurationMin) || tSamp);
  const airVolumeL = roundTo(q * tSamp, 2);

  let worstStatus: OelComplianceStatus = 'compliant';

  const analytes = (form.analytes || []).map(an => {
    const totalUg = Math.max(
      0,
      (Number(an.frontUg) || 0) + (Number(an.backUg) || 0) - (Number(an.blankUg) || 0)
    );
    const concMgM3 = airVolumeL > 0 ? totalUg / airVolumeL : 0;
    const concentrationPpm = roundTo((concMgM3 * 24.45) / (an.molecularWeight || 100), 3);
    const twaPpm = roundTo((concentrationPpm * tExp) / 480, 3);
    const rf = computeAdjustmentFactor(
      'irsst_group',
      form.shiftDurationHours,
      form.overtimeHoursPerWeek,
      6,
      an.irsstGroup
    );
    const adjustedOelPpm = roundTo(an.baseOelPpm * rf, 3);

    let status: OelComplianceStatus = 'compliant';
    if (twaPpm > adjustedOelPpm) {
      status = 'exceeded';
      worstStatus = 'exceeded';
    } else if (twaPpm >= adjustedOelPpm * 0.5) {
      status = 'action_level';
      if (worstStatus === 'compliant') worstStatus = 'action_level';
    }

    return {
      ...an,
      concentrationPpm,
      twaPpm,
      adjustedOelPpm,
      status
    };
  });

  return {
    ...form,
    airVolumeL,
    analytes,
    status: worstStatus
  };
}

// 7. Ambient Gases Check
export function calculateGasForm(form: HygieneGasForm): HygieneGasForm {
  let worstStatus: OelComplianceStatus = 'compliant';
  const readings = (form.readings || []).map(r => {
    const val = Number(r.measuredValue) || 0;
    let status: OelComplianceStatus = 'compliant';
    if (r.oelMin !== undefined && val < r.oelMin) {
      status = 'danger';
    } else if (val > r.oelMax) {
      status = 'exceeded';
    } else if (r.gasCode !== 'O2' && val >= r.oelMax * 0.5) {
      status = 'action_level';
    }

    if (status === 'danger') worstStatus = 'danger';
    else if (status === 'exceeded' && worstStatus !== 'danger') worstStatus = 'exceeded';
    else if (status === 'action_level' && worstStatus === 'compliant') worstStatus = 'action_level';

    return { ...r, status };
  });

  return {
    ...form,
    readings,
    status: worstStatus
  };
}

// 8. Ergonomics REBA & ROSA Official Lookup Tables
// Table A: Trunk (1-5) -> Neck (1-3) -> Legs (1-4)
const REBA_TABLE_A: number[][][] = [
  // Trunk 1
  [
    [1, 2, 3, 4],
    [1, 2, 3, 4],
    [3, 3, 5, 6]
  ],
  // Trunk 2
  [
    [2, 3, 4, 5],
    [3, 4, 5, 6],
    [4, 5, 6, 7]
  ],
  // Trunk 3
  [
    [2, 4, 5, 6],
    [4, 5, 6, 7],
    [5, 6, 7, 8]
  ],
  // Trunk 4
  [
    [3, 5, 6, 7],
    [5, 6, 7, 8],
    [6, 7, 8, 9]
  ],
  // Trunk 5
  [
    [4, 6, 7, 8],
    [6, 7, 8, 9],
    [7, 8, 9, 9]
  ]
];

// Table B: UpperArm (1-6) -> LowerArm (1-2) -> Wrist (1-3)
const REBA_TABLE_B: number[][][] = [
  [[1, 2, 2], [1, 2, 3]],
  [[1, 2, 3], [2, 3, 4]],
  [[3, 4, 5], [4, 5, 5]],
  [[4, 5, 5], [5, 6, 7]],
  [[6, 7, 8], [7, 8, 8]],
  [[7, 8, 8], [8, 9, 9]]
];

// Table C: Score A (1-12) -> Score B (1-12)
const REBA_TABLE_C: number[][] = [
  [1, 1, 1, 2, 3, 3, 4, 5, 6, 7, 7, 7],
  [1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 7, 8],
  [2, 3, 3, 3, 4, 5, 6, 7, 7, 8, 8, 8],
  [3, 4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9],
  [4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9, 9],
  [6, 6, 6, 7, 8, 8, 9, 9, 10, 10, 10, 10],
  [7, 7, 7, 8, 9, 9, 9, 10, 10, 11, 11, 11],
  [8, 8, 8, 9, 10, 10, 10, 10, 10, 11, 11, 11],
  [9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12],
  [10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 12, 12],
  [11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12],
  [12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12]
];

export function calculateErgonomicsForm(form: HygieneErgonomicsForm): HygieneErgonomicsForm {
  if (form.method === 'ROSA') {
    const chair = Math.max(1, Math.min(10, Number(form.rosaChairScore) || 3));
    const monitorPhone = Math.max(1, Math.min(10, Number(form.rosaMonitorPhoneScore) || 3));
    const mouseKeyboard = Math.max(1, Math.min(10, Number(form.rosaMouseKeyboardScore) || 3));
    const finalScore = Math.max(chair, Math.round((monitorPhone + mouseKeyboard) / 2 + 1));
    const clamped = Math.min(10, Math.max(1, finalScore));
    const isSuitable = clamped < 5;
    return {
      ...form,
      finalScore: clamped,
      actionLevel: isSuitable ? 1 : 3,
      riskLabelFa: isSuitable
        ? 'قابل قبول / مناسب (امتیاز زیر ۵)'
        : 'نامناسب — نیازمند مداخله و اصلاح ایستگاه کار (امتیاز ≥ ۵)',
      status: isSuitable ? 'compliant' : clamped >= 7 ? 'danger' : 'exceeded'
    };
  }

  // REBA calculation
  const t = Math.min(5, Math.max(1, form.rebaTrunk || 2)) - 1;
  const n = Math.min(3, Math.max(1, form.rebaNeck || 1)) - 1;
  const l = Math.min(4, Math.max(1, form.rebaLegs || 1)) - 1;
  const load = Math.min(3, Math.max(0, form.rebaLoad || 0));
  const scoreA = Math.min(12, REBA_TABLE_A[t][n][l] + load);

  const ua = Math.min(6, Math.max(1, form.rebaUpperArm || 2)) - 1;
  const la = Math.min(2, Math.max(1, form.rebaLowerArm || 1)) - 1;
  const w = Math.min(3, Math.max(1, form.rebaWrist || 1)) - 1;
  const coup = Math.min(3, Math.max(0, form.rebaCoupling || 0));
  const scoreB = Math.min(12, REBA_TABLE_B[ua][la][w] + coup);

  const scoreC = REBA_TABLE_C[Math.max(0, scoreA - 1)][Math.max(0, scoreB - 1)];
  const activity = Math.min(3, Math.max(0, form.rebaActivity || 0));
  const finalScore = Math.min(15, scoreC + activity);

  let actionLevel = 0;
  let riskLabelFa = 'قابل چشم‌پوشی (بدون نیاز به اقدام)';
  let status: OelComplianceStatus = 'compliant';

  if (finalScore >= 11) {
    actionLevel = 4;
    riskLabelFa = 'سطح خطر بسیار زیاد (اقدام اصلاحی فوری ضروری)';
    status = 'danger';
  } else if (finalScore >= 8) {
    actionLevel = 3;
    riskLabelFa = 'سطح خطر زیاد (بررسی و اصلاح در اسرع وقت)';
    status = 'exceeded';
  } else if (finalScore >= 4) {
    actionLevel = 2;
    riskLabelFa = 'سطح خطر متوسط (بررسی بیشتر و اصلاح مورد نیاز)';
    status = 'caution';
  } else if (finalScore >= 2) {
    actionLevel = 1;
    riskLabelFa = 'سطح خطر کم (اقدام ممکن است لازم باشد)';
    status = 'compliant';
  }

  return {
    ...form,
    scoreA,
    scoreB,
    scoreC,
    finalScore,
    actionLevel,
    riskLabelFa,
    status
  };
}

export function recalculateForm(form: HygieneFormRecord): HygieneFormRecord {
  switch (form.formType) {
    case 'noise':
      return calculateNoiseForm(form);
    case 'lighting':
      return calculateLightingForm(form);
    case 'vibration':
      return calculateVibrationForm(form);
    case 'particulate_gravimetric':
      return calculateParticulateForm(form);
    case 'metal_fumes_16':
      return calculateMetalFumesForm(form);
    case 'chemical_btex':
      return calculateBtexForm(form);
    case 'chemical_gas':
      return calculateGasForm(form);
    case 'ergonomics':
      return calculateErgonomicsForm(form);
  }
}

// Flatten a HygieneReportVersion into Summary Matrix Rows (Matching PDF pp. 128-130)
export function extractSummaryRowsFromVersion(version: HygieneReportVersion): HygieneSummaryRow[] {
  const rows: HygieneSummaryRow[] = [];

  for (const unit of version.units) {
    for (const form of unit.forms) {
      if (form.formType === 'noise') {
        rows.push({
          id: `${unit.id}_${form.id}`,
          unitId: unit.id,
          unitName: unit.unitName,
          formId: form.id,
          stationOrGroup: form.jobGroupName,
          hazardFamily: 'physical_noise',
          parameterNameFa: `صدای مواجهه (${form.title})`,
          measuredDisplay: `${form.leq8h} dB(A) | دوز ${form.totalDosePct}%`,
          twaDisplay: `${form.leq8h} dB(A)`,
          oelDisplay: `${form.oelLimitDb} dB(A)`,
          numericMeasured: form.leq8h,
          numericOel: form.oelLimitDb,
          unitLabel: 'dB(A)',
          methodOrDevice: form.slmModel,
          status: form.status
        });
      } else if (form.formType === 'lighting') {
        rows.push({
          id: `${unit.id}_${form.id}`,
          unitId: unit.id,
          unitName: unit.unitName,
          formId: form.id,
          stationOrGroup: form.stationGroupName,
          hazardFamily: 'physical_lux',
          parameterNameFa: `روشنایی (${form.iesnaTaskTitle})`,
          measuredDisplay: `میانگین ${form.overallAvgLux} لوکس | یکنواختی ${form.uniformityIndex}`,
          twaDisplay: `${form.overallAvgLux} Lux`,
          oelDisplay: `≥ ${form.requiredLux} Lux (U≥${form.uniformityThreshold})`,
          numericMeasured: form.overallAvgLux,
          numericOel: form.requiredLux,
          unitLabel: 'Lux',
          methodOrDevice: form.luxMeterModel,
          status: form.status
        });
      } else if (form.formType === 'vibration') {
        rows.push({
          id: `${unit.id}_${form.id}`,
          unitId: unit.id,
          unitName: unit.unitName,
          formId: form.id,
          stationOrGroup: form.jobGroupName,
          hazardFamily: 'physical_vibration',
          parameterNameFa: form.vibrationMode === 'wbv' ? 'ارتعاش تمام بدن (WBV)' : 'ارتعاش دست و بازو (HAV)',
          measuredDisplay: `A(8)=${form.a8} m/s² (کل=${form.aTotal})`,
          twaDisplay: `${form.a8} m/s²`,
          oelDisplay: `AL: ${form.actionLevelLimit} | OEL: ${form.oelLimit}`,
          numericMeasured: form.a8,
          numericOel: form.oelLimit,
          unitLabel: 'm/s²',
          methodOrDevice: form.instrumentModel,
          status: form.status
        });
      } else if (form.formType === 'particulate_gravimetric') {
        const fam =
          form.subType === 'silica_crystalline'
            ? 'chemical_silica'
            : form.subType === 'oil_mist'
            ? 'chemical_oil_mist'
            : form.subType === 'asbestos_fibers'
            ? 'chemical_asbestos'
            : 'chemical_dust';
        rows.push({
          id: `${unit.id}_${form.id}`,
          unitId: unit.id,
          unitName: unit.unitName,
          formId: form.id,
          stationOrGroup: form.jobGroupName,
          hazardFamily: fam,
          parameterNameFa: form.title,
          measuredDisplay: `${form.concentration} ${form.unitLabel}`,
          twaDisplay: `${form.twa8h} ${form.unitLabel}`,
          oelDisplay: `${form.adjustedOel} ${form.unitLabel}`,
          numericMeasured: form.twa8h,
          numericOel: form.adjustedOel,
          unitLabel: form.unitLabel,
          methodOrDevice: form.methodCode,
          status: form.status
        });
      } else if (form.formType === 'metal_fumes_16') {
        const exceededEls = form.elements.filter(e => e.status === 'exceeded' || e.status === 'danger');
        const activeEls = exceededEls.length > 0 ? exceededEls : form.elements.filter(e => e.twaMgM3 > 0).slice(0, 3);
        const topSummary =
          activeEls.length > 0
            ? activeEls.map(e => `${e.symbol}: ${e.twaMgM3}/${e.adjustedOelMgM3}`).join(' | ')
            : 'تمام ۱۶ عنصر زیر حد مجاز';
        const worstEl =
          [...form.elements].sort((a, b) => b.twaMgM3 / (b.adjustedOelMgM3 || 1) - a.twaMgM3 / (a.adjustedOelMgM3 || 1))[0];
        rows.push({
          id: `${unit.id}_${form.id}`,
          unitId: unit.id,
          unitName: unit.unitName,
          formId: form.id,
          stationOrGroup: form.jobGroupName,
          hazardFamily: 'chemical_metals',
          parameterNameFa: `فیوم و فلزات ۱۶گانه (${form.exceededElementsCount} مورد غیرمجاز)`,
          measuredDisplay: topSummary,
          twaDisplay: worstEl ? `${worstEl.symbol}: ${worstEl.twaMgM3} mg/m³` : '۰',
          oelDisplay: worstEl ? `${worstEl.symbol}: ${worstEl.adjustedOelMgM3} mg/m³` : 'طبق جدول',
          numericMeasured: worstEl ? worstEl.twaMgM3 : 0,
          numericOel: worstEl ? worstEl.adjustedOelMgM3 : 1,
          unitLabel: 'mg/m³',
          methodOrDevice: form.methodCode,
          status: form.status
        });
      } else if (form.formType === 'chemical_btex') {
        const topAn =
          [...form.analytes].sort((a, b) => b.twaPpm / (b.adjustedOelPpm || 1) - a.twaPpm / (a.adjustedOelPpm || 1))[0];
        rows.push({
          id: `${unit.id}_${form.id}`,
          unitId: unit.id,
          unitName: unit.unitName,
          formId: form.id,
          stationOrGroup: form.jobGroupName,
          hazardFamily: 'chemical_btex',
          parameterNameFa: `حلال‌های آروماتیک BTEX`,
          measuredDisplay: form.analytes
            .filter(a => a.twaPpm > 0 || a.status !== 'compliant')
            .map(a => `${a.nameFa}: ${a.twaPpm} ppm`)
            .join(' | ') || 'ناچیز / زیر حد تشخیص',
          twaDisplay: topAn ? `${topAn.nameFa}: ${topAn.twaPpm} ppm` : '۰',
          oelDisplay: topAn ? `${topAn.adjustedOelPpm} ppm` : '۲ ppm',
          numericMeasured: topAn ? topAn.twaPpm : 0,
          numericOel: topAn ? topAn.adjustedOelPpm : 20,
          unitLabel: 'ppm',
          methodOrDevice: form.methodCode,
          status: form.status
        });
      } else if (form.formType === 'chemical_gas') {
        const readingsTxt = form.readings.map(r => `${r.gasCode}: ${r.measuredValue}${r.unit}`).join(' | ');
        const co = form.readings.find(r => r.gasCode === 'CO') || form.readings[0];
        rows.push({
          id: `${unit.id}_${form.id}`,
          unitId: unit.id,
          unitName: unit.unitName,
          formId: form.id,
          stationOrGroup: form.stationName,
          hazardFamily: 'chemical_gas',
          parameterNameFa: `گازهای محیطی (${form.title})`,
          measuredDisplay: readingsTxt,
          twaDisplay: co ? `${co.gasCode}: ${co.measuredValue} ${co.unit}` : '—',
          oelDisplay: co ? `${co.oelMax} ${co.unit}` : '—',
          numericMeasured: co ? co.measuredValue : 0,
          numericOel: co ? co.oelMax : 25,
          unitLabel: co ? co.unit : 'ppm',
          methodOrDevice: form.instrumentModel,
          status: form.status
        });
      } else if (form.formType === 'ergonomics') {
        rows.push({
          id: `${unit.id}_${form.id}`,
          unitId: unit.id,
          unitName: unit.unitName,
          formId: form.id,
          stationOrGroup: form.jobGroupName,
          hazardFamily: 'ergonomics',
          parameterNameFa: `ارگونومی ${form.method} (${form.workerName})`,
          measuredDisplay: `امتیاز نهایی: ${form.finalScore} (${form.riskLabelFa})`,
          twaDisplay: `امتیاز ${form.finalScore}`,
          oelDisplay: form.method === 'ROSA' ? '< ۵ مناسب' : '≤ ۳ قابل قبول',
          numericMeasured: form.finalScore,
          numericOel: form.method === 'ROSA' ? 5 : 3,
          unitLabel: 'امتیاز',
          methodOrDevice: `${form.method} Standard`,
          status: form.status
        });
      }
    }
  }

  return rows;
}

// Auto-Generate Expert Technical Narrative per Unit (Matching Sample Report Style)
export function generateUnitExpertInterpretation(unit: HygieneUnitReport): string {
  const parts: string[] = [];
  parts.push(
    `بر اساس پایش و اندازه‌گیری تخصصی عوامل زیان‌آور در «${unit.unitName}» (با ابعاد ${unit.lengthM}×${unit.widthM}×${unit.heightM} متر و تعداد ${unit.employeeCount} نفر شاغل در ${unit.shiftsCount} شیفت کاری ${unit.shiftHours} ساعته):`
  );

  let hasIssues = false;
  for (const form of unit.forms) {
    if (form.formType === 'noise') {
      if (form.status === 'exceeded' || form.status === 'danger') {
        hasIssues = true;
        parts.push(
          `• تراز صوتی مواجهه گروه شغلی «${form.jobGroupName}» معادل ${form.leq8h} dB(A) و دوز ${form.totalDosePct}٪ بوده که از حد مجاز کشوری (۸۵ دسی‌بل) فراتر است (حداکثر زمان مواجهه مجاز بدون حفاظت شنوایی: ${form.allowedExposureSummary}).`
        );
      } else if (form.status === 'action_level') {
        hasIssues = true;
        parts.push(
          `• تراز صوتی در «${form.jobGroupName}» برابر ${form.leq8h} dB(A) و در محدوده سطح اقدام (۸۲ تا ۸۵ دسی‌بل) قرار دارد که اجرای برنامه حفاظت شنوایی و ادیومتری دوره‌ای را الزامی می‌سازد.`
        );
      } else {
        parts.push(`• تراز فشار صوت در ایستگاه «${form.jobGroupName}» (${form.leq8h} dB(A)) در محدوده مجاز و استاندارد قرار دارد.`);
      }
    } else if (form.formType === 'lighting') {
      if (form.status === 'compliant') {
        parts.push(
          `• شدت روشنایی در «${form.stationGroupName}» با میانگین ${form.overallAvgLux} لوکس و ضریب یکنواختی ${form.uniformityIndex} منطبق بر استاندارد ${form.iesnaTaskTitle} (حداقل ${form.requiredLux} لوکس) و مطلوب ارزیابی شد.`
        );
      } else {
        hasIssues = true;
        parts.push(
          `• وضعیت روشنایی در «${form.stationGroupName}» (میانگین ${form.overallAvgLux} لوکس، حداقل ${form.minLux} لوکس، یکنواختی ${form.uniformityIndex}) پایین‌تر از حد مطلوب استاندارد (${form.requiredLux} لوکس / یکنواختی ≥ ${form.uniformityThreshold}) است و نیازمند اصلاح چیدمان یا تعویض منابع نوری معیوب (${form.defectiveLampsCount} عدد) می‌باشد.`
        );
      }
    } else if (form.formType === 'vibration') {
      if (form.status === 'exceeded') {
        hasIssues = true;
        parts.push(
          `• شتاب معادل ارتعاش در «${form.jobGroupName}» به مقدار A(8)=${form.a8} m/s² از حد مجاز استاندارد (${form.oelLimit} m/s²) تجاوز نموده و مداخله مهندسی و چرخش کاری فوری ضروری است.`
        );
      } else if (form.status === 'action_level') {
        hasIssues = true;
        parts.push(
          `• میزان ارتعاش در «${form.jobGroupName}» برابر ${form.a8} m/s² و در محدوده سطح اقدام (بین ${form.actionLevelLimit} تا ${form.oelLimit}) قرار دارد.`
        );
      } else {
        parts.push(`• ارتعاش ${form.vibrationMode === 'wbv' ? 'تمام بدن' : 'دست و بازو'} در «${form.jobGroupName}» (${form.a8} m/s²) کمتر از سطح اقدام و مجاز است.`);
      }
    } else if (form.formType === 'particulate_gravimetric') {
      if (form.status === 'exceeded' || form.status === 'danger') {
        hasIssues = true;
        parts.push(
          `• غلظت میانگین وزنی-زمانی (TWA) «${form.title}» به روش ${form.methodCode} برابر ${form.twa8h} ${form.unitLabel} بوده که از حد مجاز تعدیل‌شده (${form.adjustedOel} ${form.unitLabel}) بالاتر است.`
        );
      } else {
        parts.push(
          `• نتایج پایش «${form.title}» (${form.twa8h} ${form.unitLabel}) کمتر از حد مجاز (${form.adjustedOel} ${form.unitLabel}) و قابل قبول می‌باشد.`
        );
      }
    } else if (form.formType === 'metal_fumes_16') {
      const exceeded = form.elements.filter(e => e.status === 'exceeded' || e.status === 'danger');
      if (exceeded.length > 0) {
        hasIssues = true;
        parts.push(
          `• در آنالیز ۱۶ عنصر فلزی به روش ${form.methodCode}، غلظت عناصر (${exceeded.map(e => `${e.nameFa}: ${e.twaMgM3} از حد ${e.adjustedOelMgM3}`).join('، ')}) بیش از حد مجاز گزارش شد.`
        );
      } else {
        parts.push(`• کلیه ۱۶ عنصر فلزی و فیوم‌های جوشکاری/سنگ‌زنی در این واحد در محدوده مجاز استاندارد می‌باشند.`);
      }
    } else if (form.formType === 'chemical_btex') {
      const exceeded = form.analytes.filter(a => a.status === 'exceeded' || a.status === 'danger');
      if (exceeded.length > 0) {
        hasIssues = true;
        parts.push(
          `• در پایش بخارات آلی BTEX (روش ${form.methodCode})، آلاینده‌های ${exceeded.map(a => `${a.nameFa} (${a.twaPpm} ppm)`).join('، ')} فراتر از حد مجاز تعدیل‌شده قرار دارند.`
        );
      } else {
        parts.push(`• غلظت حلال‌های آروماتیک BTEX (بنزن، تولوئن، اتیل‌بنزن و زایلن‌ها) زیر حد مجاز مواجهه شغلی است.`);
      }
    } else if (form.formType === 'ergonomics') {
      if (form.status !== 'compliant') {
        hasIssues = true;
        parts.push(
          `• ارزیابی ارگونومیک ایستگاه «${form.jobGroupName}» به روش ${form.method} با امتیاز ${form.finalScore} در وضعیت «${form.riskLabelFa}» قرار گرفته است.`
        );
      } else {
        parts.push(`• وضعیت ارگونومیک در «${form.jobGroupName}» (${form.method} = ${form.finalScore}) مطلوب است.`);
      }
    }
  }

  if (hasIssues) {
    parts.push('جمع‌بندی: اجرای اقدامات کنترلی مهندسی (تهویه موضعی، آکوستیک، بازطراحی ایستگاه) در اولویت نخست و تکمیل کنترل‌های اداری و حفاظت فردی تا زمان پایش مجدد توصیه می‌گردد.');
  } else {
    parts.push('جمع‌بندی: تمامی پارامترهای پایش‌شده در این واحد منطبق بر استانداردهای وزارت بهداشت بوده و تداوم پایش دوره‌ای سالانه کافی است.');
  }

  return parts.join('\n');
}

export const COMPLIANCE_STATUS_META: Record<
  OelComplianceStatus,
  { labelFa: string; bgClass: string; textClass: string; borderClass: string }
> = {
  compliant: {
    labelFa: 'مجاز / مطلوب',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200'
  },
  action_level: {
    labelFa: 'سطح اقدام (AL)',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-300'
  },
  caution: {
    labelFa: 'نیازمند اصلاح / احتیاط',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-300'
  },
  exceeded: {
    labelFa: 'غیرمجاز (تجاوز از OEL)',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-700',
    borderClass: 'border-rose-300'
  },
  danger: {
    labelFa: 'خطر / بحرانی فوری',
    bgClass: 'bg-red-100',
    textClass: 'text-red-900',
    borderClass: 'border-red-400'
  },
  table_ref: {
    labelFa: 'مطابق جدول مرجع',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-800',
    borderClass: 'border-sky-200'
  }
};

export type DefectChemicalSubgroup =
  | 'btex'
  | 'metal_fumes'
  | 'silica'
  | 'oil_mist'
  | 'dust_asbestos'
  | 'ambient_gas'
  | 'physical_noise'
  | 'physical_lux'
  | 'physical_vibration'
  | 'ergonomics';

export interface HygieneDetailedDefect {
  id: string;
  domain: 'chemical' | 'physical_ergonomic';
  subgroup: DefectChemicalSubgroup;
  subgroupLabelFa: string;
  unitId: string;
  unitName: string;
  unitCode: string;
  stationOrGroup: string;
  exposedCount: number;
  agentNameFa: string;
  measuredText: string;
  oelText: string;
  methodOrDevice: string;
  status: OelComplianceStatus;
  recommendedControlFa: string;
}

export const DEFECT_SUBGROUP_LABELS: Record<DefectChemicalSubgroup, string> = {
  btex: 'حلال‌های آلی و آروماتیک (BTEX)',
  metal_fumes: 'فیوم‌ها و عناصر فلزی ۱۶گانه',
  silica: 'سیلیس کریستالی آزاد (SiO₂)',
  oil_mist: 'میست روغن و سیالات برش',
  dust_asbestos: 'گرد و غبار و الیاف آزبست',
  ambient_gas: 'گازهای محیطی و سمی',
  physical_noise: 'صوت و تراز فشار صوت (dBA)',
  physical_lux: 'شدت روشنایی و یکنواختی نور (Lux)',
  physical_vibration: 'ارتعاش (WBV / HAV)',
  ergonomics: 'ارگونومی ایستگاه کار (REBA / ROSA)'
};

function isDefectStatus(s: OelComplianceStatus): boolean {
  return s === 'exceeded' || s === 'danger' || s === 'action_level' || s === 'caution';
}

export function extractDetailedDefectsFromVersion(
  version: HygieneReportVersion
): HygieneDetailedDefect[] {
  const defects: HygieneDetailedDefect[] = [];

  for (const unit of version.units) {
    const unitControlHint =
      unit.engineeringRecommendations ||
      'اجرای کنترل مهندسی منبع، تهویه موضعی (LEV) و بازنگری ایستگاه کاری';

    for (const form of unit.forms) {
      if (form.formType === 'chemical_btex') {
        for (const an of form.analytes) {
          if (isDefectStatus(an.status)) {
            defects.push({
              id: `def_${unit.id}_${form.id}_${an.analyteKey}`,
              domain: 'chemical',
              subgroup: 'btex',
              subgroupLabelFa: DEFECT_SUBGROUP_LABELS.btex,
              unitId: unit.id,
              unitName: unit.unitName,
              unitCode: unit.unitCode,
              stationOrGroup: form.jobGroupName,
              exposedCount: form.exposedCount,
              agentNameFa: `${an.nameFa} (${an.nameEn})`,
              measuredText: `${an.twaPpm} ppm`,
              oelText: `${an.adjustedOelPpm} ppm`,
              methodOrDevice: form.methodCode,
              status: an.status,
              recommendedControlFa: `بهسازی سیستم تهویه مکنده موضعی کابین پاشش و پایش نشت حلال — ${unitControlHint}`
            });
          }
        }
      } else if (form.formType === 'metal_fumes_16') {
        for (const el of form.elements) {
          if (isDefectStatus(el.status)) {
            defects.push({
              id: `def_${unit.id}_${form.id}_${el.symbol}`,
              domain: 'chemical',
              subgroup: 'metal_fumes',
              subgroupLabelFa: DEFECT_SUBGROUP_LABELS.metal_fumes,
              unitId: unit.id,
              unitName: unit.unitName,
              unitCode: unit.unitCode,
              stationOrGroup: form.jobGroupName,
              exposedCount: form.exposedCount,
              agentNameFa: `فیوم ${el.nameFa} (${el.symbol})`,
              measuredText: `${el.twaMgM3} mg/m³`,
              oelText: `${el.adjustedOelMgM3} mg/m³`,
              methodOrDevice: form.methodCode,
              status: el.status,
              recommendedControlFa: `نصب هود مکنده موضعی نزدیک قوس جوشکاری/سنگ‌زنی و کنترل ریسک ${el.healthEffectSummary}`
            });
          }
        }
      } else if (form.formType === 'particulate_gravimetric') {
        if (isDefectStatus(form.status)) {
          const subgroup: DefectChemicalSubgroup =
            form.subType === 'silica_crystalline'
              ? 'silica'
              : form.subType === 'oil_mist'
              ? 'oil_mist'
              : 'dust_asbestos';
          defects.push({
            id: `def_${unit.id}_${form.id}_${form.subType}`,
            domain: 'chemical',
            subgroup,
            subgroupLabelFa: DEFECT_SUBGROUP_LABELS[subgroup],
            unitId: unit.id,
            unitName: unit.unitName,
            unitCode: unit.unitCode,
            stationOrGroup: form.jobGroupName,
            exposedCount: form.exposedCount,
            agentNameFa: form.title,
            measuredText: `${form.twa8h} ${form.unitLabel}`,
            oelText: `${form.adjustedOel} ${form.unitLabel}`,
            methodOrDevice: form.methodCode,
            status: form.status,
            recommendedControlFa: unitControlHint
          });
        }
      } else if (form.formType === 'chemical_gas') {
        for (const r of form.readings) {
          if (isDefectStatus(r.status)) {
            defects.push({
              id: `def_${unit.id}_${form.id}_${r.gasCode}`,
              domain: 'chemical',
              subgroup: 'ambient_gas',
              subgroupLabelFa: DEFECT_SUBGROUP_LABELS.ambient_gas,
              unitId: unit.id,
              unitName: unit.unitName,
              unitCode: unit.unitCode,
              stationOrGroup: form.stationName,
              exposedCount: form.exposedCount,
              agentNameFa: r.gasNameFa,
              measuredText: `${r.measuredValue} ${r.unit}`,
              oelText: `${r.oelMin !== undefined ? `${r.oelMin}–` : ''}${r.oelMax} ${r.unit}`,
              methodOrDevice: form.instrumentModel,
              status: r.status,
              recommendedControlFa: `بررسی آب‌بندی خطوط و فعال‌سازی دتکتور و تهویه اضطراری گاز در ${unit.unitName}`
            });
          }
        }
      } else if (form.formType === 'noise' && isDefectStatus(form.status)) {
        defects.push({
          id: `def_${unit.id}_${form.id}_noise`,
          domain: 'physical_ergonomic',
          subgroup: 'physical_noise',
          subgroupLabelFa: DEFECT_SUBGROUP_LABELS.physical_noise,
          unitId: unit.id,
          unitName: unit.unitName,
          unitCode: unit.unitCode,
          stationOrGroup: form.jobGroupName,
          exposedCount: form.exposedCount,
          agentNameFa: form.title,
          measuredText: `Leq ${form.leq8h} dB(A) (دوز ${form.totalDosePct}٪)`,
          oelText: `${form.oelLimitDb} dB(A)`,
          methodOrDevice: form.slmModel,
          status: form.status,
          recommendedControlFa: `محصورسازی منبع صدا، بهسازی اتاقک آکوستیک و اجرای برنامه حفاظت شنوایی`
        });
      } else if (form.formType === 'lighting' && isDefectStatus(form.status)) {
        defects.push({
          id: `def_${unit.id}_${form.id}_lux`,
          domain: 'physical_ergonomic',
          subgroup: 'physical_lux',
          subgroupLabelFa: DEFECT_SUBGROUP_LABELS.physical_lux,
          unitId: unit.id,
          unitName: unit.unitName,
          unitCode: unit.unitCode,
          stationOrGroup: form.stationGroupName,
          exposedCount: form.exposedCount,
          agentNameFa: form.title,
          measuredText: `میانگین ${form.overallAvgLux} Lux (حداقل ${form.minLux})`,
          oelText: `≥ ${form.requiredLux} Lux`,
          methodOrDevice: form.luxMeterModel,
          status: form.status,
          recommendedControlFa: `تعویض ${form.defectiveLampsCount} چراغ معیوب و بازچیدمان منابع روشنایی سالن`
        });
      } else if (form.formType === 'vibration' && isDefectStatus(form.status)) {
        defects.push({
          id: `def_${unit.id}_${form.id}_vib`,
          domain: 'physical_ergonomic',
          subgroup: 'physical_vibration',
          subgroupLabelFa: DEFECT_SUBGROUP_LABELS.physical_vibration,
          unitId: unit.id,
          unitName: unit.unitName,
          unitCode: unit.unitCode,
          stationOrGroup: form.jobGroupName,
          exposedCount: form.exposedCount,
          agentNameFa: form.title,
          measuredText: `A(8)=${form.a8} m/s²`,
          oelText: `${form.oelLimit} m/s²`,
          methodOrDevice: form.instrumentModel,
          status: form.status,
          recommendedControlFa: `استفاده از دسته ضد ارتعاش، بالشتک تعلیق صندلی و کاهش زمان مواجهه پیوسته`
        });
      } else if (form.formType === 'ergonomics' && isDefectStatus(form.status)) {
        defects.push({
          id: `def_${unit.id}_${form.id}_ergo`,
          domain: 'physical_ergonomic',
          subgroup: 'ergonomics',
          subgroupLabelFa: DEFECT_SUBGROUP_LABELS.ergonomics,
          unitId: unit.id,
          unitName: unit.unitName,
          unitCode: unit.unitCode,
          stationOrGroup: form.jobGroupName,
          exposedCount: form.exposedCount,
          agentNameFa: `${form.title} (${form.workerName})`,
          measuredText: `امتیاز ${form.finalScore} (${form.riskLabelFa})`,
          oelText: form.method === 'ROSA' ? '< ۵ مناسب' : '≤ ۳ قابل قبول',
          methodOrDevice: `${form.method} Standard`,
          status: form.status,
          recommendedControlFa: `تنظیم ارتفاع میز کار، بالابر کمکی قطعه و اصلاح پوسچر ایستگاه`
        });
      }
    }
  }

  return defects;
}

