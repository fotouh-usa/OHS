// ============================================================================
// Work Permit PDF Generator & Printable A4 Engine
// تولیدکننده سند رسمی و قابل چاپ A4 پروانه کارهای پرخطر (مطابق فرم استاندارد HSE-FO-S-224/1(0)-99)
// ============================================================================

import { WorkPermit } from '../types';
import { toPersianDigits } from './persianDate';
import {
  HOT_WORK_DISTRIBUTION_COPIES,
  HOT_WORK_FORM_CODE,
  HOT_WORK_PLEDGE_AREA_AUTHORITY,
  HOT_WORK_PLEDGE_WORK_EXECUTOR,
  HOT_WORK_PPE_GROUPS
} from '../components/modules/ptw/hotWorkStandardDefs';

function esc(str?: string | number | null): string {
  if (str === undefined || str === null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function chk(checked?: boolean): string {
  return `<span class="std-box">${checked ? '✓' : '&nbsp;'}</span>`;
}

export function generateWorkPermitHTML(permit: WorkPermit, companyName: string): string {
  const isHotWorkStandard = permit.type === 'hot_work' || Boolean(permit.standardInspectionChecklist?.length);
  const comp = permit.complementaryPermits;
  const gasSheet = permit.gasTestSheet;
  const gasFallback = permit.gasTestResults;
  const ppe = permit.requiredPpe;
  const auth = permit.authorityApprovals;
  const closure = permit.closureRecord;
  const ext = permit.validityExtension;
  const formCode = permit.formStandardCode || (permit.type === 'hot_work' ? HOT_WORK_FORM_CODE : 'IOHSE-PTW-V5');
  const distCopies = permit.distributionCopies || HOT_WORK_DISTRIBUTION_COPIES;

  const inspectionRowsHtml = permit.standardInspectionChecklist?.length
    ? permit.standardInspectionChecklist
        .map(
          row => `
        <tr>
          <td class="c-center c-bold">${toPersianDigits(row.rowNumber)}</td>
          <td class="c-right">${esc(row.question)}</td>
          <td class="c-center">${chk(row.answer === 'yes')}</td>
          <td class="c-center">${chk(row.answer === 'no')}</td>
          <td class="c-right">${esc(row.whyNoReason || '')}</td>
        </tr>`
        )
        .join('')
    : permit.requiredPrecautionChecklist
        .map(
          (item, idx) => `
        <tr>
          <td class="c-center c-bold">${toPersianDigits(idx + 1)}</td>
          <td class="c-right">${esc(item.item)}</td>
          <td class="c-center">${chk(item.verified)}</td>
          <td class="c-center">${chk(!item.verified)}</td>
          <td class="c-right">${item.verified ? '' : 'نیازمند اقدام پیش از شروع کار'}</td>
        </tr>`
        )
        .join('');

  const ppeHeaderHtml = HOT_WORK_PPE_GROUPS.map(g => `<th>${g.groupLabelFa}</th>`).join('');
  const ppeRow1Html = HOT_WORK_PPE_GROUPS.map(g => {
    const item = g.items[0];
    const checked = Boolean((ppe?.[g.groupKey] as Record<string, boolean> | undefined)?.[item.itemKey]);
    return `<td>${chk(checked)} ${item.labelFa}</td>`;
  }).join('');
  const ppeRow2Html = HOT_WORK_PPE_GROUPS.map(g => {
    const item = g.items[1];
    const checked = Boolean((ppe?.[g.groupKey] as Record<string, boolean> | undefined)?.[item.itemKey]);
    return `<td>${chk(checked)} ${item.labelFa}</td>`;
  }).join('');

  const lelInit = gasSheet?.flammableLEL.initial || {
    value: gasFallback ? `${gasFallback.lelPercentage}%` : '',
    time: gasFallback?.testedAt || '',
    testerName: gasFallback?.testerName || ''
  };
  const lelExt = gasSheet?.flammableLEL.extension || { value: '', time: '', testerName: '' };

  const toxInit = gasSheet?.toxicPpm.initial || {
    value: gasFallback ? `CO:${gasFallback.coPpm} / H2S:${gasFallback.h2sPpm}` : '',
    time: gasFallback?.testedAt || '',
    testerName: gasFallback?.testerName || ''
  };
  const toxExt = gasSheet?.toxicPpm.extension || { value: '', time: '', testerName: '' };

  const o2Init = gasSheet?.oxygenVol.initial || {
    value: gasFallback ? `${gasFallback.o2Percentage}%` : '',
    time: gasFallback?.testedAt || '',
    testerName: gasFallback?.testerName || ''
  };
  const o2Ext = gasSheet?.oxygenVol.extension || { value: '', time: '', testerName: '' };

  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>${esc(permit.typeNameFa)} - ${esc(permit.permitNumber)}</title>
  <link href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css" rel="stylesheet" type="text/css" />
  <style>
    @page { size: A4 portrait; margin: 8mm 10mm; }
    * { box-sizing: border-box; font-family: 'Vazirmatn', Tahoma, sans-serif; }
    body { margin: 0; padding: 0; background: #fff; color: #0f172a; font-size: 8.8pt; line-height: 1.45; direction: rtl; }
    .sheet { width: 100%; max-width: 210mm; margin: 0 auto; border: 2px solid #0f172a; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th, td { border: 1px solid #0f172a; padding: 4px 6px; vertical-align: middle; word-wrap: break-word; }
    th { background: #e2e8f0; font-weight: 800; text-align: center; font-size: 8.3pt; }
    .c-center { text-align: center; }
    .c-right { text-align: right; }
    .c-bold { font-weight: 800; }
    .std-box {
      display: inline-block; width: 13px; height: 13px; line-height: 11px;
      border: 1.4px solid #0f172a; text-align: center; font-weight: 900; font-size: 9pt;
      margin-left: 3px; vertical-align: middle; background: #fff;
    }
    .hdr-title { font-size: 12.5pt; font-weight: 900; color: #0369a1; margin: 0; }
    .hdr-en { font-size: 10.5pt; font-weight: 800; color: #0369a1; margin: 2px 0; }
    .hdr-sub { font-size: 9pt; font-weight: 800; color: #0f172a; }
    .sub-bg { background: #f8fafc; font-weight: 700; }
    .vertical-hdr { writing-mode: vertical-rl; transform: rotate(180deg); font-weight: 800; font-size: 8pt; text-align: center; padding: 4px 2px; background: #f1f5f9; }
    .ppe-tbl td { font-size: 7.7pt; text-align: right; padding: 4px 4px; }
    .footer-meta { display: flex; justify-content: space-between; align-items: center; padding: 6px 4px; font-size: 8.2pt; font-weight: 800; }
    .no-print-bar {
      background: #0f172a; color: #fff; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 10px; border-radius: 6px;
    }
    .btn { background: #059669; color: #fff; border: none; padding: 6px 14px; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 9pt; }
    @media print { .no-print-bar { display: none !important; } }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div>نسخه استاندارد چاپی A4 — ${esc(permit.typeNameFa)} (${esc(permit.permitNumber)})</div>
    <button class="btn" onclick="window.print()">چاپ / ذخیره PDF</button>
  </div>

  <div class="sheet">
    <!-- TOP OFFICIAL HEADER -->
    <table>
      <tr>
        <td style="width: 24%; text-align: center;">
          <div class="c-bold" style="font-size: 9.5pt;">${esc(companyName)}</div>
          <div style="font-size: 8pt; margin-top: 4px; font-weight: 700;">بهداشت، ایمنی و محیط زیست (HSE)</div>
        </td>
        <td style="width: 46%; text-align: center;">
          <div class="hdr-title">${
            permit.type === 'cold_work'
              ? 'پروانه کار سرد'
              : permit.type === 'hot_work'
              ? 'پروانه کار گرم'
              : permit.type === 'confined_space'
              ? 'پروانه فعالیت ورود به فضای بسته'
              : permit.type === 'working_at_height'
              ? 'پروانه کار در ارتفاع'
              : esc(permit.typeNameFa)
          }</div>
          <div class="hdr-en">${
            permit.type === 'cold_work'
              ? 'Cold Work Permit'
              : permit.type === 'hot_work'
              ? 'Hot Work Permit'
              : permit.type === 'confined_space'
              ? 'Confined Space Entry Permit'
              : permit.type === 'working_at_height'
              ? 'Work at Height Permit'
              : 'Permit To Work (PTW)'
          }</div>
          <div class="hdr-sub">${esc(permit.issuingAuthorityTitle || 'فرم استاندارد مجوز کار پرخطر')}</div>
        </td>
        <td style="width: 30%; padding: 0;">
          <table>
            <tr>
              <td style="border-top: none; border-right: none; border-left: none;">
                <strong>شماره مجوز پروانه:</strong>
                <span style="font-family: monospace; font-weight: 900;">${esc(permit.permitNumber)}</span>
              </td>
            </tr>
            <tr>
              <td style="border-bottom: none; border-right: none; border-left: none;">
                <strong>شماره مجوز پروانه عملیات مربوطه:</strong>
                <span style="font-family: monospace; font-weight: 800;">${esc(permit.relatedOperationsPermitNumber || '—')}</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- LOCATION & VALIDITY (INITIAL + EXTENSION) -->
    <table>
      <tr>
        <td style="width: 42%; vertical-align: top;">
          <strong>آدرس محل فعالیت:</strong>
          <div style="margin-top: 4px;">${esc(permit.location)}</div>
          <div style="font-size: 7.8pt; color: #475569; margin-top: 3px;">تیم/پیمانکار مجری: ${esc(permit.contractorOrTeam)}</div>
        </td>
        <td style="width: 29%; padding: 0;">
          <table>
            <tr><th style="border-top:none;border-right:none;border-left:none;">اعتبار اولیه</th></tr>
            <tr>
              <td style="border-bottom:none;border-right:none;border-left:none; font-size: 8.2pt;">
                <div>از ساعت: <strong>${toPersianDigits(permit.startTime)}</strong> &nbsp; تاریخ: <strong>${toPersianDigits(permit.startDate)}</strong></div>
                <div style="margin-top: 3px;">تا ساعت: <strong>${toPersianDigits(permit.endTime)}</strong> &nbsp; تاریخ: <strong>${toPersianDigits(permit.endDate)}</strong></div>
              </td>
            </tr>
          </table>
        </td>
        <td style="width: 29%; padding: 0;">
          <table>
            <tr><th style="border-top:none;border-right:none;border-left:none;">تمدید اعتبار</th></tr>
            <tr>
              <td style="border-bottom:none;border-right:none;border-left:none; font-size: 8.2pt;">
                <div>از ساعت: <strong>${ext?.enabled ? toPersianDigits(ext.fromTime) : '..........'}</strong> &nbsp; تاریخ: <strong>${ext?.enabled ? toPersianDigits(ext.fromDate) : '..........'}</strong></div>
                <div style="margin-top: 3px;">تا ساعت: <strong>${ext?.enabled ? toPersianDigits(ext.toTime) : '..........'}</strong> &nbsp; تاریخ: <strong>${ext?.enabled ? toPersianDigits(ext.toDate) : '..........'}</strong></div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td colspan="3">
          <strong>شرح فعالیت:</strong>
          ${esc(permit.title)}${permit.activityDescription ? ` — ${esc(permit.activityDescription)}` : ''}
        </td>
      </tr>
    </table>

    <!-- COMPLEMENTARY PERMITS -->
    <table>
      <tr>
        <td rowspan="2" style="width: 22%;" class="sub-bg c-center">آیا نیاز به صدور پروانه مکمل دارد؟</td>
        <td style="width: 11%;" class="sub-bg c-center">ورود</td>
        <td style="width: 9%;" class="c-center">خیر ${chk(!comp?.entry.required)}</td>
        <td style="width: 19%;">بله ${chk(comp?.entry.required)} شماره: <strong>${esc(comp?.entry.permitNumber || '—')}</strong></td>
        <td style="width: 11%;" class="sub-bg c-center">حفاری</td>
        <td style="width: 9%;" class="c-center">خیر ${chk(!comp?.excavation.required)}</td>
        <td style="width: 19%;">بله ${chk(comp?.excavation.required)} شماره: <strong>${esc(comp?.excavation.permitNumber || '—')}</strong></td>
      </tr>
      <tr>
        <td class="sub-bg c-center">کار در ارتفاع</td>
        <td class="c-center">خیر ${chk(!comp?.workingAtHeight.required)}</td>
        <td>بله ${chk(comp?.workingAtHeight.required)} شماره: <strong>${esc(comp?.workingAtHeight.permitNumber || '—')}</strong></td>
        <td class="sub-bg c-center">جداسازی الکتریکی</td>
        <td class="c-center">خیر ${chk(!comp?.electricalIsolation.required)}</td>
        <td>بله ${chk(comp?.electricalIsolation.required)} شماره: <strong>${esc(comp?.electricalIsolation.permitNumber || '—')}</strong></td>
      </tr>
    </table>

    <!-- 9-ITEM INSPECTION CHECKLIST -->
    <table>
      <thead>
        <tr>
          <th style="width: 5%;">ردیف</th>
          <th style="width: 63%;">شرایط مورد بازرسی</th>
          <th style="width: 6%;">بله</th>
          <th style="width: 6%;">خیر</th>
          <th style="width: 20%;">چرا خیر؟</th>
        </tr>
      </thead>
      <tbody>
        ${inspectionRowsHtml}
      </tbody>
    </table>

    <!-- GAS TESTING RESULTS TABLE (INITIAL + EXTENSION) -->
    <table>
      <thead>
        <tr>
          <th rowspan="2" style="width: 5%;" class="vertical-hdr">نتیجه آزمایش گازهای قابل اشتعال، سمی و اکسیژن</th>
          <th rowspan="2" style="width: 14%;">شرح</th>
          <th colspan="2" style="width: 27%;">گازهای قابل اشتعال (LEL%)</th>
          <th colspan="2" style="width: 27%;">گازهای سمی (ppm)</th>
          <th colspan="2" style="width: 27%;">اکسیژن (VOL%)</th>
        </tr>
        <tr>
          <th>اعتبار اولیه</th>
          <th>تمدید اعتبار</th>
          <th>اعتبار اولیه</th>
          <th>تمدید اعتبار</th>
          <th>اعتبار اولیه</th>
          <th>تمدید اعتبار</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td rowspan="3" class="vertical-hdr">آزمون اتمسفر</td>
          <td class="sub-bg c-center">مقدار</td>
          <td class="c-center c-bold">${toPersianDigits(lelInit.value || '—')}</td>
          <td class="c-center">${toPersianDigits(lelExt.value || '—')}</td>
          <td class="c-center c-bold">${toPersianDigits(toxInit.value || '—')}</td>
          <td class="c-center">${toPersianDigits(toxExt.value || '—')}</td>
          <td class="c-center c-bold">${toPersianDigits(o2Init.value || '—')}</td>
          <td class="c-center">${toPersianDigits(o2Ext.value || '—')}</td>
        </tr>
        <tr>
          <td class="sub-bg c-center">ساعت</td>
          <td class="c-center">${toPersianDigits(lelInit.time || '—')}</td>
          <td class="c-center">${toPersianDigits(lelExt.time || '—')}</td>
          <td class="c-center">${toPersianDigits(toxInit.time || '—')}</td>
          <td class="c-center">${toPersianDigits(toxExt.time || '—')}</td>
          <td class="c-center">${toPersianDigits(o2Init.time || '—')}</td>
          <td class="c-center">${toPersianDigits(o2Ext.time || '—')}</td>
        </tr>
        <tr>
          <td class="sub-bg c-center">نام، نام خانوادگی و امضاء</td>
          <td class="c-center">${esc(lelInit.testerName || '—')}</td>
          <td class="c-center">${esc(lelExt.testerName || '—')}</td>
          <td class="c-center">${esc(toxInit.testerName || '—')}</td>
          <td class="c-center">${esc(toxExt.testerName || '—')}</td>
          <td class="c-center">${esc(o2Init.testerName || '—')}</td>
          <td class="c-center">${esc(o2Ext.testerName || '—')}</td>
        </tr>
        <tr>
          <td colspan="8" style="font-size: 8.4pt;">
            <strong>آیا گازسنجی مستمر با لحاظ شرایط، الزامی است؟</strong>
            &nbsp; بله ${chk(gasSheet?.continuousMonitoringRequired ?? true)}
            &nbsp; خیر ${chk(gasSheet ? !gasSheet.continuousMonitoringRequired : false)}
            &nbsp;&nbsp;|&nbsp;&nbsp;
            <strong>تاریخ کالیبراسیون دستگاه گازسنج:</strong>
            <span style="font-family: monospace; font-weight: 800;">${toPersianDigits(gasSheet?.deviceCalibrationDate || '—')}</span>
            ${gasSheet?.deviceModel ? `&nbsp; (${esc(gasSheet.deviceModel)})` : ''}
          </td>
        </tr>
      </tbody>
    </table>

    <!-- REQUIRED PPE MATRIX (8 GROUPS x 2 ITEMS) -->
    <table class="ppe-tbl">
      <thead>
        <tr>
          <th rowspan="3" style="width: 5%;" class="vertical-hdr">وسایل حفاظتی مورد نیاز</th>
          ${ppeHeaderHtml}
        </tr>
      </thead>
      <tbody>
        <tr>${ppeRow1Html}</tr>
        <tr>${ppeRow2Html}</tr>
        ${
          ppe?.hotWorkSpecial
            ? `<tr>
          <td colspan="8" style="font-size: 7.8pt; background: #fffbeb;">
            <strong>تجهیزات تخصصی کار گرم:</strong>
            &nbsp; پیش‌بند چرمی نسوز ${chk(ppe.hotWorkSpecial.leatherApron)}
            &nbsp;|&nbsp; پتوی نسوز مهار جرقه ${chk(ppe.hotWorkSpecial.fireBlanket)}
            &nbsp;|&nbsp; آستین‌چه/ساق‌بند چرمی ${chk(ppe.hotWorkSpecial.weldingSleevesSpats)}
            &nbsp;|&nbsp; خاموش‌کننده آماده به کار ${chk(ppe.hotWorkSpecial.fireExtinguisherReady)}
            ${permit.fireWatchName ? `&nbsp;|&nbsp; <strong>آتش‌بان (Fire Watch):</strong> ${esc(permit.fireWatchName)} (${toPersianDigits(permit.fireWatchPostDurationMin || 30)} دقیقه پس از کار)` : ''}
          </td>
        </tr>`
            : ''
        }
        ${
          ppe?.confinedSpaceSpecial || permit.holeWatcher
            ? `<tr>
          <td colspan="8" style="font-size: 7.8pt; background: #f0f9ff;">
            <strong>تجهیزات تخصصی فضای بسته و نجات:</strong>
            &nbsp; ماسک هوارسان/SCBA ${chk(ppe?.confinedSpaceSpecial?.airSuppliedOrScba)}
            &nbsp;|&nbsp; چراغ قوه ضدانفجار Ex-Proof ${chk(ppe?.confinedSpaceSpecial?.exProofFlashlight)}
            &nbsp;|&nbsp; جت فن/تهویه ${chk(ppe?.confinedSpaceSpecial?.jetFanBlower)}
            &nbsp;|&nbsp; سه‌پایه نجات Tripod ${chk(ppe?.confinedSpaceSpecial?.rescueTripodWinch)}
            &nbsp;|&nbsp; هارنس و طناب نجات ${chk(ppe?.confinedSpaceSpecial?.fullBodyHarnessLifeline)}
            &nbsp;|&nbsp; بی‌سیم ضدانفجار ${chk(ppe?.confinedSpaceSpecial?.twoWayRadio)}
            ${
              permit.holeWatcher
                ? `<div style="margin-top: 2px;"><strong>نگهبان دهانه مخزن (Hole Watcher):</strong> ${esc(permit.holeWatcher.name)} ${permit.holeWatcher.personalCode ? `(${esc(permit.holeWatcher.personalCode)})` : ''} — تأیید حضور دائم: ${chk(permit.holeWatcher.presenceConfirmed)}</div>`
                : ''
            }
          </td>
        </tr>`
            : ''
        }
      </tbody>
    </table>

    ${
      permit.workAtHeight
        ? `<!-- WORK AT HEIGHT DEDICATED BLOCKS (C-HEIGHT, H-HEIGHT, I-HEIGHT, E-HEIGHT) -->
    <table>
      <thead>
        <tr>
          <th colspan="4">بلوک‌های اختصاصی کار در ارتفاع — تجهیزات ضدسقوط، سیستم دسترسی و شرایط جوی</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="width: 25%;"><strong>ارتفاع کار:</strong> ${toPersianDigits(permit.workAtHeight.workingHeightMeters)} متر</td>
          <td style="width: 25%;"><strong>کمربند تمام‌تنه:</strong> ${chk(permit.workAtHeight.fullBodyHarness)} (بازرسی: ${toPersianDigits(permit.workAtHeight.harnessInspectionDate || '—')})</td>
          <td style="width: 25%;"><strong>لنیارد ضربه‌گیر:</strong> ${chk(permit.workAtHeight.shockAbsorbingLanyard)} (${toPersianDigits(permit.workAtHeight.lanyardLengthMeters)}m)</td>
          <td style="width: 25%;"><strong>طول سقوط آزاد:</strong> ${toPersianDigits(permit.workAtHeight.freeFallDistanceMeters)}m (حداقل فضای آزاد: ${toPersianDigits(permit.workAtHeight.requiredFallClearanceMeters)}m)</td>
        </tr>
        <tr>
          <td colspan="2"><strong>مکان لنگرگاه تأییدشده:</strong> ${esc(permit.workAtHeight.anchorPointLocation)}</td>
          <td><strong>ظرفیت بار لنگرگاه:</strong> ${toPersianDigits(permit.workAtHeight.anchorLoadCapacityKn)} kN</td>
          <td><strong>اعتبار لنگرگاه:</strong> ${toPersianDigits(permit.workAtHeight.anchorValidUntil || '—')}</td>
        </tr>
        <tr>
          <td><strong>سیستم دسترسی:</strong> ${esc(permit.workAtHeight.accessSystemType)} (تگ: ${esc(permit.workAtHeight.accessTagOrCertNumber || '—')})</td>
          <td><strong>بار مجاز (SWL):</strong> ${toPersianDigits(permit.workAtHeight.maxSafeWorkingLoadKg)} kg</td>
          <td colspan="2"><strong>بازرسی روزانه سرپرست:</strong> ${chk(permit.workAtHeight.dailyInspectionSigned)} ${esc(permit.workAtHeight.dailyInspectionBy || '—')} (${toPersianDigits(permit.workAtHeight.dailyInspectionTime || '—')})</td>
        </tr>
        <tr>
          <td><strong>سرعت باد:</strong> ${toPersianDigits(permit.workAtHeight.windSpeedKmh)} km/h</td>
          <td><strong>دمای محیط:</strong> ${toPersianDigits(permit.workAtHeight.ambientTempC)}°C</td>
          <td><strong>شرایط جوی:</strong> ${esc(permit.workAtHeight.weatherCondition)}</td>
          <td><strong>کار در شب:</strong> ${permit.workAtHeight.isNightWork ? `بله (${toPersianDigits(permit.workAtHeight.lightingLux || 0)} lux)` : 'خیر'}</td>
        </tr>
        <tr>
          <td colspan="4" style="font-size: 7.9pt;">
            مهار سقوط ابزار (Dropped Objects): ${chk(permit.workAtHeight.droppedObjectsProtection)}
            &nbsp;|&nbsp; محصورسازی زیر کار (Drop Zone): ${chk(permit.workAtHeight.dropZoneBarricaded)}
            &nbsp;|&nbsp; صلاحیت طب کار ارتفاع: ${chk(permit.workAtHeight.medicalFitnessVerified)}
            &nbsp;|&nbsp; طرح نجات شوک تعلیق: ${chk(permit.workAtHeight.rescuePlanReady)}
          </td>
        </tr>
        ${
          permit.workAtHeight.harnessCertificatePhotoDataUrl || permit.workAtHeight.sitePositionPhotoDataUrl
            ? `<tr>
          <td colspan="2" class="c-center">
            <div style="font-weight: 800; margin-bottom: 3px;">عکس کارت/گواهی کمربند هارنس</div>
            ${
              permit.workAtHeight.harnessCertificatePhotoDataUrl
                ? `<img src="${permit.workAtHeight.harnessCertificatePhotoDataUrl}" style="max-height: 90px; max-width: 100%; border: 1px solid #94a3b8;" />`
                : '<div>پیوست نشده</div>'
            }
          </td>
          <td colspan="2" class="c-center">
            <div style="font-weight: 800; margin-bottom: 3px;">عکس موقعیت کار در ارتفاع</div>
            ${
              permit.workAtHeight.sitePositionPhotoDataUrl
                ? `<img src="${permit.workAtHeight.sitePositionPhotoDataUrl}" style="max-height: 90px; max-width: 100%; border: 1px solid #94a3b8;" />`
                : '<div>پیوست نشده</div>'
            }
          </td>
        </tr>`
            : ''
        }
      </tbody>
    </table>`
        : ''
    }

    <!-- RECOMMENDATIONS, LOTO & BLOCK C SAFE CONDITIONS -->
    <table>
      <tr>
        <td>
          <strong>توصیه‌های لازم و سایر شرایط مخاطره‌آمیز با ذکر دقیق مصادیق مربوطه:</strong>
          <div style="margin-top: 3px;">${esc(permit.recommendationsAndSpecialHazards || '—')}</div>
          ${
            permit.lotoApplied
              ? `<div style="margin-top: 3px; font-size: 8pt; color: #334155;"><strong>ایزولاسیون LOTO:</strong> پلاک قفل ${esc(permit.lotoLockNumber || 'نصب‌شده')}${permit.isolatedSystem ? ` — سیستم ایزوله: ${esc(permit.isolatedSystem)}` : ''}</div>`
              : ''
          }
          ${
            permit.safeConditions
              ? `<div style="margin-top: 3px; font-size: 8pt; color: #334155;">
                  تست بی‌برقی (Test for Dead): ${chk(permit.safeConditions.testForDeadVerified)}
                  &nbsp;|&nbsp; محصورسازی و علائم هشدار: ${chk(permit.safeConditions.barricadeAndSignageVerified)}
                  &nbsp;|&nbsp; پاکسازی مواد اشتعال‌پذیر: ${chk(permit.safeConditions.flammableClearanceVerified)}
                  ${permit.safeConditions.gasFreeCertificateNo ? `&nbsp;|&nbsp; گواهی Gas-Free: <strong>${esc(permit.safeConditions.gasFreeCertificateNo)}</strong>` : ''}
                </div>`
              : ''
          }
        </td>
      </tr>
    </table>

    ${
      permit.toolsAndEquipment && permit.toolsAndEquipment.length > 0
        ? `<!-- BLOCK D: TOOLS & CALIBRATION -->
    <table>
      <thead>
        <tr>
          <th style="width: 34%;">ابزارآلات و تجهیزات مجاز (بلوک D)</th>
          <th style="width: 18%;">کد / سریال</th>
          <th style="width: 16%;">سلامت</th>
          <th style="width: 16%;">اعتبار کالیبراسیون</th>
          <th style="width: 16%;">توضیحات</th>
        </tr>
      </thead>
      <tbody>
        ${permit.toolsAndEquipment
          .map(
            t => `<tr>
          <td>${esc(t.name)}</td>
          <td class="c-center">${esc(t.codeOrSerial || '—')}</td>
          <td class="c-center">${t.healthVerified ? '✓ سالم' : '✕ نقص'}</td>
          <td class="c-center">${toPersianDigits(t.calibrationValidUntil || '—')}</td>
          <td>${esc(t.notes || '—')}</td>
        </tr>`
          )
          .join('')}
      </tbody>
    </table>`
        : ''
    }

    ${
      permit.specificRisk || permit.autoAttachments
        ? `<!-- BLOCK E (RISK MATRIX) & BLOCK H (JSA / TBM) -->
    <table>
      <tr>
        <td style="width: 55%; vertical-align: top;">
          <strong>ارزیابی ریسک اختصاصی (بلوک E — R = P × S):</strong>
          ${
            permit.specificRisk
              ? `<div style="margin-top: 2px;">امتیاز: <strong>${toPersianDigits(permit.specificRisk.probability)} × ${toPersianDigits(permit.specificRisk.severity)} = ${toPersianDigits(permit.specificRisk.riskScore)}</strong> (${esc(permit.specificRisk.riskLevel)})</div>
                 <div style="font-size: 7.7pt; margin-top: 2px;">مهندسی: ${esc(permit.specificRisk.controls.engineering)} | مدیریتی: ${esc(permit.specificRisk.controls.administrative)}</div>`
              : '<div>—</div>'
          }
        </td>
        <td style="width: 45%; vertical-align: top;">
          <strong>پیوست‌های سیستمی (بلوک H — JSA &amp; TBM):</strong>
          ${
            permit.autoAttachments
              ? `<div style="margin-top: 2px;">کد JSA: <strong>${esc(permit.autoAttachments.jsaCode || '—')}</strong></div>
                 <div style="font-size: 7.7pt;">جلسه TBM: ${permit.autoAttachments.tbmHeld ? `برگزار شد (${toPersianDigits(permit.autoAttachments.tbmAttendeesCount || 0)} نفر)` : 'خیر'} — ${esc(permit.autoAttachments.tbmTopic || '')}</div>`
              : '<div>—</div>'
          }
        </td>
      </tr>
    </table>`
        : ''
    }

    <!-- AUTHORITY & EXECUTOR PLEDGES AND DUAL-STAGE / 4-STAGE SIGNATURES -->
    <table>
      <thead>
        <tr>
          <th style="width: 56%; text-align: right;">${HOT_WORK_PLEDGE_AREA_AUTHORITY}</th>
          <th style="width: 22%;">تایید اعتبار اولیه</th>
          <th style="width: 22%;">تایید تمدید اعتبار</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>نام و نام خانوادگی و امضاء مسئول محوطه:</strong> ${esc(auth?.areaAuthority.name || permit.signatures.areaSupervisor.name)}</td>
          <td class="c-center">${esc(auth?.areaAuthority.initialApprovedAt || permit.signatures.areaSupervisor.signedAt)}</td>
          <td class="c-center">${esc(auth?.areaAuthority.extensionApprovedAt || '—')}</td>
        </tr>
        <tr>
          <td><strong>نام و نام خانوادگی مسئول محوطه دوم (پروانه‌های دو امضایی):</strong> ${esc(auth?.secondAreaAuthority?.name || '—')}</td>
          <td class="c-center">${esc(auth?.secondAreaAuthority?.initialApprovedAt || '—')}</td>
          <td class="c-center">${esc(auth?.secondAreaAuthority?.extensionApprovedAt || '—')}</td>
        </tr>
        <tr>
          <td class="sub-bg">${HOT_WORK_PLEDGE_WORK_EXECUTOR}</td>
          <td class="sub-bg c-center">تایید اعتبار اولیه</td>
          <td class="sub-bg c-center">تایید تمدید اعتبار</td>
        </tr>
        <tr>
          <td><strong>نام و نام خانوادگی و امضاء مسئول اجرای کار:</strong> ${esc(auth?.workExecutor.name || permit.signatures.applicant.name)}</td>
          <td class="c-center">${esc(auth?.workExecutor.initialApprovedAt || permit.signatures.applicant.signedAt)}</td>
          <td class="c-center">${esc(auth?.workExecutor.extensionApprovedAt || '—')}</td>
        </tr>
        ${
          permit.hierarchicalSignOff
            ? `<tr>
          <td><strong>تأیید کارشناس HSE:</strong> ${esc(permit.hierarchicalSignOff.hseOfficer.name)} (${permit.hierarchicalSignOff.hseOfficer.approved ? '✓ تأیید شد' : 'در انتظار'})</td>
          <td colspan="2"><strong>مجازکننده نهایی (مدیر سایت):</strong> ${esc(permit.hierarchicalSignOff.siteManager.name)} (${permit.hierarchicalSignOff.siteManager.approved ? '✓ تأیید شد' : 'در انتظار'})</td>
        </tr>`
            : ''
        }
      </tbody>
    </table>

    <!-- CLOSURE / SUSPENSION / CONTINUATION HANDOVER (BLOCK G) -->
    <table>
      <tr>
        <td colspan="3" style="font-size: 8.3pt;">
          ${chk(closure?.outcome === 'completed')} فعالیت فوق در ساعت <strong>${toPersianDigits(closure?.completedAtTime || '............')}</strong> خاتمه یافت
          &nbsp;/&nbsp;
          ${chk(closure?.outcome === 'suspended_cancelled')} به حالت تعلیق درآمد (پروانه باطل شد)
          &nbsp;/&nbsp;
          ${chk(closure?.outcome === 'expired_continued_new_permit')} اعتبار زمانی آن به پایان رسید و با پروانه دیگری ${closure?.continuationPermitNumber ? `(${esc(closure.continuationPermitNumber)})` : ''} ادامه خواهد یافت.
          ${
            closure
              ? `<div style="margin-top: 3px; font-size: 7.8pt;">تسویه محل کار: ${chk(closure.workplaceClearedVerified)} &nbsp;|&nbsp; بازگشت ابزار و رفع LOTO: ${chk(closure.toolsReturnedVerified)}</div>`
              : ''
          }
        </td>
      </tr>
      <tr>
        <td style="width: 34%;">
          <strong>مسئول اجرای کار:</strong>
          ${esc(closure?.executorHandoverName || '—')}
        </td>
        <td style="width: 33%;">
          <strong>مسئول محوطه:</strong>
          ${esc(closure?.areaAuthorityHandoverName || '—')}
        </td>
        <td style="width: 33%;">
          <strong>تأیید نهایی HSE:</strong>
          ${esc(closure?.hseFinalVerifierName || '—')}
        </td>
      </tr>
    </table>
  </div>

  <!-- OFFICIAL DISTRIBUTION COPIES & DOCUMENT CODE -->
  <div class="footer-meta">
    <div>توزیع نسخ: &nbsp; ${distCopies.map(c => `<span style="margin-left: 14px;">${esc(c)}</span>`).join('')}</div>
    <div style="font-family: monospace; font-size: 9pt;">${esc(formCode)}</div>
  </div>
</body>
</html>`;
}

// Print cleanly via hidden iframe (avoids window.open popup blocking in iframe sandboxes)
export function printPermitAsPDF(permit: WorkPermit, companyName: string) {
  const html = generateWorkPermitHTML(permit, companyName);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 2500);
    }, 450);
  }
}

export function downloadPermitDocument(permit: WorkPermit, companyName: string) {
  const html = generateWorkPermitHTML(permit, companyName);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `PTW-${permit.permitNumber}-${permit.type}.html`;
  link.click();
  URL.revokeObjectURL(url);
}
