// ============================================================================
// Sample Personnel Portrait Assets (Bundled Local Portraits)
// تصاویر پرسنلی فرضی آماده برای پرسنل نمونه و انتخاب سریع هنگام ثبت پرسنل جدید
// ============================================================================

import empMortezaRezaei from '../assets/images/emp_morteza_rezaei_1794851477125.jpg';
import empSaeedKarimi from '../assets/images/emp_saeed_karimi_1794851477978.jpg';
import empMaryamHosseini from '../assets/images/emp_maryam_hosseini_1794851478267.jpg';
import empDavoodAkbari from '../assets/images/emp_davood_akbari_1794851478911.jpg';
import empBehzadGhasemi from '../assets/images/emp_behzad_ghasemi_1794851478792.jpg';

export const EMP_AVATAR_MORTEZA = empMortezaRezaei;
export const EMP_AVATAR_SAEED = empSaeedKarimi;
export const EMP_AVATAR_MARYAM = empMaryamHosseini;
export const EMP_AVATAR_DAVOOD = empDavoodAkbari;
export const EMP_AVATAR_BEHZAD = empBehzadGhasemi;

export interface SampleEmployeeAvatar {
  id: string;
  labelFa: string;
  url: string;
}

export const EMPLOYEE_SAMPLE_AVATARS: SampleEmployeeAvatar[] = [
  {
    id: 'sample_morteza',
    labelFa: 'پرسنل فنی کوره (آقا)',
    url: empMortezaRezaei
  },
  {
    id: 'sample_saeed',
    labelFa: 'تکنسین تولید (آقا)',
    url: empSaeedKarimi
  },
  {
    id: 'sample_maryam',
    labelFa: 'کارشناس آزمایشگاه (خانم)',
    url: empMaryamHosseini
  },
  {
    id: 'sample_davood',
    labelFa: 'سرپرست ارشد نت (آقا)',
    url: empDavoodAkbari
  },
  {
    id: 'sample_behzad',
    labelFa: 'اپراتور اتاق کنترل (آقا)',
    url: empBehzadGhasemi
  }
];

export const DEFAULT_SAMPLE_AVATAR = empMortezaRezaei;
