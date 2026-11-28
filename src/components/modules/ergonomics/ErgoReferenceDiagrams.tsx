// ============================================================================
// Ergonomic Reference Diagrams & Simultaneous Zoom-and-Select Viewer
// تصاویر راهنمای آناتومیک و وضعیت بدن در کنار هر گام — همراه با بزرگنمایی و انتخاب همزمان
// ============================================================================

import React, { useState } from 'react';
import { Expand, FileImage, X, ZoomIn } from 'lucide-react';
import { ErgoMethodCode } from '../../../types';

export type ErgoDiagramId =
  | 'rula_upper_arm'
  | 'rula_lower_arm'
  | 'rula_wrist'
  | 'rula_wrist_twist'
  | 'rula_neck'
  | 'rula_trunk'
  | 'rula_legs'
  | 'reba_trunk'
  | 'reba_neck'
  | 'reba_legs'
  | 'reba_upper_arm'
  | 'reba_lower_arm'
  | 'reba_wrist'
  | 'owas_back'
  | 'owas_arms'
  | 'owas_legs'
  | 'owas_load'
  | 'niosh_geometry'
  | 'wera_shoulder'
  | 'wera_wrist'
  | 'wera_back'
  | 'wera_neck'
  | 'wera_leg'
  | 'wera_force'
  | 'wera_vibration'
  | 'wera_contact'
  | 'wera_duration';

export interface ErgoReferenceDiagramMeta {
  id: ErgoDiagramId;
  titleFa: string;
  methodCode: ErgoMethodCode;
  bodyPartFa: string;
  stageFa: string;
  sourceVersionFa: string;
  captionFa: string;
}

export const RULA_WORKSHEET_IMAGE_URL = '/assets/aistudio/Picture11_332e1ea5.png';

