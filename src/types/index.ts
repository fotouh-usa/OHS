// ============================================================================
// IOHSE Enterprise Types Definition
// سامانه جامع هوشمند مدیریت بهداشت حرفه‌ای، سلامت شغلی، ایمنی و محیط زیست
// ============================================================================

export type UserRole =
  | 'system_admin'          // مدیر ارشد سیستم
  | 'ceo'                   // مدیرعامل / مدیر ارشد
  | 'plant_manager'         // مدیر کارخانه
  | 'hse_manager'           // مدیر HSE
  | 'hse_expert'            // کارشناس ایمنی و بهداشت
  | 'oh_engineer'           // مهندس بهداشت حرفه‌ای
  | 'occ_physician'         // پزشک متخصص طب کار
  | 'clinic_doctor'         // پزشک بهداری
  | 'clinic_nurse'          // پرستار / بهیار بهداری
  | 'inspector'             // بازرس بهداشت و ایمنی
  | 'unit_supervisor'       // سرپرست واحد عملیاتی
  | 'contractor'            // پیمانکار
  | 'measuring_company'     // نماینده شرکت اندازه‌گیری معتبر (زیر نظر بازرسان بهداشت)
  | 'county_officer';       // بازرس / کارشناس شبکه بهداشت شهرستان

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  nationalCode?: string;
  personnelCode?: string;
  mobile?: string;
  role: UserRole;
  roleTitleFa: string;
  companyId: string;
  companyNameFa: string;
  departmentId?: string;
  departmentNameFa?: string;
  jobTitle?: string;
  avatarUrl?: string;
  canAccessMedicalData: boolean;
  canApprovePermits: boolean;
  canSignCapa?: boolean;
  canManageEquipments?: boolean;
  canExportReports?: boolean;
  status?: 'active' | 'suspended' | 'pending' | 'locked';
  twoFactorEnabled?: boolean;
  validUntilDate?: string;
  lastLoginAt?: string;
  lastLoginIp?: string;
  createdAt?: string;
}

export interface ModulePermission {
  moduleKey: string;
  moduleNameFa: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canExport: boolean;
  hasMedicalConfidentiality?: boolean;
}

export interface RoleDefinition {
  roleKey: UserRole;
  roleTitleFa: string;
  category: 'مدیریتی' | 'سلامت و درمان' | 'فنی و مهندسی' | 'نظارتی و بازرسی';
  descriptionFa: string;
  isSystemStandard: boolean;
  permissions: ModulePermission[];
}

export interface MedicalDelegationRecord {
  id: string;
  doctorName: string;
  medicalCouncilNumber: string;
  delegatedUserId: string;
  delegatedUserName: string;
  delegatedUserRole: string;
  validFrom: string;
  validTo: string;
  purpose: string;
  legalPledgeSigned: boolean;
  approvedBy: string;
  status: 'active' | 'revoked' | 'expired';
}

export interface SecurityPolicyConfig {
  passwordMinLength: number;
  requireNumbersAndSymbols: boolean;
  sessionTimeoutMinutes: number;
  maxFailedLoginsBeforeLock: number;
  force2FAForAdmins: boolean;
  restrictIpAccess: boolean;
  allowedIpSubnets: string;
}

// Multi-company Tenant Structure
export interface Company {
  id: string;
  nameFa: string;
  nameEn: string;
  industry: string;
  registrationNumber: string;
  economicCode: string;
  nationalId: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  fax?: string;
  email?: string;
  socialSecurityCode?: string;
  postalCode: string;
  employeeCount: number;
  hseManagerName: string;
  countyHealthCode: string;
  status: 'active' | 'suspended' | 'trial';
  createdAt: string;
  databaseId: string; // Separate database isolation key
}

export interface Site {
  id: string;
  companyId: string;
  name: string;
  code: string;
  address: string;
  siteType?: string;
  areaSqm?: number;
  description?: string;
}

export interface Department {
  id: string;
  companyId: string;
  siteId: string;
  siteName?: string;
  name: string;
  code: string;
  managerName: string;
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  employeeCount?: number;
  description?: string;
}

