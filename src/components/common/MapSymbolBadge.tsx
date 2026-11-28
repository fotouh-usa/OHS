// ============================================================================
// Topic-Matched Map Symbol & Legend Components (علائم استاندارد نقشه بر اساس موضوع)
// ============================================================================

import React from 'react';
import {
  Activity,
  Biohazard,
  Cog,
  Cross,
  Droplets,
  Flame,
  FlaskConical,
  Gauge,
  HardHat,
  HeartPulse,
  Radio,
  ShieldCheck,
  Sun,
  ThermometerSun,
  Truck,
  Users,
  Volume2,
  Wind,
  Zap
} from 'lucide-react';
import {
  HazardType,
  MapPinCategory,
  MapPinPlacement,
  SafetyEquipment
} from '../../types';

export interface MapSymbolMeta {
  category: MapPinCategory;
  labelFa: string;
  shortTagFa: string;
  bgClass: string;
  ringClass: string;
  shape: 'circle' | 'rounded_square' | 'diamond';
  icon: React.ElementType;
}

export const MAP_SYMBOL_META: Record<MapPinCategory, MapSymbolMeta> = {
  extinguisher: {
    category: 'extinguisher',
    labelFa: 'کپسول و تجهیزات اطفای حریق',
    shortTagFa: 'اطفاء حریق',
    bgClass: 'bg-red-600',
    ringClass: 'ring-red-300',
    shape: 'rounded_square',
    icon: Flame
  },
  first_aid: {
    category: 'first_aid',
    labelFa: 'جعبه کمک‌های اولیه و بهداری',
    shortTagFa: 'کمک اولیه',
    bgClass: 'bg-emerald-600',
    ringClass: 'ring-emerald-300',
    shape: 'rounded_square',
    icon: Cross
  },
  shower: {
    category: 'shower',
    labelFa: 'دوش و چشم‌شوی ایمنی اضطراری',
    shortTagFa: 'چشم‌شوی',
    bgClass: 'bg-cyan-600',
    ringClass: 'ring-cyan-300',
    shape: 'rounded_square',
    icon: Droplets
  },
  assembly_point: {
    category: 'assembly_point',
    labelFa: 'نقطه تجمع ایمن و خروج اضطراری',
    shortTagFa: 'تجمع ایمن',
    bgClass: 'bg-green-700',
    ringClass: 'ring-green-300',
    shape: 'rounded_square',
    icon: Users
  },
  crane: {
    category: 'crane',
    labelFa: 'جرثقیل سقفی و بالابر صنعتی',
    shortTagFa: 'جرثقیل',
    bgClass: 'bg-amber-600',
    ringClass: 'ring-amber-300',
    shape: 'rounded_square',
    icon: HardHat
  },
  boiler: {
    category: 'boiler',
    labelFa: 'دیگ بخار و مخزن تحت فشار',
    shortTagFa: 'تحت فشار',
    bgClass: 'bg-orange-600',
    ringClass: 'ring-orange-300',
    shape: 'rounded_square',
    icon: Gauge
  },
  forklift: {
    category: 'forklift',
    labelFa: 'لیفتراک و مسیر حمل‌ونقل',
    shortTagFa: 'لیفتراک',
    bgClass: 'bg-yellow-600',
    ringClass: 'ring-yellow-300',
    shape: 'rounded_square',
    icon: Truck
  },
  earthing_well: {
    category: 'earthing_well',
    labelFa: 'چاه ارت و سیستم اتصال زمین',
    shortTagFa: 'چاه ارت',
    bgClass: 'bg-violet-600',
    ringClass: 'ring-violet-300',
    shape: 'rounded_square',
    icon: Zap
  },
  electrical_panel: {
    category: 'electrical_panel',
    labelFa: 'تابلو برق و پست فشار متوسط/ضعیف',
    shortTagFa: 'تابلو برق',
    bgClass: 'bg-amber-500',
    ringClass: 'ring-amber-200',
    shape: 'rounded_square',
    icon: Zap
  },
  gas_detector: {
    category: 'gas_detector',
    labelFa: 'دتکتور ثابت گاز و آشکارساز نشتی',
    shortTagFa: 'سنسور گاز',
    bgClass: 'bg-teal-600',
    ringClass: 'ring-teal-300',
    shape: 'rounded_square',
    icon: Radio
  },
  machinery: {
    category: 'machinery',
    labelFa: 'ماشین‌آلات و تجهیزات خط تولید',
    shortTagFa: 'تجهیز صنعتی',
    bgClass: 'bg-slate-700',
    ringClass: 'ring-slate-300',
    shape: 'rounded_square',
    icon: Cog
  },
  noise_point: {
    category: 'noise_point',
    labelFa: 'عامل زیان‌آور صوت و صدا (dBA)',
    shortTagFa: 'تراز صوت',
    bgClass: 'bg-rose-600',
    ringClass: 'ring-rose-300',
    shape: 'circle',
    icon: Volume2
  },
  heat_stress: {
    category: 'heat_stress',
    labelFa: 'تنش حرارتی و گرما (WBGT)',
    shortTagFa: 'تنش گرما',
    bgClass: 'bg-orange-600',
    ringClass: 'ring-orange-300',
    shape: 'circle',
    icon: ThermometerSun
  },
  lighting_lux: {
    category: 'lighting_lux',
    labelFa: 'پایش روشنایی و لوکس (Lux)',
    shortTagFa: 'روشنایی',
    bgClass: 'bg-amber-500',
    ringClass: 'ring-amber-200',
    shape: 'circle',
    icon: Sun
  },
  vibration: {
    category: 'vibration',
    labelFa: 'پایش ارتعاش ماشین‌آلات و بدن',
    shortTagFa: 'ارتعاش',
    bgClass: 'bg-purple-600',
    ringClass: 'ring-purple-300',
    shape: 'circle',
    icon: Activity
  },
  dust_particle: {
    category: 'dust_particle',
    labelFa: 'گردوغبار، ذرات معلق و فیوم',
    shortTagFa: 'گردوغبار',
    bgClass: 'bg-stone-600',
    ringClass: 'ring-stone-300',
    shape: 'circle',
    icon: Wind
  },
  chemical_hazard: {
    category: 'chemical_hazard',
    labelFa: 'مواد شیمیایی، بخارات سمی و اسید',
    shortTagFa: 'شیمیایی',
    bgClass: 'bg-fuchsia-700',
    ringClass: 'ring-fuchsia-300',
    shape: 'circle',
    icon: FlaskConical
  },
  biological_hazard: {
    category: 'biological_hazard',
    labelFa: 'عوامل بیولوژیکی و زیستی',
    shortTagFa: 'بیولوژیک',
    bgClass: 'bg-lime-700',
    ringClass: 'ring-lime-300',
    shape: 'circle',
    icon: Biohazard
  },
  ergonomic_point: {
    category: 'ergonomic_point',
    labelFa: 'ایستگاه ارزیابی ارگونومی',
    shortTagFa: 'ارگونومی',
    bgClass: 'bg-indigo-600',
    ringClass: 'ring-indigo-300',
    shape: 'circle',
    icon: HeartPulse
  }
};

