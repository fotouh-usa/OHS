// ============================================================================
// Occupational Medicine Physiological & Legal Validation Engine
// موتور اعتبارسنجی فیزیولوژیک، استاندارد شنوایی‌سنجی/اسپیرومتری و قواعد قانونی طب کار
// ============================================================================

import { MohMedicalFileRecord } from '../types';
import { AUDIOMETRY_FREQUENCIES } from '../components/modules/medicine/mohFormDefinitions';

export interface OhmValidationIssue {
  field: string;
  step: number; // 0..5
  severity: 'error' | 'warning';
  messageFa: string;
}

export function validateOhmMedicalSubmission(params: {
  selectedEmployeeId: string;
  examDate: string;
  record: MohMedicalFileRecord;
}): OhmValidationIssue[] {
  const issues: OhmValidationIssue[] = [];
  const { selectedEmployeeId, examDate, record } = params;

  // 1. Mandatory HR Foreign Key
  if (!selectedEmployeeId) {
    issues.push({
      field: 'employeeId',
      step: 0,
      severity: 'error',
      messageFa: 'انتخاب پرسنل از بانک منابع انسانی (HR) الزامی است؛ مشخصات هویتی نباید دستی وارد شود.'
    });
  }

  // 2. Exam Date cannot be in the future
  const todayIso = new Date().toISOString().substring(0, 10);
  if (!examDate) {
    issues.push({
      field: 'examDate',
      step: 0,
      severity: 'error',
      messageFa: 'تاریخ انجام معاینه الزامی است.'
    });
  } else if (examDate > todayIso) {
    issues.push({
      field: 'examDate',
      step: 0,
      severity: 'error',
      messageFa: `تاریخ معاینه (${examDate}) نمی‌تواند پس از تاریخ امروز (${todayIso}) باشد.`
    });
  }

  if (record.vitals.examDate && record.vitals.examDate > todayIso) {
    issues.push({
      field: 'vitals.examDate',
      step: 2,
      severity: 'error',
      messageFa: 'تاریخ معاینه بالینی نمی‌تواند در آینده باشد.'
    });
  }

  // 3. Physiological Bounds — Vitals (Page 2)
  const { weightKg, heightCm, bpSystolic, bpDiastolic, pulseBpm } = record.vitals;
  if (weightKg !== '' && (Number(weightKg) < 30 || Number(weightKg) > 250)) {
    issues.push({
      field: 'vitals.weightKg',
      step: 2,
      severity: 'error',
      messageFa: 'وزن واردشده خارج از محدوده فیزیولوژیک انسانی (۳۰ تا ۲۵۰ کیلوگرم) است.'
    });
  }
  if (heightCm !== '' && (Number(heightCm) < 120 || Number(heightCm) > 230)) {
    issues.push({
      field: 'vitals.heightCm',
      step: 2,
      severity: 'error',
      messageFa: 'قد واردشده خارج از محدوده فیزیولوژیک انسانی (۱۲۰ تا ۲۳۰ سانتی‌متر) است.'
    });
  }
  if (bpSystolic !== '' && (Number(bpSystolic) < 60 || Number(bpSystolic) > 260)) {
    issues.push({
      field: 'vitals.bpSystolic',
      step: 2,
      severity: 'error',
      messageFa: 'فشار خون سیستولیک خارج از بازه فیزیولوژیک (۶۰ تا ۲۶۰ mmHg) است.'
    });
  }
  if (bpDiastolic !== '' && (Number(bpDiastolic) < 30 || Number(bpDiastolic) > 160)) {
    issues.push({
      field: 'vitals.bpDiastolic',
      step: 2,
      severity: 'error',
      messageFa: 'فشار خون دیاستولیک خارج از بازه فیزیولوژیک (۳۰ تا ۱۶۰ mmHg) است.'
    });
  }
  if (bpSystolic !== '' && bpDiastolic !== '' && Number(bpSystolic) <= Number(bpDiastolic)) {
    issues.push({
      field: 'vitals.bp',
      step: 2,
      severity: 'error',
      messageFa: 'فشار خون سیستولیک باید اکیداً بزرگ‌تر از فشار خون دیاستولیک باشد.'
    });
  }
  if (pulseBpm !== '' && (Number(pulseBpm) < 35 || Number(pulseBpm) > 200)) {
    issues.push({
      field: 'vitals.pulseBpm',
      step: 2,
      severity: 'error',
      messageFa: 'تعداد نبض خارج از بازه فیزیولوژیک (۳۵ تا ۲۰۰ ضربه در دقیقه) است.'
    });
  }

  // 4. Physiological Bounds — Audiometry (Page 4: -10 dB to 120 dB on 250..8000 Hz)
  const checkAudioSeries = (
    series: Record<number, number | ''>,
    label: string
  ) => {
    for (const freq of AUDIOMETRY_FREQUENCIES) {
      const val = series[freq];
      if (val !== '' && val !== undefined) {
        const num = Number(val);
        if (Number.isNaN(num) || num < -10 || num > 120) {
          issues.push({
            field: `audiometry.${label}.${freq}`,
            step: 4,
            severity: 'error',
            messageFa: `مقدار ادیومتری ${label} در فرکانس ${freq} هرتز (${val}) خارج از بازه مجاز (-۱۰ تا ۱۲۰ dB) است.`
          });
        }
      }
    }
  };
  checkAudioSeries(record.audiometryFull.rightAC, 'گوش راست AC');
  checkAudioSeries(record.audiometryFull.rightBC, 'گوش راست BC');
  checkAudioSeries(record.audiometryFull.leftAC, 'گوش چپ AC');
  checkAudioSeries(record.audiometryFull.leftBC, 'گوش چپ BC');

  // 5. Physiological Bounds — Spirometry (Page 4)
  const sp = record.spirometryFull;
  if (sp.fvcPct !== '' && (Number(sp.fvcPct) < 20 || Number(sp.fvcPct) > 160)) {
    issues.push({
      field: 'spirometry.fvcPct',
      step: 4,
      severity: 'error',
      messageFa: 'شاخص FVC% خارج از محدوده فیزیولوژیک (۲۰٪ تا ۱۶۰٪) است.'
    });
  }
  if (sp.fev1Pct !== '' && (Number(sp.fev1Pct) < 15 || Number(sp.fev1Pct) > 160)) {
    issues.push({
      field: 'spirometry.fev1Pct',
      step: 4,
      severity: 'error',
      messageFa: 'شاخص FEV1% خارج از محدوده فیزیولوژیک (۱۵٪ تا ۱۶۰٪) است.'
    });
  }
  if (sp.fev1FvcPct !== '' && (Number(sp.fev1FvcPct) < 20 || Number(sp.fev1FvcPct) > 100)) {
    issues.push({
      field: 'spirometry.fev1FvcPct',
      step: 4,
      severity: 'error',
      messageFa: 'نسبت FEV1/FVC% باید در بازه ۲۰٪ تا ۱۰۰٪ باشد.'
    });
  }
  if (sp.fef2575Pct !== '' && (Number(sp.fef2575Pct) < 10 || Number(sp.fef2575Pct) > 160)) {
    issues.push({
      field: 'spirometry.fef2575Pct',
      step: 4,
      severity: 'error',
      messageFa: 'شاخص FEF 25-75% خارج از بازه فیزیولوژیک (۱۰٪ تا ۱۶۰٪) است.'
    });
  }

  // 6. Physiological Bounds — Lab Tests (Page 4)
  const fbsNum = parseFloat(record.labTestsFull.biochemistry.fbs);
  if (!Number.isNaN(fbsNum) && (fbsNum < 30 || fbsNum > 600)) {
    issues.push({
      field: 'lab.fbs',
      step: 4,
      severity: 'error',
      messageFa: 'قند خون ناشتا (FBS) خارج از بازه فیزیولوژیک (۳۰ تا ۶۰۰ mg/dL) است.'
    });
  }
  const hbNum = parseFloat(record.labTestsFull.cbc.hb);
  if (!Number.isNaN(hbNum) && (hbNum < 4 || hbNum > 24)) {
    issues.push({
      field: 'lab.hb',
      step: 4,
      severity: 'error',
      messageFa: 'هموگلوبین (Hb) خارج از بازه فیزیولوژیک (۴ تا ۲۴ g/dL) است.'
    });
  }
  const crNum = parseFloat(record.labTestsFull.biochemistry.cr);
  if (!Number.isNaN(crNum) && (crNum < 0.2 || crNum > 20)) {
    issues.push({
      field: 'lab.cr',
      step: 4,
      severity: 'error',
      messageFa: 'کراتینین (Cr) خارج از بازه فیزیولوژیک (۰.۲ تا ۲۰ mg/dL) است.'
    });
  }

  // 7. Legal Verdict & Referral Rules (Page 5)
  const openReferrals = record.referrals.filter(r => r.reason.trim() && !r.result.trim());
  if (openReferrals.length > 0) {
    issues.push({
      field: 'referrals',
      step: 5,
      severity: 'warning',
      messageFa:
        'تذکر قانونی نظامنامه (بخش ۸): در صورت ثبت ارجاع بدون نتیجه، اعلام نظریه نهایی منوط به مشخص شدن نتیجه ارجاع خواهد بود.'
    });
  }

  if (record.finalVerdictCode === 'conditional_fit' && !record.conditionalTerms.trim()) {
    issues.push({
      field: 'conditionalTerms',
      step: 5,
      severity: 'error',
      messageFa: 'در صورت انتخاب «ب - مشروط»، ذکر شروط و محدودیت‌های شغلی الزامی است.'
    });
  }

  if (record.finalVerdictCode === 'unfit' && !record.unfitMedicalReasons.trim()) {
    issues.push({
      field: 'unfitMedicalReasons',
      step: 5,
      severity: 'error',
      messageFa: 'در صورت انتخاب «ج - عدم صلاحیت/تناسب پزشکی»، ذکر علت یا علل رد صلاحیت پزشکی الزامی است.'
    });
  }

  if (!record.finalSpecialistName.trim()) {
    issues.push({
      field: 'finalSpecialistName',
      step: 5,
      severity: 'error',
      messageFa: 'ثبت نام پزشک متخصص طب کار ارائه‌دهنده نظر نهایی الزامی است.'
    });
  }

  return issues;
}
