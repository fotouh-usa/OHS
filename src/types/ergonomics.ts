// ============================================================================
// Ergonomics & Musculoskeletal Disorders (MSDs) Module — Complete Type System
// ماژول ارگونومی و اختلالات اسکلتی-عضلانی (فاز ۱ و ۲ کامل + آمادگی فاز ۳ بینایی ماشین)
// ============================================================================

export type ErgoMethodCode =
  | 'RULA'
  | 'REBA'
  | 'WERA'
  | 'OWAS'
  | 'NIOSH'
  | string; // Allows admin-defined custom methods

export type ErgoExposureType =
  | 'lifting_lowering'      // بلند کردن یا پایین گذاشتن بار
  | 'carrying'              // حمل بار
  | 'pushing_pulling'       // هل دادن یا کشیدن
  | 'upper_limb_repetitive' // حرکت تکراری اندام فوقانی
  | 'static_posture'        // وضعیت ایستای بدن
  | 'awkward_posture'       // کار در وضعیت نامناسب
  | 'overhead_work'         // کار بالای سطح شانه
  | 'other';                // سایر

export type ErgoDataProvenance =
  | 'measured'              // اندازه‌گیری‌شده
  | 'evaluator_recorded'    // ثبت‌شده توسط ارزیاب
  | 'video_extracted'       // استخراج‌شده از ویدئو
  | 'estimated'             // تخمینی
  | 'unavailable';          // ناموجود

export type ErgoCalculationState =
  | 'valid'                 // محاسبه معتبر بر اساس جدول رسمی
  | 'estimated'             // تخمینی (دارای داده تخمینی؛ نیازمند تأیید اندازه‌گیری)
  | 'needs_data'            // نیازمند تکمیل اطلاعات
  | 'not_calculable'        // غیرقابل محاسبه (خارج از دامنه کاربرد یا ناسازگار)
  | 'unconfigured';         // قابل انتخاب، اما هنوز پیکربندی و اعتبارسنجی نشده

export type ErgoMethodConfigStatus =
  | 'validated_configured'  // پیکربندی و اعتبارسنجی شده با جدول رسمی
  | 'unconfigured'          // قابل انتخاب، اما هنوز پیکربندی نشده
  | 'draft_custom';         // روش سفارشی در انتظار تأیید مدیر سامانه

export type ErgoWorkflowStage =
  | 'created'               // ۱. ایجاد ارزیابی
  | 'activity_recorded'     // ۲. ثبت فعالیت و شرایط کار
  | 'method_selected'       // ۳. انتخاب روش متناسب
  | 'inputs_completed'      // ۴. تکمیل ورودی‌های روش
  | 'result_recorded'       // ۵. محاسبه یا ثبت نتیجه
  | 'expert_review'         // ۶. بازبینی کارشناس ارگونومی یا HSE
  | 'capa_tracking'         // ۷. ثبت و پیگیری اقدام اصلاحی
  | 'reassessment'          // ۸. ارزیابی مجدد
  | 'residual_effectiveness'// ۹. ثبت ریسک باقیمانده و اثربخشی
  | 'approved_closed';      // ۱۰. تأیید و بستن ارزیابی

export type ErgoBodyRegionKey =
  | 'neck'
  | 'left_shoulder'
  | 'right_shoulder'
  | 'left_upper_elbow'
  | 'right_upper_elbow'
  | 'left_wrist'
  | 'right_wrist'
  | 'trunk_low_back'
  | 'pelvis_hip'
  | 'thigh'
  | 'knee'
  | 'ankle_foot';

export type ErgoRiskTier =
  | 'negligible'
  | 'low'
  | 'medium'
  | 'high'
  | 'very_high'
  | 'unassessed';

export type ErgoControlHierarchy =
  | 'elimination'           // حذف
  | 'substitution'          // جایگزینی
  | 'engineering'           // کنترل مهندسی
  | 'administrative'        // کنترل اداری و آموزش
  | 'ppe';                  // تجهیزات حفاظت فردی

