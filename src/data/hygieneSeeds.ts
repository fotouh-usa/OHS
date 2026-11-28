// ============================================================================
// Occupational Hygiene Versioned Seed Data (داده‌های نمونه گزارش‌های سالانه پایش)
// Includes multi-year versions (1401 & 1402) for YoY Comparison, Full Dynamic Forms,
// Assessor Organization Headers, Calibrated Instruments, and Expert Interpretations.
// ============================================================================

import {
  AssessorOrganizationProfile,
  HygieneFormRecord,
  HygieneReportVersion,
  HygieneUnitHazardMatrix,
  HygieneUnitReport,
  LightingGridCell
} from '../types';
import {
  createDefaultBtexRows,
  createDefaultMetalFumeRows
} from './oelStandards';
import {
  generateUnitExpertInterpretation,
  recalculateForm
} from '../utils/hygieneCalculations';

const DEFAULT_MATRIX = (overrides: Partial<HygieneUnitHazardMatrix> = {}): HygieneUnitHazardMatrix => ({
  noise: false,
  lighting: false,
  vibration: false,
  radiation: false,
  thermalStress: false,
  emfWaves: false,
  dust: false,
  metalFumes: false,
  solventsBtex: false,
  oilMist: false,
  silica: false,
  asbestos: false,
  ambientGases: false,
  acidsAlkalisOther: false,
  ergonomicsReba: false,
  ergonomicsRosa: false,
  ergonomicsRulaQecWisha: false,
  ...overrides
});

export const DEFAULT_ASSESSOR_PROFILE: AssessorOrganizationProfile = {
  companyName: 'شرکت خدمات مهندسی بهداشت حرفه‌ای آرمان سلامت و پایش کار',
  registrationNumber: '۸۹۶۶',
  logoText: 'آرمان سلامت',
  address: 'یزد / تهران — بلوار دانشجو، ساختمان مهندسی پایش سلامت کار، پلاک ۲۴',
  phone: '۰۳۵-۳۸۲۴۱۰۹۰',
  website: 'www.armansalamat-ohs.ir',
  email: 'lab@armansalamat-ohs.ir',
  trackingCode: '۱۱۶۶۴۱۳۶',
  supervisionId: '۱۵۰۹۴۸_۱۷۶۸',
  accreditedLabName: 'آزمایشگاه همکار و معتمد وزارت بهداشت (پایاپرداز محیط / ایمن شاخص شریف)',
  technicalManagerName: 'مهندس حامد اسلامی — کارشناس ارشد بهداشت حرفه‌ای',
  assessorTeamNames: 'مهندس سمیرا کاظمی، مهندس حامد اسلامی، کارشناس آزمایشگاه شیمی محیط',
  instruments: [
    {
      id: 'inst_slm',
      name: 'ترازسنج صدا و آنالایزر اکتاو-باند',
      model: 'TES-1358A / TES-1356 Calibrator',
      serialNumber: 'SN-1358-8841',
      calibrationMethod: 'external_accredited',
      calibrationDate: '۱۴۰۲/۰۹/۱۴',
      validUntil: '۱۴۰۳/۰۹/۱۴'
    },
    {
      id: 'inst_lux',
      name: 'لوکس‌متر دیجیتال کالیبره‌شده',
      model: 'TES-1334 Digital Lux Meter',
      serialNumber: 'SN-1334-4092',
      calibrationMethod: 'external_accredited',
      calibrationDate: '۱۴۰۲/۰۸/۲۰',
      validUntil: '۱۴۰۳/۰۸/۲۰'
    },
    {
      id: 'inst_vib',
      name: 'ارتعاش‌سنج سه‌محوره انسان (WBV / HAV)',
      model: 'SVANTEK 106 + Seat Pad SV38V',
      serialNumber: 'SN-SV106-912',
      calibrationMethod: 'external_accredited',
      calibrationDate: '۱۴۰۲/۱۰/۰۲',
      validUntil: '۱۴۰۳/۱۰/۰۲'
    },
    {
      id: 'inst_pump',
      name: 'پمپ نمونه‌بردار فردی و روتامتر کالیبراسیون',
      model: 'SKC AirChek XR5000 + Rotameter',
      serialNumber: 'SN-SKC-550',
      calibrationMethod: 'internal_calibrator',
      calibrationDate: '۱۴۰۲/۱۱/۱۵',
      validUntil: '۱۴۰۳/۱۱/۱۵'
    }
  ]
};

function buildLuxGrid(rows: number, cols: number, values: number[], obstacleCells: number[] = []): LightingGridCell[] {
  const cells: LightingGridCell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const lux = values[idx] ?? 220;
      const isObstacle = obstacleCells.includes(idx);
      cells.push({
        row: r,
        col: c,
        label: `R${r + 1}-C${c + 1}`,
        lux,
        isObstacle,
        hasLamp: !isObstacle && (r % 2 === 0 && c % 2 === 1)
      });
    }
  }
  return cells;
}

function finalizeUnit(unit: Omit<HygieneUnitReport, 'expertInterpretation'> & { expertInterpretation?: string }): HygieneUnitReport {
  const forms = unit.forms.map(f => recalculateForm(f));
  const draft: HygieneUnitReport = {
    ...unit,
    forms,
    expertInterpretation: unit.expertInterpretation || ''
  };
  return {
    ...draft,
    expertInterpretation: unit.expertInterpretation || generateUnitExpertInterpretation(draft)
  };
}

