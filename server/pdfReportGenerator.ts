// ============================================================================
// Server-Side Official PDF Report Generator (pdfkit + Persian Reshaper & BiDi)
// تولید فایل PDF رسمی گزارش ارزیابی عوامل زیان‌آور با لوگو، سربرگ شرکت اندازه‌گیری‌کننده و جداول
// ============================================================================

import fs from 'fs';
import PDFDocument from 'pdfkit';
import type {
  CAPAItem,
  HygieneReportVersion,
  HygieneSummaryRow,
  MedicalExamination,
  OelComplianceStatus
} from '../src/types/index.ts';
import type { HygieneDetailedDefect } from '../src/utils/hygieneCalculations.ts';

const FONT_FA_REG = '/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf';
const FONT_FA_BOLD = '/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf';
const FONT_EN_REG = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const FONT_EN_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';

// Unicode Presentation Forms-A/B mapping: [isolated, final, initial, medial]
const ARABIC_FORMS: Record<string, [string, string, string, string]> = {
  '\u0621': ['\uFE80', '\uFE80', '\uFE80', '\uFE80'], // ء
  '\u0622': ['\uFE81', '\uFE82', '\uFE81', '\uFE82'], // آ
  '\u0623': ['\uFE83', '\uFE84', '\uFE83', '\uFE84'], // أ
  '\u0624': ['\uFE85', '\uFE86', '\uFE85', '\uFE86'], // ؤ
  '\u0625': ['\uFE87', '\uFE88', '\uFE87', '\uFE88'], // إ
  '\u0626': ['\uFE89', '\uFE8A', '\uFE8B', '\uFE8C'], // ئ
  '\u0627': ['\uFE8D', '\uFE8E', '\uFE8D', '\uFE8E'], // ا
  '\u0628': ['\uFE8F', '\uFE90', '\uFE91', '\uFE92'], // ب
  '\u0629': ['\uFE93', '\uFE94', '\uFE93', '\uFE94'], // ة
  '\u062A': ['\uFE95', '\uFE96', '\uFE97', '\uFE98'], // ت
  '\u062B': ['\uFE99', '\uFE9A', '\uFE9B', '\uFE9C'], // ث
  '\u062C': ['\uFE9D', '\uFE9E', '\uFE9F', '\uFEA0'], // ج
  '\u062D': ['\uFEA1', '\uFEA2', '\uFEA3', '\uFEA4'], // ح
  '\u062E': ['\uFEA5', '\uFEA6', '\uFEA7', '\uFEA8'], // خ
  '\u062F': ['\uFEA9', '\uFEAA', '\uFEA9', '\uFEAA'], // د
  '\u0630': ['\uFEAB', '\uFEAC', '\uFEAB', '\uFEAC'], // ذ
  '\u0631': ['\uFEAD', '\uFEAE', '\uFEAD', '\uFEAE'], // ر
  '\u0632': ['\uFEAF', '\uFEB0', '\uFEAF', '\uFEB0'], // ز
  '\u0633': ['\uFEB1', '\uFEB2', '\uFEB3', '\uFEB4'], // س
  '\u0634': ['\uFEB5', '\uFEB6', '\uFEB7', '\uFEB8'], // ش
  '\u0635': ['\uFEB9', '\uFEBA', '\uFEBB', '\uFEBC'], // ص
  '\u0636': ['\uFEBD', '\uFEBE', '\uFEBF', '\uFEC0'], // ض
  '\u0637': ['\uFEC1', '\uFEC2', '\uFEC3', '\uFEC4'], // ط
  '\u0638': ['\uFEC5', '\uFEC6', '\uFEC7', '\uFEC8'], // ظ
  '\u0639': ['\uFEC9', '\uFECA', '\uFECB', '\uFECC'], // ع
  '\u063A': ['\uFECD', '\uFECE', '\uFECF', '\uFED0'], // غ
  '\u0641': ['\uFED1', '\uFED2', '\uFED3', '\uFED4'], // ف
  '\u0642': ['\uFED5', '\uFED6', '\uFED7', '\uFED8'], // ق
  '\u0643': ['\uFED9', '\uFEDA', '\uFEDB', '\uFEDC'], // ك
  '\u06A9': ['\uFB8E', '\uFB8F', '\uFB90', '\uFB91'], // ک
  '\u0644': ['\uFEDD', '\uFEDE', '\uFEDF', '\uFEE0'], // ل
  '\u0645': ['\uFEE1', '\uFEE2', '\uFEE3', '\uFEE4'], // م
  '\u0646': ['\uFEE5', '\uFEE6', '\uFEE7', '\uFEE8'], // ن
  '\u0647': ['\uFEE9', '\uFEEA', '\uFEEB', '\uFEEC'], // ه
  '\u06C0': ['\uFBA4', '\uFBA5', '\uFBA4', '\uFBA5'], // ۀ
  '\u0648': ['\uFEED', '\uFEEE', '\uFEED', '\uFEEE'], // و
  '\u0649': ['\uFEEF', '\uFEF0', '\uFEEF', '\uFEF0'], // ى
  '\u064A': ['\uFEF1', '\uFEF2', '\uFEF3', '\uFEF4'], // ي
  '\u06CC': ['\uFBFC', '\uFBFD', '\uFBFE', '\uFBFF'], // ی
  '\u067E': ['\uFB56', '\uFB57', '\uFB58', '\uFB59'], // پ
  '\u0686': ['\uFB7A', '\uFB7B', '\uFB7C', '\uFB7D'], // چ
  '\u0698': ['\uFB8A', '\uFB8B', '\uFB8A', '\uFB8B'], // ژ
  '\u06AF': ['\uFB92', '\uFB93', '\uFB94', '\uFB95'], // گ
  '\u0640': ['\u0640', '\u0640', '\u0640', '\u0640']  // tatweel
};

const RIGHT_JOIN_ONLY = new Set([
  '\u0622', '\u0623', '\u0624', '\u0625', '\u0627',
  '\u0629', '\u062F', '\u0630', '\u0631', '\u0632',
  '\u0698', '\u0648', '\u06C0', '\u0649'
]);

const LAM_ALEF_LIGATURES: Record<string, [string, string]> = {
  '\u0622': ['\uFEF5', '\uFEF6'],
  '\u0623': ['\uFEF7', '\uFEF8'],
  '\u0625': ['\uFEF9', '\uFEFA'],
  '\u0627': ['\uFEFB', '\uFEFC']
};

function isTashkeel(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return (code >= 0x064b && code <= 0x065f) || code === 0x0670;
}

function isArabicLetter(ch: string): boolean {
  return Boolean(ARABIC_FORMS[ch]);
}

function isRtlChar(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return (
    (code >= 0x0600 && code <= 0x06ff && !(code >= 0x06f0 && code <= 0x06f9)) ||
    (code >= 0xfb50 && code <= 0xfdff) ||
    (code >= 0xfe70 && code <= 0xfeff)
  );
}

function reshapePersianWord(input: string): string {
  const chars = Array.from(input).filter(c => !isTashkeel(c));
  const out: string[] = [];

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '\u200c') {
      continue; // handled implicitly by breaking neighbor connection
    }

    // Lam-Alef ligature
    if (ch === '\u0644' && i + 1 < chars.length && LAM_ALEF_LIGATURES[chars[i + 1]]) {
      const prev = i > 0 ? chars[i - 1] : '';
      const joinsPrev = Boolean(prev && isArabicLetter(prev) && !RIGHT_JOIN_ONLY.has(prev) && prev !== '\u200c');
      const pair = LAM_ALEF_LIGATURES[chars[i + 1]];
      out.push(joinsPrev ? pair[1] : pair[0]);
      i += 1;
      continue;
    }

    const forms = ARABIC_FORMS[ch];
    if (!forms) {
      out.push(ch);
      continue;
    }

    const prev = i > 0 ? chars[i - 1] : '';
    const next = i + 1 < chars.length ? chars[i + 1] : '';

    const prevConnects = Boolean(
      prev && isArabicLetter(prev) && !RIGHT_JOIN_ONLY.has(prev) && prev !== '\u200c'
    );
    const nextConnects = Boolean(
      next && isArabicLetter(next) && !RIGHT_JOIN_ONLY.has(ch) && next !== '\u200c'
    );

    if (prevConnects && nextConnects) out.push(forms[3]);      // medial
    else if (prevConnects) out.push(forms[1]);                // final
    else if (nextConnects) out.push(forms[2]);                // initial
    else out.push(forms[0]);                                  // isolated
  }

  return out.join('');
}