export function mapEquipmentTypeToPinCategory(
  eqType: SafetyEquipment['type'],
  nameHint?: string
): MapPinCategory {
  const hint = (nameHint || '').toLowerCase();
  if (hint.includes('دتکتور') || hint.includes('گازسنج') || hint.includes('گاز')) {
    return 'gas_detector';
  }
  switch (eqType) {
    case 'fire_extinguisher':
      return 'extinguisher';
    case 'first_aid_box':
      return 'first_aid';
    case 'emergency_shower':
      return 'shower';
    case 'crane':
      return 'crane';
    case 'boiler':
      return 'boiler';
    case 'forklift':
      return 'forklift';
    case 'earthing_well':
      return 'earthing_well';
    case 'electrical_panel':
      return 'electrical_panel';
    case 'industrial_machine':
    default:
      return 'machinery';
  }
}

export function mapHazardTypeToPinCategory(hazardType: HazardType): MapPinCategory {
  switch (hazardType) {
    case 'physical_noise':
      return 'noise_point';
    case 'physical_heat':
      return 'heat_stress';
    case 'physical_lux':
      return 'lighting_lux';
    case 'physical_vibration':
      return 'vibration';
    case 'chemical_dust':
      return 'dust_particle';
    case 'chemical_vapor':
    case 'chemical_gas':
      return 'chemical_hazard';
    case 'biological':
      return 'biological_hazard';
    case 'ergonomic':
      return 'ergonomic_point';
    default:
      return 'chemical_hazard';
  }
}

interface MapSymbolPinProps {
  pin: MapPinPlacement;
  compact?: boolean;
  showShortTag?: boolean;
}

export const MapSymbolPin: React.FC<MapSymbolPinProps> = ({
  pin,
  compact = false,
  showShortTag = true
}) => {
  const meta = MAP_SYMBOL_META[pin.category] || {
    category: 'machinery',
    labelFa: 'نقطه نقشه',
    shortTagFa: 'نقطه',
    bgClass: 'bg-slate-700',
    ringClass: 'ring-slate-300',
    shape: 'circle',
    icon: ShieldCheck
  };

  const IconComp = meta.icon;

  // Preserve status ring/dot so both topic icon and health/exceedance severity are clear
  const statusRing =
    pin.status === 'critical'
      ? 'ring-3 ring-rose-500 border-white animate-pulse'
      : pin.status === 'warning'
      ? 'ring-2 ring-amber-400 border-white'
      : 'border-white';

  const shapeClass = meta.shape === 'rounded_square' ? 'rounded-xl' : 'rounded-full';
  const sizeClass = compact ? 'w-7 h-7' : 'w-9 h-9';
  const iconSizeClass = compact ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`${sizeClass} ${shapeClass} ${meta.bgClass} ${statusRing} border-2 flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-125`}
      >
        <IconComp className={iconSizeClass} />
      </div>

      {/* Status dot badge when warning or critical */}
      {pin.status !== 'ok' && (
        <span
          className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
            pin.status === 'critical' ? 'bg-rose-600' : 'bg-amber-400'
          }`}
        />
      )}

      {/* Compact Persian topic tag directly under icon */}
      {showShortTag && (
        <span
          className={`mt-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold leading-none whitespace-nowrap shadow-sm border ${
            pin.status === 'critical'
              ? 'bg-rose-950/90 text-rose-100 border-rose-500/70'
              : pin.status === 'warning'
              ? 'bg-amber-950/90 text-amber-100 border-amber-500/70'
              : 'bg-slate-900/90 text-slate-100 border-slate-700'
          }`}
        >
          {meta.shortTagFa}
        </span>
      )}
    </div>
  );
};