export interface Workshop {
  id: string;
  companyId: string;
  departmentId: string;
  name: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface JobPosition {
  id: string;
  companyId: string;
  title: string;
  code: string;
  departmentId?: string;
  departmentName?: string;
  isHardJob: boolean; // شغل سخت و زیان‌آور
  requiredPPE: string[];
  mandatoryTrainings: string[];
  requiredExams: string[];
  hazardFactors: string[];
  description?: string;
}

// 2D Maps for Sites, Units & Company Sections (خوانده‌شده توسط نقشه دو بعدی و GIS)
export type MapScopeType = 'site' | 'department' | 'section';

export interface CompanyMap2D {
  id: string;
  companyId: string;
  title: string;
  scopeType: MapScopeType;
  scopeId?: string;
  scopeNameFa: string;
  imageDataUrl?: string; // نقشه دو‌بعدی بارگذاری‌شده (PNG/JPG/SVG)
  blueprintTheme?: 'industrial_grid' | 'dark_cad' | 'clean_floorplan';
  dimensionsLabel?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export type MapPinCategory =
  | 'extinguisher'
  | 'first_aid'
  | 'shower'
  | 'assembly_point'
  | 'crane'
  | 'boiler'
  | 'forklift'
  | 'earthing_well'
  | 'electrical_panel'
  | 'gas_detector'
  | 'machinery'
  | 'noise_point'
  | 'heat_stress'
  | 'lighting_lux'
  | 'vibration'
  | 'dust_particle'
  | 'chemical_hazard'
  | 'biological_hazard'
  | 'ergonomic_point';

export interface MapPinPlacement {
  id: string;
  companyId: string;
  mapId: string;
  targetType: 'equipment' | 'hazard' | 'safety_point';
  refId?: string; // equipmentId or hazardId
  label: string;
  category: MapPinCategory;
  x: number; // 0-100 %
  y: number; // 0-100 %
  status: 'ok' | 'warning' | 'critical';
  details: string;
  workshop: string;
  lastChecked: string;
}

// Work Shifts & Working Hours (نوبت‌های کاری و ساعات کار با موتور پیشنهاد)
export type ShiftPatternType =
  | 'single_fixed'
  | 'two_shift_12h'
  | 'three_shift_8h'
  | 'four_shift_abcd'
  | 'heat_stress_rotational'
  | 'custom';

export interface WorkShiftPattern {
  id: string;
  companyId: string;
  title: string;
  shiftType: ShiftPatternType;
  shiftTypeLabelFa: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  weeklyHours: number;
  rotationCycleDays: number;
  restDaysPerWeek: number;
  applicableUnits: string;
  isActive: boolean;
  notes?: string;
  updatedAt: string;
}

export interface ExternalJobHistoryItem {
  id: string;
  companyName: string;
  jobTitle: string;
  fromYear: string;
  toYear: string;
  durationYears: number;
  durationText: string;
  hazardsSummary?: string;
}

export interface InternalJobTransferItem {
  id: string;
  orderIndex: number; // ترتیب زمانی در شرکت (۱، ۲، ۳...)
  departmentId?: string;
  departmentName: string;
  jobId?: string;
  jobTitle: string;
  fromDate: string; // تاریخ یا سال شروع
  toDate: string;   // تاریخ یا سال پایان یا «اکنون»
  durationYears: number;
  durationText: string; // مثال: «۲ سال و ۶ ماه»
  isHardJobRole?: boolean;
  transferReason?: string;
  isCurrent?: boolean;
}

export interface Employee {
  id: string;
  companyId: string;
  personalCode: string;
  nationalCode: string;
  firstName: string;
  lastName: string;
  fatherName?: string;
  gender: 'male' | 'female';
  maritalStatus?: 'married' | 'single';
  childrenCount?: number;
  militaryServiceStatus?: 'completed' | 'medical_exemption' | 'other_exemption' | 'not_applicable';
  militaryBranch?: string;
  militaryMedicalExemptionReason?: string;
  employmentType?: 'official' | 'contract' | 'project'; // رسمی، قراردادی، پیمانی
  workAddressPhone?: string;
  birthDate: string;
  hireDate: string;
  entryYearShamsi?: string; // سال ورود به شرکت (مثلاً ۱۳۹۸)
  companyExperienceYears?: number; // سابقه فرد در شرکت (سال)
  totalWorkExperienceYears?: number; // کل سابقه کاری فرد (سال)
  insuranceYears?: number; // سابقه بیمه (سال)
  insuranceNumber?: string; // شماره بیمه تامین اجتماعی
  serviceDurationYears?: number; // مدت خدمت (سال)
  retirementTargetYears?: number; // سنوات مبنای بازنشستگی (۲۰ سال سخت / ۳۰ سال عادی)
  externalJobHistory?: ExternalJobHistoryItem[]; // شغل‌های قبلی خارج از شرکت
  internalJobHistory?: InternalJobTransferItem[]; // واحدها، سمت‌ها و جابه‌جایی‌های داخل شرکت به ترتیب
  linkedHardJobId?: string;
  departmentId: string;
  departmentName: string;
  jobId: string;
  jobTitle: string;
  shift: 'morning' | 'evening' | 'night' | 'rotating';
  bloodGroup: string;
  emergencyPhone: string;
  mobile: string;
  avatarUrl: string;
  status: 'active' | 'inactive' | 'leave';
  isHardJobConfirmed: boolean;
  medicalFitnessStatus: 'fit' | 'fit_with_restriction' | 'unfit' | 'pending';
  medicalRestrictionsSummary?: string; // Visible to managers (non-diagnostic)
  qrCodeToken: string;
}

// Module 3: Occupational Health & Hazards
export type HazardType =
  | 'physical_noise'
  | 'physical_lux'
  | 'physical_vibration'
  | 'physical_heat'
  | 'chemical_dust'
  | 'chemical_vapor'
  | 'chemical_gas'
  | 'biological'
  | 'ergonomic';

export interface HazardMeasurement {
  id: string;
  companyId: string;
  workshopId: string;
  workshopName: string;
  hazardType: HazardType;
  hazardNameFa: string;
  samplePointCode: string;
  measurementDate: string;
  measuredValue: number;
  unit: string;
  thresholdLimitValue: number; // OEL / TLV
  referenceStandard: string;   // مرجع (ACGIH, Ministry of Health, OSHA)
  isExceeded: boolean;
  samplingDevice: string;
  surveyCompany: string;
  controlMeasure?: string;
  complianceStatus: 'compliant' | 'warning' | 'critical';
}

// Module 5: Chemicals, MSDS (9-Section & Worker Simple), SDS (16-Section GHS) & NFPA 704
export type ChemicalDocStandard = 'SDS_16_GHS' | 'MSDS_9' | 'MSDS_SIMPLE_WORKER';

export interface WorkerSimpleMSDSCard {
  chemicalName: string; // ۱. نام ماده شیمیایی
  generalHazards: string; // ۲. خطرات عمومی با زبان ساده
  firstAidSimple: string; // ۳. کمک‌های اولیه به زبان ساده غیرتخصصی (مثلاً یک لیوان آب)
  storageAndHandlingSimple: string; // ۴. روش انبارش و حمل‌ونقل ساده
  emergencyActionSimple?: string; // ۵. واکنش فوری در شرایط اضطراری
}

export interface MSDS9Sections {
  productInfo: string; // ۱. اطلاعات کلی محصول: نام، تولیدکننده، آدرس و تلفن اضطراری
  hazardousIngredients: string; // ۲. اجزای خطرناک محصول
  physicalProperties: string; // ۳. خاصیت فیزیکی
  fireAndExplosionHazards: string; // ۴. خطرات آتش‌سوزی یا انفجار
  reactivityData: string; // ۵. اطلاعات واکنش‌پذیری و ناسازگاری
  toxicologicalProperties: string; // ۶. اطلاعات سم‌شناسی و اثرات بهداشتی
  preventiveMeasures: string; // ۷. روش‌های پیشگیرانه
  firstAidMeasures: string; // ۸. کمک‌های اولیه
  preparationInfo: string; // ۹. اطلاعات تهیه سند، تهیه‌کننده و تاریخ
}

export interface SDS16Sections {
  // بخش اول: شناسایی ماده/ ترکیب و تهیه کننده
  sec01_identification: {
    ghsIdentifier: string;
    otherIdentifiers: string;
    recommendedUseAndRestrictions: string;
    supplierDetails: string;
    emergencyPhone: string;
  };
  // بخش دوم: شناسایی خطر
  sec02_hazardIdentification: {
    ghsClassification: string;
    ghsLabelElements: string;
    otherHazardsNotClassified: string;
  };
  // بخش سوم: ترکیبات / اطلاعات در مورد مواد تشکیل دهنده
  sec03_composition: {
    chemicalIdentity: string;
    commonNamesSynonyms: string;
    casAndUniqueIds: string;
    stabilizingAdditivesAndImpurities: string;
    mixtureComponents: string;
  };
  // بخش چهارم: اقدامات کمک های اولیه
  sec04_firstAid: {
    inhalation: string;
    eyeContact: string;
    skinContact: string;
    ingestion: string;
    acuteAndDelayedSymptoms: string;
    immediateMedicalAttention: string;
  };
  // بخش پنجم: اقدامات اطفای حریق
  sec05_fireFighting: {
    suitableAndUnsuitableExtinguishers: string;
    specificChemicalHazards: string;
    firefighterProtectiveEquipment: string;
  };
  // بخش ششم: اقدامات در زمان نشت
  sec06_accidentalRelease: {
    personalPrecautionsAndEmergency: string;
    environmentalPrecautions: string;
    containmentAndCleanupMethods: string;
  };
  // بخش هفتم: رسیدگی و نگهداری
  sec07_handlingAndStorage: {
    safeHandlingPrecautions: string;
    safeStorageAndIncompatibilities: string;
  };
  // بخش هشتم: کنترل مواجهه / حفاظت فردی
  sec08_exposureControlsPpe: {
    controlParametersOelTlv: string;
    engineeringControls: string;
    personalProtectiveEquipment: string;
  };
  // بخش نهم: ویژگی های فیزیکی و شیمیایی
  sec09_physicalChemical: {
    appearance: string;
    odor: string;
    odorThresholdAndPh: string;
    meltingAndFreezingPoint: string;
    initialBoilingPointAndRange: string;
    flashPoint: string;
    evaporationRate: string;
    flammabilitySolidGas: string;
    explosiveLimitsUpperLower: string;
    vaporPressure: string;
    vaporDensity: string;
    relativeDensity: string;
    solubility: string;
    partitionCoefficientOctanolWater: string;
    autoIgnitionTemp: string;
    decompositionTemp: string;
    viscosity: string;
  };
  // بخش دهم: ثبات و واکنش پذیری
  sec10_stabilityReactivity: {
    reactivity: string;
    chemicalStability: string;
    possibilityOfHazardousReactions: string;
    conditionsToAvoid: string;
    incompatibleMaterials: string;
    hazardousDecompositionProducts: string;
  };
  // بخش یازدهم: اطلاعات سم شناسی
  sec11_toxicology: {
    likelyRoutesOfExposure: string;
    symptomsRelatedToCharacteristics: string;
    acuteDelayedAndChronicEffects: string;
    numericToxicityMeasures: string;
  };
  // بخش دوازدهم: اطلاعات زیست محیطی
  sec12_ecology: {
    ecotoxicityAquaticTerrestrial: string;
    persistenceAndDegradability: string;
    bioaccumulativePotential: string;
    mobilityInSoil: string;
    otherAdverseEffects: string;
  };
  // بخش سیزدهم: نحوه معدوم سازی
  sec13_disposal: {
    wasteAndContaminatedPackagingDisposal: string;
  };
  // بخش چهاردهم: اطلاعات حمل و نقل
  sec14_transport: {
    unNumber: string;
    properShippingName: string;
    transportHazardClass: string;
    packingGroup: string;
    environmentalHazardsMarine: string;
    bulkTransport: string;
    specialPrecautions: string;
  };
  // بخش پانزدهم: اطلاعات مقرراتی
  sec15_regulatory: {
    safetyHealthEnvironmentalRegulations: string;
  };
  // بخش شانزدهم: اطلاعات دیگر شامل اطلاعات آماده سازی و اصلاح SDS
  sec16_otherInfo: {
    preparationAndRevisionInfo: string;
    additionalNotes: string;
  };
}

export interface ChemicalItem {
  id: string;
  companyId: string;
  tradeName: string;
  chemicalName: string;
  casNumber: string;
  unNumber: string;
  supplier: string;
  storageLocation: string;
  quantityKg: number;
  hazardClass: string;
  nfpa: {
    health: 0 | 1 | 2 | 3 | 4;
    flammability: 0 | 1 | 2 | 3 | 4;
    instability: 0 | 1 | 2 | 3 | 4;
    special?: 'OX' | 'W' | 'SA' | '';
  };
  ghsPictograms: string[]; // e.g. 'flammable', 'corrosive', 'toxic', 'explosive', 'oxidizer', 'health_hazard', 'environment', 'compressed_gas', 'exclamation'
  documentStandard?: ChemicalDocStandard;
  preparedBy?: string;
  employerAccessVerified?: boolean;
  productLabelSummary?: string;
  sdsDocumentUrl?: string;
  sdsRevisionDate: string; // ISO YYYY-MM-DD (مبنای پایش به‌روزرسانی ۳ ساله WHMIS)
  manufacturerName?: string;
  sourceVerificationType?: 'manufacturer_official' | 'manufacturer_partial' | 'general_reference';
  originalDocLanguage?: 'en' | 'fa' | 'bilingual';
  translatedFromEnglish?: boolean;
  purityAndAdditiveNotes?: string;
  manufacturerVarianceHighlights?: string[];
  sourceReferences?: { title: string; uri: string }[];
  incompatibleWith: string[];
  firstAidMeasures: string;
  ppeRequired: string[];
  expirationDate: string;
  workerSimpleCard?: WorkerSimpleMSDSCard;
  msds9Sections?: MSDS9Sections;
  sds16Sections?: SDS16Sections;
}

export interface SuggestedChemicalTemplate {
  templateId: string;
  categoryFa:
    | 'اسیدها و بازهای خورنده'
    | 'حلال‌های آلی قابل اشتعال'
    | 'گازهای سمی و تحت فشار'
    | 'اکسیدکننده‌ها و گندزداها'
    | 'روانکارها و سیالات صنعتی';
  recommendedStandard: ChemicalDocStandard;
  item: Omit<ChemicalItem, 'id' | 'companyId'>;
}

// Module 6: Ergonomics (Comprehensive Methods + Photo-Based AI Posture Assessment)
export type ErgonomicMethod =
  | 'RULA'
  | 'REBA'
  | 'WERA'
  | 'ROSA'
  | 'NIOSH'
  | 'OWAS'
  | 'OCRA'
  | 'ISO_11226'
  | 'ISO_11228_1'
  | 'ISO_11228_2'
  | 'ISO_11228_3'
  | 'QEC'
  | 'WISHA'
  | 'CMDQ'
  | 'CUSTOM';

export interface ErgonomicAssessment {
  id: string;
  companyId: string;
  employeeId?: string;
  employeeName?: string;
  jobTitle: string;
  workshopName: string;
  method: ErgonomicMethod;
  evaluationDate: string;
  evaluatorName: string;
  rawScore: number;
  actionLevel: number;
  riskCategory: 'negligible' | 'low' | 'medium' | 'high' | 'very_high';
  postureDescription: string;
  correctiveProposals: string[];
  status: 'draft' | 'approved' | 'implemented';
  assessedViaPhoto?: boolean;
  photoDataUrl?: string;
  jointAnglesSummary?: string;
  bodySegmentScores?: Record<string, number>;
}

// Module 7: Occupational Medicine & Electronic Legal Health Record (نظامنامه وزارت بهداشت - ۵ صفحه)
export type MedicalDataEntryMode = 'portal_import' | 'manual_entry' | 'company_submitted';

export type AudiometryFrequencyHz = 250 | 500 | 1000 | 2000 | 3000 | 4000 | 6000 | 8000;

export interface MohHrSnapshot {
  employeeId: string;
  personalCode: string;
  firstName: string;
  lastName: string;
  nationalCode: string;
  mobile: string;
  departmentName: string;
  jobTitle: string;
  employmentType: 'official' | 'contract' | 'project';
  employmentTypeLabelFa: string;
  gender: 'male' | 'female';
  birthDate: string;
  avatarUrl?: string;
}

export interface MohJobHistoryRow {
  id: string;
  category: 'current' | 'previous';
  jobTitle: string;
  assignedDuty: string;
  fromDate: string;
  toDate: string;
  changeReason: string;
}

export interface MohHazardExposureSet {
  physical: string[];      // سر و صدا، ارتعاش، اشعه غیر یونیزان، اشعه یونیزان، استرس حرارتی، سایر
  chemical: string[];      // گردوغبار، دمه فلزات، حلال، آفت‌کش‌ها، اسید و بازها، گازها
  biological: string[];    // گزش، باکتری، ویروس، انگل، سایر
  ergonomic: string[];     // ایستادن یا نشستن طولانی مدت، کار تکراری، حمل و نقل بار سنگین، وضعیت نامناسب بدن، سایر
  psychological: string[]; // نوبت کاری، استرسورهای شغلی، سایر
}

export interface MohHistoryQuestionAnswer {
  rowNumber: number; // 1..16
  answer: 'yes' | 'no' | '';
  details: string;
  // Specific fields on Page 2 (rows 10, 11, 13)
  cigarettesPerDay?: number;
  smokingYears?: number;
  injuryType?: string;
  injuryCause?: string;
}

export interface MohOrganExamEntry {
  organKey:
    | 'general'
    | 'eye'
    | 'skin_hair_nails'
    | 'ent_mouth'
    | 'head_neck'
    | 'lung'
    | 'cardiovascular'
    | 'abdomen_pelvis'
    | 'renal_urogenital'
    | 'musculoskeletal'
    | 'nervous_system'
    | 'psychiatric';
  symptoms: string[];
  symptomOther: string;
  noSymptom: boolean;
  signs: string[];
  signOther: string;
  noSign: boolean;
  notes: string;
}

export interface MohLabTestsFull {
  testDate: string;
  cbc: {
    wbc: string;
    rbc: string;
    hb: string;
    hct: string;
    plt: string;
  };
  ua: {
    prot: string;
    glu: string;
    rbc: string;
    wbc: string;
    bact: string;
  };
  biochemistry: {
    fbs: string;
    totalChol: string;
    ldl: string;
    hdl: string;
    tg: string;
    bun: string;
    cr: string;
    alt: string;
    ast: string;
    alkPh: string;
    psa: string;
    hbsAg: string;
    seOb: string;
    ppd: string;
  };
  specialTestsAndVaccines: {
    id: string;
    type: string;
    result: string;
    date: string;
  }[];
}

export interface MohOptometryFull {
  date: string;
  acuityRightWithCorrection: string;    // e.g. 10/10
  acuityRightWithoutCorrection: string;
  acuityLeftWithCorrection: string;
  acuityLeftWithoutCorrection: string;
  colorVisionRight: 'normal' | 'abnormal' | '';
  colorVisionLeft: 'normal' | 'abnormal' | '';
  visualFieldRight: 'normal' | 'abnormal' | '';
  visualFieldLeft: 'normal' | 'abnormal' | '';
  depthPerceptionArcSec: string;
}

export interface MohAudiometryFull {
  date: string;
  rightAC: Record<AudiometryFrequencyHz, number | ''>;
  rightBC: Record<AudiometryFrequencyHz, number | ''>;
  leftAC: Record<AudiometryFrequencyHz, number | ''>;
  leftBC: Record<AudiometryFrequencyHz, number | ''>;
  rightSRT: string;
  rightSDS: string;
  leftSRT: string;
  leftSDS: string;
  peakLossFrequencyHz?: AudiometryFrequencyHz;
  peakLossDb?: number;
  interpretation: string;
}

export interface MohSpirometryFull {
  date: string;
  fev1FvcPct: number | '';
  fvcPct: number | '';
  fvcValueL: string;
  fev1Pct: number | '';
  fev1ValueL: string;
  vext: string;
  pef: string;
  fef2575Pct: number | '';
  pattern: 'normal' | 'obstructive' | 'restrictive' | 'mixed';
  interpretation: string;
}

export interface MohReferralEntry {
  id: string;
  date: string;
  reason: string;
  specialty: string;
  result: string;
}

export interface MohRtwRecord {
  isRtwCase: boolean;
  causeType: 'illness' | 'occupational_accident' | 'non_occupational_accident' | 'surgery' | '';
  absenceStartDate: string;
  returnToWorkDate: string;
  lostDays: number;
  medicalSummary: string;
  gradualReturnPlan: string;
  clearedForOriginalJob: boolean;
}

export interface MohSickLeaveRecord {
  id: string;
  fromDate: string;
  toDate: string;
  days: number;
  reasonCategory: string;
  hasOfficialCertificate: boolean;
  notes?: string;
}

export interface MohAttachmentItem {
  id: string;
  title: string;
  category: 'audiogram' | 'spirometry' | 'lab_sheet' | 'optometry' | 'ecg_cxr' | 'referral' | 'other';
  fileName: string;
  mimeType: string;
  dataUrl: string;
  uploadedAt: string;
}

export interface MohMedicalFileRecord {
  fileNumber: string;
  periodicRoundNumber?: number;
  // Page 1: Personal complement + Job History + Occupational Hazards
  fatherName: string;
  maritalStatus: 'married' | 'single';
  childrenCount: number;
  birthYear: string;
  militaryStatus: 'completed' | 'medical_exemption' | 'other_exemption' | 'not_applicable';
  militaryBranch: string;
  militaryExemptionReason: string;
  workAddressAndPhone: string;
  jobHistory: MohJobHistoryRow[];
  hazardsCurrent: MohHazardExposureSet;
  hazardsPrevious: MohHazardExposureSet;
  hazardMeasurementNotes: string;
  ohExpertOpinion: string;
  ohExpertName: string;
  ohExpertDate: string;
  // Page 2: Section 4 (16 Questions) + Vitals + Section 5 (Organs 1-5)
  medicalHistory16: MohHistoryQuestionAnswer[];
  workerDeclarationSigned: boolean;
  vitals: {
    examDate: string;
    weightKg: number | '';
    heightCm: number | '';
    bpSystolic: number | '';
    bpDiastolic: number | '';
    pulseBpm: number | '';
  };
  // Page 2 & 3: All 12 Organ Systems
  organExams: MohOrganExamEntry[];
  otherPhysicalFindings: string;
  examiningPhysicianName: string;
  examiningDate: string;
  // Page 4: Labs + Optometry + Audiometry (250-8000 Hz) + Spirometry
  labTestsFull: MohLabTestsFull;
  optometryFull: MohOptometryFull;
  audiometryFull: MohAudiometryFull;
  spirometryFull: MohSpirometryFull;
  // Page 5: Other Paraclinic + Referrals + Final Legal Verdict
  cxrFindings: string;
  cxrDate: string;
  ecgFindings: string;
  ecgDate: string;
  otherImagingFindings: string;
  referrals: MohReferralEntry[];
  finalVerdictCode: 'unconditional_fit' | 'conditional_fit' | 'unfit'; // الف-بلامانع / ب-مشروط / ج-عدم صلاحیت
  conditionalTerms: string;
  unfitMedicalReasons: string;
  medicalRecommendations: string;
  finalSpecialistName: string;
  occupationalHealthExamCode: string; // کد معاینات سلامت شغلی
  finalVerdictDate: string;
  // RTW + Sick Leave + Clinical Attachments
  rtwRecord?: MohRtwRecord;
  sickLeaveHistory: MohSickLeaveRecord[];
  attachments: MohAttachmentItem[];
}

export interface MedicalExamination {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  examType: 'pre_employment' | 'periodic' | 'specific' | 'return_to_work' | 'case_based';
  examDate: string;
  physicianName: string;
  clinicCenterName: string;
  // Dual Data Entry & HR Foreign-Key Snapshot + Legal OH Metadata
  dataEntryMode?: MedicalDataEntryMode;
  portalSyncMeta?: {
    portalName: string;
    portalTrackingCode: string;
    syncedAt: string;
    sourceFileName?: string;
  };
  companySubmissionMeta?: {
    batchCode: string;
    senderName: string;
    senderUnit: string;
    letterNumber?: string;
    sentDate: string;
    externalCenterName: string;
    summaryNotes?: string;
    uploadedFilesCount: number;
  };
  hrSnapshot?: MohHrSnapshot;
  legalTrackingCode?: string;
  digitalSignatureHash?: string;
  mohRecord?: MohMedicalFileRecord;
  // Clinical diagnostic summary - CONFIDENTIAL
  audiometry: {
    leftEarLossDb: number;
    rightEarLossDb: number;
    diagnosis: string;
  };
  spirometry: {
    fvcPercent: number;
    fev1Percent: number;
    fev1FvcRatio: number;
    pattern: 'normal' | 'obstructive' | 'restrictive' | 'mixed';
  };
  vision: {
    visualAcuityRight: string;
    visualAcuityLeft: string;
    colorBlindness: boolean;
  };
  labTests: {
    cbcSummary: string;
    fastingBloodSugar: number;
    leadBloodLevelUgDl?: number;
  };
  clinicalFindings: string;
  // Managerial Health Status - PUBLIC TO MANAGERS
  fitnessVerdict: 'fit' | 'fit_with_restriction' | 'unfit' | 'referral_needed';
  workRestrictions: string[];
  followUpDate: string;
  doctorSignatureStamp: string;
  accessedByLog: string[];
}

// Module 8: On-site Clinic & Dispensary
export interface ClinicPrescribedItem {
  drugId?: string;
  drugName: string;
  itemType?: 'medication' | 'equipment';
  unit?: string;
  dosage: string;
  count: number;
  remainingStockAfter?: number;
}

export interface ClinicVisit {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  personalCode?: string;
  departmentName?: string;
  jobTitle?: string;
  visitDate: string;
  visitTime: string;
  chiefComplaint: string;
  vitalSigns: {
    bloodPressure: string;
    heartRateBpm: number;
    temperatureC: number;
    oxygenSaturationPct: number;
  };
  triageLevel: 1 | 2 | 3 | 4 | 5; // Emergency triage
  diagnosis: string;
  treatmentRendered: string;
  prescribedDrugs: ClinicPrescribedItem[];
  sickLeaveDaysGranted: number;
  isReferralToHospital: boolean;
  attendingNurseOrDoctor: string;
}

export interface ClinicDrug {
  id: string;
  companyId: string;
  name: string;
  itemType?: 'medication' | 'equipment';
  code?: string;
  category: string;
  dosageForm?: string;
  batchNumber?: string;
  manufacturer?: string;
  storageLocation?: string;
  stockCount: number;
  minimumThreshold: number;
  expiryDate: string;
  unit: string;
  notes?: string;
}

// Module 10: Inspections & Safety Checklists
export interface ChecklistQuestionAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  dataUrl?: string;
}

export interface ChecklistQuestionItem {
  id: string;
  rowNumber: number;
  section: string;
  question: string;
  weight: number;
}

export type ChecklistCategory =
  | 'general_safety'
  | 'ppe'
  | 'office_safety'
  | 'production_floor'
  | 'fire_safety'
  | 'chemical_storage'
  | 'electrical'
  | 'machinery'
  | 'ergonomics'
  | 'canteen'
  | 'custom';

export interface InspectionChecklist {
  id: string;
  companyId: string;
  title: string;
  category: ChecklistCategory;
  categoryLabelFa: string;
  description?: string;
  createdAt?: string;
  version: number;
  items: ChecklistQuestionItem[];
}

export type InspectionFindingStatus = 'compliant' | 'partial' | 'non_compliant' | 'na';

export interface InspectionFinding {
  questionId?: string;
  rowNumber: number;
  section?: string;
  question: string;
  status: InspectionFindingStatus; // compliant=مطلوب(2), partial=ناقص(1), non_compliant=نامطلوب(0), na=عدم تطابق(حذف از محاسبه)
  isNotApplicable?: boolean; // عدم تطابق (حذف سوال از لیست امتیاز)
  score: number; // 2, 1, or 0
  comment?: string; // توضیحات بازرس و نواقص موجود
  correctiveAction?: string; // اقدامات اصلاحی مورد نیاز
  attachments?: ChecklistQuestionAttachment[]; // فایل‌های بارگذاری‌شده توسط بازرس
  severity?: 'low' | 'medium' | 'high';
  equipmentId?: string;
  equipmentCode?: string;
}

export interface InspectionRecord {
  id: string;
  uniqueNumber: string; // شماره اختصاصی چک‌لیست
  companyId: string;
  checklistId: string;
  checklistTitle: string;
  inspectorName: string; // بازرس تکمیل کننده
  unitManagerName: string; // مسئول واحد
  workshopName: string; // نام واحد / کارگاه
  inspectionDate: string; // تاریخ
  inspectionTime: string; // ساعت
  scorePercentage: number; // درصد کل از سوالات قابل ارزیابی
  earnedPoints: number;
  maxPossiblePoints: number;
  applicableQuestionsCount: number;
  compliantCount: number; // مطلوب (2)
  partialCount: number; // ناقص (1)
  nonCompliantCount: number; // نامطلوب (0)
  naCount: number; // عدم تطابق (حذف‌شده)
  nonConformityCount: number; // مجموع نواقص (ناقص + نامطلوب)
  status: 'passed' | 'conditional' | 'failed';
  notes: string;
  findings: InspectionFinding[];
  isSyncedFromOffline: boolean;
  equipmentId?: string;
  equipmentCode?: string;
  equipmentName?: string;
}

// Module 11: Safety Equipment & Assets (تجهیزات شرکت با کد و بارکد اختصاصی زنده)
export interface EquipmentLifecycleEvent {
  id: string;
  equipmentId: string;
  date: string;
  time: string;
  eventType:
    | 'created'
    | 'checklist_inspection'
    | 'defect'
    | 'malfunction'
    | 'corrective_action'
    | 'repair'
    | 'status_change';
  title: string;
  details: string;
  performedBy: string;
  checklistRecordId?: string;
  uniqueChecklistNumber?: string;
  severity?: 'low' | 'medium' | 'high';
  statusAfter?: SafetyEquipment['status'];
}

export interface SafetyEquipment {
  id: string;
  companyId: string;
  code: string;
  barcodeCode?: string; // شماره بارکد اختصاصی تجهیز (Code-128 / QR)
  type:
    | 'fire_extinguisher'
    | 'first_aid_box'
    | 'boiler'
    | 'forklift'
    | 'crane'
    | 'earthing_well'
    | 'emergency_shower'
    | 'industrial_machine'
    | 'electrical_panel';
  typeNameFa: string;
  brand: string;
  capacity?: string;
  location: string;
  workshopId: string;
  siteId?: string;
  siteName?: string;
  departmentId?: string;
  departmentName?: string;
  installationDate: string;
  lastInspectionDate: string;
  nextInspectionDue: string;
  certificateExpiryDate: string;
  status: 'operational' | 'needs_service' | 'out_of_service';
  assignedPerson: string;
  qrCodeValue: string;
  activeDefectsCount?: number;
  lastCorrectiveAction?: string;
  barcodeHistory?: EquipmentLifecycleEvent[];
}

// Module 12: Permit To Work (PTW) — Cold Work, Hot Work (HSE-FO-S-224/1(0)-99) & High-Risk Permits
export type PermitType =
  | 'cold_work'
  | 'hot_work'
  | 'confined_space'
  | 'working_at_height'
  | 'excavation'
  | 'electrical_high_voltage'
  | 'radioactive_testing';

export interface ComplementaryPermitLink {
  required: boolean;
  permitNumber: string;
}

export interface ComplementaryPermitsSet {
  entry: ComplementaryPermitLink;               // ورود (فضای بسته)
  excavation: ComplementaryPermitLink;          // حفاری
  workingAtHeight: ComplementaryPermitLink;     // کار در ارتفاع
  electricalIsolation: ComplementaryPermitLink; // جداسازی الکتریکی
}

export interface PermitInspectionRow {
  rowNumber: number;
  question: string;
  answer: 'yes' | 'no';
  whyNoReason: string;
}

export interface GasReadingSlot {
  value: string;
  time: string;
  testerName: string;
}

export interface PermitGasTestSheet {
  flammableLEL: {
    initial: GasReadingSlot;
    extension: GasReadingSlot;
  };
  toxicPpm: {
    initial: GasReadingSlot;
    extension: GasReadingSlot;
  };
  oxygenVol: {
    initial: GasReadingSlot;
    extension: GasReadingSlot;
  };
  continuousMonitoringRequired: boolean;
  deviceCalibrationDate: string;
  deviceModel?: string;
  gasTestPhotoDataUrl?: string; // عکس صفحه دستگاه گازسنج / محل تست گاز
}

export interface PermitRequiredPpe {
  head: { safetyHelmet: boolean; clothCapOrHood: boolean };
  eye: { safetyGlasses: boolean; weldingGoggles: boolean };
  face: { faceShield: boolean; weldingMask: boolean };
  ear: { earmuffs: boolean; earplugs: boolean };
  respiratory: { airPurifyingMask: boolean; airSuppliedMask: boolean };
  hand: { workGloves: boolean; specialGloves: boolean };
  foot: { safetyShoes: boolean; safetyBoots: boolean };
  body: { specialWorkwear: boolean; fullBodyHarness: boolean };
  hotWorkSpecial?: {
    leatherApron: boolean;          // پیش‌بند چرمی نسوز
    fireBlanket: boolean;           // پتوی نسوز مهار جرقه
    weldingSleevesSpats: boolean;   // آستین‌چه و ساق‌بند چرمی جوشکاری
    fireExtinguisherReady: boolean; // خاموش‌کننده دستی آماده به کار در محل
  };
  confinedSpaceSpecial?: {
    airSuppliedOrScba: boolean;     // ماسک هوارسان / دستگاه تنفسی SCBA
    exProofFlashlight: boolean;     // چراغ قوه ضد انفجار (Ex-Proof)
    jetFanBlower: boolean;          // جت فن / بلوئر تهویه مکانیکی ضدجرقه
    rescueTripodWinch: boolean;     // سه‌پایه نجات (Tripod) و وینچ
    fullBodyHarnessLifeline: boolean; // هارنس تمام‌بدن و طناب نجات (Lifeline)
    twoWayRadio: boolean;           // بی‌سیم ضد انفجار ارتباط با نگهبان دهانه
  };
}

export interface PermitHoleWatcher {
  employeeId?: string;
  name: string;
  personalCode?: string;
  presenceConfirmed: boolean;       // تأیید حضور دائم در دهانه ورودی مخزن/فضا
  radioOrCommMethod?: string;       // ابزار ارتباطی (بی‌سیم / کانال)
}

export type HeightAccessSystemType =
  | 'scaffold'
  | 'ladder'
  | 'aerial_platform'
  | 'manlift'
  | 'rope_access';

export type HeightWeatherCondition =
  | 'clear'
  | 'light_wind'
  | 'rain'
  | 'ice_snow'
  | 'lightning_storm';

export interface PermitWorkAtHeightData {
  // Block C-Height: Fall Protection (تجهیزات ضدسقوط — اجباری)
  workingHeightMeters: number;             // ارتفاع کار از سطح مبنا (>= 1.8m)
  fullBodyHarness: boolean;                // کمربند تمام‌تنه (Full Body Harness)
  harnessInspectionDate: string;           // تاریخ بازرسی / اعتبار هارنس
  harnessCertificatePhotoDataUrl?: string; // عکس گواهی / کارت بازرسی کمربند
  shockAbsorbingLanyard: boolean;          // لنیارد با ضربه‌گیر (Shock-Absorbing Lanyard)
  lanyardLengthMeters: number;             // طول لنیارد (متر)
  lifeLineType: 'horizontal' | 'vertical' | 'both' | 'none'; // خط زندگی افقی/عمودی
  anchorPointLocation: string;             // مکان لنگرگاه و نقاط اتصال تأییدشده
  anchorPointCertified: boolean;           // تأییدیه لنگرگاه (Certified Anchor Point)
  anchorValidUntil: string;                // تاریخ شارژ/اعتبار بازرسی لنگرگاه
  anchorLoadCapacityKn: number;            // ظرفیت بار لنگرگاه (kN — حداقل 15 kN)
  freeFallDistanceMeters: number;          // حداکثر طول سقوط آزاد (<= 2.0m)
  requiredFallClearanceMeters: number;     // حداقل فاصله آزاد محاسبه‌شده زیر پا (متر)