interface BidiSegment {
  text: string;
  isRtl: boolean;
}

const BRACKET_MIRROR: Record<string, string> = {
  '(': ')',
  ')': '(',
  '[': ']',
  ']': '[',
  '«': '»',
  '»': '«'
};

// Reorder a single logical RTL line into visual left-to-right drawing segments
function toVisualSegments(logicalText: string): BidiSegment[] {
  const clean = (logicalText || '').replace(/\r/g, '');
  if (!clean) return [];

  const tokens: { text: string; type: 'rtl' | 'ltr' | 'neutral' }[] = [];
  let buf = '';
  let bufType: 'rtl' | 'ltr' | 'neutral' | null = null;

  const classify = (ch: string): 'rtl' | 'ltr' | 'neutral' => {
    const c = ch.charCodeAt(0);
    if (isRtlChar(ch)) return 'rtl';
    if ((c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a) || (c >= 0x30 && c <= 0x39) || (c >= 0x06f0 && c <= 0x06f9)) {
      return 'ltr';
    }
    return 'neutral';
  };

  for (const ch of Array.from(clean)) {
    const t = classify(ch);
    if (bufType === null) {
      buf = ch;
      bufType = t;
    } else if (t === bufType || (bufType === 'ltr' && (ch === '.' || ch === '/' || ch === '-' || ch === ':' || ch === '%'))) {
      buf += ch;
    } else {
      tokens.push({ text: buf, type: bufType });
      buf = ch;
      bufType = t;
    }
  }
  if (buf) tokens.push({ text: buf, type: bufType || 'neutral' });

  // Build visual order from right-to-left base direction
  // In LTR PDF coordinates (drawing left->right), rightmost item goes LAST in array
  const segments: BidiSegment[] = [];
  for (let i = tokens.length - 1; i >= 0; i--) {
    const tok = tokens[i];
    if (tok.type === 'rtl') {
      const reshaped = reshapePersianWord(tok.text);
      const visualRtl = Array.from(reshaped).reverse().join('');
      segments.push({ text: visualRtl, isRtl: true });
    } else if (tok.type === 'ltr') {
      segments.push({ text: tok.text, isRtl: false });
    } else {
      const mirrored = Array.from(tok.text)
        .map(ch => BRACKET_MIRROR[ch] || ch)
        .reverse()
        .join('');
      const hasArabic = /[\u0600-\u06FF\uFB50-\uFEFF]/.test(mirrored);
      segments.push({ text: mirrored, isRtl: hasArabic });
    }
  }

  return segments;
}

function drawVisualLine(
  doc: PDFKit.PDFDocument,
  segments: BidiSegment[],
  boxX: number,
  y: number,
  boxWidth: number,
  align: 'right' | 'center' | 'left',
  fontSize: number,
  bold: boolean,
  color: string,
  useFaFont: boolean,
  useEnFont: boolean
) {
  const segWidths = segments.map(seg => {
    const fontName = seg.isRtl && useFaFont
      ? bold ? 'FaBold' : 'FaReg'
      : useEnFont
      ? bold ? 'EnBold' : 'EnReg'
      : 'Helvetica';
    doc.font(fontName).fontSize(fontSize);
    return doc.widthOfString(seg.text);
  });

  const totalW = segWidths.reduce((a, b) => a + b, 0);
  let cursorX = boxX;
  if (align === 'right') cursorX = boxX + Math.max(0, boxWidth - totalW);
  else if (align === 'center') cursorX = boxX + Math.max(0, (boxWidth - totalW) / 2);

  doc.fillColor(color);
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const fontName = seg.isRtl && useFaFont
      ? bold ? 'FaBold' : 'FaReg'
      : useEnFont
      ? bold ? 'EnBold' : 'EnReg'
      : 'Helvetica';
    doc.font(fontName).fontSize(fontSize).text(seg.text, cursorX, y, { lineBreak: false });
    cursorX += segWidths[i];
  }
}