export interface ErgoMethodDefinition {
  code: ErgoMethodCode;
  shortName: string;
  fullNameFa: string;
  fullNameEn: string;
  editionOrYear: string;
  scopeFa: string;
  compatibleExposures: ErgoExposureType[];
  requiredInputsFa: string[];
  limitationsFa: string[];
  nonApplicabilityFa: string[];
  referenceSourceFa: string;
  scoringTableVersion: string;
  configStatus: ErgoMethodConfigStatus;
  isSystemBuiltIn: boolean;
  standardClauseNote?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export type ErgoDataEntryMode = 'manual' | 'media_assisted';

export interface ErgoFieldInputMeta {
  provenance: ErgoDataProvenance;
  instrumentOrSensor?: string;
  recordedBy?: string;
  note?: string;
  confidencePct?: number;      // 0..100 when extracted from image/video
  humanVerified?: boolean;     // Must be verified by human evaluator for CV/media outputs
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface ErgoRulaSideInputs {
  upperArmFlexionDeg?: number | null;
  upperArmCategory?: 'neg20_20' | 'ext_gt20' | '20_45' | '45_90' | 'gt_90' | null;
  shoulderRaised?: boolean;
  upperArmAbducted?: boolean;
  armSupported?: boolean;

  lowerArmFlexionDeg?: number | null;
  lowerArmCategory?: '60_100' | 'lt60_or_gt100' | null;
  lowerArmAcrossMidlineOrOut?: boolean;

  wristFlexionDeg?: number | null;
  wristCategory?: 'neutral' | '0_15' | 'gt_15' | null;
  wristDeviatedOrTwisted?: boolean;
  wristTwistRula?: 'mid_range' | 'end_range' | null;

  muscleUseStaticOrRepetitive?: boolean;
  rulaForceLoadScore?: 0 | 1 | 2 | 3 | null;
  actualLoadKg?: number | null;
  forceType?: 'none' | 'intermittent' | 'static_or_repetitive' | 'shock_rapid' | 'push' | 'pull' | null;
}

export interface ErgoMethodInputs {
  // Entry mode: manual vs image/video-assisted (with mandatory human verification)
  dataEntryMode?: ErgoDataEntryMode;

  // Posture / Angle & Category inputs (RULA, REBA, OWAS)
  neckFlexionDeg?: number | null;
  neckCategory?: '0_10' | '10_20' | 'gt_20' | 'extension' | null;
  neckTwistedOrSideBent?: boolean;
  neckTwisted?: boolean;
  neckSideBent?: boolean;

  trunkFlexionDeg?: number | null;
  trunkCategory?: 'upright' | '0_20' | '20_60' | 'gt_60' | 'extension' | null;
  trunkTwistedOrSideBent?: boolean;
  trunkTwisted?: boolean;
  trunkSideBent?: boolean;
  trunkAsymmetryDeg?: number | null;

  assessedSide?: 'right' | 'left' | 'both';
  // RULA dedicated separate Right & Left side evaluation support
  rulaSeparateSides?: boolean;
  rulaLeftSide?: ErgoRulaSideInputs;
  rulaForceLoadScoreA?: 0 | 1 | 2 | 3 | null;
  rulaMuscleUseB?: boolean;
  rulaForceLoadScoreB?: 0 | 1 | 2 | 3 | null;
  upperArmFlexionDeg?: number | null;
  upperArmCategory?: 'neg20_20' | 'ext_gt20' | '20_45' | '45_90' | 'gt_90' | null;
  shoulderRaised?: boolean;
  upperArmAbducted?: boolean;
  armSupported?: boolean;

  lowerArmFlexionDeg?: number | null;
  lowerArmCategory?: '60_100' | 'lt60_or_gt100' | null;
  lowerArmAcrossMidlineOrOut?: boolean;

  wristFlexionDeg?: number | null;
  wristCategory?: 'neutral' | '0_15' | 'gt_15' | null;
  wristDeviatedOrTwisted?: boolean;
  wristTwistRula?: 'mid_range' | 'end_range' | null;