  // Block H-Height: Access System (سیستم دسترسی)
  accessSystemType: HeightAccessSystemType;
  accessTagOrCertNumber: string;           // شماره تگ سبز داربست / گواهی سکوی هوایی
  maxSafeWorkingLoadKg: number;            // بار مجاز ایمن (SWL kg)
  dailyInspectionSigned: boolean;          // بازرسی روزانه توسط سرپرست مجری
  dailyInspectionBy: string;
  dailyInspectionTime: string;

  // Block I-Height: Weather & Environmental Limits (شرایط جوی و بازدارنده)
  windSpeedKmh: number;                    // سرعت باد (km/h — سکوی هوایی <= 20، سایر <= 35)
  ambientTempC: number;                    // دمای محیط (°C — مجاز -10 تا +45)
  weatherCondition: HeightWeatherCondition;
  isNightWork: boolean;                    // کار در شب
  lightingLux?: number;                    // شدت روشنایی (لوکس — در کار شب >= 50)

  // Block E-Height: Height-Specific Risks & Visual Proof
  fallFromHeightControl: string;           // کنترل سقوط از ارتفاع
  droppedObjectsProtection: boolean;       // مهار ابزار با بند نگهدارنده / قرنیز پاخور
  dropZoneBarricaded: boolean;             // محصورسازی منطقه سقوط اشیا در طبقه زیرین
  collisionAndSwingControl: string;        // کنترل برخورد با سازه‌ها و اثر پاندولی
  medicalFitnessVerified: boolean;         // تأیید سلامت شغلی و عدم سرگیجه/ترس از ارتفاع
  rescuePlanReady: boolean;                // طرح نجات اضطراری و کنترل شوک تعلیق
  sitePositionPhotoDataUrl?: string;       // عکس موقعیت کار در ارتفاع (جهت PDF)
}

export interface PermitValidityExtension {
  enabled: boolean;
  fromDate: string;
  fromTime: string;
  toDate: string;
  toTime: string;
}

export interface PermitAuthoritySignSlot {
  name: string;
  initialApprovedAt?: string;
  extensionApprovedAt?: string;
}

export interface PermitAuthorityApprovals {
  areaAuthority: PermitAuthoritySignSlot;          // مسئول محوطه
  secondAreaAuthority?: PermitAuthoritySignSlot;   // مسئول محوطه دوم (پروانه‌های دو امضایی)
  workExecutor: PermitAuthoritySignSlot;           // مسئول اجرای کار
}

export type PermitClosureOutcome = 'completed' | 'suspended_cancelled' | 'expired_continued_new_permit';

export interface PermitClosureRecord {
  outcome: PermitClosureOutcome;
  completedAtTime?: string;
  continuationPermitNumber?: string;
  executorHandoverName: string;
  areaAuthorityHandoverName: string;
  hseFinalVerifierName?: string;     // تأیید نهایی بستن مجوز توسط HSE
  workplaceClearedVerified?: boolean; // تسویه محل کار و حذف اقلام باقیمانده
  toolsReturnedVerified?: boolean;    // برگرداندن تجهیزات و رفع قفل‌ها
  beforePhotoDataUrl?: string;        // عکس محل قبل از کار
  afterPhotoDataUrl?: string;         // عکس محل بعد از کار
  closedAt: string;
  notes?: string;
}

// Block B: Roles Assignment (تیم و مسئولیت‌ها)
export interface PermitRolesAssignment {
  executorEmployeeId?: string;
  executorName: string;
  executorCodeOrContractor: string;
  executorSupervisorName: string;
  hseOfficerName: string;
  finalAuthorizerName: string; // مجازکننده نهایی (مدیر سایت / نماینده کارفرما)
}

// Block C: Extended Safe Conditions (شرایط ایمن‌سازی محیط)
export interface PermitSafeConditions {
  isolatedSystemOrEnergySource: string; // سیستم / منبع انرژی ایزوله‌شده
  lotoPhotoDataUrl?: string;            // عکس قفل LOTO نصب‌شده
  testForDeadRequired: boolean;
  testForDeadVerified: boolean;         // تست زنده نبودن کابل‌ها (Test for Dead)
  testForDeadNote?: string;
  barricadeAndSignageVerified: boolean; // کنترل دسترسی (نوار خطر، فنس، تابلو هشدار)
  flammableClearanceVerified: boolean;  // پاکسازی از مواد اشتعال‌پذیر / گواهی عدم وجود گاز
  gasFreeCertificateNo?: string;
}

// Block D: Tools & Equipment (ابزار و تجهیزات + کالیبراسیون)
export interface PermitToolItem {
  id: string;
  name: string;
  codeOrSerial?: string;
  healthVerified: boolean;
  calibrationValidUntil?: string;
  notes?: string;
}

// Block E: Specific Risk Assessment (ارزیابی ریسک اختصاصی R = P × S)
export interface PermitSpecificRisk {
  probability: 1 | 2 | 3 | 4 | 5;
  severity: 1 | 2 | 3 | 4 | 5;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  controls: {
    elimination: string;
    substitution: string;
    engineering: string;
    administrative: string;
    ppeSummary: string;
  };
}

// Block F: 4-Stage Hierarchical Legal Sign-Off (امضاهای قانونی سلسله‌مراتبی)
export interface PermitSignOffStage {
  name: string;
  signedAt?: string;
  approved: boolean;
}

export interface PermitHierarchicalSignOff {
  applicant: PermitSignOffStage;       // ۱. تأیید متقاضی / مجری
  unitSupervisor: PermitSignOffStage;  // ۲. تأیید سرپرست واحد
  hseOfficer: PermitSignOffStage;      // ۳. تأیید کارشناس HSE
  siteManager: PermitSignOffStage;     // ۴. مجوز نهایی مدیر سایت
}

// Block H: Automatic System Attachments (JSA، چک‌لیست PPE تیم و صورتجلسه TBM)
export interface PermitAutoAttachments {
  jsaCode: string;
  jsaSummary: string;
  teamPpeChecklistVerified: boolean;
  teamMembersPpe: { name: string; role: string; ppeVerified: boolean }[];
  tbmHeld: boolean;
  tbmDateTime?: string;
  tbmTopic?: string;
  tbmAttendeesCount?: number;
  tbmMinutesSummary?: string;
}

export interface PermitStateHistoryEntry {
  status: WorkPermit['status'];
  actorName: string;
  roleLabelFa: string;
  timestamp: string;
  note?: string;
}

export interface WorkPermit {
  id: string;
  permitNumber: string;
  relatedOperationsPermitNumber?: string; // شماره مجوز پروانه عملیات مربوطه
  formStandardCode?: string;              // مثال: HSE-FO-S-224/1(0)-99 یا HSE-FO-S-223/1(0)-99
  issuingAuthorityTitle?: string;
  companyId: string;
  type: PermitType;
  typeNameFa: string;
  title: string;
  activityDescription?: string;           // شرح فعالیت کامل
  location: string;                       // آدرس محل فعالیت / واحد
  isolatedSystem?: string;                // منطقه / واحد / سیستم ایزوله‌شده (Block A)
  contractorId?: string;                  // کلید خارجی به جدول پیمانکاران
  contractorOrTeam: string;
  workersCount?: number;
  fireWatchName?: string;                 // نام آتش‌بان / آتش‌نشان مستقر (کار گرم)
  fireWatchPostDurationMin?: number;      // مدت پایش آتش‌بان پس از اتمام کار (دقیقه، استاندارد >= ۳۰)
  holeWatcher?: PermitHoleWatcher;        // نگهبان دهانه مخزن / دیده‌بان ایمنی (اجباری فضای بسته)
  workAtHeight?: PermitWorkAtHeightData;  // بلوک‌های اختصاصی کار در ارتفاع (C, H, I, E)
  linkedEquipmentIds?: string[];          // تجهیزات فراخوانی‌شده از ماژول تجهیزات شرکت
  supervisorName: string;
  safetyOfficerName: string;
  startDate: string;                      // اعتبار اولیه: تاریخ شروع
  startTime: string;                      // اعتبار اولیه: ساعت شروع
  endDate: string;                        // اعتبار اولیه: تاریخ پایان
  endTime: string;                        // اعتبار اولیه: ساعت پایان
  validityExtension?: PermitValidityExtension; // تمدید اعتبار
  complementaryPermits?: ComplementaryPermitsSet; // آیا نیاز به صدور پروانه مکمل دارد؟
  standardInspectionChecklist?: PermitInspectionRow[]; // جدول شرایط مورد بازرسی (بله/خیر/چرا خیر؟)
  siteSketchDataUrl?: string;             // کروکی محل انجام فعالیت (تصویر پیوست)
  siteSketchNote?: string;
  hazardsIdentified: string[];
  requiredPrecautionChecklist: { item: string; verified: boolean }[];
  gasTestResults?: {
    o2Percentage: number;     // 19.5 - 23.5%
    lelPercentage: number;    // < 10%
    coPpm: number;            // < 25 ppm
    h2sPpm: number;           // < 10 ppm
    testedAt: string;
    testerName: string;
    isSafe: boolean;
  };
  gasTestSheet?: PermitGasTestSheet;      // جدول رسمی نتیجه آزمایش گازها (اولیه + تمدید)
  requiredPpe?: PermitRequiredPpe;        // جدول ۸گانه (۱۶ قلم) وسایل حفاظتی مورد نیاز
  recommendationsAndSpecialHazards?: string; // توصیه‌های لازم و سایر شرایط مخاطره‌آمیز
  lotoApplied: boolean;
  lotoLockNumber?: string;
  // Blocks B, C, D, E, F, H & State Machine History
  rolesAssignment?: PermitRolesAssignment;
  safeConditions?: PermitSafeConditions;
  toolsAndEquipment?: PermitToolItem[];
  specificRisk?: PermitSpecificRisk;
  hierarchicalSignOff?: PermitHierarchicalSignOff;
  autoAttachments?: PermitAutoAttachments;
  stateHistory?: PermitStateHistoryEntry[];
  status: 'draft' | 'pending_gas_test' | 'pending_approval' | 'pending_hse' | 'active' | 'suspended' | 'closed' | 'expired';
  signatures: {
    applicant: { name: string; signedAt: string; status: boolean };
    safetyManager: { name: string; signedAt: string; status: boolean };
    areaSupervisor: { name: string; signedAt: string; status: boolean };
  };
  authorityApprovals?: PermitAuthorityApprovals;
  closureRecord?: PermitClosureRecord;
  distributionCopies?: string[];
}

// Module 13: Risk Assessment
export interface RiskAssessment {
  id: string;
  companyId: string;
  workshopName: string;
  activityOrProcess: string;
  hazardDescription: string;
  potentialConsequences: string;
  affectedPeople: string;
  existingControls: string;
  initialProbability: 1 | 2 | 3 | 4 | 5;
  initialSeverity: 1 | 2 | 3 | 4 | 5;
  initialRiskScore: number;
  initialRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  proposedAdditionalControls: string;
  residualProbability: 1 | 2 | 3 | 4 | 5;
  residualSeverity: 1 | 2 | 3 | 4 | 5;
  residualRiskScore: number;
  residualRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  assignedResponsible: string;
  deadlineDate: string;
  status: 'open' | 'action_in_progress' | 'verified_closed';
}

// Module 14: Incidents & Near Misses (ACGIH.ir / ILO / OSHA & Social Security Art. 60)
export type IncidentScopeType = 'inside_workshop' | 'mission' | 'commuting';

export interface Incident {
  id: string;
  companyId: string;
  incidentNumber: string;
  type: 'injury_incident' | 'near_miss' | 'unsafe_condition' | 'equipment_damage' | 'environmental_spill';
  /** قلمرو حقوقی حادثه ناشی از کار (ماده ۶۰ قانون تأمین اجتماعی) */
  scopeType?: IncidentScopeType;
  title: string;
  occurredDate: string;
  occurredTime: string;
  location: string;
  severity: 'minor' | 'moderate' | 'major' | 'fatal';
  affectedPersonName?: string;
  injuredBodyPart?: string;
  /** مدت استراحت پزشکی (ساعت) — حداقل ۲۴ ساعت شرط ورود به شاخص‌های رسمی LTI */
  restDurationHours?: number;
  /** آیا حادثه منجر به غیبت از کار (LTI رسمی) محسوب می‌شود؟ */
  isLostTimeInjury?: boolean;
  /** روزهای تقویمی ازدست‌رفته (استراحت پزشکی) */
  lostWorkDays: number;
  /** تعداد موارد فوت (هر مورد فوت معادل ۷۵۰۰ روز استاندارد لحاظ می‌شود) */
  fatalityCount?: number;
  /** روزهای ازکارافتادگی ناشی از نقص عضو طبق جدول استاندارد */
  permanentDisabilityDays?: number;
  description: string;
  immediateActionsTaken: string;
  rootCauses5Why: string[]; // 1 to 5 why questions & answers
  ishikawaFishbone: {
    people: string;
    machine: string;
    method: string;
    material: string;
    environment: string;
  };
  capaCreatedId?: string;
  investigatorName: string;
  status: 'reported' | 'investigating' | 'capa_assigned' | 'closed';
  anonymousReport: boolean;
}

export interface WorkplaceExposureConfig {
  companyId: string;
  periodLabel: string;
  totalManHours: number;
  averageActiveWorkers: number;
  updatedAt: string;
}

export type SafetyBenchmarkTone = 'good' | 'warning' | 'critical';

export interface IncidentScopeBreakdownItem {
  scopeType: IncidentScopeType;
  labelFa: string;
  shortLabelFa: string;
  totalCount: number;
  ltiCount: number;
  lostDays: number;
}

export interface IncidentMonthlyTrendPoint {
  monthKey: string; // YYYY-MM
  labelFa: string;
  totalEvents: number;
  ltiCount: number;
  lostDays: number;
  frIlo: number;
  srIlo: number;
  fsi: number;
}

export interface IncidentMetricsResult {
  exposure: WorkplaceExposureConfig;
  totalIncidents: number;
  injuryEventsCount: number;
  qualifyingLtiCount: number;
  nonQualifyingMinorCount: number;
  nearMissAndUnsafeCount: number;
  calendarLostDays: number;
  fatalityCount: number;
  fatalityChargeDays: number;
  permanentDisabilityDays: number;
  totalDaysLost: number;
  /** Frequency Rate — ILO / ANSI (base 1,000,000 man-hours) */
  frIlo: number;
  /** Frequency Rate — OSHA (base 200,000 man-hours) */
  frOsha: number;
  /** Severity Rate — ILO (base 1,000 man-hours) */
  srIlo: number;
  /** Severity Rate — OSHA (base 200,000 man-hours) */
  srOsha: number;
  /** Severity Rate — US / ANSI (base 1,000,000 man-hours) */
  srUs: number;
  /** Incidence Rate — per 1,000 average workers (qualifying LTI) */
  ir: number;
  /** Incidence Rate — per 1,000 average workers (all recorded incidents) */
  irAllEvents: number;
  /** Frequency-Severity Index: sqrt((FR_ILO * SR_ILO) / 1000) */
  fsi: number;
  evaluation: {
    frStatusFa: string;
    frTone: SafetyBenchmarkTone;
    srStatusFa: string;
    srTone: SafetyBenchmarkTone;
    fsiDriver: 'none' | 'frequency' | 'severity' | 'balanced';
    fsiAnalysisFa: string;
  };
  scopeBreakdown: IncidentScopeBreakdownItem[];
  monthlySeries: IncidentMonthlyTrendPoint[];
}

// Module 15: CAPA (Corrective and Preventive Actions) — Enterprise Unified Engine
export type CAPASourceType =
  | 'inspection'             // چک‌لیست‌ها و بازرسی‌ها
  | 'permit'                 // مجوزهای کار و کارهای پرخطر
  | 'incident'               // حوادث و شبه‌حوادث
  | 'unsafe_act_condition'   // رفتارها و شرایط ناایمن
  | 'risk_assessment'        // ارزیابی ریسک‌ها و مخاطرات
  | 'hazard_monitoring'      // عوامل زیان‌آور محیط کار و پایش‌های بهداشت حرفه‌ای
  | 'ergonomics'             // ارزیابی ارگونومی
  | 'occupational_medicine'  // معاینات و پرونده‌های طب کار (محرمانه)
  | 'equipment'              // تجهیزات، ماشین‌آلات، تأسیسات و نگهداری
  | 'audit'                  // ممیزی‌ها و بازدیدها
  | 'legal_committee'        // الزامات قانونی و مصوبات کمیته‌ها
  | 'training'               // آموزش و صلاحیت‌ها
  | 'other'                  // سایر موارد ثبت‌شده در سیستم
  | 'manual';                // ثبت دستی مورد جدید

export type CAPAWorkflowStage =
  | 'new'                    // جدید
  | 'under_review'           // در حال بررسی
  | 'root_cause_analysis'    // تعیین علت ریشه‌ای
  | 'pending_approval'       // در انتظار تأیید اقدام
  | 'in_progress'            // در حال اجرا
  | 'pending_verification'   // در انتظار راستی‌آزمایی
  | 'closed'                 // بسته‌شده
  | 'needs_revision'         // نیازمند اصلاح
  | 'rejected'               // ردشده
  | 'on_hold';               // متوقف‌شده

export type CAPAEffectivenessResult =
  | 'pending'
  | 'effective'
  | 'partially_effective'
  | 'ineffective';

export interface CAPAAttachment {
  id: string;
  name: string;
  type: string;
  sizeBytes?: number;
  dataUrl?: string;
  note?: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface CAPASourceReference {
  sourceType: CAPASourceType;
  sourceModuleKey: string;
  sourceModuleLabelFa: string;
  sourceRecordId: string;
  sourceSubItemId?: string;
  sourceRecordCode: string;
  sourceRecordTitle: string;
  sourceLocation?: string;
  sourceDetectedAt?: string;
  sourceReporterName?: string;
  sourceRiskLevel?: 'low' | 'medium' | 'high' | 'critical';
  isConfidentialMedical?: boolean;
  duplicateOverrideReason?: string;
}

export interface CAPAClosureException {
  isException: boolean;
  reason: string;
  approvedByName: string;
  approvedByRole: UserRole;
  approvedAt: string;
}

export interface CAPAAuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  actionType:
    | 'created'
    | 'updated'
    | 'stage_changed'
    | 'owner_changed'
    | 'due_date_changed'
    | 'approved'
    | 'rejected'
    | 'evidence_added'
    | 'verified'
    | 'closed'
    | 'closed_exception'
    | 'suggestion_applied';
  fieldChanged?: string;
  oldValue?: string;
  newValue?: string;
  note: string;
}

export interface CAPAItem {
  id: string;
  companyId: string;
  code: string;
  origin: CAPASourceType;
  title: string;
  description: string; // اقدام اصلاحی نهایی یا شرح کامل (سازگار با کل سیستم)
  deficiencyDescription?: string; // شرح دقیق نقص یا عدم انطباق
  sourceRef?: CAPASourceReference;
  locationOrUnit?: string;
  equipmentName?: string;
  detectedDateTime?: string;
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';