export const ERGO_DIAGRAM_CATALOG: Record<ErgoDiagramId, ErgoReferenceDiagramMeta> = {
  // RULA (McAtamney & Corlett 1993 / Cornell Worksheet 2001)
  rula_upper_arm: {
    id: 'rula_upper_arm',
    titleFa: 'راهنمای وضعیت بازو و شانه',
    methodCode: 'RULA',
    bodyPartFa: 'بازو و شانه (Upper Arm)',
    stageFa: 'گام ۱ و ۱a — گروه A',
    sourceVersionFa: 'McAtamney & Corlett (1993) · Cornell RULA Worksheet (2001)',
    captionFa: 'زاویه بازو نسبت به محور عمودی تنه در صفحه جانبی + اصلاح‌گرهای شانه بالا، دورشدگی و تکیه‌گاه'
  },
  rula_lower_arm: {
    id: 'rula_lower_arm',
    titleFa: 'راهنمای زاویه ساعد و آرنج',
    methodCode: 'RULA',
    bodyPartFa: 'ساعد و آرنج (Lower Arm)',
    stageFa: 'گام ۲ و ۲a — گروه A',
    sourceVersionFa: 'McAtamney & Corlett (1993) · Cornell RULA Worksheet (2001)',
    captionFa: 'خمش آرنج بین ۶۰ تا ۱۰۰ درجه (+۱)، کمتر از ۶۰ یا بیش از ۱۰۰ درجه (+۲) و عبور از خط میانی (+۱)'
  },
  rula_wrist: {
    id: 'rula_wrist',
    titleFa: 'راهنمای زاویه و انحراف مچ دست',
    methodCode: 'RULA',
    bodyPartFa: 'مچ دست (Wrist)',
    stageFa: 'گام ۳ و ۳a — گروه A',
    sourceVersionFa: 'McAtamney & Corlett (1993) · Cornell RULA Worksheet (2001)',
    captionFa: 'مچ خنثی ۰° (+۱)، خمش/اکستنشن ۰ تا ۱۵° (+۲)، بیش از ۱۵° (+۳) و انحراف جانبی از خط میانی (+۱)'
  },
  rula_wrist_twist: {
    id: 'rula_wrist_twist',
    titleFa: 'راهنمای چرخش مچ و ساعد',
    methodCode: 'RULA',
    bodyPartFa: 'چرخش مچ (Wrist Twist)',
    stageFa: 'گام ۴ — گروه A',
    sourceVersionFa: 'McAtamney & Corlett (1993) · Cornell RULA Worksheet (2001)',
    captionFa: 'چرخش ساعد در دامنه میانی (+۱) در برابر چرخش شدید نزدیک انتهای دامنه (+۲)'
  },
  rula_neck: {
    id: 'rula_neck',
    titleFa: 'راهنمای زاویه و چرخش گردن',
    methodCode: 'RULA',
    bodyPartFa: 'گردن (Neck)',
    stageFa: 'گام ۹ و ۹a — گروه B',
    sourceVersionFa: 'McAtamney & Corlett (1993) · Cornell RULA Worksheet (2001)',
    captionFa: 'خمش گردن ۰-۱۰° (+۱)، ۱۰-۲۰° (+۲)، بیش از ۲۰° (+۳)، اکستنشن به عقب (+۴) و چرخش/خمش جانبی'
  },
  rula_trunk: {
    id: 'rula_trunk',
    titleFa: 'راهنمای زاویه و انحراف تنه',
    methodCode: 'RULA',
    bodyPartFa: 'تنه و کمر (Trunk)',
    stageFa: 'گام ۱۰ و ۱۰a — گروه B',
    sourceVersionFa: 'McAtamney & Corlett (1993) · Cornell RULA Worksheet (2001)',
    captionFa: 'نشسته با تکیه‌گاه یا ایستاده صاف (+۱)، خمش ۰-۲۰° (+۲)، خمش ۲۰-۶۰° (+۳)، بیش از ۶۰° (+۴)'
  },
  rula_legs: {
    id: 'rula_legs',
    titleFa: 'راهنمای تکیه‌گاه و تعادل پاها',
    methodCode: 'RULA',
    bodyPartFa: 'پاها (Legs)',
    stageFa: 'گام ۱۱ — گروه B',
    sourceVersionFa: 'McAtamney & Corlett (1993) · Cornell RULA Worksheet (2001)',
    captionFa: 'پاها و کف پا دارای تکیه‌گاه متعادل و وزن یکنواخت (+۱) در برابر وضعیت نامتعادل یا بدون تکیه‌گاه (+۲)'
  },

  // REBA (Hignett & McAtamney 2000)
  reba_trunk: {
    id: 'reba_trunk',
    titleFa: 'راهنمای زاویه تنه در REBA',
    methodCode: 'REBA',
    bodyPartFa: 'تنه و کمر (Trunk)',
    stageFa: 'گروه A — گام ۱',
    sourceVersionFa: 'Hignett & McAtamney (2000) · REBA Official Worksheet',
    captionFa: 'عمود ۰° (۱)، خمش ۰-۲۰° یا اکستنشن (۲)، خمش ۲۰-۶۰° (۳)، خمش بیش از ۶۰° (۴) + چرخش/خمش جانبی (+۱)'
  },
  reba_neck: {
    id: 'reba_neck',
    titleFa: 'راهنمای زاویه گردن در REBA',
    methodCode: 'REBA',
    bodyPartFa: 'گردن (Neck)',
    stageFa: 'گروه A — گام ۲',
    sourceVersionFa: 'Hignett & McAtamney (2000) · REBA Official Worksheet',
    captionFa: 'خمش ۰ تا ۲۰ درجه (۱)، خمش بیش از ۲۰ درجه یا اکستنشن (۲) + چرخش یا خمش جانبی (+۱)'
  },
  reba_legs: {
    id: 'reba_legs',
    titleFa: 'راهنمای پاها و خمش زانو در REBA',
    methodCode: 'REBA',
    bodyPartFa: 'پاها و زانو (Legs & Knees)',
    stageFa: 'گروه A — گام ۳',
    sourceVersionFa: 'Hignett & McAtamney (2000) · REBA Official Worksheet',
    captionFa: 'تکیه‌گاه دوپا متعادل (+۱) یا تک‌پا/ناپایدار (+۲) به‌علاوه خمش زانو ۳۰-۶۰° (+۱) یا >۶۰° (+۲)'
  },
  reba_upper_arm: {
    id: 'reba_upper_arm',
    titleFa: 'راهنمای زاویه بازو در REBA',
    methodCode: 'REBA',
    bodyPartFa: 'بازو و شانه (Upper Arm)',
    stageFa: 'گروه B — گام ۷',
    sourceVersionFa: 'Hignett & McAtamney (2000) · REBA Official Worksheet',
    captionFa: 'زاویه بازو از ۲۰- تا ۲۰+ (۱)، ۲۰-۴۵° (۲)، ۴۵-۹۰° (۳)، >۹۰° (۴) + اصلاح‌گر شانه و تکیه‌گاه'
  },
  reba_lower_arm: {
    id: 'reba_lower_arm',
    titleFa: 'راهنمای زاویه ساعد در REBA',
    methodCode: 'REBA',
    bodyPartFa: 'ساعد و آرنج (Lower Arm)',
    stageFa: 'گروه B — گام ۸',
    sourceVersionFa: 'Hignett & McAtamney (2000) · REBA Official Worksheet',
    captionFa: 'خمش آرنج ۶۰ تا ۱۰۰ درجه (۱)، کمتر از ۶۰ درجه یا بیشتر از ۱۰۰ درجه (۲)'
  },
  reba_wrist: {
    id: 'reba_wrist',
    titleFa: 'راهنمای زاویه مچ دست در REBA',
    methodCode: 'REBA',
    bodyPartFa: 'مچ دست (Wrist)',
    stageFa: 'گروه B — گام ۹',
    sourceVersionFa: 'Hignett & McAtamney (2000) · REBA Official Worksheet',
    captionFa: 'خمش/اکستنشن ۰ تا ۱۵ درجه (۱)، بیش از ۱۵ درجه (۲) + انحراف جانبی یا چرخش مچ (+۱)'
  },

  // OWAS (Karhu et al. 1977 / FIOH 1992)
  owas_back: {
    id: 'owas_back',
    titleFa: 'کدهای چهارگانه کمر در OWAS',
    methodCode: 'OWAS',
    bodyPartFa: 'کمر و تنه (Back 1–4)',
    stageFa: 'گام ۱ — رقم اول کد OWAS',
    sourceVersionFa: 'Karhu et al. (1977) · FIOH OWAS Manual (1992)',
    captionFa: '۱: صاف | ۲: خمیده به جلو/عقب | ۳: چرخیده یا خم به پهلو | ۴: همزمان خمیده و چرخیده'
  },
  owas_arms: {
    id: 'owas_arms',
    titleFa: 'کدهای سه‌گانه بازوها در OWAS',
    methodCode: 'OWAS',
    bodyPartFa: 'بازوها (Arms 1–3)',
    stageFa: 'گام ۲ — رقم دوم کد OWAS',
    sourceVersionFa: 'Karhu et al. (1977) · FIOH OWAS Manual (1992)',
    captionFa: '۱: هر دو بازو زیر شانه | ۲: یک بازو هم‌سطح یا بالای شانه | ۳: هر دو بازو بالای شانه'
  },
  owas_legs: {
    id: 'owas_legs',
    titleFa: 'کدهای هفت‌گانه پاها در OWAS',
    methodCode: 'OWAS',
    bodyPartFa: 'پاها (Legs 1–7)',
    stageFa: 'گام ۳ — رقم سوم کد OWAS',
    sourceVersionFa: 'Karhu et al. (1977) · FIOH OWAS Manual (1992)',
    captionFa: '۱: نشسته | ۲: ایستاده دوپا | ۳: ایستاده تک‌پا | ۴: زانوهای خم | ۵: یک زانو خم | ۶: زانو زده | ۷: راه‌رفتن'
  },
  owas_load: {
    id: 'owas_load',
    titleFa: 'طبقات سه‌گانه بار/نیرو در OWAS',
    methodCode: 'OWAS',
    bodyPartFa: 'وزن بار / نیرو (Load 1–3)',
    stageFa: 'گام ۴ — رقم چهارم کد OWAS',
    sourceVersionFa: 'Karhu et al. (1977) · FIOH OWAS Manual (1992)',
    captionFa: '۱: کمتر از ۱۰ کیلوگرم | ۲: بین ۱۰ تا ۲۰ کیلوگرم | ۳: بیش از ۲۰ کیلوگرم'
  },

  // NIOSH (Waters et al. 1993)
  niosh_geometry: {
    id: 'niosh_geometry',
    titleFa: 'هندسه اندازه‌گیری پارامترهای معادله NIOSH',
    methodCode: 'NIOSH',
    bodyPartFa: 'کل بدن و کمر (هندسه بلند کردن بار)',
    stageFa: 'اندازه‌گیری H، V، D و A',
    sourceVersionFa: 'Waters et al. (1993) · NIOSH Applications Manual (94-110)',
    captionFa: 'H: فاصله افقی دست‌ها از میانه قوزک پا | V: ارتفاع دست‌ها از کف | D: مسافت جابه‌جایی عمودی | A: زاویه چرخش تنه'
  },

  // WERA (Rahman, Rani & Rohani 2011)
  wera_shoulder: {
    id: 'wera_shoulder',
    titleFa: 'راهنمای ارزیابی شانه در WERA',
    methodCode: 'WERA',
    bodyPartFa: 'شانه (Shoulder)',
    stageFa: 'آیتم ۱ از ۹ — پوسچر × تکرار',
    sourceVersionFa: 'Rahman, Rani & Rohani (2011) · WERA Official Tool',
    captionFa: 'مقایسه ارتفاع بازو نسبت به تنه و شانه همراه با شدت تکرار حرکت در ۳ سطح کم، متوسط و زیاد'
  },
  wera_wrist: {
    id: 'wera_wrist',
    titleFa: 'راهنمای ارزیابی مچ دست در WERA',
    methodCode: 'WERA',
    bodyPartFa: 'مچ دست (Wrist)',
    stageFa: 'آیتم ۲ از ۹ — پوسچر × تکرار',
    sourceVersionFa: 'Rahman, Rani & Rohani (2011) · WERA Official Tool',
    captionFa: 'خمش، انحراف و چرخش مچ دست همراه با تواتر حرکت در دقیقه'
  },
  wera_back: {
    id: 'wera_back',
    titleFa: 'راهنمای ارزیابی کمر و تنه در WERA',
    methodCode: 'WERA',
    bodyPartFa: 'کمر و تنه (Back)',
    stageFa: 'آیتم ۳ از ۹ — پوسچر × تکرار',
    sourceVersionFa: 'Rahman, Rani & Rohani (2011) · WERA Official Tool',
    captionFa: 'تنه صاف (۰-۲۰°)، خمش متوسط (۲۰-۶۰°) یا خمش شدید (>۶۰° / چرخش) همراه با تکرار حرکت'
  },
  wera_neck: {
    id: 'wera_neck',
    titleFa: 'راهنمای ارزیابی گردن در WERA',
    methodCode: 'WERA',
    bodyPartFa: 'گردن (Neck)',
    stageFa: 'آیتم ۴ از ۹ — پوسچر × تکرار',
    sourceVersionFa: 'Rahman, Rani & Rohani (2011) · WERA Official Tool',
    captionFa: 'گردن در وضعیت خنثی، خمش بیش از ۲۰° یا خمش/چرخش شدید همراه با تکرار یا حفظ وضعیت'
  },
  wera_leg: {
    id: 'wera_leg',
    titleFa: 'راهنمای ارزیابی پاها در WERA',
    methodCode: 'WERA',
    bodyPartFa: 'پاها (Leg)',
    stageFa: 'آیتم ۵ از ۹ — پوسچر × مدت',
    sourceVersionFa: 'Rahman, Rani & Rohani (2011) · WERA Official Tool',
    captionFa: 'نشسته/ایستاده با فضای مناسب در برابر فضای محدود یا وضعیت چمباتمه/زانوزده و مدت حفظ آن'
  },
  wera_force: {
    id: 'wera_force',
    titleFa: 'راهنمای ارزیابی نیروی اعمالی در WERA',
    methodCode: 'WERA',
    bodyPartFa: 'نیرو و وزن بار (Forceful)',
    stageFa: 'آیتم ۶ از ۹ — وزن بار × پوسچر کمر',
    sourceVersionFa: 'Rahman, Rani & Rohani (2011) · WERA Official Tool',
    captionFa: 'طبقه‌بندی بار (<۵ کیلوگرم، ۵-۱۰ کیلوگرم، >۱۰ کیلوگرم) در ترکیب با پوسچر کمر هنگام اعمال نیرو'
  },
  wera_vibration: {
    id: 'wera_vibration',
    titleFa: 'راهنمای ارزیابی ارتعاش ابزار در WERA',
    methodCode: 'WERA',
    bodyPartFa: 'ارتعاش دست و بازو (Vibration)',
    stageFa: 'آیتم ۷ از ۹ — مدت × پوسچر',
    sourceVersionFa: 'Rahman, Rani & Rohani (2011) · WERA Official Tool',
    captionFa: 'مدت کار با ابزار مرتعش در شیفت (۰ ساعت، ۱ تا ۴ ساعت، بیش از ۴ ساعت) همراه با وضعیت مچ/بازو'
  },
  wera_contact: {
    id: 'wera_contact',
    titleFa: 'راهنمای فشار تماسی در WERA',
    methodCode: 'WERA',
    bodyPartFa: 'فشار تماسی (Contact Stress)',
    stageFa: 'آیتم ۸ از ۹ — شدت تماس × پوسچر',
    sourceVersionFa: 'Rahman, Rani & Rohani (2011) · WERA Official Tool',
    captionFa: 'تماس دست یا ساعد با دسته سخت، لبه‌های تیز یا ابزار نامناسب در ترکیب با وضعیت بدنی'
  },
  wera_duration: {
    id: 'wera_duration',
    titleFa: 'راهنمای مدت کل انجام وظیفه در WERA',
    methodCode: 'WERA',
    bodyPartFa: 'مدت کل مواجهه روزانه (Task Duration)',
    stageFa: 'آیتم ۹ از ۹ — امتیاز مستقیم ۲، ۴ یا ۶',
    sourceVersionFa: 'Rahman, Rani & Rohani (2011) · WERA Official Tool',
    captionFa: 'کمتر از ۲ ساعت/روز (۲)، ۲ تا ۴ ساعت/روز (۴) و بیشتر از ۴ ساعت/روز (۶)'
  }
};

// ----------------------------------------------------------------------------
// Crisp Technical Anatomical SVG Diagrams (highlights active posture zone)
// ----------------------------------------------------------------------------

const STROKE_BASE = '#334155';
const STROKE_MUTED = '#94a3b8';
const ACTIVE_COLOR = '#047857';
const ACTIVE_BG = '#ecfdf5';
const GUIDE_ARC = '#0284c7';