  legsPostureReba?: 'bilateral_balanced' | 'unilateral_unstable' | null;
  kneeFlexionReba?: 'lt_30' | '30_60' | 'gt_60' | null;
  legsSupportedRula?: 'supported_balanced' | 'unsupported' | null;

  // OWAS specific 4-digit categories
  owasBackCode?: 1 | 2 | 3 | 4 | null;
  owasArmsCode?: 1 | 2 | 3 | null;
  owasLegsCode?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | null;
  owasLoadCode?: 1 | 2 | 3 | null;

  // Load, Force, Coupling & Activity (RULA, REBA, NIOSH, ISO 11228)
  actualLoadKg?: number | null;
  forceType?: 'none' | 'intermittent' | 'static_or_repetitive' | 'shock_rapid' | 'push' | 'pull' | null;
  couplingQuality?: 'good' | 'fair' | 'poor' | 'unacceptable' | null;
  muscleUseStaticOrRepetitive?: boolean; // RULA (+1)
  rebaStaticOver1Min?: boolean;
  rebaRepetitiveOver4PerMin?: boolean;
  rebaRapidPostureChange?: boolean;

  // NIOSH Lifting Equation parameters
  nioshHorizontalCm?: number | null;          // H (25–63 cm)
  nioshVerticalOriginCm?: number | null;      // V origin (0–175 cm)
  nioshVerticalDestCm?: number | null;        // V destination (0–175 cm)
  nioshVerticalTravelCm?: number | null;      // D (25–175 cm)
  nioshAsymmetryDeg?: number | null;          // A (0–135 deg)
  nioshFrequencyPerMin?: number | null;       // F (lifts/min)
  nioshDurationCategory?: 'short_le_1h' | 'moderate_1_2h' | 'long_2_8h' | null;
  nioshTwoHandedStable?: boolean;             // Applicability guard

  // WERA (Workplace Ergonomic Risk Assessment — Rahman et al., 2011) 9-item inputs
  // Each risk factor rated 1 (Low), 2 (Medium), 3 (High) -> 3x3 matrix score = 2..6
  weraShoulderPosture?: 1 | 2 | 3 | null;
  weraShoulderRepetition?: 1 | 2 | 3 | null;
  weraWristPosture?: 1 | 2 | 3 | null;
  weraWristRepetition?: 1 | 2 | 3 | null;
  weraBackPosture?: 1 | 2 | 3 | null;
  weraBackRepetition?: 1 | 2 | 3 | null;
  weraNeckPosture?: 1 | 2 | 3 | null;
  weraNeckRepetition?: 1 | 2 | 3 | null;
  weraLegPosture?: 1 | 2 | 3 | null;
  weraLegDuration?: 1 | 2 | 3 | null;
  weraForceLoad?: 1 | 2 | 3 | null;           // <5kg=1, 5-10kg=2, >10kg=3
  weraForcePosture?: 1 | 2 | 3 | null;        // Back/body posture during force
  weraVibrationDuration?: 1 | 2 | 3 | null;   // 0h=1, 1-4h=2, >4h=3
  weraVibrationPosture?: 1 | 2 | 3 | null;    // Posture with vibrating tool
  weraContactStressLevel?: 1 | 2 | 3 | null;  // Handle/sharp edge/gloves (Low=1, Med=2, High=3)
  weraContactStressPosture?: 1 | 2 | 3 | null;
  weraTaskDurationScore?: 2 | 4 | 6 | null;   // <2h/day=2, 2-4h/day=4, >4h/day=6

  // Temporal, Repetition & Recovery (general)
  actionsPerMinute?: number | null;
  actionsPerHour?: number | null;
  taskDurationMinutes?: number | null;
  totalExposureMinutesPerShift?: number | null;
  timeInAwkwardPostureMinutes?: number | null;
  recoveryMinutesPerShift?: number | null;
  staticHoldingSeconds?: number | null;

  // Push/Pull force (ISO 11228-2)
  initialForceN?: number | null;
  sustainedForceN?: number | null;
  pushPullDistanceM?: number | null;

  // ISO standard reference clause & expert manual note for unconfigured methods
  isoStandardClause?: string;
  expertObservationNote?: string;
  sensorOrInstrumentSummary?: string;