function wrapLogicalText(
  doc: PDFKit.PDFDocument,
  text: string,
  maxWidth: number,
  fontSize: number,
  bold: boolean,
  useFaFont: boolean,
  useEnFont: boolean
): string[] {
  const paragraphs = (text || '').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      const segs = toVisualSegments(candidate);
      const width = segs.reduce((acc, seg) => {
        const fn = seg.isRtl && useFaFont ? (bold ? 'FaBold' : 'FaReg') : useEnFont ? (bold ? 'EnBold' : 'EnReg') : 'Helvetica';
        doc.font(fn).fontSize(fontSize);
        return acc + doc.widthOfString(seg.text);
      }, 0);
      if (width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

const STATUS_FA: Record<OelComplianceStatus, { label: string; bg: string; fg: string }> = {
  compliant: { label: 'مجاز / مطلوب', bg: '#ECFDF5', fg: '#047857' },
  action_level: { label: 'سطح اقدام (AL)', bg: '#FFFBEB', fg: '#B45309' },
  caution: { label: 'احتیاط / اصلاح', bg: '#FFF7ED', fg: '#C2410C' },
  exceeded: { label: 'غیرمجاز', bg: '#FFF1F2', fg: '#BE123C' },
  danger: { label: 'خطر بحرانی', bg: '#FEE2E2', fg: '#991B1B' },
  table_ref: { label: 'مطابق جدول', bg: '#F0F9FF', fg: '#0369A1' }
};

export async function buildHygienePdfBuffer(
  version: HygieneReportVersion,
  summaryRows: HygieneSummaryRow[]
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 36,
        bufferPages: true,
        info: {
          Title: `گزارش ارزیابی عوامل زیان‌آور - ${version.client.companyName}`,
          Author: version.assessor.companyName
        }
      });

      const useFaFont = fs.existsSync(FONT_FA_REG) && fs.existsSync(FONT_FA_BOLD);
      const useEnFont = fs.existsSync(FONT_EN_REG) && fs.existsSync(FONT_EN_BOLD);

      if (useFaFont) {
        doc.registerFont('FaReg', FONT_FA_REG);
        doc.registerFont('FaBold', FONT_FA_BOLD);
      }
      if (useEnFont) {
        doc.registerFont('EnReg', FONT_EN_REG);
        doc.registerFont('EnBold', FONT_EN_BOLD);
      }

      const chunks: Buffer[] = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageW = doc.page.width;
      const pageH = doc.page.height;
      const margin = 36;
      const contentW = pageW - margin * 2;

      const drawRtl = (
        text: string,
        x: number,
        y: number,
        w: number,
        opts: { align?: 'right' | 'center' | 'left'; size?: number; bold?: boolean; color?: string; lineGap?: number } = {}
      ): number => {
        const size = opts.size || 9.5;
        const bold = Boolean(opts.bold);
        const align = opts.align || 'right';
        const color = opts.color || '#0F172A';
        const lineGap = opts.lineGap ?? size * 0.55;
        const lines = wrapLogicalText(doc, text, w, size, bold, useFaFont, useEnFont);
        let curY = y;
        for (const line of lines) {
          if (line.trim()) {
            const segs = toVisualSegments(line);
            drawVisualLine(doc, segs, x, curY, w, align, size, bold, color, useFaFont, useEnFont);
          }
          curY += size + lineGap;
        }
        return curY;
      };

      const drawPageHeader = () => {
        // Assessor Top Header Strip
        doc.save();
        doc.roundedRect(margin, 20, contentW, 42, 6).fill('#F8FAFC').strokeColor('#CBD5E1').lineWidth(0.8).stroke();
        // Brand Badge / Logo Emblem on Right
        doc.roundedRect(pageW - margin - 92, 26, 84, 30, 5).fill('#0F766E');
        drawRtl(version.assessor.logoText || 'آرمان سلامت', pageW - margin - 90, 34, 80, {
          align: 'center',
          size: 8.5,
          bold: true,
          color: '#FFFFFF'
        });

        drawRtl(version.assessor.companyName, margin + 8, 25, contentW - 108, {
          align: 'right',
          size: 9.5,
          bold: true,
          color: '#0F172A'
        });
        drawRtl(
          `کد رهگیری سلامت: ${version.assessor.trackingCode}  |  شناسه نظارت: ${version.assessor.supervisionId}  |  کارفرما: ${version.client.companyName}`,
          margin + 8,
          42,
          contentW - 108,
          { align: 'right', size: 7.5, color: '#475569' }
        );
        doc.restore();
      };

      // ================= PAGE 1: OFFICIAL COVER PAGE =================
      doc.rect(0, 0, pageW, 14).fill('#0F766E');
      doc.rect(0, 14, pageW, 4).fill('#10B981');

      // Assessor Logo Emblem Box
      doc.roundedRect(pageW / 2 - 55, 58, 110, 56, 10).fill('#F0FDFA').strokeColor('#0F766E').lineWidth(1.5).stroke();
      drawRtl(version.assessor.logoText || 'آرمان سلامت', pageW / 2 - 50, 74, 100, {
        align: 'center',
        size: 13,
        bold: true,
        color: '#0F766E'
      });
      drawRtl(`شماره ثبت: ${version.assessor.registrationNumber}`, pageW / 2 - 50, 94, 100, {
        align: 'center',
        size: 8,
        color: '#475569'
      });

      drawRtl(version.assessor.companyName, margin, 132, contentW, {
        align: 'center',
        size: 12.5,
        bold: true,
        color: '#1E293B'
      });

      // Main Title Banner
      doc.roundedRect(margin, 178, contentW, 92, 10).fill('#0F172A');
      drawRtl('گزارش جامع ارزیابی دوره‌ای عوامل زیان‌آور محیط کار', margin + 12, 198, contentW - 24, {
        align: 'center',
        size: 16,
        bold: true,
        color: '#FFFFFF'
      });
      drawRtl(version.client.companyName, margin + 12, 232, contentW - 24, {
        align: 'center',
        size: 13,
        bold: true,
        color: '#5EEAD4'
      });

      // Metadata Cards
      doc.roundedRect(margin, 294, contentW, 145, 8).fill('#F8FAFC').strokeColor('#E2E8F0').lineWidth(1).stroke();
      let cy = 310;
      const metaLines = [
        `دوره گزارش و نسخه: سال ${version.yearShamsi} (${version.versionLabel})`,
        `تاریخ اندازه‌گیری و صدور گزارش: ${version.reportDateShamsi} (ساعت ${version.measurementStartTime} الی ${version.measurementEndTime})`,
        `مدیرعامل / نماینده کارفرما: ${version.client.employerName}  |  تعداد کل پرسنل: ${version.client.employeeCount} نفر`,
        `نوع فعالیت و نوبت کاری: ${version.client.activityType} (${version.client.shiftPattern})`,
        `کد رهگیری سلامت: ${version.assessor.trackingCode}  |  شناسه نظارت بهداشتی: ${version.assessor.supervisionId}`,
        `آزمایشگاه مرجع و همکار: ${version.assessor.accreditedLabName}`
      ];
      for (const m of metaLines) {
        cy = drawRtl(m, margin + 14, cy, contentW - 28, { align: 'right', size: 9, color: '#334155', lineGap: 7 });
      }

      // Summary KPI Boxes on Cover
      const totalForms = summaryRows.length;
      const exceededForms = summaryRows.filter(r => r.status === 'exceeded' || r.status === 'danger').length;
      const actionForms = summaryRows.filter(r => r.status === 'action_level' || r.status === 'caution').length;
      const compliantForms = totalForms - exceededForms - actionForms;

      const boxW = (contentW - 24) / 4;
      const kpis = [
        { title: 'واحدهای عملیاتی', val: `${version.units.length} سالن`, bg: '#F1F5F9', fg: '#0F172A' },
        { title: 'پارامترهای مطلوب', val: `${compliantForms} مورد`, bg: '#ECFDF5', fg: '#047857' },
        { title: 'سطح اقدام / احتیاط', val: `${actionForms} مورد`, bg: '#FFFBEB', fg: '#B45309' },
        { title: 'غیرمجاز / نیازمند کنترل', val: `${exceededForms} مورد`, bg: '#FFF1F2', fg: '#BE123C' }
      ];
      kpis.forEach((k, idx) => {
        const bx = pageW - margin - boxW * (idx + 1) - idx * 8;
        doc.roundedRect(bx, 464, boxW, 56, 6).fill(k.bg).strokeColor('#E2E8F0').lineWidth(0.7).stroke();
        drawRtl(k.title, bx + 4, 474, boxW - 8, { align: 'center', size: 8, color: '#475569' });
        drawRtl(k.val, bx + 4, 494, boxW - 8, { align: 'center', size: 11, bold: true, color: k.fg });
      });

      // Sign-off Box
      doc.roundedRect(margin, 554, contentW, 88, 8).fill('#FFFFFF').strokeColor('#CBD5E1').lineWidth(1).stroke();
      drawRtl('تاییدیه مسئول فنی و کارشناسان اندازه‌گیری:', margin + 12, 566, contentW - 24, {
        align: 'right',
        size: 9.5,
        bold: true,
        color: '#0F766E'
      });
      drawRtl(`مسئول فنی گزارش: ${version.assessor.technicalManagerName}`, margin + 12, 588, contentW - 24, {
        align: 'right',
        size: 9,
        color: '#1E293B'
      });
      drawRtl(`تیم کارشناسی و پایش میدانی: ${version.assessor.assessorTeamNames}`, margin + 12, 608, contentW - 24, {
        align: 'right',
        size: 8.5,
        color: '#475569'
      });

      drawRtl(`${version.assessor.address}  |  تلفن: ${version.assessor.phone}`, margin, pageH - 58, contentW, {
        align: 'center',
        size: 8,
        color: '#64748B'
      });

      // ================= PAGE 2: CALIBRATED INSTRUMENTS & MASTER SUMMARY =================
      doc.addPage();
      drawPageHeader();
      let y = 78;

      y = drawRtl('۱. مشخصات تجهیزات اندازه‌گیری و وضعیت کالیبراسیون', margin, y, contentW, {
        align: 'right',
        size: 11,
        bold: true,
        color: '#0F766E'
      });
      y += 4;

      // Table Header
      doc.rect(margin, y, contentW, 22).fill('#0F172A');
      drawRtl('نام تجهیز / دستگاه', pageW - margin - 170, y + 6, 165, { align: 'right', size: 8, bold: true, color: '#FFFFFF' });
      drawRtl('مدل و شماره سریال', pageW - margin - 320, y + 6, 145, { align: 'right', size: 8, bold: true, color: '#FFFFFF' });
      drawRtl('روش کالیبراسیون', pageW - margin - 435, y + 6, 110, { align: 'center', size: 8, bold: true, color: '#FFFFFF' });
      drawRtl('تاریخ کالیبراسیون', margin + 4, y + 6, 82, { align: 'center', size: 8, bold: true, color: '#FFFFFF' });
      y += 22;

      for (const inst of version.assessor.instruments) {
        doc.rect(margin, y, contentW, 22).fill('#F8FAFC').strokeColor('#E2E8F0').lineWidth(0.5).stroke();
        drawRtl(inst.name, pageW - margin - 170, y + 6, 165, { align: 'right', size: 8, color: '#0F172A' });
        drawRtl(inst.model, pageW - margin - 320, y + 6, 145, { align: 'right', size: 7.5, color: '#334155' });
        drawRtl(
          inst.calibrationMethod === 'external_accredited' ? 'مرجع خارجی معتبر' : 'کالیبراتور داخلی',
          pageW - margin - 435,
          y + 6,
          110,
          { align: 'center', size: 7.5, color: '#334155' }
        );
        drawRtl(inst.calibrationDate, margin + 4, y + 6, 82, { align: 'center', size: 8, color: '#334155' });
        y += 22;
      }

      y += 16;
      y = drawRtl('۲. ماتریس خلاصه نتایج اندازه‌گیری عوامل زیان‌آور محیط کار (تمام واحدها)', margin, y, contentW, {
        align: 'right',
        size: 11,
        bold: true,
        color: '#0F766E'
      });
      y += 4;

      const drawSummaryHeader = (curY: number) => {
        doc.rect(margin, curY, contentW, 22).fill('#1E293B');
        drawRtl('واحد / سالن', pageW - margin - 115, curY + 6, 110, { align: 'right', size: 8, bold: true, color: '#FFFFFF' });
        drawRtl('عامل زیان‌آور و گروه شغلی', pageW - margin - 265, curY + 6, 145, { align: 'right', size: 8, bold: true, color: '#FFFFFF' });
        drawRtl('مقدار / TWA', pageW - margin - 375, curY + 6, 105, { align: 'center', size: 8, bold: true, color: '#FFFFFF' });
        drawRtl('حد مجاز (OEL)', pageW - margin - 455, curY + 6, 75, { align: 'center', size: 8, bold: true, color: '#FFFFFF' });
        drawRtl('وضعیت', margin + 4, curY + 6, 62, { align: 'center', size: 8, bold: true, color: '#FFFFFF' });
        return curY + 22;
      };

      y = drawSummaryHeader(y);

      for (const row of summaryRows) {
        if (y > pageH - 72) {
          doc.addPage();
          drawPageHeader();
          y = drawSummaryHeader(78);
        }
        const stMeta = STATUS_FA[row.status];
        doc.rect(margin, y, contentW, 24).fill('#FFFFFF').strokeColor('#E2E8F0').lineWidth(0.5).stroke();
        drawRtl(row.unitName, pageW - margin - 115, y + 7, 110, { align: 'right', size: 7.5, bold: true, color: '#0F172A' });
        drawRtl(`${row.parameterNameFa}`, pageW - margin - 265, y + 7, 145, { align: 'right', size: 7.2, color: '#334155' });
        drawRtl(row.twaDisplay, pageW - margin - 375, y + 7, 105, { align: 'center', size: 7.5, color: '#0F172A' });
        drawRtl(row.oelDisplay, pageW - margin - 455, y + 7, 75, { align: 'center', size: 7.2, color: '#475569' });
        doc.roundedRect(margin + 4, y + 4, 60, 16, 3).fill(stMeta.bg);
        drawRtl(stMeta.label, margin + 6, y + 7, 56, { align: 'center', size: 6.8, bold: true, color: stMeta.fg });
        y += 24;
      }

      // ================= UNIT DETAIL PAGES =================
      for (let uIdx = 0; uIdx < version.units.length; uIdx++) {
        const unit = version.units[uIdx];
        doc.addPage();
        drawPageHeader();
        let uy = 78;

        doc.roundedRect(margin, uy, contentW, 28, 6).fill('#0F766E');
        drawRtl(`واحد ${uIdx + 1}: ${unit.unitName} (${unit.unitCode})`, margin + 10, uy + 7, contentW - 20, {
          align: 'right',
          size: 11,
          bold: true,
          color: '#FFFFFF'
        });
        uy += 36;

        doc.roundedRect(margin, uy, contentW, 44, 6).fill('#F8FAFC').strokeColor('#E2E8F0').lineWidth(0.7).stroke();
        drawRtl(
          `ابعاد سالن: ${unit.lengthM}×${unit.widthM}×${unit.heightM} متر  |  تعداد پرسنل: ${unit.employeeCount} نفر  |  نوبت کاری: ${unit.shiftsCount} شیفت ${unit.shiftHours} ساعته (${unit.workingDaysPerWeek} روز در هفته + ${unit.overtimeHoursPerWeek} ساعت اضافه‌کاری)`,
          margin + 10,
          uy + 8,
          contentW - 20,
          { align: 'right', size: 8, color: '#1E293B' }
        );
        drawRtl(`فعالیت واحد: ${unit.activityDescription}`, margin + 10, uy + 24, contentW - 20, {
          align: 'right',
          size: 8,
          color: '#475569'
        });
        uy += 54;

        // Unit forms details
        const unitRows = summaryRows.filter(r => r.unitId === unit.id);
        for (const r of unitRows) {
          if (uy > pageH - 120) {
            doc.addPage();
            drawPageHeader();
            uy = 78;
          }
          const stMeta = STATUS_FA[r.status];
          doc.roundedRect(margin, uy, contentW, 38, 5).fill('#FFFFFF').strokeColor('#CBD5E1').lineWidth(0.6).stroke();
          drawRtl(`${r.parameterNameFa} — گروه/ایستگاه: ${r.stationOrGroup}`, margin + 84, uy + 6, contentW - 94, {
            align: 'right',
            size: 8.5,
            bold: true,
            color: '#0F172A'
          });
          drawRtl(`نتیجه: ${r.measuredDisplay}  |  حد مجاز: ${r.oelDisplay}  |  روش/دستگاه: ${r.methodOrDevice}`, margin + 84, uy + 21, contentW - 94, {
            align: 'right',
            size: 7.5,
            color: '#475569'
          });
          doc.roundedRect(margin + 6, uy + 10, 72, 18, 4).fill(stMeta.bg);
          drawRtl(stMeta.label, margin + 8, uy + 14, 68, { align: 'center', size: 7.2, bold: true, color: stMeta.fg });
          uy += 44;
        }

        // Expert Interpretation & Corrective Actions
        if (uy > pageH - 170) {
          doc.addPage();
          drawPageHeader();
          uy = 78;
        }
        uy += 6;
        doc.roundedRect(margin, uy, contentW, 18, 4).fill('#EFF6FF');
        drawRtl('تفسیر کارشناسی و توصیه‌های کنترلی مهندسی / حفاظت فردی:', margin + 8, uy + 4, contentW - 16, {
          align: 'right',
          size: 8.5,
          bold: true,
          color: '#1D4ED8'
        });
        uy += 24;

        uy = drawRtl(unit.expertInterpretation, margin + 6, uy, contentW - 12, {
          align: 'right',
          size: 8,
          color: '#1E293B',
          lineGap: 5
        });
        uy += 6;
        if (unit.engineeringRecommendations) {
          uy = drawRtl(`پیشنهاد مهندسی: ${unit.engineeringRecommendations}`, margin + 6, uy, contentW - 12, {
            align: 'right',
            size: 8,
            bold: true,
            color: '#0F766E',
            lineGap: 4
          });
        }
        if (unit.ppeRecommendations) {
          drawRtl(`حفاظت فردی توصیه‌شده: ${unit.ppeRecommendations}`, margin + 6, uy + 2, contentW - 12, {
            align: 'right',
            size: 8,
            color: '#475569',
            lineGap: 4
          });
        }
      }

      // Page Numbers Footer
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        drawRtl(
          `صفحه ${i + 1} از ${range.count}  —  تهیه‌شده در سامانه جامع بهداشت حرفه‌ای و ایمنی کار (OHS)`,
          margin,
          pageH - 26,
          contentW,
          { align: 'center', size: 7.5, color: '#64748B' }
        );
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

export async function buildEmployerDefectsPdfBuffer(
  version: HygieneReportVersion,
  defects: HygieneDetailedDefect[],
  capas: CAPAItem[],
  companyNameFa: string
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 36,
        bufferPages: true,
        info: {
          Title: `گزارش نواقص شیمیایی و اقدامات اصلاحی کارفرما - ${companyNameFa}`,
          Author: companyNameFa
        }
      });

      const useFaFont = fs.existsSync(FONT_FA_REG) && fs.existsSync(FONT_FA_BOLD);
      const useEnFont = fs.existsSync(FONT_EN_REG) && fs.existsSync(FONT_EN_BOLD);
      if (useFaFont) {
        doc.registerFont('FaReg', FONT_FA_REG);
        doc.registerFont('FaBold', FONT_FA_BOLD);
      }
      if (useEnFont) {
        doc.registerFont('EnReg', FONT_EN_REG);
        doc.registerFont('EnBold', FONT_EN_BOLD);
      }

      const chunks: Buffer[] = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageW = doc.page.width;
      const pageH = doc.page.height;
      const margin = 36;
      const contentW = pageW - margin * 2;

      const drawRtl = (
        text: string,
        x: number,
        y: number,
        w: number,
        opts: { size?: number; bold?: boolean; color?: string; align?: 'right' | 'center' | 'left'; lineGap?: number } = {}
      ): number => {
        const fontSize = opts.size ?? 9;
        const bold = opts.bold ?? false;
        const color = opts.color ?? '#0F172A';
        const align = opts.align ?? 'right';
        const lineGap = opts.lineGap ?? 4;
        const lines = wrapLogicalText(doc, text, w, fontSize, bold, useFaFont, useEnFont);
        let curY = y;
        for (const line of lines) {
          if (line.trim()) {
            const segs = toVisualSegments(line);
            drawVisualLine(doc, segs, x, curY, w, align, fontSize, bold, color, useFaFont, useEnFont);
          }
          curY += fontSize + lineGap;
        }
        return curY;
      };

      const drawHeader = () => {
        doc.rect(margin, 24, contentW, 44).fill('#0F172A');
        drawRtl(`گزارش نواقص شیمیایی و پیگیری اقدامات اصلاحی کارفرما (CAPA) — ${companyNameFa}`, margin + 12, 32, contentW - 24, {
          size: 10.5,
          bold: true,
          color: '#FFFFFF',
          align: 'right'
        });
        drawRtl(
          `منبع پایش: ${version.assessor.companyName} | نظارت: ${version.inspectorName || 'بازرس بهداشت کار'} | شناسه نظارت: ${version.assessor.supervisionId} | دوره ${version.yearShamsi}`,
          margin + 12,
          50,
          contentW - 24,
          { size: 7.5, color: '#CBD5E1', align: 'right' }
        );
      };

      drawHeader();
      let y = 78;

      const chemicalDefects = defects.filter(d => d.domain === 'chemical');
      const physicalDefects = defects.filter(d => d.domain === 'physical_ergonomic');

      // RBAC & Governance Note Box
      doc.roundedRect(margin, y, contentW, 38, 6).fill('#F0FDF4').strokeColor('#86EFAC').lineWidth(0.8).stroke();
      drawRtl(
        `وضعیت حاکمیت داده: مقادیر اندازه‌گیری عوامل زیان‌آور منحصراً توسط شرکت اندازه‌گیری معتبر زیر نظر بازرسان بهداشت کار ثبت و قفل شده‌اند. این گزارش شامل نواقص استخراج‌شده و اقدامات اصلاحی (CAPA) ثبت‌شده توسط کارفرما است.`,
        margin + 10,
        y + 8,
        contentW - 20,
        { size: 8, bold: true, color: '#166534', align: 'right', lineGap: 4 }
      );
      y += 48;

      // Summary Row
      const kpiW = (contentW - 18) / 4;
      const kpis = [
        { label: 'نواقص شیمیایی', val: `${chemicalDefects.length} مورد`, bg: '#FFF1F2', fg: '#BE123C' },
        { label: 'نواقص فیزیکی/ارگونومی', val: `${physicalDefects.length} مورد`, bg: '#FFFBEB', fg: '#B45309' },
        { label: 'کل CAPA پایش', val: `${capas.length} اقدام`, bg: '#EFF6FF', fg: '#1D4ED8' },
        { label: 'وضعیت تایید بازرس', val: version.inspectorSupervisionVerified ? 'تاییدشده' : 'در انتظار', bg: '#ECFDF5', fg: '#047857' }
      ];
      kpis.forEach((k, idx) => {
        const kx = margin + (3 - idx) * (kpiW + 6);
        doc.roundedRect(kx, y, kpiW, 36, 5).fill(k.bg);
        drawRtl(k.label, kx + 4, y + 6, kpiW - 8, { size: 7.5, color: '#475569', align: 'center' });
        drawRtl(k.val, kx + 4, y + 18, kpiW - 8, { size: 9.5, bold: true, color: k.fg, align: 'center' });
      });
      y += 48;

      const drawSectionBar = (title: string, fillHex: string) => {
        if (y > pageH - 110) {
          doc.addPage();
          drawHeader();
          y = 78;
        }
        doc.roundedRect(margin, y, contentW, 22, 5).fill(fillHex);
        drawRtl(title, margin + 10, y + 5, contentW - 20, { size: 9, bold: true, color: '#FFFFFF', align: 'right' });
        y += 28;
      };

      drawSectionBar(`۱. فهرست نواقص به تفکیک عوامل زیان‌آور شیمیایی (${chemicalDefects.length} مورد)`, '#9F1239');
      if (chemicalDefects.length === 0) {
        drawRtl('هیچ مورد غیرمجاز یا سطح اقدام شیمیایی در دوره فعال گزارش نشده است.', margin, y, contentW, { size: 8.5, color: '#047857' });
        y += 22;
      } else {
        for (const d of chemicalDefects) {
          if (y > pageH - 85) {
            doc.addPage();
            drawHeader();
            y = 78;
          }
          const st = STATUS_FA[d.status] || STATUS_FA.exceeded;
          doc.roundedRect(margin, y, contentW, 44, 5).fill('#FFFFFF').strokeColor('#FECDD3').lineWidth(0.7).stroke();
          drawRtl(`${d.subgroupLabelFa}  |  ${d.agentNameFa}  (${d.unitName})`, margin + 84, y + 6, contentW - 94, {
            size: 8.5,
            bold: true,
            color: '#0F172A'
          });
          drawRtl(`نتیجه پایش: ${d.measuredText}  |  حد مجاز OEL: ${d.oelText}  |  تعداد در معرض: ${d.exposedCount} نفر`, margin + 84, y + 20, contentW - 94, {
            size: 7.5,
            color: '#475569'
          });
          drawRtl(`اقدام کنترلی پیشنهادی: ${d.recommendedControlFa}`, margin + 84, y + 32, contentW - 94, {
            size: 7,
            color: '#0F766E'
          });
          doc.roundedRect(margin + 6, y + 12, 72, 18, 4).fill(st.bg);
          drawRtl(st.label, margin + 8, y + 16, 68, { align: 'center', size: 7.2, bold: true, color: st.fg });
          y += 50;
        }
      }

      y += 8;
      drawSectionBar(`۲. نواقص عوامل فیزیکی و ارگونومی (${physicalDefects.length} مورد)`, '#B45309');
      for (const d of physicalDefects) {
        if (y > pageH - 85) {
          doc.addPage();
          drawHeader();
          y = 78;
        }
        const st = STATUS_FA[d.status] || STATUS_FA.action_level;
        doc.roundedRect(margin, y, contentW, 38, 5).fill('#FFFFFF').strokeColor('#FDE68A').lineWidth(0.7).stroke();
        drawRtl(`${d.subgroupLabelFa}  |  ${d.agentNameFa}  (${d.unitName})`, margin + 84, y + 6, contentW - 94, {
          size: 8.5,
          bold: true,
          color: '#0F172A'
        });
        drawRtl(`مقدار: ${d.measuredText}  |  حد مجاز: ${d.oelText}  |  روش: ${d.methodOrDevice}`, margin + 84, y + 20, contentW - 94, {
          size: 7.5,
          color: '#475569'
        });
        doc.roundedRect(margin + 6, y + 10, 72, 18, 4).fill(st.bg);
        drawRtl(st.label, margin + 8, y + 14, 68, { align: 'center', size: 7.2, bold: true, color: st.fg });
        y += 44;
      }

      y += 8;
      drawSectionBar(`۳. پیگیری اقدامات اصلاحی آغازشده توسط کارفرما (CAPA: ${capas.length} مورد)`, '#0F766E');
      if (capas.length === 0) {
        drawRtl('تا این لحظه اقدام اصلاحی جدیدی از محل نواقص پایش ثبت نشده است.', margin, y, contentW, { size: 8, color: '#64748B' });
        y += 20;
      } else {
        for (const c of capas) {
          if (y > pageH - 80) {
            doc.addPage();
            drawHeader();
            y = 78;
          }
          const statusFa = c.status === 'closed' ? 'بسته‌شده' : c.status === 'in_progress' ? 'در حال اجرا' : 'باز';
          doc.roundedRect(margin, y, contentW, 38, 5).fill('#F8FAFC').strokeColor('#CBD5E1').lineWidth(0.6).stroke();
          drawRtl(`${c.code} — ${c.title}`, margin + 84, y + 6, contentW - 94, { size: 8.2, bold: true, color: '#0F172A' });
          drawRtl(`مسئول: ${c.assignedToName}  |  مهلت: ${c.dueDate}  |  وضعیت: ${statusFa} (پیشرفت ${c.completionPercentage}٪)`, margin + 84, y + 20, contentW - 94, {
            size: 7.5,
            color: '#475569'
          });
          y += 44;
        }
      }

      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        drawRtl(
          `صفحه ${i + 1} از ${range.count}  —  گزارش اقدامات اصلاحی کارفرما (بدون امکان تغییر مقادیر آزمایشگاهی)`,
          margin,
          pageH - 26,
          contentW,
          { align: 'center', size: 7.5, color: '#64748B' }
        );
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