  // Root Cause Analysis
  rootCauseMethod?: 'none' | '5why' | 'fishbone' | 'both';
  rootCauseSummary?: string;
  rootCauses5Why?: string[];
  rootCauseFishbone?: {
    people: string;
    machine: string;
    method: string;
    material: string;
    environment: string;
  };

  // Actions & Resources
  immediateContainment?: string; // اقدام فوری / مهار موقت
  proposedAction?: string; // اقدام اصلاحی پیشنهادی
  approvedFinalAction?: string; // اقدام اصلاحی نهایی تأییدشده
  estimatedResourcesOrCost?: string; // منابع یا هزینه موردنیاز

  // Ownership & Schedule
  assignedToName: string;
  assignedUnit?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdDate: string;
  dueDate: string;
  createdByName?: string;
  createdByRole?: UserRole;

  // Execution & Evidence
  completionPercentage: number;
  initialAttachments?: CAPAAttachment[];
  implementationEvidences?: CAPAAttachment[];
  executionSummary?: string;
  implementedByName?: string;
  implementedAt?: string;

  // Approval & Effectiveness Verification
  approvedByName?: string;
  approvedAt?: string;
  effectivenessResult?: CAPAEffectivenessResult;
  verificationMethod?: string;
  verificationNotes?: string;
  verifiedByName?: string;
  verifiedAt?: string;
  closureException?: CAPAClosureException;

