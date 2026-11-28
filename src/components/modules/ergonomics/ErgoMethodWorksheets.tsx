// ============================================================================
// Method-Dedicated Visual Step-by-Step Ergonomic Worksheets
// فرم‌های مرحله‌ای و دیداری اختصاصی برای هر روش: RULA, REBA, WERA, OWAS و NIOSH
// ============================================================================

import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  FileImage,
  Info,
  ShieldCheck,
  SlidersHorizontal,
  Video,
  X
} from 'lucide-react';
import {
  ErgoAssessmentRecord,
  ErgoCalculationResult,
  ErgoDataEntryMode,
  ErgoDataProvenance,
  ErgoFieldInputMeta,
  ErgoMethodDefinition,
  ErgoMethodInputs,
  ErgoRulaSideInputs,
  UserProfile
} from '../../../types';
import {
  DATA_PROVENANCE_LABELS,
  RISK_TIER_LABELS,
  WERA_MATRIX_3X3
} from '../../../services/ergonomicsEngine';
import {
  ErgoDiagramCardWithZoom,
  ErgoLiveBodySchematic,
  RULA_WORKSHEET_IMAGE_URL
} from './ErgoReferenceDiagrams';
import { ErgoInteractiveTables } from './ErgoInteractiveTables';
import { toPersianDigits } from '../../../utils/persianDate';

const PROVENANCE_KEYS = Object.keys(DATA_PROVENANCE_LABELS) as ErgoDataProvenance[];

interface ErgoMethodWorksheetsProps {
  draft: ErgoAssessmentRecord;
  methodDef?: ErgoMethodDefinition;
  liveResult: ErgoCalculationResult;
  readOnly: boolean;
  currentUser: UserProfile;
  onUpdateInput: <K extends keyof ErgoMethodInputs>(key: K, val: ErgoMethodInputs[K]) => void;
  onUpdateLeftSide: <K extends keyof ErgoRulaSideInputs>(key: K, val: ErgoRulaSideInputs[K]) => void;
  onUpdateFieldMeta: (fieldKey: string, patch: Partial<ErgoFieldInputMeta>) => void;
  onJumpToMediaStep: () => void;
}

// Helper: auto-map angle degrees to posture categories (never invents angles; only maps user-entered angles)
function mapUpperArmAngle(deg: number): ErgoMethodInputs['upperArmCategory'] {
  if (deg < -20) return 'ext_gt20';
  if (deg <= 20) return 'neg20_20';
  if (deg <= 45) return '20_45';
  if (deg <= 90) return '45_90';
  return 'gt_90';
}

function mapLowerArmAngle(deg: number): ErgoMethodInputs['lowerArmCategory'] {
  return deg >= 60 && deg <= 100 ? '60_100' : 'lt60_or_gt100';
}

function mapWristAngle(deg: number): ErgoMethodInputs['wristCategory'] {
  const abs = Math.abs(deg);
  if (abs === 0) return 'neutral';
  if (abs <= 15) return '0_15';
  return 'gt_15';
}

function mapNeckAngle(deg: number): ErgoMethodInputs['neckCategory'] {
  if (deg < 0) return 'extension';
  if (deg <= 10) return '0_10';
  if (deg <= 20) return '10_20';
  return 'gt_20';
}

function mapTrunkAngle(deg: number): ErgoMethodInputs['trunkCategory'] {
  if (deg < 0) return 'extension';
  if (deg === 0) return 'upright';
  if (deg <= 20) return '0_20';
  if (deg <= 60) return '20_60';
  return 'gt_60';
}