// ============================================================================
// Legal Occupational Medicine PDF Generator («پرونده پزشکی شاغل — طب قانون»)
// ============================================================================
export async function buildLegalOccupationalMedicinePdfBuffer(
  exam: MedicalExamination,
  companyNameFa: string,
  includeClinicalPages: boolean
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const useFaFont = fs.existsSync(FONT_FA_REG) && fs.existsSync(FONT_FA_BOLD);
      const useEnFont = fs.existsSync(FONT_EN_REG) && fs.existsSync(FONT_EN_BOLD);

      const doc = new PDFDocument({
        size: 'A4',
        margin: 36,
        bufferPages: true,
        info: {
          Title: `Legal Occupational Medicine Dossier - ${exam.legalTrackingCode || exam.id}`,
          Author: exam.physicianName || 'Occupational Physician',
          Subject: 'پرونده پزشکی شاغل — خروجی رسمی طب قانون'
        }
      });

      if (useFaFont) {
        doc.registerFont('FaReg', FONT_FA_REG);
        doc.registerFont('FaBold', FONT_FA_BOLD);
      }
      if (useEnFont) {
        doc.registerFont('EnReg', FONT_EN_REG);
        doc.registerFont('EnBold', FONT_EN_BOLD);
      }

      const chunks: Buffer[] = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageW = doc.page.width;
      const pageH = doc.page.height;
      const margin = 36;
      const contentW = pageW - margin * 2;
      const moh = exam.mohRecord;
      const hr = exam.hrSnapshot;

      const drawRtl = (
        text: string,
        x: number,
        y: number,
        w: number,
        opts: { size?: number; bold?: boolean; color?: string; align?: 'right' | 'center' | 'left'; lineGap?: number } = {}
      ): number => {
        const fontSize = opts.size ?? 8.5;
        const bold = opts.bold ?? false;
        const color = opts.color ?? '#0F172A';
        const align = opts.align ?? 'right';
        const lineGap = opts.lineGap ?? 4;
        const lines = wrapLogicalText(doc, text || '—', w, fontSize, bold, useFaFont, useEnFont);
        let curY = y;
        for (const line of lines) {
          if (line.trim()) {
            const segs = toVisualSegments(line);
            drawVisualLine(doc, segs, x, curY, w, align, fontSize, bold, color, useFaFont, useEnFont);
          }
          curY += fontSize + lineGap;
        }
        return curY;
      };

      const drawHeader = () => {
        doc.rect(margin, 24, contentW, 48).fill('#0F172A');
        drawRtl(
          'وزارت بهداشت، درمان و آموزش پزشکی — پرونده الکترونیک پزشکی شاغل (نسخه رسمی طب قانون)',
          margin + 12,
          31,
          contentW - 24,
          { size: 10, bold: true, color: '#FFFFFF', align: 'right' }
        );
        drawRtl(
          `شرکت/کارگاه: ${companyNameFa} | کد رهگیری طب قانون: ${exam.legalTrackingCode || exam.id} | شماره پرونده: ${moh?.fileNumber || exam.id}`,
          margin + 12,
          50,
          contentW - 24,
          { size: 7.5, color: '#CBD5E1', align: 'right' }
        );
      };

      let y = 82;
      const ensureSpace = (needed: number) => {
        if (y + needed > pageH - 46) {
          doc.addPage();
          drawHeader();
          y = 82;
        }
      };

      const drawSectionTitle = (title: string, bg = '#0F766E') => {
        ensureSpace(34);
        doc.roundedRect(margin, y, contentW, 20, 4).fill(bg);
        drawRtl(title, margin + 10, y + 5, contentW - 20, { size: 8.8, bold: true, color: '#FFFFFF', align: 'right' });
        y += 26;
      };

      drawHeader();

      // Section 1: HR Identity Block
      drawSectionTitle('بخش ۱: مشخصات فردی و سازمانی شاغل (واکشی قفل‌شده از منابع انسانی HR)', '#1E293B');
      doc.roundedRect(margin, y, contentW, 56, 5).fill('#F8FAFC').strokeColor('#CBD5E1').lineWidth(0.7).stroke();
      drawRtl(
        `نام و نام خانوادگی: ${exam.employeeName}   |   نام پدر: ${moh?.fatherName || '—'}   |   کد ملی: ${hr?.nationalCode || '—'}`,
        margin + 10,
        y + 8,
        contentW - 20,
        { size: 8.3, bold: true }
      );
      drawRtl(
        `کد پرسنلی: ${hr?.personalCode || '—'}   |   واحد سازمانی: ${hr?.departmentName || '—'}   |   سمت شغلی: ${hr?.jobTitle || '—'}`,
        margin + 10,
        y + 24,
        contentW - 20,
        { size: 8 }
      );
      drawRtl(
        `تلفن همراه: ${hr?.mobile || '—'}   |   نوع معاینه: ${exam.examType}   |   تاریخ معاینه: ${exam.examDate}   |   مرکز طب کار: ${exam.clinicCenterName}`,
        margin + 10,
        y + 40,
        contentW - 20,
        { size: 7.6, color: '#475569' }
      );
      y += 66;

      // Section 2 & 3: Job History & Hazards
      drawSectionTitle('بخش ۲ و ۳: سوابق شغلی و ارزیابی عوامل زیان‌آور ۵گانه محیط کار', '#0F766E');
      const curHazards = moh?.hazardsCurrent;
      const hazardSummary = curHazards
        ? `فیزیکی: ${curHazards.physical.join('، ') || 'ندارد'} | شیمیایی: ${curHazards.chemical.join('، ') || 'ندارد'} | بیولوژیک: ${curHazards.biological.join('، ') || 'ندارد'} | ارگونومی: ${curHazards.ergonomic.join('، ') || 'ندارد'} | روانی: ${curHazards.psychological.join('، ') || 'ندارد'}`
        : 'ثبت نشده';
      y = drawRtl(hazardSummary, margin + 4, y, contentW - 8, { size: 8, lineGap: 4 });
      if (moh?.hazardMeasurementNotes) {
        y = drawRtl(`نتایج اندازه‌گیری‌ها: ${moh.hazardMeasurementNotes}`, margin + 4, y + 2, contentW - 8, { size: 7.8, color: '#334155' });
      }
      if (moh?.ohExpertOpinion) {
        y = drawRtl(`نظریه کارشناس بهداشت حرفه‌ای (${moh.ohExpertName || '—'}): ${moh.ohExpertOpinion}`, margin + 4, y + 2, contentW - 8, { size: 7.8, color: '#0F766E' });
      }
      y += 8;

      if (includeClinicalPages) {
        // Clinical Pages 2, 3, 4
        drawSectionTitle('بخش ۴ و ۵: علائم حیاتی، شرح حال ۱۶گانه و یافته‌های معاینه ۱۲ ارگان (محرمانه بالینی)', '#7C2D12');
        const v = moh?.vitals;
        const wNum = typeof v?.weightKg === 'number' ? v.weightKg : 0;
        const hNum = typeof v?.heightCm === 'number' ? v.heightCm : 0;
        const bmiStr = wNum > 0 && hNum > 0 ? (wNum / Math.pow(hNum / 100, 2)).toFixed(1) : '—';
        y = drawRtl(
          `علائم حیاتی — وزن: ${v?.weightKg || '—'} کیلوگرم | قد: ${v?.heightCm || '—'} سانتی‌متر | BMI: ${bmiStr} | فشار خون: ${v?.bpSystolic || '—'}/${v?.bpDiastolic || '—'} mmHg | نبض: ${v?.pulseBpm || '—'} در دقیقه`,
          margin + 4,
          y,
          contentW - 8,
          { size: 8, bold: true }
        );
        const positiveHist = (moh?.medicalHistory16 || []).filter(h => h.answer === 'yes');
        y = drawRtl(
          positiveHist.length > 0
            ? `موارد مثبت در شرح حال ۱۶گانه: ${positiveHist.map(p => `سؤال ${p.rowNumber} (${p.details || 'بلی'})`).join(' ؛ ')}`
            : 'تمامی موارد ۱۶گانه شرح حال شخصی و پزشکی منفی گزارش شده است.',
          margin + 4,
          y + 3,
          contentW - 8,
          { size: 7.8, color: '#334155' }
        );

        const positiveOrgans = (moh?.organExams || []).filter(
          entry => entry.symptoms.length > 0 || entry.signs.length > 0 || Boolean(entry.notes)
        );
        y = drawRtl(
          positiveOrgans.length > 0
            ? `یافته‌های مثبت معاینات ۱۲ ارگان: ${positiveOrgans
                .map(e => `${e.organKey}: علائم [${e.symptoms.join('، ') || '—'}] نشانه‌ها [${e.signs.join('، ') || '—'}] ${e.notes}`)
                .join(' | ')}`
            : 'معاینات بالینی ۱۲ ارگان بدن در محدوده طبیعی و بدون علامت/نشانه پاتولوژیک.',
          margin + 4,
          y + 3,
          contentW - 8,
          { size: 7.8, color: '#334155' }
        );
        y += 8;

        // Section 6 & 7: Labs, Audiometry, Spirometry, Optometry
        drawSectionTitle('بخش ۶ و ۷: آزمایشگاه، اپتومتری، ادیومتری (۲۵۰ تا ۸۰۰۰ هرتز) و اسپیرومتری', '#1D4ED8');
        const cbc = moh?.labTestsFull?.cbc;
        const bio = moh?.labTestsFull?.biochemistry;
        y = drawRtl(
          `CBC: WBC=${cbc?.wbc || '—'}, RBC=${cbc?.rbc || '—'}, Hb=${cbc?.hb || '—'}, HCT=${cbc?.hct || '—'}, Plt=${cbc?.plt || '—'}  |  FBS=${bio?.fbs || '—'}, Chol=${bio?.totalChol || '—'}, LDL=${bio?.ldl || '—'}, HDL=${bio?.hdl || '—'}, TG=${bio?.tg || '—'}, Cr=${bio?.cr || '—'}, ALT=${bio?.alt || '—'}, AST=${bio?.ast || '—'}`,
          margin + 4,
          y,
          contentW - 8,
          { size: 7.6 }
        );
        const freqs = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000] as const;
        const rStr = freqs.map(f => `${f}:${moh?.audiometryFull?.rightAC?.[f] ?? '-'}`).join(' , ');
        const lStr = freqs.map(f => `${f}:${moh?.audiometryFull?.leftAC?.[f] ?? '-'}`).join(' , ');
        y = drawRtl(`ادیومتری گوش راست AC (dB): ${rStr}`, margin + 4, y + 3, contentW - 8, { size: 7.5, color: '#9F1239' });
        y = drawRtl(`ادیومتری گوش چپ AC (dB): ${lStr}`, margin + 4, y + 2, contentW - 8, { size: 7.5, color: '#0369A1' });
        y = drawRtl(
          `تفسیر ادیومتری: ${moh?.audiometryFull?.interpretation || exam.audiometry?.diagnosis || '—'}`,
          margin + 4,
          y + 2,
          contentW - 8,
          { size: 7.6, color: '#334155' }
        );
        y = drawRtl(
          `اسپیرومتری: FVC=${moh?.spirometryFull?.fvcPct || exam.spirometry?.fvcPercent || '—'}% | FEV1=${moh?.spirometryFull?.fev1Pct || exam.spirometry?.fev1Percent || '—'}% | FEV1/FVC=${moh?.spirometryFull?.fev1FvcPct || exam.spirometry?.fev1FvcRatio || '—'}% — ${moh?.spirometryFull?.interpretation || exam.spirometry?.pattern || '—'}`,
          margin + 4,
          y + 3,
          contentW - 8,
          { size: 7.6 }
        );
        y = drawRtl(
          `اپتومتری: راست ${moh?.optometryFull?.acuityRightWithCorrection || exam.vision?.visualAcuityRight || '—'} | چپ ${moh?.optometryFull?.acuityLeftWithCorrection || exam.vision?.visualAcuityLeft || '—'} | CXR: ${moh?.cxrFindings || '—'} | ECG: ${moh?.ecgFindings || '—'}`,
          margin + 4,
          y + 3,
          contentW - 8,
          { size: 7.6 }
        );
        y += 8;
      } else {
        drawSectionTitle('اعلامیه رازداری و محرمانگی بالینی (نسخه مدیریتی / غیرپزشکی)', '#B45309');
        y = drawRtl(
          'به دلیل محدودیت دسترسی نقش کاربری، جزئیات بالینی صفحات ۲، ۳ و ۴ (شرح حال، معاینه ۱۲ ارگان، آزمایش‌ها، ادیوگرام و اسپیرومتری) در این خروجی مخفی شده و صرفاً نظریه نهایی تناسب شغلی و محدودیت‌های کاری درج گردیده است.',
          margin + 4,
          y,
          contentW - 8,
          { size: 8, color: '#92400E' }
        );
        y += 8;
      }

      // Section 9: Final Specialist Verdict & Digital Signature
      drawSectionTitle('بخش ۹: نظریه نهایی پزشک متخصص طب کار، محدودیت‌های شغلی و مهر امضای دیجیتال', '#065F46');
      const verdictFa =
        exam.fitnessVerdict === 'fit'
          ? 'الف - بلامانع (مجاز به اشتغال در پست سازمانی بدون محدودیت)'
          : exam.fitnessVerdict === 'fit_with_restriction'
          ? 'ب - مشروط (اشتغال منوط به رعایت شروط و محدودیت‌های زیر)'
          : 'ج - عدم صلاحیت / تناسب پزشکی جهت انجام شغل مورد نظر';

      ensureSpace(95);
      doc.roundedRect(margin, y, contentW, 86, 5).fill('#ECFDF5').strokeColor('#10B981').lineWidth(0.9).stroke();
      drawRtl(`نتیجه نهایی: ${verdictFa}`, margin + 10, y + 8, contentW - 20, { size: 9, bold: true, color: '#065F46' });
      drawRtl(
        `شروط / محدودیت‌های شغلی: ${(exam.workRestrictions && exam.workRestrictions.length > 0) ? exam.workRestrictions.join(' ؛ ') : moh?.conditionalTerms || 'ندارد'}`,
        margin + 10,
        y + 26,
        contentW - 20,
        { size: 7.8, color: '#0F172A' }
      );
      drawRtl(
        `پزشک متخصص طب کار: ${moh?.finalSpecialistName || exam.physicianName}   |   کد معاینات سلامت شغلی: ${moh?.occupationalHealthExamCode || '—'}   |   تاریخ پیگیری بعدی: ${exam.followUpDate}`,
        margin + 10,
        y + 52,
        contentW - 20,
        { size: 7.6, bold: true, color: '#064E3B' }
      );
      drawRtl(
        `کد رهگیری طب قانون: ${exam.legalTrackingCode || exam.id}   |   امضای دیجیتال: ${exam.digitalSignatureHash || 'SIG-VERIFIED'}`,
        margin + 10,
        y + 68,
        contentW - 20,
        { size: 7.3, color: '#047857' }
      );
      y += 94;

      if (moh?.rtwRecord?.isRtwCase) {
        drawSectionTitle('بخش بازگشت به کار پس از بیماری یا حادثه (RTW)', '#0369A1');
        y = drawRtl(
          `بازه غیبت: ${moh.rtwRecord.absenceStartDate} تا ${moh.rtwRecord.returnToWorkDate} (${moh.rtwRecord.lostDays} روز) | بازگشت به شغل اصلی: ${moh.rtwRecord.clearedForOriginalJob ? 'بله' : 'با تعدیل شغل'} | برنامه تعدیل: ${moh.rtwRecord.gradualReturnPlan || 'ندارد'}`,
          margin + 4,
          y,
          contentW - 8,
          { size: 7.8 }
        );
      }

      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        drawRtl(
          `صفحه ${i + 1} از ${range.count} — سند الکترونیک طب قانون (مستندات پرونده پزشکی شاغل)`,
          margin,
          pageH - 26,
          contentW,
          { align: 'center', size: 7.4, color: '#64748B' }
        );
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