  // Lifecycle & History
  workflowStage?: CAPAWorkflowStage;
  status: 'open' | 'in_progress' | 'pending_verification' | 'closed' | 'overdue';
  history?: CAPAAuditEntry[];
}

export interface CAPASourceDeficiencyItem {
  uniqueKey: string; // sourceType::sourceRecordId[::sourceSubItemId]
  sourceType: CAPASourceType;
  sourceModuleKey: string;
  sourceModuleLabelFa: string;
  sourceRecordId: string;
  sourceSubItemId?: string;
  recordCode: string;
  defectTypeLabelFa: string;
  title: string;
  deficiencyDescription: string;
  locationOrUnit: string;
  equipmentName?: string;
  detectedDate: string;
  reporterName: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  currentFollowupStatusFa: string;
  suggestedActionHint?: string;
  existingRootCauses5Why?: string[];
  existingImmediateAction?: string;
  isConfidentialMedical?: boolean;
  existingCapaIds: string[];
}

export interface CAPASuggestionOption {
  id: string;
  title: string;
  text: string;
  rationale: string;
  needsExpertApproval: boolean;
  controlTierFa?: string;
}

export interface CAPASuggestionBundle {
  generatedAt: string;
  disclaimerFa: string;
  isDataSufficient: boolean;
  insufficientDataReasonFa?: string;
  clarifyingQuestions: string[];
  immediateContainment?: CAPASuggestionOption;
  probableRootCauses: CAPASuggestionOption[];
  proposedActions: CAPASuggestionOption[];
  suggestedOwner?: {
    ownerName: string;
    unitName: string;
    rationale: string;
    needsExpertApproval: boolean;
  };
  suggestedDueDate?: {
    isoDate: string;
    daysFromNow: number;
    rationale: string;
    needsExpertApproval: boolean;
  };
  requiredEvidences: CAPASuggestionOption[];
  verificationMethod?: CAPASuggestionOption;
}

export interface CAPAPermissionSet {
  canView: boolean;
  canCreate: boolean;
  canCreateDuplicateForSameSource: boolean;
  canEditDetails: boolean;
  canApproveAction: boolean;
  canSubmitExecution: boolean;
  canVerifyAndClose: boolean;
  canCloseWithException: boolean;
  canViewConfidentialMedical: boolean;
  roleSummaryFa: string;
}

export interface CAPANavIntent {
  mode: 'create_from_source' | 'view_capa';
  capaId?: string;
  sourceType?: CAPASourceType;
  sourceRecordId?: string;
  sourceSubItemId?: string;
}

// Module 16: PPE
export interface PPEItem {
  id: string;
  companyId: string;
  nameFa: string;
  category: 'head_face' | 'respiratory' | 'hearing' | 'body' | 'hand' | 'foot' | 'fall_protection';
  standard: string; // e.g. EN 397, EN 149 FFP3, EN 388
  stockQty: number;
  reorderLevel: number;
  lifespanMonths: number;
  unitPriceRials: number;
}

export interface PPEAssignment {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  ppeItemId: string;
  ppeName: string;
  deliveryDate: string;
  replacementDueDate: string;
  signatureReceived: boolean;
  status: 'active' | 'needs_replacement' | 'damaged';
}

// Module 17: Training
export interface TrainingCourse {
  id: string;
  companyId: string;
  title: string;
  trainer: string;
  category: 'general_safety' | 'fire_fighting' | 'ergonomics' | 'first_aid' | 'chemical_safety' | 'ptw_special';
  durationHours: number;
  scheduledDate: string;
  location: string;
  enrolledEmployees: {
    employeeId: string;
    employeeName: string;
    attended: boolean;
    examScore?: number;
    certificateIssued: boolean;
  }[];
  status: 'planned' | 'in_progress' | 'completed';
}

// Module 18: Contractors
export interface ContractorCompany {
  id: string;
  companyId: string;
  contractorName: string;
  contractSubject: string;
  representativeName: string;
  contactNumber: string;
  activeWorkerCount: number;
  hseQualificationScore: number; // 0-100
  status: 'qualified' | 'conditional' | 'suspended';
  insuranceValidityDate: string;
  openPermitCount: number;
}

// Module 19: Committee (کمیته حفاظت فنی و بهداشت کار - ماده ۹۳ قانون کار)
export type CommitteeMeetingStatus =
  | 'draft'               // پیش‌نویس
  | 'pending_completion'  // در انتظار تکمیل
  | 'ready_for_approval'  // آماده تأیید
  | 'approved'            // تأییدشده
  | 'finalized';          // ثبت نهایی

export type CommitteeAgendaSourceType =
  | 'inspection'
  | 'incident'
  | 'capa'
  | 'risk'
  | 'hazard'
  | 'legal'
  | 'member_suggestion'
  | 'previous_meeting';

export type CommitteeItemPriority = 'low' | 'medium' | 'high' | 'critical';

export type CommitteeActionCategory =
  | 'completed'       // اقدامات انجام‌شده
  | 'in_progress'     // موارد در دست اقدام
  | 'new_resolution'; // مصوبات جدید

export type CommitteeResolutionStatus =
  | 'new'         // جدید
  | 'in_progress' // در حال انجام
  | 'completed'   // انجام‌شده
  | 'overdue'     // سررسیدگذشته
  | 'cancelled';  // لغوشده

export type CommitteeMemberRole =
  | 'employer_rep'      // کارفرما یا نماینده کارفرما
  | 'workers_rep'       // نماینده شورای اسلامی کار یا نماینده کارگران
  | 'technical_manager' // مدیر فنی
  | 'safety_officer'    // مسئول حفاظت فنی
  | 'oh_officer'        // مسئول بهداشت حرفه‌ای
  | 'other_official';   // سایر اعضای رسمی کمیته

export type CommitteeAttendanceStatus = 'present' | 'absent' | 'mission_leave';

export type CommitteeLinkedRecordType =
  | 'capa'
  | 'inspection'
  | 'incident'
  | 'risk'
  | 'hazard'
  | 'document';

export interface CommitteeAttachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  dataUrl: string;
  uploadedAt: string;
  uploadedBy: string;
  description?: string;
}

export interface CommitteeLinkedSystemRecord {
  recordType: CommitteeLinkedRecordType;
  recordId: string;
  recordCode: string;
  recordTitle: string;
  moduleKey: string;
}

export interface CommitteeWorkshopHeader {
  workshopName: string;       // نام کارگاه
  socialSecurityCode: string; // کد تأمین اجتماعی
  activityType: string;       // نوع فعالیت کارگاه
  totalWorkers: number;       // تعداد کل کارگران
  maleWorkers: number;        // تعداد کارگران مرد
  femaleWorkers: number;      // تعداد کارگران زن
  executiveUnit: string;      // واحد اجرایی
  address: string;            // نشانی
  phone: string;              // تلفن
  fax: string;                // فکس
  email: string;              // آدرس ایمیل
}

export interface CommitteeAgendaItem {
  id: string;
  orderIndex: number;
  title: string;
  description: string;
  sourceType: CommitteeAgendaSourceType;
  priority: CommitteeItemPriority;
  relatedDocuments?: string;
  linkedRecord?: CommitteeLinkedSystemRecord;
  attachments: CommitteeAttachment[];
}

