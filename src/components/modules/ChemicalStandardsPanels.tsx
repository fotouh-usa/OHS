// ============================================================================
// Chemical Document Viewers & Regulatory Guide Panels
// نمایشگرهای اختصاصی برگه SDS ۱۶ بخشی GHS، برگه MSDS ۹ بخشی، فرم ساده کارگری ۴-۵ بخشی و راهنمای استاندارد
// ============================================================================

import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Factory,
  FileText,
  HardHat,
  Info,
  Languages,
  Printer,
  ShieldAlert,
  Tag
} from 'lucide-react';
import { ChemicalItem } from '../../types';
import { buildStructuredDocsFromBasic } from '../../data/chemicalSeeds';
import { toPersianDigits } from '../../utils/persianDate';
import { NFPA704Diamond, NFPA704InterpretationPanel } from '../common/NFPA704Diamond';

function ensureDocs(chem: ChemicalItem) {
  const rebuilt = buildStructuredDocsFromBasic(chem);
  return {
    workerSimpleCard: chem.workerSimpleCard || rebuilt.workerSimpleCard,
    msds9Sections: chem.msds9Sections || rebuilt.msds9Sections,
    sds16Sections: chem.sds16Sections
      ? {
          ...rebuilt.sds16Sections,
          ...chem.sds16Sections,
          sec01_identification: {
            ...rebuilt.sds16Sections.sec01_identification,
            ...chem.sds16Sections.sec01_identification
          },
          sec09_physicalChemical: {
            ...rebuilt.sds16Sections.sec09_physicalChemical,
            ...chem.sds16Sections.sec09_physicalChemical
          }
        }
      : rebuilt.sds16Sections
  };
}