export function createSeedHygieneVersions(companyId: string): HygieneReportVersion[] {
  const isPetro = companyId === 'comp_petro';
  const clientName = isPetro
    ? 'پتروشیمی پایا شیمی سپهر'
    : 'مجتمع صنایع فولاد و نورد البرز';
  const employerName = isPetro ? 'دکتر مریم سجادی' : 'مهندس جهانگیر بیات';
  const activityType = isPetro
    ? 'پتروشیمی، فرآورش حلال‌ها و مخازن تحت فشار (تولیدی-شیمیایی)'
    : 'تولید و نورد فولاد، ماشین‌کاری سنگین، ورق‌کاری و مونتاژ صنعتی (تولیدی)';
  const address = isPetro
    ? 'منطقه ویژه اقتصادی ماهشهر، سایت ۴ الفین'
    : 'شهرک صنعتی کاسپین، بلوار فن‌آوران، پلاک ۱۲';
  const phone = isPetro ? '۰۶۱-۵۲۲۳۴۰۰۱' : '۰۲۸-۳۳۶۸۹۲۰۰';

  // ---------------- VERSION 1402 (FULL REFERENCE REPORT) ----------------
  const unitHall1Forms_1402: HygieneFormRecord[] = [
    recalculateForm({
      id: 'frm_h1_noise',
      formType: 'noise',
      title: 'اندازه‌گیری تراز فشار صوت اپراتور کوره و جرثقیل',
      jobGroupName: 'اپراتور کوره قوس و سکوی ریخته‌گری',
      exposedCount: 18,
      shiftDurationHours: 8,
      exposureDurationHours: 8,
      workConditionNormal: true,
      noiseSourcesDescription: 'قوس الکتریکی کوره، فن غبارگیر بگ‌هاوس، جرثقیل سقفی ۵۰ تن و ضربات شارژ قراضه',
      floorType: 'بتن مسلح صنعتی',
      wallType: 'ساندویچ‌پانل و بلوک بتنی',
      ceilingType: 'سقف سوله فلزی بلند با نورگیر',
      audiometryPerformed: true,
      earPpeType: 'گوشی ایرماف 3M Peltor X4A + ایرپلاگ فومی (حفاظت دوبل)',
      trainingProvided: true,
      slmModel: 'TES-1358A',
      slmCalibrationMethod: 'کالیبراسیون خارجی با کالیبراتور TES-1356',
      weightingNetwork: 'A',
      responseSpeed: 'Slow',
      segments: [
        { id: 'seg_1', locationName: 'سکوی کنترل و پاتیل‌ریزی', splDb: 95.4, exposureHours: 3.5, allowedHours: 0, dosePct: 0 },
        { id: 'seg_2', locationName: 'اتاقک آکوستیک اپراتور کوره', splDb: 74.0, exposureHours: 2.5, allowedHours: 0, dosePct: 0 },
        { id: 'seg_3', locationName: 'مسیر تردد و نمونه‌گیری شمش', splDb: 91.2, exposureHours: 2.0, allowedHours: 0, dosePct: 0 }
      ],
      octaveBands: [
        { hz: 63, db: 86 },
        { hz: 125, db: 88 },
        { hz: 250, db: 90 },
        { hz: 500, db: 91 },
        { hz: 1000, db: 92 },
        { hz: 2000, db: 89 },
        { hz: 4000, db: 84 },
        { hz: 8000, db: 76 }
      ],
      leq8h: 0,
      totalDosePct: 0,
      allowedExposureSummary: '',
      actionLevel82Exceeded: true,
      oelLimitDb: 85,
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_h1_lux',
      formType: 'lighting',
      title: 'سنجش روشنایی عمومی و موضعی سالن ۱ (پاتیل و کنترل)',
      stationGroupName: 'سالن ذوب و کنترل پاتیل',
      exposedCount: 18,
      measurementTimeOfDay: 'day',
      weatherCondition: 'sunny',
      windowCleanliness: 'medium',
      lampCleanliness: 'medium',
      reflectionControl: 'suitable',
      lightingSourceType: 'mixed',
      windowAreaM2: 48,
      lampInstallHeightM: 11.5,
      defectiveLampsCount: 3,
      iesnaTaskCode: 'IES-M200',
      iesnaTaskTitle: 'کارهای صنعتی درشت (ریخته‌گری و پاتیل‌ریزی)',
      requiredLux: 200,
      luxMeterModel: 'TES-1334',
      stations: [
        { id: 'st_1', pointCode: 'L-101', pointName: 'ایستگاه تابلو فرمان کوره', taskArea: 'موضعی', lampDescription: 'پروژکتور LED 200W', reading1: 285, reading2: 292, reading3: 288, meanLux: 0, requiredLux: 200, status: 'compliant' },
        { id: 'st_2', pointCode: 'L-102', pointName: 'سکوی ریخته‌گری مداوم', taskArea: 'عمومی', lampDescription: 'های‌بی LED 150W', reading1: 215, reading2: 222, reading3: 218, meanLux: 0, requiredLux: 200, status: 'compliant' },
        { id: 'st_3', pointCode: 'L-103', pointName: 'راهروی پشت بگ‌هاوس (منطقه تاریک)', taskArea: 'عمومی', lampDescription: 'چراغ معیوب/کم‌نور', reading1: 112, reading2: 118, reading3: 115, meanLux: 0, requiredLux: 200, status: 'exceeded' }
      ],
      gridRows: 3,
      gridCols: 5,
      gridCells: buildLuxGrid(3, 5, [285, 260, 240, 220, 205, 250, 290, 218, 195, 165, 190, 175, 145, 115, 118], [6]),
      overallAvgLux: 0,
      minLux: 0,
      uniformityIndex: 0,
      uniformityThreshold: 0.6,
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_h1_silica',
      formType: 'particulate_gravimetric',
      title: 'سیلیس کریستالی آزاد قابل تنفس (SiO₂) — غبارگیر کوره',
      subType: 'silica_crystalline',
      jobGroupName: 'اپراتور نسوزکاری و تخلیه سرباره',
      exposedCount: 8,
      shiftDurationHours: 8,
      overtimeHoursPerWeek: 4,
      adjustmentMethod: 'irsst_group',
      irsstGroup: '4',
      methodCode: 'NIOSH 7601/7602',
      labSampleCode: 'LAB-1402-QZ-01',
      filterMedia: 'فیلتر PVC 37mm + سیکلون نایلونی ۱۰mm',
      flowBeforeLpm: 1.7,
      flowAfterLpm: 1.7,
      samplingDurationMin: 240,
      exposureDurationMin: 420,
      sampleWeightBeforeMg: 12.41,
      sampleWeightAfterMg: 12.426,
      blankWeightBeforeMg: 12.3,
      blankWeightAfterMg: 12.301,
      baseOel: 0.025,
      unitLabel: 'mg/m³',
      airVolumeL: 0,
      netWeightMg: 0,
      concentration: 0,
      twa8h: 0,
      adjustedOel: 0.025,
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_h1_gas',
      formType: 'chemical_gas',
      title: 'سنجش گازهای محیطی اطراف کوره و پاتیل',
      stationName: 'سکوی فوقانی کوره قوس',
      exposedCount: 18,
      instrumentModel: 'گازسنج چندگانه MSA ALTAIR 4XR',
      readings: [
        { id: 'g1', gasCode: 'CO', gasNameFa: 'منوکسید کربن (CO)', measuredValue: 18, unit: 'ppm', oelMax: 25, status: 'compliant' },
        { id: 'g2', gasCode: 'O2', gasNameFa: 'اکسیژن محیطی (O₂)', measuredValue: 20.7, unit: '%', oelMin: 19.5, oelMax: 23.5, status: 'compliant' },
        { id: 'g3', gasCode: 'CH4', gasNameFa: 'متان (CH₄)', measuredValue: 0, unit: 'ppm', oelMax: 1000, status: 'compliant' },
        { id: 'g4', gasCode: 'H2S', gasNameFa: 'هیدروژن سولفید (H₂S)', measuredValue: 0, unit: 'ppm', oelMax: 1, status: 'compliant' }
      ],
      status: 'compliant'
    })
  ];

  // Hall 3: Machining & CNC (Oil Mist + Lighting + Noise Action Level + REBA)
  const metalRowsHall4 = createDefaultMetalFumeRows().map(row => {
    if (row.symbol === 'Mn') return { ...row, sampleUg: 14.5, blankUg: 0.2 };
    if (row.symbol === 'Fe') return { ...row, sampleUg: 1120, blankUg: 8 };
    if (row.symbol === 'Cr') return { ...row, sampleUg: 62, blankUg: 0.5 };
    if (row.symbol === 'Ni') return { ...row, sampleUg: 28, blankUg: 0.3 };
    if (row.symbol === 'Zn') return { ...row, sampleUg: 190, blankUg: 2 };
    if (row.symbol === 'Cu') return { ...row, sampleUg: 24, blankUg: 0.4 };
    if (row.symbol === 'Pb') return { ...row, sampleUg: 4.5, blankUg: 0.1 };
    return row;
  });

  const unitHall3Forms_1402: HygieneFormRecord[] = [
    recalculateForm({
      id: 'frm_h3_oilmist',
      formType: 'particulate_gravimetric',
      title: 'میست روغن و سیالات برش دستگاه‌های CNC (Oil Mist)',
      subType: 'oil_mist',
      jobGroupName: 'اپراتوران تراشکاری و فرز CNC',
      exposedCount: 24,
      shiftDurationHours: 9,
      overtimeHoursPerWeek: 6,
      adjustmentMethod: 'irsst_group',
      irsstGroup: '4',
      methodCode: 'NIOSH 5026',
      labSampleCode: 'LAB-1402-OM-08',
      filterMedia: 'فیلتر PVC 37mm + آنالیز FTIR',
      flowBeforeLpm: 2.0,
      flowAfterLpm: 2.0,
      samplingDurationMin: 210,
      exposureDurationMin: 450,
      sampleWeightBeforeMg: 14.1,
      sampleWeightAfterMg: 14.98,
      blankWeightBeforeMg: 14.05,
      blankWeightAfterMg: 14.055,
      baseOel: 5,
      unitLabel: 'mg/m³',
      airVolumeL: 0,
      netWeightMg: 0,
      concentration: 0,
      twa8h: 0,
      adjustedOel: 5,
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_h3_lux',
      formType: 'lighting',
      title: 'روشنایی خط ماشین‌کاری دقیق و کنترل کیفی',
      stationGroupName: 'ایستگاه‌های CNC و کولیس‌زنی',
      exposedCount: 24,
      measurementTimeOfDay: 'day',
      weatherCondition: 'partly_cloudy',
      windowCleanliness: 'clean',
      lampCleanliness: 'clean',
      reflectionControl: 'suitable',
      lightingSourceType: 'mixed',
      windowAreaM2: 64,
      lampInstallHeightM: 6.5,
      defectiveLampsCount: 0,
      iesnaTaskCode: 'IES-F300',
      iesnaTaskTitle: 'ماشین‌کاری متوسط و کنترل ابعادی',
      requiredLux: 300,
      luxMeterModel: 'TES-1334',
      stations: [
        { id: 's3_1', pointCode: 'L-301', pointName: 'دستگاه تراش CNC شماره ۱', taskArea: 'موضعی', lampDescription: 'LED خطی ۴۰ وات', reading1: 420, reading2: 435, reading3: 428, meanLux: 0, requiredLux: 300, status: 'compliant' },
        { id: 's3_2', pointCode: 'L-302', pointName: 'میز بازرسی میکرومتری', taskArea: 'موضعی', lampDescription: 'پنل LED دوگانه', reading1: 510, reading2: 525, reading3: 518, meanLux: 0, requiredLux: 300, status: 'compliant' },
        { id: 's3_3', pointCode: 'L-303', pointName: 'راهروی میانی خط ۲', taskArea: 'عمومی', lampDescription: 'های‌بی سقفی', reading1: 318, reading2: 326, reading3: 322, meanLux: 0, requiredLux: 300, status: 'compliant' }
      ],
      gridRows: 3,
      gridCols: 4,
      gridCells: buildLuxGrid(3, 4, [428, 390, 410, 440, 360, 518, 495, 385, 322, 340, 355, 370]),
      overallAvgLux: 0,
      minLux: 0,
      uniformityIndex: 0,
      uniformityThreshold: 0.6,
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_h3_ergo',
      formType: 'ergonomics',
      title: 'ارزیابی پوسچر بارگذاری قطعه روی دستگاه CNC (REBA)',
      method: 'REBA',
      jobGroupName: 'اپراتور دستگاه CNC',
      workerName: 'سعید کریمی',
      exposedCount: 24,
      durationMin: 45,
      rebaTrunk: 3,
      rebaNeck: 2,
      rebaLegs: 2,
      rebaLoad: 1,
      rebaUpperArm: 3,
      rebaLowerArm: 2,
      rebaWrist: 2,
      rebaCoupling: 1,
      rebaActivity: 1,
      finalScore: 0,
      actionLevel: 0,
      riskLabelFa: '',
      status: 'compliant'
    })
  ];

  // Hall 4: Sheet Metal / Welding / Polishing (Metal Fumes 16 + HAV Vibration + Dust)
  const unitHall4Forms_1402: HygieneFormRecord[] = [
    recalculateForm({
      id: 'frm_h4_metals',
      formType: 'metal_fumes_16',
      title: 'آنالیز ۱۶ عنصر فیوم جوشکاری و سنگ‌زنی استیل',
      jobGroupName: 'جوشکاران TIG/MIG و سنگ‌زن ورق',
      exposedCount: 16,
      labSampleCode: 'LAB-1402-MF-14',
      methodCode: 'NIOSH 7303 / OSHA ID-121',
      flowLpm: 2.0,
      samplingDurationMin: 240,
      exposureDurationMin: 420,
      shiftDurationHours: 8,
      overtimeHoursPerWeek: 6,
      adjustmentFactor: 0.85,
      elements: metalRowsHall4,
      airVolumeL: 0,
      exceededElementsCount: 0,
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_h4_hav',
      formType: 'vibration',
      title: 'ارتعاش دست و بازوی فرز انگشتی و سنگ فرز (HAV)',
      vibrationMode: 'hav',
      jobGroupName: 'پرداخت‌کاران و سنگ‌زن‌های بدنه توربین',
      exposedCount: 12,
      instrumentModel: 'SVANTEK 106',
      transducerModel: 'آداپتور سه‌محوره دسته ابزار SV105',
      weightingFilter: 'Wh (ISO 5349)',
      exposureHoursPerShift: 4.5,
      shiftDurationHours: 8,
      ax: 2.8,
      ay: 3.1,
      az: 2.4,
      aTotal: 0,
      a8: 0,
      actionLevelLimit: 2.5,
      oelLimit: 5.0,
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_h4_noise',
      formType: 'noise',
      title: 'صدای مواجهه در ایستگاه چکش‌کاری و فرزکاری',
      jobGroupName: 'ورق‌کار و پولیش‌کار',
      exposedCount: 16,
      shiftDurationHours: 8,
      exposureDurationHours: 8,
      workConditionNormal: true,
      noiseSourcesDescription: 'سنگ فرز بادی، چکش‌کاری بدنه فلزی و دستگاه پانچ',
      floorType: 'بتن با پوشش اپوکسی',
      wallType: 'آجری رنگ‌شده',
      ceilingType: 'سقف سوله عایق‌پشم‌شیشه',
      audiometryPerformed: true,
      earPpeType: 'ایرماف ۳M مدل Optime II',
      trainingProvided: true,
      slmModel: 'TES-1358A',
      slmCalibrationMethod: 'کالیبراسیون خارجی',
      weightingNetwork: 'A',
      responseSpeed: 'Slow',
      segments: [
        { id: 's4_1', locationName: 'میز سنگ‌زنی و جوشکاری', splDb: 87.6, exposureHours: 5.0, allowedHours: 0, dosePct: 0 },
        { id: 's4_2', locationName: 'بخش مونتاژ سرد', splDb: 77.5, exposureHours: 3.0, allowedHours: 0, dosePct: 0 }
      ],
      leq8h: 0,
      totalDosePct: 0,
      allowedExposureSummary: '',
      actionLevel82Exceeded: true,
      oelLimitDb: 85,
      status: 'compliant'
    })
  ];

  // Paint Shop: BTEX Charcoal Tube + Asbestos inspection (below OEL) + Lighting
  const btexPaintRows = createDefaultBtexRows().map(row => {
    if (row.analyteKey === 'benzene') return { ...row, frontUg: 64, backUg: 4, blankUg: 0.5 };
    if (row.analyteKey === 'toluene') return { ...row, frontUg: 2450, backUg: 140, blankUg: 4 };
    if (row.analyteKey === 'ethylbenzene') return { ...row, frontUg: 1950, backUg: 140, blankUg: 5 };
    if (row.analyteKey === 'mp_xylene') return { ...row, frontUg: 2400, backUg: 120, blankUg: 6 };
    if (row.analyteKey === 'o_xylene') return { ...row, frontUg: 850, backUg: 40, blankUg: 2 };
    return row;
  });

  const unitPaintForms_1402: HygieneFormRecord[] = [
    recalculateForm({
      id: 'frm_paint_btex',
      formType: 'chemical_btex',
      title: 'حلال‌های آروماتیک BTEX — کابین پاشش رنگ اپوکسی و تینر',
      jobGroupName: 'نقاش صنعتی و آماده‌ساز رنگ',
      exposedCount: 9,
      labSampleCode: 'LAB-1402-BTX-22',
      methodCode: 'NIOSH 1501 (لوله زغال فعال 100/50mg + GC-FID)',
      flowLpm: 0.2,
      samplingDurationMin: 180,
      exposureDurationMin: 420,
      shiftDurationHours: 8,
      overtimeHoursPerWeek: 4,
      adjustmentFactor: 0.9,
      analytes: btexPaintRows,
      airVolumeL: 0,
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_paint_lux',
      formType: 'lighting',
      title: 'شدت روشنایی سالن رنگ و بازرسی کیفیت پوشش',
      stationGroupName: 'اتاق پاشش و بازرسی رنگ',
      exposedCount: 9,
      measurementTimeOfDay: 'day',
      weatherCondition: 'sunny',
      windowCleanliness: 'clean',
      lampCleanliness: 'medium',
      reflectionControl: 'suitable',
      lightingSourceType: 'artificial',
      windowAreaM2: 0,
      lampInstallHeightM: 4.5,
      defectiveLampsCount: 1,
      iesnaTaskCode: 'IES-P500',
      iesnaTaskTitle: 'بازرسی رنگ و عیوب سطحی دقیق',
      requiredLux: 500,
      luxMeterModel: 'TES-1334',
      stations: [
        { id: 'sp_1', pointCode: 'L-P01', pointName: 'محدوده پاشش رنگ', taskArea: 'موضعی', lampDescription: 'چراغ ضدانفجار Ex-d LED', reading1: 445, reading2: 452, reading3: 448, meanLux: 0, requiredLux: 500, status: 'caution' },
        { id: 'sp_2', pointCode: 'L-P02', pointName: 'ایستگاه کنترل چشمی رنگ', taskArea: 'موضعی', lampDescription: 'پروژکتور ضدانفجار', reading1: 520, reading2: 535, reading3: 528, meanLux: 0, requiredLux: 500, status: 'compliant' }
      ],
      gridRows: 2,
      gridCols: 4,
      gridCells: buildLuxGrid(2, 4, [448, 460, 485, 528, 430, 455, 490, 515]),
      overallAvgLux: 0,
      minLux: 0,
      uniformityIndex: 0,
      uniformityThreshold: 0.6,
      status: 'compliant'
    })
  ];

  // Logistics & Lab/Admin Units
  const unitLogisticsForms_1402: HygieneFormRecord[] = [
    recalculateForm({
      id: 'frm_log_wbv',
      formType: 'vibration',
      title: 'ارتعاش تمام بدن راننده لیفتراک ۷ تن (WBV)',
      vibrationMode: 'wbv',
      jobGroupName: 'رانندگان لیفتراک و حمل‌ونقل',
      exposedCount: 10,
      instrumentModel: 'SVANTEK 106',
      transducerModel: 'بالشتک صندلی SV38V سه‌محوره',
      weightingFilter: 'Wd (X,Y) / Wk (Z)',
      exposureHoursPerShift: 6.5,
      shiftDurationHours: 8,
      ax: 0.31,
      ay: 0.28,
      az: 0.56,
      aTotal: 0,
      a8: 0,
      actionLevelLimit: 0.5,
      oelLimit: 0.85,
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_log_asbestos',
      formType: 'particulate_gravimetric',
      title: 'پایش کنترلی الیاف آزبست (تعمیرات عایق حرارتی قدیمی)',
      subType: 'asbestos_fibers',
      jobGroupName: 'تکنسین تأسیسات و تعمیرات عایق',
      exposedCount: 6,
      shiftDurationHours: 8,
      overtimeHoursPerWeek: 0,
      adjustmentMethod: 'none',
      irsstGroup: '1C',
      methodCode: 'NIOSH 7400 (Walton-Beckett)',
      labSampleCode: 'LAB-1402-ASB-03',
      filterMedia: 'فیلتر MCE 25mm با کاول رسانا',
      flowBeforeLpm: 2.0,
      flowAfterLpm: 2.0,
      samplingDurationMin: 180,
      exposureDurationMin: 180,
      sampleWeightBeforeMg: 0,
      sampleWeightAfterMg: 0,
      blankWeightBeforeMg: 0,
      blankWeightAfterMg: 0,
      fiberCountF: 4,
      fieldsCountNf: 100,
      blankFiberCountB: 1,
      blankFieldsNb: 100,
      fieldAreaAfMm2: 0.00785,
      effectiveFilterAreaAcMm2: 385,
      baseOel: 0.1,
      unitLabel: 'f/cc',
      airVolumeL: 0,
      netWeightMg: 0,
      concentration: 0,
      twa8h: 0,
      adjustedOel: 0.1,
      status: 'compliant'
    })
  ];

  const unitAdminLabForms_1402: HygieneFormRecord[] = [
    recalculateForm({
      id: 'frm_adm_rosa',
      formType: 'ergonomics',
      title: 'ارزیابی ارگونومی ایستگاه‌های کار با رایانه (ROSA)',
      method: 'ROSA',
      jobGroupName: 'کارشناسان اداری، فنی-مهندسی و آزمایشگاه',
      workerName: 'مریم حسینی',
      exposedCount: 32,
      durationMin: 420,
      rosaChairScore: 4,
      rosaMonitorPhoneScore: 3,
      rosaMouseKeyboardScore: 4,
      finalScore: 0,
      actionLevel: 0,
      riskLabelFa: '',
      status: 'compliant'
    }),
    recalculateForm({
      id: 'frm_adm_lux',
      formType: 'lighting',
      title: 'روشنایی دفاتر مهندسی و آزمایشگاه کنترل کیفی',
      stationGroupName: 'بخش اداری و آزمایشگاه متالوگرافی',
      exposedCount: 32,
      measurementTimeOfDay: 'day',
      weatherCondition: 'sunny',
      windowCleanliness: 'clean',
      lampCleanliness: 'clean',
      reflectionControl: 'suitable',
      lightingSourceType: 'mixed',
      windowAreaM2: 36,
      lampInstallHeightM: 3.1,
      defectiveLampsCount: 0,
      iesnaTaskCode: 'IES-F300',
      iesnaTaskTitle: 'محیط‌های اداری و کار با نمایشگر',
      requiredLux: 300,
      luxMeterModel: 'TES-1334',
      stations: [
        { id: 'sa_1', pointCode: 'L-A01', pointName: 'دفتر مهندسی طراحی', taskArea: 'موضعی', lampDescription: 'پنل LED 60×60', reading1: 385, reading2: 396, reading3: 390, meanLux: 0, requiredLux: 300, status: 'compliant' },
        { id: 'sa_2', pointCode: 'L-A02', pointName: 'آزمایشگاه شیمی', taskArea: 'موضعی', lampDescription: 'پنل LED سقفی', reading1: 520, reading2: 530, reading3: 525, meanLux: 0, requiredLux: 500, status: 'compliant' }
      ],
      gridRows: 2,
      gridCols: 3,
      gridCells: buildLuxGrid(2, 3, [390, 410, 380, 525, 490, 465]),
      overallAvgLux: 0,
      minLux: 0,
      uniformityIndex: 0,
      uniformityThreshold: 0.6,
      status: 'compliant'
    })
  ];

  const units_1402: HygieneUnitReport[] = [
    finalizeUnit({
      id: 'unit_hall1',
      unitName: isPetro ? 'واحد الفین و کوره‌های کراکینگ (سالن ۱)' : 'سالن ۱ — ذوب و ریخته‌گری مداوم',
      unitCode: 'U-101',
      lengthM: 65,
      widthM: 24,
      heightM: 14,
      employeeCount: 42,
      activityDescription: isPetro
        ? 'بهره‌برداری از کوره‌های حرارتی، برج‌های تقطیر و پمپ‌های فرآیندی'
        : 'ذوب شمش فولادی با کوره قوس الکتریکی، پاتیل‌ریزی و ریخته‌گری مداوم',
      shiftsCount: 3,
      shiftHours: 8,
      overtimeHoursPerWeek: 4,
      workingDaysPerWeek: 6,
      hazardMatrix: DEFAULT_MATRIX({ noise: true, lighting: true, thermalStress: true, silica: true, ambientGases: true }),
      forms: unitHall1Forms_1402,
      engineeringRecommendations: 'ارتقای عایق‌بندی آکوستیک اتاقک اپراتور کوره، بهسازی کیسه فیلترهای غبارگیر سیلیس و تعویض ۳ عدد چراغ معیوب راهروی بگ‌هاوس.',
      administrativeRecommendations: 'محدودیت چرخش کاری در سکوی کنترل بدون حفاظت شنوایی و انجام ادیومتری هر ۶ ماه یک‌بار.',
      ppeRecommendations: 'استفاده هم‌زمان از ایرپلاگ فومی و ایرماف (NRR 30 dB) در تراز بالای ۹۰ دسی‌بل + ماسک FFP3 استاندارد.'
    }),
    finalizeUnit({
      id: 'unit_hall3',
      unitName: isPetro ? 'واحد کارگاه مرکزی و ماشین‌کاری شیرآلات (سالن ۳)' : 'سالن ۳ — ماشین‌کاری و CNC دقیق',
      unitCode: 'U-103',
      lengthM: 48,
      widthM: 20,
      heightM: 8.5,
      employeeCount: 24,
      activityDescription: 'تراشکاری، فرزکاری CNC و سوراخ‌کاری قطعات دوار با سیال برش روغنی',
      shiftsCount: 2,
      shiftHours: 9,
      overtimeHoursPerWeek: 6,
      workingDaysPerWeek: 6,
      hazardMatrix: DEFAULT_MATRIX({ lighting: true, oilMist: true, ergonomicsReba: true }),
      forms: unitHall3Forms_1402,
      engineeringRecommendations: 'نصب مه‌گیر (Mist Collector) روی محفظه دستگاه‌های CNC و استقرار جرثقیل بازویی سبک جهت حذف خم شدن کمر در بارگذاری قطعات.',
      administrativeRecommendations: 'آموزش اصول ارگونومی حمل و جابجایی بار و تنظیم ارتفاع پالت‌های کنار دستگاه.',
      ppeRecommendations: 'دستکش مقاوم در برابر روغن‌های صنعتی (نیتریل) و عینک ایمنی ضدپاشش.'
    }),
    finalizeUnit({
      id: 'unit_hall4',
      unitName: isPetro ? 'واحد جوشکاری خطوط لوله و ساخت (سالن ۴)' : 'سالن ۴ — ورق‌کاری، جوشکاری و پولیش‌کاری',
      unitCode: 'U-104',
      lengthM: 52,
      widthM: 22,
      heightM: 10,
      employeeCount: 30,
      activityDescription: 'برشکاری، جوشکاری TIG/MIG بدنه، سنگ‌زنی و پولیش سطحی',
      shiftsCount: 1,
      shiftHours: 8,
      overtimeHoursPerWeek: 6,
      workingDaysPerWeek: 6,
      hazardMatrix: DEFAULT_MATRIX({ noise: true, vibration: true, metalFumes: true, dust: true }),
      forms: unitHall4Forms_1402,
      engineeringRecommendations: 'تأمین هود مکنده موضعی خرطومی (LEV) در کلیه میزهای جوشکاری استیل جهت کنترل منگنز، تجهیز فرزهای بادی به دستگیره جاذب ارتعاش و نصب پرده جوشکاری.',
      administrativeRecommendations: 'اجرای برنامه چرخش کاری بین سنگ‌زنی و مونتاژ سرد برای کاهش مواجهه ارتعاش دست-بازو و صدا.',
      ppeRecommendations: 'ماسک نیم‌صورت با فیلتر ذرات و فیوم P3، دستکش ضدلرزش EN ISO 10819 و ایرماف.'
    }),
    finalizeUnit({
      id: 'unit_paint',
      unitName: 'سالن رنگ و پوشش‌های صنعتی (ساخت و بسته‌بندی)',
      unitCode: 'U-106',
      lengthM: 32,
      widthM: 15,
      heightM: 7,
      employeeCount: 9,
      activityDescription: 'آماده‌سازی سطح، تینرپاشی، اجرای رنگ اپوکسی و پلی‌یورتان و بازرسی ضخامت',
      shiftsCount: 1,
      shiftHours: 8,
      overtimeHoursPerWeek: 4,
      workingDaysPerWeek: 6,
      hazardMatrix: DEFAULT_MATRIX({ lighting: true, solventsBtex: true }),
      forms: unitPaintForms_1402,
      engineeringRecommendations: 'افزایش دبی هوای ورودی و فیلترهای کربن اکتیو کابین پاشش جهت کاهش اتیل‌بنزن و زایلن و تعویض چراغ ضدانفجار سوخته اتاق پاشش.',
      administrativeRecommendations: 'انجام آزمایش‌های بیولوژیک پایش مواجهه با حلال‌ها (اسید هیپوریک و متیل‌هیپوریک ادرار) در معاینات دوره‌ای.',
      ppeRecommendations: 'ماسک تمام‌صورت یا نیم‌صورت دارای کارتریج بخارات آلی (کد قهوه‌ای A2P3) و لباس یک‌بارمصرف Tyvek.'
    }),
    finalizeUnit({
      id: 'unit_logistics',
      unitName: 'واحد لجستیک، انبار و تأسیسات فنی',
      unitCode: 'U-108',
      lengthM: 40,
      widthM: 18,
      heightM: 9,
      employeeCount: 16,
      activityDescription: 'بارگیری و تخلیه با لیفتراک دیزلی، نگهداری عایق‌ها و پایپینگ تأسیسات',
      shiftsCount: 2,
      shiftHours: 8,
      overtimeHoursPerWeek: 0,
      workingDaysPerWeek: 6,
      hazardMatrix: DEFAULT_MATRIX({ vibration: true, asbestos: true }),
      forms: unitLogisticsForms_1402,
      engineeringRecommendations: 'تعمیر سیستم تعلیق صندلی‌های لیفتراک شماره ۲ و ۴، اصلاح ناهمواری کف‌پوش آسفالت محوطه انبار و تداوم کنترل مرطوب هنگام دستکاری عایق‌های قدیمی.',
      administrativeRecommendations: 'ثبت گزارش پایش تاییدشده عدم وجود الیاف آزبست بالاتر از حد مجاز در سوابق شغلی پرسنل تأسیسات.',
      ppeRecommendations: 'کفش ایمنی پنجه کامپوزیت، جلیقه شبرنگ و ماسک P100 حین بازرسی عایق‌ها.'
    }),
    finalizeUnit({
      id: 'unit_admin',
      unitName: 'واحد اداری، مهندسی و آزمایشگاه کنترل کیفی',
      unitCode: 'U-110',
      lengthM: 28,
      widthM: 14,
      heightM: 3.4,
      employeeCount: 32,
      activityDescription: 'فعالیت‌های دفتری، طراحی مهندسی با رایانه و آزمون‌های متالوگرافی',
      shiftsCount: 1,
      shiftHours: 8,
      overtimeHoursPerWeek: 0,
      workingDaysPerWeek: 6,
      hazardMatrix: DEFAULT_MATRIX({ lighting: true, ergonomicsRosa: true }),
      forms: unitAdminLabForms_1402,
      engineeringRecommendations: 'حفظ نظافت دوره‌ای پنل‌های نوری LED و تامین زیرپایی و پایه مانیتور قابل تنظیم برای اپراتورهای با امتیاز ROSA بالای ۳.',
      administrativeRecommendations: 'ترویج قانون ۲۰-۲۰-۲۰ برای استراحت چشمی و نرمش‌های کششی گردن و مچ دست.',
      ppeRecommendations: 'عینک ایمنی و روپوش آزمایشگاهی مقاوم در برابر مواد شیمیایی حین آزمون‌های متالوگرافی.'
    })
  ];

  // ---------------- VERSION 1401 (PRIOR YEAR BASELINE FOR COMPARISON) ----------------
  const make1401Version = (): HygieneReportVersion => {
    const units_1401: HygieneUnitReport[] = units_1402.map(u => {
      const clonedForms: HygieneFormRecord[] = u.forms.map(form => {
        if (form.formType === 'noise') {
          return recalculateForm({
            ...form,
            id: `${form.id}_1401`,
            segments: form.segments.map(s => ({ ...s, splDb: Number((s.splDb + 2.4).toFixed(1)) }))
          });
        }
        if (form.formType === 'lighting') {
          return recalculateForm({
            ...form,
            id: `${form.id}_1401`,
            defectiveLampsCount: form.defectiveLampsCount + 2,
            stations: form.stations.map(st => ({
              ...st,
              reading1: Math.round(st.reading1 * 0.84),
              reading2: Math.round(st.reading2 * 0.84),
              reading3: Math.round(st.reading3 * 0.84)
            }))
          });
        }
        if (form.formType === 'vibration') {
          return recalculateForm({
            ...form,
            id: `${form.id}_1401`,
            ax: Number((form.ax * 1.15).toFixed(2)),
            ay: Number((form.ay * 1.15).toFixed(2)),
            az: Number((form.az * 1.12).toFixed(2))
          });
        }
        if (form.formType === 'particulate_gravimetric') {
          return recalculateForm({
            ...form,
            id: `${form.id}_1401`,
            sampleWeightAfterMg:
              form.sampleWeightAfterMg > 0
                ? Number((form.sampleWeightBeforeMg + (form.sampleWeightAfterMg - form.sampleWeightBeforeMg) * 1.35).toFixed(3))
                : 0,
            fiberCountF: form.fiberCountF ? form.fiberCountF + 2 : undefined
          });
        }
        if (form.formType === 'metal_fumes_16') {
          return recalculateForm({
            ...form,
            id: `${form.id}_1401`,
            elements: form.elements.map(el => ({
              ...el,
              sampleUg: Number((el.sampleUg * 1.25).toFixed(2))
            }))
          });
        }
        if (form.formType === 'chemical_btex') {
          return recalculateForm({
            ...form,
            id: `${form.id}_1401`,
            analytes: form.analytes.map(an => ({
              ...an,
              frontUg: Number((an.frontUg * 1.22).toFixed(1))
            }))
          });
        }
        if (form.formType === 'ergonomics') {
          return recalculateForm({
            ...form,
            id: `${form.id}_1401`,
            rebaTrunk: form.rebaTrunk ? Math.min(5, form.rebaTrunk + 1) as 1 | 2 | 3 | 4 | 5 : undefined,
            rosaChairScore: form.rosaChairScore ? Math.min(10, form.rosaChairScore + 2) : undefined
          });
        }
        return form;
      });

      return finalizeUnit({
        ...u,
        id: `${u.id}_1401`,
        forms: clonedForms,
        expertInterpretation: undefined
      });
    });

    return {
      id: `rep_${companyId}_1401`,
      companyId,
      yearShamsi: '۱۴۰۱',
      versionLabel: 'گزارش جامع پایش عوامل زیان‌آور — دوره ۱۴۰۱ (مبنای مقایسه)',
      status: 'approved',
      reportDateShamsi: '۱۴۰۱/۱۱/۲۰',
      measurementStartTime: '۰۸:۰۰',
      measurementEndTime: '۱۶:۳۰',
      assessor: { ...DEFAULT_ASSESSOR_PROFILE, trackingCode: '۱۰۸۹۲۴۱۵' },
      client: {
        companyName: clientName,
        employerName,
        activityType,
        address,
        phone,
        shiftPattern: 'سه شیفت ۸ ساعته و یک شیفت ثابت روزکار',
        shiftDurationHours: 8,
        employeeCount: isPetro ? 295 : 450,
        assessmentDateShamsi: '۱۴۰۱/۱۱/۲۰'
      },
      units: units_1401,
      inspectorSupervisionVerified: true,
      inspectorName: 'مهندس محمدرضا شمس (بازرس بهداشت کار شهرستان)',
      inspectorCode: 'MOH-992',
      inspectorNote: 'عملیات نمونه‌برداری و قرائت‌های میدانی با حضور ناظر شبکه بهداشت بررسی و تأیید شد.',
      supervisionVerifiedAt: '۱۴۰۱/۱۲/۰۲',
      createdAt: '۱۴۰۱/۱۱/۲۵',
      updatedAt: '۱۴۰۱/۱۲/۰۲'
    };
  };

  const version_1402: HygieneReportVersion = {
    id: `rep_${companyId}_1402`,
    companyId,
    yearShamsi: '۱۴۰۲',
    versionLabel: 'گزارش نهایی ارزیابی دوره‌ای عوامل زیان‌آور محیط کار — ۱۴۰۲',
    status: 'approved',
    reportDateShamsi: '۱۴۰۲/۱۱/۲۸',
    measurementStartTime: '۰۸:۰۰',
    measurementEndTime: '۱۷:۰۰',
    assessor: DEFAULT_ASSESSOR_PROFILE,
    client: {
      companyName: clientName,
      employerName,
      activityType,
      address,
      phone,
      shiftPattern: 'چرخش ۳ شیفت کاری و شیفت ۹ ساعته ماشین‌کاری',
      shiftDurationHours: 8,
      employeeCount: isPetro ? 320 : 485,
      assessmentDateShamsi: '۱۴۰۲/۱۱/۲۸'
    },
    units: units_1402,
    inspectorSupervisionVerified: true,
    inspectorName: 'مهندس محمدرضا شمس (بازرس بهداشت کار شهرستان)',
    inspectorCode: 'MOH-992',
    inspectorNote: 'پایش کامل سالن‌ها زیر نظر بازرسان بهداشت کار انجام و داده‌های اندازه‌گیری برای کارفرما قفل شد.',
    supervisionVerifiedAt: '۱۴۰۲/۱۲/۰۵',
    createdAt: '۱۴۰۲/۱۱/۲۸',
    updatedAt: '۱۴۰۲/۱۲/۰۵'
  };

  return [version_1402, make1401Version()];
}