export interface CommitteeActionRow {
  id: string;
  resolutionCode: string; // شناسه یکتای مصوبه (مثلاً RES-1405-08-01)
  meetingId: string;
  meetingNumber: string;
  meetingDate: string;
  category: CommitteeActionCategory;
  agendaTopicId?: string;
  topicTitle: string;
  description: string;
  noActionRequired?: boolean;
  noActionReason?: string;
  executorUnitOrPerson: string;
  executorEmployeeId?: string;
  executorDepartmentId?: string;
  followerUnitOrPerson: string;
  followerEmployeeId?: string;
  followerDepartmentId?: string;
  dueDate: string;
  followupStatus: CommitteeResolutionStatus;
  followupResult: string;
  previousStatus?: string;     // ویژه موارد در دست اقدام
  progressPercent?: number;    // 0-100 ویژه موارد در دست اقدام
  blockerOrObstacle?: string;  // مانع احتمالی
  notes?: string;
  attachments: CommitteeAttachment[];
  // بخش هفتم: پیگیری مستقل و راستی‌آزمایی مصوبه
  executionEvidenceText?: string;
  verificationResult?: string;
  verifiedByName?: string;
  verifiedAt?: string;
  // پیوند بدون تکرار با سایر رکوردهای سامانه
  linkedRecord?: CommitteeLinkedSystemRecord;
  carriedOverFromMeetingId?: string;
  carriedOverFromResolutionCode?: string;
}

export interface CommitteeMemberAttendee {
  id: string;
  employeeId?: string;
  userId?: string;
  fullName: string;
  committeeRole: CommitteeMemberRole;
  customRoleTitle?: string;
  departmentOrRep: string;
  attendanceStatus: CommitteeAttendanceStatus;
  signedDigitally: boolean;
  signedAt?: string;
  signedByUserName?: string;
  signatureNote?: string;
}

export interface CommitteeInvitee {
  id: string;
  employeeId?: string;
  fullName: string;
  titleOrSpecialty: string;
  unitOrOrganization: string;
  invitationReason: string;
  attendanceStatus: CommitteeAttendanceStatus;
  signedDigitally: boolean;
  signedAt?: string;
}

export interface CommitteeAuditEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  actorRoleTitleFa: string;
  actionType:
    | 'created'
    | 'updated'
    | 'status_changed'
    | 'member_changed'
    | 'resolution_updated'
    | 'resolution_verified'
    | 'post_approval_amended'
    | 'attendance_signed'
    | 'printed';
  summary: string;
  reason?: string;
}

export interface CommitteeMeeting {
  id: string;
  companyId: string;
  meetingNumber: string; // یکتا در محدوده هر کارگاه
  meetingDate: string;   // تاریخ جلسه (شمسی)
  startTime: string;     // ساعت شروع
  endTime: string;       // ساعت پایان
  location: string;      // مکان تشکیل جلسه
  workshopInfo: CommitteeWorkshopHeader;
  agendaItems: CommitteeAgendaItem[];
  actionItems: CommitteeActionRow[];
  members: CommitteeMemberAttendee[];
  invitees: CommitteeInvitee[];
  nextMeetingDate: string;
  generalNotes: string;
  sessionAttachments: CommitteeAttachment[];
  inspectorNames: string;
  inspectionOrEvaluationResult: string;
  status: CommitteeMeetingStatus;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  approvedByName?: string;
  approvedAt?: string;
  finalizedByName?: string;
  finalizedAt?: string;
  auditHistory: CommitteeAuditEntry[];
}

// Module 20: Emergency
export interface EmergencyScenario {
  id: string;
  companyId: string;
  scenarioTitle: string;
  hazardType: 'fire' | 'chemical_leak' | 'explosion' | 'earthquake' | 'power_blackout';
  commandTeam: { role: string; personName: string; contactPhone: string }[];
  evacuationRoutes: string;
  assemblyPoints: string[];
  lastDrillDate: string;
  drillEvacuationDurationMin: number;
  drillWeakPoints: string[];
}

// Module 21: Management of Change (MOC)
export interface MOCRequest {
  id: string;
  companyId: string;
  requestNumber: string;
  title: string;
  category: 'equipment' | 'chemical' | 'layout' | 'process' | 'shift_personnel';
  proposedChangeReason: string;
  riskEvaluation: string;
  healthImpactAssessed: boolean;
  safetyImpactAssessed: boolean;
  envImpactAssessed: boolean;
  trainingNeeded: boolean;
  signatures: {
    initiator: string;
    hseManagerApproval: boolean;
    technicalManagerApproval: boolean;
  };
  status: 'submitted' | 'under_review' | 'approved' | 'implemented' | 'rejected';
  requestDate: string;
}

// Module 22: Hard & Hazardous Jobs (مشاغل سخت و زیان‌آور)
export type HardJobRemovalStage =
  | 'identified'              // ۱. شناسایی عوامل زیان‌آور و تشکیل پرونده
  | 'engineering_controls'    // ۲. اجرای اقدامات مهندسی و اصلاح محیط
  | 're_measurement'          // ۳. پایش مجدد آزمایشگاه معتمد و تکمیل مستندات
  | 'technical_committee'     // ۴. بررسی در کمیته حفاظت فنی و بهداشت کار
  | 'provincial_committee'    // ۵. طرح در کمیته بدوی / تجدیدنظر استان
  | 'title_removed'           // ۶. رفع کامل عنوان سخت و زیان‌آور
  | 'permanently_confirmed';  // تثبیت نهایی مشمولیت سخت و زیان‌آور (گروه ب)

export interface HardJobAttachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
  uploadedBy: string;
  category: 'action_evidence' | 'required_doc' | 'measurement_report' | 'committee_minutes';
  notes?: string;
  dataUrl: string;
}

export interface HardJobRequiredDocument {
  id: string;
  title: string;
  description?: string;
  isResolved: boolean;
  resolvedAt?: string;
  attachmentId?: string;
}

export interface HardJobDossier {
  id: string;
  companyId: string;
  jobTitle: string;
  jobCode?: string;
  departmentId?: string;
  workshopName: string;
  classificationGroup?: 'group_a' | 'group_b'; // گروه الف (قابل رفع با اقدامات مهندسی) / گروه ب (ماهیتاً سخت)
  exposedWorkersCount: number;
  assignedEmployeeIds?: string[];
  physicalHazardsDetected: string[];
  linkedHazardIds?: string[];
  measurementsAboveOELCount: number;
  preliminaryCommitteeStatus: 'approved' | 'rejected' | 'pending';
  removalStage: HardJobRemovalStage;
  removalStageUpdatedAt?: string;
  dossierNumber: string;
  engineeringControlsImplemented: string;
  administrativeActionsTaken?: string;
  requiredDocumentsToResolve: HardJobRequiredDocument[];
  attachments: HardJobAttachment[];
  submissionDate: string;
}

// Module 23: Environment
export interface EnvironmentalRecord {
  id: string;
  companyId: string;
  category: 'solid_waste' | 'wastewater' | 'air_emissions' | 'energy_consumption';
  parameterName: string;
  measuredValue: number;
  unit: string;
  environmentalStandardLimit: number;
  isWithinLimit: boolean;
  recordDate: string;
  disposalOrTreatmentMethod: string;
}

// Module 7 & 9: External Occupational Medicine API Center
export interface OccMedicineCenter {
  id: string;
  name: string;
  licenseNumber: string;
  apiEndpointUrl: string;
  connectionStatus: 'connected' | 'unreachable' | 'token_expired' | 'unconfigured';
  lastExchangeDate: string;
  totalTransferredCases: number;
  authToken: string;
}

// Module 7 / County Health Central Network Data Exchange
export interface CountyHealthDataExchange {
  id: string;
  companyId: string;
  companyName: string;
  reportPeriod: string; // e.g. "پاییز ۱۴۰۵"
  transferredAt: string;
  totalEmployeesCovered: number;
  noiseAboveLimitPct: number;
  luxNonCompliantPct: number;
  periodicExamsCompletedPct: number;
  injuriesCount: number;
  lostWorkDaysSum: number;
  transferStatus: 'sent_verified' | 'rejected_validation_error' | 'queued';
  acknowledgedByOfficer?: string;
}

// Audit Log for Security & Medical Privacy
export interface AuditLog {
  id: string;
  companyId: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action:
    | 'read_medical_record'
    | 'modify_permit'
    | 'delete_record'
    | 'export_backup'
    | 'login_failed'
    | 'override_restriction'
    | 'api_sync'
    | 'system_guide_update'
    | 'system_guide_verify'
    | 'committee_update'
    | 'fmea_update';
  resourceType: string;
  resourceId: string;
  details: string;
  ipAddress: string;
}

// ============================================================================
// Module: Suggestions & Efficiency Feedback (انتقادات و پیشنهادات بهبود کارایی)
// ============================================================================
export type FeedbackType = 'efficiency_proposal' | 'critique' | 'kaizen' | 'feature_request' | 'bottleneck_report';
export type FeedbackStatus = 'pending_review' | 'under_evaluation' | 'committee_approved' | 'in_progress' | 'implemented' | 'rejected';
export type FeedbackPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface FeedbackAttachment {
  id: string;
  name: string;
  size: number; // in bytes
  type: string; // mime type or file extension
  uploadedAt: string;
  dataUrl?: string; // base64 or object URL for preview/download
}

export interface FeedbackComment {
  id: string;
  authorName: string;
  authorRole: string;
  authorCompany: string;
  content: string;
  createdAt: string;
  isOfficialReview?: boolean;
}