export const ErgoPostureDiagram: React.FC<{
  diagramId: ErgoDiagramId;
  activeValue?: string | number | null;
  className?: string;
}> = ({ diagramId, activeValue, className = 'w-full h-36' }) => {
  const active = activeValue !== undefined && activeValue !== null ? String(activeValue) : '';

  const boxFill = (matches: string[]) => (matches.includes(active) ? ACTIVE_BG : '#f8fafc');
  const boxStroke = (matches: string[]) => (matches.includes(active) ? ACTIVE_COLOR : '#cbd5e1');
  const lineColor = (matches: string[]) => (matches.includes(active) ? ACTIVE_COLOR : STROKE_BASE);
  const textWeight = (matches: string[]) => (matches.includes(active) ? '700' : '500');

  switch (diagramId) {
    case 'rula_upper_arm':
    case 'reba_upper_arm': {
      const poses = [
        { key: 'neg20_20', label: '-20°..+20°', score: '+1', x: 34, armX: 39, armY: 78 },
        { key: 'ext_gt20', label: '>-20° اکستنشن', score: '+2', x: 102, armX: 83, armY: 71 },
        { key: '20_45', label: '+20°..45°', score: '+2', x: 170, armX: 190, armY: 74 },
        { key: '45_90', label: '+45°..90°', score: '+3', x: 238, armX: 266, armY: 54 },
        { key: 'gt_90', label: '>90°', score: '+4', x: 306, armX: 325, armY: 28 }
      ];
      return (
        <svg viewBox="0 0 345 108" className={className} role="img" aria-label="نمودار زاویه بازو">
          {poses.map(p => {
            const isAct = active === p.key;
            return (
              <g key={p.key}>
                <rect
                  x={p.x - 30}
                  y={6}
                  width={62}
                  height={96}
                  rx={6}
                  fill={boxFill([p.key])}
                  stroke={boxStroke([p.key])}
                  strokeWidth={isAct ? 1.8 : 1}
                />
                {/* Head */}
                <circle cx={p.x} cy={24} r={7} fill="none" stroke={STROKE_BASE} strokeWidth={1.6} />
                {/* Vertical reference line */}
                <line x1={p.x} y1={35} x2={p.x} y2={82} stroke={STROKE_MUTED} strokeWidth={1} strokeDasharray="2 2" />
                {/* Torso */}
                <line x1={p.x} y1={32} x2={p.x} y2={76} stroke={STROKE_BASE} strokeWidth={2.4} strokeLinecap="round" />
                {/* Shoulder joint */}
                <circle cx={p.x} cy={41} r={2.5} fill={lineColor([p.key])} />
                {/* Upper arm vector */}
                <line
                  x1={p.x}
                  y1={41}
                  x2={p.armX}
                  y2={p.armY}
                  stroke={lineColor([p.key])}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <text x={p.x + 1} y={91} textAnchor="middle" fontSize="8" fill="#475569" fontWeight={textWeight([p.key])}>
                  {p.label}
                </text>
                <text x={p.x + 1} y={100} textAnchor="middle" fontSize="8.5" fill={isAct ? ACTIVE_COLOR : '#0f172a'} fontWeight="700">
                  {p.score}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'rula_lower_arm':
    case 'reba_lower_arm': {
      const poses = [
        { key: '60_100', label: '60° تا 100°', score: '+1', x: 75, elbowX: 75, elbowY: 56, handX: 108, handY: 54 },
        { key: 'lt60_or_gt100', label: '<60° یا >100°', score: '+2', x: 225, elbowX: 225, elbowY: 56, handX: 249, handY: 32 }
      ];
      return (
        <svg viewBox="0 0 300 105" className={className} role="img" aria-label="نمودار زاویه ساعد">
          {poses.map(p => {
            const isAct = active === p.key;
            return (
              <g key={p.key}>
                <rect
                  x={p.x - 65}
                  y={6}
                  width={132}
                  height={93}
                  rx={6}
                  fill={boxFill([p.key])}
                  stroke={boxStroke([p.key])}
                  strokeWidth={isAct ? 1.8 : 1}
                />
                <circle cx={p.x - 16} cy={22} r={7} fill="none" stroke={STROKE_BASE} strokeWidth={1.6} />
                <line x1={p.x - 16} y1={30} x2={p.x - 16} y2={74} stroke={STROKE_BASE} strokeWidth={2.4} strokeLinecap="round" />
                {/* Upper arm */}
                <line x1={p.x - 16} y1={38} x2={p.elbowX} y2={p.elbowY} stroke={STROKE_BASE} strokeWidth={2.6} strokeLinecap="round" />
                {/* Forearm */}
                <line x1={p.elbowX} y1={p.elbowY} x2={p.handX} y2={p.handY} stroke={lineColor([p.key])} strokeWidth={3.2} strokeLinecap="round" />
                <circle cx={p.elbowX} cy={p.elbowY} r={2.8} fill={GUIDE_ARC} />
                {p.key === 'lt60_or_gt100' && (
                  <line x1={p.elbowX} y1={p.elbowY} x2={p.elbowX + 20} y2={p.elbowY + 20} stroke={lineColor([p.key])} strokeWidth={2} strokeDasharray="3 2" />
                )}
                <text x={p.x + 1} y={86} textAnchor="middle" fontSize="9" fill="#334155" fontWeight={textWeight([p.key])}>
                  {p.label}
                </text>
                <text x={p.x + 1} y={96} textAnchor="middle" fontSize="9" fill={isAct ? ACTIVE_COLOR : '#0f172a'} fontWeight="700">
                  {p.score}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'rula_wrist':
    case 'reba_wrist': {
      const isReba = diagramId === 'reba_wrist';
      const poses = [
        { key: 'neutral', label: 'خنثی 0°', score: isReba ? '+1' : '+1', x: 52, handY: 46 },
        { key: '0_15', label: '0° تا 15°', score: isReba ? '+1' : '+2', x: 150, handY: 38 },
        { key: 'gt_15', label: '>15° خمش/اکستنشن', score: isReba ? '+2' : '+3', x: 248, handY: 25 }
      ];
      return (
        <svg viewBox="0 0 300 100" className={className} role="img" aria-label="نمودار زاویه مچ دست">
          {poses.map(p => {
            const isAct = active === p.key;
            return (
              <g key={p.key}>
                <rect
                  x={p.x - 45}
                  y={6}
                  width={90}
                  height={88}
                  rx={6}
                  fill={boxFill([p.key])}
                  stroke={boxStroke([p.key])}
                  strokeWidth={isAct ? 1.8 : 1}
                />
                {/* Neutral axis */}
                <line x1={p.x - 35} y1={46} x2={p.x + 36} y2={46} stroke={STROKE_MUTED} strokeWidth={1} strokeDasharray="2 2" />
                {/* Forearm */}
                <line x1={p.x - 34} y1={46} x2={p.x + 2} y2={46} stroke={STROKE_BASE} strokeWidth={4} strokeLinecap="round" />
                {/* Wrist joint */}
                <circle cx={p.x + 2} cy={46} r={3} fill={GUIDE_ARC} />
                {/* Hand angle */}
                <line x1={p.x + 2} y1={46} x2={p.x + 32} y2={p.handY} stroke={lineColor([p.key])} strokeWidth={3.5} strokeLinecap="round" />
                {p.key !== 'neutral' && (
                  <line
                    x1={p.x + 2}
                    y1={46}
                    x2={p.x + 32}
                    y2={92 - p.handY}
                    stroke={lineColor([p.key])}
                    strokeWidth={1.8}
                    strokeDasharray="3 2"
                  />
                )}
                <text x={p.x} y={79} textAnchor="middle" fontSize="8.5" fill="#334155" fontWeight={textWeight([p.key])}>
                  {p.label}
                </text>
                <text x={p.x} y={90} textAnchor="middle" fontSize="9" fill={isAct ? ACTIVE_COLOR : '#0f172a'} fontWeight="700">
                  {p.score}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'rula_wrist_twist': {
      const poses = [
        { key: 'mid_range', label: 'چرخش دامنه میانی', score: '+1', x: 75, rot: 20 },
        { key: 'end_range', label: 'چرخش انتهای دامنه', score: '+2', x: 225, rot: 75 }
      ];
      return (
        <svg viewBox="0 0 300 94" className={className} role="img" aria-label="نمودار چرخش مچ دست">
          {poses.map(p => {
            const isAct = active === p.key;
            return (
              <g key={p.key}>
                <rect
                  x={p.x - 65}
                  y={6}
                  width={130}
                  height={82}
                  rx={6}
                  fill={boxFill([p.key])}
                  stroke={boxStroke([p.key])}
                  strokeWidth={isAct ? 1.8 : 1}
                />
                <line x1={p.x - 36} y1={40} x2={p.x + 12} y2={40} stroke={STROKE_BASE} strokeWidth={4} strokeLinecap="round" />
                <ellipse
                  cx={p.x + 22}
                  cy={40}
                  rx={12}
                  ry={p.rot > 40 ? 4.5 : 8}
                  fill="none"
                  stroke={lineColor([p.key])}
                  strokeWidth={2.5}
                  transform={`rotate(${p.rot}, ${p.x + 22}, 40)`}
                />
                <path
                  d={`M ${p.x + 10} 23 A 16 16 0 0 1 ${p.x + 34} 28`}
                  fill="none"
                  stroke={GUIDE_ARC}
                  strokeWidth={1.6}
                />
                <text x={p.x} y={71} textAnchor="middle" fontSize="8.8" fill="#334155" fontWeight={textWeight([p.key])}>
                  {p.label}
                </text>
                <text x={p.x} y={83} textAnchor="middle" fontSize="9" fill={isAct ? ACTIVE_COLOR : '#0f172a'} fontWeight="700">
                  {p.score}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'rula_neck':
    case 'reba_neck': {
      const isReba = diagramId === 'reba_neck';
      const poses = [
        { key: '0_10', label: '0° تا 10°', score: '+1', x: 42, hx: 45, hy: 26 },
        { key: '10_20', label: '10° تا 20°', score: isReba ? '+1' : '+2', x: 114, hx: 121, hy: 28 },
        { key: 'gt_20', label: '>20° خمش', score: isReba ? '+2' : '+3', x: 186, hx: 199, hy: 34 },
        { key: 'extension', label: 'اکستنشن', score: isReba ? '+2' : '+4', x: 258, hx: 247, hy: 28 }
      ];
      return (
        <svg viewBox="0 0 300 102" className={className} role="img" aria-label="نمودار زاویه گردن">
          {poses.map(p => {
            const isAct = active === p.key;
            return (
              <g key={p.key}>
                <rect
                  x={p.x - 33}
                  y={6}
                  width={66}
                  height={90}
                  rx={6}
                  fill={boxFill([p.key])}
                  stroke={boxStroke([p.key])}
                  strokeWidth={isAct ? 1.8 : 1}
                />
                <line x1={p.x} y1={16} x2={p.x} y2={72} stroke={STROKE_MUTED} strokeWidth={1} strokeDasharray="2 2" />
                <line x1={p.x} y1={44} x2={p.x} y2={72} stroke={STROKE_BASE} strokeWidth={3} strokeLinecap="round" />
                <line x1={p.x} y1={44} x2={p.hx} y2={p.hy + 7} stroke={lineColor([p.key])} strokeWidth={2.6} strokeLinecap="round" />
                <circle cx={p.hx} cy={p.hy} r={7.5} fill="none" stroke={lineColor([p.key])} strokeWidth={2} />
                <text x={p.x} y={83} textAnchor="middle" fontSize="8.2" fill="#334155" fontWeight={textWeight([p.key])}>
                  {p.label}
                </text>
                <text x={p.x} y={93} textAnchor="middle" fontSize="8.8" fill={isAct ? ACTIVE_COLOR : '#0f172a'} fontWeight="700">
                  {p.score}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'rula_trunk':
    case 'reba_trunk': {
      const isReba = diagramId === 'reba_trunk';
      const poses = [
        { key: 'upright', label: 'صاف 0°', score: '+1', x: 34, tx: 34, ty: 29 },
        { key: '0_20', label: '0° تا 20°', score: '+2', x: 102, tx: 112, ty: 31 },
        { key: '20_60', label: '20° تا 60°', score: '+3', x: 170, tx: 192, ty: 40 },
        { key: 'gt_60', label: '>60°', score: '+4', x: 238, tx: 266, ty: 55 },
        { key: 'extension', label: 'اکستنشن', score: isReba ? '+2' : '+2', x: 306, tx: 294, ty: 32 }
      ];
      return (
        <svg viewBox="0 0 345 106" className={className} role="img" aria-label="نمودار زاویه تنه و کمر">
          {poses.map(p => {
            const isAct = active === p.key;
            return (
              <g key={p.key}>
                <rect
                  x={p.x - 30}
                  y={6}
                  width={62}
                  height={94}
                  rx={6}
                  fill={boxFill([p.key])}
                  stroke={boxStroke([p.key])}
                  strokeWidth={isAct ? 1.8 : 1}
                />
                <line x1={p.x} y1={18} x2={p.x} y2={78} stroke={STROKE_MUTED} strokeWidth={1} strokeDasharray="2 2" />
                {/* Legs */}
                <line x1={p.x} y1={60} x2={p.x} y2={78} stroke={STROKE_BASE} strokeWidth={2.5} strokeLinecap="round" />
                {/* Hip joint */}
                <circle cx={p.x} cy={60} r={2.5} fill={GUIDE_ARC} />
                {/* Trunk */}
                <line x1={p.x} y1={60} x2={p.tx} y2={p.ty} stroke={lineColor([p.key])} strokeWidth={3} strokeLinecap="round" />
                {/* Head */}
                <circle cx={p.tx} cy={p.ty - 7} r={6} fill="none" stroke={lineColor([p.key])} strokeWidth={1.8} />
                <text x={p.x + 1} y={89} textAnchor="middle" fontSize="8" fill="#334155" fontWeight={textWeight([p.key])}>
                  {p.label}
                </text>
                <text x={p.x + 1} y={98} textAnchor="middle" fontSize="8.5" fill={isAct ? ACTIVE_COLOR : '#0f172a'} fontWeight="700">
                  {p.score}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'rula_legs':
    case 'reba_legs': {
      const isReba = diagramId === 'reba_legs';
      const poses = isReba
        ? [
            { key: 'bilateral_balanced', label: 'ایستاده متعادل دوپا', score: '+1', x: 75, oneLeg: false },
            { key: 'unilateral_unstable', label: 'تک‌پا / نامتعادل', score: '+2', x: 225, oneLeg: true }
          ]
        : [
            { key: 'supported_balanced', label: 'پاها با تکیه‌گاه متعادل', score: '+1', x: 75, oneLeg: false },
            { key: 'unsupported', label: 'نامتعادل / بدون تکیه‌گاه', score: '+2', x: 225, oneLeg: true }
          ];
      return (
        <svg viewBox="0 0 300 98" className={className} role="img" aria-label="نمودار وضعیت پاها">
          {poses.map(p => {
            const isAct = active === p.key;
            return (
              <g key={p.key}>
                <rect
                  x={p.x - 65}
                  y={6}
                  width={130}
                  height={86}
                  rx={6}
                  fill={boxFill([p.key])}
                  stroke={boxStroke([p.key])}
                  strokeWidth={isAct ? 1.8 : 1}
                />
                {/* Floor */}
                <line x1={p.x - 36} y1={66} x2={p.x + 36} y2={66} stroke={STROKE_MUTED} strokeWidth={1.4} />
                {/* Pelvis */}
                <line x1={p.x - 10} y1={24} x2={p.x + 10} y2={24} stroke={STROKE_BASE} strokeWidth={3} strokeLinecap="round" />
                {/* Left leg */}
                <line x1={p.x - 8} y1={24} x2={p.x - 10} y2={65} stroke={lineColor([p.key])} strokeWidth={3} strokeLinecap="round" />
                {/* Right leg */}
                {p.oneLeg ? (
                  <>
                    <line x1={p.x + 8} y1={24} x2={p.x + 22} y2={42} stroke={lineColor([p.key])} strokeWidth={3} strokeLinecap="round" />
                    <line x1={p.x + 22} y1={42} x2={p.x + 14} y2={56} stroke={lineColor([p.key])} strokeWidth={3} strokeLinecap="round" />
                  </>
                ) : (
                  <line x1={p.x + 8} y1={24} x2={p.x + 10} y2={65} stroke={lineColor([p.key])} strokeWidth={3} strokeLinecap="round" />
                )}
                <text x={p.x} y={78} textAnchor="middle" fontSize="8.5" fill="#334155" fontWeight={textWeight([p.key])}>
                  {p.label}
                </text>
                <text x={p.x} y={89} textAnchor="middle" fontSize="9" fill={isAct ? ACTIVE_COLOR : '#0f172a'} fontWeight="700">
                  {p.score}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'owas_back': {
      const poses = [
        { key: '1', label: '۱. صاف', x: 42, tx: 42, ty: 28, twist: false },
        { key: '2', label: '۲. خمیده', x: 114, tx: 134, ty: 40, twist: false },
        { key: '3', label: '۳. چرخیده', x: 186, tx: 186, ty: 28, twist: true },
        { key: '4', label: '۴. خم+چرخیده', x: 258, tx: 277, ty: 40, twist: true }
      ];
      return (
        <svg viewBox="0 0 300 96" className={className} role="img" aria-label="کدهای کمر OWAS">
          {poses.map(p => {
            const isAct = active === p.key;
            return (
              <g key={p.key}>
                <rect x={p.x - 33} y={6} width={66} height={84} rx={6} fill={boxFill([p.key])} stroke={boxStroke([p.key])} strokeWidth={isAct ? 1.8 : 1} />
                <line x1={p.x} y1={56} x2={p.x} y2={74} stroke={STROKE_BASE} strokeWidth={2.5} />
                <line x1={p.x} y1={56} x2={p.tx} y2={p.ty} stroke={lineColor([p.key])} strokeWidth={3} strokeLinecap="round" />
                <circle cx={p.tx} cy={p.ty - 6} r={5.5} fill="none" stroke={lineColor([p.key])} strokeWidth={1.8} />
                {p.twist && (
                  <path d={`M ${p.x - 10} 45 A 12 6 0 1 1 ${p.x + 12} 45`} fill="none" stroke={GUIDE_ARC} strokeWidth={1.6} />
                )}
                <text x={p.x} y={85} textAnchor="middle" fontSize="8.3" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([p.key])}>
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'owas_arms': {
      const poses = [
        { key: '1', label: '۱. هر دو زیر شانه', x: 52, lUp: false, rUp: false },
        { key: '2', label: '۲. یک بازو بالا', x: 150, lUp: false, rUp: true },
        { key: '3', label: '۳. هر دو بالا', x: 248, lUp: true, rUp: true }
      ];
      return (
        <svg viewBox="0 0 300 96" className={className} role="img" aria-label="کدهای بازو OWAS">
          {poses.map(p => {
            const isAct = active === p.key;
            return (
              <g key={p.key}>
                <rect x={p.x - 45} y={6} width={90} height={84} rx={6} fill={boxFill([p.key])} stroke={boxStroke([p.key])} strokeWidth={isAct ? 1.8 : 1} />
                <line x1={p.x - 32} y1={38} x2={p.x + 32} y2={38} stroke={STROKE_MUTED} strokeWidth={1} strokeDasharray="2 2" />
                <circle cx={p.x} cy={24} r={6} fill="none" stroke={STROKE_BASE} strokeWidth={1.6} />
                <line x1={p.x} y1={31} x2={p.x} y2={68} stroke={STROKE_BASE} strokeWidth={2.5} />
                <line x1={p.x - 10} y1={38} x2={p.x + 10} y2={38} stroke={STROKE_BASE} strokeWidth={2.5} />
                {/* Left Arm */}
                <line x1={p.x - 10} y1={38} x2={p.x - 24} y2={p.lUp ? 16 : 60} stroke={lineColor([p.key])} strokeWidth={2.8} strokeLinecap="round" />
                {/* Right Arm */}
                <line x1={p.x + 10} y1={38} x2={p.x + 24} y2={p.rUp ? 16 : 60} stroke={lineColor([p.key])} strokeWidth={2.8} strokeLinecap="round" />
                <text x={p.x} y={84} textAnchor="middle" fontSize="8.3" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([p.key])}>
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'owas_legs': {
      const items = [
        { key: '1', label: '۱ نشسته' },
        { key: '2', label: '۲ دوپا' },
        { key: '3', label: '۳ تک‌پا' },
        { key: '4', label: '۴ زانوخم' },
        { key: '5', label: '۵ یک‌زانو' },
        { key: '6', label: '۶ زانوزده' },
        { key: '7', label: '۷ راه‌رفتن' }
      ];
      return (
        <svg viewBox="0 0 350 86" className={className} role="img" aria-label="کدهای پا OWAS">
          {items.map((it, idx) => {
            const x = 25 + idx * 50;
            const isAct = active === it.key;
            return (
              <g key={it.key}>
                <rect x={x - 22} y={6} width={44} height={74} rx={5} fill={boxFill([it.key])} stroke={boxStroke([it.key])} strokeWidth={isAct ? 1.8 : 1} />
                <line x1={x - 14} y1={60} x2={x + 14} y2={60} stroke={STROKE_MUTED} strokeWidth={1} />
                {it.key === '1' && (
                  <>
                    <line x1={x - 6} y1={34} x2={x + 8} y2={34} stroke={lineColor([it.key])} strokeWidth={2.5} />
                    <line x1={x + 8} y1={34} x2={x + 8} y2={58} stroke={lineColor([it.key])} strokeWidth={2.5} />
                    <line x1={x - 10} y1={38} x2={x + 2} y2={38} stroke={STROKE_MUTED} strokeWidth={2} />
                  </>
                )}
                {it.key === '2' && (
                  <>
                    <line x1={x - 5} y1={22} x2={x - 5} y2={59} stroke={lineColor([it.key])} strokeWidth={2.6} />
                    <line x1={x + 5} y1={22} x2={x + 5} y2={59} stroke={lineColor([it.key])} strokeWidth={2.6} />
                  </>
                )}
                {it.key === '3' && (
                  <>
                    <line x1={x - 4} y1={22} x2={x - 4} y2={59} stroke={lineColor([it.key])} strokeWidth={2.6} />
                    <line x1={x + 4} y1={22} x2={x + 12} y2={42} stroke={lineColor([it.key])} strokeWidth={2.4} />
                  </>
                )}
                {it.key === '4' && (
                  <>
                    <polyline points={`${x - 6},24 ${x + 5},42 ${x - 4},59`} fill="none" stroke={lineColor([it.key])} strokeWidth={2.5} />
                    <polyline points={`${x + 2},24 ${x + 12},42 ${x + 4},59`} fill="none" stroke={lineColor([it.key])} strokeWidth={2.5} />
                  </>
                )}
                {it.key === '5' && (
                  <>
                    <polyline points={`${x - 4},24 ${x + 7},42 ${x - 2},59`} fill="none" stroke={lineColor([it.key])} strokeWidth={2.6} />
                    <line x1={x + 6} y1={24} x2={x + 12} y2={38} stroke={STROKE_MUTED} strokeWidth={2} />
                  </>
                )}
                {it.key === '6' && (
                  <>
                    <polyline points={`${x - 4},26 ${x - 4},58 ${x + 12},58`} fill="none" stroke={lineColor([it.key])} strokeWidth={2.6} />
                  </>
                )}
                {it.key === '7' && (
                  <>
                    <line x1={x} y1={22} x2={x - 10} y2={58} stroke={lineColor([it.key])} strokeWidth={2.6} />
                    <line x1={x} y1={22} x2={x + 11} y2={56} stroke={lineColor([it.key])} strokeWidth={2.6} />
                  </>
                )}
                <text x={x} y={74} textAnchor="middle" fontSize="7.4" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([it.key])}>
                  {it.label}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'owas_load': {
      const items = [
        { key: '1', label: '< 10 kg', score: 'کد ۱', x: 52, w: 18, h: 16 },
        { key: '2', label: '10 – 20 kg', score: 'کد ۲', x: 150, w: 28, h: 22 },
        { key: '3', label: '> 20 kg', score: 'کد ۳', x: 248, w: 38, h: 28 }
      ];
      return (
        <svg viewBox="0 0 300 90" className={className} role="img" aria-label="طبقات وزن بار OWAS">
          {items.map(it => {
            const isAct = active === it.key;
            return (
              <g key={it.key}>
                <rect x={it.x - 45} y={6} width={90} height={78} rx={6} fill={boxFill([it.key])} stroke={boxStroke([it.key])} strokeWidth={isAct ? 1.8 : 1} />
                <rect
                  x={it.x - it.w / 2}
                  y={52 - it.h}
                  width={it.w}
                  height={it.h}
                  rx={3}
                  fill="none"
                  stroke={lineColor([it.key])}
                  strokeWidth={2.4}
                />
                <text x={it.x} y={68} textAnchor="middle" fontSize="8.5" fill="#334155" fontWeight={textWeight([it.key])}>
                  {it.label}
                </text>
                <text x={it.x} y={79} textAnchor="middle" fontSize="8.5" fill={isAct ? ACTIVE_COLOR : '#0f172a'} fontWeight="700">
                  {it.score}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'niosh_geometry': {
      return (
        <svg viewBox="0 0 340 130" className={className} role="img" aria-label="هندسه پارامترهای معادله NIOSH">
          <rect x={4} y={4} width={332} height={122} rx={8} fill="#f8fafc" stroke="#cbd5e1" />
          {/* Floor */}
          <line x1={22} y1={110} x2={318} y2={110} stroke="#64748b" strokeWidth={1.6} />
          {/* Worker Side View */}
          <circle cx={96} cy={28} r={9} fill="none" stroke={STROKE_BASE} strokeWidth={2} />
          <line x1={96} y1={37} x2={114} y2={74} stroke={STROKE_BASE} strokeWidth={3} strokeLinecap="round" />
          <line x1={114} y1={74} x2={104} y2={110} stroke={STROKE_BASE} strokeWidth={3} strokeLinecap="round" />
          {/* Arm reaching box */}
          <line x1={103} y1={48} x2={166} y2={76} stroke={STROKE_BASE} strokeWidth={2.6} strokeLinecap="round" />
          {/* Load Box */}
          <rect x={166} y={62} width={36} height={28} rx={3} fill="#ecfdf5" stroke={ACTIVE_COLOR} strokeWidth={2} />
          <text x={184} y={79} textAnchor="middle" fontSize="8.5" fill={ACTIVE_COLOR} fontWeight="700">بار (L)</text>
          {/* H Dimension (Horizontal from ankles to hands) */}
          <line x1={104} y1={102} x2={184} y2={102} stroke={GUIDE_ARC} strokeWidth={1.8} />
          <line x1={104} y1={98} x2={104} y2={106} stroke={GUIDE_ARC} strokeWidth={1.5} />
          <line x1={184} y1={90} x2={184} y2={106} stroke={GUIDE_ARC} strokeWidth={1.5} strokeDasharray="2 2" />
          <text x={144} y={99} textAnchor="middle" fontSize="9" fill={GUIDE_ARC} fontWeight="700">H (cm)</text>
          {/* V Dimension (Vertical from floor to hands) */}
          <line x1={216} y1={76} x2={216} y2={110} stroke={ACTIVE_COLOR} strokeWidth={1.8} />
          <line x1={202} y1={76} x2={220} y2={76} stroke={ACTIVE_COLOR} strokeWidth={1.2} strokeDasharray="2 2" />
          <text x={232} y={96} textAnchor="middle" fontSize="9" fill={ACTIVE_COLOR} fontWeight="700">V</text>
          {/* D Dimension (Vertical travel to destination) */}
          <rect x={166} y={24} width={36} height={24} rx={3} fill="none" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="3 2" />
          <line x1={216} y1={36} x2={216} y2={74} stroke="#d97706" strokeWidth={1.8} />
          <text x={234} y={58} textAnchor="middle" fontSize="9" fill="#b45309" fontWeight="700">D</text>
          {/* Top-down Asymmetry Angle A */}
          <g transform="translate(284, 64)">
            <circle cx={0} cy={0} r={26} fill="#ffffff" stroke="#cbd5e1" />
            <line x1={0} y1={0} x2={0} y2={-22} stroke={STROKE_MUTED} strokeWidth={1.2} strokeDasharray="2 2" />
            <line x1={0} y1={0} x2={18} y2={-14} stroke="#dc2626" strokeWidth={2.2} />
            <path d="M 0 -14 A 14 14 0 0 1 11 -9" fill="none" stroke="#dc2626" strokeWidth={1.6} />
            <text x={0} y={14} textAnchor="middle" fontSize="8.5" fill="#dc2626" fontWeight="700">زاویه A°</text>
          </g>
        </svg>
      );
    }

    case 'wera_shoulder': {
      const levels = [
        { key: '1', label: '۱. کم (کنار بدن)', x: 52, ax: 56, ay: 60 },
        { key: '2', label: '۲. متوسط (تا شانه)', x: 150, ax: 176, ay: 40 },
        { key: '3', label: '۳. زیاد (بالای شانه)', x: 248, ax: 268, ay: 18 }
      ];
      return (
        <svg viewBox="0 0 300 92" className={className} role="img" aria-label="شماتیک شانه WERA">
          {levels.map(lv => {
            const isAct = active === lv.key;
            return (
              <g key={lv.key}>
                <rect x={lv.x - 45} y={5} width={90} height={82} rx={6} fill={boxFill([lv.key])} stroke={boxStroke([lv.key])} strokeWidth={isAct ? 1.8 : 1} />
                <circle cx={lv.x - 4} cy={22} r={6} fill="none" stroke={STROKE_BASE} strokeWidth={1.6} />
                <line x1={lv.x - 4} y1={28} x2={lv.x - 4} y2={66} stroke={STROKE_BASE} strokeWidth={2.5} strokeLinecap="round" />
                <line x1={lv.x - 4} y1={37} x2={lv.ax} y2={lv.ay} stroke={lineColor([lv.key])} strokeWidth={3} strokeLinecap="round" />
                <circle cx={lv.x - 4} cy={37} r={3} fill={isAct ? ACTIVE_COLOR : GUIDE_ARC} />
                <text x={lv.x} y={80} textAnchor="middle" fontSize="8" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([lv.key])}>{lv.label}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'wera_wrist': {
      const levels = [
        { key: '1', label: '۱. کم (خنثی)', x: 52, hy: 42, twist: false },
        { key: '2', label: '۲. متوسط (خمش)', x: 150, hy: 30, twist: false },
        { key: '3', label: '۳. زیاد (خمش+چرخش)', x: 248, hy: 22, twist: true }
      ];
      return (
        <svg viewBox="0 0 300 92" className={className} role="img" aria-label="شماتیک مچ دست WERA">
          {levels.map(lv => {
            const isAct = active === lv.key;
            return (
              <g key={lv.key}>
                <rect x={lv.x - 45} y={5} width={90} height={82} rx={6} fill={boxFill([lv.key])} stroke={boxStroke([lv.key])} strokeWidth={isAct ? 1.8 : 1} />
                <line x1={lv.x - 32} y1={42} x2={lv.x + 2} y2={42} stroke={STROKE_BASE} strokeWidth={4} strokeLinecap="round" />
                <circle cx={lv.x + 2} cy={42} r={3} fill={GUIDE_ARC} />
                <line x1={lv.x + 2} y1={42} x2={lv.x + 30} y2={lv.hy} stroke={lineColor([lv.key])} strokeWidth={3.5} strokeLinecap="round" />
                {lv.twist && <path d={`M ${lv.x + 12} 22 A 14 14 0 0 1 ${lv.x + 30} 36`} fill="none" stroke="#dc2626" strokeWidth={1.6} />}
                <text x={lv.x} y={80} textAnchor="middle" fontSize="8" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([lv.key])}>{lv.label}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'wera_back': {
      const levels = [
        { key: '1', label: '۱. کم (صاف ۰-۲۰°)', x: 52, tx: 54, ty: 24, twist: false },
        { key: '2', label: '۲. متوسط (۲۰-۶۰°)', x: 150, tx: 170, ty: 34, twist: false },
        { key: '3', label: '۳. زیاد (>۶۰°/چرخش)', x: 248, tx: 278, ty: 50, twist: true }
      ];
      return (
        <svg viewBox="0 0 300 92" className={className} role="img" aria-label="شماتیک کمر WERA">
          {levels.map(lv => {
            const isAct = active === lv.key;
            return (
              <g key={lv.key}>
                <rect x={lv.x - 45} y={5} width={90} height={82} rx={6} fill={boxFill([lv.key])} stroke={boxStroke([lv.key])} strokeWidth={isAct ? 1.8 : 1} />
                <line x1={lv.x - 4} y1={52} x2={lv.x - 4} y2={70} stroke={STROKE_BASE} strokeWidth={2.6} />
                <line x1={lv.x - 4} y1={52} x2={lv.tx} y2={lv.ty} stroke={lineColor([lv.key])} strokeWidth={3} strokeLinecap="round" />
                <circle cx={lv.tx} cy={lv.ty - 6} r={5.5} fill="none" stroke={lineColor([lv.key])} strokeWidth={1.8} />
                {lv.twist && <path d={`M ${lv.x - 10} 44 A 12 6 0 1 1 ${lv.x + 12} 44`} fill="none" stroke="#dc2626" strokeWidth={1.5} />}
                <text x={lv.x} y={82} textAnchor="middle" fontSize="7.8" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([lv.key])}>{lv.label}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'wera_neck': {
      const levels = [
        { key: '1', label: '۱. کم (خنثی)', x: 52, hx: 54, hy: 25 },
        { key: '2', label: '۲. متوسط (>۲۰°)', x: 150, hx: 164, hy: 31 },
        { key: '3', label: '۳. زیاد (شدید/چرخش)', x: 248, hx: 266, hy: 38 }
      ];
      return (
        <svg viewBox="0 0 300 92" className={className} role="img" aria-label="شماتیک گردن WERA">
          {levels.map(lv => {
            const isAct = active === lv.key;
            return (
              <g key={lv.key}>
                <rect x={lv.x - 45} y={5} width={90} height={82} rx={6} fill={boxFill([lv.key])} stroke={boxStroke([lv.key])} strokeWidth={isAct ? 1.8 : 1} />
                <line x1={lv.x} y1={42} x2={lv.x} y2={68} stroke={STROKE_BASE} strokeWidth={3} strokeLinecap="round" />
                <line x1={lv.x} y1={42} x2={lv.hx} y2={lv.hy + 6} stroke={lineColor([lv.key])} strokeWidth={2.6} strokeLinecap="round" />
                <circle cx={lv.hx} cy={lv.hy} r={6.5} fill="none" stroke={lineColor([lv.key])} strokeWidth={1.9} />
                <text x={lv.x} y={81} textAnchor="middle" fontSize="8" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([lv.key])}>{lv.label}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'wera_leg': {
      return (
        <svg viewBox="0 0 300 92" className={className} role="img" aria-label="شماتیک پاها WERA">
          {/* 1: Balanced */}
          <g>
            <rect x={7} y={5} width={90} height={82} rx={6} fill={boxFill(['1'])} stroke={boxStroke(['1'])} strokeWidth={active === '1' ? 1.8 : 1} />
            <line x1={46} y1={24} x2={46} y2={66} stroke={lineColor(['1'])} strokeWidth={2.8} />
            <line x1={58} y1={24} x2={58} y2={66} stroke={lineColor(['1'])} strokeWidth={2.8} />
            <line x1={32} y1={66} x2={72} y2={66} stroke={STROKE_MUTED} strokeWidth={1.4} />
            <text x={52} y={80} textAnchor="middle" fontSize="8" fill={active === '1' ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight(['1'])}>۱. متعادل / نشسته</text>
          </g>
          {/* 2: Limited / Static stand */}
          <g>
            <rect x={105} y={5} width={90} height={82} rx={6} fill={boxFill(['2'])} stroke={boxStroke(['2'])} strokeWidth={active === '2' ? 1.8 : 1} />
            <line x1={144} y1={24} x2={144} y2={66} stroke={lineColor(['2'])} strokeWidth={2.8} />
            <polyline points="156,24 166,44 156,66" fill="none" stroke={lineColor(['2'])} strokeWidth={2.6} />
            <line x1={130} y1={66} x2={170} y2={66} stroke={STROKE_MUTED} strokeWidth={1.4} />
            <text x={150} y={80} textAnchor="middle" fontSize="8" fill={active === '2' ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight(['2'])}>۲. فضای محدود</text>
          </g>
          {/* 3: Squatting / Kneeling */}
          <g>
            <rect x={203} y={5} width={90} height={82} rx={6} fill={boxFill(['3'])} stroke={boxStroke(['3'])} strokeWidth={active === '3' ? 1.8 : 1} />
            <polyline points="236,30 256,46 238,65" fill="none" stroke={lineColor(['3'])} strokeWidth={2.8} />
            <polyline points="246,30 264,46 248,65" fill="none" stroke={lineColor(['3'])} strokeWidth={2.8} />
            <line x1={224} y1={66} x2={272} y2={66} stroke={STROKE_MUTED} strokeWidth={1.4} />
            <text x={248} y={80} textAnchor="middle" fontSize="8" fill={active === '3' ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight(['3'])}>۳. چمباتمه/زانوزده</text>
          </g>
        </svg>
      );
    }

    case 'wera_force': {
      const items = [
        { key: '1', label: '۱. <۵ kg', x: 52, w: 16, h: 14 },
        { key: '2', label: '۲. ۵ تا ۱۰ kg', x: 150, w: 26, h: 20 },
        { key: '3', label: '۳. >۱۰ kg', x: 248, w: 36, h: 26 }
      ];
      return (
        <svg viewBox="0 0 300 92" className={className} role="img" aria-label="شماتیک نیروی اعمالی WERA">
          {items.map(it => {
            const isAct = active === it.key;
            return (
              <g key={it.key}>
                <rect x={it.x - 45} y={5} width={90} height={82} rx={6} fill={boxFill([it.key])} stroke={boxStroke([it.key])} strokeWidth={isAct ? 1.8 : 1} />
                <rect x={it.x - it.w / 2} y={58 - it.h} width={it.w} height={it.h} rx={3} fill="none" stroke={lineColor([it.key])} strokeWidth={2.4} />
                <line x1={it.x} y1={16} x2={it.x} y2={54 - it.h} stroke={GUIDE_ARC} strokeWidth={1.8} />
                <text x={it.x} y={78} textAnchor="middle" fontSize="8.2" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([it.key])}>{it.label}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'wera_vibration': {
      const items = [
        { key: '1', label: '۱. ۰ ساعت', x: 52, waves: 0 },
        { key: '2', label: '۲. ۱ تا ۴ ساعت', x: 150, waves: 1 },
        { key: '3', label: '۳. >۴ ساعت', x: 248, waves: 2 }
      ];
      return (
        <svg viewBox="0 0 300 92" className={className} role="img" aria-label="شماتیک ارتعاش ابزار WERA">
          {items.map(it => {
            const isAct = active === it.key;
            return (
              <g key={it.key}>
                <rect x={it.x - 45} y={5} width={90} height={82} rx={6} fill={boxFill([it.key])} stroke={boxStroke([it.key])} strokeWidth={isAct ? 1.8 : 1} />
                {/* Handheld power tool */}
                <rect x={it.x - 14} y={24} width={28} height={14} rx={3} fill="none" stroke={lineColor([it.key])} strokeWidth={2.2} />
                <line x1={it.x - 4} y1={38} x2={it.x - 8} y2={58} stroke={lineColor([it.key])} strokeWidth={3} strokeLinecap="round" />
                {it.waves >= 1 && <path d={`M ${it.x + 18} 24 Q ${it.x + 24} 31 ${it.x + 18} 38`} fill="none" stroke="#d97706" strokeWidth={1.8} />}
                {it.waves >= 2 && (
                  <>
                    <path d={`M ${it.x + 24} 20 Q ${it.x + 31} 31 ${it.x + 24} 42`} fill="none" stroke="#dc2626" strokeWidth={1.8} />
                    <path d={`M ${it.x - 20} 22 Q ${it.x - 26} 31 ${it.x - 20} 40`} fill="none" stroke="#dc2626" strokeWidth={1.8} />
                  </>
                )}
                <text x={it.x} y={78} textAnchor="middle" fontSize="8" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([it.key])}>{it.label}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'wera_contact': {
      const items = [
        { key: '1', label: '۱. دسته ارگونومیک', x: 52, sharp: false, intense: false },
        { key: '2', label: '۲. سطح سخت', x: 150, sharp: false, intense: true },
        { key: '3', label: '۳. لبه تیز مستقیم', x: 248, sharp: true, intense: true }
      ];
      return (
        <svg viewBox="0 0 300 92" className={className} role="img" aria-label="شماتیک فشار تماسی WERA">
          {items.map(it => {
            const isAct = active === it.key;
            return (
              <g key={it.key}>
                <rect x={it.x - 45} y={5} width={90} height={82} rx={6} fill={boxFill([it.key])} stroke={boxStroke([it.key])} strokeWidth={isAct ? 1.8 : 1} />
                {/* Forearm resting on surface */}
                <line x1={it.x - 26} y1={42} x2={it.x + 24} y2={42} stroke={STROKE_BASE} strokeWidth={4} strokeLinecap="round" />
                {it.sharp ? (
                  <polygon points={`${it.x - 8},62 ${it.x},45 ${it.x + 8},62`} fill="none" stroke="#dc2626" strokeWidth={2} />
                ) : (
                  <rect x={it.x - 16} y={48} width={32} height={12} rx={it.intense ? 1 : 5} fill="none" stroke={lineColor([it.key])} strokeWidth={2} />
                )}
                {it.intense && <circle cx={it.x} cy={44} r={4} fill="#dc2626" opacity={0.35} />}
                <text x={it.x} y={78} textAnchor="middle" fontSize="7.8" fill={isAct ? ACTIVE_COLOR : '#334155'} fontWeight={textWeight([it.key])}>{it.label}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    default: {
      // wera_duration: Shift exposure clock schematic
      const levels = [
        { key: '2', title: '< ۲ ساعت/روز', score: 'امتیاز ۲', x: 52, sweep: 'M 52 22 A 16 16 0 0 1 65 29', color: '#059669' },
        { key: '4', title: '۲ تا ۴ ساعت', score: 'امتیاز ۴', x: 150, sweep: 'M 150 22 A 16 16 0 0 1 150 54', color: '#d97706' },
        { key: '6', title: '> ۴ ساعت/روز', score: 'امتیاز ۶', x: 248, sweep: 'M 248 22 A 16 16 0 1 1 234 46', color: '#dc2626' }
      ];
      return (
        <svg viewBox="0 0 300 92" className={className} role="img" aria-label="شماتیک مدت وظیفه WERA">
          {levels.map(lv => {
            const isAct = active === lv.key;
            return (
              <g key={lv.key}>
                <rect x={lv.x - 45} y={5} width={90} height={82} rx={6} fill={isAct ? ACTIVE_BG : '#f8fafc'} stroke={isAct ? ACTIVE_COLOR : '#cbd5e1'} strokeWidth={isAct ? 1.8 : 1} />
                <circle cx={lv.x} cy={38} r={16} fill="#ffffff" stroke="#cbd5e1" strokeWidth={1.6} />
                <path d={lv.sweep} fill="none" stroke={isAct ? lv.color : STROKE_BASE} strokeWidth={3.5} strokeLinecap="round" />
                <circle cx={lv.x} cy={38} r={2} fill={STROKE_BASE} />
                <text x={lv.x} y={70} textAnchor="middle" fontSize="8" fill="#0f172a" fontWeight={isAct ? '700' : '600'}>{lv.title}</text>
                <text x={lv.x} y={81} textAnchor="middle" fontSize="7.8" fill={isAct ? ACTIVE_COLOR : '#64748b'} fontWeight="700">{lv.score}</text>
              </g>
            );
          })}
        </svg>
      );
    }
  }
};

// ----------------------------------------------------------------------------
// Adjacent Visual Reference Card with Simultaneous Zoom & Selection Modal
// ----------------------------------------------------------------------------

interface ErgoDiagramCardWithZoomProps {
  diagramId: ErgoDiagramId;
  activeValue?: string | number | null;
  renderControls?: () => React.ReactNode;
}

export const ErgoDiagramCardWithZoom: React.FC<ErgoDiagramCardWithZoomProps> = ({
  diagramId,
  activeValue,
  renderControls
}) => {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showOfficialRulaSheet, setShowOfficialRulaSheet] = useState(false);
  const meta = ERGO_DIAGRAM_CATALOG[diagramId];

  return (
    <>
      {/* Compact Adjacent Reference Box */}
      <div className="bg-slate-50/70 border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-slate-900 truncate">{meta.titleFa}</div>
            <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
              <span className="font-mono font-semibold text-slate-700">{meta.methodCode}</span>
              <span> · {meta.bodyPartFa}</span>
              <span> · {meta.stageFa}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowOfficialRulaSheet(false);
              setZoomOpen(true);
            }}
            className="px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-[10px] font-semibold text-slate-700 inline-flex items-center gap-1 shrink-0 cursor-pointer"
            title="بزرگنمایی تصویر راهنما با امکان انتخاب همزمان گزینه"
          >
            <ZoomIn className="w-3 h-3" />
            <span>بزرگنمایی</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowOfficialRulaSheet(false);
            setZoomOpen(true);
          }}
          className="w-full bg-white rounded-md border border-slate-200 p-1.5 hover:border-emerald-500 transition-colors cursor-pointer"
        >
          <ErgoPostureDiagram diagramId={diagramId} activeValue={activeValue} className="w-full h-24" />
        </button>

        <div className="text-[10px] text-slate-500 leading-relaxed">
          <div>{meta.captionFa}</div>
          <div className="text-slate-400 mt-0.5">مرجع: {meta.sourceVersionFa}</div>
        </div>
      </div>

      {/* Simultaneous Zoom + Live Selection Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-slate-500">
                  <span className="font-mono font-bold text-slate-800">{meta.methodCode}</span>
                  <span> · {meta.bodyPartFa} · {meta.stageFa}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 mt-0.5">{meta.titleFa}</h4>
              </div>

              <div className="flex items-center gap-2">
                {meta.methodCode === 'RULA' && (
                  <button
                    type="button"
                    onClick={() => setShowOfficialRulaSheet(v => !v)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      showOfficialRulaSheet
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <FileImage className="w-3.5 h-3.5" />
                    <span>{showOfficialRulaSheet ? 'بازگشت به دیاگرام عضو' : 'مشاهده برگه مرجع کامل RULA'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                  aria-label="بستن"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Enlarged Diagram / Official Sheet */}
              <div className={`${renderControls ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-3`}>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  {showOfficialRulaSheet && meta.methodCode === 'RULA' ? (
                    <img
                      src={RULA_WORKSHEET_IMAGE_URL}
                      alt="RULA Employee Assessment Worksheet"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto rounded-lg border border-slate-200 bg-white"
                    />
                  ) : (
                    <ErgoPostureDiagram diagramId={diagramId} activeValue={activeValue} className="w-full h-64" />
                  )}
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <p>{meta.captionFa}</p>
                  <div className="text-[11px] text-slate-500">
                    <strong>منبع و نسخه:</strong> {meta.sourceVersionFa}
                  </div>
                </div>
              </div>

              {/* Live Simultaneous Selection Controls */}
              {renderControls && (
                <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-bold text-slate-900">انتخاب همزمان وضعیت و ثبت زاویه</span>
                    <span className="text-[11px] text-emerald-700 font-semibold inline-flex items-center gap-1">
                      <Expand className="w-3 h-3" />
                      اعمال آنی
                    </span>
                  </div>
                  {renderControls()}
                  <div className="pt-2 border-t border-slate-200 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setZoomOpen(false)}
                      className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      تأیید و بازگشت به فرم
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// ----------------------------------------------------------------------------
// Live Interactive Full-Body Schematic Guide (for Step 3: Inputs & Data Source)
// ----------------------------------------------------------------------------

interface SchematicZoneInfo {
  id: string;
  labelFa: string;
  valueText: string;
  severity: 'none' | 'ok' | 'warn' | 'high';
  stepAnchor?: string;
}

const SEVERITY_FILL: Record<SchematicZoneInfo['severity'], string> = {
  none: '#e2e8f0',
  ok: '#10b981',
  warn: '#f59e0b',
  high: '#e11d48'
};

const SEVERITY_CARD: Record<SchematicZoneInfo['severity'], string> = {
  none: 'bg-slate-50 border-slate-200 text-slate-600',
  ok: 'bg-emerald-50 border-emerald-200 text-emerald-950',
  warn: 'bg-amber-50 border-amber-200 text-amber-950',
  high: 'bg-rose-50 border-rose-200 text-rose-950'
};

export interface ErgoLiveBodySchematicProps {
  methodCode: ErgoMethodCode;
  neckScore?: number | string | null;
  trunkScore?: number | string | null;
  upperArmScore?: number | string | null;
  lowerArmScore?: number | string | null;
  wristScore?: number | string | null;
  legsScore?: number | string | null;
  loadLabel?: string;
  extraNotes?: string[];
  zones: SchematicZoneInfo[];
  onSelectZone?: (anchorId: string) => void;
}

export const ErgoLiveBodySchematic: React.FC<ErgoLiveBodySchematicProps> = ({
  methodCode,
  zones,
  loadLabel,
  extraNotes = [],
  onSelectZone
}) => {
  const getSev = (id: string): SchematicZoneInfo['severity'] =>
    zones.find(z => z.id === id)?.severity || 'none';
  const getVal = (id: string): string => zones.find(z => z.id === id)?.valueText || '—';

  const clickZone = (id: string) => {
    const z = zones.find(item => item.id === id);
    if (z?.stepAnchor && onSelectZone) onSelectZone(z.stepAnchor);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div>
          <h5 className="text-xs font-bold text-slate-900">
            نمای شماتیک تعاملی بدن و نقاط کلیدی ارزیابی ({methodCode})
          </h5>
          <p className="text-[11px] text-slate-500 mt-0.5">
            با ثبت هر ورودی، رنگ و امتیاز هر ناحیه بدن روی شماتیک زنده به‌روزرسانی می‌شود؛ برای رفتن مستقیم به هر گام روی ناحیه مربوطه کلیک کنید.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
            ثبت‌نشده
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            قابل قبول
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            متوسط
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />
            پُرخطر
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Dual Schematic Figures (Front + Side Profile with Live Callout Dots) */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-center">
          <svg viewBox="0 0 360 220" className="w-full max-w-md h-48" role="img" aria-label="نمای شماتیک کل بدن ارگونومی">
            {/* LEFT FIGURE: Front Anatomical Silhouette */}
            <g transform="translate(20, 4)">
              <text x={70} y={14} textAnchor="middle" fontSize="9.5" fill="#64748b" fontWeight="700">
                نمای روبه‌رو (اندام‌ها و تقارن)
              </text>
              {/* Head */}
              <circle cx={70} cy={36} r={13} fill="#ffffff" stroke="#475569" strokeWidth={1.8} />
              {/* Neck */}
              <rect
                x={64}
                y={49}
                width={12}
                height={11}
                rx={3}
                fill={SEVERITY_FILL[getSev('neck')]}
                stroke="#334155"
                strokeWidth={1.4}
                className="cursor-pointer"
                onClick={() => clickZone('neck')}
              />
              {/* Torso / Trunk */}
              <path
                d="M 46 61 L 94 61 L 88 122 L 52 122 Z"
                fill={SEVERITY_FILL[getSev('trunk')]}
                stroke="#334155"
                strokeWidth={1.6}
                className="cursor-pointer"
                onClick={() => clickZone('trunk')}
              />
              {/* Left & Right Shoulders / Upper Arms */}
              <line
                x1={46}
                y1={66}
                x2={28}
                y2={98}
                stroke={SEVERITY_FILL[getSev('upper_arm')]}
                strokeWidth={9}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('upper_arm')}
              />
              <line
                x1={94}
                y1={66}
                x2={112}
                y2={98}
                stroke={SEVERITY_FILL[getSev('upper_arm')]}
                strokeWidth={9}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('upper_arm')}
              />
              {/* Forearms / Lower Arms */}
              <line
                x1={28}
                y1={98}
                x2={22}
                y2={130}
                stroke={SEVERITY_FILL[getSev('lower_arm')]}
                strokeWidth={7.5}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('lower_arm')}
              />
              <line
                x1={112}
                y1={98}
                x2={118}
                y2={130}
                stroke={SEVERITY_FILL[getSev('lower_arm')]}
                strokeWidth={7.5}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('lower_arm')}
              />
              {/* Wrists / Hands */}
              <circle
                cx={21}
                cy={136}
                r={6.5}
                fill={SEVERITY_FILL[getSev('wrist')]}
                stroke="#334155"
                strokeWidth={1.4}
                className="cursor-pointer"
                onClick={() => clickZone('wrist')}
              />
              <circle
                cx={119}
                cy={136}
                r={6.5}
                fill={SEVERITY_FILL[getSev('wrist')]}
                stroke="#334155"
                strokeWidth={1.4}
                className="cursor-pointer"
                onClick={() => clickZone('wrist')}
              />
              {/* Legs */}
              <line
                x1={58}
                y1={124}
                x2={54}
                y2={198}
                stroke={SEVERITY_FILL[getSev('legs')]}
                strokeWidth={10}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('legs')}
              />
              <line
                x1={82}
                y1={124}
                x2={86}
                y2={198}
                stroke={SEVERITY_FILL[getSev('legs')]}
                strokeWidth={10}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('legs')}
              />
              {/* Joint Marker Dots */}
              <circle cx={46} cy={66} r={3} fill="#0f172a" />
              <circle cx={94} cy={66} r={3} fill="#0f172a" />
              <circle cx={28} cy={98} r={2.5} fill="#0f172a" />
              <circle cx={112} cy={98} r={2.5} fill="#0f172a" />
              <circle cx={56} cy={162} r={2.5} fill="#0f172a" />
              <circle cx={84} cy={162} r={2.5} fill="#0f172a" />
            </g>

            {/* Divider */}
            <line x1={182} y1={18} x2={182} y2={208} stroke="#cbd5e1" strokeWidth={1} strokeDasharray="3 3" />

            {/* RIGHT FIGURE: Side-Profile Biomechanical Angles */}
            <g transform="translate(198, 4)">
              <text x={72} y={14} textAnchor="middle" fontSize="9.5" fill="#64748b" fontWeight="700">
                نمای جانبی (زوایای خمش و بار)
              </text>
              {/* Vertical plumb axis */}
              <line x1={62} y1={24} x2={62} y2={202} stroke="#cbd5e1" strokeWidth={1.2} strokeDasharray="3 2" />
              {/* Head + Neck */}
              <circle cx={72} cy={38} r={11} fill="#ffffff" stroke="#475569" strokeWidth={1.8} />
              <line
                x1={66}
                y1={56}
                x2={71}
                y2={48}
                stroke={SEVERITY_FILL[getSev('neck')]}
                strokeWidth={6}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('neck')}
              />
              {/* Trunk spine */}
              <line
                x1={62}
                y1={122}
                x2={66}
                y2={58}
                stroke={SEVERITY_FILL[getSev('trunk')]}
                strokeWidth={12}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('trunk')}
              />
              {/* Upper arm + Elbow + Forearm + Wrist reaching forward */}
              <line
                x1={67}
                y1={66}
                x2={94}
                y2={94}
                stroke={SEVERITY_FILL[getSev('upper_arm')]}
                strokeWidth={7.5}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('upper_arm')}
              />
              <line
                x1={94}
                y1={94}
                x2={126}
                y2={86}
                stroke={SEVERITY_FILL[getSev('lower_arm')]}
                strokeWidth={6.5}
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => clickZone('lower_arm')}
              />
              <circle
                cx={131}
                cy={85}
                r={5.5}
                fill={SEVERITY_FILL[getSev('wrist')]}
                stroke="#334155"
                strokeWidth={1.4}
                className="cursor-pointer"
                onClick={() => clickZone('wrist')}
              />
              {/* Legs */}
              <polyline
                points="62,122 68,162 62,198"
                fill="none"
                stroke={SEVERITY_FILL[getSev('legs')]}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="cursor-pointer"
                onClick={() => clickZone('legs')}
              />
              {/* Floor */}
              <line x1={30} y1={202} x2={132} y2={202} stroke="#94a3b8" strokeWidth={1.5} />
              {/* Callout text labels */}
              <text x={112} y={40} fontSize="8" fill="#334155" fontWeight="600">گردن: {getVal('neck')}</text>
              <text x={12} y={96} fontSize="8" fill="#334155" fontWeight="600">تنه: {getVal('trunk')}</text>
              <text x={98} y={118} fontSize="8" fill="#334155" fontWeight="600">بازو/مچ</text>
              <text x={82} y={172} fontSize="8" fill="#334155" fontWeight="600">پا: {getVal('legs')}</text>
            </g>
          </svg>
        </div>

        {/* Interactive Body-Region Quick Jump & Live Status Grid */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {zones.map(z => (
              <button
                key={z.id}
                type="button"
                onClick={() => z.stepAnchor && onSelectZone?.(z.stepAnchor)}
                className={`p-2.5 rounded-lg border text-right transition-colors cursor-pointer hover:border-slate-500 ${SEVERITY_CARD[z.severity]}`}
              >
                <div className="text-[11px] font-bold">{z.labelFa}</div>
                <div className="text-[11px] font-mono tabular-nums mt-0.5 opacity-90">{z.valueText}</div>
              </button>
            ))}
          </div>

          {(loadLabel || extraNotes.length > 0) && (
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700 flex flex-wrap items-center gap-x-3 gap-y-1">
              {loadLabel && (
                <span>
                  <strong className="text-slate-900">بار / نیرو: </strong>
                  <span className="font-mono">{loadLabel}</span>
                </span>
              )}
              {extraNotes.map((n, idx) => (
                <span key={idx} className="text-slate-600">· {n}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