  // Per-field provenance map (key = field name in ErgoMethodInputs)
  fieldMeta: Record<string, ErgoFieldInputMeta>;
}

export interface ErgoBodyRegionResult {
  regionKey: ErgoBodyRegionKey;
  labelFa: string;
  assessed: boolean;
  riskTier: ErgoRiskTier;
  scoreLabel?: string;
  explanationFa: string;
  sourceMethod: ErgoMethodCode;
}

export interface ErgoTemporalMetric {
  key: string;
  labelFa: string;
  valueLabel: string;
  calculable: boolean;
  formulaDescriptionFa: string;
}

export interface ErgoRulaSideCalc {
  side: 'right' | 'left';
  upperArm: number;
  lowerArm: number;
  wrist: number;
  wristTwist: number;
  postureScoreA: number;
  muscleA: number;
  forceA: number;
  scoreC: number;
  finalScore: number;
  actionLevelCode: 1 | 2 | 3 | 4;
  riskTier: ErgoRiskTier;
  complete: boolean;
}

export interface ErgoRulaBreakdown {
  right?: ErgoRulaSideCalc;
  left?: ErgoRulaSideCalc;
  groupB: {
    neck: number;
    trunk: number;
    legs: number;
    postureScoreB: number;
    muscleB: number;
    forceB: number;
    scoreD: number;
  };
  governingSide: 'right' | 'left' | 'both';
}

export interface ErgoRebaBreakdown {
  trunk: number;
  neck: number;
  legs: number;
  postureScoreA: number;
  loadScore: number;
  scoreA: number;
  upperArm: number;
  lowerArm: number;
  wrist: number;
  postureScoreB: number;
  couplingScore: number;
  scoreB: number;
  tableC: number;
  activityScore: number;
  finalScore: number;
}

export interface ErgoCalculationResult {
  methodCode: ErgoMethodCode;
  methodVersion: string;
  state: ErgoCalculationState;
  stateLabelFa: string;
  finalScore?: number | string | null;
  scoreScaleLabel?: string;
  actionLevelCode?: number | string | null;
  actionLevelLabelFa?: string;
  riskTier: ErgoRiskTier;
  usedInputs: {
    fieldKey: string;
    labelFa: string;
    valueLabel: string;
    provenance: ErgoDataProvenance;
    confidencePct?: number;
    humanVerified?: boolean;
  }[];
  missingInputs: { fieldKey: string; labelFa: string; reasonFa: string }[];
  ruleTraceSteps: string[];
  intermediateValues?: Record<string, string | number>;
  rulaBreakdown?: ErgoRulaBreakdown;
  rebaBreakdown?: ErgoRebaBreakdown;
  requiresSpecialistReview?: boolean;
  bodyRegions: ErgoBodyRegionResult[];
  temporalMetrics: ErgoTemporalMetric[];
  limitations: string[];
  compatibilityWarnings: string[];
  isoReferenceUsed?: {
    standardName: string;
    edition: string;
    clause: string;
  };
  calculatedAt: string;
  evaluatorName: string;
  approvalStatus: 'pending' | 'reviewed' | 'approved';
  approvedBy?: string;
  approvedAt?: string;
  nonMedicalDisclaimerFa: string;
}

export interface ErgoFrameAnnotation {
  id: string;
  xPercent: number; // 0..100
  yPercent: number; // 0..100
  bodyRegion: ErgoBodyRegionKey;
  labelFa: string;
  note: string;
  createdBy: string;
  createdAt: string;
}

export interface ErgoMediaItem {
  id: string;
  type: 'image' | 'video' | 'keyframe';
  title: string;
  fileName: string;
  dataUrl: string; // Local preview URL or extracted canvas JPEG dataUrl
  stageTag: 'before' | 'after' | 'general';
  linkedPairId?: string; // Links Before <-> After images
  // Video segment / keyframe timestamps
  segmentStartSec?: number;
  segmentEndSec?: number;
  capturedTimestampSec?: number;
  parentVideoId?: string;
  isWorstFrame?: boolean;
  annotations: ErgoFrameAnnotation[];
  evaluatorNote: string;
  uploadedBy: string;
  uploadedAt: string;
  // Phase 3 Computer Vision Readiness Metadata (transparently marked not_connected)
  cvReadiness: {
    status: 'not_connected' | 'pending_expert_verification' | 'verified';
    noteFa: string;
    cameraAngleCheck?: 'unknown' | 'adequate' | 'suboptimal';
    occlusionCheck?: 'unknown' | 'clear' | 'occluded';
    resolutionCheck?: 'unknown' | 'adequate' | 'low';
    is2DOnlyWarning: true;
  };
}

export interface ErgoSystemLinks {
  incidentIds: string[];
  inspectionIds: string[];
  hazardIds: string[];
  permitIds: string[];
  equipmentIds: string[];
  capaIds: string[];
}

export interface ErgoAISuggestion {
  id: string;
  bodyRegion?: ErgoBodyRegionKey;
  controlHierarchy: ErgoControlHierarchy;
  proposedAction: string;
  rationaleFa: string;
  decision: 'pending' | 'accepted' | 'edited' | 'rejected';
  editedActionText?: string;
  decidedBy?: string;
  decidedAt?: string;
  decisionNote?: string;
}

export interface ErgoCorrectiveAction {
  id: string;
  assessmentId: string;
  findingOrRiskFactor: string;
  bodyRegion: ErgoBodyRegionKey | 'whole_body';
  activityName: string;
  proposedAction: string;
  controlHierarchy: ErgoControlHierarchy;
  responsibleName: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  dueDate: string;
  status: 'open' | 'in_progress' | 'implemented' | 'verified' | 'overdue';
  executionEvidence: string;
  effectivenessCriteria: string;
  reassessmentId?: string;
  residualRiskSummary?: string;
  linkedCapaId?: string;
  linkedCapaCode?: string;
  fromNonDefinitiveSuggestion?: boolean;
  createdAt: string;
  createdBy: string;
}

export interface ErgoAuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  sectionFa: string;
  previousValue?: string;
  newValue?: string;
  summaryFa: string;
}

export interface ErgoAssessmentRecord {
  id: string;
  companyId: string;
  assessmentNumber: string;
  versionNumber: number;
  parentAssessmentId?: string;    // When created as a new revision of an approved assessment
  baselineAssessmentId?: string;  // When this record is a post-correction re-assessment of a baseline
  isPostCorrectionReassessment?: boolean;
  isLockedApproved: boolean;      // Approved results cannot be overwritten; must create new version