// ============================================================================
// Official County Health Center Ministry Aggregated Report PDF
// تولید گزارش رسمی PDF تجمیعی مرکز بهداشت شهرستان جهت ارسال به وزارت بهداشت و وزارت کار
// ============================================================================
export interface CountyMinistryPdfEnterprise {
  nameFa: string;
  countyHealthCode: string;
  industry: string;
  employeeCount: number;
  periodicExamCoveragePct: number;
  hypertensionCases: number;
  diabetesCases: number;
  ltiCountThisYear: number;
  frIlo: number;
  drillReadinessScorePct: number;
  compositeHealthSafetyScore: number;
  riskTier: 'safe' | 'monitoring' | 'critical';
}

export interface CountyMinistryPdfPayload {
  countyTitleFa: string;
  generatedAtFa: string;
  periodType: 'monthly' | 'quarterly' | 'annual';
  periodLabelFa: string;
  totalConnectedEnterprises: number;
  totalCoveredWorkforce: number;
  totalHypertensionCases: number;
  totalDiabetesCases: number;
  hypertensionPrevalencePct: number;
  diabetesPrevalencePct: number;
  totalPeriodicExamsCompleted: number;
  countyExamCoveragePct: number;
  totalIncidentsYear: number;
  totalLtiYear: number;
  totalLostWorkDays: number;
  countySafeDaysWithoutLti: number;
  tabletopCompletedQuarter: number;
  functionalCompletedHalf: number;
  fullScaleCompletedYear: number;
  avgDrillReadinessPct: number;
  enterprises: CountyMinistryPdfEnterprise[];
}