export const ErgoMethodWorksheets: React.FC<ErgoMethodWorksheetsProps> = ({
  draft,
  methodDef,
  liveResult,
  readOnly,
  currentUser,
  onUpdateInput,
  onUpdateLeftSide,
  onUpdateFieldMeta,
  onJumpToMediaStep
}) => {
  const [activeRulaSide, setActiveRulaSide] = useState<'right' | 'left'>('right');
  const [showFullRulaSheetModal, setShowFullRulaSheetModal] = useState(false);

  const inputs = draft.inputs;
  const entryMode: ErgoDataEntryMode = inputs.dataEntryMode || 'manual';
  const isMediaMode = entryMode === 'media_assisted';
  const isConfigured = methodDef?.configStatus === 'validated_configured';

  const setEntryMode = (mode: ErgoDataEntryMode) => {
    if (readOnly) return;
    onUpdateInput('dataEntryMode', mode);
  };

  // Compact Provenance + CV Confidence + Human Verification Strip for every field
  const FieldMetaStrip = ({ fieldKey }: { fieldKey: string }) => {
    const meta = inputs.fieldMeta?.[fieldKey];
    const prov: ErgoDataProvenance =
      meta?.provenance || (isMediaMode ? 'video_extracted' : 'evaluator_recorded');
    const conf = meta?.confidencePct;
    const verified = Boolean(meta?.humanVerified);

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <select
          disabled={readOnly}
          value={prov}
          onChange={e =>
            onUpdateFieldMeta(fieldKey, {
              provenance: e.target.value as ErgoDataProvenance,
              recordedBy: currentUser.name
            })
          }
          title="منبع داده این فیلد"
          className={`text-[11px] border rounded-md px-1.5 py-1 ${
            prov === 'unavailable'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : prov === 'estimated'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : prov === 'video_extracted'
              ? 'bg-sky-50 border-sky-200 text-sky-900'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          {PROVENANCE_KEYS.map(pk => (
            <option key={pk} value={pk}>
              {DATA_PROVENANCE_LABELS[pk]}
            </option>
          ))}
        </select>

        {(isMediaMode || prov === 'video_extracted') && (
          <>
            <div className="inline-flex items-center gap-1 border border-slate-200 rounded-md px-1.5 py-0.5 bg-white text-[10px] text-slate-600">
              <span>اطمینان</span>
              <input
                type="number"
                min={0}
                max={100}
                disabled={readOnly}
                placeholder="%"
                value={conf ?? ''}
                onChange={e =>
                  onUpdateFieldMeta(fieldKey, {
                    provenance: prov,
                    confidencePct: e.target.value === '' ? undefined : Math.min(100, Math.max(0, Number(e.target.value)))
                  })
                }
                className="w-10 text-center font-mono text-[11px] border-0 focus:outline-none bg-transparent text-slate-900"
              />
              <span>%</span>
            </div>
            <button
              type="button"
              disabled={readOnly}
              onClick={() =>
                onUpdateFieldMeta(fieldKey, {
                  provenance: prov,
                  humanVerified: !verified,
                  verifiedBy: !verified ? currentUser.name : undefined,
                  verifiedAt: !verified ? new Date().toLocaleDateString('fa-IR') : undefined
                })
              }
              className={`px-2 py-1 rounded-md border text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                verified
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
              }`}
              title="تأیید انسانی کارشناس پس از بازبینی خروجی تصویر/ویدئو"
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>{verified ? 'تأیید انسانی شد' : 'نیاز به تأیید انسانی'}</span>
            </button>
          </>
        )}
      </div>
    );
  };

  // Clickable Option Button Grid helper
  const OptionButtons = <T extends string | number>({
    value,
    options,
    onChange,
    columns = 'grid-cols-1 sm:grid-cols-2'
  }: {
    value: T | null | undefined;
    options: { value: T; label: string; scoreLabel?: string; desc?: string }[];
    onChange: (val: T) => void;
    columns?: string;
  }) => (
    <div className={`grid ${columns} gap-1.5`}>
      {options.map(opt => {
        const selected = value === opt.value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            disabled={readOnly}
            onClick={() => onChange(opt.value)}
            className={`px-2.5 py-2 rounded-lg border text-right transition-colors cursor-pointer flex items-start justify-between gap-2 ${
              selected
                ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold ring-1 ring-emerald-600'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
            }`}
          >
            <div className="min-w-0">
              <div className="text-xs leading-snug">{opt.label}</div>
              {opt.desc && <div className="text-[10px] text-slate-500 mt-0.5">{opt.desc}</div>}
            </div>
            {opt.scoreLabel && (
              <span
                className={`font-mono tabular-nums text-[11px] font-bold shrink-0 ${
                  selected ? 'text-emerald-800' : 'text-slate-500'
                }`}
              >
                {opt.scoreLabel}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  // ==========================================================================
  // RULA Active Side Accessors (supports Separate Right & Left Side Analysis)
  // ==========================================================================
  const isLeftTab = draft.methodCode === 'RULA' && inputs.rulaSeparateSides && activeRulaSide === 'left';
  const leftSide = inputs.rulaLeftSide || {};

  const rulaUpperArmCat = isLeftTab ? leftSide.upperArmCategory : inputs.upperArmCategory;
  const rulaUpperArmDeg = isLeftTab ? leftSide.upperArmFlexionDeg : inputs.upperArmFlexionDeg;
  const rulaShoulderRaised = isLeftTab ? leftSide.shoulderRaised : inputs.shoulderRaised;
  const rulaUpperArmAbducted = isLeftTab ? leftSide.upperArmAbducted : inputs.upperArmAbducted;
  const rulaArmSupported = isLeftTab ? leftSide.armSupported : inputs.armSupported;

  const rulaLowerArmCat = isLeftTab ? leftSide.lowerArmCategory : inputs.lowerArmCategory;
  const rulaLowerArmDeg = isLeftTab ? leftSide.lowerArmFlexionDeg : inputs.lowerArmFlexionDeg;
  const rulaLowerArmMidline = isLeftTab ? leftSide.lowerArmAcrossMidlineOrOut : inputs.lowerArmAcrossMidlineOrOut;

  const rulaWristCat = isLeftTab ? leftSide.wristCategory : inputs.wristCategory;
  const rulaWristDeg = isLeftTab ? leftSide.wristFlexionDeg : inputs.wristFlexionDeg;
  const rulaWristDev = isLeftTab ? leftSide.wristDeviatedOrTwisted : inputs.wristDeviatedOrTwisted;
  const rulaWristTwist = isLeftTab ? leftSide.wristTwistRula : inputs.wristTwistRula;

  const rulaMuscleA = isLeftTab ? leftSide.muscleUseStaticOrRepetitive : inputs.muscleUseStaticOrRepetitive;
  const rulaForceScoreA = isLeftTab ? leftSide.rulaForceLoadScore : inputs.rulaForceLoadScoreA;
  const rulaLoadKgA = isLeftTab ? leftSide.actualLoadKg : inputs.actualLoadKg;
  const rulaForceTypeA = isLeftTab ? leftSide.forceType : inputs.forceType;

  const setRulaSideField = <K extends keyof ErgoRulaSideInputs>(
    sideKey: K,
    mainKey: keyof ErgoMethodInputs,
    val: ErgoRulaSideInputs[K]
  ) => {
    if (isLeftTab) {
      onUpdateLeftSide(sideKey, val);
    } else {
      onUpdateInput(mainKey, val as ErgoMethodInputs[typeof mainKey]);
    }
  };

  const rulaFieldPrefix = isLeftTab ? 'left_' : '';
  const activeRulaCalc =
    isLeftTab ? liveResult.rulaBreakdown?.left : liveResult.rulaBreakdown?.right || liveResult.rulaBreakdown?.left;

  return (
    <div className="space-y-5 text-xs">
      {/* 1. Assessment Spec Strip & Data Entry Mode Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>روش فعال: <strong className="font-mono text-slate-900">{methodDef?.shortName || draft.methodCode}</strong></span>
              <span>·</span>
              <span>نسخه قواعد: <strong className="text-slate-700">{methodDef?.scoringTableVersion || methodDef?.editionOrYear || 'نامشخص'}</strong></span>
              <span>·</span>
              <span>ارزیاب: <strong className="text-slate-700">{draft.evaluatorName}</strong></span>
              <span>·</span>
              <span className="font-mono">تاریخ: {draft.assessmentDate}</span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 mt-1">
              برگه مرحله‌ای و دیداری ارزیابی {methodDef?.fullNameFa || draft.methodCode}
            </h4>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {draft.methodCode === 'RULA' && (
              <button
                type="button"
                onClick={() => setShowFullRulaSheetModal(true)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileImage className="w-3.5 h-3.5 text-emerald-700" />
                <span>برگه مرجع اصلی RULA</span>
              </button>
            )}
            <div className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2">
              <span className="text-[11px] text-slate-500">نتیجه زنده:</span>
              <span className="font-mono font-bold tabular-nums text-sm text-slate-950">
                {liveResult.finalScore !== null && liveResult.finalScore !== undefined
                  ? `${liveResult.finalScore} ${liveResult.scoreScaleLabel || ''}`
                  : 'ناقص / محاسبه‌نشده'}
              </span>
              <span className="text-[11px] font-semibold text-emerald-800">
                ({RISK_TIER_LABELS[liveResult.riskTier].labelFa})
              </span>
            </div>
          </div>
        </div>

        {/* Assessment Specs Compact Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-3">
          <div>
            <span className="text-slate-500 block">کارمند / گروه در معرض</span>
            <strong className="text-slate-900">{draft.exposedGroupDescription || 'ثبت‌نشده'}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">شغل</span>
            <strong className="text-slate-900">{draft.jobTitle || '—'}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">ایستگاه کاری</span>
            <strong className="text-slate-900">{draft.workstationLocation || draft.departmentName || '—'}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">وظیفه / فعالیت</span>
            <strong className="text-slate-900">{draft.activityName || '—'}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">تاریخ ارزیابی</span>
            <strong className="font-mono text-slate-900">{draft.assessmentDate}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">ارزیاب</span>
            <strong className="text-slate-900">{draft.evaluatorName}</strong>
          </div>
        </div>

        {/* Data Entry Mode Segmented Switch (Manual vs Image/Video Analysis) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="space-y-0.5">
            <div className="font-bold text-slate-900">نوع ورود داده ارزیابی</div>
            <div className="text-[11px] text-slate-500">
              در حالت تحلیل تصویر/ویدئو، مقادیر استخراج‌شده دارای درصد اطمینان، امکان اصلاح دستی و الزام تأیید انسانی هستند.
            </div>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 shrink-0">
            <button
              type="button"
              disabled={readOnly}
              onClick={() => setEntryMode('manual')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                entryMode === 'manual' ? 'bg-slate-900 text-white' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>ثبت دستی (مشاهده / ابزار)</span>
            </button>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => setEntryMode('media_assisted')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                entryMode === 'media_assisted' ? 'bg-slate-900 text-white' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>تحلیل تصویر / ویدئو (با تأیید انسانی)</span>
            </button>
          </div>
        </div>

        {/* Media-Assisted Verification Banner & Keyframes Strip */}
        {isMediaMode && (
          <div className="p-3.5 rounded-lg bg-sky-50/70 border border-sky-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2 text-sky-950">
                <Camera className="w-4 h-4 shrink-0 mt-0.5 text-sky-700" />
                <div>
                  <div className="font-bold">حالت تحلیل تصویر / ویدئو فعال است (بازبینی انسانی الزامی)</div>
                  <p className="text-[11px] text-sky-900 leading-relaxed">
                    سامانه هیچ زاویه یا امتیازی را بدون داده واقعی جعل نمی‌کند. زوایا یا طبقات استخراج‌شده از فریم کلیدی را با درصد اطمینان وارد/اصلاح کرده و دکمه «تأیید انسانی» هر بخش را ثبت نمایید.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onJumpToMediaStep}
                className="px-3 py-1.5 rounded-lg bg-white border border-sky-300 hover:bg-sky-100 text-sky-900 text-[11px] font-semibold cursor-pointer shrink-0"
              >
                بارگذاری / انتخاب فریم کلیدی ({toPersianDigits(draft.media.length)})
              </button>
            </div>

            {draft.media.filter(m => m.dataUrl && m.type !== 'video').length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {draft.media
                  .filter(m => m.dataUrl && m.type !== 'video')
                  .map(m => (
                    <div
                      key={m.id}
                      className="shrink-0 w-36 bg-white border border-sky-200 rounded-lg p-1.5 space-y-1"
                    >
                      <img
                        src={m.dataUrl}
                        alt={m.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-20 object-cover rounded"
                      />
                      <div className="text-[10px] font-semibold text-slate-800 truncate">{m.title}</div>
                      {m.isWorstFrame && (
                        <div className="text-[10px] text-rose-700 font-semibold">
                          فریم بحرانی {m.capturedTimestampSec !== undefined ? `(${m.capturedTimestampSec}s)` : ''}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Conceptual Full-Body Schematic Overview (Interactive Jump-to-Step) */}
      {isConfigured && (() => {
        const scrollToStep = (anchorId: string) => {
          document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };

        const mapNumSev = (val: number | null | undefined, okMax: number, warnMax: number): 'none' | 'ok' | 'warn' | 'high' => {
          if (val === null || val === undefined) return 'none';
          if (val <= okMax) return 'ok';
          if (val <= warnMax) return 'warn';
          return 'high';
        };

        let zones: { id: string; labelFa: string; valueText: string; severity: 'none' | 'ok' | 'warn' | 'high'; stepAnchor?: string }[] = [];
        let loadLabel: string | undefined;
        const extraNotes: string[] = [];

        if (draft.methodCode === 'RULA') {
          const rb = liveResult.rulaBreakdown;
          const side = isLeftTab ? rb?.left : rb?.right || rb?.left;
          const gb = rb?.groupB;
          zones = [
            { id: 'upper_arm', labelFa: 'بازو و شانه', valueText: side ? `امتیاز ${side.upperArm}${rulaUpperArmDeg != null ? ` (${rulaUpperArmDeg}°)` : ''}` : 'ثبت‌نشده', severity: mapNumSev(side?.upperArm, 2, 3), stepAnchor: 'ergo-step-rula-upper-arm' },
            { id: 'lower_arm', labelFa: 'ساعد و آرنج', valueText: side ? `امتیاز ${side.lowerArm}${rulaLowerArmDeg != null ? ` (${rulaLowerArmDeg}°)` : ''}` : 'ثبت‌نشده', severity: mapNumSev(side?.lowerArm, 1, 2), stepAnchor: 'ergo-step-rula-lower-arm' },
            { id: 'wrist', labelFa: 'مچ و چرخش مچ', valueText: side ? `مچ ${side.wrist} · چرخش ${side.wristTwist}` : 'ثبت‌نشده', severity: mapNumSev(side?.wrist, 1, 2), stepAnchor: 'ergo-step-rula-wrist' },
            { id: 'neck', labelFa: 'گردن', valueText: gb ? `امتیاز ${gb.neck}${inputs.neckFlexionDeg != null ? ` (${inputs.neckFlexionDeg}°)` : ''}` : 'ثبت‌نشده', severity: mapNumSev(gb?.neck, 1, 2), stepAnchor: 'ergo-step-rula-neck' },
            { id: 'trunk', labelFa: 'تنه و کمر', valueText: gb ? `امتیاز ${gb.trunk}${inputs.trunkFlexionDeg != null ? ` (${inputs.trunkFlexionDeg}°)` : ''}` : 'ثبت‌نشده', severity: mapNumSev(gb?.trunk, 2, 3), stepAnchor: 'ergo-step-rula-trunk' },
            { id: 'legs', labelFa: 'پاها', valueText: gb ? `امتیاز ${gb.legs}` : 'ثبت‌نشده', severity: mapNumSev(gb?.legs, 1, 1), stepAnchor: 'ergo-step-rula-legs' }
          ];
          loadLabel = rulaLoadKgA != null ? `${rulaLoadKgA} kg (نیرو A: +${side?.forceA ?? 0})` : `نیرو A: +${side?.forceA ?? 0}`;
          if (inputs.rulaSeparateSides) {
            extraNotes.push(`راست: ${rb?.right?.complete ? rb.right.finalScore : '—'} | چپ: ${rb?.left?.complete ? rb.left.finalScore : '—'}`);
          }
        } else if (draft.methodCode === 'REBA') {
          const rb = liveResult.rebaBreakdown;
          zones = [
            { id: 'trunk', labelFa: 'تنه و کمر', valueText: rb ? `امتیاز ${rb.trunk}${inputs.trunkFlexionDeg != null ? ` (${inputs.trunkFlexionDeg}°)` : ''}` : 'ثبت‌نشده', severity: mapNumSev(rb?.trunk, 2, 3), stepAnchor: 'ergo-step-reba-trunk' },
            { id: 'neck', labelFa: 'گردن', valueText: rb ? `امتیاز ${rb.neck}${inputs.neckFlexionDeg != null ? ` (${inputs.neckFlexionDeg}°)` : ''}` : 'ثبت‌نشده', severity: mapNumSev(rb?.neck, 1, 2), stepAnchor: 'ergo-step-reba-neck' },
            { id: 'legs', labelFa: 'پاها و زانو', valueText: rb ? `امتیاز ${rb.legs}` : 'ثبت‌نشده', severity: mapNumSev(rb?.legs, 1, 2), stepAnchor: 'ergo-step-reba-legs' },
            { id: 'upper_arm', labelFa: 'بازو و شانه', valueText: rb ? `امتیاز ${rb.upperArm}` : 'ثبت‌نشده', severity: mapNumSev(rb?.upperArm, 2, 3), stepAnchor: 'ergo-step-reba-upper-arm' },
            { id: 'lower_arm', labelFa: 'ساعد و آرنج', valueText: rb ? `امتیاز ${rb.lowerArm}` : 'ثبت‌نشده', severity: mapNumSev(rb?.lowerArm, 1, 1), stepAnchor: 'ergo-step-reba-lower-arm' },
            { id: 'wrist', labelFa: 'مچ دست', valueText: rb ? `امتیاز ${rb.wrist}` : 'ثبت‌نشده', severity: mapNumSev(rb?.wrist, 1, 2), stepAnchor: 'ergo-step-reba-wrist' }
          ];
          loadLabel = inputs.actualLoadKg != null ? `${inputs.actualLoadKg} kg (+${rb?.loadScore ?? 0})` : 'ثبت‌نشده';
          extraNotes.push(`Score A: ${rb?.scoreA ?? '—'}`, `Score B: ${rb?.scoreB ?? '—'}`);
        } else if (draft.methodCode === 'WERA') {
          const wSc = (a?: 1 | 2 | 3 | null, b?: 1 | 2 | 3 | null) => (a && b ? WERA_MATRIX_3X3[a - 1][b - 1] : null);
          const sh = wSc(inputs.weraShoulderPosture, inputs.weraShoulderRepetition);
          const wr = wSc(inputs.weraWristPosture, inputs.weraWristRepetition);
          const bk = wSc(inputs.weraBackPosture, inputs.weraBackRepetition);
          const nk = wSc(inputs.weraNeckPosture, inputs.weraNeckRepetition);
          const lg = wSc(inputs.weraLegPosture, inputs.weraLegDuration);
          const fc = wSc(inputs.weraForceLoad, inputs.weraForcePosture);
          zones = [
            { id: 'upper_arm', labelFa: 'شانه (WERA)', valueText: sh ? `${sh} / 6` : 'ثبت‌نشده', severity: mapNumSev(sh, 3, 4), stepAnchor: 'ergo-step-wera_shoulder' },
            { id: 'wrist', labelFa: 'مچ دست (WERA)', valueText: wr ? `${wr} / 6` : 'ثبت‌نشده', severity: mapNumSev(wr, 3, 4), stepAnchor: 'ergo-step-wera_wrist' },
            { id: 'trunk', labelFa: 'کمر و تنه', valueText: bk ? `${bk} / 6` : 'ثبت‌نشده', severity: mapNumSev(bk, 3, 4), stepAnchor: 'ergo-step-wera_back' },
            { id: 'neck', labelFa: 'گردن', valueText: nk ? `${nk} / 6` : 'ثبت‌نشده', severity: mapNumSev(nk, 3, 4), stepAnchor: 'ergo-step-wera_neck' },
            { id: 'legs', labelFa: 'پاها', valueText: lg ? `${lg} / 6` : 'ثبت‌نشده', severity: mapNumSev(lg, 3, 4), stepAnchor: 'ergo-step-wera_leg' },
            { id: 'lower_arm', labelFa: 'نیرو / ارتعاش / تماس', valueText: fc ? `نیرو ${fc}/6` : 'ثبت‌نشده', severity: mapNumSev(fc, 3, 4), stepAnchor: 'ergo-step-wera_force' }
          ];
          loadLabel = inputs.weraTaskDurationScore ? `مدت وظیفه: امتیاز ${inputs.weraTaskDurationScore}/6` : undefined;
        } else if (draft.methodCode === 'OWAS') {
          zones = [
            { id: 'trunk', labelFa: 'کمر (کد ۱–۴)', valueText: inputs.owasBackCode ? `کد ${inputs.owasBackCode}` : 'ثبت‌نشده', severity: mapNumSev(inputs.owasBackCode, 1, 2), stepAnchor: 'ergo-step-owas-back' },
            { id: 'upper_arm', labelFa: 'بازوها (کد ۱–۳)', valueText: inputs.owasArmsCode ? `کد ${inputs.owasArmsCode}` : 'ثبت‌نشده', severity: mapNumSev(inputs.owasArmsCode, 1, 2), stepAnchor: 'ergo-step-owas-arms' },
            { id: 'legs', labelFa: 'پاها (کد ۱–۷)', valueText: inputs.owasLegsCode ? `کد ${inputs.owasLegsCode}` : 'ثبت‌نشده', severity: inputs.owasLegsCode ? (inputs.owasLegsCode <= 2 || inputs.owasLegsCode === 7 ? 'ok' : inputs.owasLegsCode <= 4 ? 'warn' : 'high') : 'none', stepAnchor: 'ergo-step-owas-legs' },
            { id: 'wrist', labelFa: 'وزن بار (کد ۱–۳)', valueText: inputs.owasLoadCode ? `کد ${inputs.owasLoadCode}` : 'ثبت‌نشده', severity: mapNumSev(inputs.owasLoadCode, 1, 2), stepAnchor: 'ergo-step-owas-load' }
          ];
          loadLabel = `کد ۴ رقمی OWAS: ${inputs.owasBackCode ?? '؟'}${inputs.owasArmsCode ?? '؟'}${inputs.owasLegsCode ?? '؟'}${inputs.owasLoadCode ?? '؟'}`;
        } else if (draft.methodCode === 'NIOSH') {
          const li = typeof liveResult.finalScore === 'number' ? liveResult.finalScore : null;
          const liSev = mapNumSev(li, 1, 2.99);
          zones = [
            { id: 'trunk', labelFa: 'فشار کمر (LI)', valueText: li !== null ? `LI = ${li}` : 'در انتظار تکمیل', severity: liSev, stepAnchor: 'ergo-step-niosh' },
            { id: 'upper_arm', labelFa: 'فاصله افقی H', valueText: inputs.nioshHorizontalCm != null ? `${inputs.nioshHorizontalCm} cm` : 'ثبت‌نشده', severity: inputs.nioshHorizontalCm != null ? (inputs.nioshHorizontalCm <= 30 ? 'ok' : inputs.nioshHorizontalCm <= 45 ? 'warn' : 'high') : 'none', stepAnchor: 'ergo-step-niosh' },
            { id: 'legs', labelFa: 'ارتفاع شروع V', valueText: inputs.nioshVerticalOriginCm != null ? `${inputs.nioshVerticalOriginCm} cm` : 'ثبت‌نشده', severity: inputs.nioshVerticalOriginCm != null ? (inputs.nioshVerticalOriginCm >= 60 && inputs.nioshVerticalOriginCm <= 100 ? 'ok' : 'warn') : 'none', stepAnchor: 'ergo-step-niosh' },
            { id: 'lower_arm', labelFa: 'جابه‌جایی عمودی D', valueText: inputs.nioshVerticalTravelCm != null ? `${inputs.nioshVerticalTravelCm} cm` : 'ثبت‌نشده', severity: inputs.nioshVerticalTravelCm != null ? (inputs.nioshVerticalTravelCm <= 50 ? 'ok' : 'warn') : 'none', stepAnchor: 'ergo-step-niosh' },
            { id: 'neck', labelFa: 'عدم تقارن A', valueText: inputs.nioshAsymmetryDeg != null ? `${inputs.nioshAsymmetryDeg}°` : 'ثبت‌نشده', severity: inputs.nioshAsymmetryDeg != null ? (inputs.nioshAsymmetryDeg <= 15 ? 'ok' : inputs.nioshAsymmetryDeg <= 45 ? 'warn' : 'high') : 'none', stepAnchor: 'ergo-step-niosh' },
            { id: 'wrist', labelFa: 'چنگش و تواتر F', valueText: inputs.nioshFrequencyPerMin != null ? `${inputs.nioshFrequencyPerMin} بار/دقیقه` : 'ثبت‌نشده', severity: inputs.nioshFrequencyPerMin != null ? (inputs.nioshFrequencyPerMin <= 2 ? 'ok' : inputs.nioshFrequencyPerMin <= 6 ? 'warn' : 'high') : 'none', stepAnchor: 'ergo-step-niosh' }
          ];
          loadLabel = inputs.actualLoadKg != null ? `${inputs.actualLoadKg} kg (RWL: ${liveResult.intermediateValues?.['RWL (kg)'] ?? '—'} kg)` : 'وزن بار ثبت‌نشده';
        }

        return (
          <ErgoLiveBodySchematic
            methodCode={draft.methodCode}
            zones={zones}
            loadLabel={loadLabel}
            extraNotes={extraNotes}
            onSelectZone={scrollToStep}
          />
        );
      })()}

      {/* ===================================================================== */}
      {/* UNCONFIGURED CUSTOM METHOD GUARD (NO FAKE AUTOMATIC FINAL SCORE)      */}
      {/* ===================================================================== */}
      {!isConfigured && (
        <div className="bg-white border border-amber-300 rounded-xl p-5 space-y-4">
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-700 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-sm">
                نیازمند بازبینی متخصص — محاسبه خودکار نهایی برای این روش غیرفعال است
              </div>
              <p className="text-xs leading-relaxed">
                جداول و قواعد عددی معتبر برای روش «{methodDef?.shortName || draft.methodCode}» هنوز پیکربندی و اعتبارسنجی نشده‌اند. سامانه از تولید هرگونه امتیاز ساختگی جلوگیری می‌کند؛ اما می‌توانید اندازه‌گیری‌ها و مشاهدات فنی را ثبت کنید.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-semibold text-slate-800">وزن واقعی بار (kg)</label>
                <FieldMetaStrip fieldKey="actualLoadKg" />
              </div>
              <input
                type="number"
                step={0.1}
                disabled={readOnly}
                value={inputs.actualLoadKg ?? ''}
                onChange={e => onUpdateInput('actualLoadKg', e.target.value === '' ? null : Number(e.target.value))}
                className="w-full border border-slate-200 rounded-md px-2.5 py-1.5 bg-white font-mono"
              />
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-semibold text-slate-800">نیروی اولیه (دینامومتر — N)</label>
                <FieldMetaStrip fieldKey="initialForceN" />
              </div>
              <input
                type="number"
                disabled={readOnly}
                value={inputs.initialForceN ?? ''}
                onChange={e => onUpdateInput('initialForceN', e.target.value === '' ? null : Number(e.target.value))}
                className="w-full border border-slate-200 rounded-md px-2.5 py-1.5 bg-white font-mono"
              />
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-semibold text-slate-800">بند / معیار مرجع استاندارد</label>
              </div>
              <input
                type="text"
                disabled={readOnly}
                value={inputs.isoStandardClause || ''}
                onChange={e => onUpdateInput('isoStandardClause', e.target.value)}
                placeholder="شماره بند یا جدول مرجع..."
                className="w-full border border-slate-200 rounded-md px-2.5 py-1.5 bg-white"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3 p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <label className="block font-semibold text-slate-800">مشاهدات فنی و نظر کارشناس ارگونومی</label>
              <textarea
                rows={3}
                disabled={readOnly}
                value={inputs.expertObservationNote || ''}
                onChange={e => onUpdateInput('expertObservationNote', e.target.value)}
                placeholder="شرح دقیق وضعیت کار، اندازه‌گیری‌ها و نیاز به بازبینی تخصصی..."
                className="w-full border border-slate-200 rounded-md px-2.5 py-1.5 bg-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 1. DEDICATED RULA VISUAL WORKSHEET (Mirroring Cornell RULA Sheet)     */}
      {/* ===================================================================== */}
      {isConfigured && draft.methodCode === 'RULA' && (
        <div className="space-y-5">
          {/* RULA Side Selection Bar (Right / Left / Separate Both Sides) */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="font-bold text-slate-900">تعیین سمت ارزیابی اندام فوقانی در RULA</div>
              <div className="text-[11px] text-slate-500">
                برای مشاغل نامتقارن می‌توانید «ارزیابی مستقل سمت راست و چپ» را فعال کنید تا امتیاز هر سمت جداگانه در جدول A و C محاسبه شود.
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                disabled={readOnly}
                value={inputs.rulaSeparateSides ? 'separate' : inputs.assessedSide || 'right'}
                onChange={e => {
                  const v = e.target.value;
                  if (v === 'separate') {
                    onUpdateInput('rulaSeparateSides', true);
                    onUpdateInput('assessedSide', 'both');
                  } else {
                    onUpdateInput('rulaSeparateSides', false);
                    onUpdateInput('assessedSide', v as 'right' | 'left' | 'both');
                    setActiveRulaSide('right');
                  }
                }}
                className="border border-slate-200 rounded-lg px-3 py-1.5 bg-slate-50 font-semibold text-slate-900"
              >
                <option value="right">فقط سمت راست</option>
                <option value="left">فقط سمت چپ</option>
                <option value="both">هر دو سمت (متقارن)</option>
                <option value="separate">ارزیابی مستقل هر دو سمت (راست و چپ جداگانه)</option>
              </select>

              {inputs.rulaSeparateSides && (
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveRulaSide('right')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      activeRulaSide === 'right' ? 'bg-emerald-700 text-white' : 'text-slate-700'
                    }`}
                  >
                    سمت راست ({liveResult.rulaBreakdown?.right?.complete ? liveResult.rulaBreakdown.right.finalScore : '—'})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveRulaSide('left')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      activeRulaSide === 'left' ? 'bg-emerald-700 text-white' : 'text-slate-700'
                    }`}
                  >
                    سمت چپ ({liveResult.rulaBreakdown?.left?.complete ? liveResult.rulaBreakdown.left.finalScore : '—'})
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* SECTION A: Arm & Wrist Analysis (Steps 1–8) */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-sm">
                بخش A: تحلیل بازو و مچ دست (گام‌های ۱ تا ۸) —{' '}
                {inputs.rulaSeparateSides
                  ? activeRulaSide === 'left'
                    ? 'سمت چپ'
                    : 'سمت راست'
                  : inputs.assessedSide === 'left'
                  ? 'سمت چپ'
                  : inputs.assessedSide === 'both'
                  ? 'هر دو سمت (متقارن)'
                  : 'سمت راست'}
              </div>
              <div className="font-mono text-xs tabular-nums">
                Posture A: {activeRulaCalc?.postureScoreA ?? '—'} · Score C: {activeRulaCalc?.scoreC ?? '—'}
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {/* Step 1: Upper Arm */}
              <div id="ergo-step-rula-upper-arm" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="rula_upper_arm"
                    activeValue={rulaUpperArmCat}
                    renderControls={() => (
                      <div className="space-y-3">
                        <OptionButtons
                          value={rulaUpperArmCat}
                          onChange={val => setRulaSideField('upperArmCategory', 'upperArmCategory', val)}
                          columns="grid-cols-1"
                          options={[
                            { value: 'neg20_20', label: 'بین ۲۰- تا ۲۰+ درجه', scoreLabel: '+1' },
                            { value: 'ext_gt20', label: 'اکستنشن (عقب) بیش از ۲۰ درجه', scoreLabel: '+2' },
                            { value: '20_45', label: 'خمش ۲۰ تا ۴۵ درجه', scoreLabel: '+2' },
                            { value: '45_90', label: 'خمش ۴۵ تا ۹۰ درجه', scoreLabel: '+3' },
                            { value: 'gt_90', label: 'خمش بیش از ۹۰ درجه (بالای شانه)', scoreLabel: '+4' }
                          ]}
                        />
                        <div className="space-y-1.5 text-xs pt-1 border-t border-slate-200">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={Boolean(rulaShoulderRaised)}
                              onChange={e => setRulaSideField('shoulderRaised', 'shoulderRaised', e.target.checked)}
                              className="accent-emerald-700"
                            />
                            <span>شانه بالا رفته است (+۱)</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={Boolean(rulaUpperArmAbducted)}
                              onChange={e => setRulaSideField('upperArmAbducted', 'upperArmAbducted', e.target.checked)}
                              className="accent-emerald-700"
                            />
                            <span>بازو از تنه دور شده است (+۱)</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={Boolean(rulaArmSupported)}
                              onChange={e => setRulaSideField('armSupported', 'armSupported', e.target.checked)}
                              className="accent-emerald-700"
                            />
                            <span>بازو دارای تکیه‌گاه یا فرد تکیه داده است (-۱)</span>
                          </label>
                        </div>
                      </div>
                    )}
                  />
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۱ و ۱a: وضعیت بازو (Upper Arm) — امتیاز مرحله:{' '}
                      <span className="font-mono text-emerald-800">{activeRulaCalc?.upperArm ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey={`${rulaFieldPrefix}upperArmCategory`} />
                  </div>

                  <OptionButtons
                    value={rulaUpperArmCat}
                    onChange={val => setRulaSideField('upperArmCategory', 'upperArmCategory', val)}
                    options={[
                      { value: 'neg20_20', label: 'بین ۲۰- تا ۲۰+ درجه', scoreLabel: '+1' },
                      { value: 'ext_gt20', label: 'اکستنشن (عقب) بیش از ۲۰°', scoreLabel: '+2' },
                      { value: '20_45', label: 'خمش ۲۰ تا ۴۵ درجه', scoreLabel: '+2' },
                      { value: '45_90', label: 'خمش ۴۵ تا ۹۰ درجه', scoreLabel: '+3' },
                      { value: 'gt_90', label: 'خمش بیش از ۹۰ درجه', scoreLabel: '+4' }
                    ]}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center pt-1">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-slate-600 shrink-0">زاویه اندازه‌گیری (°):</label>
                      <input
                        type="number"
                        disabled={readOnly}
                        placeholder="مثلاً 35"
                        value={rulaUpperArmDeg ?? ''}
                        onChange={e => {
                          const v = e.target.value === '' ? null : Number(e.target.value);
                          setRulaSideField('upperArmFlexionDeg', 'upperArmFlexionDeg', v);
                          if (v !== null && !Number.isNaN(v)) {
                            setRulaSideField('upperArmCategory', 'upperArmCategory', mapUpperArmAngle(v));
                          }
                        }}
                        className="w-24 border border-slate-200 rounded-md px-2 py-1 bg-slate-50 font-mono"
                      />
                    </div>
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-700">
                      <label className="inline-flex items-center gap-1">
                        <input
                          type="checkbox"
                          disabled={readOnly}
                          checked={Boolean(rulaShoulderRaised)}
                          onChange={e => setRulaSideField('shoulderRaised', 'shoulderRaised', e.target.checked)}
                          className="accent-emerald-700"
                        />
                        <span>شانه بالا (+۱)</span>
                      </label>
                      <label className="inline-flex items-center gap-1">
                        <input
                          type="checkbox"
                          disabled={readOnly}
                          checked={Boolean(rulaUpperArmAbducted)}
                          onChange={e => setRulaSideField('upperArmAbducted', 'upperArmAbducted', e.target.checked)}
                          className="accent-emerald-700"
                        />
                        <span>دورشدگی بازو (+۱)</span>
                      </label>
                      <label className="inline-flex items-center gap-1">
                        <input
                          type="checkbox"
                          disabled={readOnly}
                          checked={Boolean(rulaArmSupported)}
                          onChange={e => setRulaSideField('armSupported', 'armSupported', e.target.checked)}
                          className="accent-emerald-700"
                        />
                        <span>تکیه‌گاه بازو (-۱)</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2: Lower Arm */}
              <div id="ergo-step-rula-lower-arm" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="rula_lower_arm"
                    activeValue={rulaLowerArmCat}
                    renderControls={() => (
                      <div className="space-y-3">
                        <OptionButtons
                          value={rulaLowerArmCat}
                          onChange={val => setRulaSideField('lowerArmCategory', 'lowerArmCategory', val)}
                          columns="grid-cols-1"
                          options={[
                            { value: '60_100', label: 'خمش ساعد ۶۰ تا ۱۰۰ درجه', scoreLabel: '+1' },
                            { value: 'lt60_or_gt100', label: 'کمتر از ۶۰ درجه یا بیشتر از ۱۰۰ درجه', scoreLabel: '+2' }
                          ]}
                        />
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            disabled={readOnly}
                            checked={Boolean(rulaLowerArmMidline)}
                            onChange={e =>
                              setRulaSideField('lowerArmAcrossMidlineOrOut', 'lowerArmAcrossMidlineOrOut', e.target.checked)
                            }
                            className="accent-emerald-700"
                          />
                          <span>ساعد در عرض خط میانی یا خارج از محور بدن (+۱)</span>
                        </label>
                      </div>
                    )}
                  />
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۲ و ۲a: وضعیت ساعد (Lower Arm) — امتیاز مرحله:{' '}
                      <span className="font-mono text-emerald-800">{activeRulaCalc?.lowerArm ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey={`${rulaFieldPrefix}lowerArmCategory`} />
                  </div>

                  <OptionButtons
                    value={rulaLowerArmCat}
                    onChange={val => setRulaSideField('lowerArmCategory', 'lowerArmCategory', val)}
                    options={[
                      { value: '60_100', label: 'خمش ۶۰ تا ۱۰۰ درجه', scoreLabel: '+1' },
                      { value: 'lt60_or_gt100', label: 'کمتر از ۶۰° یا بیشتر از ۱۰۰°', scoreLabel: '+2' }
                    ]}
                  />

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-slate-600">زاویه آرنج (°):</label>
                      <input
                        type="number"
                        disabled={readOnly}
                        placeholder="مثلاً 85"
                        value={rulaLowerArmDeg ?? ''}
                        onChange={e => {
                          const v = e.target.value === '' ? null : Number(e.target.value);
                          setRulaSideField('lowerArmFlexionDeg', 'lowerArmFlexionDeg', v);
                          if (v !== null && !Number.isNaN(v)) {
                            setRulaSideField('lowerArmCategory', 'lowerArmCategory', mapLowerArmAngle(v));
                          }
                        }}
                        className="w-24 border border-slate-200 rounded-md px-2 py-1 bg-slate-50 font-mono"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={Boolean(rulaLowerArmMidline)}
                        onChange={e =>
                          setRulaSideField('lowerArmAcrossMidlineOrOut', 'lowerArmAcrossMidlineOrOut', e.target.checked)
                        }
                        className="accent-emerald-700"
                      />
                      <span>کار در عرض خط میانی بدن یا خارج از محور پهلو (+۱)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Step 3: Wrist */}
              <div id="ergo-step-rula-wrist" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="rula_wrist"
                    activeValue={rulaWristCat}
                    renderControls={() => (
                      <div className="space-y-3">
                        <OptionButtons
                          value={rulaWristCat}
                          onChange={val => setRulaSideField('wristCategory', 'wristCategory', val)}
                          columns="grid-cols-1"
                          options={[
                            { value: 'neutral', label: 'خنثی (۰ درجه)', scoreLabel: '+1' },
                            { value: '0_15', label: 'خمش یا اکستنشن ۰ تا ۱۵ درجه', scoreLabel: '+2' },
                            { value: 'gt_15', label: 'خمش یا اکستنشن بیش از ۱۵ درجه', scoreLabel: '+3' }
                          ]}
                        />
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            disabled={readOnly}
                            checked={Boolean(rulaWristDev)}
                            onChange={e => setRulaSideField('wristDeviatedOrTwisted', 'wristDeviatedOrTwisted', e.target.checked)}
                            className="accent-emerald-700"
                          />
                          <span>انحراف مچ از خط میانی (Radial/Ulnar Deviation) (+۱)</span>
                        </label>
                      </div>
                    )}
                  />
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۳ و ۳a: وضعیت مچ دست (Wrist) — امتیاز مرحله:{' '}
                      <span className="font-mono text-emerald-800">{activeRulaCalc?.wrist ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey={`${rulaFieldPrefix}wristCategory`} />
                  </div>

                  <OptionButtons
                    value={rulaWristCat}
                    onChange={val => setRulaSideField('wristCategory', 'wristCategory', val)}
                    columns="grid-cols-1 sm:grid-cols-3"
                    options={[
                      { value: 'neutral', label: 'خنثی (۰°)', scoreLabel: '+1' },
                      { value: '0_15', label: '۰° تا ۱۵°', scoreLabel: '+2' },
                      { value: 'gt_15', label: 'بیش از ۱۵°', scoreLabel: '+3' }
                    ]}
                  />

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-slate-600">زاویه مچ (°):</label>
                      <input
                        type="number"
                        disabled={readOnly}
                        placeholder="مثلاً 10"
                        value={rulaWristDeg ?? ''}
                        onChange={e => {
                          const v = e.target.value === '' ? null : Number(e.target.value);
                          setRulaSideField('wristFlexionDeg', 'wristFlexionDeg', v);
                          if (v !== null && !Number.isNaN(v)) {
                            setRulaSideField('wristCategory', 'wristCategory', mapWristAngle(v));
                          }
                        }}
                        className="w-24 border border-slate-200 rounded-md px-2 py-1 bg-slate-50 font-mono"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={Boolean(rulaWristDev)}
                        onChange={e => setRulaSideField('wristDeviatedOrTwisted', 'wristDeviatedOrTwisted', e.target.checked)}
                        className="accent-emerald-700"
                      />
                      <span>انحراف مچ از خط میانی (+۱)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Step 4: Wrist Twist */}
              <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="rula_wrist_twist"
                    activeValue={rulaWristTwist}
                    renderControls={() => (
                      <OptionButtons
                        value={rulaWristTwist}
                        onChange={val => setRulaSideField('wristTwistRula', 'wristTwistRula', val)}
                        columns="grid-cols-1"
                        options={[
                          { value: 'mid_range', label: 'چرخش در دامنه میانی', scoreLabel: '+1' },
                          { value: 'end_range', label: 'چرخش در انتهای دامنه چرخش', scoreLabel: '+2' }
                        ]}
                      />
                    )}
                  />
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۴: چرخش مچ و ساعد (Wrist Twist) — امتیاز مرحله:{' '}
                      <span className="font-mono text-emerald-800">{activeRulaCalc?.wristTwist ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey={`${rulaFieldPrefix}wristTwistRula`} />
                  </div>
                  <OptionButtons
                    value={rulaWristTwist}
                    onChange={val => setRulaSideField('wristTwistRula', 'wristTwistRula', val)}
                    options={[
                      { value: 'mid_range', label: 'چرخش عمدتاً در دامنه میانی', scoreLabel: '+1' },
                      { value: 'end_range', label: 'چرخش در انتها یا نزدیک انتهای دامنه', scoreLabel: '+2' }
                    ]}
                  />
                </div>
              </div>

              {/* Steps 5, 6, 7, 8: Muscle Use A & Force/Load A -> Score C */}
              <div className="p-4 bg-slate-50/70 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900">گام ۶: فعالیت عضلانی گروه A</div>
                  <label className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={Boolean(rulaMuscleA)}
                      onChange={e =>
                        setRulaSideField('muscleUseStaticOrRepetitive', 'muscleUseStaticOrRepetitive', e.target.checked)
                      }
                      className="accent-emerald-700 mt-0.5"
                    />
                    <span>وضعیت عمدتاً ایستا (بیش از ۱ دقیقه) یا تکرار حرکت ۴ بار یا بیشتر در دقیقه (+۱)</span>
                  </label>
                </div>

                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-slate-900">گام ۷: امتیاز نیرو / بار گروه A</span>
                    <FieldMetaStrip fieldKey={`${rulaFieldPrefix}actualLoadKg`} />
                  </div>
                  <select
                    disabled={readOnly}
                    value={rulaForceScoreA ?? ''}
                    onChange={e =>
                      setRulaSideField(
                        'rulaForceLoadScore',
                        'rulaForceLoadScoreA',
                        (e.target.value === '' ? null : Number(e.target.value)) as 0 | 1 | 2 | 3 | null
                      )
                    }
                    className="w-full border border-slate-200 rounded-md px-2 py-1.5 bg-slate-50 text-[11px]"
                  >
                    <option value="">محاسبه خودکار از وزن بار زیر...</option>
                    <option value="0">۰ — بار کمتر از ۲ کیلوگرم (متناوب)</option>
                    <option value="1">۱ — بار ۲ تا ۱۰ کیلوگرم (متناوب)</option>
                    <option value="2">۲ — بار ۲ تا ۱۰ کیلوگرم (ایستا/تکراری) یا &gt;۱۰ کیلوگرم متناوب</option>
                    <option value="3">۳ — بار بیش از ۱۰ کیلوگرم (ایستا/تکراری) یا نیروی ضربه‌ای</option>
                  </select>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      disabled={readOnly}
                      placeholder="وزن (kg)"
                      value={rulaLoadKgA ?? ''}
                      onChange={e =>
                        setRulaSideField('actualLoadKg', 'actualLoadKg', e.target.value === '' ? null : Number(e.target.value))
                      }
                      className="border border-slate-200 rounded-md px-2 py-1 bg-white font-mono"
                    />
                    <select
                      disabled={readOnly}
                      value={rulaForceTypeA || 'intermittent'}
                      onChange={e =>
                        setRulaSideField('forceType', 'forceType', (e.target.value || null) as ErgoMethodInputs['forceType'])
                      }
                      className="border border-slate-200 rounded-md px-1.5 py-1 bg-white text-[11px]"
                    >
                      <option value="intermittent">متناوب</option>
                      <option value="static_or_repetitive">ایستا/تکراری</option>
                      <option value="shock_rapid">ضربه‌ای</option>
                    </select>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 flex flex-col justify-between">
                  <div className="font-bold text-emerald-950">گام ۵ و ۸: جمع امتیاز بازو و مچ (Score C)</div>
                  <div className="font-mono tabular-nums text-xs text-emerald-900 space-y-1 mt-1">
                    <div>جدول A (گام ۵): <strong>{activeRulaCalc?.postureScoreA ?? '—'}</strong></div>
                    <div>+ عضله ({activeRulaCalc?.muscleA ?? '—'}) + نیرو ({activeRulaCalc?.forceA ?? '—'})</div>
                    <div className="text-base font-bold pt-1 border-t border-emerald-200">
                      Score C = {activeRulaCalc?.scoreC ?? '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION B: Neck, Trunk & Leg Analysis (Steps 9–15) */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-sm">بخش B: تحلیل گردن، تنه و پاها (گام‌های ۹ تا ۱۵)</div>
              <div className="font-mono text-xs tabular-nums">
                Posture B: {liveResult.rulaBreakdown?.groupB.postureScoreB ?? '—'} · Score D:{' '}
                {liveResult.rulaBreakdown?.groupB.scoreD ?? '—'}
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {/* Step 9: Neck */}
              <div id="ergo-step-rula-neck" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="rula_neck"
                    activeValue={inputs.neckCategory}
                    renderControls={() => (
                      <div className="space-y-3">
                        <OptionButtons
                          value={inputs.neckCategory}
                          onChange={val => onUpdateInput('neckCategory', val)}
                          columns="grid-cols-1"
                          options={[
                            { value: '0_10', label: 'خمش ۰ تا ۱۰ درجه', scoreLabel: '+1' },
                            { value: '10_20', label: 'خمش ۱۰ تا ۲۰ درجه', scoreLabel: '+2' },
                            { value: 'gt_20', label: 'خمش بیش از ۲۰ درجه', scoreLabel: '+3' },
                            { value: 'extension', label: 'اکستنشن (خم به عقب)', scoreLabel: '+4' }
                          ]}
                        />
                        <div className="space-y-1.5 text-xs pt-1 border-t border-slate-200">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={Boolean(inputs.neckTwisted)}
                              onChange={e => onUpdateInput('neckTwisted', e.target.checked)}
                              className="accent-emerald-700"
                            />
                            <span>گردن چرخیده است (+۱)</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={Boolean(inputs.neckSideBent)}
                              onChange={e => onUpdateInput('neckSideBent', e.target.checked)}
                              className="accent-emerald-700"
                            />
                            <span>گردن به پهلو خم شده است (+۱)</span>
                          </label>
                        </div>
                      </div>
                    )}
                  />
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۹ و ۹a: وضعیت گردن (Neck) — امتیاز مرحله:{' '}
                      <span className="font-mono text-emerald-800">{liveResult.rulaBreakdown?.groupB.neck ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey="neckCategory" />
                  </div>

                  <OptionButtons
                    value={inputs.neckCategory}
                    onChange={val => onUpdateInput('neckCategory', val)}
                    options={[
                      { value: '0_10', label: 'خمش ۰ تا ۱۰ درجه', scoreLabel: '+1' },
                      { value: '10_20', label: 'خمش ۱۰ تا ۲۰ درجه', scoreLabel: '+2' },
                      { value: 'gt_20', label: 'خمش بیش از ۲۰ درجه', scoreLabel: '+3' },
                      { value: 'extension', label: 'اکستنشن (عقب)', scoreLabel: '+4' }
                    ]}
                  />

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-slate-600">زاویه گردن (°):</label>
                      <input
                        type="number"
                        disabled={readOnly}
                        placeholder="مثلاً 18"
                        value={inputs.neckFlexionDeg ?? ''}
                        onChange={e => {
                          const v = e.target.value === '' ? null : Number(e.target.value);
                          onUpdateInput('neckFlexionDeg', v);
                          if (v !== null && !Number.isNaN(v)) onUpdateInput('neckCategory', mapNeckAngle(v));
                        }}
                        className="w-24 border border-slate-200 rounded-md px-2 py-1 bg-slate-50 font-mono"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={Boolean(inputs.neckTwisted || inputs.neckTwistedOrSideBent)}
                        onChange={e => {
                          onUpdateInput('neckTwisted', e.target.checked);
                          if (!e.target.checked) onUpdateInput('neckTwistedOrSideBent', false);
                        }}
                        className="accent-emerald-700"
                      />
                      <span>چرخش گردن (+۱)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={Boolean(inputs.neckSideBent)}
                        onChange={e => onUpdateInput('neckSideBent', e.target.checked)}
                        className="accent-emerald-700"
                      />
                      <span>خمش جانبی گردن (+۱)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Step 10: Trunk */}
              <div id="ergo-step-rula-trunk" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="rula_trunk"
                    activeValue={inputs.trunkCategory}
                    renderControls={() => (
                      <div className="space-y-3">
                        <OptionButtons
                          value={inputs.trunkCategory}
                          onChange={val => onUpdateInput('trunkCategory', val)}
                          columns="grid-cols-1"
                          options={[
                            { value: 'upright', label: 'نشسته با تکیه‌گاه مناسب یا ایستاده صاف (۰°)', scoreLabel: '+1' },
                            { value: '0_20', label: 'خمش تنه ۰ تا ۲۰ درجه', scoreLabel: '+2' },
                            { value: '20_60', label: 'خمش تنه ۲۰ تا ۶۰ درجه', scoreLabel: '+3' },
                            { value: 'gt_60', label: 'خمش بیش از ۶۰ درجه', scoreLabel: '+4' },
                            { value: 'extension', label: 'اکستنشن (خم به عقب)', scoreLabel: '+2' }
                          ]}
                        />
                        <div className="space-y-1.5 text-xs pt-1 border-t border-slate-200">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={Boolean(inputs.trunkTwisted)}
                              onChange={e => onUpdateInput('trunkTwisted', e.target.checked)}
                              className="accent-emerald-700"
                            />
                            <span>تنه چرخیده است (+۱)</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={Boolean(inputs.trunkSideBent)}
                              onChange={e => onUpdateInput('trunkSideBent', e.target.checked)}
                              className="accent-emerald-700"
                            />
                            <span>تنه به پهلو خم شده است (+۱)</span>
                          </label>
                        </div>
                      </div>
                    )}
                  />
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۱۰ و ۱۰a: وضعیت تنه (Trunk) — امتیاز مرحله:{' '}
                      <span className="font-mono text-emerald-800">{liveResult.rulaBreakdown?.groupB.trunk ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey="trunkCategory" />
                  </div>

                  <OptionButtons
                    value={inputs.trunkCategory}
                    onChange={val => onUpdateInput('trunkCategory', val)}
                    options={[
                      { value: 'upright', label: 'صاف / نشسته با تکیه‌گاه', scoreLabel: '+1' },
                      { value: '0_20', label: 'خمش ۰ تا ۲۰ درجه', scoreLabel: '+2' },
                      { value: '20_60', label: 'خمش ۲۰ تا ۶۰ درجه', scoreLabel: '+3' },
                      { value: 'gt_60', label: 'خمش بیش از ۶۰ درجه', scoreLabel: '+4' },
                      { value: 'extension', label: 'اکستنشن (عقب)', scoreLabel: '+2' }
                    ]}
                  />

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-slate-600">زاویه تنه (°):</label>
                      <input
                        type="number"
                        disabled={readOnly}
                        placeholder="مثلاً 25"
                        value={inputs.trunkFlexionDeg ?? ''}
                        onChange={e => {
                          const v = e.target.value === '' ? null : Number(e.target.value);
                          onUpdateInput('trunkFlexionDeg', v);
                          if (v !== null && !Number.isNaN(v)) onUpdateInput('trunkCategory', mapTrunkAngle(v));
                        }}
                        className="w-24 border border-slate-200 rounded-md px-2 py-1 bg-slate-50 font-mono"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={Boolean(inputs.trunkTwisted || inputs.trunkTwistedOrSideBent)}
                        onChange={e => {
                          onUpdateInput('trunkTwisted', e.target.checked);
                          if (!e.target.checked) onUpdateInput('trunkTwistedOrSideBent', false);
                        }}
                        className="accent-emerald-700"
                      />
                      <span>چرخش تنه (+۱)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={Boolean(inputs.trunkSideBent)}
                        onChange={e => onUpdateInput('trunkSideBent', e.target.checked)}
                        className="accent-emerald-700"
                      />
                      <span>خمش جانبی تنه (+۱)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Step 11: Legs */}
              <div id="ergo-step-rula-legs" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="rula_legs"
                    activeValue={inputs.legsSupportedRula}
                    renderControls={() => (
                      <OptionButtons
                        value={inputs.legsSupportedRula}
                        onChange={val => onUpdateInput('legsSupportedRula', val)}
                        columns="grid-cols-1"
                        options={[
                          { value: 'supported_balanced', label: 'پاها و کف پا دارای تکیه‌گاه و متعادل', scoreLabel: '+1' },
                          { value: 'unsupported', label: 'پاها نامتعادل یا بدون تکیه‌گاه مناسب', scoreLabel: '+2' }
                        ]}
                      />
                    )}
                  />
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۱۱: وضعیت پاها (Legs) — امتیاز مرحله:{' '}
                      <span className="font-mono text-emerald-800">{liveResult.rulaBreakdown?.groupB.legs ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey="legsSupportedRula" />
                  </div>
                  <OptionButtons
                    value={inputs.legsSupportedRula}
                    onChange={val => onUpdateInput('legsSupportedRula', val)}
                    options={[
                      { value: 'supported_balanced', label: 'پاها و کف پا متعادل و دارای تکیه‌گاه', scoreLabel: '+1' },
                      { value: 'unsupported', label: 'نامتعادل / وزن روی یک پا / بدون تکیه‌گاه', scoreLabel: '+2' }
                    ]}
                  />
                </div>
              </div>

              {/* Steps 12–15: Muscle Use B & Force/Load B -> Score D */}
              <div className="p-4 bg-slate-50/70 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900">گام ۱۳: فعالیت عضلانی گروه B</div>
                  <label className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={Boolean(inputs.rulaMuscleUseB ?? inputs.muscleUseStaticOrRepetitive)}
                      onChange={e => onUpdateInput('rulaMuscleUseB', e.target.checked)}
                      className="accent-emerald-700 mt-0.5"
                    />
                    <span>وضعیت تنه/گردن ایستا (بیش از ۱ دقیقه) یا تکرار ۴ بار/دقیقه یا بیشتر (+۱)</span>
                  </label>
                </div>

                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900">گام ۱۴: امتیاز نیرو / بار گروه B</div>
                  <select
                    disabled={readOnly}
                    value={inputs.rulaForceLoadScoreB ?? ''}
                    onChange={e =>
                      onUpdateInput(
                        'rulaForceLoadScoreB',
                        (e.target.value === '' ? null : Number(e.target.value)) as 0 | 1 | 2 | 3 | null
                      )
                    }
                    className="w-full border border-slate-200 rounded-md px-2 py-1.5 bg-slate-50 text-[11px]"
                  >
                    <option value="">مطابق بار ثبت‌شده گروه A</option>
                    <option value="0">۰ — بار کمتر از ۲ کیلوگرم (متناوب)</option>
                    <option value="1">۱ — بار ۲ تا ۱۰ کیلوگرم (متناوب)</option>
                    <option value="2">۲ — بار ۲ تا ۱۰ کیلوگرم (ایستا/تکراری) یا &gt;۱۰ کیلوگرم متناوب</option>
                    <option value="3">۳ — بار بیش از ۱۰ کیلوگرم (ایستا/تکراری) یا ضربه‌ای</option>
                  </select>
                </div>

                <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 flex flex-col justify-between">
                  <div className="font-bold text-emerald-950">گام ۱۲ و ۱۵: جمع امتیاز تنه و گردن (Score D)</div>
                  <div className="font-mono tabular-nums text-xs text-emerald-900 space-y-1 mt-1">
                    <div>جدول B (گام ۱۲): <strong>{liveResult.rulaBreakdown?.groupB.postureScoreB ?? '—'}</strong></div>
                    <div>
                      + عضله ({liveResult.rulaBreakdown?.groupB.muscleB ?? '—'}) + نیرو (
                      {liveResult.rulaBreakdown?.groupB.forceB ?? '—'})
                    </div>
                    <div className="text-base font-bold pt-1 border-t border-emerald-200">
                      Score D = {liveResult.rulaBreakdown?.groupB.scoreD ?? '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive RULA Tables A, B & C */}
          <ErgoInteractiveTables
            methodCode="RULA"
            inputs={inputs}
            result={liveResult}
            activeRulaSide={activeRulaSide}
            onSelectRulaSide={setActiveRulaSide}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. DEDICATED REBA VISUAL WORKSHEET                                    */}
      {/* ===================================================================== */}
      {isConfigured && draft.methodCode === 'REBA' && (
        <div className="space-y-5">
          {/* Group A: Trunk, Neck, Legs & Load */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <div className="font-bold text-sm">بخش A در REBA: تحلیل تنه، گردن، پاها و بار</div>
              <div className="font-mono text-xs tabular-nums">
                Score A: {liveResult.rebaBreakdown?.scoreA ?? '—'}
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {/* Trunk */}
              <div id="ergo-step-reba-trunk" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="reba_trunk"
                    activeValue={inputs.trunkCategory}
                    renderControls={() => (
                      <OptionButtons
                        value={inputs.trunkCategory}
                        onChange={val => onUpdateInput('trunkCategory', val)}
                        columns="grid-cols-1"
                        options={[
                          { value: 'upright', label: 'عمود / صاف (۰°)', scoreLabel: '+1' },
                          { value: '0_20', label: 'خمش ۰ تا ۲۰ درجه', scoreLabel: '+2' },
                          { value: 'extension', label: 'اکستنشن ۰ تا ۲۰ درجه', scoreLabel: '+2' },
                          { value: '20_60', label: 'خمش ۲۰ تا ۶۰ درجه', scoreLabel: '+3' },
                          { value: 'gt_60', label: 'خمش بیش از ۶۰ درجه', scoreLabel: '+4' }
                        ]}
                      />
                    )}
                  />
                </div>
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۱: وضعیت تنه (Trunk) — امتیاز: <span className="font-mono text-emerald-800">{liveResult.rebaBreakdown?.trunk ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey="trunkCategory" />
                  </div>
                  <OptionButtons
                    value={inputs.trunkCategory}
                    onChange={val => onUpdateInput('trunkCategory', val)}
                    options={[
                      { value: 'upright', label: 'عمود / صاف (۰°)', scoreLabel: '+1' },
                      { value: '0_20', label: 'خمش ۰ تا ۲۰°', scoreLabel: '+2' },
                      { value: 'extension', label: 'اکستنشن (عقب)', scoreLabel: '+2' },
                      { value: '20_60', label: 'خمش ۲۰ تا ۶۰°', scoreLabel: '+3' },
                      { value: 'gt_60', label: 'خمش بیش از ۶۰°', scoreLabel: '+4' }
                    ]}
                  />
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-slate-600">زاویه تنه (°):</label>
                      <input
                        type="number"
                        disabled={readOnly}
                        value={inputs.trunkFlexionDeg ?? ''}
                        onChange={e => {
                          const v = e.target.value === '' ? null : Number(e.target.value);
                          onUpdateInput('trunkFlexionDeg', v);
                          if (v !== null && !Number.isNaN(v)) onUpdateInput('trunkCategory', mapTrunkAngle(v));
                        }}
                        className="w-24 border border-slate-200 rounded-md px-2 py-1 bg-slate-50 font-mono"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={Boolean(inputs.trunkTwistedOrSideBent || inputs.trunkTwisted || inputs.trunkSideBent)}
                        onChange={e => onUpdateInput('trunkTwistedOrSideBent', e.target.checked)}
                        className="accent-emerald-700"
                      />
                      <span>چرخش یا خمش جانبی تنه (+۱)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Neck */}
              <div id="ergo-step-reba-neck" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="reba_neck"
                    activeValue={inputs.neckCategory}
                    renderControls={() => (
                      <OptionButtons
                        value={inputs.neckCategory}
                        onChange={val => onUpdateInput('neckCategory', val)}
                        columns="grid-cols-1"
                        options={[
                          { value: '0_10', label: 'خمش ۰ تا ۱۰ درجه', scoreLabel: '+1' },
                          { value: '10_20', label: 'خمش ۱۰ تا ۲۰ درجه', scoreLabel: '+1' },
                          { value: 'gt_20', label: 'خمش بیش از ۲۰ درجه', scoreLabel: '+2' },
                          { value: 'extension', label: 'اکستنشن (عقب)', scoreLabel: '+2' }
                        ]}
                      />
                    )}
                  />
                </div>
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۲: وضعیت گردن (Neck) — امتیاز: <span className="font-mono text-emerald-800">{liveResult.rebaBreakdown?.neck ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey="neckCategory" />
                  </div>
                  <OptionButtons
                    value={inputs.neckCategory}
                    onChange={val => onUpdateInput('neckCategory', val)}
                    options={[
                      { value: '0_10', label: 'خمش ۰ تا ۱۰°', scoreLabel: '+1' },
                      { value: '10_20', label: 'خمش ۱۰ تا ۲۰°', scoreLabel: '+1' },
                      { value: 'gt_20', label: 'خمش بیش از ۲۰°', scoreLabel: '+2' },
                      { value: 'extension', label: 'اکستنشن (عقب)', scoreLabel: '+2' }
                    ]}
                  />
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-slate-600">زاویه گردن (°):</label>
                      <input
                        type="number"
                        disabled={readOnly}
                        value={inputs.neckFlexionDeg ?? ''}
                        onChange={e => {
                          const v = e.target.value === '' ? null : Number(e.target.value);
                          onUpdateInput('neckFlexionDeg', v);
                          if (v !== null && !Number.isNaN(v)) onUpdateInput('neckCategory', mapNeckAngle(v));
                        }}
                        className="w-24 border border-slate-200 rounded-md px-2 py-1 bg-slate-50 font-mono"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={Boolean(inputs.neckTwistedOrSideBent || inputs.neckTwisted || inputs.neckSideBent)}
                        onChange={e => onUpdateInput('neckTwistedOrSideBent', e.target.checked)}
                        className="accent-emerald-700"
                      />
                      <span>چرخش یا خمش جانبی گردن (+۱)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Legs + Knee Flexion + Load */}
              <div id="ergo-step-reba-legs" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="reba_legs"
                    activeValue={inputs.legsPostureReba}
                    renderControls={() => (
                      <OptionButtons
                        value={inputs.legsPostureReba}
                        onChange={val => onUpdateInput('legsPostureReba', val)}
                        columns="grid-cols-1"
                        options={[
                          { value: 'bilateral_balanced', label: 'ایستاده متعادل دوپا / نشسته', scoreLabel: '+1' },
                          { value: 'unilateral_unstable', label: 'تک‌پا / تکیه‌گاه نامتعادل', scoreLabel: '+2' }
                        ]}
                      />
                    )}
                  />
                </div>
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۳ و ۴: پاها، زانو و وزن بار — امتیاز پاها: <span className="font-mono text-emerald-800">{liveResult.rebaBreakdown?.legs ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey="legsPostureReba" />
                  </div>
                  <OptionButtons
                    value={inputs.legsPostureReba}
                    onChange={val => onUpdateInput('legsPostureReba', val)}
                    options={[
                      { value: 'bilateral_balanced', label: 'ایستاده متعادل دوپا / نشسته', scoreLabel: '+1' },
                      { value: 'unilateral_unstable', label: 'تک‌پا / تکیه‌گاه نامتعادل', scoreLabel: '+2' }
                    ]}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">خمش زانو</label>
                      <select
                        disabled={readOnly}
                        value={inputs.kneeFlexionReba || 'lt_30'}
                        onChange={e => onUpdateInput('kneeFlexionReba', e.target.value as ErgoMethodInputs['kneeFlexionReba'])}
                        className="w-full border border-slate-200 rounded-md px-2 py-1.5 bg-slate-50"
                      >
                        <option value="lt_30">&lt; ۳۰° (۰)</option>
                        <option value="30_60">۳۰ تا ۶۰° (+۱)</option>
                        <option value="gt_60">&gt; ۶۰° (+۲)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">وزن بار (kg) *</label>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        disabled={readOnly}
                        value={inputs.actualLoadKg ?? ''}
                        onChange={e => onUpdateInput('actualLoadKg', e.target.value === '' ? null : Number(e.target.value))}
                        className="w-full border border-slate-200 rounded-md px-2 py-1.5 bg-slate-50 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">نوع نیرو</label>
                      <select
                        disabled={readOnly}
                        value={inputs.forceType || 'intermittent'}
                        onChange={e => onUpdateInput('forceType', e.target.value as ErgoMethodInputs['forceType'])}
                        className="w-full border border-slate-200 rounded-md px-2 py-1.5 bg-slate-50"
                      >
                        <option value="intermittent">متناوب</option>
                        <option value="static_or_repetitive">ایستا/تکراری</option>
                        <option value="shock_rapid">ضربه‌ای / ناگهانی (+۱)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Group B: Upper Arm, Lower Arm, Wrist, Coupling & Activity */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <div className="font-bold text-sm">بخش B در REBA: اندام فوقانی، کیفیت چنگش و فعالیت</div>
              <div className="font-mono text-xs tabular-nums">
                Score B: {liveResult.rebaBreakdown?.scoreB ?? '—'} · Final: {liveResult.rebaBreakdown?.finalScore ?? '—'}
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {/* Upper Arm */}
              <div id="ergo-step-reba-upper-arm" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="reba_upper_arm"
                    activeValue={inputs.upperArmCategory}
                    renderControls={() => (
                      <OptionButtons
                        value={inputs.upperArmCategory}
                        onChange={val => onUpdateInput('upperArmCategory', val)}
                        columns="grid-cols-1"
                        options={[
                          { value: 'neg20_20', label: '۲۰- تا ۲۰+ درجه', scoreLabel: '+1' },
                          { value: 'ext_gt20', label: 'اکستنشن > ۲۰°', scoreLabel: '+2' },
                          { value: '20_45', label: 'خمش ۲۰ تا ۴۵°', scoreLabel: '+2' },
                          { value: '45_90', label: 'خمش ۴۵ تا ۹۰°', scoreLabel: '+3' },
                          { value: 'gt_90', label: 'خمش > ۹۰°', scoreLabel: '+4' }
                        ]}
                      />
                    )}
                  />
                </div>
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۷: بازو (Upper Arm) — امتیاز: <span className="font-mono text-emerald-800">{liveResult.rebaBreakdown?.upperArm ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey="upperArmCategory" />
                  </div>
                  <OptionButtons
                    value={inputs.upperArmCategory}
                    onChange={val => onUpdateInput('upperArmCategory', val)}
                    options={[
                      { value: 'neg20_20', label: '۲۰- تا ۲۰+ درجه', scoreLabel: '+1' },
                      { value: 'ext_gt20', label: 'اکستنشن > ۲۰°', scoreLabel: '+2' },
                      { value: '20_45', label: 'خمش ۲۰ تا ۴۵°', scoreLabel: '+2' },
                      { value: '45_90', label: 'خمش ۴۵ تا ۹۰°', scoreLabel: '+3' },
                      { value: 'gt_90', label: 'خمش > ۹۰°', scoreLabel: '+4' }
                    ]}
                  />
                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-700">
                    <label className="inline-flex items-center gap-1">
                      <input type="checkbox" disabled={readOnly} checked={Boolean(inputs.shoulderRaised)} onChange={e => onUpdateInput('shoulderRaised', e.target.checked)} className="accent-emerald-700" />
                      <span>بالا رفتن شانه (+۱)</span>
                    </label>
                    <label className="inline-flex items-center gap-1">
                      <input type="checkbox" disabled={readOnly} checked={Boolean(inputs.upperArmAbducted)} onChange={e => onUpdateInput('upperArmAbducted', e.target.checked)} className="accent-emerald-700" />
                      <span>دورشدگی بازو (+۱)</span>
                    </label>
                    <label className="inline-flex items-center gap-1">
                      <input type="checkbox" disabled={readOnly} checked={Boolean(inputs.armSupported)} onChange={e => onUpdateInput('armSupported', e.target.checked)} className="accent-emerald-700" />
                      <span>تکیه‌گاه بازو (-۱)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Lower Arm */}
              <div id="ergo-step-reba-lower-arm" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="reba_lower_arm"
                    activeValue={inputs.lowerArmCategory}
                    renderControls={() => (
                      <OptionButtons
                        value={inputs.lowerArmCategory}
                        onChange={val => onUpdateInput('lowerArmCategory', val)}
                        columns="grid-cols-1"
                        options={[
                          { value: '60_100', label: 'خمش ۶۰ تا ۱۰۰ درجه', scoreLabel: '+1' },
                          { value: 'lt60_or_gt100', label: '< ۶۰° یا > ۱۰۰°', scoreLabel: '+2' }
                        ]}
                      />
                    )}
                  />
                </div>
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۸: ساعد (Lower Arm) — امتیاز: <span className="font-mono text-emerald-800">{liveResult.rebaBreakdown?.lowerArm ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey="lowerArmCategory" />
                  </div>
                  <OptionButtons
                    value={inputs.lowerArmCategory}
                    onChange={val => onUpdateInput('lowerArmCategory', val)}
                    options={[
                      { value: '60_100', label: 'خمش ۶۰ تا ۱۰۰ درجه', scoreLabel: '+1' },
                      { value: 'lt60_or_gt100', label: 'کمتر از ۶۰° یا بیشتر از ۱۰۰°', scoreLabel: '+2' }
                    ]}
                  />
                </div>
              </div>

              {/* Wrist */}
              <div id="ergo-step-reba-wrist" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5">
                  <ErgoDiagramCardWithZoom
                    diagramId="reba_wrist"
                    activeValue={inputs.wristCategory}
                    renderControls={() => (
                      <OptionButtons
                        value={inputs.wristCategory}
                        onChange={val => onUpdateInput('wristCategory', val)}
                        columns="grid-cols-1"
                        options={[
                          { value: 'neutral', label: 'خنثی (۰°)', scoreLabel: '+1' },
                          { value: '0_15', label: 'خمش/اکستنشن ۰ تا ۱۵°', scoreLabel: '+1' },
                          { value: 'gt_15', label: 'بیش از ۱۵°', scoreLabel: '+2' }
                        ]}
                      />
                    )}
                  />
                </div>
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      گام ۹: مچ دست (Wrist) — امتیاز: <span className="font-mono text-emerald-800">{liveResult.rebaBreakdown?.wrist ?? '—'}</span>
                    </div>
                    <FieldMetaStrip fieldKey="wristCategory" />
                  </div>
                  <OptionButtons
                    value={inputs.wristCategory}
                    onChange={val => onUpdateInput('wristCategory', val)}
                    columns="grid-cols-1 sm:grid-cols-3"
                    options={[
                      { value: 'neutral', label: 'خنثی (۰°)', scoreLabel: '+1' },
                      { value: '0_15', label: '۰° تا ۱۵°', scoreLabel: '+1' },
                      { value: 'gt_15', label: 'بیش از ۱۵°', scoreLabel: '+2' }
                    ]}
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={Boolean(inputs.wristDeviatedOrTwisted)}
                      onChange={e => onUpdateInput('wristDeviatedOrTwisted', e.target.checked)}
                      className="accent-emerald-700"
                    />
                    <span>انحراف جانبی یا چرخش مچ (+۱)</span>
                  </label>
                </div>
              </div>

              {/* Coupling & Activity */}
              <div className="p-4 bg-slate-50/70 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">گام ۱۱: کیفیت چنگش بار (Coupling) *</span>
                    <FieldMetaStrip fieldKey="couplingQuality" />
                  </div>
                  <OptionButtons
                    value={inputs.couplingQuality}
                    onChange={val => onUpdateInput('couplingQuality', val)}
                    options={[
                      { value: 'good', label: 'خوب (دستگیره ایمن)', scoreLabel: '+0' },
                      { value: 'fair', label: 'متوسط (قابل قبول)', scoreLabel: '+1' },
                      { value: 'poor', label: 'ضعیف (بدون دستگیره)', scoreLabel: '+2' },
                      { value: 'unacceptable', label: 'غیرقابل قبول / لغزنده', scoreLabel: '+3' }
                    ]}
                  />
                </div>
                <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900">گام ۱۳: امتیاز فعالیت (Activity Score)</div>
                  <div className="space-y-2 text-[11px] text-slate-700">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" disabled={readOnly} checked={Boolean(inputs.rebaStaticOver1Min)} onChange={e => onUpdateInput('rebaStaticOver1Min', e.target.checked)} className="accent-emerald-700" />
                      <span>یک یا چند عضو بدن بیش از ۱ دقیقه ایستا نگه داشته شود (+۱)</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" disabled={readOnly} checked={Boolean(inputs.rebaRepetitiveOver4PerMin)} onChange={e => onUpdateInput('rebaRepetitiveOver4PerMin', e.target.checked)} className="accent-emerald-700" />
                      <span>حرکات تکراری دامنه کوتاه بیش از ۴ بار در دقیقه (+۱)</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" disabled={readOnly} checked={Boolean(inputs.rebaRapidPostureChange)} onChange={e => onUpdateInput('rebaRapidPostureChange', e.target.checked)} className="accent-emerald-700" />
                      <span>تغییر سریع و زیاد وضعیت بدن یا ناپایداری پایه (+۱)</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <ErgoInteractiveTables methodCode="REBA" inputs={inputs} result={liveResult} />
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. DEDICATED WERA VISUAL WORKSHEET (9 Physical Risk Items)            */}
      {/* ===================================================================== */}
      {isConfigured && draft.methodCode === 'WERA' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {[
              {
                diagramId: 'wera_shoulder' as const,
                title: 'آیتم ۱: شانه (Shoulder)',
                k1: 'weraShoulderPosture' as const,
                l1: 'سطح پوسچر شانه',
                o1: ['۱ — کم (بازو کنار بدن)', '۲ — متوسط (تا سطح سینه/شانه)', '۳ — زیاد (بالای شانه)'],
                k2: 'weraShoulderRepetition' as const,
                l2: 'تکرار حرکت شانه',
                o2: ['۱ — کم (گهگاهی)', '۲ — متوسط (با وقفه کوتاه)', '۳ — زیاد (تکراری مداوم)']
              },
              {
                diagramId: 'wera_wrist' as const,
                title: 'آیتم ۲: مچ دست (Wrist)',
                k1: 'weraWristPosture' as const,
                l1: 'سطح پوسچر مچ',
                o1: ['۱ — کم (خنثی)', '۲ — متوسط (خمش/انحراف متوسط)', '۳ — زیاد (خمش شدید + چرخش)'],
                k2: 'weraWristRepetition' as const,
                l2: 'تکرار حرکت مچ',
                o2: ['۱ — کم (<۱۰ بار/دقیقه)', '۲ — متوسط (۱۰-۲۰ بار/دقیقه)', '۳ — زیاد (>۲۰ بار/دقیقه)']
              },
              {
                diagramId: 'wera_back' as const,
                title: 'آیتم ۳: کمر و تنه (Back)',
                k1: 'weraBackPosture' as const,
                l1: 'سطح پوسچر کمر',
                o1: ['۱ — کم (تنه صاف ۰-۲۰°)', '۲ — متوسط (خمش ۲۰-۶۰°)', '۳ — زیاد (>۶۰° یا چرخش)'],
                k2: 'weraBackRepetition' as const,
                l2: 'تکرار حرکت کمر',
                o2: ['۱ — کم (<۳ بار/دقیقه)', '۲ — متوسط (۳-۱۲ بار/دقیقه)', '۳ — زیاد (>۱۲ بار/دقیقه)']
              },
              {
                diagramId: 'wera_neck' as const,
                title: 'آیتم ۴: گردن (Neck)',
                k1: 'weraNeckPosture' as const,
                l1: 'سطح پوسچر گردن',
                o1: ['۱ — کم (۰-۲۰° خنثی)', '۲ — متوسط (خمش >۲۰°)', '۳ — زیاد (شدید/چرخش/اکستنشن)'],
                k2: 'weraNeckRepetition' as const,
                l2: 'تکرار / حفظ وضعیت گردن',
                o2: ['۱ — کم (گهگاهی)', '۲ — متوسط (حفظ موقت)', '۳ — زیاد (مداوم/طولانی)']
              },
              {
                diagramId: 'wera_leg' as const,
                title: 'آیتم ۵: پاها (Leg)',
                k1: 'weraLegPosture' as const,
                l1: 'سطح پوسچر پاها',
                o1: ['۱ — کم (نشسته/ایستاده متعادل)', '۲ — متوسط (فضای محدود/ایستادن طولانی)', '۳ — زیاد (چمباتمه/زانوزده)'],
                k2: 'weraLegDuration' as const,
                l2: 'مدت حفظ وضعیت پاها',
                o2: ['۱ — کم (کوتاه)', '۲ — متوسط (بخشی از شیفت)', '۳ — زیاد (پیوسته بدون تغییر)']
              },
              {
                diagramId: 'wera_force' as const,
                title: 'آیتم ۶: نیروی اعمالی (Forceful)',
                k1: 'weraForceLoad' as const,
                l1: 'طبقه وزن بار / نیرو',
                o1: ['۱ — کم (<۵ kg)', '۲ — متوسط (۵ تا ۱۰ kg)', '۳ — زیاد (>۱۰ kg)'],
                k2: 'weraForcePosture' as const,
                l2: 'پوسچر کمر هنگام نیرو',
                o2: ['۱ — کم (تنه صاف)', '۲ — متوسط (خمش متوسط)', '۳ — زیاد (خمش شدید/چرخش)']
              },
              {
                diagramId: 'wera_vibration' as const,
                title: 'آیتم ۷: ارتعاش ابزار (Vibration)',
                k1: 'weraVibrationDuration' as const,
                l1: 'مدت کار با ابزار مرتعش',
                o1: ['۱ — کم (۰ ساعت)', '۲ — متوسط (۱ تا ۴ ساعت)', '۳ — زیاد (>۴ ساعت)'],
                k2: 'weraVibrationPosture' as const,
                l2: 'پوسچر حین ارتعاش',
                o2: ['۱ — کم (خنثی)', '۲ — متوسط (انحراف متوسط)', '۳ — زیاد (نامناسب + چنگش محکم)']
              },
              {
                diagramId: 'wera_contact' as const,
                title: 'آیتم ۸: فشار تماسی (Contact Stress)',
                k1: 'weraContactStressLevel' as const,
                l1: 'شدت فشار تماسی',
                o1: ['۱ — کم (دسته ارگونومیک)', '۲ — متوسط (دسته سخت/دستکش نامناسب)', '۳ — زیاد (لبه تیز/فشار مستقیم)'],
                k2: 'weraContactStressPosture' as const,
                l2: 'پوسچر حین تماس',
                o2: ['۱ — کم (خنثی/گذرا)', '۲ — متوسط (مکرر)', '۳ — زیاد (مداوم در وضعیت نامناسب)']
              }
            ].map(item => {
              const v1 = inputs[item.k1];
              const v2 = inputs[item.k2];
              const itemScore = v1 && v2 ? WERA_MATRIX_3X3[v1 - 1][v2 - 1] : null;
              return (
                <div key={item.title} id={`ergo-step-${item.diagramId}`} className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-4">
                    <ErgoDiagramCardWithZoom
                      diagramId={item.diagramId}
                      activeValue={v1}
                      renderControls={() => (
                        <div className="space-y-3">
                          <div>
                            <div className="text-[11px] font-bold text-slate-700 mb-1">{item.l1}</div>
                            <OptionButtons
                              value={v1}
                              onChange={val => onUpdateInput(item.k1, val)}
                              columns="grid-cols-1"
                              options={[
                                { value: 1 as const, label: item.o1[0] },
                                { value: 2 as const, label: item.o1[1] },
                                { value: 3 as const, label: item.o1[2] }
                              ]}
                            />
                          </div>
                          <div>
                            <div className="text-[11px] font-bold text-slate-700 mb-1">{item.l2}</div>
                            <OptionButtons
                              value={v2}
                              onChange={val => onUpdateInput(item.k2, val)}
                              columns="grid-cols-1"
                              options={[
                                { value: 1 as const, label: item.o2[0] },
                                { value: 2 as const, label: item.o2[1] },
                                { value: 3 as const, label: item.o2[2] }
                              ]}
                            />
                          </div>
                        </div>
                      )}
                    />
                  </div>
                  <div className="lg:col-span-8 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-slate-900">
                        {item.title} — امتیاز ماتریس:{' '}
                        <span className="font-mono text-emerald-800">{itemScore !== null ? `${itemScore} / 6` : '—'}</span>
                      </div>
                      <FieldMetaStrip fieldKey={item.k1} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold text-slate-600">{item.l1}</div>
                        <OptionButtons
                          value={v1}
                          onChange={val => onUpdateInput(item.k1, val)}
                          columns="grid-cols-1"
                          options={[
                            { value: 1 as const, label: item.o1[0] },
                            { value: 2 as const, label: item.o1[1] },
                            { value: 3 as const, label: item.o1[2] }
                          ]}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold text-slate-600">{item.l2}</div>
                        <OptionButtons
                          value={v2}
                          onChange={val => onUpdateInput(item.k2, val)}
                          columns="grid-cols-1"
                          options={[
                            { value: 1 as const, label: item.o2[0] },
                            { value: 2 as const, label: item.o2[1] },
                            { value: 3 as const, label: item.o2[2] }
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Item 9: Task Duration */}
            <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-4">
                <ErgoDiagramCardWithZoom
                  diagramId="wera_duration"
                  activeValue={inputs.weraTaskDurationScore}
                  renderControls={() => (
                    <OptionButtons
                      value={inputs.weraTaskDurationScore}
                      onChange={val => onUpdateInput('weraTaskDurationScore', val)}
                      columns="grid-cols-1"
                      options={[
                        { value: 2 as const, label: 'کمتر از ۲ ساعت در روز', scoreLabel: '2' },
                        { value: 4 as const, label: '۲ تا ۴ ساعت در روز', scoreLabel: '4' },
                        { value: 6 as const, label: 'بیشتر از ۴ ساعت در روز', scoreLabel: '6' }
                      ]}
                    />
                  )}
                />
              </div>
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-slate-900">
                    آیتم ۹: مدت کل انجام وظیفه در روز (Task Duration) — امتیاز:{' '}
                    <span className="font-mono text-emerald-800">{inputs.weraTaskDurationScore ?? '—'} / 6</span>
                  </div>
                  <FieldMetaStrip fieldKey="weraTaskDurationScore" />
                </div>
                <OptionButtons
                  value={inputs.weraTaskDurationScore}
                  onChange={val => onUpdateInput('weraTaskDurationScore', val)}
                  columns="grid-cols-1 sm:grid-cols-3"
                  options={[
                    { value: 2 as const, label: 'کمتر از ۲ ساعت/روز', scoreLabel: '2' },
                    { value: 4 as const, label: '۲ تا ۴ ساعت/روز', scoreLabel: '4' },
                    { value: 6 as const, label: 'بیشتر از ۴ ساعت/روز', scoreLabel: '6' }
                  ]}
                />
              </div>
            </div>
          </div>

          <ErgoInteractiveTables methodCode="WERA" inputs={inputs} result={liveResult} />
        </div>
      )}

      {/* ===================================================================== */}
      {/* 4. DEDICATED OWAS VISUAL WORKSHEET (4-Digit Posture Coding)           */}
      {/* ===================================================================== */}
      {isConfigured && draft.methodCode === 'OWAS' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {/* Step 1: Back */}
            <div id="ergo-step-owas-back" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5">
                <ErgoDiagramCardWithZoom
                  diagramId="owas_back"
                  activeValue={inputs.owasBackCode}
                  renderControls={() => (
                    <OptionButtons
                      value={inputs.owasBackCode}
                      onChange={val => onUpdateInput('owasBackCode', val)}
                      columns="grid-cols-1"
                      options={[
                        { value: 1 as const, label: '۱ — کمر صاف', scoreLabel: '1' },
                        { value: 2 as const, label: '۲ — کمر خمیده به جلو یا عقب (>۲۰°)', scoreLabel: '2' },
                        { value: 3 as const, label: '۳ — کمر چرخیده یا خمیده به پهلو', scoreLabel: '3' },
                        { value: 4 as const, label: '۴ — کمر همزمان خمیده و چرخیده', scoreLabel: '4' }
                      ]}
                    />
                  )}
                />
              </div>
              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-slate-900">گام ۱: وضعیت کمر و تنه (رقم اول کد OWAS)</div>
                  <FieldMetaStrip fieldKey="owasBackCode" />
                </div>
                <OptionButtons
                  value={inputs.owasBackCode}
                  onChange={val => onUpdateInput('owasBackCode', val)}
                  options={[
                    { value: 1 as const, label: '۱ — کمر صاف', scoreLabel: '1' },
                    { value: 2 as const, label: '۲ — خمیده به جلو/عقب (>۲۰°)', scoreLabel: '2' },
                    { value: 3 as const, label: '۳ — چرخیده یا خمیده به پهلو', scoreLabel: '3' },
                    { value: 4 as const, label: '۴ — همزمان خمیده و چرخیده', scoreLabel: '4' }
                  ]}
                />
              </div>
            </div>

            {/* Step 2: Arms */}
            <div id="ergo-step-owas-arms" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5">
                <ErgoDiagramCardWithZoom
                  diagramId="owas_arms"
                  activeValue={inputs.owasArmsCode}
                  renderControls={() => (
                    <OptionButtons
                      value={inputs.owasArmsCode}
                      onChange={val => onUpdateInput('owasArmsCode', val)}
                      columns="grid-cols-1"
                      options={[
                        { value: 1 as const, label: '۱ — هر دو بازو پایین‌تر از شانه', scoreLabel: '1' },
                        { value: 2 as const, label: '۲ — یک بازو در سطح یا بالای شانه', scoreLabel: '2' },
                        { value: 3 as const, label: '۳ — هر دو بازو در سطح یا بالای شانه', scoreLabel: '3' }
                      ]}
                    />
                  )}
                />
              </div>
              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-slate-900">گام ۲: وضعیت بازوها (رقم دوم کد OWAS)</div>
                  <FieldMetaStrip fieldKey="owasArmsCode" />
                </div>
                <OptionButtons
                  value={inputs.owasArmsCode}
                  onChange={val => onUpdateInput('owasArmsCode', val)}
                  columns="grid-cols-1 sm:grid-cols-3"
                  options={[
                    { value: 1 as const, label: '۱ — هر دو زیر شانه', scoreLabel: '1' },
                    { value: 2 as const, label: '۲ — یک بازو بالای شانه', scoreLabel: '2' },
                    { value: 3 as const, label: '۳ — هر دو بالای شانه', scoreLabel: '3' }
                  ]}
                />
              </div>
            </div>

            {/* Step 3: Legs */}
            <div id="ergo-step-owas-legs" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5">
                <ErgoDiagramCardWithZoom
                  diagramId="owas_legs"
                  activeValue={inputs.owasLegsCode}
                  renderControls={() => (
                    <OptionButtons
                      value={inputs.owasLegsCode}
                      onChange={val => onUpdateInput('owasLegsCode', val)}
                      columns="grid-cols-1"
                      options={[
                        { value: 1 as const, label: '۱ — نشسته', scoreLabel: '1' },
                        { value: 2 as const, label: '۲ — ایستاده با دو پای صاف', scoreLabel: '2' },
                        { value: 3 as const, label: '۳ — ایستاده روی یک پای صاف', scoreLabel: '3' },
                        { value: 4 as const, label: '۴ — ایستاده/چمباتمه با هر دو زانو خم', scoreLabel: '4' },
                        { value: 5 as const, label: '۵ — ایستاده/چمباتمه روی یک زانوی خم', scoreLabel: '5' },
                        { value: 6 as const, label: '۶ — زانو زده روی یک یا دو زانو', scoreLabel: '6' },
                        { value: 7 as const, label: '۷ — در حال راه رفتن یا جابه‌جایی', scoreLabel: '7' }
                      ]}
                    />
                  )}
                />
              </div>
              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-slate-900">گام ۳: وضعیت پاها (رقم سوم کد OWAS)</div>
                  <FieldMetaStrip fieldKey="owasLegsCode" />
                </div>
                <OptionButtons
                  value={inputs.owasLegsCode}
                  onChange={val => onUpdateInput('owasLegsCode', val)}
                  options={[
                    { value: 1 as const, label: '۱ — نشسته', scoreLabel: '1' },
                    { value: 2 as const, label: '۲ — ایستاده دو پای صاف', scoreLabel: '2' },
                    { value: 3 as const, label: '۳ — ایستاده تک‌پا', scoreLabel: '3' },
                    { value: 4 as const, label: '۴ — دو زانوی خم / چمباتمه', scoreLabel: '4' },
                    { value: 5 as const, label: '۵ — یک زانوی خم', scoreLabel: '5' },
                    { value: 6 as const, label: '۶ — زانو زده', scoreLabel: '6' },
                    { value: 7 as const, label: '۷ — راه رفتن / جابه‌جایی', scoreLabel: '7' }
                  ]}
                />
              </div>
            </div>

            {/* Step 4: Load */}
            <div id="ergo-step-owas-load" className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5">
                <ErgoDiagramCardWithZoom
                  diagramId="owas_load"
                  activeValue={inputs.owasLoadCode}
                  renderControls={() => (
                    <OptionButtons
                      value={inputs.owasLoadCode}
                      onChange={val => onUpdateInput('owasLoadCode', val)}
                      columns="grid-cols-1"
                      options={[
                        { value: 1 as const, label: '۱ — بار کمتر از ۱۰ کیلوگرم', scoreLabel: '1' },
                        { value: 2 as const, label: '۲ — بار ۱۰ تا ۲۰ کیلوگرم', scoreLabel: '2' },
                        { value: 3 as const, label: '۳ — بار بیشتر از ۲۰ کیلوگرم', scoreLabel: '3' }
                      ]}
                    />
                  )}
                />
              </div>
              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-slate-900">گام ۴: طبقه وزن بار / نیرو (رقم چهارم کد OWAS)</div>
                  <FieldMetaStrip fieldKey="owasLoadCode" />
                </div>
                <OptionButtons
                  value={inputs.owasLoadCode}
                  onChange={val => onUpdateInput('owasLoadCode', val)}
                  columns="grid-cols-1 sm:grid-cols-3"
                  options={[
                    { value: 1 as const, label: 'کمتر از ۱۰ کیلوگرم', scoreLabel: '1' },
                    { value: 2 as const, label: '۱۰ تا ۲۰ کیلوگرم', scoreLabel: '2' },
                    { value: 3 as const, label: 'بیشتر از ۲۰ کیلوگرم', scoreLabel: '3' }
                  ]}
                />
              </div>
            </div>
          </div>

          <ErgoInteractiveTables methodCode="OWAS" inputs={inputs} result={liveResult} />
        </div>
      )}

      {/* ===================================================================== */}
      {/* 5. DEDICATED REVISED NIOSH LIFTING WORKSHEET                          */}
      {/* ===================================================================== */}
      {isConfigured && draft.methodCode === 'NIOSH' && (
        <div id="ergo-step-niosh" className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            {/* Applicability Guard */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={inputs.nioshTwoHandedStable !== false}
                onChange={e => onUpdateInput('nioshTwoHandedStable', e.target.checked)}
                className="accent-emerald-700 mt-0.5"
              />
              <span className="font-semibold text-slate-800 leading-relaxed">
                تأیید پیش‌شرط علمی کاربرد معادله NIOSH: بلند کردن بار به‌صورت دو‌دستی، در وضعیت ایستاده، با اصطکاک و تکیه‌گاه پایدار و سرعت متعارف انجام می‌شود.
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5">
                <ErgoDiagramCardWithZoom diagramId="niosh_geometry" />
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { key: 'actualLoadKg' as const, label: 'وزن واقعی بار L (kg) *', hint: 'اندازه‌گیری با ترازو (حدس زده نشود)' },
                  { key: 'nioshHorizontalCm' as const, label: 'فاصله افقی H (cm: 25–63) *', hint: 'میانه قوزک پا تا دست‌ها' },
                  { key: 'nioshVerticalOriginCm' as const, label: 'ارتفاع شروع V (cm: 0–175) *', hint: 'ارتفاع دست‌ها از کف در مبدأ' },
                  { key: 'nioshVerticalDestCm' as const, label: 'ارتفاع پایان (cm)', hint: 'ارتفاع دست‌ها در مقصد' },
                  { key: 'nioshVerticalTravelCm' as const, label: 'مسافت جابه‌جایی عمودی D (cm) *', hint: 'اختلاف ارتفاع شروع و پایان' },
                  { key: 'nioshAsymmetryDeg' as const, label: 'زاویه عدم تقارن A (°: 0–135) *', hint: 'زاویه چرخش تنه' },
                  { key: 'nioshFrequencyPerMin' as const, label: 'تواتر بلند کردن F (بار/دقیقه) *', hint: '0.2 تا 15 بار در دقیقه' }
                ].map(f => (
                  <div key={f.key} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <label className="font-semibold text-slate-800">{f.label}</label>
                      <FieldMetaStrip fieldKey={f.key} />
                    </div>
                    <input
                      type="number"
                      step={0.1}
                      disabled={readOnly}
                      value={inputs[f.key] ?? ''}
                      onChange={e => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        onUpdateInput(f.key, val);
                        // Auto-calc D if both origin & dest are entered
                        if (
                          (f.key === 'nioshVerticalOriginCm' || f.key === 'nioshVerticalDestCm') &&
                          val !== null
                        ) {
                          const orig = f.key === 'nioshVerticalOriginCm' ? val : inputs.nioshVerticalOriginCm;
                          const dest = f.key === 'nioshVerticalDestCm' ? val : inputs.nioshVerticalDestCm;
                          if (typeof orig === 'number' && typeof dest === 'number') {
                            onUpdateInput('nioshVerticalTravelCm', Math.abs(dest - orig));
                          }
                        }
                      }}
                      className="w-full border border-slate-200 rounded-md px-2.5 py-1.5 bg-white font-mono"
                    />
                    <div className="text-[10px] text-slate-500">{f.hint}</div>
                  </div>
                ))}

                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <label className="font-semibold text-slate-800">طبقه مدت مواجهه NIOSH *</label>
                    <FieldMetaStrip fieldKey="nioshDurationCategory" />
                  </div>
                  <select
                    disabled={readOnly}
                    value={inputs.nioshDurationCategory || ''}
                    onChange={e =>
                      onUpdateInput('nioshDurationCategory', (e.target.value || null) as ErgoMethodInputs['nioshDurationCategory'])
                    }
                    className="w-full border border-slate-200 rounded-md px-2 py-1.5 bg-white"
                  >
                    <option value="">انتخاب مدت...</option>
                    <option value="short_le_1h">کوتاه (≤ ۱ ساعت در شیفت)</option>
                    <option value="moderate_1_2h">متوسط (۱ تا ۲ ساعت)</option>
                    <option value="long_2_8h">طولانی (۲ تا ۸ ساعت)</option>
                  </select>
                </div>

                <div className="sm:col-span-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <label className="font-semibold text-slate-800">کیفیت گرفتن بار (CM) *</label>
                    <FieldMetaStrip fieldKey="couplingQuality" />
                  </div>
                  <OptionButtons
                    value={inputs.couplingQuality}
                    onChange={val => onUpdateInput('couplingQuality', val)}
                    columns="grid-cols-1 sm:grid-cols-3"
                    options={[
                      { value: 'good', label: 'خوب (Good — دستگیره استاندارد)' },
                      { value: 'fair', label: 'متوسط (Fair — گرفتن قابل قبول)' },
                      { value: 'poor', label: 'ضعیف (Poor — بدون دستگیره / دشوار)' }
                    ]}
                  />
                </div>
              </div>
            </div>
          </div>

          <ErgoInteractiveTables methodCode="NIOSH" inputs={inputs} result={liveResult} />
        </div>
      )}

      {/* Scientific Non-Medical Screening Notice */}
      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0 text-slate-500 mt-0.5" />
        <span>
          <strong className="text-slate-800">تذکر علمی: </strong>
          {liveResult.nonMedicalDisclaimerFa}
        </span>
      </div>

      {/* Full Original Cornell RULA Worksheet Reference Modal */}
      {showFullRulaSheetModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
          onClick={() => setShowFullRulaSheetModal(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-5xl max-h-[92vh] overflow-y-auto shadow-xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  برگه مرجع رسمی ارزیابی RULA (Cornell RULA Employee Assessment Worksheet)
                </h4>
                <p className="text-[11px] text-slate-500">
                  McAtamney & Corlett (1993) · Professor Alan Hedge, Cornell University (2001)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFullRulaSheetModal(false)}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-50">
              <img
                src={RULA_WORKSHEET_IMAGE_URL}
                alt="RULA Employee Assessment Worksheet"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-lg border border-slate-200 bg-white"
              />
            </div>
            <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-slate-500" />
                <span>تمام گام‌های ۱ تا ۱۵ و جداول A، B و C دقیقاً مطابق همین برگه در فرم بالا پیاده‌سازی شده‌اند.</span>
              </span>
              <button
                type="button"
                onClick={() => setShowFullRulaSheetModal(false)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