  // Header & Activity Identification
  title: string;
  organizationName: string;
  siteName: string;
  departmentName: string;
  workstationLocation: string;
  jobTitle: string;
  activityName: string;
  taskDescription: string;
  exposedEmployeeIds: string[];
  exposedGroupDescription: string;
  equipmentAndTools: string[];
  exposureTypes: ErgoExposureType[];
  assessmentDate: string;
  nextReviewDate: string;
  evaluatorName: string;
  teamMembers: string[];

  // Method, Inputs & Calculation
  methodCode: ErgoMethodCode;
  workflowStage: ErgoWorkflowStage;
  inputs: ErgoMethodInputs;
  result: ErgoCalculationResult;

  // Media, Linkages, Suggestions, Actions & Audit
  media: ErgoMediaItem[];
  systemLinks: ErgoSystemLinks;
  suggestions: ErgoAISuggestion[];
  correctiveActions: ErgoCorrectiveAction[];
  auditTrail: ErgoAuditEntry[];

  createdAt: string;
  updatedAt: string;
}

export interface ErgoActivityCatalogItem {
  id: string;
  companyId: string;
  code: string;
  jobTitle: string;
  activityName: string;
  siteName: string;
  departmentName: string;
  workstationLocation: string;
  taskDescription: string;
  exposureTypes: ErgoExposureType[];
  equipmentAndTools: string[];
  exposedWorkersCount: number;
  shiftDurationHours: number;
  recommendedMethods: ErgoMethodCode[];
  notes?: string;
  createdAt: string;
}