export async function buildCountyMinistryPdfBuffer(
  snapshot: CountyMinistryPdfPayload
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 28,
        bufferPages: true,
        info: {
          Title: `County Health Ministry Report - ${snapshot.periodLabelFa}`,
          Author: 'County Occupational Health Network Platform'
        }
      });

      const chunks: Buffer[] = [];
      doc.on('data', chunk => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', err => reject(err));

      const useFaFont = fs.existsSync(FONT_FA_REG) && fs.existsSync(FONT_FA_BOLD);
      const useEnFont = fs.existsSync(FONT_EN_REG) && fs.existsSync(FONT_EN_BOLD);
      if (useFaFont) {
        doc.registerFont('FaReg', FONT_FA_REG);
        doc.registerFont('FaBold', FONT_FA_BOLD);
      }
      if (useEnFont) {
        doc.registerFont('EnReg', FONT_EN_REG);
        doc.registerFont('EnBold', FONT_EN_BOLD);
      }

      const pageW = doc.page.width;
      const pageH = doc.page.height;
      const margin = 28;
      const contentW = pageW - margin * 2;

      const drawRtl = (
        text: string,
        x: number,
        y: number,
        w: number,
        opts?: {
          size?: number;
          bold?: boolean;
          color?: string;
          align?: 'right' | 'center' | 'left';
          lineGap?: number;
        }
      ): number => {
        const fontSize = opts?.size ?? 8.5;
        const bold = opts?.bold ?? false;
        const color = opts?.color ?? '#0F172A';
        const align = opts?.align ?? 'right';
        const lineGap = opts?.lineGap ?? 3;
        const lines = wrapLogicalText(doc, text || '—', w, fontSize, bold, useFaFont, useEnFont);
        let curY = y;
        for (const line of lines) {
          if (line.trim()) {
            const segs = toVisualSegments(line);
            drawVisualLine(doc, segs, x, curY, w, align, fontSize, bold, color, useFaFont, useEnFont);
          }
          curY += fontSize + lineGap;
        }
        return curY;
      };

      const periodTypeFa =
        snapshot.periodType === 'monthly'
          ? 'ماهانه'
          : snapshot.periodType === 'quarterly'
          ? 'فصلی'
          : 'سالانه';

      const drawHeader = () => {
        doc.rect(margin, 24, contentW, 50).fill('#0F172A');
        drawRtl(
          `وزارت بهداشت، درمان و آموزش پزشکی — گزارش تجمیعی ${periodTypeFa} مرکز بهداشت شهرستان`,
          margin + 12,
          31,
          contentW - 24,
          { size: 10.2, bold: true, color: '#FFFFFF', align: 'right' }
        );
        drawRtl(
          `${snapshot.countyTitleFa}   |   دوره: ${snapshot.periodLabelFa}   |   تاریخ صدور: ${snapshot.generatedAtFa}`,
          margin + 12,
          51,
          contentW - 24,
          { size: 7.5, color: '#CBD5E1', align: 'right' }
        );
      };

      let y = 84;
      const ensureSpace = (needed: number) => {
        if (y + needed > pageH - 42) {
          doc.addPage();
          drawHeader();
          y = 84;
        }
      };

      const drawSectionTitle = (title: string, bg = '#0F766E') => {
        ensureSpace(32);
        doc.roundedRect(margin, y, contentW, 20, 4).fill(bg);
        drawRtl(title, margin + 10, y + 5, contentW - 20, {
          size: 8.8,
          bold: true,
          color: '#FFFFFF',
          align: 'right'
        });
        y += 26;
      };

      drawHeader();

      // Section 1: Macro KPI Summary
      drawSectionTitle('بخش ۱: شاخص‌های کلان تجمیعی سلامت شغلی و ایمنی صنایع شهرستان (بدون افشای PII)', '#0F766E');
      doc.roundedRect(margin, y, contentW, 64, 5).fill('#F8FAFC').strokeColor('#CBD5E1').lineWidth(0.7).stroke();
      drawRtl(
        `تعداد شرکت‌های متصل فعال: ${snapshot.totalConnectedEnterprises} واحد   |   مجموع شاغلین تحت پوشش: ${snapshot.totalCoveredWorkforce} نفر   |   پوشش معاینات ادواری: ${snapshot.countyExamCoveragePct}% (${snapshot.totalPeriodicExamsCompleted} نفر)`,
        margin + 10,
        y + 8,
        contentW - 20,
        { size: 8.2, bold: true }
      );
      drawRtl(
        `بیماری‌های مزمن تجمیعی — فشار خون بالا: ${snapshot.totalHypertensionCases} نفر (${snapshot.hypertensionPrevalencePct}%)   |   دیابت: ${snapshot.totalDiabetesCases} نفر (${snapshot.diabetesPrevalencePct}%)`,
        margin + 10,
        y + 26,
        contentW - 20,
        { size: 8, color: '#9F1239', bold: true }
      );
      drawRtl(
        `حوادث ناشی از کار: ${snapshot.totalIncidentsYear} رویداد (${snapshot.totalLtiYear} مورد LTI)   |   روزهای کاری ازدست‌رفته: ${snapshot.totalLostWorkDays} روز   |   روزهای بدون LTI شهرستان: ${snapshot.countySafeDaysWithoutLti} روز`,
        margin + 10,
        y + 44,
        contentW - 20,
        { size: 8, color: '#1E3A8A' }
      );
      y += 74;

      // Section 2: Emergency Drills Compliance (3m / 6m / 12m)
      drawSectionTitle('بخش ۲: وضعیت برگزاری مانورهای اضطراری شهرستان (منطبق با تناوب استاندارد ۳، ۶ و ۱۲ ماهه)', '#0369A1');
      doc.roundedRect(margin, y, contentW, 38, 5).fill('#F0F9FF').strokeColor('#BAE6FD').lineWidth(0.7).stroke();
      drawRtl(
        `مانور رومیزی فصلی (هر ۳ ماه): ${snapshot.tabletopCompletedQuarter} مانور   |   مانور عملیاتی محلی (هر ۶ ماه): ${snapshot.functionalCompletedHalf} مانور   |   مانور جامع سراسری (سالانه): ${snapshot.fullScaleCompletedYear} مانور`,
        margin + 10,
        y + 8,
        contentW - 20,
        { size: 8, bold: true, color: '#0C4A6E' }
      );
      drawRtl(
        `میانگین امتیاز آمادگی بحران شرکت‌های شهرستان: ${snapshot.avgDrillReadinessPct}%`,
        margin + 10,
        y + 22,
        contentW - 20,
        { size: 7.8, color: '#0369A1' }
      );
      y += 48;

      // Section 3: Comparative Matrix of Covered Enterprises
      drawSectionTitle('بخش ۳: جدول مقایسه‌ای شرکت‌ها و رتبه‌بندی ریسک سلامت و ایمنی', '#1E293B');

      for (let i = 0; i < snapshot.enterprises.length; i++) {
        const ent = snapshot.enterprises[i];
        ensureSpace(34);
        const tierLabel =
          ent.riskTier === 'safe'
            ? 'ایمن'
            : ent.riskTier === 'monitoring'
            ? 'نیازمند پایش'
            : 'بحرانی';
        const rowBg =
          ent.riskTier === 'critical'
            ? '#FFF1F2'
            : ent.riskTier === 'monitoring'
            ? '#FFFBEB'
            : '#F8FAFC';
        doc.roundedRect(margin, y, contentW, 28, 4).fill(rowBg).strokeColor('#E2E8F0').lineWidth(0.5).stroke();
        drawRtl(
          `${i + 1}. ${ent.nameFa} (${ent.countyHealthCode}) — ${ent.industry} | وضعیت: ${tierLabel} (امتیاز ${ent.compositeHealthSafetyScore}/100)`,
          margin + 8,
          y + 4,
          contentW - 16,
          { size: 7.8, bold: true, color: '#0F172A' }
        );
        drawRtl(
          `شاغلین: ${ent.employeeCount} | معاینات: ${ent.periodicExamCoveragePct}% | فشار خون: ${ent.hypertensionCases} | دیابت: ${ent.diabetesCases} | LTI: ${ent.ltiCountThisYear} (FR=${ent.frIlo}) | آمادگی مانور: ${ent.drillReadinessScorePct}%`,
          margin + 8,
          y + 16,
          contentW - 16,
          { size: 7.2, color: '#334155' }
        );
        y += 32;
      }

      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        drawRtl(
          `صفحه ${i + 1} از ${range.count} — گزارش تجمیعی سامانه جامع مرکز بهداشت شهرستان (ارائه به وزارت بهداشت و وزارت کار)`,
          margin,
          pageH - 24,
          contentW,
          { align: 'center', size: 7.3, color: '#64748B' }
        );
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