export interface FeedbackSuggestion {
  id: string;
  companyId: string;
  title: string;
  type: FeedbackType;
  category: string; // e.g., 'مجوز کار (PTW)', 'طب کار و بهداری', 'بهداشت حرفه‌ای', 'فرآیندها و گردش‌کار', 'سرعت و عملکرد سامانه', 'ارگونومی و ایمنی', 'سایر'
  currentProblem: string; // شرح وضع موجود و چالش کارایی
  proposedSolution: string; // راهکار پیشنهادی جهت افزایش کارایی
  efficiencyImpact: string; // دستاورد و اثر بر بهره‌وری (کاهش زمان، حذف کاغذ، افزایش سرعت)
  estimatedTimeSavingsHours?: number; // تخمین صرفه‌جویی زمان در ماه به ساعت
  priority: FeedbackPriority;
  status: FeedbackStatus;
  submitterName: string;
  submitterRole: string;
  submitterDepartment: string;
  isAnonymous?: boolean;
  createdAt: string;
  updatedAt: string;
  upvotes: number;
  upvotedByUsers: string[];
  attachments: FeedbackAttachment[];
  comments: FeedbackComment[];
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

// ============================================================================
// Global System Guide & Regulatory Compliance Engine (راهنمای سیستم و قوانین)
// ============================================================================
export type SystemGuideCategory =
  | 'standard'
  | 'law'
  | 'regulation'
  | 'instruction'
  | 'procedure'
  | 'iso';
export type DocumentLifecycleStatus = 'valid' | 'new' | 'invalid' | 'obsolete';
export type SystemGuideMediaType = 'text' | 'image' | 'file' | 'video';
export type SystemGuideVerificationStatus = 'pending_check' | 'system_checked_failed' | 'verified_approved';

export interface SystemGuideAttachment {
  id: string;
  name: string;
  mediaType: SystemGuideMediaType;
  mimeType: string;
  size: number;
  uploadedAt: string;
  dataUrl: string;
}

export type RuleOperator =
  | 'numeric_range'
  | 'numeric_max'
  | 'numeric_min'
  | 'required_non_empty'
  | 'must_contain_any'
  | 'must_not_contain'
  | 'boolean_must_be_true'
  | 'record_defect_check';

export interface SystemGuideValidationRule {
  id: string;
  targetModuleKey: string; // e.g., 'mod-ptw', 'mod-oh', or '*' for all modules
  fieldKey: string; // internal key or field label matcher (e.g., 'o2', 'loto', 'title', 'noise', '*')
  fieldLabelFa: string;
  fieldMatchers: string[]; // substrings matched against form field labels/placeholders/names
  operator: RuleOperator;
  minValue?: number;
  maxValue?: number;
  keywords?: string[];
  expectedInstructionFa: string; // دستورالعمل اجرایی صادره برای این بند
  redWarningMessageFa: string; // پیام هشدار قرمز در صورت تخطی
  correctiveReminderFa: string; // یادآوری دقیق کار درست طبق قانون
  severity: 'critical' | 'warning';
}

export interface SystemGuideEntry {
  id: string;
  companyId: string;
  moduleKey: string; // target module id from Sidebar, or '*' for global system-wide law
  moduleTitleFa: string;
  title: string;
  referenceCode?: string; // شماره / کد مدرک (e.g., 'STD-ISO-45001' or 'REG-PTW-1405-01')
  subjectTopic?: string; // موضوع تخصصی سند
  keywords?: string[]; // کلمات کلیدی مستند جهت جستجو
  creationYear?: string; // سال ایجاد (مثلاً 1405، 1404، 1396)
  revisionNumber?: string; // شماره ویرایش (مثلاً Rev.04)
  documentLifecycle?: DocumentLifecycleStatus; // معتبر | جدید | نامعتبر | از دور خارج‌شده
  supersededByCode?: string; // کد سند جایگزین در صورت منسوخ شدن
  category: SystemGuideCategory;
  contentText: string;
  issuedInstructions: string[]; // دستورالعمل‌های اجرایی استخراج‌/صادرشده پس از تایید سیستم
  attachments: SystemGuideAttachment[];
  validationRules: SystemGuideValidationRule[];
  status: SystemGuideVerificationStatus;
  systemCheckReport?: string;
  systemCheckScore?: number;
  checkedAt?: string;
  approvedBy?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface SystemComplianceViolation {
  id: string;
  ruleId: string;
  entryId: string;
  entryTitle: string;
  referenceCode?: string;
  moduleKey: string;
  recordId?: string;
  recordLabel?: string;
  fieldKey: string;
  fieldLabelFa: string;
  detectedValue: string;
  redWarningMessage: string;
  correctReminder: string;
  severity: 'critical' | 'warning';
}

// ============================================================================
// Module: Comprehensive Occupational Hygiene & Monitoring (بهداشت حرفه‌ای و پایش)
// ============================================================================
export type OelHazardFamily =
  | 'physical_noise'
  | 'physical_lux'
  | 'physical_vibration'
  | 'physical_heat_cold'
  | 'physical_radiation'
  | 'chemical_dust'
  | 'chemical_oil_mist'
  | 'chemical_silica'
  | 'chemical_asbestos'
  | 'chemical_metals'
  | 'chemical_btex'
  | 'chemical_gas'
  | 'chemical_other'
  | 'ergonomics';

export type OelComplianceStatus =
  | 'compliant'     // مجاز / قابل قبول
  | 'action_level'  // سطح اقدام (مثلاً صدای ۸۲ تا ۸۵ دسی‌بل یا سطح اقدام ارتعاش)
  | 'caution'       // احتیاط / نیاز به پایش
  | 'exceeded'      // غیرمجاز / بیش از حد مجاز
  | 'danger'        // خطر / نامطلوب بحرانی
  | 'table_ref';    // مطابق جدول استاندارد (مثلاً آنالیز فرکانس صدا)

export interface HygieneInstrumentSpec {
  id: string;
  name: string;
  model: string;
  serialNumber?: string;
  calibrationMethod: 'external_accredited' | 'internal_calibrator';
  calibrationDate: string;
  validUntil?: string;
}

export interface AssessorOrganizationProfile {
  companyName: string;
  registrationNumber: string;
  logoText?: string;
  logoDataUrl?: string;
  address: string;
  phone: string;
  website?: string;
  email?: string;
  trackingCode: string;      // کد رهگیری سلامت
  supervisionId: string;     // شناسه نظارت
  accreditedLabName: string; // آزمایشگاه مرجع همکار
  technicalManagerName: string;
  assessorTeamNames: string;
  instruments: HygieneInstrumentSpec[];
}

export interface HygieneClientSnapshot {
  companyName: string;
  employerName: string;
  activityType: string;
  address: string;
  phone: string;
  shiftPattern: string;
  shiftDurationHours: number;
  employeeCount: number;
  assessmentDateShamsi: string;
}

export interface HygieneUnitHazardMatrix {
  noise: boolean;
  lighting: boolean;
  vibration: boolean;
  radiation: boolean;
  thermalStress: boolean;
  emfWaves: boolean;
  dust: boolean;
  metalFumes: boolean;
  solventsBtex: boolean;
  oilMist: boolean;
  silica: boolean;
  asbestos: boolean;
  ambientGases: boolean;
  acidsAlkalisOther: boolean;
  ergonomicsReba: boolean;
  ergonomicsRosa: boolean;
  ergonomicsRulaQecWisha: boolean;
}

export interface NoiseSegmentRow {
  id: string;
  locationName: string;
  splDb: number;
  exposureHours: number;
  allowedHours: number;
  dosePct: number;
}

export interface HygieneNoiseForm {
  id: string;
  formType: 'noise';
  title: string;
  jobGroupName: string;
  exposedCount: number;
  shiftDurationHours: number;
  exposureDurationHours: number;
  workConditionNormal: boolean;
  noiseSourcesDescription: string;
  floorType: string;
  wallType: string;
  ceilingType: string;
  audiometryPerformed: boolean;
  earPpeType: string;
  trainingProvided: boolean;
  slmModel: string;
  slmCalibrationMethod: string;
  weightingNetwork: 'A' | 'C';
  responseSpeed: 'Fast' | 'Slow';
  segments: NoiseSegmentRow[];
  octaveBands?: { hz: number; db: number }[];
  // Calculated
  leq8h: number;
  totalDosePct: number;
  allowedExposureSummary: string;
  actionLevel82Exceeded: boolean;
  oelLimitDb: number;
  status: OelComplianceStatus;
}

export interface LightingStationRow {
  id: string;
  pointCode: string;
  pointName: string;
  taskArea: string;
  lampDescription: string;
  reading1: number;
  reading2: number;
  reading3: number;
  meanLux: number;
  requiredLux: number;
  status: OelComplianceStatus;
}

export interface LightingGridCell {
  row: number;
  col: number;
  label: string;
  lux: number;
  isObstacle?: boolean;
  hasLamp?: boolean;
}

export interface HygieneLightingForm {
  id: string;
  formType: 'lighting';
  title: string;
  stationGroupName: string;
  exposedCount: number;
  measurementTimeOfDay: 'day' | 'night';
  weatherCondition: 'sunny' | 'partly_cloudy' | 'cloudy';
  windowCleanliness: 'clean' | 'medium' | 'dirty';
  lampCleanliness: 'clean' | 'medium' | 'dirty';
  reflectionControl: 'suitable' | 'unsuitable';
  lightingSourceType: 'natural' | 'artificial' | 'mixed';
  windowAreaM2: number;
  lampInstallHeightM: number;
  defectiveLampsCount: number;
  iesnaTaskCode: string;
  iesnaTaskTitle: string;
  requiredLux: number;
  luxMeterModel: string;
  stations: LightingStationRow[];
  gridRows: number;
  gridCols: number;
  gridCells: LightingGridCell[];
  // Calculated
  overallAvgLux: number;
  minLux: number;
  uniformityIndex: number;
  uniformityThreshold: number;
  status: OelComplianceStatus;
}

export interface HygieneVibrationForm {
  id: string;
  formType: 'vibration';
  title: string;
  vibrationMode: 'wbv' | 'hav';
  jobGroupName: string;
  exposedCount: number;
  instrumentModel: string;
  transducerModel: string;
  weightingFilter: string;
  exposureHoursPerShift: number;
  shiftDurationHours: number;
  ax: number;
  ay: number;
  az: number;
  // Calculated
  aTotal: number;
  a8: number;
  actionLevelLimit: number;
  oelLimit: number;
  status: OelComplianceStatus;
}

export interface HygieneParticulateForm {
  id: string;
  formType: 'particulate_gravimetric';
  title: string;
  subType: 'dust_inhalable' | 'dust_respirable' | 'oil_mist' | 'silica_crystalline' | 'asbestos_fibers';
  jobGroupName: string;
  exposedCount: number;
  shiftDurationHours: number;
  overtimeHoursPerWeek: number;
  adjustmentMethod: 'none' | 'brief_scala_daily' | 'brief_scala_weekly' | 'irsst_group';
  irsstGroup?: '1A' | '1B' | '1C' | '2' | '3' | '4';
  methodCode: string;
  labSampleCode: string;
  filterMedia: string;
  flowBeforeLpm: number;
  flowAfterLpm: number;
  samplingDurationMin: number;
  exposureDurationMin: number;
  sampleWeightBeforeMg: number;
  sampleWeightAfterMg: number;
  blankWeightBeforeMg: number;
  blankWeightAfterMg: number;
  // Asbestos NIOSH 7400 fields (when subType === 'asbestos_fibers')
  fiberCountF?: number;
  fieldsCountNf?: number;
  blankFiberCountB?: number;
  blankFieldsNb?: number;
  fieldAreaAfMm2?: number;
  effectiveFilterAreaAcMm2?: number;
  baseOel: number;
  unitLabel: 'mg/m³' | 'f/cc';
  // Calculated
  airVolumeL: number;
  netWeightMg: number;
  concentration: number;
  twa8h: number;
  adjustedOel: number;
  status: OelComplianceStatus;
}

export interface MetalFumeElementRow {
  symbol: string;
  nameFa: string;
  sampleUg: number;
  blankUg: number;
  baseOelMgM3: number;
  irsstGroup: '1A' | '1B' | '1C' | '2' | '3' | '4';
  healthEffectSummary: string;
  // Calculated
  concentrationMgM3: number;
  twaMgM3: number;
  adjustedOelMgM3: number;
  status: OelComplianceStatus;
}

export interface HygieneMetalFumesForm {
  id: string;
  formType: 'metal_fumes_16';
  title: string;
  jobGroupName: string;
  exposedCount: number;
  labSampleCode: string;
  methodCode: string;
  flowLpm: number;
  samplingDurationMin: number;
  exposureDurationMin: number;
  shiftDurationHours: number;
  overtimeHoursPerWeek: number;
  adjustmentFactor: number;
  elements: MetalFumeElementRow[];
  // Calculated
  airVolumeL: number;
  exceededElementsCount: number;
  status: OelComplianceStatus;
}

export interface BtexAnalyteRow {
  analyteKey: 'benzene' | 'toluene' | 'ethylbenzene' | 'mp_xylene' | 'o_xylene';
  nameEn: string;
  nameFa: string;
  molecularWeight: number;
  frontUg: number;
  backUg: number;
  blankUg: number;
  baseOelPpm: number;
  irsstGroup: '1A' | '1B' | '1C' | '2' | '3' | '4';
  // Calculated
  concentrationPpm: number;
  twaPpm: number;
  adjustedOelPpm: number;
  status: OelComplianceStatus;
}

export interface HygieneBtexForm {
  id: string;
  formType: 'chemical_btex';
  title: string;
  jobGroupName: string;
  exposedCount: number;
  labSampleCode: string;
  methodCode: string;
  flowLpm: number;
  samplingDurationMin: number;
  exposureDurationMin: number;
  shiftDurationHours: number;
  overtimeHoursPerWeek: number;
  adjustmentFactor: number;
  analytes: BtexAnalyteRow[];
  // Calculated
  airVolumeL: number;
  status: OelComplianceStatus;
}

export interface GasReadingRow {
  id: string;
  gasCode: 'CO' | 'CH4' | 'O2' | 'H2S' | 'CO2' | 'NH3' | 'CL2';
  gasNameFa: string;
  measuredValue: number;
  unit: 'ppm' | '%' | '%LEL';
  oelMin?: number;
  oelMax: number;
  status: OelComplianceStatus;
}

export interface HygieneGasForm {
  id: string;
  formType: 'chemical_gas';
  title: string;
  stationName: string;
  exposedCount: number;
  instrumentModel: string;
  readings: GasReadingRow[];
  status: OelComplianceStatus;
}

export interface HygieneErgonomicsForm {
  id: string;
  formType: 'ergonomics';
  title: string;
  method: 'REBA' | 'ROSA';
  jobGroupName: string;
  workerName: string;
  exposedCount: number;
  durationMin: number;
  // REBA inputs
  rebaTrunk?: 1 | 2 | 3 | 4 | 5;
  rebaNeck?: 1 | 2 | 3;
  rebaLegs?: 1 | 2 | 3 | 4;
  rebaLoad?: 0 | 1 | 2 | 3;
  rebaUpperArm?: 1 | 2 | 3 | 4 | 5 | 6;
  rebaLowerArm?: 1 | 2;
  rebaWrist?: 1 | 2 | 3;
  rebaCoupling?: 0 | 1 | 2 | 3;
  rebaActivity?: 0 | 1 | 2 | 3;
  // ROSA inputs
  rosaChairScore?: number;
  rosaMonitorPhoneScore?: number;
  rosaMouseKeyboardScore?: number;
  // Calculated
  scoreA?: number;
  scoreB?: number;
  scoreC?: number;
  finalScore: number;
  actionLevel: number;
  riskLabelFa: string;
  status: OelComplianceStatus;
}

export type HygieneFormRecord =
  | HygieneNoiseForm
  | HygieneLightingForm
  | HygieneVibrationForm
  | HygieneParticulateForm
  | HygieneMetalFumesForm
  | HygieneBtexForm
  | HygieneGasForm
  | HygieneErgonomicsForm;

export interface HygieneUnitReport {
  id: string;
  unitName: string;
  unitCode: string;
  lengthM: number;
  widthM: number;
  heightM: number;
  employeeCount: number;
  activityDescription: string;
  shiftsCount: number;
  shiftHours: number;
  overtimeHoursPerWeek: number;
  workingDaysPerWeek: number;
  hazardMatrix: HygieneUnitHazardMatrix;
  forms: HygieneFormRecord[];
  expertInterpretation: string;
  engineeringRecommendations: string;
  administrativeRecommendations: string;
  ppeRecommendations: string;
}

export interface HygieneReportVersion {
  id: string;
  companyId: string;
  yearShamsi: string;
  versionLabel: string;
  status: 'draft' | 'finalized' | 'approved';
  reportDateShamsi: string;
  measurementStartTime: string;
  measurementEndTime: string;
  assessor: AssessorOrganizationProfile;
  client: HygieneClientSnapshot;
  units: HygieneUnitReport[];
  inspectorSupervisionVerified?: boolean;
  inspectorName?: string;
  inspectorCode?: string;
  inspectorNote?: string;
  supervisionVerifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HygieneSummaryRow {
  id: string;
  unitId: string;
  unitName: string;
  formId: string;
  stationOrGroup: string;
  hazardFamily: OelHazardFamily;
  parameterNameFa: string;
  measuredDisplay: string;
  twaDisplay: string;
  oelDisplay: string;
  numericMeasured: number;
  numericOel: number;
  unitLabel: string;
  methodOrDevice: string;
  status: OelComplianceStatus;
}

export interface OelStandardEntry {
  id: string;
  family: OelHazardFamily;
  familyLabelFa: string;
  nameFa: string;
  nameEn: string;
  casOrCode?: string;
  twaLimit: string;
  stelOrActionLevel?: string;
  unit: string;
  irsstGroup?: string;
  standardSource: string;
  samplingMethod: string;
  healthEffectsFa: string;
  formulaNoteFa?: string;
}

// ============================================================================
// Module 13-B: FMEA Risk Assessment Engine
// ارزیابی ریسک به روش FMEA — تجزیه‌وتحلیل حالات بالقوه شکست و آثار آن
// (Failure Mode and Effects Analysis)
// ============================================================================

export type FMEAAssessmentType =
  | 'process'            // فرایند
  | 'job_activity'       // فعالیت شغلی
  | 'equipment_machine'  // دستگاه یا ماشین‌آلات
  | 'product'            // محصول
  | 'chemical_material'  // ماده یا مواد شیمیایی
  | 'project'            // پروژه
  | 'org_unit'           // واحد سازمانی
  | 'incident_nearmiss'  // حادثه یا شبهحادثه
  | 'work_permit'        // مجوز کار
  | 'other';             // سایر موارد

export type FMEAAssessmentStatus =
  | 'draft'                        // پیش‌نویس
  | 'under_review'                 // در حال بررسی
  | 'approved'                     // تأییدشده
  | 'corrective_action_in_progress'// در حال اقدام اصلاحی
  | 'completed'                    // تکمیل‌شده
  | 'archived';                    // بایگانی‌شده

export type FMEAWorkflowStage =
  | 'created'                   // ۱. ایجاد ارزیابی
  | 'steps_defined'             // ۲. ثبت فرایند و مراحل
  | 'failure_modes_identified'  // ۳. شناسایی حالت‌های شکست
  | 'initial_scoring_done'      // ۴. امتیازدهی اولیه
  | 'hse_review'                // ۵. بررسی توسط سرپرست یا کارشناس HSE
  | 'assessment_approved'       // ۶. تأیید ارزیابی
  | 'capa_created'              // ۷. ایجاد اقدامات اصلاحی
  | 'actions_tracking'          // ۸. پیگیری اقدامات
  | 'evidence_recorded'         // ۹. ثبت شواهد اجرا
  | 're_evaluation'             // ۱۰. ارزیابی مجدد
  | 'effectiveness_verified'    // ۱۱. تأیید اثربخشی
  | 'closed_or_reopened';       // ۱۲. بستن ارزیابی یا بازگشایی

export type FMEALinkedRecordType =
  | 'incident'       // حادثه یا شبهحادثه
  | 'inspection'     // چک‌لیست بازرسی
  | 'nonconformity'  // عدم انطباق
  | 'capa'           // اقدام اصلاحی
  | 'permit'         // مجوز کار
  | 'equipment'      // تجهیز
  | 'chemical'       // ماده شیمیایی
  | 'job_activity'   // فعالیت شغلی / ریسک
  | 'project'        // پروژه
  | 'document'       // سند یا دستورالعمل مرتبط
  | 'hazard'         // عامل زیان‌آور شغلی
  | 'training';      // آموزش و صلاحیت

export interface FMEALinkedRecord {
  id: string;
  type: FMEALinkedRecordType;
  recordId: string;
  code: string;
  title: string;
  moduleKey: string;
  subtitle?: string;
}

export interface FMEAProcessStep {
  id: string;
  stepNumber: number;
  name: string;
  description: string;
  inputs: string;
  outputs: string;
  equipmentUsed: string;
  materialsUsed: string;
  exposedPeople: string;
  normalConditions: string;
  abnormalConditions: string;
  emergencyConditions: string;
  relatedStandards: string;
}

export type FMEAControlHierarchyType =
  | 'elimination'          // ۱. حذف خطر
  | 'substitution'         // ۲. جایگزینی
  | 'engineering'          // ۳. کنترل مهندسی
  | 'technical_protective' // ۴. کنترل‌های فنی و حفاظتی
  | 'administrative'       // ۵. کنترل اداری
  | 'training_instruction' // ۶. آموزش و دستورالعمل
  | 'ppe';                 // ۷. تجهیزات حفاظت فردی

export type FMEAActionStatus =
  | 'not_defined'        // بدون اقدام
  | 'open'               // باز
  | 'in_progress'        // در حال اجرا
  | 'evidence_submitted' // ثبت شواهد اجرا
  | 'verified_closed'    // تأیید اثربخشی و بسته‌شده
  | 'overdue'            // عقب‌افتاده
  | 'cancelled';         // لغوشده

export interface FMEAOccurrenceContext {
  description: string;
  frequencyText: string;
  rateOrCount: string;
  incidentHistoryNote: string;
  equipmentFailureData: string;
  maintenanceData: string;
  inspectionData: string;
  timeRangeUsed: string;
  infoSource: string;
}

export interface FMEADetectionDetails {
  method: string;
  toolOrEquipment: string;
  frequency: string;
  responsible: string;
  detectionTime: string;
  detectionStage: string;
  controlNature: 'preventive' | 'detective' | 'both';
  automationMode: 'automatic' | 'manual' | 'semi_automatic';
  isDocumentedAuditable: boolean;
  limitationDescription: string;
}

export interface FMEAScoreChangeLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  phase: 'initial' | 'residual';
  oldS: number | null;
  oldO: number | null;
  oldD: number | null;
  oldRpn: number | null;
  newS: number | null;
  newO: number | null;
  newD: number | null;
  newRpn: number | null;
  reason: string;
}

export interface FMEAEvidenceAttachment {
  id: string;
  name: string;
  type: string;
  sizeBytes?: number;
  dataUrl?: string;
  uploadedAt: string;
  uploadedBy: string;
}

export type FMEARiskLevelKey = 'low' | 'medium' | 'high' | 'critical';

export interface FMEARow {
  id: string;
  rowNumber: number;                        // ۱. شماره ردیف
  stepId: string;                           // شناسه مرحله
  stepName: string;                         // ۲. مرحله یا فعالیت
  componentOrProcess: string;               // ۳. تجهیز، جزء یا فرایند مربوطه
  expectedFunction: string;                 // ۴. عملکرد مورد انتظار
  failureMode: string;                      // ۵. حالت بالقوه شکست یا خطا
  failureDescription: string;               // ۶. شرح خطا
  potentialEffect: string;                  // ۷. اثر یا پیامد بالقوه خطا
  potentialCause: string;                   // ۸. علت یا علل بالقوه خطا
  existingPreventiveControls: string;       // ۹. کنترل‌های پیشگیرانه موجود
  existingDetectiveControls: string;        // ۱۰. کنترل‌های کشف‌کننده موجود
  exposedGroups: string;                    // ۱۱. افراد یا گروه‌های در معرض
  legalOrStandardRequirements: string;      // ۱۲. الزامات قانونی یا استانداردی مرتبط