const ManufacturerProvenanceBanner: React.FC<{ chemical: ChemicalItem }> = ({ chemical }) => {
  const mfg = chemical.manufacturerName || chemical.supplier;
  const hasMeta =
    Boolean(mfg) ||
    Boolean(chemical.purityAndAdditiveNotes) ||
    Boolean(chemical.sourceReferences?.length) ||
    chemical.translatedFromEnglish;

  if (!hasMeta) return null;

  return (
    <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 font-extrabold text-teal-950">
          <Factory className="w-4 h-4 text-teal-700 shrink-0" />
          <span>
            {chemical.sourceVerificationType === 'general_reference'
              ? `منبع مرجع: ${mfg || '۳ پایگاه معتبر بین‌المللی (تولیدکننده نامشخص)'}`
              : `منبع اختصاصی تولیدکننده: ${mfg || 'ثبت‌نشده'}`}
          </span>
          {chemical.sourceVerificationType === 'manufacturer_official' && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[10px] font-bold">
              استخراج‌شده از برگه سازنده
            </span>
          )}
          {chemical.sourceVerificationType === 'general_reference' && (
            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold">
              مرجع ۳ سایت بین‌المللی (در صورت مشخص شدن تولیدکننده، برگه سازنده جایگزین شود)
            </span>
          )}
        </div>
        {chemical.translatedFromEnglish && (
          <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold flex items-center gap-1">
            <Languages className="w-3.5 h-3.5 text-teal-300" />
            <span>
              {chemical.sourceVerificationType === 'general_reference'
                ? 'ترجمه‌شده از منابع انگلیسی به فارسی'
                : 'ترجمه‌شده از SDS انگلیسی تولیدکننده به فارسی'}
            </span>
          </span>
        )}
      </div>

      {chemical.purityAndAdditiveNotes && (
        <p className="text-[11px] text-slate-800 leading-relaxed">{chemical.purityAndAdditiveNotes}</p>
      )}

      {chemical.manufacturerVarianceHighlights && chemical.manufacturerVarianceHighlights.length > 0 && (
        <ul className="list-disc list-inside space-y-0.5 text-[11px] text-teal-950">
          {chemical.manufacturerVarianceHighlights.map((pt, idx) => (
            <li key={idx}>{pt}</li>
          ))}
        </ul>
      )}

      {chemical.sourceReferences && chemical.sourceReferences.length > 0 && (
        <div className="pt-1.5 border-t border-teal-200/80 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold text-slate-600">لینک‌های منبع یافت‌شده:</span>
          {chemical.sourceReferences.map((ref, idx) => (
            <a
              key={idx}
              href={ref.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-teal-300 text-[10px] text-teal-800 hover:bg-teal-100 font-bold max-w-[240px] truncate"
              title={ref.uri}
            >
              <ExternalLink className="w-3 h-3 shrink-0" />
              <span className="truncate">{ref.title}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 1. Worker Simple 4-5 Section MSDS Card (ویژه کارگران و افراد غیرمتخصص)
// ============================================================================
export const ChemicalWorkerCardViewer: React.FC<{ chemical: ChemicalItem }> = ({ chemical }) => {
  const { workerSimpleCard } = ensureDocs(chemical);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="font-extrabold text-teal-950 text-sm flex items-center gap-2">
            <HardHat className="w-4 h-4 text-teal-700 shrink-0" />
            <span>فرم ساده MSDS (۴ تا ۵ بخشی) — ویژه کارگران و افراد در تماس مستقیم</span>
          </div>
          <p className="text-xs text-teal-900/90 leading-relaxed">
            اصل طلایی: این برگه بدون واژه‌های پیچیده تخصصی و با جملات کوتاه، روشن و دسته‌بندی‌شده (مثلاً «یک لیوان آب» به جای «۲۰۰ سی‌سی») جهت دسترسی سریع و فهم آسان در محیط کار تهیه شده است.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-3.5 py-2 rounded-lg bg-white border border-teal-300 hover:bg-teal-100 text-teal-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>چاپ کارت کارگاهی</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
        <div className="md:col-span-4 space-y-3">
          <div className="p-4 rounded-xl bg-white border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 mb-1">۱. نام ماده شیمیایی و سازنده</div>
            <div className="text-base font-black text-slate-900">{workerSimpleCard.chemicalName}</div>
            <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
              سازنده: {chemical.manufacturerName || chemical.supplier} · محل: {chemical.storageLocation} · CAS: {chemical.casNumber || 'ثبت‌نشده'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
            <div className="text-xs font-extrabold text-amber-950 mb-1.5 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>۲. خطرات عمومی آن (به زبان ساده)</span>
            </div>
            <p className="text-xs text-slate-800 leading-relaxed">{workerSimpleCard.generalHazards}</p>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div className="text-xs font-extrabold text-emerald-950 mb-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>۳. کمک اولیه مورد نیاز در شرایط اضطراری</span>
            </div>
            <p className="text-xs text-slate-800 leading-relaxed">{workerSimpleCard.firstAidSimple}</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200">
            <div className="text-xs font-extrabold text-slate-900 mb-1.5">۴. روش انبارش و حمل‌ونقل ایمن</div>
            <p className="text-xs text-slate-700 leading-relaxed">{workerSimpleCard.storageAndHandlingSimple}</p>
          </div>

          {workerSimpleCard.emergencyActionSimple && (
            <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200">
              <div className="text-xs font-extrabold text-rose-900 mb-1.5">۵. واکنش فوری در نشت یا حادثه</div>
              <p className="text-xs text-rose-950 leading-relaxed">{workerSimpleCard.emergencyActionSimple}</p>
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center space-y-2.5">
          <div className="text-xs font-bold text-slate-800">لوزی خطر سریع</div>
          <NFPA704Diamond
            health={chemical.nfpa.health}
            flammability={chemical.nfpa.flammability}
            instability={chemical.nfpa.instability}
            special={chemical.nfpa.special}
            size={112}
          />
          <div className="text-[11px] text-slate-600 leading-relaxed pt-1 border-t border-slate-200 w-full">
            <div>آبی (سلامت): {toPersianDigits(chemical.nfpa.health)}</div>
            <div>قرمز (آتش‌سوزی): {toPersianDigits(chemical.nfpa.flammability)}</div>
            <div>زرد (واکنش): {toPersianDigits(chemical.nfpa.instability)}</div>
            {chemical.nfpa.special && (
              <div className="font-bold text-rose-700 mt-0.5">خاص: {chemical.nfpa.special}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. Classic 9-Section MSDS Viewer (۹ بخش الزامی MSDS)
// ============================================================================
export const ChemicalMsds9Viewer: React.FC<{ chemical: ChemicalItem }> = ({ chemical }) => {
  const { msds9Sections } = ensureDocs(chemical);

  const blocks = [
    {
      num: '۱',
      title: 'اطلاعات کلی محصول (نام محصول، تولیدکننده، آدرس و تلفن ضروری و اورژانسی)',
      body: msds9Sections.productInfo
    },
    {
      num: '۲',
      title: 'اجزای خطرناک محصول',
      body: msds9Sections.hazardousIngredients
    },
    {
      num: '۳',
      title: 'خاصیت فیزیکی',
      body: msds9Sections.physicalProperties
    },
    {
      num: '۴',
      title: 'اطلاعات مربوط به خطرات آتش‌سوزی یا انفجار محصول',
      body: msds9Sections.fireAndExplosionHazards
    },
    {
      num: '۵',
      title: 'اطلاعات واکنش‌پذیری (ناپایداری شیمیایی و مواد ناسازگار خطرناک)',
      body: msds9Sections.reactivityData
    },
    {
      num: '۶',
      title: 'اطلاعات سم‌شناسی (اثرات بهداشتی ماده یا محصول)',
      body: msds9Sections.toxicologicalProperties
    },
    {
      num: '۷',
      title: 'روش‌های پیشگیرانه (انبارش، کنترل مواجهه و PPE)',
      body: msds9Sections.preventiveMeasures
    },
    {
      num: '۸',
      title: 'اقدامات کمک‌های اولیه',
      body: msds9Sections.firstAidMeasures
    },
    {
      num: '۹',
      title: 'اطلاعات تهیه سند (تهیه‌کنندگان، تایید فنی و تاریخ)',
      body: msds9Sections.preparationInfo
    }
  ];

  return (
    <div className="space-y-4">
      <ManufacturerProvenanceBanner chemical={chemical} />

      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700">
        <Info className="w-4 h-4 text-slate-600 mt-0.5 shrink-0" />
        <p className="leading-relaxed">
          <strong className="text-slate-900">قاعده ساختاری MSDS در برابر SDS:</strong>{' '}
          برگه MSDS دارای حداقل ۹ بخش الزامی زیر است. یک <strong>SDS ۱۶ بخشی سازگار با GHS</strong> می‌تواند به عنوان MSDS نیز استفاده شود، اما <strong>MSDS ۹ بخشی به تنهایی جایگزین SDS استاندارد ۱۶ بخشی نمی‌شود</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {blocks.map(b => (
          <div
            key={b.num}
            className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
              <span className="w-6 h-6 rounded-md bg-slate-900 text-white flex items-center justify-center text-[11px] shrink-0 tabular-nums">
                {b.num}
              </span>
              <span>{b.title}</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed pr-8">{b.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 3. Full 16-Section GHS SDS Viewer (ساختار کامل ۱۶ سرفصل سازگار با GHS)
// ============================================================================
export const ChemicalSds16Viewer: React.FC<{ chemical: ChemicalItem }> = ({ chemical }) => {
  const { sds16Sections } = ensureDocs(chemical);
  const [expandAll, setExpandAll] = useState(true);
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({});

  const isSecOpen = (idx: number) => (openSections[idx] !== undefined ? openSections[idx] : expandAll);
  const toggleSec = (idx: number) =>
    setOpenSections(prev => ({ ...prev, [idx]: !isSecOpen(idx) }));

  const s = sds16Sections;
  const p = s.sec09_physicalChemical;

  const sections: {
    num: number;
    title: string;
    rows: { label: string; value: string }[];
  }[] = [
    {
      num: 1,
      title: 'بخش اول: شناسایی ماده / ترکیب و تهیه‌کننده',
      rows: [
        { label: '۱. شناسه GHS محصول', value: s.sec01_identification.ghsIdentifier },
        { label: '۲. دیگر ابزار شناسایی (CAS / UN)', value: s.sec01_identification.otherIdentifiers },
        { label: '۳. توصیه‌ها و محدودیت‌های مصرف', value: s.sec01_identification.recommendedUseAndRestrictions },
        { label: '۴. جزئیات تهیه‌کننده و محل نگهداری', value: s.sec01_identification.supplierDetails },
        { label: '۵. شماره تماس اضطراری', value: s.sec01_identification.emergencyPhone }
      ]
    },
    {
      num: 2,
      title: 'بخش دوم: شناسایی خطر',
      rows: [
        { label: '۱. طبقه GHS و کد استاندارد NFPA 704', value: s.sec02_hazardIdentification.ghsClassification },
        { label: '۲. المان‌های لیبل GHS و جملات احتیاطی', value: s.sec02_hazardIdentification.ghsLabelElements },
        { label: '۳. خطرات دیگر خارج از طبقه‌بندی GHS', value: s.sec02_hazardIdentification.otherHazardsNotClassified }
      ]
    },
    {
      num: 3,
      title: 'بخش سوم: ترکیبات / اطلاعات در مورد مواد تشکیل‌دهنده',
      rows: [
        { label: '۱. هویت شیمیایی', value: s.sec03_composition.chemicalIdentity },
        { label: '۲. نام متعارف و مترادف‌ها', value: s.sec03_composition.commonNamesSynonyms },
        { label: '۳. شماره ثبت CAS و شناسه‌های یکتا', value: s.sec03_composition.casAndUniqueIds },
        { label: '۴. افزودنی‌های ثابت و ناخالصی‌ها', value: s.sec03_composition.stabilizingAdditivesAndImpurities },
        { label: '۵. اجزای ترکیبات خطرناک (در مخلوط‌ها)', value: s.sec03_composition.mixtureComponents }
      ]
    },
    {
      num: 4,
      title: 'بخش چهارم: اقدامات کمک‌های اولیه',
      rows: [
        { label: '۱-الف. تنفس (استنشاق)', value: s.sec04_firstAid.inhalation },
        { label: '۱-ب. تماس چشمی', value: s.sec04_firstAid.eyeContact },
        { label: '۱-ج. تماس پوستی', value: s.sec04_firstAid.skinContact },
        { label: '۱-د. بلع', value: s.sec04_firstAid.ingestion },
        { label: '۲. مهم‌ترین علائم و تاثیرات آنی/تاخیری', value: s.sec04_firstAid.acuteAndDelayedSymptoms },
        { label: '۳. فوریت‌های پزشکی و درمان ویژه', value: s.sec04_firstAid.immediateMedicalAttention }
      ]
    },
    {
      num: 5,
      title: 'بخش پنجم: اقدامات اطفای حریق',
      rows: [
        { label: '۱. ابزار مناسب و نامناسب اطفای حریق', value: s.sec05_fireFighting.suitableAndUnsuitableExtinguishers },
        { label: '۲. خطرات خاص ناشی از ماده در حریق', value: s.sec05_fireFighting.specificChemicalHazards },
        { label: '۳. تجهیزات حفاظتی ویژه آتش‌نشانان', value: s.sec05_fireFighting.firefighterProtectiveEquipment }
      ]
    },
    {
      num: 6,
      title: 'بخش ششم: اقدامات در زمان نشت تصادفی',
      rows: [
        { label: '۱. اقدامات پیشگیرانه فردی و روش اضطراری', value: s.sec06_accidentalRelease.personalPrecautionsAndEmergency },
        { label: '۲. اقدامات زیست‌محیطی', value: s.sec06_accidentalRelease.environmentalPrecautions },
        { label: '۳. روش‌ها و مواد مهار و پاکسازی', value: s.sec06_accidentalRelease.containmentAndCleanupMethods }
      ]
    },
    {
      num: 7,
      title: 'بخش هفتم: رسیدگی و نگهداری',
      rows: [
        { label: '۱. اقدامات پیشگیرانه برای رسیدگی ایمن', value: s.sec07_handlingAndStorage.safeHandlingPrecautions },
        { label: '۲. شرایط نگهداری و انبارش ایمن و ناسازگاری‌ها', value: s.sec07_handlingAndStorage.safeStorageAndIncompatibilities }
      ]
    },
    {
      num: 8,
      title: 'بخش هشتم: کنترل مواجهه / حفاظت فردی',
      rows: [
        { label: '۱. پارامترهای کنترل (OEL / TLV و بیولوژیک)', value: s.sec08_exposureControlsPpe.controlParametersOelTlv },
        { label: '۲. کنترل‌های مهندسی مناسب', value: s.sec08_exposureControlsPpe.engineeringControls },
        { label: '۳. تجهیزات حفاظت فردی (PPE)', value: s.sec08_exposureControlsPpe.personalProtectiveEquipment }
      ]
    },
    {
      num: 9,
      title: 'بخش نهم: ویژگی‌های فیزیکی و شیمیایی (۱۷ پارامتر استاندارد GHS)',
      rows: [
        { label: '۱. ظاهر (حالت فیزیکی، رنگ)', value: p.appearance },
        { label: '۲. بو', value: p.odor },
        { label: '۳ و ۴. آستانه بویایی و pH', value: p.odorThresholdAndPh },
        { label: '۵. نقطه ذوب / انجماد', value: p.meltingAndFreezingPoint },
        { label: '۶. نقطه جوش اولیه و محدوده جوش', value: p.initialBoilingPointAndRange },
        { label: '۷. نقطه اشتعال (Flash Point)', value: p.flashPoint },
        { label: '۸. نرخ تبخیر', value: p.evaporationRate },
        { label: '۹. اشتعال‌پذیری (جامد / گاز / مایع)', value: p.flammabilitySolidGas },
        { label: '۱۰. حدود انفجاری / اشتعال‌پذیری بالا و پایین', value: p.explosiveLimitsUpperLower },
        { label: '۱۱. فشار بخار', value: p.vaporPressure },
        { label: '۱۲. چگالی بخار', value: p.vaporDensity },
        { label: '۱۳. چگالی نسبی', value: p.relativeDensity },
        { label: '۱۴. انحلال‌پذیری', value: p.solubility },
        { label: '۱۵. ضریب تقسیم اکتانول / آب', value: p.partitionCoefficientOctanolWater },
        { label: '۱۶. دمای اشتعال خودبخودی', value: p.autoIgnitionTemp },
        { label: '۱۷-الف. دمای تجزیه', value: p.decompositionTemp },
        { label: '۱۷-ب. ویسکوزیته', value: p.viscosity }
      ]
    },
    {
      num: 10,
      title: 'بخش دهم: ثبات و واکنش‌پذیری',
      rows: [
        { label: '۱. واکنش‌پذیری', value: s.sec10_stabilityReactivity.reactivity },
        { label: '۲. ثبات شیمیایی', value: s.sec10_stabilityReactivity.chemicalStability },
        { label: '۳. احتمال واکنش‌های خطرناک', value: s.sec10_stabilityReactivity.possibilityOfHazardousReactions },
        { label: '۴. شرایطی که باید اجتناب شود', value: s.sec10_stabilityReactivity.conditionsToAvoid },
        { label: '۵. مواد ناسازگار', value: s.sec10_stabilityReactivity.incompatibleMaterials },
        { label: '۶. محصولات تجزیه خطرناک', value: s.sec10_stabilityReactivity.hazardousDecompositionProducts }
      ]
    },
    {
      num: 11,
      title: 'بخش یازدهم: اطلاعات سم‌شناسی',
      rows: [
        { label: '۱. راه‌های احتمالی تماس (تنفس، بلع، پوستی، چشمی)', value: s.sec11_toxicology.likelyRoutesOfExposure },
        { label: '۲. نشانه‌های مرتبط با ویژگی‌های سمی', value: s.sec11_toxicology.symptomsRelatedToCharacteristics },
        { label: '۳. تاثیرات آنی، با تاخیر و مزمن', value: s.sec11_toxicology.acuteDelayedAndChronicEffects },
        { label: '۴. سنجش عددی میزان سمیت (LD50 / LC50)', value: s.sec11_toxicology.numericToxicityMeasures }
      ]
    },
    {
      num: 12,
      title: 'بخش دوازدهم: اطلاعات زیست‌محیطی',
      rows: [
        { label: '۱. سمیت زیستی (آبی و خاکی)', value: s.sec12_ecology.ecotoxicityAquaticTerrestrial },
        { label: '۲. پایداری و تجزیه‌پذیری', value: s.sec12_ecology.persistenceAndDegradability },
        { label: '۳. پتانسیل زیست‌انباشتگی', value: s.sec12_ecology.bioaccumulativePotential },
        { label: '۴. قابلیت تحرک در خاک', value: s.sec12_ecology.mobilityInSoil },
        { label: '۵. تاثیرات نامطلوب دیگر', value: s.sec12_ecology.otherAdverseEffects }
      ]
    },
    {
      num: 13,
      title: 'بخش سیزدهم: نحوه معدوم‌سازی و پسماند',
      rows: [
        { label: 'شرح پسماند و دفع ایمن ظروف آلوده', value: s.sec13_disposal.wasteAndContaminatedPackagingDisposal }
      ]
    },
    {
      num: 14,
      title: 'بخش چهاردهم: اطلاعات حمل‌ونقل',
      rows: [
        { label: '۱. عدد UN (شماره بین‌المللی کالای خطرناک)', value: s.sec14_transport.unNumber },
        { label: '۲. نام حمل‌ونقل مناسب', value: s.sec14_transport.properShippingName },
        { label: '۳. گروه خطر حمل‌ونقل', value: s.sec14_transport.transportHazardClass },
        { label: '۴. گروه بسته‌بندی', value: s.sec14_transport.packingGroup },
        { label: '۵. خطرات محیطی (آلودگی دریایی)', value: s.sec14_transport.environmentalHazardsMarine },
        { label: '۶. حمل‌ونقل فله و حجیم', value: s.sec14_transport.bulkTransport },
        { label: '۷. احتیاط‌های ویژه حمل‌ونقل', value: s.sec14_transport.specialPrecautions }
      ]
    },
    {
      num: 15,
      title: 'بخش پانزدهم: اطلاعات مقرراتی',
      rows: [
        { label: 'مقررات ایمنی، سلامت و محیط‌زیستی', value: s.sec15_regulatory.safetyHealthEnvironmentalRegulations }
      ]
    },
    {
      num: 16,
      title: 'بخش شانزدهم: اطلاعات دیگر (آماده‌سازی و اصلاح SDS)',
      rows: [
        { label: 'اطلاعات تهیه، تایید و تاریخ اصلاح', value: s.sec16_otherInfo.preparationAndRevisionInfo },
        { label: 'یادداشت‌ها و دسترسی در محل کار', value: s.sec16_otherInfo.additionalNotes }
      ]
    }
  ];

  return (
    <div className="space-y-3">
      <ManufacturerProvenanceBanner chemical={chemical} />

      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div className="text-xs text-slate-600">
          برگه کامل <strong className="text-slate-900">۱۶ بخشی استاندارد GHS</strong> — سازگار با الزامات بین‌المللی ایمنی مواد شیمیایی
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !expandAll;
              setExpandAll(next);
              setOpenSections({});
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {expandAll ? 'بستن همه بخش‌ها' : 'باز کردن همه ۱۶ بخش'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>چاپ SDS کامل</span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {sections.map(sec => {
          const open = isSecOpen(sec.num);
          return (
            <div key={sec.num} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSec(sec.num)}
                className="w-full px-4 py-2.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-right cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5 text-xs font-extrabold text-slate-900">
                  <span className="w-6 h-6 rounded-md bg-teal-700 text-white flex items-center justify-center text-[11px] tabular-nums shrink-0">
                    {toPersianDigits(sec.num)}
                  </span>
                  <span>{sec.title}</span>
                </div>
                {open ? (
                  <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                )}
              </button>
              {open && (
                <div className="p-3.5 space-y-2 text-xs">
                  {sec.rows.map((r, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 py-1.5 border-b border-slate-100 last:border-b-0"
                    >
                      <div className="font-bold text-slate-600">{r.label}:</div>
                      <div className="sm:col-span-2 text-slate-900 leading-relaxed">{r.value}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 4. Comprehensive Regulatory & Educational Guide Tab (پاسخ سوالات + اصل تولیدکننده)
// ============================================================================
export const ChemicalStandardsGuideTab: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header Intro */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-teal-700 shrink-0" />
          <h3 className="text-base font-black text-slate-900">
            مرجع تخصصی برگه اطلاعات ایمنی مواد (MSDS)، استاندارد ۱۶ بخشی (SDS / GHS) و لوزی خطر NFPA 704
          </h3>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          بر اساس قوانین ایمنی و بهداشت حرفه‌ای (از جمله OSHA 1983/1987، استاندارد GHS و مقررات WHMIS)، هر تولیدکننده و کارفرما موظف است خطرات بالقوه سلامتی، آتش‌سوزی، واکنش‌پذیری و زیست‌محیطی و روش کار ایمن با مواد شیمیایی را در قالبی خوانا و قابل دسترسی در اختیار شاغلین و متخصصان قرار دهد.
        </p>
      </div>

      {/* Golden Source Principle: Manufacturer SDS vs General References (NIOSH/WHO/CCOHS) */}
      <div className="bg-amber-50/70 rounded-2xl border border-amber-300 p-5 space-y-3 text-xs">
        <div className="flex items-center gap-2 text-sm font-black text-amber-950">
          <Factory className="w-5 h-5 text-amber-700 shrink-0" />
          <span>اصل طلایی انتخاب منبع: چرا بهترین مرجع MSDS/SDS «شرکت تولیدکننده ماده» است؟</span>
        </div>
        <p className="text-amber-950 leading-relaxed">
          سازمان‌های معتبری مانند <strong>NIOSH، WHO و CCOHS</strong> برگه‌های اطلاعات ایمنی دقیقی ارائه می‌دهند، اما این برگه‌ها <strong>تنها در حد یک راهنمای کلی</strong> هستند و ممکن است در صنعت شما کاربرد دقیق نداشته باشند.
        </p>
        <div className="p-3.5 rounded-xl bg-white border border-amber-200 text-slate-800 leading-relaxed space-y-1.5">
          <div className="font-bold text-slate-900">مثال صنعتی (روغن چرخ‌دنده Mobil در مقایسه با پرشین ساین):</div>
          <p>
            فرض کنید شرکتی مانند <strong>پرشین ساین</strong> و شرکتی مانند <strong>Mobil</strong> هر دو روغن چرخ‌دنده با کاربرد یکسان تولید می‌کنند. حتی اگر فرآیندهای تولید آن‌ها یکسان باشد، مواد اولیه مصرفی از نظر <strong>درجه خلوص، برش پایه، ناخالصی‌ها و بسته افزودنی‌ها</strong> با یکدیگر متفاوت است؛ بنابراین خطرات، نقطه اشتعال و الزامات حفاظتی آن‌ها یکسان نیست.
          </p>
          <div className="font-extrabold text-teal-800 pt-1">
            توصیه کارشناسی: «بهترین منبع برای MSDS/SDS یک ماده شیمیایی، شرکت تولیدکننده همان ماده شیمیایی است» و در صورت انگلیسی بودن برگه، باید با حفظ دقیق مقادیر به فارسی ترجمه شود.
          </div>
        </div>
      </div>

      {/* MSDS vs SDS Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="text-sm font-black text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-700 shrink-0" />
            <span>تفاوت MSDS با SDS و ساختار ۱۶ بخشی GHS</span>
          </div>
          <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 text-xs text-teal-950 leading-relaxed space-y-1">
            <div><strong>نکته کلیدی:</strong> یک SDS می‌تواند یک MSDS باشد، ولی MSDS نمی‌تواند جایگزین SDS شود.</div>
            <div>معمولاً MSDSها دارای ۹ بخش (یا فرم ساده ۴–۵ بخشی برای کارگران) هستند، در حالی که برای سازگاری کامل با سیستم جهانی <strong>GHS</strong>، برگه <strong>SDS</strong> باید دارای <strong>۱۶ سرفصل استاندارد</strong> باشد.</div>
          </div>
          <div className="text-xs text-slate-700 space-y-2 leading-relaxed">
            <div className="font-bold text-slate-900">۹ مورد الزامی در MSDS (مانند استاندارد پایه WHMIS کانادا):</div>
            <ol className="list-decimal list-inside space-y-1 text-slate-700">
              <li>اطلاعات کلی محصول (نام، تولیدکننده، آدرس و تلفن ضروری و اورژانسی)</li>
              <li>اجزای خطرناک محصول</li>
              <li>خاصیت فیزیکی</li>
              <li>اطلاعات خطرات آتش‌سوزی یا انفجار محصول</li>
              <li>اطلاعات واکنش‌پذیری (ناپایداری شیمیایی و مواد ناسازگار)</li>
              <li>اطلاعات سم‌شناسی (اثرات بهداشتی)</li>
              <li>روش‌های پیشگیرانه</li>
              <li>کمک‌های اولیه</li>
              <li>اطلاعات تهیه سند (تهیه‌کنندگان، تایید فنی و تاریخ)</li>
            </ol>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="text-sm font-black text-slate-900 flex items-center gap-2">
            <HardHat className="w-4 h-4 text-amber-600 shrink-0" />
            <span>فرم ساده ۴–۵ بخشی کارگری و اصول طلایی تهیه</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            بسته به گروه مخاطب، تعداد بخش‌های برگه کارگاهی قابل تنظیم است. برای کارگران و کارکنانی که در تماس مستقیم با ماده هستند، فرم ساده ۴ یا ۵ قسمتی شامل: <strong>نام ماده شیمیایی · خطرات عمومی · کمک اولیه فوری · روش انبارش و حمل‌ونقل</strong> بهترین کارایی را دارد.
          </p>
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 space-y-1.5 leading-relaxed">
            <div className="font-extrabold">اصول طلایی نگارش برگه کارگری:</div>
            <div>• از واژه‌های تخصصی سنگین پرهیز کنید؛ مثلاً به جای «۲۰۰ سی‌سی آب» بنویسید <strong>«یک لیوان آب»</strong>.</div>
            <div>• جملات واضح، مختصر و دسته‌بندی‌شده باشند؛ از جملات گنگ و چندپهلو بپرهیزید.</div>
            <div>• مهم‌تر از تهیه MSDS، <strong>راحتی دسترسی در همه زمان‌ها و مکان‌ها</strong> و استفاده از آن <strong>قبل از شروع کار با ماده</strong> است.</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
            <strong>تفاوت MSDS/SDS با برچسب ایمنی روی محصول:</strong> برچسب ایمنی روی ظرف صرفاً هشدارهای کلی و فوری را نشان می‌دهد، اما برگه اطلاعات ایمنی (MSDS/SDS) مرجع جامع تهیه برچسب و راهنمای کامل روش ایمن کار است.
          </div>
        </div>
      </div>

      {/* Employer Responsibility & 3-Year Update Rule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5 text-xs">
          <div className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-rose-600 shrink-0" />
            <span>اعتبار ۳ ساله و زمان به‌روزرسانی MSDS / SDS</span>
          </div>
          <p className="text-slate-700 leading-relaxed">
            طبق قانون ایمنی و بهداشت کار (از جمله قانون <strong>WHMIS کانادا</strong>)، استفاده از MSDS با قدمت <strong>بیش از ۳ سال مجاز نیست</strong>. همچنین اگر در طی ۳ سال اخیر اطلاعات مهم و قطعی درباره خطرات ماده کشف شود، سازنده و کارفرما موظف به به‌روزرسانی فوری برگه هستند.
          </p>
          <p className="text-slate-700 leading-relaxed">
            در این سامانه، تمام برگه‌های مواد شیمیایی به صورت خودکار بر اساس <strong>تاریخ بازنگری</strong> پایش می‌شوند و مواد دارای برگه قدیمی‌تر از ۳ سال با هشدار قرمز برای تمدید فوری مشخص می‌گردند.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5 text-xs">
          <div className="text-sm font-black text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-teal-700 shrink-0" />
            <span>مسئولیت کارفرما و کارشناس ایمنی و بهداشت</span>
          </div>
          <p className="text-slate-700 leading-relaxed">
            <strong>مدیریت ارشد / کارفرما:</strong> مسئول فراهم ساختن امکانات و شرایط لازم برای تهیه، انتشار و در دسترس قرار دادن برگه‌های به‌روز (زیر ۳ سال) برای تمام کارگرانی است که به نحوی با مواد شیمیایی در تماس هستند.
          </p>
          <p className="text-slate-700 leading-relaxed">
            <strong>کارشناس ایمنی و بهداشت حرفه‌ای:</strong> تهیه و تایید فنی برگه‌های MSDS و SDS ۱۶ بخشی بر عهده کارشناسان ایمنی و بهداشت است و به عنوان «نقطه آغاز» برنامه مدیریت ایمنی و بهداشت شناخته می‌شود.
          </p>
        </div>
      </div>

      {/* NFPA 704 Full Standard Guide */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Tag className="w-4 h-4 text-red-600 shrink-0" />
              <span>راهنمای استاندارد لوزی خطر NFPA 704 (سیستم شناسایی فوری خطرات مواد برای تیم‌های اضطراری)</span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              لوزی خطر از چهار بخش رنگی تشکیل شده و شدت هر خطر از ۰ (کم‌ترین/بدون خطر) تا ۴ (شدیدترین خطر) درجه‌بندی می‌شود.
            </p>
          </div>
          <NFPA704Diamond health={3} flammability={0} instability={2} special="W" size={88} />
        </div>

        <NFPA704InterpretationPanel nfpa={{ health: 3, flammability: 0, instability: 2, special: 'W' }} />
      </div>
    </div>
  );
};
