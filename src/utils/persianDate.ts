// ============================================================================
// Persian Date & Number Utilities (Jalali Converter)
// ============================================================================

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  if (input === null || input === undefined) return '';
  return input
    .toString()
    .replace(/[0-9]/g, (w) => PERSIAN_DIGITS[+w]);
}

export function formatPersianNumber(num: number): string {
  if (isNaN(num)) return '۰';
  const parts = num.toLocaleString('en-US').split('.');
  const intPart = toPersianDigits(parts[0]);
  if (parts.length > 1) {
    return `${intPart}.${toPersianDigits(parts[1])}`;
  }
  return intPart;
}

// Gregorian to Jalali algorithm
export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy = (gy <= 1600) ? 0 : 979;
  gy -= (gy <= 1600) ? 621 : 1600;
  const gy2 = (gm > 2) ? (gy + 1) : gy;
  let days = (365 * gy) + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) - 80 + gd + g_d_m[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  jy += Math.floor((days - 1) / 365);
  if (days > 0) days = (days - 1) % 365;
  const jm = (days < 186) ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));
  return [jy, jm, jd];
}

export function formatToJalali(dateInput?: string | Date, includeDigitsFa: boolean = true): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return String(dateInput);

  const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  const monthStr = jm < 10 ? `0${jm}` : `${jm}`;
  const dayStr = jd < 10 ? `0${jd}` : `${jd}`;
  const res = `${jy}/${monthStr}/${dayStr}`;
  return includeDigitsFa ? toPersianDigits(res) : res;
}

export const PERSIAN_MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد',
  'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر',
  'دی', 'بهمن', 'اسفند'
];

export function getFullJalaliDate(dateInput?: string | Date): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return '';
  const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  const dayFa = toPersianDigits(jd);
  const monthName = PERSIAN_MONTH_NAMES[jm - 1];
  const yearFa = toPersianDigits(jy);
  return `${dayFa} ${monthName} ${yearFa}`;
}

export function getCurrentJalaliYear(): number {
  const d = new Date();
  const [jy] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return jy;
}

export function toEnglishDigits(input: string | number): string {
  if (input === null || input === undefined) return '';
  return String(input)
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

// Jalali to Gregorian algorithm (standard Kazimierz M. Borkowski conversion)
export function jalaliToGregorian(jy: number, jm: number, jd: number): [number, number, number] {
  let jy2 = jy;
  let gy = jy2 <= 979 ? 621 : 1600;
  jy2 -= jy2 <= 979 ? 0 : 979;
  let days =
    365 * jy2 +
    Math.floor(jy2 / 33) * 8 +
    Math.floor(((jy2 % 33) + 3) / 4) +
    78 +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  gy += 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  gy += Math.floor((days - 1) / 365);
  if (days > 365) days = (days - 1) % 365;
  let gd = days + 1;
  const isLeap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
  const salA = [0, 31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 1;
  while (gm <= 12 && gd > salA[gm]) {
    gd -= salA[gm];
    gm++;
  }
  return [gy, gm, gd];
}

/**
 * Parses ISO (YYYY-MM-DD), Jalali (1405/08/18 or ۱۴۰۵/۰۸/۱۸), or datetime strings
 * into a normalized YYYY-MM-DD Gregorian ISO string for reliable range filtering and sorting.
 */
export function parseFlexibleDateToIso(dateInput?: string | null): string | null {
  if (!dateInput) return null;
  const normalized = toEnglishDigits(dateInput).trim();
  if (!normalized) return null;

  // Match YYYY-MM-DD or YYYY/MM/DD (with optional time suffix)
  const match = normalized.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (match) {
    const y = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const d = parseInt(match[3], 10);
    if (y >= 1300 && y <= 1500) {
      const [gy, gm, gd] = jalaliToGregorian(y, m, d);
      return `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;
    }
    if (y >= 1900 && y <= 2100) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }

  const parsed = new Date(normalized);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().substring(0, 10);
  }
  return null;
}

/**
 * Formats any stored ISO or Jalali date string consistently as Persian Jalali (YYYY/MM/DD).
 */
export function formatAnyDateToJalali(dateInput?: string | null): string {
  if (!dateInput) return '—';
  const normalized = toEnglishDigits(dateInput).trim();
  const jalaliMatch = normalized.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/);
  if (jalaliMatch) {
    const y = parseInt(jalaliMatch[1], 10);
    if (y >= 1300 && y <= 1500) {
      return toPersianDigits(
        `${y}/${String(parseInt(jalaliMatch[2], 10)).padStart(2, '0')}/${String(parseInt(jalaliMatch[3], 10)).padStart(2, '0')}`
      );
    }
  }
  const iso = parseFlexibleDateToIso(dateInput);
  if (!iso) return toPersianDigits(dateInput);
  return formatToJalali(iso, true);
}