  // امتیازهای اولیه (۱ تا ۱۰)
  initialSeverity: number | null;           // ۱۳. Severity (شدت پیامد)
  initialOccurrence: number | null;         // ۱۴. Occurrence (احتمال وقوع)
  initialDetection: number | null;          // ۱۵. Detection (قابلیت کشف)
  initialRpn: number | null;                // ۱۶. عدد RPN (محاسبه خودکار)
  initialRiskLevelKey?: FMEARiskLevelKey;   // ۱۷. سطح ریسک اولیه

  // اقدام اصلاحی یا کنترلی
  recommendedAction: string;                // ۱۸. اقدام اصلاحی یا کنترلی پیشنهادی
  controlType: FMEAControlHierarchyType;    // ۱۹. نوع اقدام کنترلی (سلسله‌مراتب ۷گانه)
  actionOwner: string;                      // ۲۰. مسئول اقدام
  actionDueDate: string;                    // ۲۱. مهلت انجام (YYYY-MM-DD)
  actionStatus: FMEAActionStatus;           // ۲۲. وضعیت اقدام
  executionEvidence: string;                // ۲۳. شواهد اجرای اقدام
  evidenceAttachments?: FMEAEvidenceAttachment[];
  executionDate: string;                    // ۲۴. تاریخ اجرای اقدام

  // امتیازهای پس از اقدام (ارزیابی مجدد)
  residualSeverity: number | null;          // ۲۵. Severity پس از اقدام
  residualOccurrence: number | null;        // ۲۶. Occurrence پس از اقدام
  residualDetection: number | null;         // ۲۷. Detection پس از اقدام
  residualRpn: number | null;               // ۲۸. RPN پس از اقدام
  residualRiskLevelKey?: FMEARiskLevelKey;  // ۲۹. وضعیت ریسک باقیمانده

  // تأیید اثربخشی و توضیحات
  effectivenessVerified: boolean;           // ۳۰. تأیید اثربخشی اقدام
  effectivenessCriteria?: string;
  requiredEvidenceSpec?: string;
  effectivenessVerificationNote?: string;
  effectivenessVerifiedBy?: string;
  effectivenessVerifiedAt?: string;
  assessorNotes: string;                    // ۳۱. توضیحات ارزیاب

  // جزئیات تخصصی بخش ۵ و ۶ و اتصال‌ها
  occurrenceContext: FMEAOccurrenceContext;
  detectionDetails: FMEADetectionDetails;
  linkedCapaId?: string;
  linkedCapaCode?: string;
  linkedRecords?: FMEALinkedRecord[];
  scoreHistory: FMEAScoreChangeLog[];

  // بررسی ویژه مدیریت (شدت ۹-۱۰ یا بحرانی)
  managementReviewNote?: string;
  managementApprovedBy?: string;
  managementApprovedAt?: string;
}

export interface FMEASeverityScaleItem {
  score: number; // 1..10
  title: string;
  description: string;
  example: string;
  safetyCriteria: string;
  healthCriteria: string;
  environmentCriteria: string;
  financialCriteria: string;
  legalCriteria: string;
  downtimeCriteria: string;
}

export interface FMEAOccurrenceScaleItem {
  score: number; // 1..10
  title: string;
  description: string;
  frequencyLabel: string;
  rateOrCount: string;
}

export interface FMEADetectionScaleItem {
  score: number; // 1..10
  title: string;
  description: string;
  controlCapability: string;
  example: string;
}

export interface FMEARpnRiskLevelConfig {
  key: FMEARiskLevelKey;
  labelFa: string;
  minRpn: number;
  maxRpn: number;
  color: 'green' | 'yellow' | 'orange' | 'red';
  mandatoryActionFa: string;
  allowedDaysForAction: number;
  requiresManagementApproval: boolean;
}

export interface FMEAConfig {
  severityScale: FMEASeverityScaleItem[];
  occurrenceScale: FMEAOccurrenceScaleItem[];
  detectionScale: FMEADetectionScaleItem[];
  rpnLevels: FMEARpnRiskLevelConfig[];
  highSeverityThreshold: number; // default 9
  weakDetectionThreshold: number; // default 8
  updatedAt: string;
  updatedBy: string;
}

export type FMEARevisionTriggerType =
  | 'new_incident'
  | 'process_change'
  | 'equipment_change'
  | 'material_chemical_change'
  | 'work_method_change'
  | 'org_workforce_change'
  | 'new_activity'
  | 'legal_change'
  | 'control_ineffective'
  | 'rpn_increased'
  | 'recurring_nonconformity'
  | 'overhaul_project'
  | 'scheduled_review';

export interface FMEAVersionSnapshot {
  id: string;
  versionNumber: string; // e.g. "1.0", "2.0"
  createdAt: string;
  createdBy: string;
  triggerType: FMEARevisionTriggerType;
  triggerReason: string;
  summary: string;
  statusAtSnapshot: FMEAAssessmentStatus;
  totalRows: number;
  criticalCount: number;
  maxRpn: number;
  avgRpn: number;
  rowsSnapshot: FMEARow[];
}

export interface FMEAAuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  actionType:
    | 'created'
    | 'updated_header'
    | 'steps_updated'
    | 'row_added'
    | 'row_updated'
    | 'score_changed'
    | 'workflow_changed'
    | 'capa_created'
    | 'revision_created'
    | 'approved'
    | 'management_approved'
    | 'closed'
    | 'reopened'
    | 'config_updated';
  summary: string;
  reason?: string;
}

export interface FMEAAssessment {
  id: string;
  companyId: string;
  assessmentNumber: string;        // شماره ارزیابی
  title: string;                   // عنوان ارزیابی
  assessmentType: FMEAAssessmentType;
  organizationName: string;        // سازمان یا شرکت
  siteName: string;                // سایت یا محل انجام ارزیابی
  departmentName: string;          // واحد سازمانی
  workshopOrArea: string;          // کارگاه یا ناحیه
  processName: string;             // نام فرایند
  activityOrEquipmentName: string; // نام فعالیت یا تجهیز
  equipmentOrProcessCode: string;  // کد تجهیز یا فرایند
  objective: string;               // هدف ارزیابی
  scope: string;                   // محدوده ارزیابی
  startDate: string;               // تاریخ شروع ارزیابی (YYYY-MM-DD)
  endDate: string;                 // تاریخ پایان ارزیابی (YYYY-MM-DD)
  nextReviewDate: string;          // تاریخ بازنگری بعدی (YYYY-MM-DD)
  preparerName: string;            // تهيه‌کننده
  teamMembers: string[];           // اعضای تیم ارزیابی
  processOwnerName: string;        // سرپرست یا مسئول فرایند
  finalApproverName: string;       // تأییدکننده نهایی
  status: FMEAAssessmentStatus;    // وضعیت ارزیابی
  workflowStep: FMEAWorkflowStage; // مرحله در گردش‌کار ۱۲گانه
  linkedRecords: FMEALinkedRecord[];
  steps: FMEAProcessStep[];
  rows: FMEARow[];

  // نسخه‌بندی و تاریخچه
  versionNumber: string;
  revisionHistory: FMEAVersionSnapshot[];
  auditTrail: FMEAAuditEntry[];

  // تأییدیه‌های رسمی
  hseReviewedBy?: string;
  hseReviewedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  managementApprovedBy?: string;
  managementApprovedAt?: string;
  closedBy?: string;
  closedAt?: string;
  reopenReason?: string;

  createdAt: string;
  updatedAt: string;
}

export interface FMEAControlSuggestion {
  id: string;
  description: string;
  rationale: string;
  controlType: FMEAControlHierarchyType;
  priority: 'critical' | 'high' | 'medium' | 'low';
  suggestedOwner: string;
  suggestedDeadlineDays: number;
  expectedImpactSummary: string;
  expectedDeltaS: number;
  expectedDeltaO: number;
  expectedDeltaD: number;
  limitationWarning: string;
  sourceBasis: string;
}

export * from './ergonomics';
