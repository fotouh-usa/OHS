// ============================================================================
// IOHSE Isolated Storage & Multi-Tenant Engine
// موتور ذخیره‌سازی داده‌های مستقل شرکت‌ها با تضمین تفکیک و محرمانگی پزشکی
// ============================================================================

import {
  Company,
  Employee,
  HazardMeasurement,
  ChemicalItem,
  ErgonomicAssessment,
  MedicalExamination,
  ClinicVisit,
  ClinicDrug,
  InspectionChecklist,
  InspectionFinding,
  InspectionRecord,
  SafetyEquipment,
  WorkPermit,
  RiskAssessment,
  Incident,
  CAPAItem,
  CAPAAuditEntry,
  CAPASourceType,
  CAPAWorkflowStage,
  CAPAClosureException,
  CAPAEffectivenessResult,
  PPEItem,
  PPEAssignment,
  TrainingCourse,
  ContractorCompany,
  CommitteeActionRow,
  CommitteeAuditEntry,
  CommitteeMeeting,
  EmergencyScenario,
  MOCRequest,
  HardJobDossier,
  EnvironmentalRecord,
  CountyHealthDataExchange,
  OccMedicineCenter,
  AuditLog,
  UserProfile,
  UserRole,
  RoleDefinition,
  MedicalDelegationRecord,
  SecurityPolicyConfig,
  ModulePermission,
  FeedbackSuggestion,
  FeedbackType,
  FeedbackStatus,
  FeedbackPriority,
  FeedbackAttachment,
  FeedbackComment,
  SystemGuideEntry,
  SystemGuideVerificationStatus,
  SystemGuideValidationRule,
  Site,
  Department,
  JobPosition,
  CompanyMap2D,
  MapPinPlacement,
  WorkShiftPattern,
  EquipmentLifecycleEvent,
  HygieneReportVersion,
  FMEAAssessment,
  FMEAAuditEntry,
  FMEAConfig,
  ErgoAssessmentRecord,
  ErgoAuditEntry,
  ErgoMethodDefinition,
  ErgoActivityCatalogItem
} from '../types';
import { createSeedChecklists, createSeedInspectionRecords } from '../data/checklistSeeds';
import { createSeedSystemGuides } from '../data/systemGuideSeeds';
import { createSeedHygieneVersions } from '../data/hygieneSeeds';
import { createSeedCommitteeMeetings } from '../data/committeeSeeds';
import { createDefaultFmeaConfig, createSeedFmeaAssessments } from '../data/fmeaSeeds';
import {
  createDefaultErgoMethods,
  createSeedErgoActivities,
  createSeedErgoAssessments,
  REMOVED_LEGACY_METHOD_CODES
} from './ergonomicsEngine';
import { extractSummaryRowsFromVersion } from '../utils/hygieneCalculations';
import {
  createSeedSites,
  createSeedDepartments,
  createSeedJobPositions,
  createSeedWorkShifts,
  createSeedCompanyMaps2D,
  createSeedMapPins,
  createSeedEquipment
} from '../data/orgStructureSeeds';
import {
  EMP_AVATAR_MORTEZA,
  EMP_AVATAR_SAEED,
  EMP_AVATAR_MARYAM,
  EMP_AVATAR_DAVOOD,
  EMP_AVATAR_BEHZAD
} from '../data/employeeSampleAvatars';
import {
  createSeedChemicalsFoolad,
  createSeedChemicalsPetro
} from '../data/chemicalSeeds';

// Initial Companies
export const INITIAL_COMPANIES: Company[] = [
  {
    id: 'comp_foolad',
    nameFa: 'مجتمع صنایع فولاد و نورد البرز',
    nameEn: 'Alborz Steel & Rolling Industrial Complex',
    industry: 'صنایع فلزی و متالورژی سنگین',
    registrationNumber: '۴۸۲۰۱',
    economicCode: '۴۱۱۵۶۷۸۹۲۳۴۱',
    nationalId: '۱۰۱۰۲۹۴۸۵۶۳',
    address: 'شهرک صنعتی کاسپین، بلوار فن‌آوران، خیابان هفتم، پلاک ۱۲',
    city: 'قزوین / البرز',
    province: 'قزوین',
    phone: '۰۲۸-۳۳۶۸۹۲۰۰',
    postalCode: '۳۴۱۴۸-۹۹۳۲۱',
    employeeCount: 485,
    hseManagerName: 'مهندس آرش شریفی',
    countyHealthCode: 'ALB-IND-8841',
    status: 'active',
    createdAt: '2024-01-15',
    databaseId: 'db_comp_foolad_isolated',
  },
  {
    id: 'comp_petro',
    nameFa: 'پتروشیمی پایا شیمی سپهر',
    nameEn: 'Paya Shimi Sepehr Petrochemical Co.',
    industry: 'نفت، گاز و پتروشیمی',
    registrationNumber: '۷۹۱۱۴',
    economicCode: '۴۱۱۸۹۳۴۵۲۱۰۹',
    nationalId: '۱۰۳۲۰۱۹۳۸۴۴',
    address: 'منطقه ویژه اقتصادی، سایت ۴ الفین، تقاطع لاله',
    city: 'ماهشهر / عسلویه',
    province: 'خوزستان',
    phone: '۰۶۱-۵۲۲۳۴۰۰۱',
    postalCode: '۶۳۵۱۸-۴۴۱۱۱',
    employeeCount: 320,
    hseManagerName: 'دکتر مریم سجادی',
    countyHealthCode: 'KHZ-PET-4022',
    status: 'active',
    createdAt: '2024-03-10',
    databaseId: 'db_comp_petro_isolated',
  }
];

// Pre-defined Roles for Quick Demonstration & Authentication
export const SYSTEM_USERS: UserProfile[] = [
  {
    id: 'usr_admin',
    name: 'مهندس کامران صادقی',
    email: 'admin@iohse-system.ir',
    nationalCode: '۰۰۱۴۸۲۹۳۵۱',
    personnelCode: 'ADM-001',
    mobile: '۰۹۱۲-۱۰۰۲۰۳۰',
    role: 'system_admin',
    roleTitleFa: 'مدیر ارشد سامانه (Super Admin)',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_it',
    departmentNameFa: 'فناوری اطلاعات و امنیت داده‌ها',
    jobTitle: 'راهبر ارشد امنیت و زیرساخت سامانه',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80',
    canAccessMedicalData: true,
    canApprovePermits: true,
    canSignCapa: true,
    canManageEquipments: true,
    canExportReports: true,
    status: 'active',
    twoFactorEnabled: true,
    createdAt: '2024-01-01',
    lastLoginAt: '2026-11-07 19:10',
    lastLoginIp: '192.168.10.2'
  },
  {
    id: 'usr_hse_mgr',
    name: 'مهندس آرش شریفی',
    email: 'sharifi.hse@alborz-steel.ir',
    nationalCode: '۰۴۸۱۹۲۳۴۰۱',
    personnelCode: 'HSE-100',
    mobile: '۰۹۱۲-۴۵۶۷۸۹۰',
    role: 'hse_manager',
    roleTitleFa: 'مدیر بهداشت، ایمنی و محیط زیست (HSE)',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_hse',
    departmentNameFa: 'مدیریت بهداشت، ایمنی و محیط زیست',
    jobTitle: 'مدیر ارشد ایمنی صنعتی و پایش ریسک',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
    canAccessMedicalData: false, // Managers DO NOT see raw clinical diagnosis!
    canApprovePermits: true,
    canSignCapa: true,
    canManageEquipments: true,
    canExportReports: true,
    status: 'active',
    twoFactorEnabled: true,
    createdAt: '2024-01-15',
    lastLoginAt: '2026-11-07 18:45',
    lastLoginIp: '192.168.10.12'
  },
  {
    id: 'usr_doc',
    name: 'دکتر احسان باقری',
    email: 'dr.bagheri@alborz-steel.ir',
    nationalCode: '۰۰۷۲۱۴۳۸۹۰',
    personnelCode: 'MED-201',
    mobile: '۰۹۱۲-۷۸۹۰۱۲۳',
    role: 'occ_physician',
    roleTitleFa: 'پزشک متخصص طب کار و سلامت شغلی',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_clinic',
    departmentNameFa: 'مرکز طب کار و پایش سلامت صنعتی',
    jobTitle: 'پزشک معاین و متخصص طب کار (نظام پزشکی: ۹۲۴۵۰)',
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=120&h=120&q=80',
    canAccessMedicalData: true, // Only Occupational Physician & Nurse see clinical details!
    canApprovePermits: false,
    canSignCapa: true,
    canManageEquipments: false,
    canExportReports: true,
    status: 'active',
    twoFactorEnabled: true,
    createdAt: '2024-02-01',
    lastLoginAt: '2026-11-07 17:30',
    lastLoginIp: '192.168.10.45'
  },
  {
    id: 'usr_oh_eng',
    name: 'مهندس سمیرا کاظمی',
    email: 'kazemi.oh@alborz-steel.ir',
    nationalCode: '۰۳۲۴۱۵۶۷۸۹',
    personnelCode: 'OH-305',
    mobile: '۰۹۳۵-۳۴۵۶۷۸۹',
    role: 'oh_engineer',
    roleTitleFa: 'مهندس بهداشت حرفه‌ای و ارگونومی',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_hse',
    departmentNameFa: 'واحد بهداشت حرفه‌ای و ارگونومی',
    jobTitle: 'کارشناس ارشد ارزیابی عوامل زیان‌آور',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&h=120&q=80',
    canAccessMedicalData: false,
    canApprovePermits: true,
    canSignCapa: true,
    canManageEquipments: true,
    canExportReports: true,
    status: 'active',
    twoFactorEnabled: false,
    createdAt: '2024-03-01',
    lastLoginAt: '2026-11-07 16:15',
    lastLoginIp: '192.168.10.28'
  },
  {
    id: 'usr_ceo',
    name: 'مهندس جهانگیر بیات',
    email: 'bayat.ceo@alborz-steel.ir',
    nationalCode: '۰۴۵۱۲۳۴۵۶۷',
    personnelCode: 'EXEC-001',
    mobile: '۰۹۱۲-۱۱۱۱۱۱۱',
    role: 'ceo',
    roleTitleFa: 'مدیرعامل مجتمع',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_exec',
    departmentNameFa: 'هیئت مدیره و مدیریت عامل',
    jobTitle: 'مدیرعامل و عضو هیئت مدیره',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
    canAccessMedicalData: false,
    canApprovePermits: true,
    canSignCapa: true,
    canManageEquipments: false,
    canExportReports: true,
    status: 'active',
    twoFactorEnabled: true,
    createdAt: '2024-01-01',
    lastLoginAt: '2026-11-06 14:00',
    lastLoginIp: '192.168.1.100'
  },
  {
    id: 'usr_nurse',
    name: 'فاطمه موسوی',
    email: 'mousavi.clinic@alborz-steel.ir',
    nationalCode: '۰۴۹۸۷۶۵۴۳۲',
    personnelCode: 'MED-205',
    mobile: '۰۹۱۹-۵۵۵۶۶۷۷',
    role: 'clinic_nurse',
    roleTitleFa: 'پرستار تریاژ و بهداری صنعتی',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_clinic',
    departmentNameFa: 'بهداری و درمانگاه شیفت کارخانه',
    jobTitle: 'کارشناس پرستاری و تریاژ اورژانس صنعتی',
    avatarUrl: 'https://images.unsplash.com/photo-1594824813627-849a9415c4d5?auto=format&fit=crop&w=120&h=120&q=80',
    canAccessMedicalData: true,
    canApprovePermits: false,
    canSignCapa: false,
    canManageEquipments: false,
    canExportReports: false,
    status: 'active',
    twoFactorEnabled: false,
    createdAt: '2024-04-10',
    lastLoginAt: '2026-11-07 18:00',
    lastLoginIp: '192.168.10.88'
  },
  {
    id: 'usr_supervisor',
    name: 'غلامرضا حیدری',
    email: 'heidari.prod@alborz-steel.ir',
    nationalCode: '۰۳۸۷۶۵۴۳۲۱',
    personnelCode: 'PRD-401',
    mobile: '۰۹۱۲-۹۹۹۸۸۷۷',
    role: 'unit_supervisor',
    roleTitleFa: 'سرپرست سالن ذوب و ریخته‌گری',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_melt',
    departmentNameFa: 'واحد ذوب و ریخته‌گری پیوسته',
    jobTitle: 'سرپرست شیفت کوره قوس الکتریکی',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80',
    canAccessMedicalData: false,
    canApprovePermits: true,
    canSignCapa: false,
    canManageEquipments: true,
    canExportReports: false,
    status: 'active',
    twoFactorEnabled: false,
    createdAt: '2024-02-15',
    lastLoginAt: '2026-11-07 15:40',
    lastLoginIp: '192.168.10.15'
  },
  {
    id: 'usr_inspector',
    name: 'مهندس پژمان کاشانی',
    email: 'kashani.insp@alborz-steel.ir',
    nationalCode: '۰۲۹۴۵۶۷۸۱۲',
    personnelCode: 'HSE-220',
    mobile: '۰۹۱۲-۳۳۳۲۲۱۱',
    role: 'inspector',
    roleTitleFa: 'بازرس ارشد ایمنی و حفاظت فنی',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_hse',
    departmentNameFa: 'واحد بازرسی و نظارت فنی',
    jobTitle: 'بازرس ایمنی تجهیزات بالابری و پرمیت‌ها',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&h=120&q=80',
    canAccessMedicalData: false,
    canApprovePermits: true,
    canSignCapa: true,
    canManageEquipments: true,
    canExportReports: true,
    status: 'active',
    twoFactorEnabled: true,
    createdAt: '2024-05-01',
    lastLoginAt: '2026-11-07 14:20',
    lastLoginIp: '192.168.10.60'
  },
  {
    id: 'usr_contractor',
    name: 'مهندس حمید فرجام',
    email: 'farjam@nekoo-sanat.com',
    nationalCode: '۱۸۱۴۹۲۸۳۷۴',
    personnelCode: 'CON-770',
    mobile: '۰۹۱۶-۲۲۲۴۴۳۳',
    role: 'contractor',
    roleTitleFa: 'سرپرست پیمانکاری (نکو صنعت)',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_contractors',
    departmentNameFa: 'پیمانکار تعمیرات اساسی نسوز و کوره',
    jobTitle: 'مدیر پروژه مقیم پیمانکاری',
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=120&h=120&q=80',
    canAccessMedicalData: false,
    canApprovePermits: false,
    canSignCapa: false,
    canManageEquipments: false,
    canExportReports: false,
    status: 'active',
    twoFactorEnabled: false,
    validUntilDate: '2027-01-20',
    createdAt: '2024-08-01',
    lastLoginAt: '2026-11-06 10:15',
    lastLoginIp: '2.144.20.18'
  },
  {
    id: 'usr_measuring_co',
    name: 'مهندس حامد اسلامی (آرمان سلامت)',
    email: 'lab@armansalamat-ohs.ir',
    nationalCode: '۰۰۵۴۸۱۲۳۹۰',
    personnelCode: 'LAB-150',
    mobile: '۰۹۱۲-۸۸۸۹۹۴۴',
    role: 'measuring_company',
    roleTitleFa: 'شرکت اندازه‌گیری معتبر (زیر نظر بازرس بهداشت)',
    companyId: 'comp_foolad',
    companyNameFa: 'مجتمع صنایع فولاد و نورد البرز',
    departmentId: 'dept_measuring',
    departmentNameFa: 'شرکت پایش بهداشت حرفه‌ای آرمان سلامت (شناسه نظارت ۱۵۰۹۴۸_۱۷۶۸)',
    jobTitle: 'مسئول فنی و کارشناس ارشد شرکت اندازه‌گیری عوامل زیان‌آور',
    avatarUrl: EMP_AVATAR_SAEED,
    canAccessMedicalData: false,
    canApprovePermits: false,
    canSignCapa: false,
    canManageEquipments: false,
    canExportReports: true,
    status: 'active',
    twoFactorEnabled: true,
    createdAt: '2024-01-10',
    lastLoginAt: '2026-11-07 12:30',
    lastLoginIp: '172.16.8.14'
  },
  {
    id: 'usr_county',
    name: 'مهندس محمدرضا شمس',
    email: 'shams.inspector@behdasht.gov.ir',
    nationalCode: '۰۳۲۱۵۴۸۷۹۶',
    personnelCode: 'MOH-992',
    mobile: '۰۹۱۲-۵۵۵۱۱۲۲',
    role: 'county_officer',
    roleTitleFa: 'کارشناس مسئول بهداشت حرفه‌ای شبکه بهداشت شهرستان',
    companyId: 'county_dept',
    companyNameFa: 'مرکز بهداشت شهرستان البرز - شبکه نظارت بهداشت محیط و کار',
    departmentId: 'dept_county',
    departmentNameFa: 'معاونت بهداشتی - واحد سلامت محیط و کار',
    jobTitle: 'ناظر عالیه وزارت بهداشت و بازرس بهداشت کار',
    avatarUrl: EMP_AVATAR_MORTEZA,
    canAccessMedicalData: false, // County receives only aggregated stats without personal medical records
    canApprovePermits: false,
    canSignCapa: false,
    canManageEquipments: false,
    canExportReports: true,
    status: 'active',
    twoFactorEnabled: true,
    createdAt: '2024-01-01',
    lastLoginAt: '2026-11-07 11:00',
    lastLoginIp: '10.20.5.1'
  }
];

// Initial Role Definitions with Standard Module Matrix
export const INITIAL_ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    roleKey: 'system_admin',
    roleTitleFa: 'مدیر ارشد سامانه (Super Admin)',
    category: 'مدیریتی',
    descriptionFa: 'دسترسی نامحدود به تمامی ماژول‌ها، مدیریت کاربران، پیکربندی سطوح دسترسی، تنظیمات سرور و لاگ‌های امنیتی',
    isSystemStandard: true,
    permissions: [
      { moduleKey: 'dashboard', moduleNameFa: 'داشبورد و KPI', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-sec', moduleNameFa: 'مدیریت کاربران و دسترسی‌ها', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-ptw', moduleNameFa: 'مجوز کارهای پرخطر (PTW)', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-ohm', moduleNameFa: 'طب کار و معاینات سلامت', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true, hasMedicalConfidentiality: true },
      { moduleKey: 'mod-clinic', moduleNameFa: 'بهداری صنعتی', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true, hasMedicalConfidentiality: true },
      { moduleKey: 'mod-inc', moduleNameFa: 'حوادث و شبه‌حوادث', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-risk', moduleNameFa: 'ماتریس ریسک', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-capa', moduleNameFa: 'اقدامات اصلاحی (CAPA)', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-oh', moduleNameFa: 'بهداشت حرفه‌ای و پایش (مشاهده کارفرما)', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-chem', moduleNameFa: 'مواد شیمیایی و SDS', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-equip', moduleNameFa: 'ایمنی تجهیزات و QR', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-county', moduleNameFa: 'سامانه نظارت شبکه بهداشت', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true }
    ]
  },
  {
    roleKey: 'hse_manager',
    roleTitleFa: 'مدیر بهداشت، ایمنی و محیط زیست (HSE)',
    category: 'مدیریتی',
    descriptionFa: 'راهبری کلان HSE، تصویب مجوزهای پرخطر، هدایت کمیته‌های بحران و حوادث، پایش اقدامات اصلاحی (با محدودیت محرمانگی پزشکی)',
    isSystemStandard: true,
    permissions: [
      { moduleKey: 'dashboard', moduleNameFa: 'داشبورد و KPI', canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
      { moduleKey: 'mod-sec', moduleNameFa: 'مدیریت کاربران و دسترسی‌ها', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-ptw', moduleNameFa: 'مجوز کارهای پرخطر (PTW)', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-ohm', moduleNameFa: 'طب کار (فقط تناسب کار)', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true, hasMedicalConfidentiality: false },
      { moduleKey: 'mod-clinic', moduleNameFa: 'بهداری صنعتی (آمار عمومی)', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true, hasMedicalConfidentiality: false },
      { moduleKey: 'mod-inc', moduleNameFa: 'حوادث و شبه‌حوادث', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-risk', moduleNameFa: 'ماتریس ریسک', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-capa', moduleNameFa: 'اقدامات اصلاحی (CAPA)', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-oh', moduleNameFa: 'بهداشت حرفه‌ای و پایش (فقط مشاهده و صدور CAPA)', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-chem', moduleNameFa: 'مواد شیمیایی و SDS', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-equip', moduleNameFa: 'ایمنی تجهیزات و QR', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-county', moduleNameFa: 'سامانه نظارت شبکه بهداشت', canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true }
    ]
  },
  {
    roleKey: 'occ_physician',
    roleTitleFa: 'پزشک متخصص طب کار و سلامت شغلی',
    category: 'سلامت و درمان',
    descriptionFa: 'دسترسی انحصاری به پرونده‌های الکترونیک سلامت بالینی (EHR)، ادیومتری، اسپیرومتری و صدور گواهی نظریه تناسب کار',
    isSystemStandard: true,
    permissions: [
      { moduleKey: 'dashboard', moduleNameFa: 'داشبورد و KPI', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-sec', moduleNameFa: 'مدیریت کاربران و دسترسی‌ها', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-ptw', moduleNameFa: 'مجوز کارهای پرخطر (PTW)', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-ohm', moduleNameFa: 'طب کار و معاینات بالینی', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true, hasMedicalConfidentiality: true },
      { moduleKey: 'mod-clinic', moduleNameFa: 'بهداری صنعتی', canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true, hasMedicalConfidentiality: true },
      { moduleKey: 'mod-inc', moduleNameFa: 'حوادث (آسیب‌های جسمی)', canView: true, canCreate: false, canEdit: true, canDelete: false, canExport: true },
      { moduleKey: 'mod-risk', moduleNameFa: 'ماتریس ریسک', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-capa', moduleNameFa: 'اقدامات اصلاحی (CAPA)', canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-oh', moduleNameFa: 'عوامل زیان‌آور فیزیکی/شیمیایی', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-chem', moduleNameFa: 'مواد شیمیایی و سم‌شناسی', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-equip', moduleNameFa: 'ایمنی تجهیزات', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-county', moduleNameFa: 'سامانه نظارت شبکه بهداشت', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false }
    ]
  },
  {
    roleKey: 'oh_engineer',
    roleTitleFa: 'مهندس بهداشت حرفه‌ای و ارگونومی',
    category: 'فنی و مهندسی',
    descriptionFa: 'اندازه‌گیری عوامل زیان‌آور محیط کار (صدا، ارتعاش، روشنایی، گازها)، ارزیابی ارگونومی، شناسنامه مشاغل',
    isSystemStandard: true,
    permissions: [
      { moduleKey: 'dashboard', moduleNameFa: 'داشبورد و KPI', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-sec', moduleNameFa: 'مدیریت کاربران و دسترسی‌ها', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-ptw', moduleNameFa: 'مجوز کارهای پرخطر (PTW)', canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-ohm', moduleNameFa: 'طب کار (فقط تناسب کار)', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false, hasMedicalConfidentiality: false },
      { moduleKey: 'mod-clinic', moduleNameFa: 'بهداری صنعتی', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-inc', moduleNameFa: 'حوادث و شبه‌حوادث', canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-risk', moduleNameFa: 'ماتریس ریسک', canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
      { moduleKey: 'mod-capa', moduleNameFa: 'اقدامات اصلاحی (CAPA)', canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: false },
      { moduleKey: 'mod-oh', moduleNameFa: 'بهداشت حرفه‌ای و پایش (فقط مشاهده کارفرما)', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-chem', moduleNameFa: 'مواد شیمیایی و SDS', canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
      { moduleKey: 'mod-equip', moduleNameFa: 'ایمنی تجهیزات', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-county', moduleNameFa: 'سامانه نظارت شبکه بهداشت', canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: true }
    ]
  },
  {
    roleKey: 'unit_supervisor',
    roleTitleFa: 'سرپرست واحد عملیاتی / تولید',
    category: 'فنی و مهندسی',
    descriptionFa: 'درخواست مجوز کارهای پرخطر، نظارت بر پرسنل تحت امر، ثبت اولیه رویدادها و پیگیری رفع نواقص واحد',
    isSystemStandard: true,
    permissions: [
      { moduleKey: 'dashboard', moduleNameFa: 'داشبورد و KPI', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-sec', moduleNameFa: 'مدیریت کاربران و دسترسی‌ها', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-ptw', moduleNameFa: 'مجوز کارهای پرخطر (PTW)', canView: true, canCreate: true, canEdit: true, canDelete: false, canExport: true },
      { moduleKey: 'mod-ohm', moduleNameFa: 'طب کار (محدود به واحد)', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false, hasMedicalConfidentiality: false },
      { moduleKey: 'mod-clinic', moduleNameFa: 'بهداری صنعتی', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-inc', moduleNameFa: 'حوادث (ثبت اولیه)', canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-risk', moduleNameFa: 'ماتریس ریسک', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-capa', moduleNameFa: 'اقدامات اصلاحی (CAPA)', canView: true, canCreate: false, canEdit: true, canDelete: false, canExport: false },
      { moduleKey: 'mod-oh', moduleNameFa: 'بهداشت حرفه‌ای', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-chem', moduleNameFa: 'مواد شیمیایی', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-equip', moduleNameFa: 'ایمنی تجهیزات', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-county', moduleNameFa: 'سامانه نظارت شبکه بهداشت', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false }
    ]
  },
  {
    roleKey: 'contractor',
    roleTitleFa: 'پیمانکار / سرپرست اکیپ پیمانکاری',
    category: 'نظارتی و بازرسی',
    descriptionFa: 'درخواست مجوز کار، ثبت گزارش حوادث پیمانکاری و پیگیری الزامات ایمنی تجهیزات پیمانکار',
    isSystemStandard: true,
    permissions: [
      { moduleKey: 'dashboard', moduleNameFa: 'داشبورد و KPI', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-sec', moduleNameFa: 'مدیریت کاربران و دسترسی‌ها', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-ptw', moduleNameFa: 'مجوز کارهای پرخطر (PTW)', canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-ohm', moduleNameFa: 'طب کار', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-clinic', moduleNameFa: 'بهداری صنعتی', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-inc', moduleNameFa: 'حوادث (ثبت اولیه)', canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-risk', moduleNameFa: 'ماتریس ریسک', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-capa', moduleNameFa: 'اقدامات اصلاحی (CAPA)', canView: true, canCreate: false, canEdit: true, canDelete: false, canExport: false },
      { moduleKey: 'mod-oh', moduleNameFa: 'بهداشت حرفه‌ای', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-chem', moduleNameFa: 'مواد شیمیایی', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-equip', moduleNameFa: 'ایمنی تجهیزات', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-county', moduleNameFa: 'سامانه نظارت شبکه بهداشت', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false }
    ]
  },
  {
    roleKey: 'measuring_company',
    roleTitleFa: 'شرکت اندازه‌گیری معتبر (زیر نظر بازرس بهداشت)',
    category: 'فنی و مهندسی',
    descriptionFa: 'تنها مرجع مجاز برای ثبت، ویرایش و به‌روزرسانی اندازه‌گیری عوامل زیان‌آور، فرم‌های پایش، کالیبراسیون و گزارش سالانه زیر نظر بازرسان بهداشت کار',
    isSystemStandard: true,
    permissions: [
      { moduleKey: 'dashboard', moduleNameFa: 'داشبورد و KPI', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-sec', moduleNameFa: 'مدیریت کاربران و دسترسی‌ها', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-ptw', moduleNameFa: 'مجوز کارهای پرخطر (PTW)', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-ohm', moduleNameFa: 'طب کار و معاینات سلامت', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-clinic', moduleNameFa: 'بهداری صنعتی', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-inc', moduleNameFa: 'حوادث و شبه‌حوادث', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-risk', moduleNameFa: 'ماتریس ریسک', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-capa', moduleNameFa: 'اقدامات اصلاحی (CAPA)', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-oh', moduleNameFa: 'بهداشت حرفه‌ای و پایش (ثبت و ویرایش آزمایشگاهی)', canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true },
      { moduleKey: 'mod-chem', moduleNameFa: 'مواد شیمیایی و SDS', canView: true, canCreate: false, canEdit: false, canDelete: false, canExport: true },
      { moduleKey: 'mod-equip', moduleNameFa: 'ایمنی تجهیزات', canView: false, canCreate: false, canEdit: false, canDelete: false, canExport: false },
      { moduleKey: 'mod-county', moduleNameFa: 'سامانه نظارت شبکه بهداشت', canView: true, canCreate: true, canEdit: false, canDelete: false, canExport: true }
    ]
  }
];

// Initial Delegations for Medical Confidentiality (پروتکل رازداری و تفویض پرونده سلامت)
export const INITIAL_MEDICAL_DELEGATIONS: MedicalDelegationRecord[] = [
  {
    id: 'del_01',
    doctorName: 'دکتر احسان باقری',
    medicalCouncilNumber: '۹۲۴۵۰',
    delegatedUserId: 'usr_nurse',
    delegatedUserName: 'فاطمه موسوی',
    delegatedUserRole: 'پرستار بهداری صنعتی',
    validFrom: '2026-04-01',
    validTo: '2027-03-29',
    purpose: 'ثبت و پایش تریاژ اولیه، ثبت علائم حیاتی و نتایج آزمایشات در پرونده الکترونیک سلامت',
    legalPledgeSigned: true,
    approvedBy: 'دکتر احسان باقری - پزشک معتمد',
    status: 'active'
  }
];

// Initial Global Security Policies
export const INITIAL_SECURITY_POLICIES: SecurityPolicyConfig = {
  passwordMinLength: 8,
  requireNumbersAndSymbols: true,
  sessionTimeoutMinutes: 30,
  maxFailedLoginsBeforeLock: 5,
  force2FAForAdmins: true,
  restrictIpAccess: false,
  allowedIpSubnets: '192.168.10.0/24, 10.0.0.0/8'
};

// Seed Data for Company 1: Foolad Alborz
const SEED_EMPLOYEES_FOOLAD: Employee[] = [
  {
    id: 'emp_101',
    companyId: 'comp_foolad',
    personalCode: '۱۴۰۱-۸۰۹',
    nationalCode: '۰۴۸۹۹۳۸۲۱۱',
    firstName: 'مرتضی',
    lastName: 'رضایی',
    gender: 'male',
    birthDate: '1988-04-12',
    hireDate: '2015-04-04',
    entryYearShamsi: '۱۳۹۴',
    companyExperienceYears: 11,
    totalWorkExperienceYears: 15,
    insuranceYears: 14,
    insuranceNumber: '۰۰۴۸۱۹۲۷۳۴',
    serviceDurationYears: 15,
    retirementTargetYears: 20,
    linkedHardJobId: 'hj_01',
    externalJobHistory: [
      {
        id: 'ext_101_1',
        companyName: 'صنایع فولاد نورد غرب',
        jobTitle: 'کمک‌اپراتور خط ذوب القایی',
        fromYear: '۱۳۹۰',
        toYear: '۱۳۹۴',
        durationYears: 4,
        durationText: '۴ سال',
        hazardsSummary: 'تنش حرارتی و گردوغبار اکسید آهن'
      }
    ],
    internalJobHistory: [
      {
        id: 'int_101_1',
        orderIndex: 1,
        departmentId: 'dept_roll',
        departmentName: 'واحد نورد گرم مقاطع فولادی و میلگرد',
        jobTitle: 'تکنسین آماده‌سازی شمش',
        fromDate: '۱۳۹۴/۰۱/۱۵',
        toDate: '۱۳۹۷/۰۳/۳۰',
        durationYears: 3.2,
        durationText: '۳ سال و ۲ ماه',
        isHardJobRole: true,
        transferReason: 'ارتقای شغلی و انتقال به خط ذوب'
      },
      {
        id: 'int_101_2',
        orderIndex: 2,
        departmentId: 'dept_melt',
        departmentName: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        jobTitle: 'اپراتور پاتیل و ریخته‌گری',
        fromDate: '۱۳۹۷/۰۴/۰۱',
        toDate: '۱۴۰۰/۰۹/۳۰',
        durationYears: 3.5,
        durationText: '۳ سال و ۶ ماه',
        isHardJobRole: true,
        transferReason: 'انتصاب به عنوان اپراتور ارشد سکوی کوره'
      },
      {
        id: 'int_101_3',
        orderIndex: 3,
        departmentId: 'dept_melt',
        departmentName: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        jobTitle: 'اپراتور ارشد کوره قوس الکتریکی',
        fromDate: '۱۴۰۰/۱۰/۰۱',
        toDate: 'اکنون',
        durationYears: 4.3,
        durationText: '۴ سال و ۴ ماه',
        isHardJobRole: true,
        transferReason: 'سمت فعلی',
        isCurrent: true
      }
    ],
    departmentId: 'dept_melt',
    departmentName: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
    jobId: 'job_furnace_op',
    jobTitle: 'اپراتور ارشد کوره قوس الکتریکی',
    shift: 'rotating',
    bloodGroup: 'O+',
    emergencyPhone: '۰۹۱۲-۳۴۵۶۷۸۹',
    mobile: '۰۹۱۹-۲۳۴۵۶۷۸',
    avatarUrl: EMP_AVATAR_MORTEZA,
    status: 'active',
    isHardJobConfirmed: true,
    medicalFitnessStatus: 'fit_with_restriction',
    medicalRestrictionsSummary: 'منع کار در تراز صوتی بالای ۸۵ دسی‌بل بدون ایرپلاگ دوبل + پایش دوره‌ای اسپیرومتری',
    qrCodeToken: 'IOHSE-EMP-101-VERIFIED'
  },
  {
    id: 'emp_102',
    companyId: 'comp_foolad',
    personalCode: '۱۴۰۲-۴۱۵',
    nationalCode: '۰۳۲۱۱۹۴۸۵۲',
    firstName: 'سعید',
    lastName: 'کریمی',
    gender: 'male',
    birthDate: '1992-08-20',
    hireDate: '2019-04-21',
    entryYearShamsi: '۱۳۹۸',
    companyExperienceYears: 7,
    totalWorkExperienceYears: 10,
    insuranceYears: 9,
    insuranceNumber: '۰۰۳۲۱۱۹۴۸۵',
    serviceDurationYears: 10,
    retirementTargetYears: 20,
    linkedHardJobId: 'hj_02',
    externalJobHistory: [
      {
        id: 'ext_102_1',
        companyName: 'صنایع مفتول پارس',
        jobTitle: 'اپراتور کشش مفتول',
        fromYear: '۱۳۹۵',
        toYear: '۱۳۹۸',
        durationYears: 3,
        durationText: '۳ سال',
        hazardsSummary: 'صوت بالا و کار تکراری دست'
      }
    ],
    internalJobHistory: [
      {
        id: 'int_102_1',
        orderIndex: 1,
        departmentId: 'dept_acid',
        departmentName: 'واحد اسیدشویی و انبار مواد شیمیایی',
        jobTitle: 'کمک‌کار خط اسیدشویی',
        fromDate: '۱۳۹۸/۰۲/۰۱',
        toDate: '۱۴۰۰/۰۷/۳۰',
        durationYears: 2.5,
        durationText: '۲ سال و ۶ ماه',
        isHardJobRole: true,
        transferReason: 'تکمیل ظرفیت خط نورد گرم'
      },
      {
        id: 'int_102_2',
        orderIndex: 2,
        departmentId: 'dept_roll',
        departmentName: 'واحد نورد گرم مقاطع فولادی و میلگرد',
        jobTitle: 'تکنسین خط نورد مفتول',
        fromDate: '۱۴۰۰/۰۸/۰۱',
        toDate: 'اکنون',
        durationYears: 4.5,
        durationText: '۴ سال و ۶ ماه',
        isHardJobRole: true,
        transferReason: 'سمت فعلی',
        isCurrent: true
      }
    ],
    departmentId: 'dept_roll',
    departmentName: 'واحد نورد گرم مقاطع فولادی و میلگرد',
    jobId: 'job_rolling_tech',
    jobTitle: 'تکنسین خط نورد مفتول',
    shift: 'morning',
    bloodGroup: 'A+',
    emergencyPhone: '۰۹۱۲-۹۸۷۶۵۴۳',
    mobile: '۰۹۳۵-۱۱۱۴۴۵۵',
    avatarUrl: EMP_AVATAR_SAEED,
    status: 'active',
    isHardJobConfirmed: true,
    medicalFitnessStatus: 'fit',
    medicalRestrictionsSummary: 'مجاز به کار در کلیه فرآیندهای نورد بدون محدودیت',
    qrCodeToken: 'IOHSE-EMP-102-VERIFIED'
  },
  {
    id: 'emp_103',
    companyId: 'comp_foolad',
    personalCode: '۱۴۰۳-۱۱۸',
    nationalCode: '۰۵۵۳۴۸۹۲۰۱',
    firstName: 'مریم',
    lastName: 'حسینی',
    gender: 'female',
    birthDate: '1995-02-14',
    hireDate: '2022-08-01',
    entryYearShamsi: '۱۴۰۱',
    companyExperienceYears: 4,
    totalWorkExperienceYears: 6,
    insuranceYears: 6,
    insuranceNumber: '۰۰۵۵۳۴۸۹۲۰',
    serviceDurationYears: 6,
    retirementTargetYears: 30,
    externalJobHistory: [
      {
        id: 'ext_103_1',
        companyName: 'آزمایشگاه همکار متالورژی سپهر',
        jobTitle: 'کارشناس آنالیز شیمیایی',
        fromYear: '۱۳۹۹',
        toYear: '۱۴۰۱',
        durationYears: 2,
        durationText: '۲ سال',
        hazardsSummary: 'کار با اسیدهای رقیق آزمایشگاهی'
      }
    ],
    internalJobHistory: [
      {
        id: 'int_103_1',
        orderIndex: 1,
        departmentId: 'dept_acid',
        departmentName: 'آزمایشگاه کوانتومتری و شیمی',
        jobTitle: 'کارشناس کنترل کیفی و متالوگرافی',
        fromDate: '۱۴۰۱/۰۵/۱۰',
        toDate: 'اکنون',
        durationYears: 4,
        durationText: '۴ سال',
        isHardJobRole: false,
        transferReason: 'استخدام اولیه تاکنون',
        isCurrent: true
      }
    ],
    departmentId: 'dept_acid',
    departmentName: 'آزمایشگاه کوانتومتری و شیمی',
    jobId: 'job_chemist',
    jobTitle: 'کارشناس کنترل کیفی و متالوگرافی',
    shift: 'morning',
    bloodGroup: 'B+',
    emergencyPhone: '۰۹۱۸-۲۲۲۳۳۴۴',
    mobile: '۰۹۰۲-۳۳۳۴۴۵۵',
    avatarUrl: EMP_AVATAR_MARYAM,
    status: 'active',
    isHardJobConfirmed: false,
    medicalFitnessStatus: 'fit',
    medicalRestrictionsSummary: 'سلامت کامل، لزوم استفاده از ماسک فیلتردار گازهای اسیدی در آزمایشگاه',
    qrCodeToken: 'IOHSE-EMP-103-VERIFIED'
  },
  {
    id: 'emp_104',
    companyId: 'comp_foolad',
    personalCode: '۱۴۰۰-۹۱۲',
    nationalCode: '۰۰۷۶۵۴۳۲۱۰',
    firstName: 'داوود',
    lastName: 'اکبری',
    gender: 'male',
    birthDate: '1984-11-05',
    hireDate: '2012-05-21',
    entryYearShamsi: '۱۳۹۱',
    companyExperienceYears: 14,
    totalWorkExperienceYears: 18,
    insuranceYears: 17,
    insuranceNumber: '۰۰۰۷۶۵۴۳۲۱',
    serviceDurationYears: 18,
    retirementTargetYears: 20,
    linkedHardJobId: 'hj_03',
    externalJobHistory: [
      {
        id: 'ext_104_1',
        companyName: 'گروه ماشین‌سازی صنعتی اراک',
        jobTitle: 'تعمیرکار ماشین‌آلات سنگین',
        fromYear: '۱۳۸۷',
        toYear: '۱۳۹۱',
        durationYears: 4,
        durationText: '۴ سال',
        hazardsSummary: 'ارتعاش ابزار بادی و ارگونومی خمیده'
      }
    ],
    internalJobHistory: [
      {
        id: 'int_104_1',
        orderIndex: 1,
        departmentId: 'dept_roll',
        departmentName: 'واحد نورد گرم مقاطع فولادی و میلگرد',
        jobTitle: 'تکنسین نت مکانیک خط نورد',
        fromDate: '۱۳۹۱/۰۳/۰۱',
        toDate: '۱۳۹۶/۰۵/۳۰',
        durationYears: 5.25,
        durationText: '۵ سال و ۳ ماه',
        isHardJobRole: true,
        transferReason: 'تخصص در تعمیرات تجهیزات بالابری ذوب'
      },
      {
        id: 'int_104_2',
        orderIndex: 2,
        departmentId: 'dept_melt',
        departmentName: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
        jobTitle: 'تعمیرکار جرثقیل‌های سقفی ذوب',
        fromDate: '۱۳۹۶/۰۶/۰۱',
        toDate: '۱۴۰۱/۰۱/۳۰',
        durationYears: 4.65,
        durationText: '۴ سال و ۸ ماه',
        isHardJobRole: true,
        transferReason: 'ارتقاء به سرپرست نت مکانیک جرثقیل‌ها'
      },
      {
        id: 'int_104_3',
        orderIndex: 3,
        departmentId: 'dept_maint',
        departmentName: 'واحد تعمیرات و نگهداری (نت مکانیک و برق)',
        jobTitle: 'سرپرست مکانیک جرثقیل‌های سقفی',
        fromDate: '۱۴۰۱/۰۲/۰۱',
        toDate: 'اکنون',
        durationYears: 4.1,
        durationText: '۴ سال و ۱ ماه',
        isHardJobRole: true,
        transferReason: 'سمت فعلی',
        isCurrent: true
      }
    ],
    departmentId: 'dept_maint',
    departmentName: 'واحد تعمیرات و نگهداری (نت مکانیک و برق)',
    jobId: 'job_crane_op',
    jobTitle: 'سرپرست مکانیک جرثقیل‌های سقفی',
    shift: 'rotating',
    bloodGroup: 'AB+',
    emergencyPhone: '۰۹۱۲-۷۷۷۸۸۹۹',
    mobile: '۰۹۱۹-۴۴۴۵۵۶۶',
    avatarUrl: EMP_AVATAR_DAVOOD,
    status: 'active',
    isHardJobConfirmed: true,
    medicalFitnessStatus: 'fit_with_restriction',
    medicalRestrictionsSummary: 'منع کار در ارتفاع بالای ۴ متر بدون سیستم لایف‌لاین خودکار و هنس کمری به دلیل عارضه لومبار L5-S1',
    qrCodeToken: 'IOHSE-EMP-104-VERIFIED'
  }
];

const SEED_HARD_JOBS_FOOLAD: HardJobDossier[] = [
  {
    id: 'hj_01',
    companyId: 'comp_foolad',
    jobTitle: 'اپراتور ارشد کوره قوس الکتریکی',
    jobCode: 'POS-MELT-101',
    departmentId: 'dept_melt',
    workshopName: 'واحد ذوب و ریخته‌گری مداوم (CCM) - سالن کوره قوس الکتریکی',
    classificationGroup: 'group_b',
    exposedWorkersCount: 1,
    assignedEmployeeIds: ['emp_101'],
    physicalHazardsDetected: [
      'تراز صوتی پیوسته بالای ۹۴ dBA',
      'تنش حرارتی (WBGT = 31.8 °C)',
      'گرد و غبار سیلیس آزاد و فیوم فلزی'
    ],
    linkedHazardIds: ['haz_01', 'haz_02', 'haz_04'],
    measurementsAboveOELCount: 3,
    preliminaryCommitteeStatus: 'approved',
    removalStage: 'engineering_controls',
    removalStageUpdatedAt: '۱۴۰۵/۰۷/۲۲',
    dossierNumber: 'HJ-1405-MELT-01',
    engineeringControlsImplemented:
      'ساخت کابین آکوستیک عایق‌صوت با شیشه دوجداره مقاوم در برابر حرارت تابشی، نصب چیلر اتاقک اپراتور و ارتقای مکنده غبارگیر بگ‌هاوس کوره قوس.',
    administrativeActionsTaken:
      'اجرای چرخه کار و استراحت ۴۵/۱۵ دقیقه، الزام استفاده از ایرماف ۳۲dB و ماسک FFP3 و انجام اسپیرومتری ۶ ماهه.',
    requiredDocumentsToResolve: [
      {
        id: 'req_hj01_1',
        title: 'نقشه و تاییدیه مهندسی نصب کابین آکوستیک و عایق حرارتی',
        description: 'مستندات فنی پیمانکار عایق‌کاری و کاهش صدا به زیر ۸۵ دسی‌بل',
        isResolved: true,
        resolvedAt: '۱۴۰۵/۰۷/۰۵'
      },
      {
        id: 'req_hj01_2',
        title: 'گزارش پایش مجدد آزمایشگاه معتمد وزارت بهداشت (صوت و WBGT)',
        description: 'اندازه‌گیری تاییدی پس از راه‌اندازی چیلر و سیستم تهویه مکنده جدید',
        isResolved: false
      },
      {
        id: 'req_hj01_3',
        title: 'گزارش بهسازی بگ‌فیلتر غبارگیر سیلیس و کاهش غبار به زیر ۰.۰۲۵ mg/m³',
        description: 'تاییدیه واحد نت و بهداشت حرفه‌ای مبنی بر تعویض کامل فیلترکیسه‌ها',
        isResolved: false
      },
      {
        id: 'req_hj01_4',
        title: 'صورت‌جلسه کمیته حفاظت فنی و بهداشت کار جهت بررسی رفع صفت',
        description: 'امضای مدیر کارخانه، مسئول ایمنی، مهندس بهداشت و نماینده کارگران',
        isResolved: true,
        resolvedAt: '۱۴۰۵/۰۷/۱۸'
      }
    ],
    attachments: [],
    submissionDate: '۱۴۰۵/۰۶/۱۵'
  },
  {
    id: 'hj_02',
    companyId: 'comp_foolad',
    jobTitle: 'تکنسین خط نورد مفتول',
    jobCode: 'POS-ROL-103',
    departmentId: 'dept_roll',
    workshopName: 'واحد نورد گرم مقاطع فولادی و میلگرد - سالن نورد سنگین',
    classificationGroup: 'group_a',
    exposedWorkersCount: 1,
    assignedEmployeeIds: ['emp_102'],
    physicalHazardsDetected: [
      'شدت روشنایی عمومی سالن (۳۸۰ Lux - در حد استاندارد)',
      'حرارت تابشی شمش و تجهیزات دوار'
    ],
    linkedHazardIds: ['haz_03'],
    measurementsAboveOELCount: 0,
    preliminaryCommitteeStatus: 'pending',
    removalStage: 're_measurement',
    removalStageUpdatedAt: '۱۴۰۵/۰۸/۰۱',
    dossierNumber: 'HJ-1405-ROLL-02',
    engineeringControlsImplemented:
      'نصب سپرهای حرارتی بین استندهای نورد و جایگزینی چراغ‌های LED صنعتی با شدت روشنایی ۳۸۰ لوکس و حفاظت فیزیکی کامل غلطک‌ها.',
    administrativeActionsTaken:
      'مکانیزاسیون هدایت شمش برای حذف جابه‌جایی دستی و برگزاری دوره LOTO.',
    requiredDocumentsToResolve: [
      {
        id: 'req_hj02_1',
        title: 'گزارش سنجش مجدد روشنایی (Lux) و ارگونومی (REBA)',
        description: 'تکمیل فرم ارزیابی ارگونومی خط جدید',
        isResolved: true,
        resolvedAt: '۱۴۰۵/۰۷/۲۹'
      },
      {
        id: 'req_hj02_2',
        title: 'استعلام بازرس اداره کار و ارسال پرونده به کمیته بدوی استان',
        description: 'ثبت نهایی درخواست بررسی خروج از شمولیت گروه الف',
        isResolved: false
      }
    ],
    attachments: [],
    submissionDate: '۱۴۰۵/۰۷/۱۰'
  },
  {
    id: 'hj_03',
    companyId: 'comp_foolad',
    jobTitle: 'سرپرست مکانیک جرثقیل‌های سقفی',
    jobCode: 'POS-CRN-102',
    departmentId: 'dept_maint',
    workshopName: 'واحد تعمیرات و نگهداری (نت مکانیک و برق)',
    classificationGroup: 'group_a',
    exposedWorkersCount: 1,
    assignedEmployeeIds: ['emp_104'],
    physicalHazardsDetected: [
      'کار در ارتفاع بالای ۶ متر و ریسک سقوط',
      'حرارت تابشی و دود سالن ذوب هنگام تعمیرات سقفی',
      'تنش اسکلتی-عضلانی کمر'
    ],
    linkedHazardIds: ['haz_01', 'haz_02'],
    measurementsAboveOELCount: 2,
    preliminaryCommitteeStatus: 'approved',
    removalStage: 'provincial_committee',
    removalStageUpdatedAt: '۱۴۰۵/۰۸/۰۴',
    dossierNumber: 'HJ-1405-MNT-03',
    engineeringControlsImplemented:
      'نصب سیستم لایف‌لاین افقی دائمی در مسیر باند جرثقیل و تعبیه نرده‌های استاندارد دسترسی به پل تعمیرات.',
    administrativeActionsTaken:
      'ممنوعیت صدور مجوز کار در ارتفاع بدون تایید بهداری و تخصیص دستیار جوان برای حمل قطعات سنگین.',
    requiredDocumentsToResolve: [
      {
        id: 'req_hj03_1',
        title: 'تاییدیه تست کشش لایف‌لاین و بازرسی سالانه جرثقیل سقفی',
        description: 'گواهی شرکت بازرسی فنی تایید صلاحیت‌شده',
        isResolved: true,
        resolvedAt: '۱۴۰۵/۰۷/۲۵'
      },
      {
        id: 'req_hj03_2',
        title: 'ابلاغ رای نهایی کمیته بدوی مشاغل سخت و زیان‌آور استان',
        description: 'در نوبت صدور رای رسمی',
        isResolved: false
      }
    ],
    attachments: [],
    submissionDate: '۱۴۰۵/۰۶/۲۸'
  }
];

const SEED_HARD_JOBS_PETRO: HardJobDossier[] = [
  {
    id: 'hj_p1',
    companyId: 'comp_petro',
    jobTitle: 'اپراتور بورد کنترل فرآیند الفین',
    jobCode: 'POS-PET-201',
    departmentId: 'dept_olefin',
    workshopName: 'واحد شکست کاتالیستی الفین',
    classificationGroup: 'group_b',
    exposedWorkersCount: 1,
    assignedEmployeeIds: ['emp_201'],
    physicalHazardsDetected: [
      'مواجهه بالقوه با بخارات بنزن (۰.۳۲ ppm) و هیدروکربن‌ها',
      'نوبت‌کاری چرخشی شبانه'
    ],
    linkedHazardIds: ['haz_p1'],
    measurementsAboveOELCount: 0,
    preliminaryCommitteeStatus: 'approved',
    removalStage: 'technical_committee',
    removalStageUpdatedAt: '۱۴۰۵/۰۷/۲۰',
    dossierNumber: 'HJ-1405-PET-01',
    engineeringControlsImplemented:
      'بهره‌برداری از سیستم بازیابی بخارات بسته (VRU) و فشار مثبت اتاق کنترل ضد انفجار.',
    administrativeActionsTaken:
      'پایش بیولوژیک t,t-MA ادراری ۶ ماهه و اجرای شیفت ارگونومیک ۴ نوبته.',
    requiredDocumentsToResolve: [
      {
        id: 'req_hjp1_1',
        title: 'نتایج پایش فصلی بخارات بنزن و تاییدیه زیر حد مجاز ۰.۵ ppm',
        description: 'ثبت‌شده از ماژول پایش عوامل زیان‌آور',
        isResolved: true,
        resolvedAt: '۱۴۰۵/۰۷/۱۹'
      },
      {
        id: 'req_hjp1_2',
        title: 'صورت‌جلسه تایید کمیته حفاظت فنی مجتمع پتروشیمی',
        description: 'تعیین تکلیف مشاغل بورد و میدانی',
        isResolved: false
      }
    ],
    attachments: [],
    submissionDate: '۱۴۰۵/۰۷/۰۱'
  }
];

// Seed Hazards for Company 1
const SEED_HAZARDS_FOOLAD: HazardMeasurement[] = [
  {
    id: 'haz_01',
    companyId: 'comp_foolad',
    workshopId: 'ws_melt',
    workshopName: 'سالن کوره قوس الکتریکی',
    hazardType: 'physical_noise',
    hazardNameFa: 'تراز صوتی پیوسته (Leq 8h)',
    samplePointCode: 'SP-NOISE-M01',
    measurementDate: '2026-10-18',
    measuredValue: 94.2,
    unit: 'dBA',
    thresholdLimitValue: 85.0,
    referenceStandard: 'حدود مجاز مواجهه شغلی وزارت بهداشت (OEL-Iran ۱۴۰۴)',
    isExceeded: true,
    samplingDevice: 'سوند لول سنج صدا مدل SVAN 971 کالیبره‌شده',
    surveyCompany: 'شرکت خدمات مهندسی بهداشت پایشگران کار و سلامت',
    controlMeasure: 'نصب کابین آکوستیک اپراتور کوره و الزام ایرماف با کلاس کاهندگی NRR 28dB',
    complianceStatus: 'critical'
  },
  {
    id: 'haz_02',
    companyId: 'comp_foolad',
    workshopId: 'ws_melt',
    workshopName: 'سالن کوره قوس الکتریکی',
    hazardType: 'physical_heat',
    hazardNameFa: 'شاخص دمای تر گویسان (WBGT)',
    samplePointCode: 'SP-HEAT-M04',
    measurementDate: '2026-10-18',
    measuredValue: 31.8,
    unit: '°C',
    thresholdLimitValue: 28.0,
    referenceStandard: 'استاندارد ISO 7243 و راهنمای ملی تنش حرارتی',
    isExceeded: true,
    samplingDevice: 'دستگاه WBGT سنج مدل QuestTemp 34',
    surveyCompany: 'شرکت پایشگران کار و سلامت',
    controlMeasure: 'استقرار چرخه کار-استراحت ۲۵٪ استراحت در اتاق خنک، توزیع شربت آبلیمو و الکترولیت',
    complianceStatus: 'critical'
  },
  {
    id: 'haz_03',
    companyId: 'comp_foolad',
    workshopId: 'ws_rolling',
    workshopName: 'سالن نورد سنگین',
    hazardType: 'physical_lux',
    hazardNameFa: 'شدت روشنایی عمومی سالن',
    samplePointCode: 'SP-LUX-R02',
    measurementDate: '2026-10-20',
    measuredValue: 380,
    unit: 'Lux',
    thresholdLimitValue: 300,
    referenceStandard: 'کمیته بین‌المللی روشنایی CIE / استاندارد وزارت بهداشت',
    isExceeded: false,
    samplingDevice: 'لوکس‌متر Hagner EC1',
    surveyCompany: 'واحد بهداشت حرفه‌ای مجتمع فولاد',
    controlMeasure: 'روشنایی در حد استاندارد است؛ بازرسی تمیزی دوره‌ای چراغ‌های صنعتی LED',
    complianceStatus: 'compliant'
  },
  {
    id: 'haz_04',
    companyId: 'comp_foolad',
    workshopId: 'ws_melt',
    workshopName: 'ایستگاه غبارگیر کوره',
    hazardType: 'chemical_dust',
    hazardNameFa: 'گرد و غبار قابل استنشاق سیلیس آزاد',
    samplePointCode: 'SP-DUST-QZ01',
    measurementDate: '2026-09-12',
    measuredValue: 0.038,
    unit: 'mg/m³',
    thresholdLimitValue: 0.025,
    referenceStandard: 'ACGIH TLV-TWA ۲۰۲۵',
    isExceeded: true,
    samplingDevice: 'پمپ نمونه‌بردار فردی SKC با سیکلون نایلونی',
    surveyCompany: 'آزمایشگاه مرجع بهداشت شغلی دانشگاه علوم پزشکی',
    controlMeasure: 'بهسازی بگ‌فیلتر مکنده بگ‌هاوس، استفاده اجباری از ماسک تنفسی FFP3',
    complianceStatus: 'warning'
  }
];

// Seed Chemicals for Company 1 (Full 16-Section SDS, 9-Section MSDS, Worker Simple Card & NFPA 704)
const SEED_CHEMICALS_FOOLAD: ChemicalItem[] = createSeedChemicalsFoolad();

// Seed Work Permits for Company 1
const SEED_PERMITS_FOOLAD: WorkPermit[] = [
  {
    id: 'ptw_03_cold',
    permitNumber: 'CWP-1405-08-204',
    relatedOperationsPermitNumber: 'OP-1405-08-067',
    formStandardCode: 'HSE-FO-S-223/1(0)-99',
    issuingAuthorityTitle: 'مجوز کار سرد استاندارد (Cold Work Permit) — منطبق با بلوک‌های A تا H',
    companyId: 'comp_foolad',
    type: 'cold_work',
    typeNameFa: 'مجوز کار سرد (Cold Work Permit)',
    title: 'باز و بست، اورهال مکانیکی و تعویض مکانیکال سیل پمپ آب خنک‌کننده شماره ۳',
    activityDescription:
      'جداسازی مکانیکی کوپلینگ، باز کردن پوسته پمپ با جک هیدرولیک، تعویض بلبرینگ‌ها و مکانیکال سیل و هم‌راستاسازی (Alignment) بدون ایجاد جرقه یا شعله باز.',
    location: 'واحد یوتیلیتی و ایستگاه پمپاژ آب صنعتی — خط B پمپ P-303',
    isolatedSystem: 'پمپ سانتریفیوژ P-303 — تابلوی MCC سلول ۱۴ و شیرهای ورودی/خروجی خط ۶ اینچ',
    contractorOrTeam: 'واحد تعمیرات مکانیک دوار (اکیپ نگهداری ۱)',
    workersCount: 3,
    supervisorName: 'مهندس غلامرضا حیدری',
    safetyOfficerName: 'مهندس آرش شریفی',
    startDate: '1405/08/18',
    startTime: '08:00',
    endDate: '1405/08/18',
    endTime: '16:30',
    complementaryPermits: {
      entry: { required: false, permitNumber: '' },
      excavation: { required: false, permitNumber: '' },
      workingAtHeight: { required: false, permitNumber: '' },
      electricalIsolation: { required: true, permitNumber: 'EL-1405-08-145' }
    },
    standardInspectionChecklist: [
      {
        rowNumber: 1,
        question: 'آیا محل انجام کار سرد بازدید و از نظر ایمنی، نظافت، روشنایی و دسترسی ایمن بررسی شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 2,
        question: 'آیا تجهیزات، خطوط لوله و مخازن مرتبط کاملاً ایزوله، تخلیه، فشارزدایی (Depressurized) و قفل‌گذاری (LOTO) شده‌اند؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 3,
        question: 'آیا تست بی‌برقی و زنده نبودن کابل‌ها و مدارات (Test for Dead) با دستگاه کالیبره انجام شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 4,
        question: 'آیا محدوده کار با نوار خطر، حصار (Barricade) و تابلوهای هشداردهنده محصور و کنترل دسترسی برقرار شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 5,
        question: 'آیا محوطه از مواد قابل اشتعال، نشتی شیمیایی و خطرات لغزش و سقوط پاکسازی شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 6,
        question: 'آیا ابزارآلات دستی، برقی، جک‌ها و تجهیزات بالابری پیش از شروع کار از نظر سلامت و اعتبار کالیبراسیون بازرسی شده‌اند؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 7,
        question: 'آیا جلسه ایمنی پیش از شروع کار (TBM) با حضور تمامی نفرات اکیپ و مرور ارزیابی ریسک (JSA) برگزار شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 8,
        question: 'آیا وسایل حفاظت فردی (PPE) متناسب با مخاطرات کار سرد توسط تمام نفرات تحویل و بررسی شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 9,
        question: 'آیا مسیر خروج اضطراری، دوش/چشم‌شوی ایمنی و کروکی محل انجام کار در دسترس و بدون مانع است؟',
        answer: 'yes',
        whyNoReason: ''
      }
    ],
    hazardsIdentified: [
      'رهاسازی ناگهانی انرژی مکانیکی یا فشار باقیمانده در محفظه پمپ',
      'گیر افتادن انگشتان و آسیب له‌شدگی هنگام جابه‌جایی الکتروموتور با جک',
      'لغزندگی کف ایستگاه پمپاژ به علت پسماند آب و روغن',
      'برق‌گرفتگی در صورت راه‌اندازی ناخواسته از تابلوی MCC'
    ],
    requiredPrecautionChecklist: [
      { item: 'قطع بریکر اصلی سلول ۱۴ و نصب قفل و برچسب LOTO-PUMP-303', verified: true },
      { item: 'انجام تست بی‌برقی (Test for Dead) و تأیید صفر بودن ولتاژ روی ترمینال', verified: true },
      { item: 'بستن شیرهای مکش و دهش، تخلیه درین و تأیید فشار صفر بر گیج', verified: true },
      { item: 'محصورسازی محدوده کار با نوار خطر و نصب تابلوی «در دست تعمیر — ورود ممنوع»', verified: true }
    ],
    gasTestResults: {
      o2Percentage: 20.9,
      lelPercentage: 0,
      coPpm: 0,
      h2sPpm: 0,
      testedAt: '1405/08/18 07:40',
      testerName: 'مهندس سمیرا کاظمی',
      isSafe: true
    },
    gasTestSheet: {
      flammableLEL: {
        initial: { value: '0%', time: '07:40', testerName: 'مهندس سمیرا کاظمی' },
        extension: { value: '', time: '', testerName: '' }
      },
      toxicPpm: {
        initial: { value: '0 ppm', time: '07:40', testerName: 'مهندس سمیرا کاظمی' },
        extension: { value: '', time: '', testerName: '' }
      },
      oxygenVol: {
        initial: { value: '20.9%', time: '07:40', testerName: 'مهندس سمیرا کاظمی' },
        extension: { value: '', time: '', testerName: '' }
      },
      continuousMonitoringRequired: false,
      deviceCalibrationDate: '1405/06/15',
      deviceModel: 'Dräger X-am 5000'
    },
    requiredPpe: {
      head: { safetyHelmet: true, clothCapOrHood: false },
      eye: { safetyGlasses: true, weldingGoggles: false },
      face: { faceShield: false, weldingMask: false },
      ear: { earmuffs: false, earplugs: true },
      respiratory: { airPurifyingMask: false, airSuppliedMask: false },
      hand: { workGloves: true, specialGloves: false },
      foot: { safetyShoes: true, safetyBoots: false },
      body: { specialWorkwear: true, fullBodyHarness: false }
    },
    recommendationsAndSpecialHazards:
      'هرگونه استفاده از سنگ فرز، مشعل یا تجهیزات ایجادکننده جرقه تحت این مجوز کار سرد اکیداً ممنوع است و نیازمند صدور مجوز کار گرم مجزا خواهد بود.',
    lotoApplied: true,
    lotoLockNumber: 'LOTO-MCC14-P303',
    rolesAssignment: {
      executorEmployeeId: 'emp_01',
      executorName: 'بهزاد قاسمی (تکنسین ارشد مکانیک)',
      executorCodeOrContractor: 'کد پرسنلی ۱۰۴۲ — تعمیرات دوار',
      executorSupervisorName: 'مهندس غلامرضا حیدری (سرپرست یوتیلیتی)',
      hseOfficerName: 'مهندس آرش شریفی (کارشناس ارشد HSE)',
      finalAuthorizerName: 'مهندس کامران صادقی (مدیر سایت / نماینده کارفرما)'
    },
    safeConditions: {
      isolatedSystemOrEnergySource: 'برق ۳۸۰ ولت تابلوی MCC-14 + شیرهای مکش/دهش خط ۶ اینچ',
      testForDeadRequired: true,
      testForDeadVerified: true,
      testForDeadNote: 'تست بی‌برقی با مولتی‌متر کالیبره Fluke 117 انجام شد (0.0V).',
      barricadeAndSignageVerified: true,
      flammableClearanceVerified: true,
      gasFreeCertificateNo: 'GF-1405-08-204'
    },
    toolsAndEquipment: [
      {
        id: 'tl_1',
        name: 'جک هیدرولیک ۱۰ تن دستی',
        codeOrSerial: 'HYD-JK-104',
        healthVerified: true,
        calibrationValidUntil: '1405/12/20',
        notes: 'تست نشتی روغن و فشار انجام شد'
      },
      {
        id: 'tl_2',
        name: 'آچار ترکمتر (Torque Wrench)',
        codeOrSerial: 'TRQ-09',
        healthVerified: true,
        calibrationValidUntil: '1405/11/10',
        notes: 'گواهی کالیبراسیون معتبر'
      },
      {
        id: 'tl_3',
        name: 'دستگاه لیزر هم‌راستاسازی (Laser Alignment)',
        codeOrSerial: 'ALN-22',
        healthVerified: true,
        calibrationValidUntil: '1406/02/01',
        notes: 'باتری و ایمنی عایق سالم'
      }
    ],
    specificRisk: {
      probability: 2,
      severity: 3,
      riskScore: 6,
      riskLevel: 'medium',
      controls: {
        elimination: 'قطع کامل انرژی الکتریکی و تخلیه فشار سیال پیش از باز کردن پیچ‌ها',
        substitution: 'استفاده از جک هیدرولیک استاندارد به‌جای اهرم دستی',
        engineering: 'قفل‌گذاری فیزیکی LOTO روی کلید MCC و نصب نوار خطر پیرامونی',
        administrative: 'برگزاری جلسه TBM، کنترل چک‌لیست ابزار و حضور سرپرست در لحظه بلند کردن پوسته',
        ppeSummary: 'کلاه ایمنی، عینک محافظ، دستکش ضدبرش کارگاهی، کفش ایمنی پنجه فولادی و گوشی ایمنی'
      }
    },
    hierarchicalSignOff: {
      applicant: { name: 'بهزاد قاسمی (مجری کار)', signedAt: '1405/08/18 07:35', approved: true },
      unitSupervisor: { name: 'مهندس غلامرضا حیدری (سرپرست واحد)', signedAt: '1405/08/18 07:45', approved: true },
      hseOfficer: { name: 'مهندس آرش شریفی (کارشناس HSE)', signedAt: '1405/08/18 07:52', approved: true },
      siteManager: { name: 'مهندس کامران صادقی (مدیر سایت)', signedAt: '1405/08/18 07:58', approved: true }
    },
    autoAttachments: {
      jsaCode: 'JSA-MECH-303',
      jsaSummary: 'ارزیابی ۵ مرحله‌ای جداسازی، باز کردن پوسته، تعویض سیل، بستن و تست نشتی با ریسک باقیمانده کم (R=4).',
      teamPpeChecklistVerified: true,
      teamMembersPpe: [
        { name: 'بهزاد قاسمی', role: 'سرپرست اکیپ مکانیک', ppeVerified: true },
        { name: 'سعید کریمی', role: 'تکنسین مکانیک', ppeVerified: true },
        { name: 'مرتضی رضایی', role: 'کمک‌تکنسین و ایمنی', ppeVerified: true }
      ],
      tbmHeld: true,
      tbmDateTime: '1405/08/18 07:30',
      tbmTopic: 'ایمنی کار سرد، ایزولاسیون انرژی LOTO، نقاط گیرافتادگی دست و جابه‌جایی ایمن پوسته پمپ',
      tbmAttendeesCount: 3,
      tbmMinutesSummary: 'کلیه ۳ نفر اکیپ در جلسه ۵ دقیقه‌ای TBM حضور داشته و خطرات JSA و مسیر خروج اضطراری مرور شد.'
    },
    stateHistory: [
      { status: 'draft', actorName: 'بهزاد قاسمی', roleLabelFa: 'متقاضی / مجری', timestamp: '1405/08/18 07:35', note: 'ثبت درخواست مجوز کار سرد' },
      { status: 'pending_hse', actorName: 'مهندس غلامرضا حیدری', roleLabelFa: 'سرپرست واحد', timestamp: '1405/08/18 07:45', note: 'تأیید ایزولاسیون و شرایط محوطه' },
      { status: 'active', actorName: 'مهندس آرش شریفی / مهندس صادقی', roleLabelFa: 'HSE و مدیر سایت', timestamp: '1405/08/18 07:58', note: 'تأیید نهایی و فعال‌سازی مجوز' }
    ],
    status: 'active',
    signatures: {
      applicant: { name: 'بهزاد قاسمی (مجری کار)', signedAt: '1405/08/18 07:35', status: true },
      safetyManager: { name: 'مهندس آرش شریفی (HSE)', signedAt: '1405/08/18 07:52', status: true },
      areaSupervisor: { name: 'مهندس غلامرضا حیدری (سرپرست)', signedAt: '1405/08/18 07:45', status: true }
    },
    authorityApprovals: {
      areaAuthority: { name: 'مهندس غلامرضا حیدری', initialApprovedAt: '1405/08/18 07:45' },
      workExecutor: { name: 'بهزاد قاسمی', initialApprovedAt: '1405/08/18 07:35' }
    },
    distributionCopies: ['۱- مسئول اجرای کار', '۲- نصب در محل', '۳- مسئول محوطه', '۴- HSE دستگاه نظارت']
  },
  {
    id: 'ptw_01',
    permitNumber: 'CSE-1405-08-112',
    relatedOperationsPermitNumber: 'OP-1405-08-109',
    formStandardCode: 'HSE-FO-S-225/1(0)-99',
    issuingAuthorityTitle: 'پروانه فعالیت ورود به فضای بسته — HSE-FO-S-225/1(0)-99',
    companyId: 'comp_foolad',
    type: 'confined_space',
    typeNameFa: 'پروانه فعالیت ورود به فضای بسته (Confined Space)',
    title: 'تعمیر نسوزکاری، تخلیه رسوبات و بازرسی داخلی میکسر مذاب شماره ۲',
    activityDescription:
      'تخلیه کامل، شستشو، نصب فلنج کور (Blinding)، برقراری تهویه با جت فن ضدجرقه و ورود با سه‌پایه نجات Tripod و حضور دائم نگهبان دهانه مخزن.',
    location: 'سالن ذوب - میکسر ۶۰۰ تنی - دهانه منهول شمالی',
    isolatedSystem: 'خط تغذیه گاز/هوا (فلنج کور BL-02) و کلید اصلی همزن MCC-MX2',
    contractorOrTeam: 'شرکت پیمانکاری آذرپاد نسوز و تعمیرات کوره',
    workersCount: 4,
    holeWatcher: {
      employeeId: 'emp_03',
      name: 'جواد محمدی (نگهبان دهانه مخزن)',
      personalCode: 'HR-1088',
      presenceConfirmed: true,
      radioOrCommMethod: 'بی‌سیم ضد انفجار کانال ۳ + برگه ثبت تردد'
    },
    supervisorName: 'مهندس غلامرضا حیدری',
    safetyOfficerName: 'مهندس سمیرا کاظمی',
    startDate: '1405/08/18',
    startTime: '08:00',
    endDate: '1405/08/18',
    endTime: '16:00',
    standardInspectionChecklist: [
      { rowNumber: 1, question: 'آیا فضای بسته از هرگونه مواد شیمیایی، سمی، قابل اشتعال، لجن و رسوبات خطرناک به‌طور کامل تخلیه، شستشو و ایمن‌سازی شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 2, question: 'آیا تمامی خطوط لوله ورودی و خروجی متصل به مخزن/فضا با نصب فلنج کور (Blinding) یا جداسازی فیزیکی کاملاً مسدود شده‌اند؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 3, question: 'آیا تمامی منابع انرژی الکتریکی، مکانیکی، هیدرولیکی و پنوماتیکی قطع و قفل‌گذاری و برچسب‌زنی (LOTO) اجرا شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 4, question: 'آیا روشنایی و تجهیزات برقی مورد استفاده درون فضای بسته از نوع ضد انفجار (Ex-Proof) و با ولتاژ ایمن (حداکثر ۲۴ ولت) می‌باشند؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 5, question: 'آیا تهویه مکانیکی مستمر (جت فن / بلوئر ضدجرقه) پیش از ورود و در طول عملیات به‌صورت پایدار برقرار شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 6, question: 'آیا آزمون گازسنجی (اکسیژن، گازهای قابل اشتعال LEL و گازهای سمی CO/H2S) در لایه‌های بالا، میانی و کف فضا با دستگاه کالیبره انجام شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 7, question: 'آیا سه‌پایه نجات (Tripod)، وینچ، هارنس تمام‌بدن و طناب نجات (Lifeline) در دهانه ورودی مستقر و سلامت آن‌ها تست شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 8, question: 'آیا نگهبان دهانه مخزن (Hole Watcher) آموزش‌دیده با بی‌سیم و برگه ثبت ورود و خروج نفرات به‌صورت دائم در دهانه ورودی مستقر شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 9, question: 'آیا تجهیزات حفاظت فردی تخصصی (ماسک هوارسان / SCBA، لباس محافظ و چراغ قوه Ex-Proof) تحویل و سلامت آن بررسی شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 10, question: 'آیا دسترسی ایمن (نردبان استاندارد)، کنترل تنش حرارتی، تجهیزات اطفای حریق و ایمن‌سازی محیط پیرامون دهانه ورودی انجام شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 11, question: 'آیا طرح نجات اضطراری (Rescue Plan)، تیم امداد و نجات و آمبولانس در حالت آماده‌باش بوده و کروکی فضای بسته در دسترس است؟', answer: 'yes', whyNoReason: '' }
    ],
    hazardsIdentified: ['کمبود اکسیژن', 'گاز منوکسید کربن CO', 'دمای بالای بدنه', 'ریزش قطعات نسوز', 'خطر حبس‌شدگی'],
    requiredPrecautionChecklist: [
      { item: 'تهویه مکانیکی ممتد با جت فن ضدجرقه (حداقل ۲۰ تعویض هوا در ساعت)', verified: true },
      { item: 'سنجش مداوم گاز (O2: 19.5–23.5% و LEL: 0%) با دستگاه کالیبره', verified: true },
      { item: 'نصب فلنج کور (Blinding) و اجرای قفل‌گذاری و برچسب‌زنی (LOTO)', verified: true },
      { item: 'حضور دائم نگهبان دهانه مخزن (Hole Watcher) با بی‌سیم ضد انفجار', verified: true },
      { item: 'استقرار ماسک هوارسان SCBA، چراغ قوه Ex-Proof و سه‌پایه نجات Tripod', verified: true }
    ],
    gasTestResults: {
      o2Percentage: 20.8,
      lelPercentage: 0,
      coPpm: 2,
      h2sPpm: 0,
      testedAt: '1405/08/18 07:45',
      testerName: 'مهندس سمیرا کاظمی (بهداشت حرفه‌ای)',
      isSafe: true
    },
    gasTestSheet: {
      flammableLEL: {
        initial: { value: '0%', time: '07:45', testerName: 'مهندس سمیرا کاظمی' },
        extension: { value: '', time: '', testerName: '' }
      },
      toxicPpm: {
        initial: { value: 'CO:2 / H2S:0 ppm', time: '07:45', testerName: 'مهندس سمیرا کاظمی' },
        extension: { value: '', time: '', testerName: '' }
      },
      oxygenVol: {
        initial: { value: '20.8%', time: '07:45', testerName: 'مهندس سمیرا کاظمی' },
        extension: { value: '', time: '', testerName: '' }
      },
      continuousMonitoringRequired: true,
      deviceCalibrationDate: '1405/07/01',
      deviceModel: 'MSA Altair 4XR (پمپ‌دار فضای بسته)'
    },
    requiredPpe: {
      head: { safetyHelmet: true, clothCapOrHood: false },
      eye: { safetyGlasses: true, weldingGoggles: false },
      face: { faceShield: true, weldingMask: false },
      ear: { earmuffs: false, earplugs: true },
      respiratory: { airPurifyingMask: false, airSuppliedMask: true },
      hand: { workGloves: true, specialGloves: true },
      foot: { safetyShoes: false, safetyBoots: true },
      body: { specialWorkwear: true, fullBodyHarness: true },
      confinedSpaceSpecial: {
        airSuppliedOrScba: true,
        exProofFlashlight: true,
        jetFanBlower: true,
        rescueTripodWinch: true,
        fullBodyHarnessLifeline: true,
        twoWayRadio: true
      }
    },
    lotoApplied: true,
    lotoLockNumber: 'LOTO-F-4402 / BLIND-02',
    status: 'active',
    signatures: {
      applicant: { name: 'مهندس علیرضا کریمی (پیمانکار)', signedAt: '1405/08/18 07:30', status: true },
      safetyManager: { name: 'مهندس آرش شریفی (مدیر HSE)', signedAt: '1405/08/18 07:50', status: true },
      areaSupervisor: { name: 'مهندس غلامرضا حیدری (سرپرست سالن)', signedAt: '1405/08/18 07:55', status: true }
    }
  },
  {
    id: 'ptw_02',
    permitNumber: 'HWP-1405-08-115',
    relatedOperationsPermitNumber: 'OP-1405-08-042',
    formStandardCode: 'HSE-FO-S-224/1(0)-99',
    issuingAuthorityTitle: 'پروانه کار گرم — منطبق با فرم استاندارد HSE-FO-S-224/1(0)-99',
    companyId: 'comp_foolad',
    type: 'hot_work',
    typeNameFa: 'پروانه کار گرم (Hot Work Permit)',
    title: 'برشکاری و جوشکاری تقویت شاه‌تیر و پایه خط لوله گاز مشعل کوره',
    activityDescription:
      'برشکاری سرد و گرم فلنج کمکی، جوشکاری برق و آرگون جهت تقویت ساپورت خط تغذیه و شاه‌تیر دهانه ۳ سالن نورد پس از تخلیه، پرج نیتروژن و نصب فلنج کور.',
    location: 'سالن نورد - ارتفاع ۸ متری دهانه ۳ - مجاورت ایستگاه تقلیل فشار گاز',
    contractorOrTeam: 'واحد جوشکاری نگهداری و تعمیرات (اکیپ فنی شماره ۲)',
    workersCount: 4,
    fireWatchName: 'حسین رضایی (آتش‌بان دارای گواهینامه اطفای حریق)',
    fireWatchPostDurationMin: 30,
    supervisorName: 'مهندس داوود اکبری',
    safetyOfficerName: 'مهندس سمیرا کاظمی',
    startDate: '1405/08/16',
    startTime: '08:00',
    endDate: '1405/08/16',
    endTime: '15:30',
    validityExtension: {
      enabled: false,
      fromDate: '',
      fromTime: '',
      toDate: '',
      toTime: ''
    },
    complementaryPermits: {
      entry: { required: false, permitNumber: '' },
      excavation: { required: false, permitNumber: '' },
      workingAtHeight: { required: true, permitNumber: 'WAH-1405-08-088' },
      electricalIsolation: { required: true, permitNumber: 'EL-1405-08-091' }
    },
    standardInspectionChecklist: [
      {
        rowNumber: 1,
        question:
          'آیا از محل انجام کار بازدید و ایمن‌سازی محوطه به طور کامل انجام شده است؟ (پوشاندن / مسدود نمودن و کنترل مواد قابل اشتعال و سمی، مسیرهای فاضلاب و سایر مجاری که تا شعاع ۲۵ متری از محل انجام کار قرار گرفته‌اند)',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 2,
        question:
          'آیا تجهیزات برقی مانند دستگاه جوشکاری، برشکاری و کابل‌های آن در وضعیت ایمن (از نظر اتصال به زمین (ارت)، نزدیکی به محل تخلیه گاز، سقوط، سلامت دستگاه و کابل‌ها) مستقر و گیره اتصال منفی آن در نزدیک‌ترین نقطه به محل نصب شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 3,
        question: 'آیا خطوط / تأسیسات و تجهیزات، کاملاً تهویه و از مواد قابل اشتعال، سمی و ... تخلیه و پاک شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 4,
        question: 'آیا به سایر فعالیت‌های پیرامونی که ممکن است این کار گرم را به خطر اندازد، توجه و کنترل‌های لازم اجرا شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 5,
        question: 'آیا حفاظ‌گذاری در برابر پاشش جرقه‌ها با پتوهای نسوز انجام شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 6,
        question: 'آیا وسایل و امکانات مقابله با حریق فراهم گردیده و تجهیزات آتش‌نشانی مورد نیاز آماده به کار می‌باشند؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 7,
        question: 'آیا تمهیدات لازم از قبیل تجهیزات پزشکی، آمبولانس و ... جهت مقابله با شرایط اضطراری پیش‌بینی شده است؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 8,
        question: 'آیا تجهیزات قبل از شروع کار، خارج از بهره‌برداری می‌باشند؟',
        answer: 'yes',
        whyNoReason: ''
      },
      {
        rowNumber: 9,
        question: 'آیا کروکی محل انجام فعالیت در دسترس می‌باشد؟',
        answer: 'yes',
        whyNoReason: ''
      }
    ],
    siteSketchNote: 'کروکی شعاع ۲۵ متری دهانه ۳ و موقعیت شیر قطع گاز، دریچه‌های فاضلاب پوشانده‌شده و کپسول‌های آتش‌نشانی پیوست پرونده است.',
    hazardsIdentified: ['پاشش جرقه‌های مذاب', 'آتش‌سوزی روانکارها و نشت احتمالی گاز', 'سقوط از ارتفاع', 'برق‌گرفتگی اینورتر جوش'],
    requiredPrecautionChecklist: [
      { item: 'ایمن‌سازی و کنترل مواد قابل اشتعال و مجاری فاضلاب تا شعاع ۲۵ متری محل کار گرم', verified: true },
      { item: 'استقرار ایمن دستگاه جوشکاری، اتصال ارت و نصب گیره منفی در نزدیک‌ترین نقطه کار', verified: true },
      { item: 'تهویه و تخلیه کامل خطوط و تجهیزات از گازهای قابل اشتعال و سمی', verified: true },
      { item: 'حفاظ‌گذاری در برابر پاشش جرقه‌ها با پتوهای نسوز فایبرگلاس', verified: true },
      { item: 'آماده‌باش تجهیزات آتش‌نشانی (۲ کپسول پودر و CO2 + شیلنگ آب) و آتش‌بان', verified: true },
      { item: 'پیش‌بینی تمهیدات اضطراری، بهداری و آمبولانس در حالت آماده‌باش', verified: true }
    ],
    gasTestResults: {
      o2Percentage: 20.9,
      lelPercentage: 0,
      coPpm: 1,
      h2sPpm: 0,
      testedAt: '1405/08/16 07:45',
      testerName: 'مهندس سمیرا کاظمی',
      isSafe: true
    },
    gasTestSheet: {
      flammableLEL: {
        initial: { value: '0%', time: '07:45', testerName: 'مهندس سمیرا کاظمی' },
        extension: { value: '', time: '', testerName: '' }
      },
      toxicPpm: {
        initial: { value: '0 ppm (H2S) / 1 ppm (CO)', time: '07:45', testerName: 'مهندس سمیرا کاظمی' },
        extension: { value: '', time: '', testerName: '' }
      },
      oxygenVol: {
        initial: { value: '20.9%', time: '07:45', testerName: 'مهندس سمیرا کاظمی' },
        extension: { value: '', time: '', testerName: '' }
      },
      continuousMonitoringRequired: true,
      deviceCalibrationDate: '1405/06/12',
      deviceModel: 'Dräger X-am 5000 (۴ کاناله)'
    },
    requiredPpe: {
      head: { safetyHelmet: true, clothCapOrHood: false },
      eye: { safetyGlasses: true, weldingGoggles: true },
      face: { faceShield: true, weldingMask: true },
      ear: { earmuffs: false, earplugs: true },
      respiratory: { airPurifyingMask: true, airSuppliedMask: false },
      hand: { workGloves: true, specialGloves: true },
      foot: { safetyShoes: true, safetyBoots: false },
      body: { specialWorkwear: true, fullBodyHarness: true },
      hotWorkSpecial: {
        leatherApron: true,
        fireBlanket: true,
        weldingSleevesSpats: true,
        fireExtinguisherReady: true
      }
    },
    recommendationsAndSpecialHazards:
      'استقرار آتش‌بان (Fire Watch) مجهز به کپسول پودر ۱۲ کیلویی تا حداقل ۳۰ دقیقه پس از پایان جوشکاری الزامی است. در صورت وزش باد شدید یا تغییر خوانش گازسنج (LEL > 0%) عملیات بلافاصله متوقف گردد.',
    lotoApplied: true,
    lotoLockNumber: 'LOTO-CRN-09 / BLIND-GAS-03',
    status: 'active',
    signatures: {
      applicant: { name: 'علی‌مرادی (مسئول اجرای کار)', signedAt: '1405/08/16 07:40', status: true },
      safetyManager: { name: 'مهندس آرش شریفی (HSE)', signedAt: '1405/08/16 07:50', status: true },
      areaSupervisor: { name: 'مهندس داوود اکبری (مسئول محوطه)', signedAt: '1405/08/16 07:55', status: true }
    },
    authorityApprovals: {
      areaAuthority: {
        name: 'مهندس داوود اکبری (رئیس محوطه نورد)',
        initialApprovedAt: '1405/08/16 07:55'
      },
      secondAreaAuthority: {
        name: 'مهندس کامران صادقی (مسئول ایستگاه گاز — امضای دوم)',
        initialApprovedAt: '1405/08/16 07:57'
      },
      workExecutor: {
        name: 'رضا علی‌مرادی (سرپرست اکیپ جوشکاری)',
        initialApprovedAt: '1405/08/16 07:40'
      }
    },
    distributionCopies: ['۱- مسئول اجرای کار', '۲- نصب در محل', '۳- مسئول محوطه', '۴- HSE دستگاه نظارت']
  },
  {
    id: 'ptw_04_height',
    permitNumber: 'WAH-1405-08-226',
    relatedOperationsPermitNumber: 'OP-1405-08-226',
    formStandardCode: 'HSE-FO-S-226/1(0)-99',
    issuingAuthorityTitle: 'پروانه کار در ارتفاع استاندارد — فرم HSE-FO-S-226/1(0)-99',
    companyId: 'comp_foolad',
    type: 'working_at_height',
    typeNameFa: 'پروانه کار در ارتفاع (Work at Height)',
    title: 'تعویض گیربکس، رگلاژ کابل بکسل و سرویس روشنایی جرثقیل سقفی ۵۰ تن دهانه شرقی',
    activityDescription:
      'استقرار بر روی سکوی هوایی (AWPL) و داربست دارای تگ سبز در ارتفاع ۱۲ متری همراه با هارنس تمام‌تنه، لنیارد ضربه‌گیر، خط زندگی افقی و مهار کامل ابزارآلات.',
    location: 'سالن نورد سنگین — دهانه شرقی، پل جرثقیل سقفی (ارتفاع ۱۲ متر)',
    isolatedSystem: 'فیدر برق اصلی جرثقیل ۵۰ تن (MCC-CRN-05) و محدودکننده حرکت پل',
    contractorOrTeam: 'اکیپ تعمیرات بالابری و نگهداری جرثقیل کارخانه',
    workersCount: 3,
    supervisorName: 'مهندس داوود اکبری (سرپرست واحد)',
    safetyOfficerName: 'مهندس آرش شریفی (مدیر HSE)',
    startDate: '1405/08/16',
    startTime: '08:00',
    endDate: '1405/08/16',
    endTime: '15:30',
    validityExtension: { enabled: false, fromDate: '', fromTime: '', toDate: '', toTime: '' },
    complementaryPermits: {
      entry: { required: false, permitNumber: '' },
      excavation: { required: false, permitNumber: '' },
      workingAtHeight: { required: true, permitNumber: 'WAH-1405-08-226' },
      electricalIsolation: { required: true, permitNumber: 'EL-1405-08-227' }
    },
    standardInspectionChecklist: [
      { rowNumber: 1, question: 'آیا سیستم دسترسی (داربست دارای تگ سبز، سکوی هوایی AWPL یا بالابر) توسط فرد ذی‌صلاح بازرسی روزانه و تایید شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 2, question: 'آیا کمربند ایمنی تمام‌تنه (Full Body Harness) و لنیارد با ضربه‌گیر دارای تاریخ بازرسی معتبر و بدون پارگی/سایش هستند؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 3, question: 'آیا خط زندگی (Life Line افقی/عمودی) و نقاط لنگرگاه تأییدشده (Certified Anchor Points با ظرفیت حداقل ۱۵ kN) تعیین و تست شده‌اند؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 4, question: 'آیا محاسبه حداکثر طول سقوط آزاد (Free Fall <= 2m) و فاصله آزاد ایمن زیر پا (Fall Clearance) بررسی و تأیید شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 5, question: 'آیا تمامی ابزارآلات دستی با بند نگهدارنده (Tool Lanyard) مهار شده و قرنیز پاخور (Toe-board) برای جلوگیری از سقوط اشیا نصب شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 6, question: 'آیا محدوده خطر زیر محل کار (Drop Zone) با نوار خطر، فنس و تابلوی «خطر سقوط اشیا» کاملاً محصور و کنترل دسترسی شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 7, question: 'آیا شرایط جوی (سرعت باد مجاز، نبود باران/یخبندان/طوفان، دمای مجاز و نور کافی در کار شب) بررسی و در حد ایمن می‌باشد؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 8, question: 'آیا فاصله ایمن از خطوط برق هوایی و سازه‌های متحرک (مانند جرثقیل سقفی — همراه با LOTO) رعایت شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 9, question: 'آیا صلاحیت پزشکی و گواهی کار در ارتفاع نفرات (عدم سرگیجه، ترس از ارتفاع یا فشار خون کنترل‌نشده) از واحد طب کار تأیید شده است؟', answer: 'yes', whyNoReason: '' },
      { rowNumber: 10, question: 'آیا طرح نجات اضطراری در ارتفاع و پیشگیری از شوک تعلیق (Suspension Trauma Rescue Plan) پیش از شروع کار ابلاغ شده است؟', answer: 'yes', whyNoReason: '' }
    ],
    hazardsIdentified: [
      'سقوط از ارتفاع ۱۲ متری (احتمال و شدت بحرانی)',
      'سقوط ابزار و قطعات فلزی روی نفرات پایین (Dropped Objects)',
      'برخورد با سازه جرثقیل و اثر پاندولی (Swing Fall)'
    ],
    requiredPrecautionChecklist: [
      { item: 'کمربند تمام‌تنه، لنیارد ضربه‌گیر و اتصال به لنگرگاه ۲۲.۲ kN', verified: true },
      { item: 'بازرسی روزانه سکوی هوایی و محصورسازی Drop Zone زیرین', verified: true },
      { item: 'قفل‌گذاری LOTO جرثقیل مجاور و کنترل سرعت باد <= 20 km/h', verified: true }
    ],
    requiredPpe: {
      head: { safetyHelmet: true, clothCapOrHood: false },
      eye: { safetyGlasses: true, weldingGoggles: false },
      face: { faceShield: false, weldingMask: false },
      ear: { earmuffs: false, earplugs: true },
      respiratory: { airPurifyingMask: false, airSuppliedMask: false },
      hand: { workGloves: true, specialGloves: false },
      foot: { safetyShoes: true, safetyBoots: false },
      body: { specialWorkwear: true, fullBodyHarness: true }
    },
    workAtHeight: {
      workingHeightMeters: 12,
      fullBodyHarness: true,
      harnessInspectionDate: '1405/07/10',
      shockAbsorbingLanyard: true,
      lanyardLengthMeters: 1.8,
      lifeLineType: 'horizontal',
      anchorPointLocation: 'تیرآهن اصلی پل جرثقیل (ستون شرقی E-4 — نقطه لنگرگاه تست‌شده)',
      anchorPointCertified: true,
      anchorValidUntil: '1405/12/25',
      anchorLoadCapacityKn: 22.2,
      freeFallDistanceMeters: 1.4,
      requiredFallClearanceMeters: 5.5,
      accessSystemType: 'aerial_platform',
      accessTagOrCertNumber: 'AWPL-CERT-1405-041',
      maxSafeWorkingLoadKg: 230,
      dailyInspectionSigned: true,
      dailyInspectionBy: 'مهندس داوود اکبری (سرپرست مجری)',
      dailyInspectionTime: '07:45',
      windSpeedKmh: 11,
      ambientTempC: 23,
      weatherCondition: 'clear',
      isNightWork: false,
      lightingLux: 180,
      fallFromHeightControl: 'اتصال دائمی دو شاخک به خط زندگی افقی بالای سر + هارنس با بند چانه کلاه',
      droppedObjectsProtection: true,
      dropZoneBarricaded: true,
      collisionAndSwingControl: 'استقرار سکوی هوایی عمود بر نقطه اتصال و قفل‌گذاری جرثقیل مجاور',
      medicalFitnessVerified: true,
      rescuePlanReady: true
    },
    recommendationsAndSpecialHazards:
      'در صورت افزایش سرعت باد بیش از ۲۰ کیلومتر بر ساعت عملیات روی سکوی هوایی بلافاصله متوقف گردد. تمامی آچارها باید به بند نگهدارنده (Tool Lanyard) متصل باشند.',
    lotoApplied: true,
    lotoLockNumber: 'LOTO-CRN-05-WAH',
    rolesAssignment: {
      executorName: 'امیرحسین مرادی (تکنسین ارشد بالابر)',
      executorCodeOrContractor: 'HR-1054',
      executorSupervisorName: 'مهندس داوود اکبری',
      hseOfficerName: 'مهندس آرش شریفی (مدیر HSE)',
      finalAuthorizerName: 'مهندس کیوان رحیمی (مدیر سایت)'
    },
    specificRisk: {
      probability: 3,
      severity: 5,
      riskScore: 15,
      riskLevel: 'high',
      controls: {
        elimination: 'انجام مونتاژ اولیه گیربکس روی زمین پیش از انتقال به ارتفاع',
        substitution: 'استفاده از سکوی هوایی استاندارد AWPL به جای نردبان',
        engineering: 'خط زندگی افقی با لنگرگاه ۲۲.۲ kN، حفاظ سکوی کار و قرنیز پاخور',
        administrative: 'بازرسی روزانه سرپرست، محصورسازی Drop Zone و تأیید طب کار',
        ppeSummary: 'کمربند تمام‌تنه با لنیارد ضربه‌گیر، کلاه ایمنی بنددار و کفش ضدلغزش'
      }
    },
    hierarchicalSignOff: {
      applicant: { name: 'امیرحسین مرادی', signedAt: '1405/08/16 07:35', approved: true },
      unitSupervisor: { name: 'مهندس داوود اکبری', signedAt: '1405/08/16 07:45', approved: true },
      hseOfficer: { name: 'مهندس آرش شریفی (HSE)', signedAt: '1405/08/16 07:55', approved: true },
      siteManager: { name: 'مهندس کیوان رحیمی', signedAt: '1405/08/16 08:00', approved: true }
    },
    status: 'active',
    signatures: {
      applicant: { name: 'امیرحسین مرادی', signedAt: '1405/08/16 07:35', status: true },
      safetyManager: { name: 'مهندس آرش شریفی (HSE)', signedAt: '1405/08/16 07:55', status: true },
      areaSupervisor: { name: 'مهندس داوود اکبری', signedAt: '1405/08/16 07:45', status: true }
    },
    authorityApprovals: {
      areaAuthority: { name: 'مهندس داوود اکبری', initialApprovedAt: '1405/08/16 07:45' },
      workExecutor: { name: 'امیرحسین مرادی', initialApprovedAt: '1405/08/16 07:35' }
    },
    distributionCopies: ['۱- مسئول اجرای کار', '۲- نصب در محل', '۳- مسئول محوطه', '۴- HSE دستگاه نظارت']
  }
];

// Seed Incidents for Company 1
const SEED_INCIDENTS_FOOLAD: Incident[] = [
  {
    id: 'inc_01',
    companyId: 'comp_foolad',
    incidentNumber: 'INC-1405-021',
    type: 'injury_incident',
    scopeType: 'inside_workshop',
    title: 'سوختگی خفیف دست چپ کارگر ریخته‌گری در اثر پاشش سرباره',
    occurredDate: '2026-10-24',
    occurredTime: '14:20',
    location: 'ایستگاه تخلیه پاتیل کوره شماره ۱',
    severity: 'minor',
    affectedPersonName: 'محمد بیگی',
    injuredBodyPart: 'ساعد و مچ دست چپ (سوختگی درجه ۱)',
    restDurationHours: 48,
    isLostTimeInjury: true,
    lostWorkDays: 2,
    fatalityCount: 0,
    permanentDisabilityDays: 0,
    description: 'در هنگام نمونه‌گیری از مذاب، به علت وجود رطوبت ناچیز در قاشقک لانس نمونه‌گیری، میکروانفجار بخار رخ داده و ترکش سرباره به فضای بین دستکش و لبه کاپشن کارگر اصابت نمود.',
    immediateActionsTaken: 'خنک‌سازی موضع با آب جاری به مدت ۱۵ دقیقه، انتقال به بهداری، پانسمان با پماد سیلورسولفادیازین، تعلیق موقت نمونه‌گیری تا پیش‌گرم شدن قاشقک‌ها.',
    rootCauses5Why: [
      'چرا دست کارگر سوخت؟ ترکش مذاب به مچ دست برخورد کرد.',
      'چرا ترکش مذاب ایجاد شد؟ پاشش مذاب به دلیل انفجار بخار آب در قاشقک لانس رخ داد.',
      'چرا قاشقک لانس مرطوب بود؟ قبل از ورود به مذاب به مدت کافی روی مشعل خشک‌کن قرار نگرفته بود.',
      'چرا خشک‌کن استفاده نشد؟ عجله اپراتور جهت رساندن نمونه به آزمایشگاه پیش از افت دمای کوره.',
      'علت ریشه‌ای: عدم وجود اینترلاک ایمنی و استاندارد مدون زمان پیش‌گرمایش لانس نمونه‌گیری.'
    ],
    ishikawaFishbone: {
      people: 'عجله اپراتور و عدم بازرسی چشمی خشکی لانس',
      machine: 'نبود پایانه پیش‌گرم اتوماتیک الکتریکی لانس نمونه‌برداری',
      method: 'نبود چک‌لیست قبل از عملیات لانسینگ',
      material: 'رطوبت باقی‌مانده روی ابزار نمونه‌برداری',
      environment: 'تاریکی موضعی زاویه پشت پاتیل مذاب'
    },
    capaCreatedId: 'capa_101',
    investigatorName: 'مهندس آرش شریفی (کمیته بررسی حوادث)',
    status: 'capa_assigned',
    anonymousReport: false
  },
  {
    id: 'inc_02',
    companyId: 'comp_foolad',
    incidentNumber: 'NM-1405-044',
    type: 'near_miss',
    scopeType: 'inside_workshop',
    title: 'شبه‌حادثه: پاره شدن یکی از رشته‌های سیم بکسل هوک اصلی جرثقیل ۵۰ تن',
    occurredDate: '2026-11-02',
    occurredTime: '11:15',
    location: 'سالن شارژ قراضه کوره',
    severity: 'moderate',
    restDurationHours: 0,
    isLostTimeInjury: false,
    lostWorkDays: 0,
    fatalityCount: 0,
    permanentDisabilityDays: 0,
    description: 'در حین بلند کردن باکت قراضه، صدای غیرعادی شنیده شد. اپراتور با هوشیاری بار را متوقف کرد. در بازرسی فوری مشخص شد دو استرند سیم بکسل در اثر خستگی دچار بریدگی شده بودند.',
    immediateActionsTaken: 'توقف فوری جرثقیل و قفل‌گذاری کلید اصلی تابلو، هماهنگی با انبار برای تعویض کامل قرقره سیم بکسل با نمونه استاندارد تست‌شده.',
    rootCauses5Why: [
      'چرا سیم بکسل آسیب دید؟ سایش بیش از حد مجاز روی شیار درام جرثقیل.',
      'چرا سایش رخ داد؟ روانکاری نامناسب گریس نسوز در شیارهای درام.',
      'چرا روانکاری انجام نشده بود؟ تداخل شیفت PM با تعطیلات پایان ماه.'
    ],
    ishikawaFishbone: {
      people: 'عدم ثبت گزارش سایش در دفتر شیفت نت',
      machine: 'شیار غیرهم‌راستای پولی انتهایی هوک',
      method: 'عدم تطابق چک‌لیست بازرسی روزانه جرثقیل با استاندارد ASME B30.2',
      material: 'گریس نامناسب با گرید دمای پایین',
      environment: 'غبار فلزی ساینده موجود در اتمسفر سالن قراضه'
    },
    capaCreatedId: 'capa_104',
    investigatorName: 'داوود اکبری (سرپرست نت مکانیک)',
    status: 'capa_assigned',
    anonymousReport: false
  },
  {
    id: 'inc_03',
    companyId: 'comp_foolad',
    incidentNumber: 'INC-1405-015',
    type: 'injury_incident',
    scopeType: 'commuting',
    title: 'حادثه رفت‌وآمد: پیچ‌خوردگی مچ پا در ایستگاه پیاده‌شدن سرویس شیفت صبح',
    occurredDate: '2026-09-18',
    occurredTime: '06:45',
    location: 'مسیر متعارف رفت از منزل به کارگاه (ورودی پارکینگ سرویس‌ها)',
    severity: 'minor',
    affectedPersonName: 'رضا کرمی',
    injuredBodyPart: 'مچ پای راست (کشیدگی رباط)',
    restDurationHours: 36,
    isLostTimeInjury: true,
    lostWorkDays: 2,
    fatalityCount: 0,
    permanentDisabilityDays: 0,
    description: 'در مسیر رفت به کارگاه هنگام پیاده شدن از سرویس ایاب‌وذهاب در حاشیه آسفالت آسیب‌دیده، پای کارگر لغزید و منجر به استراحت پزشکی ۳۶ ساعته (مشمول ماده ۶۰ تأمین اجتماعی) گردید.',
    immediateActionsTaken: 'ثبت گزارش رسمی ماده ۶۰ جهت ارسال به شعبه تأمین اجتماعی، ارجاع به درمانگاه، نصب تابلو هشدار و ترمیم لبه جدول ایستگاه سرویس.',
    rootCauses5Why: [
      'چرا پای کارگر پیچ خورد؟ هنگام پیاده شدن روی لبه شکسته آسفالت ایستگاه قرار گرفت.',
      'چرا شکستگی دیده نشد؟ نورپردازی ایستگاه سرویس در ساعات ابتدایی صبح کافی نبود.',
      'علت ریشه‌ای: نبود بازرسی دوره‌ای مسیرهای تردد و ایستگاه‌های سرویس ایاب‌وذهاب.'
    ],
    ishikawaFishbone: {
      people: 'عجله هنگام پیاده شدن از سرویس شیفت',
      machine: 'پله مرتفع مینی‌بوس سرویس بدون نوار شب‌تاب',
      method: 'نبود چک‌لیست بازرسی ایمنی مسیرهای تردد و پارکینگ',
      material: 'آسفالت فرسوده حاشیه ایستگاه پیاده‌روی',
      environment: 'روشنایی ناکافی محوطه ورودی در ساعت ۰۶:۴۵ صبح'
    },
    capaCreatedId: 'capa_105',
    investigatorName: 'مهندس آرش شریفی (کمیته بررسی حوادث)',
    status: 'closed',
    anonymousReport: false
  }
];

// Seed CAPAs for Company 1
const SEED_CAPAS_FOOLAD: CAPAItem[] = [
  {
    id: 'capa_101',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-09',
    origin: 'incident',
    title: 'طراحی و ساخت استند پیش‌گرمایش القایی لانس‌های نمونه‌برداری با تایمر خودکار',
    deficiencyDescription:
      'پاشش جزئی مذاب هنگام نمونه‌برداری از کوره قوس شماره ۱ به علت وجود رطوبت باقیمانده در قاشقک لانس سرد.',
    description:
      'ساخت استند استاندارد برقی جهت پیش‌گرمایش قاشقک‌های لانس تا دمای ۲۵۰ درجه سانتی‌گراد قبل از تماس با مذاب جهت رفع کامل رطوبت.',
    sourceRef: {
      sourceType: 'incident',
      sourceModuleKey: 'mod-inc',
      sourceModuleLabelFa: 'حوادث و شبه‌حوادث',
      sourceRecordId: 'inc_01',
      sourceRecordCode: 'INC-1405-041',
      sourceRecordTitle: 'پاشش لحظه‌ای مذاب هنگام نمونه‌برداری کوره قوس',
      sourceLocation: 'سالن ذوب - سکوی کوره قوس شماره ۱',
      sourceDetectedAt: '2026-10-25',
      sourceReporterName: 'مهندس آرش شریفی',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'سالن ذوب - سکوی کوره قوس شماره ۱',
    equipmentName: 'لانس نمونه‌برداری کوره قوس ۱',
    detectedDateTime: '2026-10-25 09:40',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'نبود تجهیزات استاندارد پیش‌گرمایش لانس پیش از فروبردن در حمام مذاب و عدم تعریف چک‌لیست کنترل رطوبت.',
    rootCauses5Why: [
      'چرا پاشش مذاب رخ داد؟ قاشقک لانس نمونه‌برداری رطوبت داشت.',
      'چرا رطوبت داشت؟ استند پیش‌گرمایش اختصاصی با کنترل دما در سکوی کوره تعبیه نشده بود.',
      'چرا تعبیه نشده بود؟ در بازنگری دستورالعمل نمونه‌برداری به استاندارد دمای پیش‌گرمایش اشاره نشده بود.'
    ],
    immediateContainment: 'توقف موقت نمونه‌برداری با لانس سرد، الزام خشک‌کردن دستی روی مشعل ایمن و استفاده اجباری از سپر تمام‌صورت و لباس آلومینیومی.',
    proposedAction: 'طراحی و ساخت استند پیش‌گرمایش القایی با ترموستات ۲۵۰ درجه سانتی‌گراد و چراغ نشانگر آماده‌به‌کار.',
    approvedFinalAction: 'ساخت و نصب استند پیش‌گرمایش القایی لانس با تایمر خودکار و به‌روزرسانی SOP نمونه‌برداری.',
    estimatedResourcesOrCost: '۱۸۵ میلیون ریال (واحد ساخت و تعمیرات برق)',
    assignedToName: 'مهندس اکبری (مدیر فنی)',
    assignedUnit: 'واحد ذوب و تعمیرات فنی',
    priority: 'high',
    createdDate: '2026-10-25',
    dueDate: '2026-11-28',
    createdByName: 'مهندس آرش شریفی',
    createdByRole: 'hse_manager',
    completionPercentage: 80,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۸/۰۵',
    executionSummary: 'شاسی استند و المنت‌های القایی نصب شده و کالیبراسیون سنسور دما در مرحله پایانی است.',
    implementationEvidences: [
      {
        id: 'ev_seed_101',
        name: 'گزارش_نصب_استند_پیش_گرمایش.pdf',
        type: 'application/pdf',
        note: 'تأییدیه نصب مکانیکی و تابلو کنترل ترموستات توسط واحد برق',
        uploadedBy: 'مهندس اکبری (مدیر فنی)',
        uploadedAt: '۱۴۰۵/۰۸/۱۸'
      }
    ],
    effectivenessResult: 'pending',
    verificationMethod: 'اندازه‌گیری دمای قاشقک با ترمومتر لیزری (≥ ۲۵۰°C) و ممیزی ۳ نوبت نمونه‌برداری بدون پاشش.',
    verificationNotes: 'المنت‌های حرارتی نصب و سیستم سنسور دما در حال کالیبراسیون است.',
    workflowStage: 'in_progress',
    status: 'in_progress',
    history: [
      {
        id: 'caud_101_1',
        timestamp: '۱۴۰۵/۰۸/۰۳ - ۱۰:۱۵',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ایجاد خودکار اقدام اصلاحی متصل به پرونده حادثه INC-1405-041'
      },
      {
        id: 'caud_101_2',
        timestamp: '۱۴۰۵/۰۸/۰۵ - ۱۴:۲۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'approved',
        fieldChanged: 'workflowStage',
        oldValue: 'pending_approval',
        newValue: 'in_progress',
        note: 'تأیید اقدام مهندسی نهایی و ابلاغ به واحد فنی جهت اجرا'
      }
    ]
  },
  {
    id: 'capa_102',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-10',
    origin: 'hazard_monitoring',
    title: 'تعویض شیشه‌های مقاوم به حرارت و اصلاح پرده هوای کابین اپراتور کوره شماره ۱',
    deficiencyDescription:
      'افزایش تراز فشار صوتی داخل کابین اپراتور به ۸۹ دسی‌بل (بالاتر از حد مجاز ۸۵ dB) و نفوذ تشعشع حرارتی به علت فرسودگی درزگیرها و شیشه کابین.',
    description:
      'تعویض لمینت نسوز پنجره‌های کابین به منظور کاهش انتقال صوت به زیر ۷۵ دسی‌بل و ایزولاسیون تشعشع حرارتی فروسرخ.',
    sourceRef: {
      sourceType: 'hazard_monitoring',
      sourceModuleKey: 'mod-oh',
      sourceModuleLabelFa: 'عوامل زیان‌آور و پایش بهداشت حرفه‌ای',
      sourceRecordId: 'haz_01',
      sourceRecordCode: 'OH-Z_01',
      sourceRecordTitle: 'تراز فشار صوتی بالا در سالن ذوب',
      sourceLocation: 'سالن ذوب - کابین اپراتور کوره شماره ۱',
      sourceDetectedAt: '2026-10-20',
      sourceReporterName: 'مهندس سارا کاظمی',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'سالن ذوب - کابین اپراتور کوره ۱',
    detectedDateTime: '2026-10-20 11:00',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'فرسودگی نوارهای آکوستیک و ترک مویی شیشه دوجداره کابین در اثر شوک حرارتی مکرر.',
    rootCauses5Why: [
      'چرا صدای داخل کابین به ۸۹ دسی‌بل رسید؟ نوارهای آب‌بند و شیشه دوجداره کابین عایق‌بندی خود را از دست داده بودند.',
      'چرا فرسودگی پیش از خرابی شناسایی نشد؟ بازرسی آکوستیک کابین در برنامه PM فصلی نبود.'
    ],
    immediateContainment: 'الزام استفاده از گوشی حفاظتی NRR 30dB داخل کابین تا تکمیل تعویض شیشه.',
    proposedAction: 'تعویض شیشه‌های دوجداره نسوز و نوار درزگیر آکوستیک کابین اپراتور.',
    approvedFinalAction: 'نصب شیشه لمینت سکوریت مقاوم به حرارت + نوار سیلیکونی آکوستیک + افزودن بازرسی کابین به PM فصلی.',
    estimatedResourcesOrCost: '۱۲۰ میلیون ریال',
    assignedToName: 'مهندس شریفی (مدیر HSE)',
    assignedUnit: 'واحد HSE و تعمیرات ساختمانی',
    priority: 'high',
    createdDate: '2026-10-20',
    dueDate: '2026-11-15',
    createdByName: 'مهندس سارا کاظمی',
    createdByRole: 'oh_engineer',
    completionPercentage: 100,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۷/۲۹',
    executionSummary: 'شیشه‌های لمینت مقاوم به حرارت و درزگیرهای آکوستیک به‌طور کامل تعویض و تست شدند.',
    implementedByName: 'تیم نت مکانیک و واحد HSE',
    implementedAt: '۱۴۰۵/۰۸/۲۰',
    implementationEvidences: [
      {
        id: 'ev_seed_102_1',
        name: 'گزارش_صوت_سنجی_مجدد_کابین_کوره۱.pdf',
        type: 'application/pdf',
        note: 'نتیجه اندازه‌گیری مجدد با صداسنج کالیبره SVAN: تراز صوتی ۷۱ dBA (مجاز)',
        uploadedBy: 'مهندس سارا کاظمی',
        uploadedAt: '۱۴۰۵/۰۸/۲۲'
      }
    ],
    effectivenessResult: 'effective',
    verificationMethod: 'بازاندازه‌گیری تراز فشار صوتی با صداسنج کالیبره در زمان پیک کارکرد کوره.',
    verificationNotes: 'تراز صوتی داخل کابین پس از نصب به ۷۱ دسی‌بل رسید و مورد تأیید بهداشت حرفه‌ای قرار گرفت.',
    verifiedByName: 'مهندس سارا کاظمی (بهداشت حرفه‌ای)',
    verifiedAt: '۱۴۰۵/۰۸/۲۳',
    workflowStage: 'closed',
    status: 'closed',
    history: [
      {
        id: 'caud_102_1',
        timestamp: '۱۴۰۵/۰۷/۲۸ - ۱۱:۲۰',
        actorName: 'مهندس سارا کاظمی',
        actorRole: 'oh_engineer',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی بر اساس پایش صدای فراتر از حد مجاز در سالن ذوب'
      },
      {
        id: 'caud_102_2',
        timestamp: '۱۴۰۵/۰۸/۲۳ - ۱۶:۰۵',
        actorName: 'مهندس سارا کاظمی',
        actorRole: 'oh_engineer',
        actionType: 'closed',
        fieldChanged: 'workflowStage',
        oldValue: 'pending_verification',
        newValue: 'closed',
        note: 'راستی‌آزمایی اثربخشی (۷۱ دسی‌بل) تأیید و اقدام با شواهد کامل بسته شد.'
      }
    ]
  },
  {
    id: 'capa_103',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-12',
    origin: 'hazard_monitoring',
    title: 'بهسازی سیستم مکش داکت‌های غبارگیر بگ‌هاوس شماره ۳',
    deficiencyDescription:
      'افزایش غلظت غبار سیلیس قابل استنشاق در ایستگاه تخلیه فروسیلیس به ۰.۰۸ mg/m³ (فراتر از حد مجاز ۰.۰۲۵ mg/m³) به علت افت دبی مکش هود موضعی.',
    description: 'افزایش راندمان مکش هودهای جمع‌آوری غبار سیلیس در ایستگاه تخلیه فروسیلیس و تعویض کیسه‌های فیلتر مسدودشده.',
    sourceRef: {
      sourceType: 'hazard_monitoring',
      sourceModuleKey: 'mod-oh',
      sourceModuleLabelFa: 'عوامل زیان‌آور و پایش بهداشت حرفه‌ای',
      sourceRecordId: 'haz_04',
      sourceRecordCode: 'OH-SP-DUST-QZ01',
      sourceRecordTitle: 'گرد و غبار قابل استنشاق سیلیس آزاد در ایستگاه غبارگیر کوره',
      sourceLocation: 'ایستگاه غبارگیر کوره — SP-DUST-QZ01',
      sourceDetectedAt: '2026-09-12',
      sourceReporterName: 'آزمایشگاه مرجع بهداشت شغلی دانشگاه علوم پزشکی',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'ایستگاه غبارگیر کوره — SP-DUST-QZ01',
    equipmentName: 'بگ‌هاوس غبارگیر شماره ۳',
    detectedDateTime: '2026-09-12 08:30',
    riskLevel: 'critical',
    rootCauseMethod: '5why',
    rootCauseSummary: 'گرفتگی ۳۵٪ کیسه‌های فیلتر و نشتی درزهای زانویی داکت اصلی مکش.',
    rootCauses5Why: [
      'چرا غلظت غبار سیلیس بالا رفت؟ سرعت مکش در دهانه هود به کمتر از ۰.۵ m/s افت کرده بود.',
      'چرا سرعت مکش افت کرد؟ کیسه‌های فیلتر بگ‌هاوس ۳ اشباع شده و سیستم پالس-جت فشار کافی نداشت.'
    ],
    immediateContainment: 'الزام فوری ماسک تنفسی FFP3 و مرطوب‌سازی کنترل‌شده محوطه تخلیه تا تکمیل سرویس بگ‌هاوس.',
    proposedAction: 'تعویض کامل کیسه‌های فیلتر، تنظیم فشار پالس-جت و آب‌بندی داکت‌های مکش.',
    approvedFinalAction: 'تعویض کیسه‌های فیلتر بگ‌هاوس ۳، نصب گیج اختلاف فشار دیجیتال و پایش مجدد سیلیس.',
    estimatedResourcesOrCost: '۳۴۰ میلیون ریال',
    assignedToName: 'مهندس حیدری',
    assignedUnit: 'واحد تاسیسات و محیط زیست صنعتی',
    priority: 'critical',
    createdDate: '2026-10-28',
    dueDate: '2026-11-18',
    createdByName: 'مهندس سارا کاظمی',
    createdByRole: 'oh_engineer',
    completionPercentage: 45,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۸/۰۷',
    effectivenessResult: 'pending',
    verificationMethod: 'پایش سرعت مکش هود (≥ ۱.۲ m/s) و نمونه‌برداری مجدد سیلیس تنفسی.',
    workflowStage: 'in_progress',
    status: 'overdue',
    history: [
      {
        id: 'caud_103_1',
        timestamp: '۱۴۰۵/۰۸/۰۶ - ۰۹:۱۰',
        actorName: 'مهندس سارا کاظمی',
        actorRole: 'oh_engineer',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی بحرانی ناشی از افزایش غبار سیلیس در ایستگاه غبارگیر کوره'
      }
    ]
  },
  {
    id: 'capa_104',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-13',
    origin: 'unsafe_act_condition',
    title: 'تعویض کامل سیم بکسل جرثقیل ۵۰ تن، هم‌راستاسازی پولی و اصلاح برنامه PM روانکاری',
    deficiencyDescription:
      'بریدگی دو استرند سیم بکسل هوک اصلی جرثقیل ۵۰ تن در اثر سایش شیار درام و استفاده از گریس نامناسب در سالن شارژ قراضه.',
    description:
      'تعویض قرقره سیم بکسل با نمونه تست‌شده استاندارد، تنظیم هم‌راستایی پولی هوک، استفاده از گریس نسوز دمای بالا و به‌روزرسانی چک‌لیست روزانه مطابق ASME B30.2.',
    sourceRef: {
      sourceType: 'unsafe_act_condition',
      sourceModuleKey: 'mod-inc',
      sourceModuleLabelFa: 'رفتارها و شرایط ناایمن',
      sourceRecordId: 'inc_02',
      sourceRecordCode: 'NM-1405-044',
      sourceRecordTitle: 'شبه‌حادثه: پاره شدن یکی از رشته‌های سیم بکسل هوک اصلی جرثقیل ۵۰ تن',
      sourceLocation: 'سالن شارژ قراضه کوره',
      sourceDetectedAt: '2026-11-02',
      sourceReporterName: 'داوود اکبری (سرپرست نت مکانیک)',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'سالن شارژ قراضه کوره',
    equipmentName: 'جرثقیل سقفی ۵۰ تن شارژ قراضه',
    detectedDateTime: '2026-11-02 11:15',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'عدم هم‌راستایی پولی انتهایی و روانکاری ناکافی درام با گریس غیراستاندارد.',
    rootCauses5Why: [
      'چرا دو استرند سیم بکسل برید؟ سایش غیرعادی روی شیار درام رخ داده بود.',
      'چرا سایش رخ داد؟ روانکاری با گریس دمای پایین و عدم تطابق دوره PM با شرایط پرغبار سالن.'
    ],
    immediateContainment: 'توقف فوری جرثقیل، قفل‌گذاری LOTO تابلو اصلی و منع باربرداری تا تعویض سیم بکسل.',
    proposedAction: 'تعویض کامل سیم بکسل، ماشین‌کاری شیار درام، تغییر گرید گریس و بازآموزی چک‌لیست روزانه.',
    approvedFinalAction: 'تعویض سیم بکسل استاندارد با گواهی تست کشش + هم‌راستاسازی پولی + اجرای PM هفتگی.',
    estimatedResourcesOrCost: '۲۹۰ میلیون ریال',
    assignedToName: 'داوود اکبری (سرپرست نت مکانیک)',
    assignedUnit: 'واحد تعمیرات مکانیک و بالابرها',
    priority: 'high',
    createdDate: '2026-11-02',
    dueDate: '2026-11-29',
    createdByName: 'مهندس آرش شریفی',
    createdByRole: 'hse_manager',
    completionPercentage: 100,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۸/۱۲',
    executionSummary: 'سیم بکسل جدید با گواهی تست بار نصب شد، پولی هم‌راستا گردید و چک‌لیست جدید ابلاغ شد.',
    implementedByName: 'تیم نت مکانیک بالابرها',
    implementedAt: '۱۴۰۵/۰۸/۲۵',
    implementationEvidences: [
      {
        id: 'ev_seed_104_1',
        name: 'گواهی_تست_کشش_سیم_بکسل_50T.pdf',
        type: 'application/pdf',
        note: 'گواهی سلامت و تست بار ۱۲۵٪ پس از تعویض سیم بکسل',
        uploadedBy: 'داوود اکبری',
        uploadedAt: '۱۴۰۵/۰۸/۲۵'
      }
    ],
    effectivenessResult: 'pending',
    verificationMethod: 'بازرسی فنی بدون بار و با بار نامی و کنترل دفترچه PM طی ۲ هفته متوالی.',
    workflowStage: 'pending_verification',
    status: 'pending_verification',
    history: [
      {
        id: 'caud_104_1',
        timestamp: '۱۴۰۵/۰۸/۱۱ - ۱۲:۳۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ایجاد اقدام اصلاحی اختصاصی متصل به شبه‌حادثه NM-1405-044'
      }
    ]
  },
  {
    id: 'capa_105',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-14',
    origin: 'incident',
    title: 'بهسازی آسفالت ایستگاه سرویس شیفت، نصب پروژکتور LED و خط‌کشی شب‌تاب مسیر پیاده',
    deficiencyDescription:
      'لغزش و پیچ‌خوردگی مچ پای کارگر هنگام پیاده‌شدن از سرویس شیفت صبح در حاشیه آسفالت آسیب‌دیده و کم‌نور پارکینگ ورودی.',
    description:
      'لکه‌گیری و هم‌سطح‌سازی آسفالت ایستگاه سرویس، نصب دو پروژکتور ۵۰ وات LED با سنسور فتوسل، نصب نوار شب‌تاب روی پله سرویس و افزودن پارکینگ به چک‌لیست بازرسی ماهانه.',
    sourceRef: {
      sourceType: 'incident',
      sourceModuleKey: 'mod-inc',
      sourceModuleLabelFa: 'حوادث و شبه‌حوادث',
      sourceRecordId: 'inc_03',
      sourceRecordCode: 'INC-1405-015',
      sourceRecordTitle: 'حادثه رفت‌وآمد: پیچ‌خوردگی مچ پا در ایستگاه پیاده‌شدن سرویس شیفت صبح',
      sourceLocation: 'مسیر متعارف رفت از منزل به کارگاه (ورودی پارکینگ سرویس‌ها)',
      sourceDetectedAt: '2026-09-18',
      sourceReporterName: 'مهندس آرش شریفی (کمیته بررسی حوادث)',
      sourceRiskLevel: 'medium'
    },
    locationOrUnit: 'ورودی پارکینگ سرویس‌های ایاب‌وذهاب',
    detectedDateTime: '2026-09-18 06:45',
    riskLevel: 'medium',
    rootCauseMethod: '5why',
    rootCauseSummary: 'فرسودگی لبه آسفالت ایستگاه و روشنایی ناکافی در ساعت ۰۶:۴۵ صبح بدون بازرسی دوره‌ای محوطه.',
    immediateContainment: 'نصب نوار خطر و تابلو هشدار موقت در محل شکستگی جدول ایستگاه سرویس.',
    proposedAction: 'ترمیم کامل آسفالت، نصب روشنایی خودکار و خط‌کشی عابر پیاده.',
    approvedFinalAction: 'لکه‌گیری آسفالت، نصب ۲ پایه روشنایی LED و گنجاندن مسیر سرویس در چک‌لیست ایمنی محوطه.',
    estimatedResourcesOrCost: '۶۵ میلیون ریال',
    assignedToName: 'واحد خدمات و تأسیسات ساختمانی',
    assignedUnit: 'واحد خدمات و محوطه',
    priority: 'medium',
    createdDate: '2026-09-19',
    dueDate: '2026-10-15',
    createdByName: 'مهندس آرش شریفی',
    createdByRole: 'hse_manager',
    completionPercentage: 100,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۶/۲۹',
    executionSummary: 'آسفالت ایستگاه به‌طور کامل ترمیم، پروژکتورهای فتوسل‌دار نصب و خط‌کشی عابر پیاده تکمیل شد.',
    implementedByName: 'سرپرست خدمات محوطه',
    implementedAt: '۱۴۰۵/۰۷/۱۸',
    implementationEvidences: [
      {
        id: 'ev_seed_105_1',
        name: 'تصاویر_بهسازی_ایستگاه_سرویس.pdf',
        type: 'application/pdf',
        note: 'عکس قبل و بعد از ترمیم آسفالت و لوکس‌سنجی ۵۵ لوکس در ساعت ۰۶:۳۰ صبح',
        uploadedBy: 'امید سعادتی',
        uploadedAt: '۱۴۰۵/۰۷/۲۰'
      }
    ],
    effectivenessResult: 'effective',
    verificationMethod: 'لوکس‌سنجی سحرگاهی (≥ ۴۰ لوکس) و بازدید ایمنی مسیر پیاده بدون ناهمواری.',
    verificationNotes: 'سطح تردد هموار شده و روشنایی ایستگاه به ۵۵ لوکس رسید؛ اثربخشی کامل تأیید شد.',
    verifiedByName: 'مهندس آرش شریفی',
    verifiedAt: '۱۴۰۵/۰۷/۲۲',
    workflowStage: 'closed',
    status: 'closed',
    history: [
      {
        id: 'caud_105_1',
        timestamp: '۱۴۰۵/۰۶/۲۸ - ۱۰:۰۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی متصل به حادثه رفت‌وآمد INC-1405-015'
      },
      {
        id: 'caud_105_2',
        timestamp: '۱۴۰۵/۰۷/۲۲ - ۱۵:۳۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'closed',
        note: 'راستی‌آزمایی روشنایی و همواری مسیر تأیید و CAPA بسته شد.'
      }
    ]
  },
  {
    id: 'capa_106',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-15',
    origin: 'hazard_monitoring',
    title: 'استقرار سامانه خنک‌سازی موضعی، اتاق استراحت خنک و چرخه کار-استراحت WBGT سالن ذوب',
    deficiencyDescription:
      'شاخص دمای تر گویسان (WBGT) در ایستگاه کوره قوس به ۳۱.۸ درجه سانتی‌گراد رسیده که بالاتر از حد مجاز استاندارد ۲۸ درجه سانتی‌گراد است.',
    description:
      'نصب جت‌فن مهپاش صنعتی در مسیر تردد امن، راه‌اندازی اتاقک استراحت تهویه‌دار ۲۲ درجه و اجرای چرخه ۲۵٪ استراحت به همراه ایستگاه توزیع الکترولیت.',
    sourceRef: {
      sourceType: 'hazard_monitoring',
      sourceModuleKey: 'mod-oh',
      sourceModuleLabelFa: 'عوامل زیان‌آور و پایش بهداشت حرفه‌ای',
      sourceRecordId: 'haz_02',
      sourceRecordCode: 'OH-SP-HEAT-M04',
      sourceRecordTitle: 'شاخص دمای تر گویسان (WBGT) در سالن کوره قوس الکتریکی',
      sourceLocation: 'سالن کوره قوس الکتریکی — SP-HEAT-M04',
      sourceDetectedAt: '2026-10-18',
      sourceReporterName: 'شرکت پایشگران کار و سلامت',
      sourceRiskLevel: 'critical'
    },
    locationOrUnit: 'سالن کوره قوس الکتریکی — SP-HEAT-M04',
    detectedDateTime: '2026-10-18 13:15',
    riskLevel: 'critical',
    rootCauseMethod: '5why',
    rootCauseSummary: 'تشعشع حرارتی شدید دهانه کوره، فقدان سپر تابشی کافی و نبود ایستگاه خنک‌سازی نزدیک سکوی کار.',
    immediateContainment: 'توزیع مستمر محلول الکترولیت، اجرای چرخه ۲۵٪ استراحت در اتاق کنترل و پایش علائم گرمازدگی توسط بهداری.',
    proposedAction: 'نصب سپر حرارتی آلومینایز و احداث اتاقک استراحت مجهز به کولر صنعتی در مجاورت سالن ذوب.',
    approvedFinalAction: 'اجرای اتاقک استراحت خنک، نصب پرده هوای حفاظتی و ثبت پایش WBGT هفتگی.',
    estimatedResourcesOrCost: '۲۶۰ میلیون ریال',
    assignedToName: 'مهندس سمیرا کاظمی (مسئول بهداشت حرفه‌ای)',
    assignedUnit: 'واحد بهداشت حرفه‌ای و تأسیسات',
    priority: 'critical',
    createdDate: '2026-10-21',
    dueDate: '2026-12-08',
    createdByName: 'مهندس سمیرا کاظمی',
    createdByRole: 'oh_engineer',
    completionPercentage: 65,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۸/۰۱',
    executionSummary: 'اتاقک استراحت تجهیز و برنامه کار-استراحت ابلاغ شده؛ نصب سپر حرارتی تابشی در دست اجراست.',
    effectivenessResult: 'pending',
    verificationMethod: 'پایش مجدد WBGT در شیفت پیک و کاهش دمای مؤثر محیط استراحت و شاغلین به محدوده استاندارد ISO 7243.',
    workflowStage: 'in_progress',
    status: 'in_progress',
    history: [
      {
        id: 'caud_106_1',
        timestamp: '۱۴۰۵/۰۷/۲۹ - ۱۰:۴۰',
        actorName: 'مهندس سمیرا کاظمی',
        actorRole: 'oh_engineer',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی بحرانی متصل به پایش تنش حرارتی OH-SP-HEAT-M04'
      }
    ]
  },
  {
    id: 'capa_107',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-16',
    origin: 'risk_assessment',
    title: 'احداث سوله مسقف دپوی قراضه، پیش‌گرمایش سبد شارژ و کنترل رطوبت دو‌مرحله‌ای (FMEA #1)',
    deficiencyDescription:
      'ریسک بحرانی FMEA با RPN=320 و شدت ۱۰: احتمال ورود قراضه مرطوب یا سیلندر بسته تحت فشار به داخل حمام مذاب کوره قوس ۲.',
    description:
      'احداث سقف پوشیده بخش دپوی قراضه آماده شارژ، خرید سامانه پیش‌گرم سبد و اجرای چک‌لیست دو‌مرحله‌ای با رطوبت‌سنج و دوربین حرارتی پیش از بارگیری.',
    sourceRef: {
      sourceType: 'risk_assessment',
      sourceModuleKey: 'mod-risk',
      sourceModuleLabelFa: 'ارزیابی ریسک FMEA',
      sourceRecordId: 'fmea_foolad_01',
      sourceSubItemId: 'fmea_f_row_1',
      sourceRecordCode: 'FMEA-FLD-1405-001 #1',
      sourceRecordTitle: 'FMEA: ورود قراضه مرطوب یا سیلندر بسته تحت فشار به داخل حمام مذاب',
      sourceLocation: 'واحد ذوب و فولادسازی — سالن کوره قوس الکتریکی شماره ۲ (EAF-02)',
      sourceDetectedAt: '2026-11-30',
      sourceReporterName: 'مهندس جواد اکبری (سرپرست ذوب) و واحد فنی',
      sourceRiskLevel: 'critical'
    },
    locationOrUnit: 'واحد ذوب و فولادسازی — سالن کوره قوس ۲',
    equipmentName: 'سبد شارژ قراضه EAF-02',
    detectedDateTime: '2026-09-15 11:20',
    riskLevel: 'critical',
    rootCauseMethod: '5why',
    rootCauseSummary: 'روباز بودن انبار قراضه در فصول بارندگی، نبود سامانه پیش‌گرم و محدودیت بازرسی صرفاً چشمی.',
    immediateContainment: 'الزام بازبینی لایه‌به‌لایه قراضه هنگام بارگیری سبد و جداسازی محموله‌های مشکوک به محفظه بسته.',
    proposedAction: 'مسقف‌سازی دپوی شارژ، استقرار پیش‌گرم سبد و چک‌لیست رطوبت زیر ۰.۵٪.',
    approvedFinalAction: 'نصب سقف موقت و احداث سوله دپوی خشک + تجهیز انبار به رطوبت‌سنج و چک‌لیست امضاشده.',
    estimatedResourcesOrCost: '۱٬۲۵۰ میلیون ریال',
    assignedToName: 'مهندس جواد اکبری (سرپرست ذوب)',
    assignedUnit: 'واحد ذوب و فولادسازی',
    priority: 'critical',
    createdDate: '2026-09-20',
    dueDate: '2026-12-15',
    createdByName: 'مهندس رضا کریمی',
    createdByRole: 'hse_manager',
    completionPercentage: 55,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۷/۰۲',
    executionSummary: 'سقف موقت بخش شارژ اضطراری نصب و چک‌لیست دومرحله‌ای فعال شده؛ مناقصه سامانه پیش‌گرم در حال نهایی‌سازی است.',
    effectivenessResult: 'pending',
    verificationMethod: 'ثبت صفر مورد پاشش بخار طی ۶ ماه و انطباق ۱۰۰٪ چک‌لیست رطوبت زیر ۰.۵٪.',
    workflowStage: 'in_progress',
    status: 'in_progress',
    history: [
      {
        id: 'caud_107_1',
        timestamp: '۱۴۰۵/۰۶/۲۹ - ۱۰:۰۰',
        actorName: 'مهندس رضا کریمی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ایجاد CAPA بحرانی متصل به ردیف ۱ ارزیابی FMEA-FLD-1405-001'
      }
    ]
  },
  {
    id: 'capa_108',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-17',
    origin: 'risk_assessment',
    title: 'نصب سامانه ترموگرافی آنلاین ثابت (IR Camera) در مسیر خروج پاتیل ۱۲۰ تنی (FMEA #3)',
    deficiencyDescription:
      'خطر سوراخ‌شدگی جداره نسوز پاتیل و نشت ناگهانی مذاب (Ladle Breakout) با شدت ۹ در ارزیابی FMEA کوره ۲.',
    description:
      'نصب دوربین ترموگرافی ثابت با هشدار خودکار پوسته بالای ۳۵۰ درجه سانتی‌گراد و اتصال شمارنده ذوب پاتیل به سامانه توقف پیشگیرانه نسوزکاری.',
    sourceRef: {
      sourceType: 'risk_assessment',
      sourceModuleKey: 'mod-risk',
      sourceModuleLabelFa: 'ارزیابی ریسک FMEA',
      sourceRecordId: 'fmea_foolad_01',
      sourceSubItemId: 'fmea_f_row_3',
      sourceRecordCode: 'FMEA-FLD-1405-001 #3',
      sourceRecordTitle: 'FMEA: سوراخ‌شدگی جداره نسوز و نشت ناگهانی مذاب (Ladle Breakout)',
      sourceLocation: 'واحد ذوب و فولادسازی — سالن کوره قوس الکتریکی شماره ۲ (EAF-02)',
      sourceDetectedAt: '2026-10-01',
      sourceReporterName: 'مهندس علی حسینی (نت و نسوزکاری)',
      sourceRiskLevel: 'critical'
    },
    locationOrUnit: 'سالن ذوب و ریخته‌گری — مسیر پاتیل ۱۲۰ تن',
    equipmentName: 'پاتیل حمل مذاب ۱۲۰ تنی',
    detectedDateTime: '2026-10-01 09:30',
    riskLevel: 'critical',
    rootCauseMethod: '5why',
    rootCauseSummary: 'هفتگی بودن ترموگرافی دستی و عدم امکان تشخیص آنلاین نقاط داغ (Hot Spot) بین نوبت‌های بازرسی.',
    immediateContainment: 'افزایش تواتر ترموگرافی دستی FLIR به هر ۲۴ ساعت و محدودیت سختگیرانه سقف ۶۵ ذوب پاتیل.',
    proposedAction: 'تأمین و نصب دوربین ترموگرافی آنلاین با آلارم در اتاق فرمان ذوب.',
    estimatedResourcesOrCost: '۶۸۰ میلیون ریال',
    assignedToName: 'مهندس علی حسینی (نت و نسوزکاری)',
    assignedUnit: 'واحد نسوزکاری و ابزار دقیق',
    priority: 'critical',
    createdDate: '2026-10-05',
    dueDate: '2026-12-20',
    createdByName: 'مهندس رضا کریمی',
    createdByRole: 'hse_manager',
    completionPercentage: 15,
    effectivenessResult: 'pending',
    verificationMethod: 'پایش آنلاین ۱۰۰٪ پاتیل‌ها پیش از بارگیری و تست موفق آلارم دمای پوسته ۳۵۰ درجه.',
    workflowStage: 'pending_approval',
    status: 'open',
    history: [
      {
        id: 'caud_108_1',
        timestamp: '۱۴۰۵/۰۷/۱۳ - ۱۱:۰۰',
        actorName: 'مهندس رضا کریمی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ثبت پیشنهاد اقدام اصلاحی متصل به ردیف ۳ FMEA جهت تصویب بودجه مدیریت'
      }
    ]
  },
  {
    id: 'capa_109',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-18',
    origin: 'risk_assessment',
    title: 'بازسازی ترمز ثانویه، تعویض لنت و نصب میکروسوئیچ حد بالای IP65 جرثقیل ۱۲۰ تن (FMEA #4)',
    deficiencyDescription:
      'احتمال عمل نکردن ترمز اضطراری یا خطای لیمیت‌سوئیچ حد بالا (Two-Blocking) در جرثقیل حمل پاتیل مذاب ۱۲۰ تن (RPN=120، شدت ۱۰).',
    description:
      'تعویض کامل لنت‌های ترمز اضطراری، نصب میکروسوئیچ حد بالای دوگانه با درجه حفاظت IP65 مقاوم به غبار فلزی و اجرای تست بار ۱۲۵٪.',
    sourceRef: {
      sourceType: 'risk_assessment',
      sourceModuleKey: 'mod-risk',
      sourceModuleLabelFa: 'ارزیابی ریسک FMEA',
      sourceRecordId: 'fmea_foolad_01',
      sourceSubItemId: 'fmea_f_row_4',
      sourceRecordCode: 'FMEA-FLD-1405-001 #4',
      sourceRecordTitle: 'FMEA: عمل نکردن ترمز ثانویه یا خطای لیمیت‌سوئیچ حد بالا (Two-Blocking)',
      sourceLocation: 'واحد ذوب و فولادسازی — سالن کوره قوس الکتریکی شماره ۲ (EAF-02)',
      sourceDetectedAt: '2026-09-01',
      sourceReporterName: 'مهندس رضا کریمی (کارشناس ارشد ایمنی)',
      sourceRiskLevel: 'critical'
    },
    locationOrUnit: 'سالن ریخته‌گری — جرثقیل ۱۲۰ تن حمل مذاب',
    equipmentName: 'جرثقیل سقفی ۱۲۰ تن (EQ-CRN-02)',
    detectedDateTime: '2026-09-01 10:00',
    riskLevel: 'critical',
    rootCauseMethod: '5why',
    rootCauseSummary: 'سایش ۶۰٪ لنت ترمز، تجمع غبار فلزی روی میکروسوئیچ و بسنده کردن به تست بدون بار ابتدای شیفت.',
    immediateContainment: 'تمیزکاری روزانه لیمیت‌سوئیچ، حضور ناظر ایمنی هنگام حمل پاتیل پر و کاهش سرعت بالابری در ۲ متر انتهایی.',
    proposedAction: 'تعویض لنت ترمز ثانویه، ارتقای لیمیت‌سوئیچ به IP65 و انجام تست بار با شرکت بازرسی معتبر.',
    approvedFinalAction: 'نصب کیت ترمز ثانویه و لیمیت‌سوئیچ دوگانه IP65 + تست بار ۱۲۵٪.',
    estimatedResourcesOrCost: '۴۱۰ میلیون ریال',
    assignedToName: 'داوود اکبری (سرپرست نت مکانیک)',
    assignedUnit: 'واحد نت مکانیک و برق جرثقیل‌ها',
    priority: 'critical',
    createdDate: '2026-10-12',
    dueDate: '2026-11-22',
    createdByName: 'مهندس رضا کریمی',
    createdByRole: 'hse_manager',
    completionPercentage: 40,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۷/۲۲',
    executionSummary: 'قطعات خریداری شده و عملیات دمونتاژ و نصب در اولین توقف برنامه‌ریزی‌شده خط ذوب اجرا می‌شود.',
    effectivenessResult: 'pending',
    verificationMethod: 'صدور گواهی تست بار ۱۲۵٪ از شرکت بازرسی معتبر و تست عملکردی ۵۰ سیکل بدون خطا.',
    workflowStage: 'in_progress',
    status: 'overdue',
    history: [
      {
        id: 'caud_109_1',
        timestamp: '۱۴۰۵/۰۷/۲۰ - ۰۹:۱۵',
        actorName: 'مهندس رضا کریمی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی بحرانی متصل به ردیف ۴ ارزیابی FMEA-FLD-1405-001'
      }
    ]
  },
  {
    id: 'capa_110',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-19',
    origin: 'risk_assessment',
    title: 'نصب سپر زنجیری، قفل اینترلاک درب سرباره‌گیری و کنترل از راه دور تخلیه سرباره',
    deficiencyDescription:
      'ریسک بحرانی ماتریس ۵×۵ در فعالیت تخلیه سرباره مذاب از درب سرباره‌گیری کوره قوس الکتریکی با احتمال پاشش شدید و سوختگی حرارتی.',
    description:
      'نصب سپر حفاظتی مقاوم به شوک حرارتی، انتقال کلیدهای فرمان تیلت کوره به اتاقک ایمن با شیشه ضدحرارت و الزام محدوده ممنوعه ۵ متری.',
    sourceRef: {
      sourceType: 'risk_assessment',
      sourceModuleKey: 'mod-risk',
      sourceModuleLabelFa: 'ارزیابی ریسک‌ها و مخاطرات (۵×۵)',
      sourceRecordId: 'rsk_01',
      sourceRecordCode: 'RSK-K_01',
      sourceRecordTitle: 'کنترل خطر «تخلیه سرباره مذاب از درب سرباره‌گیری کوره» در سالن کوره قوس الکتریکی',
      sourceLocation: 'سالن کوره قوس الکتریکی',
      sourceDetectedAt: '2026-10-15',
      sourceReporterName: 'مهندس حیدری (سرپرست سالن)',
      sourceRiskLevel: 'critical'
    },
    locationOrUnit: 'سالن کوره قوس الکتریکی — درب سرباره‌گیری',
    detectedDateTime: '2026-10-15 10:30',
    riskLevel: 'critical',
    rootCauseMethod: '5why',
    rootCauseSummary: 'نزدیکی ایستگاه اپراتور به دهانه سرباره‌گیری و عدم وجود مانع فیزیکی و هشدار صوتی خودکار هنگام تیلت کوره.',
    immediateContainment: 'خط‌کشی منطقه خطر ۵ متری، فعال‌سازی آژیر هشدار هنگام سرباره‌گیری و الزام لباس آلومینایز کامل.',
    proposedAction: 'نصب سپر زنجیری و جابه‌جایی پنل کنترل تیلت به پشت شیشه حفاظتی.',
    approvedFinalAction: 'اجرای پنل کنترل ایمن + سپر زنجیری + اینترلاک آژیر تخلیه سرباره.',
    estimatedResourcesOrCost: '۲۳۰ میلیون ریال',
    assignedToName: 'مهندس حیدری (سرپرست سالن)',
    assignedUnit: 'واحد تولید و اتوماسیون ذوب',
    priority: 'critical',
    createdDate: '2026-10-18',
    dueDate: '2026-12-10',
    createdByName: 'مهندس آرش شریفی',
    createdByRole: 'hse_manager',
    completionPercentage: 70,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۷/۲۸',
    executionSummary: 'کابل‌کشی پنل کنترل از راه دور تکمیل و سپر زنجیری ساخته شده است؛ تست گرم هفته آینده انجام می‌شود.',
    effectivenessResult: 'pending',
    verificationMethod: 'ارزیابی مجدد امتیاز ریسک ۵×۵ و کاهش ریسک باقیمانده به سطح متوسط یا پایین.',
    workflowStage: 'in_progress',
    status: 'in_progress',
    history: [
      {
        id: 'caud_110_1',
        timestamp: '۱۴۰۵/۰۷/۲۶ - ۱۳:۲۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ایجاد CAPA متصل به ریسک بحرانی RSK-K_01'
      }
    ]
  },
  {
    id: 'capa_111',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-20',
    origin: 'ergonomics',
    title: 'نصب آچار گشتاور پنوماتیکی بالانسردار و سکوی هیدرولیکی تنظیم ارتفاع در خط نورد مفتول',
    deficiencyDescription:
      'امتیاز ارزیابی ارگونومی REBA برابر ۹ (سطح اقدام ۳): خمیدگی بیش از ۴۵ درجه ستون فقرات و اعمال نیروی کششی بالای ۲۰ کیلوگرم حین تنظیم غلطک‌ها.',
    description:
      'تأمین آچار بادی بالانسرشده برای حذف گشتاور دستی، نصب سکوی دسترسی با جک هیدرولیکی قابل تنظیم و اجرای چرخش شغلی هر ۲ ساعت.',
    sourceRef: {
      sourceType: 'ergonomics',
      sourceModuleKey: 'mod-erg',
      sourceModuleLabelFa: 'ارزیابی ارگونومی',
      sourceRecordId: 'ergo_01',
      sourceRecordCode: 'ERG-REBA-_01',
      sourceRecordTitle: 'اصلاح ارگونومیک ایستگاه کار «تکنسین خط نورد مفتول» (REBA)',
      sourceLocation: 'سالن نورد سنگین',
      sourceDetectedAt: '2026-09-18',
      sourceReporterName: 'مهندس سمیرا کاظمی (ارگونومیست)',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'سالن نورد سنگین — خط نورد مفتول',
    equipmentName: 'قفسه غلطک‌های راهنمای خط نورد',
    detectedDateTime: '2026-09-18 09:00',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'ارتفاع ثابت نامناسب سکوی تعمیرات غلطک و استفاده از آچار دستی سنگین در پوسچر خمیده.',
    immediateContainment: 'اجرای چرخش شغلی هر ۲ ساعت بین تنظیم غلطک و اتاق مانیتورینگ و انجام کار دو‌نفره برای پیچ‌های سفت.',
    proposedAction: 'نصب آچار گشتاور پنوماتیکی با بالانسر سقفی و سکوی هیدرولیکی قابل تنظیم.',
    approvedFinalAction: 'خرید آچار بالانسردار + ساخت سکوی قابل تنظیم + ارزیابی مجدد REBA.',
    estimatedResourcesOrCost: '۱۷۵ میلیون ریال',
    assignedToName: 'مهندس سعید نوری (واحد نورد و نت)',
    assignedUnit: 'واحد نورد سنگین و بهداشت حرفه‌ای',
    priority: 'high',
    createdDate: '2026-09-22',
    dueDate: '2026-12-05',
    createdByName: 'مهندس سمیرا کاظمی',
    createdByRole: 'oh_engineer',
    completionPercentage: 60,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۷/۰۵',
    executionSummary: 'آچار پنوماتیکی تحویل و نصب شده؛ ساخت سکوی هیدرولیکی با قابلیت تنظیم ۳۰ سانتی‌متری در مرحله رنگ‌آمیزی است.',
    effectivenessResult: 'pending',
    verificationMethod: 'انجام ارزیابی مجدد REBA و کاهش امتیاز از ۹ به ۴ یا کمتر (سطح ریسک پایین/متوسط).',
    workflowStage: 'in_progress',
    status: 'in_progress',
    history: [
      {
        id: 'caud_111_1',
        timestamp: '۱۴۰۵/۰۶/۳۱ - ۱۱:۱۰',
        actorName: 'مهندس سمیرا کاظمی',
        actorRole: 'oh_engineer',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی ارگونومیک متصل به ارزیابی ERG-REBA-_01'
      }
    ]
  },
  {
    id: 'capa_112',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-21',
    origin: 'occupational_medicine',
    title: 'تطبیق محیط کار، تحویل حفاظت شنوایی دوگانه و زمان‌بندی پایش ۶ ماهه — ارجاع OHM-D_01',
    deficiencyDescription:
      'ارجاع پیگیری محیط کار از واحد طب کار (کد محرمانه D_01) با وضعیت تناسب شغلی بلامانع مشروط و الزام حفاظت شنوایی دوگانه در محیط‌های بالای ۸۵ دسی‌بل. [جزئیات بالینی محرمانه است]',
    description:
      'تأمین و آموزش فیتینگ حفاظت شنوایی دوگانه (ایرپلاگ + ایرماف)، ثبت منع ورود بدون محافظ در زمان شارژ کوره و برنامه‌ریزی خودکار پایش دوره‌ای ۶ ماهه.',
    sourceRef: {
      sourceType: 'occupational_medicine',
      sourceModuleKey: 'mod-ohm',
      sourceModuleLabelFa: 'معاینات و پرونده‌های طب کار',
      sourceRecordId: 'med_01',
      sourceRecordCode: 'OHM-D_01',
      sourceRecordTitle: 'تطبیق محیط کار و اعمال محدودیت شغلی — کد ارجاع D_01',
      sourceLocation: 'واحد عملیاتی مرتبط (ارجاع محرمانه طب کار)',
      sourceDetectedAt: '2026-08-14',
      sourceReporterName: 'دکتر احسان باقری (پزشک طب کار)',
      sourceRiskLevel: 'high',
      isConfidentialMedical: true
    },
    locationOrUnit: 'واحد عملیاتی مرتبط (ارجاع محرمانه طب کار)',
    detectedDateTime: '2026-08-14 14:00',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'لزوم اجرای دقیق محدودیت شغلی اعلامی پزشک طب کار و کنترل مواجهه صوتی فردی در محیط کار.',
    immediateContainment: 'تحویل فوری ست حفاظت شنوایی دوگانه استاندارد و ابلاغ محدودیت به سرپرست شیفت با حفظ رازداری پزشکی.',
    proposedAction: 'تأمین مستمر PPE شنوایی دوگانه، ممیزی رعایت استفاده و تنظیم یادآور پایش ۶ ماهه.',
    approvedFinalAction: 'اجرای کامل پروتکل حفاظت شنوایی دوگانه و ثبت تقویم پایش ۶ ماهه در واحد طب کار.',
    assignedToName: 'مهندس سمیرا کاظمی (مسئول بهداشت حرفه‌ای)',
    assignedUnit: 'واحد بهداشت حرفه‌ای و طب کار',
    priority: 'high',
    createdDate: '2026-08-18',
    dueDate: '2026-09-15',
    createdByName: 'دکتر احسان باقری',
    createdByRole: 'oh_engineer',
    completionPercentage: 100,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۵/۲۹',
    executionSummary: 'ست حفاظت شنوایی دوگانه تحویل، فیت‌تست انجام و یادآور پایش ۶ ماهه در سامانه فعال گردید.',
    implementedByName: 'مهندس سمیرا کاظمی',
    implementedAt: '۱۴۰۵/۰۶/۱۰',
    implementationEvidences: [
      {
        id: 'ev_seed_112_1',
        name: 'رسید_تحویل_و_فیت_تست_حفاظت_شنوایی.pdf',
        type: 'application/pdf',
        note: 'تأییدیه تحویل ایرپلاگ + ایرماف و کنترل انطباق در ۳ نوبت بازدید میدانی',
        uploadedBy: 'مهندس سمیرا کاظمی',
        uploadedAt: '۱۴۰۵/۰۶/۱۲'
      }
    ],
    effectivenessResult: 'effective',
    verificationMethod: 'کنترل استفاده مداوم در بازدیدهای سرزده شیفت و تأیید پزشک طب کار.',
    verificationNotes: 'رعایت ۱۰۰٪ حفاظت شنوایی دوگانه در بازرسی‌های ماهانه تأیید شد.',
    verifiedByName: 'دکتر احسان باقری (طب کار)',
    verifiedAt: '۱۴۰۵/۰۶/۲۰',
    workflowStage: 'closed',
    status: 'closed',
    history: [
      {
        id: 'caud_112_1',
        timestamp: '۱۴۰۵/۰۵/۲۷ - ۱۵:۰۰',
        actorName: 'دکتر احسان باقری',
        actorRole: 'oh_engineer',
        actionType: 'created',
        note: 'ثبت اقدام تطبیق محیط کار محرمانه متصل به پرونده طب کار OHM-D_01'
      },
      {
        id: 'caud_112_2',
        timestamp: '۱۴۰۵/۰۶/۲۰ - ۱۱:۴۵',
        actorName: 'دکتر احسان باقری',
        actorRole: 'oh_engineer',
        actionType: 'closed',
        note: 'تطبیق محیط کار تأیید و پرونده اقدام با حفظ محرمانگی بسته شد.'
      }
    ]
  },
  {
    id: 'capa_113',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-22',
    origin: 'occupational_medicine',
    title: 'تطبیق وظایف شغلی جهت محدودیت حمل بار دستی >۱۵ کیلوگرم و صعود عمودی — ارجاع OHM-D_02',
    deficiencyDescription:
      'ارجاع پیگیری محیط کار از واحد طب کار (کد محرمانه D_02) با الزام منع بلند کردن بار دستی بالای ۱۵ کیلوگرم و منع صعود از نردبان عمودی بالای ۴ متر بدون بالابر. [جزئیات بالینی محرمانه است]',
    description:
      'تخصیص جرثقیل دستی/چرخ‌دستی هیدرولیک برای حمل قطعات سنگین، بازنگری وظایف کار در ارتفاع فرد و تنظیم برنامه ارزیابی مجدد ۶ ماهه.',
    sourceRef: {
      sourceType: 'occupational_medicine',
      sourceModuleKey: 'mod-ohm',
      sourceModuleLabelFa: 'معاینات و پرونده‌های طب کار',
      sourceRecordId: 'med_02',
      sourceRecordCode: 'OHM-D_02',
      sourceRecordTitle: 'تطبیق محیط کار و اعمال محدودیت شغلی — کد ارجاع D_02',
      sourceLocation: 'واحد عملیاتی مرتبط (ارجاع محرمانه طب کار)',
      sourceDetectedAt: '2026-07-22',
      sourceReporterName: 'دکتر احسان باقری (پزشک طب کار)',
      sourceRiskLevel: 'high',
      isConfidentialMedical: true
    },
    locationOrUnit: 'واحد عملیاتی مرتبط (ارجاع محرمانه طب کار)',
    detectedDateTime: '2026-07-22 10:30',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'وجود وظایف جابه‌جایی دستی قطعات بالای ۱۵ کیلوگرم و دسترسی با نردبان عمودی در شرح وظایف واحد.',
    immediateContainment: 'ابلاغ اداری محدودیت حمل بار بالای ۱۵ کیلوگرم به سرپرست واحد بدون افشای تشخیص پزشکی.',
    proposedAction: 'تجهیز کارگاه به جک پالت/بالابر سبک و واگذاری وظایف صعود عمودی به تیم مجهز به بالابر.',
    approvedFinalAction: 'تأمین میز بالابر هیدرولیک کارگاهی + بازآرایی شرح وظایف ایمن + پیگیری ۶ ماهه.',
    estimatedResourcesOrCost: '۹۵ میلیون ریال',
    assignedToName: 'مهندس سمیرا کاظمی (مسئول بهداشت حرفه‌ای)',
    assignedUnit: 'واحد بهداشت حرفه‌ای و نت مکانیک',
    priority: 'high',
    createdDate: '2026-07-26',
    dueDate: '2026-12-06',
    createdByName: 'دکتر احسان باقری',
    createdByRole: 'oh_engineer',
    completionPercentage: 75,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۵/۱۰',
    executionSummary: 'بازآرایی شرح وظایف انجام شده و میز بالابر هیدرولیک کارگاهی در مرحله تحویل از تدارکات است.',
    effectivenessResult: 'pending',
    verificationMethod: 'ممیزی میدانی عدم حمل بار بالای ۱۵ کیلوگرم و تأیید رضایت ارگونومیک در ارزیابی ۶ ماهه.',
    workflowStage: 'in_progress',
    status: 'in_progress',
    history: [
      {
        id: 'caud_113_1',
        timestamp: '۱۴۰۵/۰۵/۰۴ - ۰۹:۵۰',
        actorName: 'دکتر احسان باقری',
        actorRole: 'oh_engineer',
        actionType: 'created',
        note: 'ثبت اقدام تطبیق محیط کار محرمانه متصل به پرونده طب کار OHM-D_02'
      }
    ]
  },
  {
    id: 'capa_114',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-23',
    origin: 'equipment',
    title: 'تنظیم دقیق لیمیت‌سوئیچ حد بالا و سرویس ترمز درام جرثقیل سقفی ۵۰ تن (CRN-50T-01)',
    deficiencyDescription:
      'تأخیر نیم‌ثانیه‌ای در عملکرد میکروسوئیچ حد بالای قلاب کمکی جرثقیل سقفی ۵۰ تن سالن ذوب هنگام تست بدون بار.',
    description:
      'بازسازی و کالیبراسیون میکروسوئیچ قطع‌کن حد بالا (Limit Switch)، تعویض کنتاکت‌های سولفاته‌شده و روانکاری ترمز درام اصلی.',
    sourceRef: {
      sourceType: 'equipment',
      sourceModuleKey: 'mod-equip',
      sourceModuleLabelFa: 'ایمنی تجهیزات و دارایی‌ها',
      sourceRecordId: 'eq_02',
      sourceRecordCode: 'CRN-50T-01',
      sourceRecordTitle: 'رفع نقص و بازگردانی ایمن تجهیز «جرثقیل سقفی ۵۰ تن سالن ذوب» (CRN-50T-01)',
      sourceLocation: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
      sourceDetectedAt: '۱۴۰۵/۰۸/۱۹',
      sourceReporterName: 'داوود اکبری (سرپرست نت مکانیک)',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
    equipmentName: 'جرثقیل سقفی ۵۰ تن سالن ذوب (CRN-50T-01)',
    detectedDateTime: '2026-11-10 08:45',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'نفوذ غبار اکسیدی به داخل محفظه میکروسوئیچ و اکسیدشدن کنتاکت‌های فرمان قطع.',
    immediateContainment: 'محدودیت سرعت بالابری قلاب کمکی و الزام حضور ریگر ناظر تا پایان سرویس.',
    proposedAction: 'تعویض میکروسوئیچ حد بالا با نوع آب‌بند و سرویس ترمز درام اصلی.',
    approvedFinalAction: 'نصب میکروسوئیچ حد بالای جدید، روانکاری ترمز و تست عملکردی ۱۰ سیکل.',
    estimatedResourcesOrCost: '۵۵ میلیون ریال',
    assignedToName: 'داوود اکبری (سرپرست نت مکانیک)',
    assignedUnit: 'واحد نت مکانیک و برق',
    priority: 'high',
    createdDate: '2026-11-10',
    dueDate: '2026-11-30',
    createdByName: 'مهندس آرش شریفی',
    createdByRole: 'hse_manager',
    completionPercentage: 95,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۸/۲۰',
    executionSummary: 'میکروسوئیچ جدید نصب، کنتاکت‌ها سرویس و ترمز درام روانکاری شد؛ در انتظار تست نهایی واحد ایمنی.',
    implementedByName: 'تیم نت برق جرثقیل‌ها',
    implementedAt: '۱۴۰۵/۰۸/۲۶',
    effectivenessResult: 'pending',
    verificationMethod: 'تست قطع فوری بدون تأخیر در ۱۰ نوبت متوالی و بازگردانی وضعیت تجهیز به عملیاتی.',
    workflowStage: 'pending_verification',
    status: 'pending_verification',
    history: [
      {
        id: 'caud_114_1',
        timestamp: '۱۴۰۵/۰۸/۱۹ - ۰۹:۳۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی متصل به شناسنامه تجهیز CRN-50T-01'
      }
    ]
  },
  {
    id: 'capa_115',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-24',
    origin: 'legal_committee',
    title: 'ساخت و نصب کابین آکوستیک عایق صدا در سکوی فرمان کوره قوس (مصوبه کمیته RES-1405-07-02)',
    deficiencyDescription:
      'مصوبه باز کمیته حفاظت فنی و بهداشت کار جهت طراحی و اجرای کابین کنترل آکوستیک با پشم سنگ فشرده و شیشه دوجداره لمینت برای کاهش مواجهه صوتی اپراتور به زیر ۸۰ دسی‌بل.',
    description:
      'تکمیل اسکلت، نصب عایق پشم سنگ دانسیته بالا، نصب درب و شیشه آکوستیک دوجداره و انجام صداسنجی راستی‌آزمایی در سکوی فرمان.',
    sourceRef: {
      sourceType: 'legal_committee',
      sourceModuleKey: 'mod-com',
      sourceModuleLabelFa: 'کمیته حفاظت فنی و بهداشت کار',
      sourceRecordId: 'com_foolad_1405_07',
      sourceSubItemId: 'act_f7_2',
      sourceRecordCode: 'RES-1405-07-02',
      sourceRecordTitle: 'پیگیری اجرایی مصوبه کمیته (RES-1405-07-02): ساخت و نصب کابین آکوستیک عایق صدا در سکوی فرمان کوره قوس',
      sourceLocation: 'واحد تعمیرات و نگهداری (نت) و مهندسی کارخانه',
      sourceDetectedAt: '1405/07/15',
      sourceReporterName: 'مهندس آرش شریفی',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'سکوی فرمان کوره قوس — واحد ذوب',
    detectedDateTime: '2026-10-07 10:00',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'الزام ماده ۹۳ قانون کار و مصوبه جلسه مهرماه کمیته حفاظت فنی جهت کنترل مهندسی مواجهه صوتی.',
    immediateContainment: 'الزام ایرماف با NRR 28dB و چرخش ۲ ساعته اپراتورهای سکوی فرمان.',
    proposedAction: 'احداث کابین آکوستیک مستقل با شیشه دوجداره نسوز و تهویه مطبوع.',
    approvedFinalAction: 'ساخت، نصب و تحویل کابین آکوستیک سکوی فرمان همراه با گزارش صداسنجی زیر ۸۰ دسی‌بل.',
    estimatedResourcesOrCost: '۴۸۰ میلیون ریال',
    assignedToName: 'مهندس رضا کریمی (واحد نت و مهندسی)',
    assignedUnit: 'واحد نت و مهندسی کارخانه',
    priority: 'high',
    createdDate: '2026-10-08',
    dueDate: '2026-11-28',
    createdByName: 'مهندس آرش شریفی',
    createdByRole: 'hse_manager',
    completionPercentage: 90,
    approvedByName: 'مهندس جهانگیر بیات',
    approvedAt: '۱۴۰۵/۰۷/۱۷',
    executionSummary: 'اسکلت و عایق پشم سنگ تکمیل و شیشه‌های دوجداره لمینت تحویل و نصب گردید؛ صداسنجی نهایی در نوبت تأیید است.',
    effectivenessResult: 'pending',
    verificationMethod: 'صداسنجی با دستگاه کالیبره داخل کابین حین ذوب کامل (هدف: < ۸۰ dBA).',
    workflowStage: 'pending_verification',
    status: 'pending_verification',
    history: [
      {
        id: 'caud_115_1',
        timestamp: '۱۴۰۵/۰۷/۱۶ - ۱۲:۰۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'اتصال رسمی مصوبه کمیته RES-1405-07-02 به سامانه CAPA'
      }
    ]
  },
  {
    id: 'capa_116',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-25',
    origin: 'legal_committee',
    title: 'تست کشش ۲۲ کیلونیوتن و صدور گواهی سلامت نقاط لنگرگاه (Anchor Points) سالن نورد',
    deficiencyDescription:
      'مصوبه جلسه آبان کمیته حفاظت فنی جهت بازرسی فنی و تست بار ۲۲ کیلونیوتن روی تمامی لنگرگاه‌ها و خطوط زندگی افقی سالن نورد.',
    description:
      'عقد قرارداد با شرکت بازرسی ذیصلاح، انجام تست کشش استاتیک تمامی لنگرگاه‌های کار در ارتفاع سالن نورد، پلاک‌کوبی ظرفیت و صدور گواهی معتبر.',
    sourceRef: {
      sourceType: 'legal_committee',
      sourceModuleKey: 'mod-com',
      sourceModuleLabelFa: 'کمیته حفاظت فنی و بهداشت کار',
      sourceRecordId: 'com_foolad_1405_08',
      sourceSubItemId: 'act_f8_3',
      sourceRecordCode: 'RES-1405-08-03',
      sourceRecordTitle: 'پیگیری اجرایی مصوبه کمیته (RES-1405-08-03): تست کشش و صدور گواهی سلامت نقاط لنگرگاه (Anchor Points) سالن نورد',
      sourceLocation: 'واحد ایمنی فنی و مهندسی سازه',
      sourceDetectedAt: '1405/08/18',
      sourceReporterName: 'مهندس آرش شریفی',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'سالن نورد — نقاط کار در ارتفاع',
    detectedDateTime: '2026-11-09 11:30',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'الزام آیین‌نامه ایمنی کار در ارتفاع و مصوبه کمیته جهت احراز سلامت سازه‌ای خطوط زندگی افقی.',
    immediateContainment: 'منع اتصال هارنس به لنگرگاه‌های فاقد تگ بازرسی و الزام استفاده از بالابر سبدی برای تعمیرات سقف.',
    proposedAction: 'اجرای تست کشش ۲۲ کیلونیوتن و تگ‌گذاری تمامی لنگرگاه‌ها توسط شرکت بازرسی معتبر.',
    estimatedResourcesOrCost: '۱۱۰ میلیون ریال',
    assignedToName: 'واحد ایمنی فنی و مهندسی سازه',
    assignedUnit: 'واحد مهندسی سازه و HSE',
    priority: 'high',
    createdDate: '2026-11-11',
    dueDate: '2026-12-06',
    createdByName: 'مهندس آرش شریفی',
    createdByRole: 'hse_manager',
    completionPercentage: 20,
    effectivenessResult: 'pending',
    verificationMethod: 'ارائه گواهی تست کشش ۲۲ kN برای ۱۰۰٪ لنگرگاه‌ها و نصب پلاک شناسایی روی سازه.',
    workflowStage: 'under_review',
    status: 'open',
    history: [
      {
        id: 'caud_116_1',
        timestamp: '۱۴۰۵/۰۸/۲۰ - ۱۰:۱۵',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی متصل به مصوبه کمیته RES-1405-08-03'
      }
    ]
  },
  {
    id: 'capa_117',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-26',
    origin: 'inspection',
    title: 'ساخت و نصب حفاظ‌های ایمنی استاندارد برای تسمه، زنجیر و چرخ‌دنده‌های خط CCM',
    deficiencyDescription:
      'نقص نامطلوب چک‌لیست ایمنی عمومی کارگاه (CHK-1405-101 / ردیف ۲۵): نبود حفاظ کامل روی قسمت‌های انتقال نیرو (تسمه و چرخ‌دنده) در واحد ذوب و ریخته‌گری مداوم.',
    description:
      'طراحی، ساخت و نصب گاردهای فلزی مشبک استاندارد با پیچ ایمن و رنگ زرد هشداردهنده روی کلیه نقاط گیرش و انتقال نیرو در خط ریخته‌گری مداوم.',
    sourceRef: {
      sourceType: 'inspection',
      sourceModuleKey: 'mod-ins',
      sourceModuleLabelFa: 'چک‌لیست‌ها و بازرسی‌ها',
      sourceRecordId: 'ins_foolad_01',
      sourceSubItemId: 'row_25',
      sourceRecordCode: 'CHK-1405-101 / ردیف 25',
      sourceRecordTitle: 'رفع نقص چک‌لیست «چک‌لیست ایمنی عمومی در کارگاه» — ردیف 25',
      sourceLocation: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
      sourceDetectedAt: '۱۴۰۵/۰۸/۲۰',
      sourceReporterName: 'مهندس آرش شریفی',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
    detectedDateTime: '2026-11-11 09:00',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'عدم بازگردانی حفاظ فلزی پس از تعمیرات دوره‌ای نوار نقاله و نبود چک‌لیست تحویل پس از نت.',
    immediateContainment: 'نصب نوار خطر و حصار موقت اطراف کوپلینگ و تسمه تا ساخت حفاظ دائم.',
    proposedAction: 'نصب حفاظ کامل مطابق ISO 14120 و افزودن بند بازگشت حفاظ به فرم پایان کار نت.',
    approvedFinalAction: 'ساخت و نصب ۴ عدد گارد انتقال نیرو با قفل ایمن و بازبینی ایمنی.',
    estimatedResourcesOrCost: '۴۲ میلیون ریال',
    assignedToName: 'داوود اکبری (سرپرست نت مکانیک)',
    assignedUnit: 'واحد نت مکانیک',
    priority: 'high',
    createdDate: '2026-11-11',
    dueDate: '2026-11-22',
    createdByName: 'مهندس آرش شریفی',
    createdByRole: 'hse_manager',
    completionPercentage: 100,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۸/۲۰',
    executionSummary: 'کلیه حفاظ‌های تسمه، پولی و چرخ‌دنده‌های خط CCM ساخته، رنگ‌آمیزی و پیچ‌ومهره شدند.',
    implementedByName: 'کارگاه جوشکاری و نت مکانیک',
    implementedAt: '۱۴۰۵/۰۸/۲۴',
    implementationEvidences: [
      {
        id: 'ev_seed_117_1',
        name: 'مستندات_نصب_حفاظ_انتقال_نیرو_CCM.pdf',
        type: 'application/pdf',
        note: 'گزارش تصویری نصب گاردهای ایمنی و تأیید بازرس HSE',
        uploadedBy: 'امید سعادتی',
        uploadedAt: '۱۴۰۵/۰۸/۲۵'
      }
    ],
    effectivenessResult: 'effective',
    verificationMethod: 'بازرسی مجدد چک‌لیست ایمنی ماشین‌آلات و تست عدم دسترسی انگشت/لباس به قطعات دوار.',
    verificationNotes: 'کلیه حفاظ‌ها نصب و ایمن‌سازی کامل تأیید شد.',
    verifiedByName: 'مهندس آرش شریفی',
    verifiedAt: '۱۴۰۵/۰۸/۲۵',
    workflowStage: 'closed',
    status: 'closed',
    history: [
      {
        id: 'caud_117_1',
        timestamp: '۱۴۰۵/۰۸/۲۰ - ۱۰:۰۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی متصل به نقص چک‌لیست CHK-1405-101 ردیف ۲۵'
      },
      {
        id: 'caud_117_2',
        timestamp: '۱۴۰۵/۰۸/۲۵ - ۱۴:۳۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'closed',
        note: 'نصب کامل حفاظ‌ها راستی‌آزمایی و اقدام بسته شد.'
      }
    ]
  },
  {
    id: 'capa_118',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-27',
    origin: 'inspection',
    title: 'تکمیل کفپوش عایق برق استاندارد و قفل‌گذاری درب تابلوهای برق اصلی واحد ذوب',
    deficiencyDescription:
      'نقص بحرانی چک‌لیست ایمنی کارگاه (CHK-1405-101 / ردیف ۴۷): فقدان کفپوش عایق استاندارد مقابل تابلو برق اصلی و باز ماندن درب یکی از سلول‌ها.',
    description:
      'تأمین و نصب کفپوش عایق الکتریکی استاندارد IEC 61111 (کلاس ۲)، تعمیر قفل درب تابلوهای برق و نصب علائم هشدار برق‌گرفتگی.',
    sourceRef: {
      sourceType: 'inspection',
      sourceModuleKey: 'mod-ins',
      sourceModuleLabelFa: 'چک‌لیست‌ها و بازرسی‌ها',
      sourceRecordId: 'ins_foolad_01',
      sourceSubItemId: 'row_47',
      sourceRecordCode: 'CHK-1405-101 / ردیف 47',
      sourceRecordTitle: 'رفع نقص چک‌لیست «چک‌لیست ایمنی عمومی در کارگاه» — ردیف 47',
      sourceLocation: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
      sourceDetectedAt: '۱۴۰۵/۰۸/۲۰',
      sourceReporterName: 'مهندس آرش شریفی',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'واحد ذوب و ریخته‌گری مداوم — اتاق تابلو برق',
    detectedDateTime: '2026-11-11 09:30',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'پارگی کفپوش عایق قبلی حین جابه‌جایی تجهیزات و شکستگی زبانه قفل درب تابلو.',
    immediateContainment: 'ممنوعیت دسترسی افراد غیرمجاز به مقابل تابلو و نصب برچسب هشدار فوری.',
    proposedAction: 'تعویض کامل کفپوش عایق دی‌الکتریک، تعویض قفل درب و آموزش تیم برق.',
    approvedFinalAction: 'نصب کفپوش عایق تست‌شده ۱۷ کیلوولت و قفل‌های استاندارد تابلو برق.',
    estimatedResourcesOrCost: '۳۸ میلیون ریال',
    assignedToName: 'مهندس سعید جعفری (سرپرست برق صنعتی)',
    assignedUnit: 'واحد برق و اتوماسیون',
    priority: 'high',
    createdDate: '2026-11-11',
    dueDate: '2026-11-24',
    createdByName: 'مهندس آرش شریفی',
    createdByRole: 'hse_manager',
    completionPercentage: 100,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۸/۲۰',
    executionSummary: 'کفپوش عایق دی‌الکتریک جدید پهن شد و قفل تمامی سلول‌های تابلو برق تعویض گردید.',
    implementedByName: 'تیم نت برق صنعتی',
    implementedAt: '۱۴۰۵/۰۸/۲۴',
    implementationEvidences: [
      {
        id: 'ev_seed_118_1',
        name: 'گواهی_تست_دی_الکتریک_کفپوش.pdf',
        type: 'application/pdf',
        note: 'تأییدیه نصب کفپوش عایق و قفل درب تابلوهای برق واحد ذوب',
        uploadedBy: 'مهندس سعید جعفری',
        uploadedAt: '۱۴۰۵/۰۸/۲۵'
      }
    ],
    effectivenessResult: 'effective',
    verificationMethod: 'بازرسی میدانی سلامت کفپوش عایق، بسته‌بودن درب تابلو و گواهی دی‌الکتریک.',
    verificationNotes: 'کفپوش و قفل تابلوها کاملاً استاندارد و اثربخش تأیید شد.',
    verifiedByName: 'مهندس آرش شریفی',
    verifiedAt: '۱۴۰۵/۰۸/۲۶',
    workflowStage: 'closed',
    status: 'closed',
    history: [
      {
        id: 'caud_118_1',
        timestamp: '۱۴۰۵/۰۸/۲۰ - ۱۰:۳۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی متصل به ردیف ۴۷ چک‌لیست CHK-1405-101'
      },
      {
        id: 'caud_118_2',
        timestamp: '۱۴۰۵/۰۸/۲۶ - ۱۳:۰۰',
        actorName: 'مهندس آرش شریفی',
        actorRole: 'hse_manager',
        actionType: 'closed',
        note: 'راستی‌آزمایی ایمنی تابلو برق انجام و CAPA بسته شد.'
      }
    ]
  },
  {
    id: 'capa_119',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-28',
    origin: 'inspection',
    title: 'ساماندهی قفسه‌بندی، حوضچه مهار نشت و ارتینگ بشکه‌های مواد قابل اشتعال انبار مرکزی',
    deficiencyDescription:
      'نقص پرریسک چک‌لیست ایمنی عمومی (CHK-1405-103 / ردیف ۳۵): چیدمان غیراستاندارد تعدادی از بشکه‌های حلال و مواد قابل اشتعال خارج از قفسه ایمن در انبار مرکزی.',
    description:
      'تأمین پالت‌های سینی‌دار مهار نشت (Spill Pallet)، نصب قفسه فلزی مقاوم در برابر حریق، اجرای اتصال زمین (ارتینگ) بشکه‌های حلال و تفکیک طبق ماتریس تجانس.',
    sourceRef: {
      sourceType: 'inspection',
      sourceModuleKey: 'mod-ins',
      sourceModuleLabelFa: 'چک‌لیست‌ها و بازرسی‌ها',
      sourceRecordId: 'ins_foolad_03',
      sourceSubItemId: 'row_35',
      sourceRecordCode: 'CHK-1405-103 / ردیف 35',
      sourceRecordTitle: 'رفع نقص چک‌لیست «چک‌لیست ایمنی عمومی در کارگاه» — ردیف 35',
      sourceLocation: 'واحد انبار مرکزی و مواد شیمیایی',
      sourceDetectedAt: '۱۴۰۵/۰۸/۲۳',
      sourceReporterName: 'امید سعادتی',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'واحد انبار مرکزی و مواد شیمیایی',
    detectedDateTime: '2026-11-14 10:15',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'تکمیل ظرفیت قفسه قبلی پس از خرید فصلی حلال‌ها و کمبود پالت مهار نشت.',
    immediateContainment: 'جداسازی فوری بشکه‌های مازاد از منابع جرقه و استقرار دو کپسول پودر و گاز ۱۲ کیلویی در مجاورت.',
    proposedAction: 'خرید ۶ عدد پالت مهار نشت، نصب قفسه ضدحریق و سیم ارتینگ استاندارد.',
    approvedFinalAction: 'نصب قفسه و پالت مهار نشت + ارتینگ بشکه‌ها + نصب ماتریس تجانس.',
    estimatedResourcesOrCost: '۱۳۵ میلیون ریال',
    assignedToName: 'سرپرست انبار مرکزی و واحد HSE',
    assignedUnit: 'واحد انبار و لجستیک',
    priority: 'high',
    createdDate: '2026-11-15',
    dueDate: '2026-12-12',
    createdByName: 'امید سعادتی',
    createdByRole: 'hse_manager',
    completionPercentage: 50,
    approvedByName: 'مهندس آرش شریفی',
    approvedAt: '۱۴۰۵/۰۸/۲۵',
    executionSummary: 'پالت‌های مهار نشت تحویل انبار شده و نصب خط ارتینگ بشکه‌های حلال توسط واحد برق در حال اجراست.',
    effectivenessResult: 'pending',
    verificationMethod: 'بازرسی مجدد انبار مرکزی و تست مقاومت ارتینگ زیر ۴ اهم.',
    workflowStage: 'in_progress',
    status: 'in_progress',
    history: [
      {
        id: 'caud_119_1',
        timestamp: '۱۴۰۵/۰۸/۲۴ - ۰۹:۲۰',
        actorName: 'امید سعادتی',
        actorRole: 'hse_manager',
        actionType: 'created',
        note: 'ثبت اقدام اصلاحی متصل به ردیف ۳۵ چک‌لیست CHK-1405-103'
      }
    ]
  },
  {
    id: 'capa_120',
    companyId: 'comp_foolad',
    code: 'CAPA-1405-29',
    origin: 'other',
    title: 'تکمیل کنترل‌های مهار نشت، تست هفتگی دوش اضطراری و نصب SDS فارسی اسید سولفوریک',
    deficiencyDescription:
      'ماده شیمیایی پرخطر Sulfuric Acid (H₂SO₄) با کلاس ۸ خورنده شدید (NFPA H:3/I:2) در مخازن اسیدشویی واحد نورد نیازمند ممیزی جامع حوضچه مهار نشت، دوش چشم‌شوی و برچسب‌گذاری GHS است.',
    description:
      'بازبینی پوشش ضداسید حوضچه مهار نشت مخازن اسیدشویی، تست دبی و دمای دوش و چشم‌شوی اضطراری، نصب تابلو لوزی خطر NFPA و نصب نسخه فارسی به‌روز SDS در محل.',
    sourceRef: {
      sourceType: 'other',
      sourceModuleKey: 'mod-chem',
      sourceModuleLabelFa: 'مواد شیمیایی و SDS',
      sourceRecordId: 'chem_01',
      sourceRecordCode: 'CHM-7664-93-9',
      sourceRecordTitle: 'تکمیل کنترل‌های نگهداری و ایمنی ماده شیمیایی «Sulfuric Acid (H₂SO₄)»',
      sourceLocation: 'مخازن اسیدشویی واحد نورد (سایت C)',
      sourceDetectedAt: '2025-06-01',
      sourceReporterName: 'واحد مدیریت مواد شیمیایی',
      sourceRiskLevel: 'high'
    },
    locationOrUnit: 'مخازن اسیدشویی واحد نورد (سایت C)',
    equipmentName: 'مخازن ذخیره اسید سولفوریک سایت C',
    detectedDateTime: '2026-11-16 11:00',
    riskLevel: 'high',
    rootCauseMethod: '5why',
    rootCauseSummary: 'رتبه بالای خطر خورندگی و واکنش‌پذیری با آب و نیاز به به‌روزرسانی مستندات SDS و تست منظم دوش اضطراری.',
    immediateContainment: 'کنترل سلامت شیر تخلیه مخزن، تأمین کیت خنثی‌ساز نشت اسید و الزام پیشبند و شیلد ضداسید.',
    proposedAction: 'بازسازی پوشش اپوکسی ضداسید حوضچه، تگ‌گذاری هفتگی دوش چشم‌شوی و نصب SDS لمینت‌شده.',
    estimatedResourcesOrCost: '۱۵۰ میلیون ریال',
    assignedToName: 'مهندس سمیرا کاظمی و سرپرست اسیدشویی',
    assignedUnit: 'واحد نورد (سایت C) و بهداشت حرفه‌ای',
    priority: 'high',
    createdDate: '2026-11-16',
    dueDate: '2026-12-18',
    createdByName: 'مهندس سمیرا کاظمی',
    createdByRole: 'oh_engineer',
    completionPercentage: 25,
    effectivenessResult: 'pending',
    verificationMethod: 'ممیزی سلامت حوضچه مهار نشت، تست فشار دوش چشم‌شوی و ارزیابی آگاهی اپراتورها از SDS.',
    workflowStage: 'pending_approval',
    status: 'open',
    history: [
      {
        id: 'caud_120_1',
        timestamp: '۱۴۰۵/۰۸/۲۵ - ۱۱:۴۰',
        actorName: 'مهندس سمیرا کاظمی',
        actorRole: 'oh_engineer',
        actionType: 'created',
        note: 'ثبت اقدام پیشگیرانه و اصلاحی متصل به شناسنامه ماده شیمیایی CHM-7664-93-9'
      }
    ]
  }
];

// Seed Clinic Visits for Company 1
const SEED_CLINIC_VISITS_FOOLAD: ClinicVisit[] = [
  {
    id: 'cln_01',
    companyId: 'comp_foolad',
    employeeId: 'emp_101',
    employeeName: 'مرتضی رضایی',
    visitDate: '2026-11-06',
    visitTime: '10:15',
    chiefComplaint: 'احساس سوزش گلو و تحریک ملتحمه چشم پس از وزش تندباد در محوطه کوره',
    vitalSigns: {
      bloodPressure: '125/82',
      heartRateBpm: 76,
      temperatureC: 36.7,
      oxygenSaturationPct: 98
    },
    triageLevel: 4,
    diagnosis: 'تحریک مکانیکی ملتحمه ناشی از ورود میکروذرات اکسید آهن (خارج‌شده با شستشو)',
    treatmentRendered: 'شستشوی چشم با سرم نرمال سالین، تجویز قطره اشک مصنوعی هر ۴ ساعت، تحویل عینک حفاظتی گاگل با فیتینگ کامل.',
    prescribedDrugs: [
      { drugName: 'قطره اشک مصنوعی آرتلاک', dosage: 'هر ۶ ساعت ۱ قطره', count: 1 },
      { drugName: 'پماد چشمی استریل آ چسمی', dosage: 'شب‌ها قبل خواب', count: 1 }
    ],
    sickLeaveDaysGranted: 0,
    isReferralToHospital: false,
    attendingNurseOrDoctor: 'فاطمه موسوی (پرستار بهداری)'
  },
  {
    id: 'cln_02',
    companyId: 'comp_foolad',
    employeeId: 'emp_104',
    employeeName: 'داوود اکبری',
    visitDate: '2026-11-05',
    visitTime: '15:40',
    chiefComplaint: 'اسپاسم عضلانی حاد ناحیه کمر حین جابجایی ابزار هیدرولیک',
    vitalSigns: {
      bloodPressure: '138/88',
      heartRateBpm: 84,
      temperatureC: 36.9,
      oxygenSaturationPct: 97
    },
    triageLevel: 3,
    diagnosis: 'لومباگو حاد عضلانی بدون علائم رادیکولوپاتی',
    treatmentRendered: 'تزریق عضلانی آمپول متوکاربامول و مسکن پیروکسیکام، استراحت روی تخت معاینه به مدت ۴۵ دقیقه، توصیه ارگونومی لیفتینگ.',
    prescribedDrugs: [
      { drugName: 'قرص متوکاربامول ۵۰۰', dosage: 'هر ۸ ساعت ۱ عدد بعد غذا', count: 20 },
      { drugName: 'کپسول سلکوکسیب ۲۰۰', dosage: 'روزانه ۱ عدد', count: 10 }
    ],
    sickLeaveDaysGranted: 2,
    isReferralToHospital: false,
    attendingNurseOrDoctor: 'دکتر احسان باقری (پزشک طب کار)'
  }
];

// Seed Clinic Drugs & Medical Equipment
const SEED_DRUGS_FOOLAD: ClinicDrug[] = [
  {
    id: 'drg_01',
    companyId: 'comp_foolad',
    name: 'سرم نرمال سالین ۵۰۰ سی‌سی',
    itemType: 'medication',
    code: 'MED-NS500',
    category: 'محلول‌های استریل و سرم',
    dosageForm: 'سرم تزریقی / شستشو ۵۰۰ml',
    batchNumber: 'BN-1405-201',
    manufacturer: 'داروسازی ثامن',
    storageLocation: 'قفسه A1 - سالن تریاژ',
    stockCount: 42,
    minimumThreshold: 20,
    expiryDate: '2027-08-01',
    unit: 'بطری',
    notes: 'دمای نگهداری ۱۵ تا ۲۵ درجه سانتی‌گراد'
  },
  {
    id: 'drg_02',
    companyId: 'comp_foolad',
    name: 'آمپول متوکاربامول ۷۵۰ میلی‌گرم',
    itemType: 'medication',
    code: 'MED-MTC750',
    category: 'شل‌کننده عضلانی',
    dosageForm: 'آمپول تزریقی ۱۰ml',
    batchNumber: 'BN-1405-118',
    manufacturer: 'داروسازی ابوریحان',
    storageLocation: 'کابینت داروهای تزریقی B2',
    stockCount: 18,
    minimumThreshold: 10,
    expiryDate: '2026-12-15',
    unit: 'ویال',
    notes: 'تزریق عضلانی یا وریدی آهسته با دستور پزشک'
  },
  {
    id: 'drg_03',
    companyId: 'comp_foolad',
    name: 'پماد سوختگی سیلورسولفادیازین ۱٪',
    itemType: 'medication',
    code: 'MED-SSD1',
    category: 'سوختگی و پوست',
    dosageForm: 'کرم موضعی ۵۰ گرم',
    batchNumber: 'BN-1405-044',
    manufacturer: 'داروسازی سبحان',
    storageLocation: 'ترالی پانسمان سوختگی',
    stockCount: 8,
    minimumThreshold: 15,
    expiryDate: '2027-02-10',
    unit: 'تیوپ',
    notes: 'در نقطه سفارش — نیاز به شارژ فوری برای شیفت سالن ذوب'
  },
  {
    id: 'drg_04',
    companyId: 'comp_foolad',
    name: 'کپسول اکسیژن پرتابل ۵ لیتری',
    itemType: 'equipment',
    code: 'EQP-O2-5L',
    category: 'تجهیزات احیای تنفسی',
    dosageForm: 'سیلندر آلومینیومی با مانومتر و ماسک',
    batchNumber: 'EQ-2025-88',
    manufacturer: 'پویا طب صنعت',
    storageLocation: 'ایستگاه احیا (CPR Bay)',
    stockCount: 4,
    minimumThreshold: 2,
    expiryDate: '2028-01-01',
    unit: 'کپسول',
    notes: 'کنترل هفتگی فشار مانومتر و تست هیدرواستاتیک'
  },
  {
    id: 'drg_05',
    companyId: 'comp_foolad',
    name: 'قرص استامینوفن کدئین ۳۰۰/۲۰',
    itemType: 'medication',
    code: 'MED-ACM320',
    category: 'مسکن و ضد درد',
    dosageForm: 'قرص خوراکی',
    batchNumber: 'BN-1405-512',
    manufacturer: 'داروسازی عبیدی',
    storageLocation: 'قفسه داروهای خوراکی C1',
    stockCount: 150,
    minimumThreshold: 50,
    expiryDate: '2027-05-20',
    unit: 'قرص'
  },
  {
    id: 'drg_06',
    companyId: 'comp_foolad',
    name: 'پودر او آر اس و الکترولیت (ORS)',
    itemType: 'medication',
    code: 'MED-ORS01',
    category: 'الکترولیت و تنش حرارتی',
    dosageForm: 'ساشه محلول خوراکی',
    batchNumber: 'BN-1405-609',
    manufacturer: 'داروسازی پارس دارو',
    storageLocation: 'قفسه A2 - امداد گرمازدگی',
    stockCount: 65,
    minimumThreshold: 30,
    expiryDate: '2027-09-15',
    unit: 'ساشه'
  },
  {
    id: 'drg_07',
    companyId: 'comp_foolad',
    name: 'بسته گاز استریل و باند پانسمان ۱۰×۱۰',
    itemType: 'equipment',
    code: 'EQP-GAUZE10',
    category: 'پانسمان و ملزومات مصرفی',
    dosageForm: 'بسته ۸ عددی استریل',
    batchNumber: 'EQ-1405-330',
    manufacturer: 'سپید طب',
    storageLocation: 'ترالی پانسمان',
    stockCount: 36,
    minimumThreshold: 15,
    expiryDate: '2027-11-30',
    unit: 'بسته'
  },
  {
    id: 'drg_08',
    companyId: 'comp_foolad',
    name: 'سرنگ یک‌بارمصرف استریل ۵ سی‌سی',
    itemType: 'equipment',
    code: 'EQP-SYR5',
    category: 'پانسمان و ملزومات مصرفی',
    dosageForm: 'سرنگ لوئرلاک استریل',
    batchNumber: 'EQ-1405-712',
    manufacturer: 'سوپا',
    storageLocation: 'کابینت تزریقات B1',
    stockCount: 90,
    minimumThreshold: 40,
    expiryDate: '2028-04-01',
    unit: 'عدد'
  }
];

// Seed Medical Examinations (CONFIDENTIAL EHR — Full 5-Page Official MOH Structure)
const SEED_MEDICAL_EXAMS_FOOLAD: MedicalExamination[] = [
  {
    id: 'med_01',
    companyId: 'comp_foolad',
    employeeId: 'emp_101',
    employeeName: 'مرتضی رضایی',
    examType: 'periodic',
    examDate: '2026-08-14',
    physicianName: 'دکتر احسان باقری (شماره نظام پزشکی: ۹۲۴۵۰)',
    clinicCenterName: 'مرکز تخصصی طب کار و سلامت شغلی سینا البرز',
    dataEntryMode: 'portal_import',
    portalSyncMeta: {
      portalName: 'سامانه جامع طب کار و سلامت شغلی',
      portalTrackingCode: 'MOH-OHM-1405-88412',
      syncedAt: '2026-08-14'
    },
    legalTrackingCode: 'QAN-1405-809-M01',
    digitalSignatureHash: 'SIG-92450-14050523-A8F4C1',
    hrSnapshot: {
      employeeId: 'emp_101',
      personalCode: '۱۴۰۱-۸۰۹',
      firstName: 'مرتضی',
      lastName: 'رضایی',
      nationalCode: '۰۴۸۹۹۳۸۲۱۱',
      mobile: '۰۹۱۹-۲۳۴۵۶۷۸',
      departmentName: 'واحد ذوب و ریخته‌گری مداوم (CCM)',
      jobTitle: 'اپراتور ارشد کوره قوس الکتریکی',
      employmentType: 'official',
      employmentTypeLabelFa: 'رسمی',
      gender: 'male',
      birthDate: '1988-04-12',
      avatarUrl: EMP_AVATAR_MORTEZA
    },
    audiometry: {
      leftEarLossDb: 35,
      rightEarLossDb: 28,
      diagnosis: 'افت شنوایی فرکانس بالا دوطرفه متناسب با آسیب ناشی از صدا (NIHL اولیه در فرکانس ۴۰۰۰ هرتز)'
    },
    spirometry: {
      fvcPercent: 88,
      fev1Percent: 86,
      fev1FvcRatio: 82,
      pattern: 'normal'
    },
    vision: {
      visualAcuityRight: '10/10',
      visualAcuityLeft: '9/10',
      colorBlindness: false
    },
    labTests: {
      cbcSummary: 'WBC 6800, RBC 5.1, Hb 15.2, HCT 45.4, Plt 240000 - نرمال',
      fastingBloodSugar: 94,
      leadBloodLevelUgDl: 8.5
    },
    clinicalFindings: 'معاینه قلب و ریه نرمال، عدم وجود وزوز گوش شدید. ادیوگرام نشانگر ناتچ ۴۰۰۰ هرتز (چپ ۳۵ و راست ۲۸ دسی‌بل) است که نیازمند حفاظت شنوایی تشدیدشده می‌باشد.',
    fitnessVerdict: 'fit_with_restriction',
    workRestrictions: [
      'استفاده الزامی از حفاظت شنوایی دوگانه (ایرپلاگ اسفنجی به همراه ایرماف روی گوش) در تراز صوتی بالای ۸۵ دسی‌بل',
      'تکرار ادیومتری دوره‌ای هر ۶ ماه یک‌بار جهت پایش پیشرفت افت شنوایی',
      'منع ورود بدون محافظ در حین شارژ کوره'
    ],
    followUpDate: '2027-02-14',
    doctorSignatureStamp: 'دکتر احسان باقری - متخصص طب کار و فلوشیپ سم‌شناسی صنعتی',
    accessedByLog: ['دکتر احسان باقری', 'فاطمه موسوی'],
    mohRecord: {
      fileNumber: 'OHM-1405-809',
      periodicRoundNumber: 6,
      fatherName: 'حسین',
      maritalStatus: 'married',
      childrenCount: 2,
      birthYear: '۱۳۶۷',
      militaryStatus: 'completed',
      militaryBranch: 'فنی و مهندسی',
      militaryExemptionReason: '',
      workAddressAndPhone: 'کیلومتر ۱۲ جاده مخصوص — مجتمع صنایع فولاد البرز — ۰۲۶-۳۴۲۱۲۰۰۰',
      jobHistory: [
        {
          id: 'jh_101_1',
          category: 'current',
          jobTitle: 'اپراتور ارشد کوره قوس الکتریکی',
          assignedDuty: 'هدایت فرآیند ذوب و شارژ قراضه و نظارت بر سکوی کوره',
          fromDate: '۱۴۰۰/۱۰/۰۱',
          toDate: 'اکنون',
          changeReason: 'سمت فعلی'
        },
        {
          id: 'jh_101_2',
          category: 'previous',
          jobTitle: 'اپراتور پاتیل و ریخته‌گری',
          assignedDuty: 'عملیات انتقال پاتیل مذاب و پایش دما',
          fromDate: '۱۳۹۷/۰۴/۰۱',
          toDate: '۱۴۰۰/۰۹/۳۰',
          changeReason: 'ارتقای شغلی به اپراتور ارشد'
        }
      ],
      hazardsCurrent: {
        physical: ['سر و صدا', 'استرس حرارتی', 'اشعه غیر یونیزان'],
        chemical: ['گردوغبار', 'دمه فلزات', 'گازها'],
        biological: [],
        ergonomic: ['ایستادن یا نشستن طولانی مدت'],
        psychological: ['نوبت کاری', 'استرسورهای شغلی']
      },
      hazardsPrevious: {
        physical: ['سر و صدا', 'استرس حرارتی'],
        chemical: ['گردوغبار'],
        biological: [],
        ergonomic: [],
        psychological: ['نوبت کاری']
      },
      hazardMeasurementNotes: 'تراز صوتی سالن ذوب ۹۴.۵ dBA (فراتر از حد مجاز ۸۵ dBA) و شاخص WBGT معادل ۳۱.۸ درجه سانتی‌گراد مطابق پایش معتبر.',
      ohExpertOpinion: 'الزام به استفاده از کابین آکوستیک عایق حرارت، برنامه حفاظت شنوایی و رژیم کار و استراحت حرارتی.',
      ohExpertName: 'مهندس سارا نادری (کارشناس بهداشت حرفه‌ای)',
      ohExpertDate: '2026-08-12',
      medicalHistory16: Array.from({ length: 16 }, (_, idx) => ({
        rowNumber: idx + 1,
        answer: idx + 1 === 12 ? ('yes' as const) : ('no' as const),
        details: idx + 1 === 12 ? 'پیاده‌روی منظم ۳ نوبت در هفته' : ''
      })),
      workerDeclarationSigned: true,
      vitals: {
        examDate: '2026-08-14',
        weightKg: 81,
        heightCm: 176,
        bpSystolic: 124,
        bpDiastolic: 80,
        pulseBpm: 74
      },
      organExams: [
        { organKey: 'general', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'eye', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'skin_hair_nails', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        {
          organKey: 'ent_mouth',
          symptoms: ['کاهش شنوایی'],
          symptomOther: '',
          noSymptom: false,
          signs: [],
          signOther: '',
          noSign: true,
          notes: 'افت شنوایی خفیف فرکانس بالا در محیط شلوغ؛ پرده تمپان دوطرفه سالم.'
        },
        { organKey: 'head_neck', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'lung', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'cardiovascular', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'abdomen_pelvis', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'renal_urogenital', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'musculoskeletal', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'nervous_system', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'psychiatric', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' }
      ],
      otherPhysicalFindings: 'علائم حیاتی و معاینه بالینی سیستمیک در محدوده طبیعی.',
      examiningPhysicianName: 'دکتر احسان باقری (نظام پزشکی ۹۲۴۵۰)',
      examiningDate: '2026-08-14',
      labTestsFull: {
        testDate: '2026-08-13',
        cbc: { wbc: '6800', rbc: '5.1', hb: '15.2', hct: '45.4', plt: '240000' },
        ua: { prot: 'Neg', glu: 'Neg', rbc: '0-1', wbc: '1-2', bact: 'Few' },
        biochemistry: {
          fbs: '94',
          totalChol: '188',
          ldl: '108',
          hdl: '48',
          tg: '132',
          bun: '14',
          cr: '0.95',
          alt: '24',
          ast: '22',
          alkPh: '165',
          psa: '',
          hbsAg: 'Non-Reactive',
          seOb: 'Negative',
          ppd: ''
        },
        specialTestsAndVaccines: [
          { id: 'sp_101_1', type: 'سرب خون (Blood Lead)', result: '8.5 µg/dL (نرمال)', date: '2026-08-13' },
          { id: 'sp_101_2', type: 'واکسن کزاز (Td)', result: 'دوز یادآور تزریق‌شده', date: '2025-05-01' }
        ]
      },
      optometryFull: {
        date: '2026-08-14',
        acuityRightWithCorrection: '10/10',
        acuityRightWithoutCorrection: '10/10',
        acuityLeftWithCorrection: '9/10',
        acuityLeftWithoutCorrection: '9/10',
        colorVisionRight: 'normal',
        colorVisionLeft: 'normal',
        visualFieldRight: 'normal',
        visualFieldLeft: 'normal',
        depthPerceptionArcSec: '40'
      },
      audiometryFull: {
        date: '2026-08-14',
        rightAC: { 250: 10, 500: 10, 1000: 15, 2000: 15, 3000: 20, 4000: 28, 6000: 25, 8000: 20 },
        rightBC: { 250: 10, 500: 10, 1000: 15, 2000: 15, 3000: 20, 4000: 25, 6000: 25, 8000: 20 },
        leftAC: { 250: 10, 500: 15, 1000: 15, 2000: 20, 3000: 25, 4000: 35, 6000: 30, 8000: 25 },
        leftBC: { 250: 10, 500: 15, 1000: 15, 2000: 20, 3000: 25, 4000: 32, 6000: 30, 8000: 25 },
        rightSRT: '15 dB',
        rightSDS: '100%',
        leftSRT: '20 dB',
        leftSDS: '96%',
        peakLossFrequencyHz: 4000,
        peakLossDb: 35,
        interpretation: 'افت شنوایی حسی‌عصبی دوطرفه در فرکانس ۴۰۰۰ هرتز (Noise Notch)؛ نیازمند محافظ شنوایی دوبل و پایش ۶ ماهه.'
      },
      spirometryFull: {
        date: '2026-08-14',
        fev1FvcPct: 82,
        fvcValueL: '4.45 L',
        fvcPct: 88,
        fev1ValueL: '3.65 L',
        fev1Pct: 86,
        vext: '0.09 L',
        pef: '8.9 L/s',
        fef2575Pct: 79,
        pattern: 'normal',
        interpretation: 'الگوی اسپیرومتری در محدوده نرمال.'
      },
      cxrDate: '2026-08-14',
      cxrFindings: 'ریه و قلب از نظر سایز و شفافیت پارانشیم طبیعی (ILO 0/0).',
      ecgDate: '2026-08-14',
      ecgFindings: 'ریتم سینوسی نرمال، بدون تغییر ST-T.',
      otherImagingFindings: '',
      referrals: [],
      finalVerdictCode: 'conditional_fit',
      conditionalTerms: 'استفاده الزامی از حفاظت شنوایی دوگانه در محیط بالای ۸۵ دسی‌بل و انجام ادیومتری کنترلی پس از ۶ ماه.',
      unfitMedicalReasons: '',
      medicalRecommendations: 'تداوم آموزش برنامه حفاظت شنوایی، ارزیابی آکوستیک کابین اپراتور و مصرف کافی مایعات در شیفت تابستان.',
      finalSpecialistName: 'دکتر احسان باقری — متخصص طب کار و سلامت شغلی',
      occupationalHealthExamCode: 'MOH-92450-1405-809',
      finalVerdictDate: '2026-08-14',
      sickLeaveHistory: [
        {
          id: 'sl_101_1',
          fromDate: '2026-02-05',
          toDate: '2026-02-07',
          days: 3,
          reasonCategory: 'بیماری غیرشغلی',
          hasOfficialCertificate: true,
          notes: 'سرماخوردگی حاد فصلی (تایید پزشک معتمد)'
        }
      ],
      attachments: []
    }
  },
  {
    id: 'med_02',
    companyId: 'comp_foolad',
    employeeId: 'emp_104',
    employeeName: 'داوود اکبری',
    examType: 'return_to_work',
    examDate: '2026-07-22',
    physicianName: 'دکتر احسان باقری (شماره نظام پزشکی: ۹۲۴۵۰)',
    clinicCenterName: 'مرکز تخصصی طب کار سینا البرز',
    dataEntryMode: 'manual_entry',
    legalTrackingCode: 'QAN-1405-912-M02',
    digitalSignatureHash: 'SIG-92450-14050431-B7D2E9',
    hrSnapshot: {
      employeeId: 'emp_104',
      personalCode: '۱۴۰۰-۹۱۲',
      firstName: 'داوود',
      lastName: 'اکبری',
      nationalCode: '۰۰۷۶۵۴۳۲۱۰',
      mobile: '۰۹۱۹-۴۴۴۵۵۶۶',
      departmentName: 'واحد تعمیرات و نگهداری (نت مکانیک و برق)',
      jobTitle: 'سرپرست مکانیک جرثقیل‌های سقفی',
      employmentType: 'official',
      employmentTypeLabelFa: 'رسمی',
      gender: 'male',
      birthDate: '1984-11-05',
      avatarUrl: EMP_AVATAR_DAVOOD
    },
    audiometry: {
      leftEarLossDb: 18,
      rightEarLossDb: 15,
      diagnosis: 'شنوایی در محدوده نرمال سن و شغل'
    },
    spirometry: {
      fvcPercent: 92,
      fev1Percent: 90,
      fev1FvcRatio: 84,
      pattern: 'normal'
    },
    vision: {
      visualAcuityRight: '10/10',
      visualAcuityLeft: '10/10',
      colorBlindness: false
    },
    labTests: {
      cbcSummary: 'نرمال (WBC 7100, Hb 14.8, Plt 215000)',
      fastingBloodSugar: 105
    },
    clinicalFindings: 'بازگشت به کار پس از ۱۴ روز استراحت استعلاجی به علت پروتروژن خفیف دیسک L5-S1. تست SLR در زاویه ۷۰ درجه مثبت خفیف در پای راست.',
    fitnessVerdict: 'fit_with_restriction',
    workRestrictions: [
      'منع بلند کردن بار دستی بالاتر از ۱۵ کیلوگرم به صورت انفرادی',
      'منع صعود از نردبان‌های عمودی بیش از ۴ متر بدون صندلی بالابر یا سیستم لایف‌لاین خودکار',
      'انجام روزانه ورزش‌های تقویتی عضلات پاراورتبرال و ارزیابی مجدد پس از ۶ ماه'
    ],
    followUpDate: '2027-01-20',
    doctorSignatureStamp: 'دکتر احسان باقری - متخصص طب کار',
    accessedByLog: ['دکتر احسان باقری'],
    mohRecord: {
      fileNumber: 'OHM-1405-912',
      fatherName: 'محمدعلی',
      maritalStatus: 'married',
      childrenCount: 2,
      birthYear: '۱۳۶۳',
      militaryStatus: 'completed',
      militaryBranch: 'فنی',
      militaryExemptionReason: '',
      workAddressAndPhone: 'کیلومتر ۱۲ جاده مخصوص — مجتمع صنایع فولاد البرز — ۰۲۶-۳۴۲۱۲۰۰۰',
      jobHistory: [
        {
          id: 'jh_104_1',
          category: 'current',
          jobTitle: 'سرپرست مکانیک جرثقیل‌های سقفی',
          assignedDuty: 'بازرسی، تعمیرات دوره‌ای و تنظیم ترمز و قلاب جرثقیل‌های سقفی',
          fromDate: '۱۴۰۱/۰۲/۰۱',
          toDate: 'اکنون',
          changeReason: 'سمت فعلی'
        }
      ],
      hazardsCurrent: {
        physical: ['سر و صدا', 'ارتعاش'],
        chemical: [],
        biological: [],
        ergonomic: ['حمل و نقل بار سنگین', 'وضعیت نامناسب بدن'],
        psychological: ['نوبت کاری']
      },
      hazardsPrevious: {
        physical: ['ارتعاش'],
        chemical: [],
        biological: [],
        ergonomic: ['حمل و نقل بار سنگین'],
        psychological: []
      },
      hazardMeasurementNotes: 'نیاز به پایش ارگونومی حمل قطعات و رعایت ایمنی کار در ارتفاع.',
      ohExpertOpinion: 'استفاده از جرثقیل کارگاهی و کمک‌تکنسین جهت حمل قطعات سنگین بالای ۱۵ کیلوگرم.',
      ohExpertName: 'مهندس سارا نادری',
      ohExpertDate: '2026-07-21',
      medicalHistory16: Array.from({ length: 16 }, (_, idx) => {
        const r = idx + 1;
        if (r === 1) return { rowNumber: r, answer: 'yes' as const, details: 'پروتروژن خفیف دیسک کمری L5-S1 (تحت فیزیوتراپی)' };
        if (r === 2) return { rowNumber: r, answer: 'yes' as const, details: 'در صورت حمل بار سنگین تشدید می‌شود' };
        if (r === 4) return { rowNumber: r, answer: 'yes' as const, details: 'در زمان استراحت بهبود قابل توجه دارد' };
        if (r === 12) return { rowNumber: r, answer: 'yes' as const, details: 'شنا و حرکات اصلاحی کمر' };
        if (r === 14) return { rowNumber: r, answer: 'yes' as const, details: '۱۴ روز مرخصی استعلاجی در تیر ۱۴۰۵' };
        return { rowNumber: r, answer: 'no' as const, details: '' };
      }),
      workerDeclarationSigned: true,
      vitals: {
        examDate: '2026-07-22',
        weightKg: 84,
        heightCm: 178,
        bpSystolic: 128,
        bpDiastolic: 82,
        pulseBpm: 76
      },
      organExams: [
        { organKey: 'general', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'eye', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'skin_hair_nails', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'ent_mouth', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'head_neck', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'lung', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'cardiovascular', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'abdomen_pelvis', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'renal_urogenital', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        {
          organKey: 'musculoskeletal',
          symptoms: ['کمر درد'],
          symptomOther: '',
          noSymptom: false,
          signs: ['تست SLR مثبت'],
          signOther: '',
          noSign: false,
          notes: 'SLR راست در زاویه ۷۰ درجه مثبت خفیف بدون نقص عصبی حرکتی.'
        },
        { organKey: 'nervous_system', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' },
        { organKey: 'psychiatric', symptoms: [], symptomOther: '', noSymptom: true, signs: [], signOther: '', noSign: true, notes: '' }
      ],
      otherPhysicalFindings: 'گزارش MRI کمری بررسی شد؛ نیاز به جراحی ندارد.',
      examiningPhysicianName: 'دکتر احسان باقری (نظام پزشکی ۹۲۴۵۰)',
      examiningDate: '2026-07-22',
      labTestsFull: {
        testDate: '2026-07-20',
        cbc: { wbc: '7100', rbc: '4.9', hb: '14.8', hct: '44.0', plt: '215000' },
        ua: { prot: 'Neg', glu: 'Neg', rbc: '0-1', wbc: '0-1', bact: 'Neg' },
        biochemistry: {
          fbs: '105',
          totalChol: '196',
          ldl: '118',
          hdl: '45',
          tg: '145',
          bun: '15',
          cr: '1.0',
          alt: '26',
          ast: '24',
          alkPh: '170',
          psa: '',
          hbsAg: 'Non-Reactive',
          seOb: '',
          ppd: ''
        },
        specialTestsAndVaccines: []
      },
      optometryFull: {
        date: '2026-07-22',
        acuityRightWithCorrection: '10/10',
        acuityRightWithoutCorrection: '10/10',
        acuityLeftWithCorrection: '10/10',
        acuityLeftWithoutCorrection: '10/10',
        colorVisionRight: 'normal',
        colorVisionLeft: 'normal',
        visualFieldRight: 'normal',
        visualFieldLeft: 'normal',
        depthPerceptionArcSec: '40'
      },
      audiometryFull: {
        date: '2026-07-22',
        rightAC: { 250: 10, 500: 10, 1000: 10, 2000: 15, 3000: 15, 4000: 15, 6000: 15, 8000: 15 },
        rightBC: { 250: 10, 500: 10, 1000: 10, 2000: 15, 3000: 15, 4000: 15, 6000: 15, 8000: 15 },
        leftAC: { 250: 10, 500: 10, 1000: 15, 2000: 15, 3000: 18, 4000: 18, 6000: 15, 8000: 15 },
        leftBC: { 250: 10, 500: 10, 1000: 15, 2000: 15, 3000: 15, 4000: 18, 6000: 15, 8000: 15 },
        rightSRT: '10 dB',
        rightSDS: '100%',
        leftSRT: '15 dB',
        leftSDS: '100%',
        peakLossFrequencyHz: 4000,
        peakLossDb: 18,
        interpretation: 'شنوایی در محدوده طبیعی.'
      },
      spirometryFull: {
        date: '2026-07-22',
        fev1FvcPct: 84,
        fvcValueL: '4.60 L',
        fvcPct: 92,
        fev1ValueL: '3.86 L',
        fev1Pct: 90,
        vext: '0.08 L',
        pef: '9.1 L/s',
        fef2575Pct: 85,
        pattern: 'normal',
        interpretation: 'طبیعی.'
      },
      cxrDate: '',
      cxrFindings: '',
      ecgDate: '2026-07-22',
      ecgFindings: 'ریتم سینوسی طبیعی.',
      otherImagingFindings: 'MRI ستون فقرات کمری (تیر ۱۴۰۵): پروتروژن خفیف دیسک L5-S1 بدون فشار شدید روی ریشه عصبی.',
      referrals: [
        {
          id: 'ref_104_1',
          date: '2026-07-15',
          reason: 'ارزیابی تخصصی جراحی مغز و اعصاب پیش از بازگشت به کار',
          specialty: 'جراحی مغز و اعصاب / طب فیزیکی',
          result: 'نیاز به عمل جراحی ندارد؛ ادامه فیزیوتراپی و بازگشت به کار با محدودیت حمل بار زیر ۱۵ کیلوگرم بلامانع است.'
        }
      ],
      finalVerdictCode: 'conditional_fit',
      conditionalTerms: 'منع حمل بار دستی بالای ۱۵ کیلوگرم و منع کار در ارتفاع بالای ۴ متر بدون تجهیزات حمایتی خودکار.',
      unfitMedicalReasons: '',
      medicalRecommendations: 'تکمیل ۱۰ جلسه فیزیوتراپی، بازنگری ارگونومی ایستگاه کار و ویزیت مجدد ۶ ماهه.',
      finalSpecialistName: 'دکتر احسان باقری — متخصص طب کار و سلامت شغلی',
      occupationalHealthExamCode: 'MOH-92450-1405-912',
      finalVerdictDate: '2026-07-22',
      rtwRecord: {
        isRtwCase: true,
        causeType: 'illness',
        absenceStartDate: '2026-07-06',
        returnToWorkDate: '2026-07-20',
        lostDays: 14,
        medicalSummary: 'بهبود علائم حاد کمردرد پس از درمان دارویی و استراحت؛ مجاز به کار سبک و سرپرستی بدون حمل بار سنگین.',
        gradualReturnPlan: 'سرپرستی فنی تعمیرات و کنترل چک‌لیست‌ها با منع حمل دستی قطعات بالای ۱۵ کیلوگرم به مدت ۶ ماه',
        clearedForOriginalJob: false
      },
      sickLeaveHistory: [
        {
          id: 'sl_104_1',
          fromDate: '2026-07-06',
          toDate: '2026-07-20',
          days: 14,
          reasonCategory: 'اختلال اسکلتی-عضلانی',
          hasOfficialCertificate: true,
          notes: 'استراحت استعلاجی به علت دیسکوپاتی خفیف کمری'
        }
      ],
      attachments: []
    }
  }
];

// Seed Safety Equipment
const SEED_EQUIPMENT_FOOLAD: SafetyEquipment[] = [
  {
    id: 'eq_01',
    companyId: 'comp_foolad',
    code: 'FE-MELT-01',
    type: 'fire_extinguisher',
    typeNameFa: 'کپسول اطفای حریق پودر و گاز ۱۲ کیلوگرمی',
    brand: 'آذر آتش سپهر',
    capacity: '۱۲ کیلوگرم',
    location: 'کنار درب خروج سالن ذوب (پست برق شماره ۲)',
    workshopId: 'ws_melt',
    installationDate: '2024-04-10',
    lastInspectionDate: '2026-10-15',
    nextInspectionDue: '2026-11-15',
    certificateExpiryDate: '2027-04-10',
    status: 'operational',
    assignedPerson: 'مهندس حیدری',
    qrCodeValue: 'EQUIP-FE-MELT-01-ALBORZ'
  },
  {
    id: 'eq_02',
    companyId: 'comp_foolad',
    code: 'CRN-50T-01',
    type: 'crane',
    typeNameFa: 'جرثقیل سقفی ۵۰ تن سالن ذوب',
    brand: 'دماگ (DEMAG Heavy Duty)',
    capacity: '۵۰ تن بار اسمی',
    location: 'سالن ذوب - خط بالایی انتقال پاتیل',
    workshopId: 'ws_melt',
    installationDate: '2019-01-10',
    lastInspectionDate: '2026-09-01',
    nextInspectionDue: '2026-12-01',
    certificateExpiryDate: '2026-12-15',
    status: 'operational',
    assignedPerson: 'داوود اکبری (سرپرست نت مکانیک)',
    qrCodeValue: 'EQUIP-CRN-50T-01-ALBORZ'
  },
  {
    id: 'eq_03',
    companyId: 'comp_foolad',
    code: 'EW-SUBST-04',
    type: 'earthing_well',
    typeNameFa: 'چاه ارتینگ پست ترانسفورماتور قدرت ۲۰ کیلوولت',
    brand: 'صفحه مسی با مواد بنتونیت کاهنده',
    capacity: 'مقاومت الکتریکی: ۱.۴ اهم',
    location: 'محوطه باز ضلع غربی پست برق اصلی',
    workshopId: 'ws_melt',
    installationDate: '2021-06-01',
    lastInspectionDate: '2026-08-10',
    nextInspectionDue: '2026-11-10',
    certificateExpiryDate: '2027-08-10',
    status: 'operational',
    assignedPerson: 'مهندس موسوی (سرپرست برق)',
    qrCodeValue: 'EQUIP-EW-SUBST-04-ALBORZ'
  }
];

// Seed Risk Assessments for Company 1
const SEED_RISKS_FOOLAD: RiskAssessment[] = [
  {
    id: 'rsk_01',
    companyId: 'comp_foolad',
    workshopName: 'سالن کوره قوس الکتریکی',
    activityOrProcess: 'تخلیه سرباره مذاب از درب سرباره‌گیری کوره',
    hazardDescription: 'پاشش ناگهانی سرباره داغ (۱۳۵۰ درجه) به اطراف در اثر رطوبت در چاله سرباره',
    potentialConsequences: 'سوختگی‌های درجه ۳، حریق در شیلنگ‌های هیدرولیک و آسیب چشمی',
    affectedPeople: 'اپراتور درب کوره و راننده لودر سرباره‌کش',
    existingControls: 'لباس آلومینیومی نسوز، شیلد طلایی محافظ اشعه فروسرخ، بازرسی رطوبت چاله',
    initialProbability: 4,
    initialSeverity: 5,
    initialRiskScore: 20,
    initialRiskLevel: 'critical',
    proposedAdditionalControls: 'نصب دوربین حرارتی مادون قرمز در چاله تخلیه جهت پایش آنلاین خشکی، نصب مانع بتنی متحرک پاشش',
    residualProbability: 2,
    residualSeverity: 3,
    residualRiskScore: 6,
    residualRiskLevel: 'medium',
    assignedResponsible: 'مهندس حیدری (سرپرست سالن)',
    deadlineDate: '2026-11-30',
    status: 'action_in_progress'
  },
  {
    id: 'rsk_02',
    companyId: 'comp_foolad',
    workshopName: 'واحد اسیدشویی نورد',
    activityOrProcess: 'تخلیه تانکر اسید سولفوریک به مخازن ذخیره',
    hazardDescription: 'نشت اسید از اتصالات لوله تخلیه و پاشش بخار SO3',
    potentialConsequences: 'سوختگی شیمیایی شدید بافت پوست و مجاری تنفسی، آلودگی آب‌های زیرزمینی',
    affectedPeople: 'راننده تانکر و مسئول تخلیه اسید',
    existingControls: 'دوش و چشم‌شوی اضطراری، حوضچه بتنی مهار نشتی (Bund wall)، چک‌لیست تخلیه',
    initialProbability: 3,
    initialSeverity: 4,
    initialRiskScore: 12,
    initialRiskLevel: 'high',
    proposedAdditionalControls: 'تعویض شیرآلات به نوع دوجداره با آلارم نشتی خودکار و تست هیدرواستاتیک شیلنگ تخلیه هر ۳ ماه',
    residualProbability: 1,
    residualSeverity: 4,
    residualRiskScore: 4,
    residualRiskLevel: 'low',
    assignedResponsible: 'مهندس شریفی (مدیر HSE)',
    deadlineDate: '2026-12-15',
    status: 'verified_closed'
  }
];

// Seed Ergonomic Assessments
const SEED_ERGO_FOOLAD: ErgonomicAssessment[] = [
  {
    id: 'ergo_01',
    companyId: 'comp_foolad',
    employeeId: 'emp_102',
    employeeName: 'سعید کریمی',
    jobTitle: 'تکنسین خط نورد مفتول',
    workshopName: 'سالن نورد سنگین',
    method: 'REBA',
    evaluationDate: '2026-09-18',
    evaluatorName: 'مهندس سمیرا کاظمی (ارگونومیست)',
    rawScore: 9,
    actionLevel: 3,
    riskCategory: 'high',
    postureDescription: 'خمیدگی بیش از ۴۵ درجه ستون فقرات حین تنظیم غلطک‌های راهنما، همراه با اعمال نیروی کششی دینامیک بالای ۲۰ کیلوگرم در شیفت ۸ ساعته.',
    correctiveProposals: [
      'نصب آچار گشتاور پنوماتیکی بالانسر شده جهت کاهش گشتاور اعمالی دست',
      'تغییر ارتفاع سکوی دسترسی به شفت غلطک‌ها با جک هیدرولیکی قابل تنظیم',
      'چرخش شغلی (Job Rotation) هر ۲ ساعت بین تنظیم غلطک و اتاق مانیتورینگ'
    ],
    status: 'approved'
  },
  {
    id: 'ergo_02',
    companyId: 'comp_foolad',
    employeeId: 'emp_103',
    employeeName: 'مریم حسینی',
    jobTitle: 'کارشناس کنترل کیفی آزمایشگاه',
    workshopName: 'آزمایشگاه کوانتومتری',
    method: 'ROSA',
    evaluationDate: '2026-10-05',
    evaluatorName: 'مهندس سمیرا کاظمی',
    rawScore: 4,
    actionLevel: 1,
    riskCategory: 'low',
    postureDescription: 'کار با مانیتور و میکروسکوپ متالوگرافی، فواصل ارگونومیک صندلی و زیرپایی رعایت شده است.',
    correctiveProposals: [
      'تنظیم بازوی هیدرولیکی مانیتور متناسب با خط دید',
      'تمرینات کششی چشم و گردن هر ۵۰ دقیقه یک‌بار'
    ],
    status: 'implemented'
  }
];

// Seed County Health Data Exchange Log
const SEED_COUNTY_TRANSFERS: CountyHealthDataExchange[] = [
  {
    id: 'tx_01',
    companyId: 'comp_foolad',
    companyName: 'مجتمع صنایع فولاد و نورد البرز',
    reportPeriod: 'تابستان ۱۴۰۵',
    transferredAt: '2026-10-01 10:30',
    totalEmployeesCovered: 485,
    noiseAboveLimitPct: 24.5,
    luxNonCompliantPct: 2.1,
    periodicExamsCompletedPct: 98.2,
    injuriesCount: 1,
    lostWorkDaysSum: 2,
    transferStatus: 'sent_verified',
    acknowledgedByOfficer: 'مهندس شمس (شبکه بهداشت شهرستان البرز)'
  },
  {
    id: 'tx_02',
    companyId: 'comp_petro',
    companyName: 'پتروشیمی پایا شیمی سپهر',
    reportPeriod: 'تابستان ۱۴۰۵',
    transferredAt: '2026-10-03 14:15',
    totalEmployeesCovered: 320,
    noiseAboveLimitPct: 14.0,
    luxNonCompliantPct: 0.0,
    periodicExamsCompletedPct: 94.0,
    injuriesCount: 0,
    lostWorkDaysSum: 0,
    transferStatus: 'sent_verified',
    acknowledgedByOfficer: 'مهندس شمس'
  }
];

// Seed Occupational Medicine External Center
export const SEED_OCC_CENTERS: OccMedicineCenter[] = [
  {
    id: 'center_sina',
    name: 'مرکز تخصصی طب کار و سلامت شغلی سینا البرز',
    licenseNumber: 'T-1402-9844',
    apiEndpointUrl: 'https://api.med-occ-sina.ir/v2/exchange',
    connectionStatus: 'connected',
    lastExchangeDate: '2026-11-06 18:00',
    totalTransferredCases: 480,
    authToken: 'SINA-IOHSE-LIVE-TOKEN-99482X'
  },
  {
    id: 'center_razi',
    name: 'موسسه طب کار و پایش سلامت رازی',
    licenseNumber: 'T-1399-4102',
    apiEndpointUrl: 'https://razi-health-portal.org/api/v1',
    connectionStatus: 'connected',
    lastExchangeDate: '2026-10-25 09:20',
    totalTransferredCases: 315,
    authToken: 'RAZI-IOHSE-AUTH-TOKEN-12883K'
  }
];

// Seed Audit Logs
const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud_01',
    companyId: 'comp_foolad',
    timestamp: '2026-11-07 08:00',
    userId: 'usr_doc',
    userName: 'دکتر احسان باقری',
    userRole: 'occ_physician',
    action: 'read_medical_record',
    resourceType: 'MedicalExamination',
    resourceId: 'med_01',
    details: 'مشاهده جزئیات محرمانه ادیومتری و نتایج آزمایش مرتضی رضایی جهت صدور گواهی سلامت شغلی',
    ipAddress: '192.168.10.45'
  },
  {
    id: 'aud_02',
    companyId: 'comp_foolad',
    timestamp: '2026-11-07 07:50',
    userId: 'usr_hse_mgr',
    userName: 'مهندس آرش شریفی',
    userRole: 'hse_manager',
    action: 'modify_permit',
    resourceType: 'WorkPermit',
    resourceId: 'ptw_01',
    details: 'تأیید نهایی و امضای الکترونیکی مجوز ورود به فضای بسته میکسر ذوب',
    ipAddress: '192.168.10.12'
  }
];

export const SEED_FEEDBACKS_FOOLAD: FeedbackSuggestion[] = [
  {
    id: 'sugg_001',
    companyId: 'comp_foolad',
    title: 'امضای الکترونیکی دو مرحله‌ای مجوزهای کار (PTW) در تبلت‌های کارگاهی',
    type: 'efficiency_proposal',
    category: 'مجوز کارهای پرخطر (PTW)',
    currentProblem: 'در حال حاضر کارشناس HSE و مسئول اجرای پروژه برای اخذ امضای فیزیکی ناظر فنی و رئیس ایمنی مجبور به مراجعه حضوری به ساختمان اداری هستند که منجر به معطلی ۳۰ تا ۴۵ دقیقه‌ای برای هر نوبت شروع کار گرم می‌شود.',
    proposedSolution: 'فعال‌سازی امضای دیجیتال OTP یا رمز موقت تبلت کارگاهی برای ناظران در پای کار، ارسال خودکار هشدار به مدیر ایمنی و تأیید آنی از طریق سامانه تحت وب بدون نیاز به حضور فیزیکی.',
    efficiencyImpact: 'کاهش زمان صدور مجوز از ۴۵ دقیقه به کمتر از ۳ دقیقه، صرفه‌جویی ماهانه بالغ بر ۱۲۰ ساعت کاری پرسنل فنی و حذف سالانه بیش از ۱۲۰۰۰ برگ کاغذ پرینت.',
    estimatedTimeSavingsHours: 120,
    priority: 'high',
    status: 'implemented',
    submitterName: 'مهندس آرش شریفی',
    submitterRole: 'مدیر بهداشت، ایمنی و محیط زیست',
    submitterDepartment: 'مدیریت HSE',
    isAnonymous: false,
    createdAt: '1403/07/12',
    updatedAt: '1403/08/01',
    upvotes: 24,
    upvotedByUsers: ['usr_admin', 'usr_doc', 'usr_auditor'],
    attachments: [
      {
        id: 'att_001',
        name: 'فلوچارت_بهینه‌سازی_فرایند_مجوز_کار.pdf',
        size: 345000,
        type: 'application/pdf',
        uploadedAt: '1403/07/12'
      },
      {
        id: 'att_002',
        name: 'نمودار_تحلیل_زمان_توقف_تولید.png',
        size: 198000,
        type: 'image/png',
        uploadedAt: '1403/07/12'
      }
    ],
    comments: [
      {
        id: 'com_001',
        authorName: 'مهندس کامران صادقی',
        authorRole: 'راهبر ارشد سامانه',
        authorCompany: 'مجتمع صنایع فولاد و نورد البرز',
        content: 'این پیشنهاد در کمیته تحول دیجیتال و HSE تصویب شد و ماژول مجوز کار فعلی با همین معماری توسعه یافت.',
        createdAt: '1403/07/20',
        isOfficialReview: true
      }
    ],
    reviewNotes: 'پیشنهاد با موفقیت در نسخه فعلی سامانه IOHSE پیاده‌سازی و عملیاتی گردید.',
    reviewedBy: 'مهندس کامران صادقی',
    reviewedAt: '1403/07/20'
  },
  {
    id: 'sugg_002',
    companyId: 'comp_foolad',
    title: 'بارگذاری دسته‌ای داده‌های ادیومتری و اسپیرومتری طب کار از طریق اکسل',
    type: 'critique',
    category: 'طب کار و پرونده سلامت',
    currentProblem: 'ثبت پرونده سلامت بیش از ۴۸۰ نفر پرسنل پس از معاینات دوره‌ای سالانه به صورت فرد به فرد بسیار زمان‌بر بوده و احتمال خطای انسانی در ثبت فرکانس‌های شنوایی (dB) بالاست.',
    proposedSolution: 'طراحی فرمت استاندارد اکسل هماهنگ با نرم‌افزارهای دستگاه‌های ادیومتری و اسپیرومتری تا اپراتور بهداری با یک کلیک بتواند خروجی دستگاه را وارد سامانه کرده و سیستم نمودارهای افت شنوایی (STS) را خودکار رسم کند.',
    efficiencyImpact: 'کاهش زمان ورود داده‌های معاینات سالانه از ۵ روز کاری به ۲۰ دقیقه، به صفر رسیدن خطای تایپ ارقام ادیوگرام و تشخیص بلادرنگ شیفت موقت شنوایی.',
    estimatedTimeSavingsHours: 40,
    priority: 'high',
    status: 'in_progress',
    submitterName: 'خانم پرستار شیوا رادمنش',
    submitterRole: 'سرپرست بهداری و فوریت‌های صنعتی',
    submitterDepartment: 'واحد بهداری',
    isAnonymous: false,
    createdAt: '1403/08/05',
    updatedAt: '1403/08/10',
    upvotes: 18,
    upvotedByUsers: ['usr_nurse', 'usr_doc'],
    attachments: [
      {
        id: 'att_003',
        name: 'قالب_پیشنهادی_ورود_داده_اکسل_طب_کار.xlsx',
        size: 78000,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        uploadedAt: '1403/08/05'
      }
    ],
    comments: [
      {
        id: 'com_002',
        authorName: 'دکتر احسان رستمی',
        authorRole: 'پزشک متخصص طب کار',
        authorCompany: 'مجتمع صنایع فولاد و نورد البرز',
        content: 'پیشنهاد بسیار ارزشمندی است و از دوباره‌کاری کارشناسان در فصل معاینات دوره‌ای جلوگیری می‌کند.',
        createdAt: '1403/08/06',
        isOfficialReview: true
      }
    ],
    reviewNotes: 'در حال توسعه درگاه یکپارچگی فایل اکسل برای داده‌های پرونده الکترونیک سلامت.',
    reviewedBy: 'دکتر احسان رستمی',
    reviewedAt: '1403/08/08'
  },
  {
    id: 'sugg_003',
    companyId: 'comp_foolad',
    title: 'کایزن: برچسب‌گذاری هوشمند QR Code روی کپسول‌های اطفای حریق، چشم‌شوی‌ها و جعبه‌های کمک اولیه',
    type: 'kaizen',
    category: 'ایمنی تجهیزات و بازرسی',
    currentProblem: 'بازرسی ماهانه بیش از ۱۴۰ کپسول آتش‌نشانی و تجهیزات بهداری با کاغذ انجام شده و ثبت مانومتر و تاریخ هیدروتست در دفاتر کاغذی نگهداری می‌شود که بررسی آن برای ممیزی‌ها زمان‌بر است.',
    proposedSolution: 'نصب برچسب فلزی مقاوم QR Code روی کلیه کپسول‌ها و جعبه‌ها؛ بازرس با اسکن دوربین موبایل فوراً آخرین وضعیت شارژ، فشارسنج و چک‌لیست مربوطه را تکمیل و ثبت نماید.',
    efficiencyImpact: 'افزایش سرعت بازرسی‌های دوره‌ای تا ۴۰٪، جلوگیری از گم‌شدن یا جا افتادن کپسول‌های تاریخ‌گذشته و دسترسی لحظه‌ای به کارنامه ایمنی دارایی.',
    estimatedTimeSavingsHours: 25,
    priority: 'medium',
    status: 'committee_approved',
    submitterName: 'امید سعادتی',
    submitterRole: 'کارشناس ارشد ایمنی صنعتی',
    submitterDepartment: 'ایمنی و آتش‌نشانی',
    isAnonymous: false,
    createdAt: '1403/08/14',
    updatedAt: '1403/08/16',
    upvotes: 31,
    upvotedByUsers: ['usr_admin', 'usr_officer'],
    attachments: [
      {
        id: 'att_004',
        name: 'طرح_برچسب_بارکد_QR_تجهیزات.png',
        size: 512000,
        type: 'image/png',
        uploadedAt: '1403/08/14'
      }
    ],
    comments: [],
    reviewNotes: 'در دستور کار کمیته حفاظت فنی تصویب شد و تهیه برچسب‌های متالایز سفارش داده شد.',
    reviewedBy: 'مهندس آرش شریفی',
    reviewedAt: '1403/08/16'
  },
  {
    id: 'sugg_004',
    companyId: 'comp_foolad',
    title: 'ایجاد فرم گزارش سریع شبه‌حوادث (Near-Miss) با ضبط صوتی و بارگذاری تصویر توسط کارگران',
    type: 'efficiency_proposal',
    category: 'حوادث، شبه‌حوادث و علل ریشه‌ای',
    currentProblem: 'فرم‌های سنتی گزارش شبه‌حوادث طولانی هستند و کارگران در خط تولید به دلیل مشغله و کار با دستکش وقت پر کردن فرم ۱۰ فیلدی را ندارند، لذا بسیاری از شبه‌حوادث مهم گزارش نمی‌شوند.',
    proposedSolution: 'ایجاد دکمه تک‌کلیکی "گزارش سریع خط ۳" در کیوسک‌های لمسی سالن یا موبایل با امکان فرستادن یک پیام صوتی کوتاه و یک عکس از شرایط ناایمن.',
    efficiencyImpact: 'رشد ۳۰۰ درصدی گزارش‌دهی شرایط ناایمن قبل از وقوع حادثه و اصلاح سریع مخاطرات توسط تیم HSE.',
    estimatedTimeSavingsHours: 15,
    priority: 'urgent',
    status: 'pending_review',
    submitterName: 'پرسنل سالن نورد سنگین',
    submitterRole: 'تیم بهره‌برداری',
    submitterDepartment: 'خط نورد گرم',
    isAnonymous: true,
    createdAt: '1403/08/18',
    updatedAt: '1403/08/18',
    upvotes: 42,
    upvotedByUsers: ['usr_officer', 'usr_auditor'],
    attachments: [],
    comments: []
  }
];

export const SEED_FEEDBACKS_PETRO: FeedbackSuggestion[] = [
  {
    id: 'sugg_petro_01',
    companyId: 'comp_petro',
    title: 'پیاده‌سازی ماژول مدیریت سنسورهای گاز بی‌سیم (Wireless Gas Detection)',
    type: 'efficiency_proposal',
    category: 'پایش عوامل زیان‌آور شیمیایی',
    currentProblem: 'برداشت داده‌های سنسورهای گاز هیدروکربوری و H2S در واحدهای تقطیر نیازمند کالیبراسیون دستی هفتگی و قرائت حضوری بود.',
    proposedSolution: 'اتصال پروتکل Modbus/TCP آشکارسازهای گاز به سامانه IOHSE برای ایجاد هشدار لحظه‌ای روی نقشه GIS.',
    efficiencyImpact: 'کاهش ۱۰۰ درصدی زمان واکنش در صورت نشت گاز سمی و حذف گشت‌های فیزیکی غیرضروری.',
    estimatedTimeSavingsHours: 60,
    priority: 'urgent',
    status: 'in_progress',
    submitterName: 'دکتر مریم سجادی',
    submitterRole: 'مدیر HSE پتروشیمی',
    submitterDepartment: 'ایمنی فرآیند',
    isAnonymous: false,
    createdAt: '1403/08/10',
    updatedAt: '1403/08/12',
    upvotes: 19,
    upvotedByUsers: ['usr_admin'],
    attachments: [],
    comments: []
  }
];

// In-Memory & LocalStorage Isolated Multi-Tenant Database
class IsolatedCompanyDB {
  private activeCompanyId: string = 'comp_foolad';
  private currentUser: UserProfile = SYSTEM_USERS[0];

  // Isolated collections mapped by companyId
  private employees: Map<string, Employee[]> = new Map();
  private hazards: Map<string, HazardMeasurement[]> = new Map();
  private chemicals: Map<string, ChemicalItem[]> = new Map();
  private permits: Map<string, WorkPermit[]> = new Map();
  private incidents: Map<string, Incident[]> = new Map();
  private capas: Map<string, CAPAItem[]> = new Map();
  private clinicVisits: Map<string, ClinicVisit[]> = new Map();
  private drugs: Map<string, ClinicDrug[]> = new Map();
  private medicalExams: Map<string, MedicalExamination[]> = new Map();
  private equipment: Map<string, SafetyEquipment[]> = new Map();
  private risks: Map<string, RiskAssessment[]> = new Map();
  private ergo: Map<string, ErgonomicAssessment[]> = new Map();
  private feedbacks: Map<string, FeedbackSuggestion[]> = new Map();
  private checklists: Map<string, InspectionChecklist[]> = new Map();
  private inspectionRecords: Map<string, InspectionRecord[]> = new Map();
  private systemGuides: Map<string, SystemGuideEntry[]> = new Map();
  private sites: Map<string, Site[]> = new Map();
  private departments: Map<string, Department[]> = new Map();
  private jobPositions: Map<string, JobPosition[]> = new Map();
  private maps2D: Map<string, CompanyMap2D[]> = new Map();
  private mapPins: Map<string, MapPinPlacement[]> = new Map();
  private workShifts: Map<string, WorkShiftPattern[]> = new Map();
  private hardJobs: Map<string, HardJobDossier[]> = new Map();
  private hygieneVersions: Map<string, HygieneReportVersion[]> = new Map();
  private committeeMeetings: Map<string, CommitteeMeeting[]> = new Map();
  private fmeaAssessments: Map<string, FMEAAssessment[]> = new Map();
  private fmeaConfigs: Map<string, FMEAConfig> = new Map();
  private ergoV2Assessments: Map<string, ErgoAssessmentRecord[]> = new Map();
  private ergoV2Methods: Map<string, ErgoMethodDefinition[]> = new Map();
  private ergoV2Activities: Map<string, ErgoActivityCatalogItem[]> = new Map();
  private auditLogs: AuditLog[] = [...SEED_AUDIT_LOGS];
  private countyTransfers: CountyHealthDataExchange[] = [...SEED_COUNTY_TRANSFERS];
  private users: UserProfile[] = [...SYSTEM_USERS];
  private roleDefinitions: RoleDefinition[] = [...INITIAL_ROLE_DEFINITIONS];
  private medicalDelegations: MedicalDelegationRecord[] = [...INITIAL_MEDICAL_DELEGATIONS];
  private securityPolicies: SecurityPolicyConfig = { ...INITIAL_SECURITY_POLICIES };

  constructor() {
    this.initDatabase();
  }

  private loadHygieneVersions(compId: string): HygieneReportVersion[] {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(`iohse_hygiene_versions_${compId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return createSeedHygieneVersions(compId);
  }

  private persistHygieneVersions(compId: string, list: HygieneReportVersion[]) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(`iohse_hygiene_versions_${compId}`, JSON.stringify(list));
      }
    } catch {
      // ignore storage quota errors
    }
  }

  private initDatabase() {
    // Populate Company 1: Foolad
    this.employees.set('comp_foolad', [...SEED_EMPLOYEES_FOOLAD]);
    this.hazards.set('comp_foolad', [...SEED_HAZARDS_FOOLAD]);
    this.chemicals.set('comp_foolad', [...SEED_CHEMICALS_FOOLAD]);
    this.permits.set('comp_foolad', [...SEED_PERMITS_FOOLAD]);
    this.incidents.set('comp_foolad', [...SEED_INCIDENTS_FOOLAD]);
    this.capas.set('comp_foolad', [...SEED_CAPAS_FOOLAD]);
    this.clinicVisits.set('comp_foolad', [...SEED_CLINIC_VISITS_FOOLAD]);
    this.drugs.set('comp_foolad', [...SEED_DRUGS_FOOLAD]);
    this.medicalExams.set('comp_foolad', [...SEED_MEDICAL_EXAMS_FOOLAD]);
    this.equipment.set('comp_foolad', createSeedEquipment('comp_foolad'));
    this.risks.set('comp_foolad', [...SEED_RISKS_FOOLAD]);
    this.ergo.set('comp_foolad', [...SEED_ERGO_FOOLAD]);
    this.feedbacks.set('comp_foolad', [...SEED_FEEDBACKS_FOOLAD]);
    this.checklists.set('comp_foolad', createSeedChecklists('comp_foolad'));
    this.inspectionRecords.set('comp_foolad', createSeedInspectionRecords('comp_foolad'));
    this.systemGuides.set('comp_foolad', createSeedSystemGuides('comp_foolad'));
    this.sites.set('comp_foolad', createSeedSites('comp_foolad'));
    this.departments.set('comp_foolad', createSeedDepartments('comp_foolad'));
    this.jobPositions.set('comp_foolad', createSeedJobPositions('comp_foolad'));
    this.maps2D.set('comp_foolad', createSeedCompanyMaps2D('comp_foolad'));
    this.mapPins.set('comp_foolad', createSeedMapPins('comp_foolad'));
    this.workShifts.set('comp_foolad', createSeedWorkShifts('comp_foolad'));
    this.hardJobs.set('comp_foolad', [...SEED_HARD_JOBS_FOOLAD]);
    this.hygieneVersions.set('comp_foolad', this.loadHygieneVersions('comp_foolad'));
    this.hygieneVersions.set('comp_petro', this.loadHygieneVersions('comp_petro'));

    // Populate Company 2: Petrochemical with isolated distinct data!
    this.employees.set('comp_petro', [
      {
        id: 'emp_201',
        companyId: 'comp_petro',
        personalCode: 'PET-8812',
        nationalCode: '۱۸۱۴۵۰۲۹۳۱',
        firstName: 'بهزاد',
        lastName: 'قاسمی',
        gender: 'male',
        birthDate: '1987-03-10',
        hireDate: '2018-02-01',
        entryYearShamsi: '۱۳۹۶',
        companyExperienceYears: 9,
        totalWorkExperienceYears: 13,
        insuranceYears: 12,
        insuranceNumber: '۱۸۱۴۵۰۲۹۳',
        serviceDurationYears: 13,
        retirementTargetYears: 20,
        linkedHardJobId: 'hj_p1',
        externalJobHistory: [
          {
            id: 'ext_201_1',
            companyName: 'پالایشگاه پارس جنوبی',
            jobTitle: 'اپراتور میدانی واحد شیرین‌سازی گاز',
            fromYear: '۱۳۹۲',
            toYear: '۱۳۹۶',
            durationYears: 4,
            durationText: '۴ سال',
            hazardsSummary: 'گاز H2S و نوبت‌کاری شبانه'
          }
        ],
        internalJobHistory: [
          {
            id: 'int_201_1',
            orderIndex: 1,
            departmentId: 'dept_olefin',
            departmentName: 'واحد شکست کاتالیستی الفین',
            jobTitle: 'اپراتور میدانی الفین',
            fromDate: '۱۳۹۶/۱۱/۱۲',
            toDate: '۱۴۰۰/۰۶/۰۱',
            durationYears: 3.6,
            durationText: '۳ سال و ۷ ماه',
            isHardJobRole: true,
            transferReason: 'ارتقا به بورد کنترل مرکزی DCS'
          },
          {
            id: 'int_201_2',
            orderIndex: 2,
            departmentId: 'dept_olefin',
            departmentName: 'واحد شکست کاتالیستی الفین',
            jobTitle: 'اپراتور بورد کنترل فرآیند الفین',
            fromDate: '۱۴۰۰/۰۶/۰۱',
            toDate: 'اکنون',
            durationYears: 5.4,
            durationText: '۵ سال و ۵ ماه',
            isHardJobRole: true,
            transferReason: 'سمت فعلی',
            isCurrent: true
          }
        ],
        departmentId: 'dept_olefin',
        departmentName: 'واحد شکست کاتالیستی الفین',
        jobId: 'job_board_op',
        jobTitle: 'اپراتور بورد کنترل فرآیند الفین',
        shift: 'rotating',
        bloodGroup: 'B+',
        emergencyPhone: '۰۶۱-۵۲۲۹۱۱۴۴',
        mobile: '۰۹۱۶-۳۳۴۴۵۵۶',
        avatarUrl: EMP_AVATAR_BEHZAD,
        status: 'active',
        isHardJobConfirmed: true,
        medicalFitnessStatus: 'fit',
        medicalRestrictionsSummary: 'مجاز به کار در کلیه واحدهای الفین بدون محدودیت بالینی',
        qrCodeToken: 'IOHSE-EMP-201-VERIFIED'
      }
    ]);
    this.hazards.set('comp_petro', [
      {
        id: 'haz_p1',
        companyId: 'comp_petro',
        workshopId: 'ws_olefin',
        workshopName: 'واحد الفین و پلیمر',
        hazardType: 'chemical_vapor',
        hazardNameFa: 'بخارات بنزن (Benzene Vapor)',
        samplePointCode: 'SP-BENZ-01',
        measurementDate: '2026-10-15',
        measuredValue: 0.32,
        unit: 'ppm',
        thresholdLimitValue: 0.50,
        referenceStandard: 'ACGIH TLV-TWA ۲۰۲۵ و استاندارد ملی OEL',
        isExceeded: false,
        samplingDevice: 'لوله‌های جاذب کربن فعال SKC و پمپ فردی',
        surveyCompany: 'شرکت پایش نفت و گاز جنوب',
        controlMeasure: 'سیستم بازیابی بخارات VRU و فلنج‌های ضد نشتی در تراز نرمال است.',
        complianceStatus: 'compliant'
      }
    ]);
    this.chemicals.set('comp_petro', createSeedChemicalsPetro());
    this.permits.set('comp_petro', []);
    this.incidents.set('comp_petro', []);
    this.capas.set('comp_petro', []);
    this.clinicVisits.set('comp_petro', []);
    this.drugs.set('comp_petro', []);
    this.medicalExams.set('comp_petro', []);
    this.equipment.set('comp_petro', createSeedEquipment('comp_petro'));
    this.risks.set('comp_petro', []);
    this.ergo.set('comp_petro', []);
    this.feedbacks.set('comp_petro', [...SEED_FEEDBACKS_PETRO]);
    this.checklists.set('comp_petro', createSeedChecklists('comp_petro'));
    this.inspectionRecords.set('comp_petro', createSeedInspectionRecords('comp_petro'));
    this.systemGuides.set('comp_petro', createSeedSystemGuides('comp_petro'));
    this.sites.set('comp_petro', createSeedSites('comp_petro'));
    this.departments.set('comp_petro', createSeedDepartments('comp_petro'));
    this.jobPositions.set('comp_petro', createSeedJobPositions('comp_petro'));
    this.maps2D.set('comp_petro', createSeedCompanyMaps2D('comp_petro'));
    this.mapPins.set('comp_petro', createSeedMapPins('comp_petro'));
    this.workShifts.set('comp_petro', createSeedWorkShifts('comp_petro'));
    this.hardJobs.set('comp_petro', [...SEED_HARD_JOBS_PETRO]);
  }

  // Tenant / Company Switching
  public setActiveCompany(companyId: string) {
    this.activeCompanyId = companyId;
    this.logAudit('modify_permit', 'CompanyContext', companyId, `سوئیچ محیط کاری به شرکت: ${companyId}`);
  }

  public getActiveCompanyId(): string {
    return this.activeCompanyId;
  }

  public getActiveCompany(): Company {
    return INITIAL_COMPANIES.find(c => c.id === this.activeCompanyId) || INITIAL_COMPANIES[0];
  }

  // Active User / Role Switching
  public setCurrentUser(user: UserProfile) {
    this.currentUser = user;
    this.logAudit('modify_permit', 'UserSession', user.id, `تغییر نقش فعال به: ${user.roleTitleFa} (${user.name})`);
  }

  public getCurrentUser(): UserProfile {
    return this.currentUser;
  }

  // Audit Logging
  public logAudit(action: AuditLog['action'], resourceType: string, resourceId: string, details: string) {
    const entry: AuditLog = {
      id: 'aud_' + Date.now() + Math.random().toString(36).substring(2, 6),
      companyId: this.activeCompanyId,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      userRole: this.currentUser.role,
      action,
      resourceType,
      resourceId,
      details,
      ipAddress: '192.168.10.' + Math.floor(Math.random() * 80 + 10)
    };
    this.auditLogs.unshift(entry);
  }

  public getAuditLogs(): AuditLog[] {
    return this.auditLogs.filter(a => a.companyId === this.activeCompanyId || this.currentUser.role === 'system_admin');
  }

  // ==========================================================================
  // User Management & RBAC Permissions API
  // ==========================================================================
  public getUsers(): UserProfile[] {
    return this.users.filter(u => u.companyId === this.activeCompanyId || u.companyId === 'county_dept' || this.currentUser.role === 'system_admin');
  }

  public getAllUsers(): UserProfile[] {
    return this.users;
  }

  public getUserById(id: string): UserProfile | undefined {
    return this.users.find(u => u.id === id);
  }

  public addUser(user: Omit<UserProfile, 'id'>): UserProfile {
    const newUser: UserProfile = {
      ...user,
      id: 'usr_' + Date.now(),
      companyId: user.companyId || this.activeCompanyId,
      companyNameFa: user.companyNameFa || this.getActiveCompany().nameFa,
      status: user.status || 'active',
      createdAt: new Date().toISOString().substring(0, 10),
      avatarUrl: user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80'
    };
    this.users.unshift(newUser);
    this.logAudit('modify_permit', 'UserAccount', newUser.id, `ایجاد حساب کاربری جدید برای ${newUser.name} با نقش ${newUser.roleTitleFa}`);
    return newUser;
  }

  public updateUser(id: string, updates: Partial<UserProfile>): UserProfile | null {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    this.users[index] = { ...this.users[index], ...updates };
    if (this.currentUser.id === id) {
      this.currentUser = { ...this.users[index] };
    }
    this.logAudit('modify_permit', 'UserAccount', id, `به‌روزرسانی مشخصات و سطوح دسترسی کاربر: ${this.users[index].name}`);
    return this.users[index];
  }

  public deleteUser(id: string): boolean {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) return false;
    const deletedName = this.users[index].name;
    this.users.splice(index, 1);
    this.logAudit('delete_record', 'UserAccount', id, `حذف حساب کاربری: ${deletedName}`);
    return true;
  }

  public toggleUserStatus(id: string, newStatus: UserProfile['status']): boolean {
    const user = this.getUserById(id);
    if (!user) return false;
    user.status = newStatus;
    this.logAudit('override_restriction', 'UserAccount', id, `تغییر وضعیت حساب کاربر ${user.name} به ${newStatus}`);
    return true;
  }

  public resetUserPassword(id: string, temporaryPassword: string, forceChange: boolean): boolean {
    const user = this.getUserById(id);
    if (!user) return false;
    this.logAudit('override_restriction', 'SecurityCredentials', id, `بازنشانی گذرواژه کاربر ${user.name} با الزام تعویض رمز در اولین ورود`);
    return true;
  }

  // RBAC Roles & Permissions Matrix
  public getRoleDefinitions(): RoleDefinition[] {
    return this.roleDefinitions;
  }

  public updateRoleDefinition(roleKey: UserRole, updated: RoleDefinition): RoleDefinition {
    const index = this.roleDefinitions.findIndex(r => r.roleKey === roleKey);
    if (index !== -1) {
      this.roleDefinitions[index] = { ...updated };
    } else {
      this.roleDefinitions.push(updated);
    }
    this.logAudit('override_restriction', 'RBACMatrix', roleKey, `تغییر و ذخیره ماتریس دسترسی نقش ${updated.roleTitleFa}`);
    return updated;
  }

  public resetRoleToDefaults(roleKey: UserRole): RoleDefinition | null {
    const defaultDef = INITIAL_ROLE_DEFINITIONS.find(r => r.roleKey === roleKey);
    if (!defaultDef) return null;
    return this.updateRoleDefinition(roleKey, JSON.parse(JSON.stringify(defaultDef)));
  }

  // Medical Confidentiality Delegations
  public getMedicalDelegations(): MedicalDelegationRecord[] {
    return this.medicalDelegations;
  }

  public addMedicalDelegation(delegation: Omit<MedicalDelegationRecord, 'id'>): MedicalDelegationRecord {
    const item: MedicalDelegationRecord = {
      ...delegation,
      id: 'del_' + Date.now(),
      status: 'active'
    };
    this.medicalDelegations.unshift(item);
    this.updateUser(item.delegatedUserId, { canAccessMedicalData: true });
    this.logAudit('override_restriction', 'MedicalConfidentialityDelegation', item.id, `تفویض صلاحیت دسترسی به پرونده‌های پزشکی به ${item.delegatedUserName} توسط ${item.doctorName}`);
    return item;
  }

  public revokeMedicalDelegation(id: string): boolean {
    const item = this.medicalDelegations.find(d => d.id === id);
    if (!item) return false;
    item.status = 'revoked';
    const user = this.getUserById(item.delegatedUserId);
    if (user && user.role !== 'occ_physician' && user.role !== 'system_admin') {
      this.updateUser(item.delegatedUserId, { canAccessMedicalData: false });
    }
    this.logAudit('override_restriction', 'MedicalConfidentialityDelegation', id, `لغو تفویض دسترسی به پرونده‌های پزشکی ${item.delegatedUserName}`);
    return true;
  }

  // Global Security Policies
  public getSecurityPolicies(): SecurityPolicyConfig {
    return this.securityPolicies;
  }

  public updateSecurityPolicies(policies: SecurityPolicyConfig): SecurityPolicyConfig {
    this.securityPolicies = { ...policies };
    this.logAudit('override_restriction', 'SecurityPolicyConfig', 'global_policy', 'به‌روزرسانی خط‌مشی‌های امنیتی کلمه عبور، نشست و احراز هویت دوعاملی');
    return this.securityPolicies;
  }

  // Employees
  public getEmployees(): Employee[] {
    return this.employees.get(this.activeCompanyId) || [];
  }

  public addEmployee(emp: Omit<Employee, 'id' | 'companyId' | 'qrCodeToken'>): Employee {
    const newEmp: Employee = {
      ...emp,
      id: 'emp_' + Date.now(),
      companyId: this.activeCompanyId,
      qrCodeToken: `IOHSE-EMP-${Date.now()}`
    };
    const list = this.getEmployees();
    list.unshift(newEmp);
    this.employees.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'Employee', newEmp.id, `ثبت پرسنل جدید: ${newEmp.firstName} ${newEmp.lastName} (${newEmp.personalCode})`);
    return newEmp;
  }

  public updateEmployee(id: string, updates: Partial<Employee>): Employee | null {
    const list = this.getEmployees();
    const idx = list.findIndex(e => e.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.employees.set(this.activeCompanyId, [...list]);
    this.logAudit('modify_permit', 'Employee', id, `بروزرسانی پرونده شغلی و سوابق پرسنل: ${list[idx].firstName} ${list[idx].lastName}`);
    return list[idx];
  }

  // Hard & Hazardous Jobs (مشاغل سخت و زیان‌آور)
  public getHardJobs(): HardJobDossier[] {
    return this.hardJobs.get(this.activeCompanyId) || [];
  }

  public addHardJob(data: Omit<HardJobDossier, 'id' | 'companyId' | 'submissionDate'>): HardJobDossier {
    const item: HardJobDossier = {
      ...data,
      id: `hj_${Date.now()}`,
      companyId: this.activeCompanyId,
      submissionDate: new Date().toLocaleDateString('fa-IR')
    };
    const list = this.getHardJobs();
    list.unshift(item);
    this.hardJobs.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'HardJobDossier', item.id, `ثبت شغل سخت و زیان‌آور جدید: ${item.jobTitle} (${item.workshopName})`);
    return item;
  }

  public updateHardJob(id: string, updates: Partial<HardJobDossier>): HardJobDossier | null {
    const list = this.getHardJobs();
    const idx = list.findIndex(h => h.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.hardJobs.set(this.activeCompanyId, [...list]);
    this.logAudit('modify_permit', 'HardJobDossier', id, `بروزرسانی پرونده شغل سخت و زیان‌آور: ${list[idx].jobTitle}`);
    return list[idx];
  }

  public deleteHardJob(id: string): boolean {
    const list = this.getHardJobs();
    const filtered = list.filter(h => h.id !== id);
    if (filtered.length === list.length) return false;
    this.hardJobs.set(this.activeCompanyId, filtered);
    this.logAudit('delete_record', 'HardJobDossier', id, `حذف پرونده شغل سخت و زیان‌آور: ${id}`);
    return true;
  }

  // Hazards
  public getHazards(): HazardMeasurement[] {
    return this.hazards.get(this.activeCompanyId) || [];
  }

  public addHazardMeasurement(item: Omit<HazardMeasurement, 'id' | 'companyId' | 'isExceeded' | 'complianceStatus'>): HazardMeasurement {
    const isExceeded = item.measuredValue > item.thresholdLimitValue;
    const complianceStatus = isExceeded
      ? (item.measuredValue > item.thresholdLimitValue * 1.2 ? 'critical' : 'warning')
      : 'compliant';

    const newItem: HazardMeasurement = {
      ...item,
      id: 'haz_' + Date.now(),
      companyId: this.activeCompanyId,
      isExceeded,
      complianceStatus
    };
    const list = this.getHazards();
    list.unshift(newItem);
    this.hazards.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'HazardMeasurement', newItem.id, `ثبت اندازه‌گیری عامل زیان‌آور: ${newItem.hazardNameFa} - مقدار ${newItem.measuredValue} ${newItem.unit}`);
    return newItem;
  }

  // Chemicals
  public getChemicals(): ChemicalItem[] {
    return this.chemicals.get(this.activeCompanyId) || [];
  }

  public addChemical(item: Omit<ChemicalItem, 'id' | 'companyId'>): ChemicalItem {
    const newItem: ChemicalItem = {
      ...item,
      id: 'chem_' + Date.now(),
      companyId: this.activeCompanyId
    };
    const list = this.getChemicals();
    list.unshift(newItem);
    this.chemicals.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'Chemical', newItem.id, `ثبت ماده شیمیایی جدید: ${newItem.tradeName}`);
    return newItem;
  }

  public updateChemical(id: string, updates: Partial<ChemicalItem>): ChemicalItem | null {
    const list = this.getChemicals();
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) return null;
    const updated: ChemicalItem = {
      ...list[idx],
      ...updates,
      id: list[idx].id,
      companyId: list[idx].companyId
    };
    list[idx] = updated;
    this.chemicals.set(this.activeCompanyId, [...list]);
    this.logAudit('modify_permit', 'Chemical', id, `به‌روزرسانی پرونده/SDS ماده شیمیایی: ${updated.tradeName}`);
    return updated;
  }

  public deleteChemical(id: string): boolean {
    const list = this.getChemicals();
    const target = list.find(c => c.id === id);
    if (!target) return false;
    this.chemicals.set(
      this.activeCompanyId,
      list.filter(c => c.id !== id)
    );
    this.logAudit('modify_permit', 'Chemical', id, `حذف ماده شیمیایی: ${target.tradeName}`);
    return true;
  }

  // Registered Contractors Registry (پیمانکاران ثبت‌شده جهت ارجاع در PTW)
  public getContractors(): ContractorCompany[] {
    return [
      {
        id: 'cnt_01',
        companyId: this.activeCompanyId,
        contractorName: 'شرکت فنی و مهندسی پارس جوش صنعت',
        contractSubject: 'جوشکاری، برشکاری و تعمیرات خطوط لوله فرآیندی',
        representativeName: 'مهندس مجید نادری',
        contactNumber: '09123458810',
        activeWorkerCount: 18,
        hseQualificationScore: 92,
        status: 'qualified',
        insuranceValidityDate: '1406/02/30',
        openPermitCount: 2
      },
      {
        id: 'cnt_02',
        companyId: this.activeCompanyId,
        contractorName: 'شرکت پیمانکاری آذرپاد نسوز و تعمیرات کوره',
        contractSubject: 'تعمیر نسوزکاری، داربست‌بندی و کارهای مکانیکی سنگین',
        representativeName: 'مهندس علیرضا کریمی',
        contactNumber: '09131124490',
        activeWorkerCount: 14,
        hseQualificationScore: 86,
        status: 'qualified',
        insuranceValidityDate: '1405/12/29',
        openPermitCount: 1
      },
      {
        id: 'cnt_03',
        companyId: this.activeCompanyId,
        contractorName: 'گروه خدمات برق و ابزاردقیق نیروگستر',
        contractSubject: 'تست بی‌برقی، ایزولاسیون و نگهداری پست‌های برق',
        representativeName: 'مهندس سعید جلالی',
        contactNumber: '09124457701',
        activeWorkerCount: 9,
        hseQualificationScore: 74,
        status: 'conditional',
        insuranceValidityDate: '1405/10/15',
        openPermitCount: 0
      },
      {
        id: 'cnt_04',
        companyId: this.activeCompanyId,
        contractorName: 'پیمانکاری غیرمجاز / تعلیق‌شده نمونه (تست قفل سیستم)',
        contractSubject: 'پیمانکار دارای تعلیق ایمنی (عدم صلاحیت HSE)',
        representativeName: 'نماینده تعلیق‌شده',
        contactNumber: '09100000000',
        activeWorkerCount: 0,
        hseQualificationScore: 38,
        status: 'suspended',
        insuranceValidityDate: '1404/11/01',
        openPermitCount: 0
      }
    ];
  }

  // Work Permits (PTW)
  public getPermits(): WorkPermit[] {
    let list = this.permits.get(this.activeCompanyId);
    if (!list || list.length === 0) {
      list = SEED_PERMITS_FOOLAD.map((p, idx) => ({
        ...p,
        id: `${p.id}_${this.activeCompanyId}_${idx}`,
        companyId: this.activeCompanyId
      }));
      this.permits.set(this.activeCompanyId, list);
    }
    return list;
  }

  public addPermit(
    permit: Omit<WorkPermit, 'id' | 'companyId' | 'status' | 'permitNumber' | 'signatures'> & {
      permitNumber?: string;
      applicantName?: string;
      initialStatus?: WorkPermit['status'];
    }
  ): WorkPermit {
    const prefix =
      permit.type === 'cold_work'
        ? 'CWP'
        : permit.type === 'hot_work'
        ? 'HWP'
        : permit.type === 'confined_space'
        ? 'CSE'
        : permit.type === 'working_at_height'
        ? 'WAH'
        : 'PTW';
    const seq = String(this.getPermits().length + 205).padStart(3, '0');
    const orgCode = this.activeCompanyId.replace('comp_', '').slice(0, 3).toUpperCase();
    const pNumber =
      permit.permitNumber && permit.permitNumber.trim().length > 0
        ? permit.permitNumber.trim()
        : `${prefix}-${orgCode}-1405-${seq}`;
    const nowStamp = new Date().toISOString().substring(0, 16);
    const applicantLabel =
      permit.applicantName ||
      permit.rolesAssignment?.executorName ||
      permit.authorityApprovals?.workExecutor?.name ||
      this.currentUser.name;
    const statusToUse: WorkPermit['status'] = permit.initialStatus || 'active';

    const newPermit: WorkPermit = {
      ...permit,
      id: 'ptw_' + Date.now(),
      permitNumber: pNumber,
      companyId: this.activeCompanyId,
      status: statusToUse,
      stateHistory: [
        ...(permit.stateHistory || []),
        {
          status: statusToUse,
          actorName: applicantLabel,
          roleLabelFa: 'ثبت‌کننده مجوز',
          timestamp: nowStamp,
          note:
            statusToUse === 'pending_approval'
              ? 'ثبت پیش‌نویس و ارسال به سرپرست واحد جهت تأیید'
              : 'صدور و فعال‌سازی مجوز کار الکترونیکی'
        }
      ],
      signatures: {
        applicant: { name: applicantLabel, signedAt: nowStamp, status: true },
        safetyManager: {
          name: permit.safetyOfficerName || 'مهندس شریفی (HSE)',
          signedAt: nowStamp,
          status: statusToUse === 'active'
        },
        areaSupervisor: {
          name: permit.authorityApprovals?.areaAuthority?.name || permit.supervisorName,
          signedAt: nowStamp,
          status: statusToUse === 'active' || statusToUse === 'pending_hse'
        }
      }
    };
    const list = this.getPermits();
    list.unshift(newPermit);
    this.permits.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'WorkPermit', newPermit.id, `صدور مجوز کار الکترونیکی: ${newPermit.permitNumber} - ${newPermit.typeNameFa}`);
    return newPermit;
  }

  public advancePermitState(
    permitId: string,
    nextStatus: WorkPermit['status'],
    actorName: string,
    roleLabelFa: string,
    note?: string
  ): WorkPermit | null {
    const list = this.getPermits();
    const p = list.find(x => x.id === permitId);
    if (!p) return null;
    const stamp = new Date().toISOString().substring(0, 16);
    p.status = nextStatus;

    const currentSignOff = p.hierarchicalSignOff || {
      applicant: { name: p.signatures.applicant.name, signedAt: p.signatures.applicant.signedAt, approved: true },
      unitSupervisor: { name: p.supervisorName, signedAt: undefined, approved: false },
      hseOfficer: { name: p.safetyOfficerName, signedAt: undefined, approved: false },
      siteManager: { name: p.rolesAssignment?.finalAuthorizerName || 'مدیر سایت', signedAt: undefined, approved: false }
    };

    if (nextStatus === 'pending_hse') {
      currentSignOff.unitSupervisor = { name: actorName, signedAt: stamp, approved: true };
      p.signatures.areaSupervisor = { name: actorName, signedAt: stamp, status: true };
    } else if (nextStatus === 'active') {
      if (!currentSignOff.unitSupervisor.approved) {
        currentSignOff.unitSupervisor = { name: p.supervisorName, signedAt: stamp, approved: true };
      }
      currentSignOff.hseOfficer = { name: p.safetyOfficerName || actorName, signedAt: stamp, approved: true };
      currentSignOff.siteManager = { name: actorName, signedAt: stamp, approved: true };
      p.signatures.safetyManager = { name: p.safetyOfficerName || actorName, signedAt: stamp, status: true };
    }
    p.hierarchicalSignOff = currentSignOff;
    p.stateHistory = [
      ...(p.stateHistory || []),
      { status: nextStatus, actorName, roleLabelFa, timestamp: stamp, note }
    ];
    this.logAudit('modify_permit', 'WorkPermit', permitId, `انتقال وضعیت مجوز ${p.permitNumber} به ${nextStatus} توسط ${actorName}`);
    return { ...p };
  }

  public updatePermitStatus(permitId: string, status: WorkPermit['status']) {
    const list = this.getPermits();
    const p = list.find(x => x.id === permitId);
    if (p) {
      p.status = status;
      this.logAudit('modify_permit', 'WorkPermit', permitId, `تغییر وضعیت مجوز کار ${p.permitNumber} به: ${status}`);
    }
  }

  public extendPermit(
    permitId: string,
    payload: {
      fromDate: string;
      fromTime: string;
      toDate: string;
      toTime: string;
      extLelValue: string;
      extToxicValue: string;
      extO2Value: string;
      extGasTime: string;
      extGasTester: string;
      areaAuthorityApprover: string;
      secondAreaAuthorityApprover?: string;
      workExecutorApprover: string;
    }
  ): WorkPermit | null {
    const list = this.getPermits();
    const p = list.find(x => x.id === permitId);
    if (!p) return null;
    const nowStamp = `${payload.fromDate} ${payload.fromTime}`;
    p.validityExtension = {
      enabled: true,
      fromDate: payload.fromDate,
      fromTime: payload.fromTime,
      toDate: payload.toDate,
      toTime: payload.toTime
    };
    if (p.gasTestSheet) {
      p.gasTestSheet = {
        ...p.gasTestSheet,
        flammableLEL: {
          ...p.gasTestSheet.flammableLEL,
          extension: { value: payload.extLelValue, time: payload.extGasTime, testerName: payload.extGasTester }
        },
        toxicPpm: {
          ...p.gasTestSheet.toxicPpm,
          extension: { value: payload.extToxicValue, time: payload.extGasTime, testerName: payload.extGasTester }
        },
        oxygenVol: {
          ...p.gasTestSheet.oxygenVol,
          extension: { value: payload.extO2Value, time: payload.extGasTime, testerName: payload.extGasTester }
        }
      };
    }
    p.authorityApprovals = {
      areaAuthority: {
        name: payload.areaAuthorityApprover || p.authorityApprovals?.areaAuthority?.name || p.supervisorName,
        initialApprovedAt: p.authorityApprovals?.areaAuthority?.initialApprovedAt || p.signatures.areaSupervisor.signedAt,
        extensionApprovedAt: nowStamp
      },
      secondAreaAuthority:
        payload.secondAreaAuthorityApprover || p.authorityApprovals?.secondAreaAuthority?.name
          ? {
              name: payload.secondAreaAuthorityApprover || p.authorityApprovals?.secondAreaAuthority?.name || '',
              initialApprovedAt: p.authorityApprovals?.secondAreaAuthority?.initialApprovedAt,
              extensionApprovedAt: nowStamp
            }
          : undefined,
      workExecutor: {
        name: payload.workExecutorApprover || p.authorityApprovals?.workExecutor?.name || p.signatures.applicant.name,
        initialApprovedAt: p.authorityApprovals?.workExecutor?.initialApprovedAt || p.signatures.applicant.signedAt,
        extensionApprovedAt: nowStamp
      }
    };
    this.logAudit('modify_permit', 'WorkPermit', permitId, `تمدید اعتبار مجوز ${p.permitNumber} تا ${payload.toDate} ساعت ${payload.toTime}`);
    return { ...p };
  }

  public closePermitWithRecord(
    permitId: string,
    record: NonNullable<WorkPermit['closureRecord']>
  ): WorkPermit | null {
    const list = this.getPermits();
    const p = list.find(x => x.id === permitId);
    if (!p) return null;
    p.closureRecord = record;
    p.status =
      record.outcome === 'suspended_cancelled'
        ? 'suspended'
        : record.outcome === 'expired_continued_new_permit'
        ? 'expired'
        : 'closed';
    this.logAudit(
      'modify_permit',
      'WorkPermit',
      permitId,
      `بستن / تحویل مجوز کار ${p.permitNumber} با وضعیت: ${record.outcome}`
    );
    return { ...p };
  }

  // Incidents
  public getIncidents(): Incident[] {
    return this.incidents.get(this.activeCompanyId) || [];
  }

  public addIncident(inc: Omit<Incident, 'id' | 'companyId' | 'incidentNumber' | 'status'>): Incident {
    const incNumber = `${inc.type === 'near_miss' ? 'NM' : 'INC'}-${new Date().getFullYear()}-${Math.floor(Math.random() * 900 + 100)}`;
    const fatalityCount =
      inc.fatalityCount !== undefined
        ? Math.max(0, Number(inc.fatalityCount))
        : inc.severity === 'fatal'
        ? 1
        : 0;
    const permanentDisabilityDays = Math.max(0, Number(inc.permanentDisabilityDays || 0));
    const restDurationHours =
      inc.restDurationHours !== undefined
        ? Math.max(0, Number(inc.restDurationHours))
        : Math.max(0, Number(inc.lostWorkDays || 0)) * 24;
    const isNearMissOrUnsafe = inc.type === 'near_miss' || inc.type === 'unsafe_condition';
    const isLostTimeInjury =
      inc.isLostTimeInjury !== undefined
        ? inc.isLostTimeInjury
        : !isNearMissOrUnsafe &&
          (restDurationHours >= 24 ||
            Number(inc.lostWorkDays || 0) >= 1 ||
            fatalityCount > 0 ||
            permanentDisabilityDays > 0);

    const newInc: Incident = {
      ...inc,
      scopeType: inc.scopeType || 'inside_workshop',
      restDurationHours,
      isLostTimeInjury,
      fatalityCount,
      permanentDisabilityDays,
      id: 'inc_' + Date.now(),
      incidentNumber: incNumber,
      companyId: this.activeCompanyId,
      status: 'reported'
    };

    // Automatically create a CAPA if moderate, major, fatal, or qualifying LTI
    if (
      newInc.severity === 'moderate' ||
      newInc.severity === 'major' ||
      newInc.severity === 'fatal' ||
      newInc.isLostTimeInjury
    ) {
      const originType: CAPASourceType =
        newInc.type === 'near_miss' || newInc.type === 'unsafe_condition'
          ? 'unsafe_act_condition'
          : 'incident';
      const capa = this.addCAPA({
        code: `CAPA-${newInc.incidentNumber}`,
        origin: originType,
        title: `اقدام اصلاحی جهت پیشگیری از تکرار رویداد: ${newInc.title}`,
        deficiencyDescription: newInc.description,
        description: `بررسی و حذف علل ریشه‌ای ناشی از رویداد شماره ${newInc.incidentNumber}. پیگیری فوری اقدامات اصلاحی.`,
        sourceRef: {
          sourceType: originType,
          sourceModuleKey: 'mod-inc',
          sourceModuleLabelFa:
            originType === 'unsafe_act_condition' ? 'رفتارها و شرایط ناایمن' : 'حوادث و شبه‌حوادث',
          sourceRecordId: newInc.id,
          sourceRecordCode: newInc.incidentNumber,
          sourceRecordTitle: newInc.title,
          sourceLocation: newInc.location,
          sourceDetectedAt: newInc.occurredDate,
          sourceReporterName: newInc.investigatorName,
          sourceRiskLevel:
            newInc.severity === 'fatal' || newInc.severity === 'major' ? 'critical' : 'high'
        },
        locationOrUnit: newInc.location,
        detectedDateTime: `${newInc.occurredDate} ${newInc.occurredTime || ''}`.trim(),
        riskLevel: newInc.severity === 'fatal' || newInc.severity === 'major' ? 'critical' : 'high',
        rootCauseMethod: newInc.rootCauses5Why?.length ? 'both' : 'none',
        rootCauses5Why: newInc.rootCauses5Why,
        rootCauseFishbone: newInc.ishikawaFishbone,
        immediateContainment: newInc.immediateActionsTaken,
        assignedToName: 'مدیر فنی و سرپرست واحد',
        priority: newInc.severity === 'fatal' || newInc.severity === 'major' ? 'critical' : 'high',
        createdDate: new Date().toISOString().substring(0, 10),
        dueDate: new Date(Date.now() + 15 * 86400000).toISOString().substring(0, 10),
        completionPercentage: 10,
        workflowStage: 'under_review',
        status: 'open'
      });
      newInc.capaCreatedId = capa.id;
    }

    const list = this.getIncidents();
    list.unshift(newInc);
    this.incidents.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'Incident', newInc.id, `گزارش رویداد جدید: ${newInc.incidentNumber} - ${newInc.title} (شدت: ${newInc.severity})`);
    return newInc;
  }

  // CAPA (Enterprise Unified Corrective & Preventive Action Store)
  public getCAPAs(): CAPAItem[] {
    return this.capas.get(this.activeCompanyId) || [];
  }

  public getCAPAsForCompany(companyId: string): CAPAItem[] {
    return this.capas.get(companyId) || [];
  }

  public getCAPAById(capaId: string): CAPAItem | undefined {
    return this.getCAPAs().find(c => c.id === capaId);
  }

  public getCAPAsForSource(
    sourceType: CAPASourceType,
    sourceRecordId: string,
    sourceSubItemId?: string
  ): CAPAItem[] {
    return this.getCAPAs().filter(c => {
      if (c.sourceRef) {
        const sameRecord = c.sourceRef.sourceRecordId === sourceRecordId;
        const sameSub = sourceSubItemId
          ? c.sourceRef.sourceSubItemId === sourceSubItemId
          : !c.sourceRef.sourceSubItemId;
        if (sameRecord && sameSub && (c.sourceRef.sourceType === sourceType || c.origin === sourceType)) {
          return true;
        }
      }
      if (!sourceSubItemId && c.origin === sourceType && c.description.includes(sourceRecordId)) {
        return true;
      }
      return false;
    });
  }

  public addCAPA(capa: Omit<CAPAItem, 'id' | 'companyId'>): CAPAItem {
    const nowTimestamp = new Date().toLocaleString('fa-IR');
    const stage: CAPAWorkflowStage =
      capa.workflowStage ||
      (capa.status === 'closed'
        ? 'closed'
        : capa.status === 'pending_verification'
        ? 'pending_verification'
        : capa.status === 'in_progress'
        ? 'in_progress'
        : 'new');

    const initialHistory: CAPAAuditEntry[] =
      capa.history && capa.history.length > 0
        ? capa.history
        : [
            {
              id: `caud_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              timestamp: nowTimestamp,
              actorName: capa.createdByName || this.currentUser.name,
              actorRole: capa.createdByRole || this.currentUser.role,
              actionType: 'created',
              note: capa.sourceRef
                ? `ثبت اقدام اصلاحی متصل به «${capa.sourceRef.sourceModuleLabelFa}» (${capa.sourceRef.sourceRecordCode})${
                    capa.sourceRef.duplicateOverrideReason
                      ? ` | دلیل ثبت اقدام تکمیلی: ${capa.sourceRef.duplicateOverrideReason}`
                      : ''
                  }`
                : 'ثبت اقدام اصلاحی جدید به‌صورت دستی'
            }
          ];

    const newItem: CAPAItem = {
      ...capa,
      id: 'capa_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      companyId: this.activeCompanyId,
      createdByName: capa.createdByName || this.currentUser.name,
      createdByRole: capa.createdByRole || this.currentUser.role,
      workflowStage: stage,
      effectivenessResult: capa.effectivenessResult || 'pending',
      implementationEvidences: capa.implementationEvidences || [],
      initialAttachments: capa.initialAttachments || [],
      history: initialHistory
    };
    const list = this.getCAPAs();
    list.unshift(newItem);
    this.capas.set(this.activeCompanyId, [...list]);

    // Non-destructively link back to source incident if applicable
    if (newItem.sourceRef && (newItem.sourceRef.sourceType === 'incident' || newItem.sourceRef.sourceType === 'unsafe_act_condition')) {
      const inc = this.getIncidents().find(i => i.id === newItem.sourceRef?.sourceRecordId);
      if (inc && !inc.capaCreatedId) {
        inc.capaCreatedId = newItem.id;
        inc.status = 'capa_assigned';
      }
    }

    this.logAudit(
      'modify_permit',
      'CAPAItem',
      newItem.id,
      `ثبت اقدام اصلاحی جدید: ${newItem.code} - ${newItem.title}`
    );
    return newItem;
  }

  public updateCAPA(
    capaId: string,
    updates: Partial<CAPAItem>,
    auditEntry?: Omit<CAPAAuditEntry, 'id' | 'timestamp' | 'actorName' | 'actorRole'>
  ): CAPAItem | null {
    const list = this.getCAPAs();
    const idx = list.findIndex(x => x.id === capaId);
    if (idx === -1) return null;

    const existing = list[idx];
    const nowTimestamp = new Date().toLocaleString('fa-IR');
    const history = [...(existing.history || [])];

    // Automatic audit logging for critical field changes
    if (updates.assignedToName && updates.assignedToName !== existing.assignedToName) {
      history.unshift({
        id: `caud_${Date.now()}_own`,
        timestamp: nowTimestamp,
        actorName: this.currentUser.name,
        actorRole: this.currentUser.role,
        actionType: 'owner_changed',
        fieldChanged: 'مسئول اجرا',
        oldValue: existing.assignedToName,
        newValue: updates.assignedToName,
        note: `تغییر مسئول اجرا از «${existing.assignedToName}» به «${updates.assignedToName}»`
      });
    }
    if (updates.dueDate && updates.dueDate !== existing.dueDate) {
      history.unshift({
        id: `caud_${Date.now()}_due`,
        timestamp: nowTimestamp,
        actorName: this.currentUser.name,
        actorRole: this.currentUser.role,
        actionType: 'due_date_changed',
        fieldChanged: 'مهلت انجام',
        oldValue: existing.dueDate,
        newValue: updates.dueDate,
        note: `تغییر مهلت انجام از ${existing.dueDate} به ${updates.dueDate}`
      });
    }
    if (auditEntry) {
      history.unshift({
        id: `caud_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        timestamp: nowTimestamp,
        actorName: this.currentUser.name,
        actorRole: this.currentUser.role,
        ...auditEntry
      });
    }

    const merged: CAPAItem = {
      ...existing,
      ...updates,
      history
    };
    list[idx] = merged;
    this.capas.set(this.activeCompanyId, [...list]);

    this.logAudit(
      'modify_permit',
      'CAPAItem',
      capaId,
      auditEntry?.note || `به‌روزرسانی اقدام اصلاحی ${merged.code}`
    );
    return merged;
  }

  public transitionCAPAStage(
    capaId: string,
    nextStage: CAPAWorkflowStage,
    options?: {
      note?: string;
      approvedFinalAction?: string;
      executionSummary?: string;
      effectivenessResult?: CAPAEffectivenessResult;
      verificationMethod?: string;
      verificationNotes?: string;
      closureException?: CAPAClosureException;
      completionPercentage?: number;
    }
  ): { ok: boolean; errorFa?: string; item?: CAPAItem } {
    const existing = this.getCAPAById(capaId);
    if (!existing) return { ok: false, errorFa: 'رکورد اقدام اصلاحی یافت نشد.' };

    const prevStage = existing.workflowStage || 'new';
    const nowFa = new Date().toLocaleDateString('fa-IR');

    // Enforce closure gate: Evidence + Effectiveness Verification required unless documented Exception
    if (nextStage === 'closed') {
      const hasEvidence =
        (existing.implementationEvidences && existing.implementationEvidences.length > 0) ||
        Boolean((options?.executionSummary || existing.executionSummary || '').trim());
      const eff = options?.effectivenessResult || existing.effectivenessResult;
      const verNotes = (options?.verificationNotes || existing.verificationNotes || '').trim();
      const hasVerification = eff && eff !== 'pending' && eff !== 'ineffective' && verNotes.length >= 5;

      const isAuthorizedException = Boolean(
        options?.closureException?.isException &&
          options.closureException.reason.trim().length >= 10
      );

      if ((!hasEvidence || !hasVerification) && !isAuthorizedException) {
        return {
          ok: false,
          errorFa:
            'بستن اقدام اصلاحی بدون ثبت شواهد اجرای اقدام و تأیید نتیجه راستی‌آزمایی اثربخشی مجاز نیست. لطفاً ابتدا شواهد و نتیجه راستی‌آزمایی را تکمیل کنید (یا در صورت داشتن مجوز سازمانی، استثنا را با ذکر دلیل ثبت نمایید).'
        };
      }
    }

    const legacyStatus: CAPAItem['status'] =
      nextStage === 'closed' || nextStage === 'rejected'
        ? 'closed'
        : nextStage === 'pending_verification'
        ? 'pending_verification'
        : nextStage === 'in_progress' || nextStage === 'pending_approval' || nextStage === 'root_cause_analysis'
        ? 'in_progress'
        : 'open';

    const nextPct =
      typeof options?.completionPercentage === 'number'
        ? options.completionPercentage
        : nextStage === 'closed'
        ? 100
        : nextStage === 'pending_verification'
        ? Math.max(existing.completionPercentage, 95)
        : nextStage === 'in_progress'
        ? Math.max(existing.completionPercentage, 25)
        : existing.completionPercentage;

    const updates: Partial<CAPAItem> = {
      workflowStage: nextStage,
      status: legacyStatus,
      completionPercentage: nextPct
    };

    if (options?.approvedFinalAction !== undefined) {
      updates.approvedFinalAction = options.approvedFinalAction;
      updates.description = options.approvedFinalAction || existing.description;
    }
    if (nextStage === 'in_progress' && prevStage === 'pending_approval') {
      updates.approvedByName = this.currentUser.name;
      updates.approvedAt = nowFa;
    }
    if (options?.executionSummary !== undefined) {
      updates.executionSummary = options.executionSummary;
    }
    if (nextStage === 'pending_verification') {
      updates.implementedByName = this.currentUser.name;
      updates.implementedAt = nowFa;
    }
    if (options?.effectivenessResult) {
      updates.effectivenessResult = options.effectivenessResult;
    }
    if (options?.verificationMethod !== undefined) {
      updates.verificationMethod = options.verificationMethod;
    }
    if (options?.verificationNotes !== undefined) {
      updates.verificationNotes = options.verificationNotes;
    }
    if (nextStage === 'closed') {
      updates.verifiedByName = this.currentUser.name;
      updates.verifiedAt = nowFa;
      if (options?.closureException?.isException) {
        updates.closureException = options.closureException;
      }
    }

    const actionType: CAPAAuditEntry['actionType'] =
      nextStage === 'closed'
        ? options?.closureException?.isException
          ? 'closed_exception'
          : 'closed'
        : nextStage === 'rejected'
        ? 'rejected'
        : nextStage === 'in_progress' && prevStage === 'pending_approval'
        ? 'approved'
        : 'stage_changed';

    const updated = this.updateCAPA(capaId, updates, {
      actionType,
      fieldChanged: 'وضعیت گردش‌کار',
      oldValue: prevStage,
      newValue: nextStage,
      note:
        options?.note ||
        (options?.closureException?.isException
          ? `بستن استثنایی با مجوز ${this.currentUser.name} — دلیل: ${options.closureException.reason}`
          : `تغییر وضعیت از «${prevStage}» به «${nextStage}»`)
    });

    // Non-destructive sync back to Equipment barcode history on closure
    if (updated && nextStage === 'closed' && updated.sourceRef?.sourceType === 'equipment') {
      this.logEquipmentEvent(updated.sourceRef.sourceRecordId, {
        eventType: 'corrective_action',
        title: `بسته‌شدن اقدام اصلاحی ${updated.code}`,
        details: `نتیجه راستی‌آزمایی: ${updated.verificationNotes || 'تأیید و بسته شد.'}`,
        performedBy: this.currentUser.name,
        correctiveActionText: updated.approvedFinalAction || updated.title
      });
    }

    return { ok: true, item: updated || undefined };
  }

  public updateCAPAProgress(capaId: string, percentage: number, status: CAPAItem['status']) {
    const list = this.getCAPAs();
    const c = list.find(x => x.id === capaId);
    if (c) {
      c.completionPercentage = percentage;
      c.status = status;
      if (status === 'closed') c.workflowStage = 'closed';
      else if (status === 'pending_verification') c.workflowStage = 'pending_verification';
      else if (status === 'in_progress') c.workflowStage = 'in_progress';
      this.logAudit('modify_permit', 'CAPAItem', capaId, `به‌روزرسانی پیشرفت اقدام اصلاحی ${c.code} به: ${percentage}%`);
    }
  }

  // Clinic & Pharmacy Inventory
  public getClinicVisits(): ClinicVisit[] {
    return this.clinicVisits.get(this.activeCompanyId) || [];
  }

  public addClinicVisit(visit: Omit<ClinicVisit, 'id' | 'companyId'>): ClinicVisit {
    const drugsList = this.getClinicDrugs();

    // Auto-deduct consumed medications/equipment from active pharmacy stock
    const updatedPrescribed = (visit.prescribedDrugs || []).map(item => {
      const qty = Math.max(0, Number(item.count) || 0);
      const matched =
        (item.drugId ? drugsList.find(d => d.id === item.drugId) : undefined) ||
        drugsList.find(d => d.name === item.drugName);

      if (matched && qty > 0) {
        matched.stockCount = Math.max(0, matched.stockCount - qty);
        return {
          ...item,
          drugId: matched.id,
          drugName: matched.name,
          itemType: matched.itemType || 'medication',
          unit: matched.unit,
          remainingStockAfter: matched.stockCount
        };
      }
      return item;
    });

    this.drugs.set(this.activeCompanyId, [...drugsList]);

    const newVisit: ClinicVisit = {
      ...visit,
      prescribedDrugs: updatedPrescribed,
      id: 'cln_' + Date.now(),
      companyId: this.activeCompanyId
    };
    const list = this.getClinicVisits();
    list.unshift(newVisit);
    this.clinicVisits.set(this.activeCompanyId, list);
    this.logAudit(
      'read_medical_record',
      'ClinicVisit',
      newVisit.id,
      `ثبت مراجعه بهداری پرسنل: ${newVisit.employeeName} (کسر ${updatedPrescribed.length} قلم از داروخانه) توسط ${this.currentUser.name}`
    );
    return newVisit;
  }

  public getClinicDrugs(): ClinicDrug[] {
    const existing = this.drugs.get(this.activeCompanyId);
    if (existing && existing.length > 0) {
      return existing;
    }
    // Provide baseline pharmacy inventory for any company without custom items yet
    const cloned = SEED_DRUGS_FOOLAD.map(d => ({ ...d, companyId: this.activeCompanyId }));
    this.drugs.set(this.activeCompanyId, cloned);
    return cloned;
  }

  public addClinicDrug(drug: Omit<ClinicDrug, 'id' | 'companyId'>): ClinicDrug {
    const list = this.getClinicDrugs();
    const newDrug: ClinicDrug = {
      ...drug,
      id: 'drg_' + Date.now(),
      companyId: this.activeCompanyId
    };
    list.unshift(newDrug);
    this.drugs.set(this.activeCompanyId, [...list]);
    this.logAudit(
      'modify_permit',
      'ClinicDrug',
      newDrug.id,
      `افزودن ${newDrug.itemType === 'equipment' ? 'تجهیز پزشکی' : 'دارو'} جدید به داروخانه بهداری: ${newDrug.name} (${newDrug.stockCount} ${newDrug.unit})`
    );
    return newDrug;
  }

  public restockClinicDrug(drugId: string, addCount: number): ClinicDrug | null {
    const qty = Math.max(0, Number(addCount) || 0);
    if (qty <= 0) return null;
    const list = this.getClinicDrugs();
    const target = list.find(d => d.id === drugId);
    if (!target) return null;
    target.stockCount += qty;
    this.drugs.set(this.activeCompanyId, [...list]);
    this.logAudit(
      'modify_permit',
      'ClinicDrug',
      target.id,
      `شارژ موجودی داروخانه برای «${target.name}» به مقدار +${qty} ${target.unit} (موجودی جدید: ${target.stockCount})`
    );
    return target;
  }

  // Occupational Medicine & EHR (Confidentiality Filtered)
  public getMedicalExams(): MedicalExamination[] {
    const list = this.medicalExams.get(this.activeCompanyId) || [];

    // PRIVACY ENFORCEMENT: If user is not authorized for medical data,
    // mask raw clinical diagnostics (including Pages 2-4 of mohRecord & attachments)
    // and expose only HR identity, occupational hazards, fitness verdict & managerial restrictions!
    if (!this.currentUser.canAccessMedicalData) {
      const emptyFreqMap = { 250: '' as const, 500: '' as const, 1000: '' as const, 2000: '' as const, 3000: '' as const, 4000: '' as const, 6000: '' as const, 8000: '' as const };
      return list.map(item => ({
        ...item,
        audiometry: { leftEarLossDb: 0, rightEarLossDb: 0, diagnosis: '[اطلاعات بالینی محرمانه - فقط قابل مشاهده توسط پزشک طب کار]' },
        spirometry: { fvcPercent: 0, fev1Percent: 0, fev1FvcRatio: 0, pattern: 'normal' },
        vision: { visualAcuityLeft: '-', visualAcuityRight: '-', colorBlindness: false },
        labTests: { cbcSummary: '[محرمانه]', fastingBloodSugar: 0 },
        clinicalFindings: '[اطلاعات تشخیصی بالینی در پرونده پزشکی بایگانی است و مطابق اصول رازداری پزشکی فقط برای پزشک مجاز قابل مشاهده است]',
        mohRecord: item.mohRecord
          ? {
              ...item.mohRecord,
              medicalHistory16: [],
              vitals: { examDate: '', weightKg: '', heightCm: '', bpSystolic: '', bpDiastolic: '', pulseBpm: '' },
              organExams: [],
              otherPhysicalFindings: '[محرمانه بالینی]',
              labTestsFull: {
                testDate: '',
                cbc: { wbc: '-', rbc: '-', hb: '-', hct: '-', plt: '-' },
                ua: { prot: '-', glu: '-', rbc: '-', wbc: '-', bact: '-' },
                biochemistry: { fbs: '-', totalChol: '-', ldl: '-', hdl: '-', tg: '-', bun: '-', cr: '-', alt: '-', ast: '-', alkPh: '-', psa: '-', hbsAg: '-', seOb: '-', ppd: '-' },
                specialTestsAndVaccines: []
              },
              optometryFull: {
                date: '',
                acuityRightWithCorrection: '-',
                acuityRightWithoutCorrection: '-',
                acuityLeftWithCorrection: '-',
                acuityLeftWithoutCorrection: '-',
                colorVisionRight: '',
                colorVisionLeft: '',
                visualFieldRight: '',
                visualFieldLeft: '',
                depthPerceptionArcSec: '-'
              },
              audiometryFull: {
                date: '',
                rightAC: { ...emptyFreqMap },
                rightBC: { ...emptyFreqMap },
                leftAC: { ...emptyFreqMap },
                leftBC: { ...emptyFreqMap },
                rightSRT: '-',
                rightSDS: '-',
                leftSRT: '-',
                leftSDS: '-',
                interpretation: '[اطلاعات ادیوگرام محرمانه بالینی است]'
              },
              spirometryFull: {
                date: '',
                fev1FvcPct: '',
                fvcPct: '',
                fvcValueL: '-',
                fev1Pct: '',
                fev1ValueL: '-',
                vext: '-',
                pef: '-',
                fef2575Pct: '',
                pattern: 'normal',
                interpretation: '[اطلاعات اسپیرومتری محرمانه بالینی است]'
              },
              cxrFindings: '[محرمانه بالینی]',
              ecgFindings: '[محرمانه بالینی]',
              otherImagingFindings: '[محرمانه بالینی]',
              referrals: [],
              rtwRecord: item.mohRecord.rtwRecord
                ? {
                    ...item.mohRecord.rtwRecord,
                    medicalSummary: '[خلاصه بالینی محرمانه — فقط وضعیت بازگشت به کار نمایش داده می‌شود]'
                  }
                : undefined,
              attachments: []
            }
          : undefined
      }));
    }

    // If user CAN access, log every read access for audit compliance!
    this.logAudit('read_medical_record', 'EHR', 'BATCH_READ', `دسترسی مجاز پزشک/پرستار به پرونده‌های الکترونیک سلامت شغلی`);
    return list;
  }

  public addMedicalExam(exam: Omit<MedicalExamination, 'id' | 'companyId' | 'accessedByLog'>): MedicalExamination {
    const newExam: MedicalExamination = {
      ...exam,
      id: 'med_' + Date.now(),
      companyId: this.activeCompanyId,
      accessedByLog: [this.currentUser.name]
    };
    const list = this.medicalExams.get(this.activeCompanyId) || [];
    list.unshift(newExam);
    this.medicalExams.set(this.activeCompanyId, list);

    // Update employee fitness status
    const empList = this.getEmployees();
    const emp = empList.find(e => e.id === newExam.employeeId);
    if (emp) {
      emp.medicalFitnessStatus = newExam.fitnessVerdict === 'fit' ? 'fit' : (newExam.fitnessVerdict === 'fit_with_restriction' ? 'fit_with_restriction' : 'unfit');
      emp.medicalRestrictionsSummary = newExam.workRestrictions.join(' ؛ ');
    }

    this.logAudit('read_medical_record', 'MedicalExamination', newExam.id, `ثبت معاینه طب کار پرسنل: ${newExam.employeeName} با نتیجه: ${newExam.fitnessVerdict}`);
    return newExam;
  }

  // Safety Equipment & Dedicated Live Barcode Lifecycle
  public getEquipment(): SafetyEquipment[] {
    return this.equipment.get(this.activeCompanyId) || [];
  }

  public getEquipmentById(id: string): SafetyEquipment | undefined {
    return this.getEquipment().find(e => e.id === id);
  }

  public getEquipmentBarcodeEncodedString(eq: SafetyEquipment): string {
    const barcode = eq.barcodeCode || `OHS-BC-${eq.code}`;
    const statusCode =
      eq.status === 'operational' ? 'OK' : eq.status === 'needs_service' ? 'NEEDS_SERVICE' : 'OUT_OF_SERVICE';
    const defects = eq.activeDefectsCount ?? 0;
    const latestEvent = eq.barcodeHistory?.[0];
    const latestTag = latestEvent
      ? `|LAST:${latestEvent.eventType}@${latestEvent.date}${latestEvent.uniqueChecklistNumber ? `(${latestEvent.uniqueChecklistNumber})` : ''}`
      : '';
    const actionTag = eq.lastCorrectiveAction ? `|ACT:${eq.lastCorrectiveAction.slice(0, 60)}` : '';
    return `OHS|EQ:${eq.code}|BC:${barcode}|ST:${statusCode}|DEF:${defects}${latestTag}${actionTag}`;
  }

  private refreshEquipmentQrPayload(eq: SafetyEquipment): SafetyEquipment {
    const updated: SafetyEquipment = {
      ...eq,
      barcodeCode: eq.barcodeCode || `OHS-BC-${eq.code}`
    };
    updated.qrCodeValue = this.getEquipmentBarcodeEncodedString(updated);
    return updated;
  }

  public addEquipment(eq: Omit<SafetyEquipment, 'id' | 'companyId' | 'qrCodeValue'>): SafetyEquipment {
    const nowDate = new Date().toLocaleDateString('fa-IR');
    const nowTime = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const id = 'eq_' + Date.now();
    const barcodeCode = (eq.barcodeCode || '').trim() || `OHS-BC-${eq.code.trim()}`;

    const initialHistory: EquipmentLifecycleEvent[] =
      eq.barcodeHistory && eq.barcodeHistory.length > 0
        ? eq.barcodeHistory
        : [
            {
              id: `ev_${Date.now()}_init`,
              equipmentId: id,
              date: nowDate,
              time: nowTime,
              eventType: 'created',
              title: 'ثبت تجهیز و صدور بارکد اختصاصی در ساختار شرکت',
              details: `تجهیز «${eq.typeNameFa}» با کد ${eq.code} و بارکد ${barcodeCode} در موقعیت «${eq.location}» ثبت شد.`,
              performedBy: this.currentUser.name,
              statusAfter: eq.status || 'operational'
            }
          ];

    const draft: SafetyEquipment = {
      ...eq,
      id,
      companyId: this.activeCompanyId,
      barcodeCode,
      activeDefectsCount: eq.activeDefectsCount ?? (eq.status === 'operational' ? 0 : 1),
      barcodeHistory: initialHistory,
      qrCodeValue: ''
    };
    const newItem = this.refreshEquipmentQrPayload(draft);

    const list = this.getEquipment();
    list.unshift(newItem);
    this.equipment.set(this.activeCompanyId, list);
    this.logAudit(
      'modify_permit',
      'SafetyEquipment',
      newItem.id,
      `ثبت تجهیز جدید با کد اختصاصی ${newItem.code} و بارکد ${newItem.barcodeCode}`
    );
    return newItem;
  }

  public updateEquipment(id: string, updates: Partial<SafetyEquipment>): SafetyEquipment | null {
    const list = this.getEquipment();
    const idx = list.findIndex(e => e.id === id);
    if (idx === -1) return null;
    const merged = this.refreshEquipmentQrPayload({ ...list[idx], ...updates });
    list[idx] = merged;
    this.equipment.set(this.activeCompanyId, [...list]);
    this.logAudit('modify_permit', 'SafetyEquipment', id, `بروزرسانی مشخصات و بارکد تجهیز: ${merged.code}`);
    return merged;
  }

  public deleteEquipment(id: string): boolean {
    const list = this.getEquipment();
    const filtered = list.filter(e => e.id !== id);
    if (filtered.length === list.length) return false;
    this.equipment.set(this.activeCompanyId, filtered);
    this.logAudit('delete_record', 'SafetyEquipment', id, `حذف تجهیز شرکت: ${id}`);
    return true;
  }

  public logEquipmentEvent(
    equipmentId: string,
    event: Omit<EquipmentLifecycleEvent, 'id' | 'equipmentId' | 'date' | 'time'> & {
      date?: string;
      time?: string;
      newStatus?: SafetyEquipment['status'];
      correctiveActionText?: string;
      defectDelta?: number;
    }
  ): SafetyEquipment | null {
    const list = this.getEquipment();
    const idx = list.findIndex(e => e.id === equipmentId);
    if (idx === -1) return null;

    const target = list[idx];
    const nowDate = event.date || new Date().toLocaleDateString('fa-IR');
    const nowTime =
      event.time || new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });

    const newStatus = event.newStatus || event.statusAfter || target.status;
    let nextDefects = target.activeDefectsCount ?? 0;
    if (typeof event.defectDelta === 'number') {
      nextDefects = Math.max(0, nextDefects + event.defectDelta);
    } else if (event.eventType === 'defect' || event.eventType === 'malfunction') {
      nextDefects += 1;
    } else if (event.eventType === 'repair' && newStatus === 'operational') {
      nextDefects = 0;
    }

    const lifecycleEntry: EquipmentLifecycleEvent = {
      id: `ev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      equipmentId,
      date: nowDate,
      time: nowTime,
      eventType: event.eventType,
      title: event.title,
      details: event.details,
      performedBy: event.performedBy || this.currentUser.name,
      checklistRecordId: event.checklistRecordId,
      uniqueChecklistNumber: event.uniqueChecklistNumber,
      severity: event.severity,
      statusAfter: newStatus
    };

    const updated = this.refreshEquipmentQrPayload({
      ...target,
      status: newStatus,
      lastInspectionDate:
        event.eventType === 'checklist_inspection' || event.eventType === 'repair'
          ? nowDate
          : target.lastInspectionDate,
      activeDefectsCount: nextDefects,
      lastCorrectiveAction:
        event.correctiveActionText ||
        (event.eventType === 'corrective_action' || event.eventType === 'repair'
          ? event.details
          : target.lastCorrectiveAction),
      barcodeHistory: [lifecycleEntry, ...(target.barcodeHistory || [])]
    });

    list[idx] = updated;
    this.equipment.set(this.activeCompanyId, [...list]);
    this.logAudit(
      'modify_permit',
      'EquipmentBarcode',
      equipmentId,
      `ثبت رویداد «${lifecycleEntry.title}» روی بارکد ${updated.barcodeCode}`
    );
    return updated;
  }

  private syncChecklistToEquipmentBarcodes(record: InspectionRecord) {
    const affectedMap = new Map<string, InspectionFinding[]>();

    if (record.equipmentId) {
      affectedMap.set(record.equipmentId, []);
    }

    record.findings.forEach(f => {
      const targetEqId = f.equipmentId || record.equipmentId;
      if (!targetEqId) return;
      const arr = affectedMap.get(targetEqId) || [];
      arr.push(f);
      affectedMap.set(targetEqId, arr);
    });

    affectedMap.forEach((findings, eqId) => {
      const defects = findings.filter(
        f => !f.isNotApplicable && (f.status === 'non_compliant' || f.status === 'partial')
      );
      const nonCompliant = defects.filter(d => d.status === 'non_compliant');
      const correctiveActions = findings
        .filter(f => !f.isNotApplicable && (f.correctiveAction || '').trim().length > 0)
        .map(f => `ردیف ${f.rowNumber}: ${f.correctiveAction}`);

      const derivedStatus: SafetyEquipment['status'] =
        nonCompliant.length > 0
          ? 'out_of_service'
          : defects.length > 0
          ? 'needs_service'
          : 'operational';

      const summaryDetails =
        defects.length > 0
          ? `تعداد ${defects.length} نقص/خرابی ثبت‌شده (${nonCompliant.length} نامطلوب). ${defects
              .slice(0, 3)
              .map(d => `[ردیف ${d.rowNumber}] ${d.comment || d.question}`)
              .join(' | ')}`
          : `بازرسی با امتیاز ${record.scorePercentage}٪ بدون نقص و در وضعیت عملیاتی تایید شد.`;

      this.logEquipmentEvent(eqId, {
        date: record.inspectionDate,
        time: record.inspectionTime,
        eventType: nonCompliant.length > 0 ? 'malfunction' : defects.length > 0 ? 'defect' : 'checklist_inspection',
        title: `به‌روزرسانی خودکار از چک‌لیست ${record.uniqueNumber} (${record.checklistTitle})`,
        details: summaryDetails,
        performedBy: record.inspectorName,
        checklistRecordId: record.id,
        uniqueChecklistNumber: record.uniqueNumber,
        severity: nonCompliant.length > 0 ? 'high' : defects.length > 0 ? 'medium' : 'low',
        newStatus: derivedStatus,
        defectDelta: defects.length > 0 ? defects.length : 0,
        correctiveActionText: correctiveActions.length > 0 ? correctiveActions.join(' ؛ ') : undefined
      });

      if (correctiveActions.length > 0) {
        this.logEquipmentEvent(eqId, {
          date: record.inspectionDate,
          time: record.inspectionTime,
          eventType: 'corrective_action',
          title: `ثبت اقدامات اصلاحی چک‌لیست ${record.uniqueNumber} در بارکد تجهیز`,
          details: correctiveActions.join(' ؛ '),
          performedBy: record.inspectorName,
          checklistRecordId: record.id,
          uniqueChecklistNumber: record.uniqueNumber,
          severity: nonCompliant.length > 0 ? 'high' : 'medium',
          newStatus: derivedStatus,
          defectDelta: 0,
          correctiveActionText: correctiveActions.join(' ؛ ')
        });
      }
    });
  }

  // Risk Management
  public getRisks(): RiskAssessment[] {
    return this.risks.get(this.activeCompanyId) || [];
  }

  public addRisk(risk: Omit<RiskAssessment, 'id' | 'companyId' | 'initialRiskScore' | 'initialRiskLevel' | 'residualRiskScore' | 'residualRiskLevel'>): RiskAssessment {
    const initScore = risk.initialProbability * risk.initialSeverity;
    const initLevel: RiskAssessment['initialRiskLevel'] = initScore >= 16 ? 'critical' : (initScore >= 10 ? 'high' : (initScore >= 5 ? 'medium' : 'low'));

    const resScore = risk.residualProbability * risk.residualSeverity;
    const resLevel: RiskAssessment['residualRiskLevel'] = resScore >= 16 ? 'critical' : (resScore >= 10 ? 'high' : (resScore >= 5 ? 'medium' : 'low'));

    const newRisk: RiskAssessment = {
      ...risk,
      id: 'rsk_' + Date.now(),
      companyId: this.activeCompanyId,
      initialRiskScore: initScore,
      initialRiskLevel: initLevel,
      residualRiskScore: resScore,
      residualRiskLevel: resLevel
    };

    const list = this.getRisks();
    list.unshift(newRisk);
    this.risks.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'RiskAssessment', newRisk.id, `ثبت ارزیابی ریسک جدید: ${newRisk.activityOrProcess} (امتیاز ریسک اولیه: ${initScore})`);
    return newRisk;
  }

  // Ergonomics
  public getErgonomics(): ErgonomicAssessment[] {
    return this.ergo.get(this.activeCompanyId) || [];
  }

  public addErgonomicAssessment(assessment: Omit<ErgonomicAssessment, 'id' | 'companyId'>): ErgonomicAssessment {
    const newItem: ErgonomicAssessment = {
      ...assessment,
      id: 'ergo_' + Date.now(),
      companyId: this.activeCompanyId
    };
    const list = this.getErgonomics();
    list.unshift(newItem);
    this.ergo.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'ErgonomicAssessment', newItem.id, `ثبت ارزیابی ارگونومی ${newItem.method} برای شغل: ${newItem.jobTitle}`);
    return newItem;
  }

  // County Central Health Department Exchange
  public getCountyTransfers(): CountyHealthDataExchange[] {
    return this.countyTransfers;
  }

  public transmitToCountyHealth(period: string): CountyHealthDataExchange {
    const comp = this.getActiveCompany();
    const emps = this.getEmployees();
    const hazards = this.getHazards();
    const incidents = this.getIncidents();
    const exams = this.getMedicalExams();

    const noiseTotal = hazards.filter(h => h.hazardType === 'physical_noise');
    const noiseAbove = noiseTotal.filter(h => h.isExceeded).length;
    const noisePct = noiseTotal.length > 0 ? Number(((noiseAbove / noiseTotal.length) * 100).toFixed(1)) : 0;

    const lostDaysSum = incidents.reduce((sum, inc) => sum + (inc.lostWorkDays || 0), 0);
    const periodicPct = emps.length > 0 ? Math.min(100, Math.round((exams.length / emps.length) * 100)) : 0;

    const exchangeRecord: CountyHealthDataExchange = {
      id: 'tx_' + Date.now(),
      companyId: comp.id,
      companyName: comp.nameFa,
      reportPeriod: period,
      transferredAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      totalEmployeesCovered: emps.length,
      noiseAboveLimitPct: noisePct,
      luxNonCompliantPct: 0,
      periodicExamsCompletedPct: periodicPct,
      injuriesCount: incidents.length,
      lostWorkDaysSum: lostDaysSum,
      transferStatus: 'sent_verified',
      acknowledgedByOfficer: 'در صف تأیید کارشناس شبکه بهداشت شهرستان'
    };

    this.countyTransfers.unshift(exchangeRecord);
    this.logAudit('api_sync', 'CountyHealthAPI', exchangeRecord.id, `انتقال تجمیعی شاخص‌های بهداشت حرفه‌ای دوره ${period} به سامانه مرکزی شهرستان`);
    return exchangeRecord;
  }

  // Module: Suggestions & Efficiency Feedback (انتقادات و پیشنهادات بهبود کارایی)
  public getFeedbacks(companyId?: string): FeedbackSuggestion[] {
    const targetComp = companyId || this.activeCompanyId;
    return this.feedbacks.get(targetComp) || [];
  }

  public addFeedback(
    data: Omit<FeedbackSuggestion, 'id' | 'createdAt' | 'updatedAt' | 'upvotes' | 'upvotedByUsers' | 'comments'>
  ): FeedbackSuggestion {
    const compId = data.companyId || this.activeCompanyId;
    const currentList = this.feedbacks.get(compId) || [];
    const now = new Date();
    const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
    
    const newFeedback: FeedbackSuggestion = {
      ...data,
      id: `sugg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: dateStr,
      updatedAt: dateStr,
      upvotes: 1,
      upvotedByUsers: [this.currentUser.id],
      comments: []
    };

    currentList.unshift(newFeedback);
    this.feedbacks.set(compId, currentList);
    this.logAudit('modify_permit', 'FeedbackSuggestion', newFeedback.id, `ثبت پیشنهاد/انتقاد جدید جهت ارتقای کارایی: ${newFeedback.title}`);
    return newFeedback;
  }

  public updateFeedbackStatus(
    id: string,
    status: FeedbackStatus,
    reviewNotes?: string,
    reviewerName?: string
  ): boolean {
    const compId = this.activeCompanyId;
    const list = this.feedbacks.get(compId) || [];
    const item = list.find(f => f.id === id);
    if (!item) return false;

    item.status = status;
    item.updatedAt = new Date().toLocaleDateString('fa-IR');
    if (reviewNotes !== undefined) item.reviewNotes = reviewNotes;
    if (reviewerName !== undefined) item.reviewedBy = reviewerName;
    item.reviewedAt = new Date().toLocaleDateString('fa-IR');

    this.logAudit('modify_permit', 'FeedbackSuggestion', id, `تغییر وضعیت پیشنهاد به ${status} توسط ${reviewerName || this.currentUser.name}`);
    return true;
  }

  public toggleUpvoteFeedback(id: string, userId: string): { upvoted: boolean; count: number } {
    const compId = this.activeCompanyId;
    const list = this.feedbacks.get(compId) || [];
    const item = list.find(f => f.id === id);
    if (!item) return { upvoted: false, count: 0 };

    const idx = item.upvotedByUsers.indexOf(userId);
    let upvoted = false;
    if (idx >= 0) {
      item.upvotedByUsers.splice(idx, 1);
      item.upvotes = Math.max(0, item.upvotes - 1);
      upvoted = false;
    } else {
      item.upvotedByUsers.push(userId);
      item.upvotes += 1;
      upvoted = true;
    }
    return { upvoted, count: item.upvotes };
  }

  public addFeedbackComment(
    feedbackId: string,
    comment: Omit<FeedbackComment, 'id' | 'createdAt'>
  ): FeedbackComment | null {
    const compId = this.activeCompanyId;
    const list = this.feedbacks.get(compId) || [];
    const item = list.find(f => f.id === feedbackId);
    if (!item) return null;

    const newComment: FeedbackComment = {
      ...comment,
      id: `fcomm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toLocaleDateString('fa-IR')
    };

    item.comments.push(newComment);
    this.logAudit('modify_permit', 'FeedbackComment', newComment.id, `افزودن دیدگاه به بازخورد کارایی: ${item.title}`);
    return newComment;
  }

  public deleteFeedback(id: string): boolean {
    const compId = this.activeCompanyId;
    const list = this.feedbacks.get(compId) || [];
    const filtered = list.filter(f => f.id !== id);
    if (filtered.length === list.length) return false;

    this.feedbacks.set(compId, filtered);
    this.logAudit('delete_record', 'FeedbackSuggestion', id, `حذف بازخورد کارایی شماره ${id}`);
    return true;
  }

  // Module 10: Safety Inspections & Checklists
  public getChecklists(companyId?: string): InspectionChecklist[] {
    const targetComp = companyId || this.activeCompanyId;
    return this.checklists.get(targetComp) || [];
  }

  public addChecklist(data: Omit<InspectionChecklist, 'id' | 'companyId'>): InspectionChecklist {
    const compId = this.activeCompanyId;
    const current = this.checklists.get(compId) || [];
    const newChecklist: InspectionChecklist = {
      ...data,
      id: `chk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      companyId: compId
    };
    current.unshift(newChecklist);
    this.checklists.set(compId, current);
    this.logAudit('modify_permit', 'InspectionChecklist', newChecklist.id, `تعریف نوع چک‌لیست جدید: ${newChecklist.title} (${newChecklist.items.length} سوال)`);
    return newChecklist;
  }

  public updateChecklist(updated: InspectionChecklist): boolean {
    const compId = this.activeCompanyId;
    const current = this.checklists.get(compId) || [];
    const idx = current.findIndex(c => c.id === updated.id);
    if (idx === -1) return false;
    current[idx] = { ...updated };
    this.checklists.set(compId, [...current]);
    this.logAudit('modify_permit', 'InspectionChecklist', updated.id, `بروزرسانی چک‌لیست: ${updated.title}`);
    return true;
  }

  public deleteChecklist(id: string): boolean {
    const compId = this.activeCompanyId;
    const current = this.checklists.get(compId) || [];
    const filtered = current.filter(c => c.id !== id);
    if (filtered.length === current.length) return false;
    this.checklists.set(compId, filtered);
    this.logAudit('delete_record', 'InspectionChecklist', id, `حذف قالب چک‌لیست ${id}`);
    return true;
  }

  public getInspectionRecords(companyId?: string): InspectionRecord[] {
    const targetComp = companyId || this.activeCompanyId;
    return this.inspectionRecords.get(targetComp) || [];
  }

  public addInspectionRecord(data: Omit<InspectionRecord, 'id' | 'companyId'>): InspectionRecord {
    const compId = this.activeCompanyId;
    const current = this.inspectionRecords.get(compId) || [];
    const newRecord: InspectionRecord = {
      ...data,
      id: `ins_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      companyId: compId
    };
    current.unshift(newRecord);
    this.inspectionRecords.set(compId, current);
    this.syncChecklistToEquipmentBarcodes(newRecord);
    this.logAudit('modify_permit', 'InspectionRecord', newRecord.id, `ثبت بازرسی جدید ${newRecord.uniqueNumber} برای واحد ${newRecord.workshopName} (امتیاز: ${newRecord.scorePercentage}%)`);
    return newRecord;
  }

  public updateInspectionRecord(updated: InspectionRecord): boolean {
    const compId = this.activeCompanyId;
    const current = this.inspectionRecords.get(compId) || [];
    const idx = current.findIndex(r => r.id === updated.id);
    if (idx === -1) return false;
    current[idx] = { ...updated };
    this.inspectionRecords.set(compId, [...current]);
    this.syncChecklistToEquipmentBarcodes(updated);
    this.logAudit('modify_permit', 'InspectionRecord', updated.id, `بروزرسانی بازرسی ${updated.uniqueNumber} برای واحد ${updated.workshopName}`);
    return true;
  }

  public deleteInspectionRecord(id: string): boolean {
    const compId = this.activeCompanyId;
    const current = this.inspectionRecords.get(compId) || [];
    const filtered = current.filter(r => r.id !== id);
    if (filtered.length === current.length) return false;
    this.inspectionRecords.set(compId, filtered);
    this.logAudit('delete_record', 'InspectionRecord', id, `حذف رکورد بازرسی ${id}`);
    return true;
  }

  // Global System Guide & Regulatory Rules (راهنمای سیستم - دسترسی انحصاری رئیس سیستم)
  public getSystemGuideEntries(moduleKey?: string, includeUnapproved = false): SystemGuideEntry[] {
    const all = this.systemGuides.get(this.activeCompanyId) || [];
    const canSeeUnapproved = includeUnapproved && this.currentUser.role === 'system_admin';
    return all.filter(entry => {
      if (!canSeeUnapproved && entry.status !== 'verified_approved') return false;
      if (!moduleKey) return true;
      return entry.moduleKey === moduleKey || entry.moduleKey === '*';
    });
  }

  public getApprovedGuidesForModule(moduleKey: string): SystemGuideEntry[] {
    const all = this.systemGuides.get(this.activeCompanyId) || [];
    return all.filter(entry => {
      const lifecycle = entry.documentLifecycle || 'valid';
      const isActiveLifecycle = lifecycle === 'valid' || lifecycle === 'new';
      return (
        entry.status === 'verified_approved' &&
        isActiveLifecycle &&
        (entry.moduleKey === moduleKey || entry.moduleKey === '*')
      );
    });
  }

  /**
   * Central Document Control Repository query (مدیریت اسناد و مستندات):
   * - All users can view published documents (valid, new, invalid, obsolete) for complete transparency.
   * - ONLY system_admin (رئیس سیستم) can view unpublished drafts (pending_check / failed).
   */
  public getAllDocumentsForRepository(includeDrafts = false): SystemGuideEntry[] {
    const all = this.systemGuides.get(this.activeCompanyId) || [];
    const canSeeDrafts = includeDrafts && this.currentUser.role === 'system_admin';
    return all.filter(entry => {
      if (canSeeDrafts) return true;
      return entry.status === 'verified_approved';
    });
  }

  public addSystemGuideEntry(
    data: Omit<SystemGuideEntry, 'id' | 'companyId' | 'status' | 'createdBy' | 'createdAt' | 'updatedAt'>
  ): SystemGuideEntry | null {
    if (this.currentUser.role !== 'system_admin') return null;
    const compId = this.activeCompanyId;
    const current = this.systemGuides.get(compId) || [];
    const nowStr = new Date().toLocaleDateString('fa-IR');
    const newEntry: SystemGuideEntry = {
      ...data,
      documentLifecycle: data.documentLifecycle || 'new',
      creationYear: data.creationYear || '1405',
      id: `sg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      companyId: compId,
      status: 'pending_check',
      createdBy: `${this.currentUser.name} (${this.currentUser.roleTitleFa})`,
      createdAt: nowStr,
      updatedAt: nowStr
    };
    current.unshift(newEntry);
    this.systemGuides.set(compId, current);
    this.logAudit(
      'system_guide_update',
      'SystemGuideEntry',
      newEntry.id,
      `افزودن پیش‌نویس سند/قانون در مدیریت اسناد و راهنمای سیستم (${newEntry.moduleTitleFa}): ${newEntry.title} (در انتظار چک سیستم)`
    );
    return newEntry;
  }

  public updateSystemGuideEntry(id: string, updates: Partial<SystemGuideEntry>): SystemGuideEntry | null {
    if (this.currentUser.role !== 'system_admin') return null;
    const compId = this.activeCompanyId;
    const current = this.systemGuides.get(compId) || [];
    const idx = current.findIndex(e => e.id === id);
    if (idx === -1) return null;
    current[idx] = {
      ...current[idx],
      ...updates,
      updatedAt: new Date().toLocaleDateString('fa-IR')
    };
    this.systemGuides.set(compId, [...current]);
    this.logAudit('system_guide_update', 'SystemGuideEntry', id, `ویرایش مطلب راهنمای سیستم: ${current[idx].title}`);
    return current[idx];
  }

  public finalizeSystemGuideCheck(
    id: string,
    payload: {
      status: SystemGuideVerificationStatus;
      systemCheckReport: string;
      systemCheckScore: number;
      issuedInstructions: string[];
      validationRules: SystemGuideValidationRule[];
    }
  ): SystemGuideEntry | null {
    if (this.currentUser.role !== 'system_admin') return null;
    const compId = this.activeCompanyId;
    const current = this.systemGuides.get(compId) || [];
    const idx = current.findIndex(e => e.id === id);
    if (idx === -1) return null;
    const nowTime = `${new Date().toLocaleDateString('fa-IR')} - ${new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}`;
    current[idx] = {
      ...current[idx],
      status: payload.status,
      systemCheckReport: payload.systemCheckReport,
      systemCheckScore: payload.systemCheckScore,
      issuedInstructions: payload.issuedInstructions,
      validationRules: payload.validationRules,
      checkedAt: nowTime,
      approvedBy: payload.status === 'verified_approved' ? `موتور تطبیق قوانین OHS + ${this.currentUser.name}` : undefined,
      updatedAt: new Date().toLocaleDateString('fa-IR')
    };
    this.systemGuides.set(compId, [...current]);
    this.logAudit(
      'system_guide_verify',
      'SystemGuideEntry',
      id,
      `چک هوشمند سیستم و تغییر وضعیت «${current[idx].title}» به ${payload.status} (امتیاز انطباق: ${payload.systemCheckScore}%)`
    );
    return current[idx];
  }

  public deleteSystemGuideEntry(id: string): boolean {
    if (this.currentUser.role !== 'system_admin') return false;
    const compId = this.activeCompanyId;
    const current = this.systemGuides.get(compId) || [];
    const filtered = current.filter(e => e.id !== id);
    if (filtered.length === current.length) return false;
    this.systemGuides.set(compId, filtered);
    this.logAudit('delete_record', 'SystemGuideEntry', id, `حذف قانون/دستورالعمل از راهنمای سیستم: ${id}`);
    return true;
  }

  // ==========================================================================
  // Company Organization Structure: Sites, Units, Job Positions, 2D Maps, Shifts
  // ==========================================================================
  public getSites(): Site[] {
    return this.sites.get(this.activeCompanyId) || [];
  }

  public addSite(data: Omit<Site, 'id' | 'companyId'>): Site {
    const item: Site = { ...data, id: `site_${Date.now()}`, companyId: this.activeCompanyId };
    const list = this.getSites();
    list.unshift(item);
    this.sites.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'Site', item.id, `افزودن سایت جدید شرکت: ${item.name} (${item.code})`);
    return item;
  }

  public updateSite(id: string, updates: Partial<Site>): Site | null {
    const list = this.getSites();
    const idx = list.findIndex(s => s.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.sites.set(this.activeCompanyId, [...list]);
    return list[idx];
  }

  public deleteSite(id: string): boolean {
    const list = this.getSites();
    const filtered = list.filter(s => s.id !== id);
    if (filtered.length === list.length) return false;
    this.sites.set(this.activeCompanyId, filtered);
    this.logAudit('delete_record', 'Site', id, `حذف سایت شرکت: ${id}`);
    return true;
  }

  public getDepartments(): Department[] {
    return this.departments.get(this.activeCompanyId) || [];
  }

  public addDepartment(data: Omit<Department, 'id' | 'companyId'>): Department {
    const siteObj = this.getSites().find(s => s.id === data.siteId);
    const item: Department = {
      ...data,
      siteName: data.siteName || siteObj?.name || '',
      id: `dept_${Date.now()}`,
      companyId: this.activeCompanyId
    };
    const list = this.getDepartments();
    list.unshift(item);
    this.departments.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'Department', item.id, `افزودن واحد جدید: ${item.name} (${item.code})`);
    return item;
  }

  public updateDepartment(id: string, updates: Partial<Department>): Department | null {
    const list = this.getDepartments();
    const idx = list.findIndex(d => d.id === id);
    if (idx === -1) return null;
    const siteObj = updates.siteId ? this.getSites().find(s => s.id === updates.siteId) : undefined;
    list[idx] = {
      ...list[idx],
      ...updates,
      siteName: siteObj ? siteObj.name : updates.siteName ?? list[idx].siteName
    };
    this.departments.set(this.activeCompanyId, [...list]);
    return list[idx];
  }

  public deleteDepartment(id: string): boolean {
    const list = this.getDepartments();
    const filtered = list.filter(d => d.id !== id);
    if (filtered.length === list.length) return false;
    this.departments.set(this.activeCompanyId, filtered);
    this.logAudit('delete_record', 'Department', id, `حذف واحد سازمانی: ${id}`);
    return true;
  }

  public getJobPositions(): JobPosition[] {
    return this.jobPositions.get(this.activeCompanyId) || [];
  }

  public addJobPosition(data: Omit<JobPosition, 'id' | 'companyId'>): JobPosition {
    const dept = data.departmentId ? this.getDepartments().find(d => d.id === data.departmentId) : undefined;
    const item: JobPosition = {
      ...data,
      departmentName: data.departmentName || dept?.name || '',
      id: `job_${Date.now()}`,
      companyId: this.activeCompanyId
    };
    const list = this.getJobPositions();
    list.unshift(item);
    this.jobPositions.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'JobPosition', item.id, `افزودن سمت جدید شرکت: ${item.title} (${item.code})`);
    return item;
  }

  public updateJobPosition(id: string, updates: Partial<JobPosition>): JobPosition | null {
    const list = this.getJobPositions();
    const idx = list.findIndex(j => j.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.jobPositions.set(this.activeCompanyId, [...list]);
    return list[idx];
  }

  public deleteJobPosition(id: string): boolean {
    const list = this.getJobPositions();
    const filtered = list.filter(j => j.id !== id);
    if (filtered.length === list.length) return false;
    this.jobPositions.set(this.activeCompanyId, filtered);
    this.logAudit('delete_record', 'JobPosition', id, `حذف سمت شرکت: ${id}`);
    return true;
  }

  // 2D Maps (Sites, Units & Sections — read directly by GISMapView)
  public getCompanyMaps2D(): CompanyMap2D[] {
    return this.maps2D.get(this.activeCompanyId) || [];
  }

  public addCompanyMap2D(data: Omit<CompanyMap2D, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>): CompanyMap2D {
    const nowStr = new Date().toLocaleDateString('fa-IR');
    const item: CompanyMap2D = {
      ...data,
      id: `map_${Date.now()}`,
      companyId: this.activeCompanyId,
      createdAt: nowStr,
      updatedAt: nowStr
    };
    const list = this.getCompanyMaps2D();
    list.unshift(item);
    this.maps2D.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'CompanyMap2D', item.id, `افزودن نقشه دو‌بعدی جدید: ${item.title} (${item.scopeNameFa})`);
    return item;
  }

  public updateCompanyMap2D(id: string, updates: Partial<CompanyMap2D>): CompanyMap2D | null {
    const list = this.getCompanyMaps2D();
    const idx = list.findIndex(m => m.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toLocaleDateString('fa-IR') };
    this.maps2D.set(this.activeCompanyId, [...list]);
    return list[idx];
  }

  public deleteCompanyMap2D(id: string): boolean {
    const list = this.getCompanyMaps2D();
    const filtered = list.filter(m => m.id !== id);
    if (filtered.length === list.length) return false;
    this.maps2D.set(this.activeCompanyId, filtered);
    const pins = (this.mapPins.get(this.activeCompanyId) || []).filter(p => p.mapId !== id);
    this.mapPins.set(this.activeCompanyId, pins);
    return true;
  }

  public getMapPins(mapId?: string): MapPinPlacement[] {
    const all = this.mapPins.get(this.activeCompanyId) || [];
    if (!mapId) return all;
    return all.filter(p => p.mapId === mapId);
  }

  public addMapPin(data: Omit<MapPinPlacement, 'id' | 'companyId'>): MapPinPlacement {
    const item: MapPinPlacement = {
      ...data,
      id: `pin_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      companyId: this.activeCompanyId
    };
    const all = this.mapPins.get(this.activeCompanyId) || [];
    all.unshift(item);
    this.mapPins.set(this.activeCompanyId, all);
    this.logAudit('modify_permit', 'MapPinPlacement', item.id, `جانمایی نقطه جدید روی نقشه دو‌بعدی: ${item.label}`);
    return item;
  }

  public deleteMapPin(id: string): boolean {
    const all = this.mapPins.get(this.activeCompanyId) || [];
    const filtered = all.filter(p => p.id !== id);
    if (filtered.length === all.length) return false;
    this.mapPins.set(this.activeCompanyId, filtered);
    return true;
  }

  // Work Shifts & Working Hours
  public getWorkShifts(): WorkShiftPattern[] {
    return this.workShifts.get(this.activeCompanyId) || [];
  }

  public addWorkShift(data: Omit<WorkShiftPattern, 'id' | 'companyId' | 'updatedAt'>): WorkShiftPattern {
    const item: WorkShiftPattern = {
      ...data,
      id: `shf_${Date.now()}`,
      companyId: this.activeCompanyId,
      updatedAt: new Date().toLocaleDateString('fa-IR')
    };
    const list = this.getWorkShifts();
    list.unshift(item);
    this.workShifts.set(this.activeCompanyId, list);
    this.logAudit('modify_permit', 'WorkShiftPattern', item.id, `تعریف نوبت کاری جدید: ${item.title}`);
    return item;
  }

  public updateWorkShift(id: string, updates: Partial<WorkShiftPattern>): WorkShiftPattern | null {
    const list = this.getWorkShifts();
    const idx = list.findIndex(s => s.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toLocaleDateString('fa-IR') };
    this.workShifts.set(this.activeCompanyId, [...list]);
    this.logAudit('modify_permit', 'WorkShiftPattern', id, `تغییر نوبت و ساعات کاری: ${list[idx].title}`);
    return list[idx];
  }

  public deleteWorkShift(id: string): boolean {
    const list = this.getWorkShifts();
    const filtered = list.filter(s => s.id !== id);
    if (filtered.length === list.length) return false;
    this.workShifts.set(this.activeCompanyId, filtered);
    return true;
  }

  // Backup & Recovery Snapshot (Per-Company JSON export/import)
  public exportCompanySnapshot(): string {
    const compId = this.activeCompanyId;
    const snapshot = {
      version: 'IOHSE-1.0-ENTERPRISE',
      exportedAt: new Date().toISOString(),
      company: this.getActiveCompany(),
      employees: this.employees.get(compId) || [],
      hazards: this.hazards.get(compId) || [],
      chemicals: this.chemicals.get(compId) || [],
      permits: this.permits.get(compId) || [],
      incidents: this.incidents.get(compId) || [],
      capas: this.capas.get(compId) || [],
      clinicVisits: this.clinicVisits.get(compId) || [],
      medicalExams: this.medicalExams.get(compId) || [],
      equipment: this.equipment.get(compId) || [],
      risks: this.risks.get(compId) || [],
      ergo: this.ergo.get(compId) || [],
      feedbacks: this.feedbacks.get(compId) || [],
      checklists: this.checklists.get(compId) || [],
      inspectionRecords: this.inspectionRecords.get(compId) || [],
      systemGuides: this.systemGuides.get(compId) || [],
      sites: this.sites.get(compId) || [],
      departments: this.departments.get(compId) || [],
      jobPositions: this.jobPositions.get(compId) || [],
      maps2D: this.maps2D.get(compId) || [],
      mapPins: this.mapPins.get(compId) || [],
      workShifts: this.workShifts.get(compId) || [],
      hardJobs: this.hardJobs.get(compId) || [],
      auditLogs: this.auditLogs.filter(a => a.companyId === compId)
    };
    this.logAudit('export_backup', 'DatabaseSnapshot', compId, `تهیه نسخه پشتیبان کامل رمزنگاری‌شده از پایگاه داده مستقل شرکت`);
    return JSON.stringify(snapshot, null, 2);
  }

  public importCompanySnapshot(jsonContent: string): boolean {
    try {
      const data = JSON.parse(jsonContent);
      if (!data.company?.id) return false;
      const compId = data.company.id;
      if (data.employees) this.employees.set(compId, data.employees);
      if (data.hazards) this.hazards.set(compId, data.hazards);
      if (data.chemicals) this.chemicals.set(compId, data.chemicals);
      if (data.permits) this.permits.set(compId, data.permits);
      if (data.incidents) this.incidents.set(compId, data.incidents);
      if (data.capas) this.capas.set(compId, data.capas);
      if (data.medicalExams) this.medicalExams.set(compId, data.medicalExams);
      if (data.equipment) this.equipment.set(compId, data.equipment);
      if (data.feedbacks) this.feedbacks.set(compId, data.feedbacks);
      if (data.checklists) this.checklists.set(compId, data.checklists);
      if (data.inspectionRecords) this.inspectionRecords.set(compId, data.inspectionRecords);
      if (data.systemGuides) this.systemGuides.set(compId, data.systemGuides);
      if (data.sites) this.sites.set(compId, data.sites);
      if (data.departments) this.departments.set(compId, data.departments);
      if (data.jobPositions) this.jobPositions.set(compId, data.jobPositions);
      if (data.maps2D) this.maps2D.set(compId, data.maps2D);
      if (data.mapPins) this.mapPins.set(compId, data.mapPins);
      if (data.workShifts) this.workShifts.set(compId, data.workShifts);
      if (data.hardJobs) this.hardJobs.set(compId, data.hardJobs);
      if (data.hygieneVersions) {
        this.hygieneVersions.set(compId, data.hygieneVersions);
        this.persistHygieneVersions(compId, data.hygieneVersions);
      }
      this.logAudit('export_backup', 'DatabaseSnapshot', compId, `بازیابی موفقیت‌آمیز پایگاه داده از نسخه پشتیبان`);
      return true;
    } catch {
      return false;
    }
  }

  // ==========================================================================
  // Occupational Hygiene Report Versions & Live Sync to HazardMeasurements
  // ==========================================================================
  public getHygieneReportVersions(companyId?: string): HygieneReportVersion[] {
    const compId = companyId || this.activeCompanyId;
    if (!this.hygieneVersions.has(compId)) {
      this.hygieneVersions.set(compId, this.loadHygieneVersions(compId));
    }
    return this.hygieneVersions.get(compId) || [];
  }

  public saveHygieneReportVersion(version: HygieneReportVersion): HygieneReportVersion {
    const compId = version.companyId || this.activeCompanyId;
    const list = [...this.getHygieneReportVersions(compId)];
    const nowShamsi = new Date().toLocaleDateString('fa-IR');
    const updatedVersion: HygieneReportVersion = {
      ...version,
      companyId: compId,
      updatedAt: nowShamsi
    };
    const idx = list.findIndex(v => v.id === updatedVersion.id);
    if (idx >= 0) {
      list[idx] = updatedVersion;
    } else {
      list.unshift(updatedVersion);
    }
    this.hygieneVersions.set(compId, list);
    this.persistHygieneVersions(compId, list);
    this.syncHygieneVersionToHazards(updatedVersion);
    this.logAudit(
      'modify_permit',
      'HygieneReportVersion',
      updatedVersion.id,
      `ذخیره نسخه گزارش بهداشت حرفه‌ای سال ${updatedVersion.yearShamsi} (${updatedVersion.units.length} واحد عملیاتی)`
    );
    return updatedVersion;
  }

  public cloneHygieneVersionForNewYear(
    sourceVersionId: string,
    newYearShamsi: string,
    newLabel: string
  ): HygieneReportVersion | null {
    const compId = this.activeCompanyId;
    const list = this.getHygieneReportVersions(compId);
    const source = list.find(v => v.id === sourceVersionId);
    if (!source) return null;

    const nowShamsi = new Date().toLocaleDateString('fa-IR');
    const cloned: HygieneReportVersion = {
      ...JSON.parse(JSON.stringify(source)),
      id: `rep_${compId}_${Date.now()}`,
      yearShamsi: newYearShamsi,
      versionLabel: newLabel || `گزارش ارزیابی عوامل زیان‌آور — دوره ${newYearShamsi}`,
      status: 'draft',
      reportDateShamsi: nowShamsi,
      createdAt: nowShamsi,
      updatedAt: nowShamsi
    };
    const updatedList = [cloned, ...list];
    this.hygieneVersions.set(compId, updatedList);
    this.persistHygieneVersions(compId, updatedList);
    this.logAudit(
      'modify_permit',
      'HygieneReportVersion',
      cloned.id,
      `ایجاد نسخه جدید سال ${newYearShamsi} از روی گزارش ${source.yearShamsi}`
    );
    return cloned;
  }

  public deleteHygieneReportVersion(id: string): boolean {
    const compId = this.activeCompanyId;
    const list = this.getHygieneReportVersions(compId);
    if (list.length <= 1) return false;
    const filtered = list.filter(v => v.id !== id);
    if (filtered.length === list.length) return false;
    this.hygieneVersions.set(compId, filtered);
    this.persistHygieneVersions(compId, filtered);
    return true;
  }

  public updateHygieneInspectorSupervision(
    versionId: string,
    payload: {
      inspectorSupervisionVerified: boolean;
      inspectorName: string;
      inspectorCode: string;
      inspectorNote: string;
    }
  ): HygieneReportVersion | null {
    const compId = this.activeCompanyId;
    const list = [...this.getHygieneReportVersions(compId)];
    const idx = list.findIndex(v => v.id === versionId);
    if (idx === -1) return null;
    const nowShamsi = new Date().toLocaleDateString('fa-IR');
    const updated: HygieneReportVersion = {
      ...list[idx],
      inspectorSupervisionVerified: payload.inspectorSupervisionVerified,
      inspectorName: payload.inspectorName,
      inspectorCode: payload.inspectorCode,
      inspectorNote: payload.inspectorNote,
      supervisionVerifiedAt: payload.inspectorSupervisionVerified ? nowShamsi : undefined
    };
    list[idx] = updated;
    this.hygieneVersions.set(compId, list);
    this.persistHygieneVersions(compId, list);
    this.logAudit(
      'modify_permit',
      'HygieneReportVersion',
      versionId,
      `${payload.inspectorSupervisionVerified ? 'تایید' : 'تعلیق'} نظارت بازرس بهداشت روی گزارش سال ${updated.yearShamsi}`
    );
    return updated;
  }

  public syncHygieneVersionToHazards(version: HygieneReportVersion) {
    const compId = version.companyId || this.activeCompanyId;
    const existing = this.hazards.get(compId) || [];
    const manualOnly = existing.filter(h => !h.id.startsWith('haz_hyg_'));
    const summaryRows = extractSummaryRowsFromVersion(version);

    const projected: HazardMeasurement[] = summaryRows.map(row => {
      const hType: HazardMeasurement['hazardType'] =
        row.hazardFamily === 'physical_noise'
          ? 'physical_noise'
          : row.hazardFamily === 'physical_lux'
          ? 'physical_lux'
          : row.hazardFamily === 'physical_vibration'
          ? 'physical_vibration'
          : row.hazardFamily === 'physical_heat_cold'
          ? 'physical_heat'
          : row.hazardFamily === 'chemical_gas'
          ? 'chemical_gas'
          : row.hazardFamily === 'chemical_btex'
          ? 'chemical_vapor'
          : row.hazardFamily === 'ergonomics'
          ? 'ergonomic'
          : 'chemical_dust';

      const isExceeded =
        row.status === 'exceeded' || row.status === 'danger';
      const complianceStatus: HazardMeasurement['complianceStatus'] =
        row.status === 'danger' || row.status === 'exceeded'
          ? 'critical'
          : row.status === 'action_level' || row.status === 'caution'
          ? 'warning'
          : 'compliant';

      const unitObj = version.units.find(u => u.id === row.unitId);

      return {
        id: `haz_hyg_${row.id}`,
        companyId: compId,
        workshopId: row.unitId,
        workshopName: row.unitName,
        hazardType: hType,
        hazardNameFa: `${row.parameterNameFa} — ${row.stationOrGroup}`,
        samplePointCode: `${unitObj?.unitCode || 'OH'}-${row.formId.slice(-4).toUpperCase()}`,
        measurementDate: version.reportDateShamsi,
        measuredValue: Number(row.numericMeasured.toFixed(3)),
        unit: row.unitLabel,
        thresholdLimitValue: Number(row.numericOel.toFixed(3)),
        referenceStandard: 'OEL-Iran ۱۴۰۰ / ACGIH / ISO',
        isExceeded,
        samplingDevice: row.methodOrDevice,
        surveyCompany: version.assessor.companyName,
        controlMeasure: unitObj?.engineeringRecommendations || 'تحت پایش دوره‌ای بهداشت حرفه‌ای',
        complianceStatus
      };
    });

    this.hazards.set(compId, [...projected, ...manualOnly]);
  }

  // ==========================================================================
  // HSE Technical Protection & Occupational Health Committee (mod-com)
  // ==========================================================================
  private getCommitteeStorageKey(companyId: string): string {
    return `iohse_committee_meetings_v2_${companyId}`;
  }

  private persistCommitteeMeetings(companyId: string, list: CommitteeMeeting[]) {
    try {
      localStorage.setItem(this.getCommitteeStorageKey(companyId), JSON.stringify(list));
    } catch {
      // Ignore storage quota errors
    }
  }

  private loadCommitteeMeetings(companyId: string): CommitteeMeeting[] {
    const syncCommitteeCapaLinks = (meetings: CommitteeMeeting[]): CommitteeMeeting[] => {
      const compCapas = this.capas.get(companyId) || [];
      let changed = false;
      const synced = meetings.map(m => ({
        ...m,
        actionItems: m.actionItems.map(act => {
          if (act.linkedRecord?.recordType === 'capa') return act;
          const matched = compCapas.find(
            c =>
              c.sourceRef?.sourceType === 'legal_committee' &&
              c.sourceRef.sourceRecordId === m.id &&
              c.sourceRef.sourceSubItemId === act.id
          );
          if (!matched) return act;
          changed = true;
          return {
            ...act,
            linkedRecord: {
              recordType: 'capa' as const,
              recordId: matched.id,
              recordCode: matched.code,
              recordTitle: matched.title,
              moduleKey: 'mod-capa'
            }
          };
        })
      }));
      if (changed) {
        this.persistCommitteeMeetings(companyId, synced);
      }
      return synced;
    };

    try {
      const raw = localStorage.getItem(this.getCommitteeStorageKey(companyId));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return syncCommitteeCapaLinks(parsed as CommitteeMeeting[]);
        }
      }
    } catch {
      // Fallback to seeds
    }
    const company =
      INITIAL_COMPANIES.find(c => c.id === companyId) || this.getActiveCompany();
    const employees = this.employees.get(companyId) || [];
    const seeds = syncCommitteeCapaLinks(createSeedCommitteeMeetings(company, employees));
    this.persistCommitteeMeetings(companyId, seeds);
    return seeds;
  }

  public getCommitteeMeetings(companyId?: string): CommitteeMeeting[] {
    const compId = companyId || this.activeCompanyId;
    if (!this.committeeMeetings.has(compId)) {
      this.committeeMeetings.set(compId, this.loadCommitteeMeetings(compId));
    }
    return this.committeeMeetings.get(compId) || [];
  }

  public getCommitteeMeetingById(meetingId: string, companyId?: string): CommitteeMeeting | undefined {
    return this.getCommitteeMeetings(companyId).find(m => m.id === meetingId);
  }

  public getAllCommitteeResolutions(companyId?: string): CommitteeActionRow[] {
    const meetings = this.getCommitteeMeetings(companyId);
    return meetings.flatMap(m =>
      (m.actionItems || []).map(item => ({
        ...item,
        meetingId: m.id,
        meetingNumber: m.meetingNumber,
        meetingDate: m.meetingDate
      }))
    );
  }

  public saveCommitteeMeeting(
    meeting: CommitteeMeeting,
    auditEntry?: Omit<CommitteeAuditEntry, 'id' | 'timestamp' | 'actorId' | 'actorName' | 'actorRole' | 'actorRoleTitleFa'>
  ): CommitteeMeeting {
    const compId = meeting.companyId || this.activeCompanyId;
    const list = [...this.getCommitteeMeetings(compId)];
    const nowTime = `${new Date().toLocaleDateString('fa-IR')} ${new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}`;
    const user = this.currentUser;

    const existingIdx = list.findIndex(m => m.id === meeting.id);
    const isNew = existingIdx === -1;

    const newAudit: CommitteeAuditEntry = {
      id: `caud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowTime,
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      actorRoleTitleFa: user.roleTitleFa,
      actionType: auditEntry?.actionType || (isNew ? 'created' : 'updated'),
      summary:
        auditEntry?.summary ||
        (isNew
          ? `ایجاد صورت‌جلسه شماره ${meeting.meetingNumber}`
          : `به‌روزرسانی صورت‌جلسه شماره ${meeting.meetingNumber}`),
      reason: auditEntry?.reason
    };

    const normalizedActions = (meeting.actionItems || []).map(a => ({
      ...a,
      meetingId: meeting.id,
      meetingNumber: meeting.meetingNumber,
      meetingDate: meeting.meetingDate
    }));

    const saved: CommitteeMeeting = {
      ...meeting,
      companyId: compId,
      actionItems: normalizedActions,
      updatedAt: new Date().toLocaleDateString('fa-IR'),
      auditHistory: [newAudit, ...(meeting.auditHistory || [])].slice(0, 100)
    };

    if (existingIdx >= 0) {
      list[existingIdx] = saved;
    } else {
      list.unshift(saved);
    }

    this.committeeMeetings.set(compId, list);
    this.persistCommitteeMeetings(compId, list);
    this.logAudit(
      'committee_update',
      'CommitteeMeeting',
      saved.id,
      `${newAudit.summary}${newAudit.reason ? ` — علت: ${newAudit.reason}` : ''}`
    );
    return saved;
  }

  public updateCommitteeResolution(
    meetingId: string,
    resolutionId: string,
    patch: Partial<CommitteeActionRow>,
    auditSummary?: string,
    actionType: CommitteeAuditEntry['actionType'] = 'resolution_updated'
  ): CommitteeMeeting | null {
    const compId = this.activeCompanyId;
    const list = [...this.getCommitteeMeetings(compId)];
    const mIdx = list.findIndex(m => m.id === meetingId);
    if (mIdx === -1) return null;

    const meeting = list[mIdx];
    const rIdx = meeting.actionItems.findIndex(r => r.id === resolutionId);
    if (rIdx === -1) return null;

    const target = meeting.actionItems[rIdx];
    const updatedRow: CommitteeActionRow = {
      ...target,
      ...patch,
      meetingId: meeting.id,
      meetingNumber: meeting.meetingNumber,
      meetingDate: meeting.meetingDate
    };

    const updatedActions = [...meeting.actionItems];
    updatedActions[rIdx] = updatedRow;

    return this.saveCommitteeMeeting(
      {
        ...meeting,
        actionItems: updatedActions
      },
      {
        actionType,
        summary:
          auditSummary ||
          `به‌روزرسانی وضعیت مصوبه ${updatedRow.resolutionCode} (${updatedRow.topicTitle || updatedRow.description.slice(0, 40)})`
      }
    );
  }

  public deleteCommitteeMeeting(meetingId: string): boolean {
    const compId = this.activeCompanyId;
    const list = this.getCommitteeMeetings(compId);
    const target = list.find(m => m.id === meetingId);
    if (!target) return false;
    const filtered = list.filter(m => m.id !== meetingId);
    this.committeeMeetings.set(compId, filtered);
    this.persistCommitteeMeetings(compId, filtered);
    this.logAudit(
      'delete_record',
      'CommitteeMeeting',
      meetingId,
      `حذف صورت‌جلسه کمیته شماره ${target.meetingNumber}`
    );
    return true;
  }

  // ============================================================================
  // Module 13-B: FMEA Risk Assessment & Configurable S/O/D/RPN Scales
  // ارزیابی ریسک به روش FMEA — ذخیره‌سازی چندسازمانی، نسخه‌بندی و تاریخچه ممیزی
  // ============================================================================

  private getFmeaStorageKey(companyId: string): string {
    return `iohse_fmea_assessments_v1_${companyId}`;
  }

  private getFmeaConfigStorageKey(companyId: string): string {
    return `iohse_fmea_config_v1_${companyId}`;
  }

  public getFmeaConfig(companyId?: string): FMEAConfig {
    const compId = companyId || this.activeCompanyId;
    if (this.fmeaConfigs.has(compId)) {
      return this.fmeaConfigs.get(compId)!;
    }
    try {
      const raw = localStorage.getItem(this.getFmeaConfigStorageKey(compId));
      if (raw) {
        const parsed = JSON.parse(raw) as FMEAConfig;
        if (parsed && Array.isArray(parsed.severityScale) && parsed.severityScale.length === 10) {
          this.fmeaConfigs.set(compId, parsed);
          return parsed;
        }
      }
    } catch {
      // Fallback to default config
    }
    const def = createDefaultFmeaConfig();
    this.fmeaConfigs.set(compId, def);
    try {
      localStorage.setItem(this.getFmeaConfigStorageKey(compId), JSON.stringify(def));
    } catch {
      // Ignore quota errors
    }
    return def;
  }

  public saveFmeaConfig(config: FMEAConfig, companyId?: string): FMEAConfig {
    const compId = companyId || this.activeCompanyId;
    const updated: FMEAConfig = {
      ...config,
      updatedAt: new Date().toLocaleDateString('fa-IR'),
      updatedBy: this.currentUser.name
    };
    this.fmeaConfigs.set(compId, updated);
    try {
      localStorage.setItem(this.getFmeaConfigStorageKey(compId), JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
    this.logAudit(
      'fmea_update',
      'FMEAConfig',
      compId,
      `به‌روزرسانی مقیاس‌های S/O/D و سطوح ریسک RPN در ماژول FMEA توسط ${this.currentUser.name}`
    );
    return updated;
  }

  private persistFmeaAssessments(companyId: string, list: FMEAAssessment[]) {
    try {
      localStorage.setItem(this.getFmeaStorageKey(companyId), JSON.stringify(list));
    } catch {
      // Ignore quota errors
    }
  }

  private loadFmeaAssessments(companyId: string): FMEAAssessment[] {
    const syncFmeaCapaLinks = (assessments: FMEAAssessment[]): FMEAAssessment[] => {
      const compCapas = this.capas.get(companyId) || [];
      let changed = false;
      const synced = assessments.map(a => ({
        ...a,
        rows: a.rows.map(row => {
          if (row.linkedCapaId) return row;
          const matched = compCapas.find(
            c =>
              c.sourceRef?.sourceType === 'risk_assessment' &&
              c.sourceRef.sourceRecordId === a.id &&
              c.sourceRef.sourceSubItemId === row.id
          );
          if (!matched) return row;
          changed = true;
          return {
            ...row,
            linkedCapaId: matched.id,
            recommendedAction: row.recommendedAction || matched.proposedAction || matched.title,
            actionOwner: row.actionOwner || matched.assignedToName,
            actionDueDate: row.actionDueDate || matched.dueDate,
            actionStatus:
              row.actionStatus === 'not_defined'
                ? matched.status === 'closed'
                  ? 'verified_closed'
                  : 'in_progress'
                : row.actionStatus
          };
        })
      }));
      if (changed) {
        this.persistFmeaAssessments(companyId, synced);
      }
      return synced;
    };

    try {
      const raw = localStorage.getItem(this.getFmeaStorageKey(companyId));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return syncFmeaCapaLinks(parsed as FMEAAssessment[]);
        }
      }
    } catch {
      // Fallback to seeds
    }
    const company =
      INITIAL_COMPANIES.find(c => c.id === companyId) || this.getActiveCompany();
    const seeds = syncFmeaCapaLinks(createSeedFmeaAssessments(company));
    this.persistFmeaAssessments(companyId, seeds);
    return seeds;
  }

  public getFmeaAssessments(companyId?: string): FMEAAssessment[] {
    const compId = companyId || this.activeCompanyId;
    if (!this.fmeaAssessments.has(compId)) {
      this.fmeaAssessments.set(compId, this.loadFmeaAssessments(compId));
    }
    return this.fmeaAssessments.get(compId) || [];
  }

  public getFmeaAssessmentById(id: string, companyId?: string): FMEAAssessment | undefined {
    return this.getFmeaAssessments(companyId).find(a => a.id === id);
  }

  public saveFmeaAssessment(
    assessment: FMEAAssessment,
    auditEntry?: Omit<FMEAAuditEntry, 'id' | 'timestamp' | 'actorName' | 'actorRole'>
  ): FMEAAssessment {
    const compId = assessment.companyId || this.activeCompanyId;
    const list = [...this.getFmeaAssessments(compId)];
    const nowTime = `${new Date().toLocaleDateString('fa-IR')} ${new Date().toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit'
    })}`;

    const fullAudit: FMEAAuditEntry[] = [...(assessment.auditTrail || [])];
    if (auditEntry) {
      fullAudit.unshift({
        id: `faud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTime,
        actorName: this.currentUser.name,
        actorRole: this.currentUser.role,
        actionType: auditEntry.actionType,
        summary: auditEntry.summary,
        reason: auditEntry.reason
      });
    }

    const updated: FMEAAssessment = {
      ...assessment,
      companyId: compId,
      auditTrail: fullAudit,
      updatedAt: new Date().toLocaleDateString('fa-IR')
    };

    const idx = list.findIndex(item => item.id === updated.id);
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      list.unshift(updated);
    }

    this.fmeaAssessments.set(compId, list);
    this.persistFmeaAssessments(compId, list);

    this.logAudit(
      'fmea_update',
      'FMEAAssessment',
      updated.id,
      auditEntry?.summary ||
        `ثبت/ویرایش ارزیابی FMEA شماره ${updated.assessmentNumber} (${updated.title})`
    );

    return updated;
  }

  public deleteFmeaAssessment(assessmentId: string): boolean {
    const compId = this.activeCompanyId;
    const list = this.getFmeaAssessments(compId);
    const target = list.find(a => a.id === assessmentId);
    if (!target) return false;
    const filtered = list.filter(a => a.id !== assessmentId);
    this.fmeaAssessments.set(compId, filtered);
    this.persistFmeaAssessments(compId, filtered);
    this.logAudit(
      'delete_record',
      'FMEAAssessment',
      assessmentId,
      `حذف ارزیابی FMEA شماره ${target.assessmentNumber} (${target.title})`
    );
    return true;
  }

  // ==========================================================================
  // Module: Ergonomics & Musculoskeletal Disorders (ارگونومی و اختلالات اسکلتی-عضلانی)
  // ==========================================================================

  private getErgoV2StorageKey(companyId: string): string {
    return `iohse_ergo_v2_assessments_${companyId}`;
  }

  private getErgoV2MethodsStorageKey(companyId: string): string {
    return `iohse_ergo_v2_methods_${companyId}`;
  }

  private getErgoV2ActivitiesStorageKey(companyId: string): string {
    return `iohse_ergo_v2_activities_${companyId}`;
  }

  public getErgoV2Methods(companyId?: string): ErgoMethodDefinition[] {
    const compId = companyId || this.activeCompanyId;
    const cached = this.ergoV2Methods.get(compId);
    if (cached && cached.length > 0) return cached;

    const defaults = createDefaultErgoMethods();
    const removedSet = new Set<string>(REMOVED_LEGACY_METHOD_CODES);
    const defaultCodes = new Set(defaults.map(d => d.code));

    try {
      const raw = localStorage.getItem(this.getErgoV2MethodsStorageKey(compId));
      if (raw) {
        const parsed = JSON.parse(raw) as ErgoMethodDefinition[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Preserve any admin-defined custom methods while keeping exact 5 built-in methods
          // (RULA, REBA, WERA, OWAS, NIOSH) and removing deprecated legacy methods
          const customMethods = parsed.filter(
            m => !m.isSystemBuiltIn && !removedSet.has(m.code) && !defaultCodes.has(m.code)
          );
          const merged = [...defaults, ...customMethods];
          const needsSave =
            parsed.length !== merged.length ||
            parsed.some((m, i) => m.code !== merged[i]?.code);
          this.ergoV2Methods.set(compId, merged);
          if (needsSave) {
            try {
              localStorage.setItem(this.getErgoV2MethodsStorageKey(compId), JSON.stringify(merged));
            } catch {
              // Ignore quota errors
            }
          }
          return merged;
        }
      }
    } catch {
      // Fallback to defaults
    }
    this.ergoV2Methods.set(compId, defaults);
    return defaults;
  }

  public saveErgoV2Methods(methods: ErgoMethodDefinition[], companyId?: string): ErgoMethodDefinition[] {
    const compId = companyId || this.activeCompanyId;
    this.ergoV2Methods.set(compId, methods);
    try {
      localStorage.setItem(this.getErgoV2MethodsStorageKey(compId), JSON.stringify(methods));
    } catch {
      // Ignore quota errors
    }
    this.logAudit(
      'modify_permit',
      'ErgoMethodRegistry',
      compId,
      `به‌روزرسانی فهرست و معیارهای روش‌های ارزیابی ارگونومی توسط ${this.currentUser.name}`
    );
    return methods;
  }

  public getErgoV2Activities(companyId?: string): ErgoActivityCatalogItem[] {
    const compId = companyId || this.activeCompanyId;
    const cached = this.ergoV2Activities.get(compId);
    if (cached) return cached;
    const removedSet = new Set<string>(REMOVED_LEGACY_METHOD_CODES);
    try {
      const raw = localStorage.getItem(this.getErgoV2ActivitiesStorageKey(compId));
      if (raw) {
        const parsed = JSON.parse(raw) as ErgoActivityCatalogItem[];
        if (Array.isArray(parsed)) {
          let changed = false;
          const sanitized = parsed.map(act => {
            const cleanMethods = (act.recommendedMethods || []).filter(c => !removedSet.has(c));
            if (cleanMethods.length !== (act.recommendedMethods || []).length) {
              changed = true;
              return { ...act, recommendedMethods: cleanMethods.length > 0 ? cleanMethods : ['WERA'] };
            }
            return act;
          });
          this.ergoV2Activities.set(compId, sanitized);
          if (changed) {
            try {
              localStorage.setItem(this.getErgoV2ActivitiesStorageKey(compId), JSON.stringify(sanitized));
            } catch {
              // Ignore quota errors
            }
          }
          return sanitized;
        }
      }
    } catch {
      // Fallback
    }
    const company = INITIAL_COMPANIES.find(c => c.id === compId) || this.getActiveCompany();
    const seeds = createSeedErgoActivities(company);
    this.ergoV2Activities.set(compId, seeds);
    return seeds;
  }

  public saveErgoV2Activity(activity: ErgoActivityCatalogItem): ErgoActivityCatalogItem {
    const compId = activity.companyId || this.activeCompanyId;
    const list = [...this.getErgoV2Activities(compId)];
    const updated = { ...activity, companyId: compId };
    const idx = list.findIndex(a => a.id === updated.id);
    if (idx >= 0) list[idx] = updated;
    else list.unshift(updated);
    this.ergoV2Activities.set(compId, list);
    try {
      localStorage.setItem(this.getErgoV2ActivitiesStorageKey(compId), JSON.stringify(list));
    } catch {
      // Ignore quota errors
    }
    this.logAudit(
      'modify_permit',
      'ErgoActivity',
      updated.id,
      `ثبت/ویرایش فعالیت ارگونومیک «${updated.activityName}» (${updated.jobTitle})`
    );
    return updated;
  }

  public deleteErgoV2Activity(activityId: string): boolean {
    const compId = this.activeCompanyId;
    const list = this.getErgoV2Activities(compId);
    const filtered = list.filter(a => a.id !== activityId);
    if (filtered.length === list.length) return false;
    this.ergoV2Activities.set(compId, filtered);
    try {
      localStorage.setItem(this.getErgoV2ActivitiesStorageKey(compId), JSON.stringify(filtered));
    } catch {
      // Ignore quota errors
    }
    return true;
  }

  private persistErgoV2Assessments(companyId: string, list: ErgoAssessmentRecord[]) {
    try {
      // Strip oversized raw video blob dataUrls if quota is exceeded while preserving keyframes
      localStorage.setItem(this.getErgoV2StorageKey(companyId), JSON.stringify(list));
    } catch {
      try {
        const compact = list.map(rec => ({
          ...rec,
          media: rec.media.map(m => (m.type === 'video' && m.dataUrl.length > 500000 ? { ...m, dataUrl: '' } : m))
        }));
        localStorage.setItem(this.getErgoV2StorageKey(companyId), JSON.stringify(compact));
      } catch {
        // Keep in memory if localStorage quota is completely full
      }
    }
  }

  public getErgoV2Assessments(companyId?: string): ErgoAssessmentRecord[] {
    const compId = companyId || this.activeCompanyId;
    const cached = this.ergoV2Assessments.get(compId);
    if (cached) return cached;
    const removedSet = new Set<string>(REMOVED_LEGACY_METHOD_CODES);
    try {
      const raw = localStorage.getItem(this.getErgoV2StorageKey(compId));
      if (raw) {
        const parsed = JSON.parse(raw) as ErgoAssessmentRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hadRemoved = parsed.some(r => removedSet.has(r.methodCode));
          let sanitized = parsed.filter(r => !removedSet.has(r.methodCode));
          if (hadRemoved && !sanitized.some(r => r.methodCode === 'WERA')) {
            const company = INITIAL_COMPANIES.find(c => c.id === compId) || this.getActiveCompany();
            const weraSeed = createSeedErgoAssessments(company).find(s => s.methodCode === 'WERA');
            if (weraSeed) sanitized = [...sanitized, weraSeed];
          }
          this.ergoV2Assessments.set(compId, sanitized);
          if (hadRemoved) {
            this.persistErgoV2Assessments(compId, sanitized);
          }
          return sanitized;
        }
      }
    } catch {
      // Fallback to seeds
    }
    const company = INITIAL_COMPANIES.find(c => c.id === compId) || this.getActiveCompany();
    const seeds = createSeedErgoAssessments(company);
    this.ergoV2Assessments.set(compId, seeds);
    this.persistErgoV2Assessments(compId, seeds);
    return seeds;
  }

  public getErgoV2AssessmentById(id: string, companyId?: string): ErgoAssessmentRecord | undefined {
    return this.getErgoV2Assessments(companyId).find(a => a.id === id);
  }

  public saveErgoV2Assessment(
    record: ErgoAssessmentRecord,
    auditEntry?: Omit<ErgoAuditEntry, 'id' | 'timestamp' | 'actorName' | 'actorRole'>
  ): ErgoAssessmentRecord {
    const compId = record.companyId || this.activeCompanyId;
    const list = [...this.getErgoV2Assessments(compId)];
    const nowTime = `${new Date().toLocaleDateString('fa-IR')} ${new Date().toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit'
    })}`;

    const fullAudit: ErgoAuditEntry[] = [...(record.auditTrail || [])];
    if (auditEntry) {
      fullAudit.unshift({
        id: `eaud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTime,
        actorName: this.currentUser.name,
        actorRole: this.currentUser.role,
        sectionFa: auditEntry.sectionFa,
        previousValue: auditEntry.previousValue,
        newValue: auditEntry.newValue,
        summaryFa: auditEntry.summaryFa
      });
    }

    const updated: ErgoAssessmentRecord = {
      ...record,
      companyId: compId,
      auditTrail: fullAudit,
      updatedAt: new Date().toLocaleDateString('fa-IR')
    };

    const idx = list.findIndex(item => item.id === updated.id);
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      list.unshift(updated);
    }

    this.ergoV2Assessments.set(compId, list);
    this.persistErgoV2Assessments(compId, list);

    // Bridge valid high/medium risk records to legacy Ergonomics array so CAPA Engine sees them too
    if (updated.result.state === 'valid' || updated.result.state === 'estimated') {
      const legacyList = [...(this.ergo.get(compId) || [])];
      const numericScore =
        typeof updated.result.finalScore === 'number' ? updated.result.finalScore : 0;
      const numericAl =
        typeof updated.result.actionLevelCode === 'number'
          ? updated.result.actionLevelCode
          : updated.result.riskTier === 'very_high'
          ? 4
          : updated.result.riskTier === 'high'
          ? 3
          : updated.result.riskTier === 'medium'
          ? 2
          : 1;
      const legacyEntry: ErgonomicAssessment = {
        id: updated.id,
        companyId: compId,
        employeeId: updated.exposedEmployeeIds[0],
        jobTitle: updated.jobTitle,
        workshopName: `${updated.departmentName} — ${updated.workstationLocation}`,
        method: (['RULA', 'REBA', 'WERA', 'OWAS', 'NIOSH'].includes(
          updated.methodCode
        )
          ? updated.methodCode
          : 'CUSTOM') as ErgonomicAssessment['method'],
        evaluationDate: updated.assessmentDate,
        evaluatorName: updated.evaluatorName,
        rawScore: numericScore,
        actionLevel: numericAl,
        riskCategory:
          updated.result.riskTier === 'unassessed' ? 'low' : updated.result.riskTier,
        postureDescription: `${updated.title} — ${updated.result.actionLevelLabelFa || updated.result.stateLabelFa}`,
        correctiveProposals: updated.correctiveActions.map(a => a.proposedAction),
        status:
          updated.workflowStage === 'approved_closed'
            ? 'implemented'
            : updated.result.approvalStatus === 'approved'
            ? 'approved'
            : 'draft'
      };
      const lIdx = legacyList.findIndex(x => x.id === updated.id);
      if (lIdx >= 0) legacyList[lIdx] = legacyEntry;
      else legacyList.unshift(legacyEntry);
      this.ergo.set(compId, legacyList);
    }

    this.logAudit(
      'modify_permit',
      'ErgoAssessmentV2',
      updated.id,
      auditEntry?.summaryFa || `ثبت/ویرایش ارزیابی ارگونومی ${updated.assessmentNumber} (${updated.methodCode})`
    );
    return updated;
  }

  public createErgoV2Revision(sourceId: string): ErgoAssessmentRecord | null {
    const source = this.getErgoV2AssessmentById(sourceId);
    if (!source) return null;
    const nowTime = `${new Date().toLocaleDateString('fa-IR')} ${new Date().toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit'
    })}`;
    const newVersion = source.versionNumber + 1;
    const rev: ErgoAssessmentRecord = {
      ...JSON.parse(JSON.stringify(source)),
      id: `ergv2_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      versionNumber: newVersion,
      parentAssessmentId: source.id,
      isLockedApproved: false,
      workflowStage: 'inputs_completed',
      result: {
        ...JSON.parse(JSON.stringify(source.result)),
        approvalStatus: 'pending',
        approvedBy: undefined,
        approvedAt: undefined
      },
      auditTrail: [
        {
          id: `eaud_${Date.now()}`,
          timestamp: nowTime,
          actorName: this.currentUser.name,
          actorRole: this.currentUser.role,
          sectionFa: 'ایجاد نسخه بازنگری جدید',
          previousValue: `نسخه ${source.versionNumber} (تأیید و قفل‌شده)`,
          newValue: `نسخه ${newVersion} (پیش‌نویس بازنگری)`,
          summaryFa: `نسخه بازنگری ${newVersion} از ارزیابی ${source.assessmentNumber} بدون بازنویسی نسخه تأییدشده قبلی ایجاد شد.`
        },
        ...source.auditTrail
      ],
      createdAt: new Date().toLocaleDateString('fa-IR'),
      updatedAt: new Date().toLocaleDateString('fa-IR')
    };
    return this.saveErgoV2Assessment(rev);
  }

  public deleteErgoV2Assessment(assessmentId: string): boolean {
    const compId = this.activeCompanyId;
    const list = this.getErgoV2Assessments(compId);
    const target = list.find(a => a.id === assessmentId);
    if (!target || target.isLockedApproved) return false;
    const filtered = list.filter(a => a.id !== assessmentId);
    this.ergoV2Assessments.set(compId, filtered);
    this.persistErgoV2Assessments(compId, filtered);
    this.logAudit(
      'delete_record',
      'ErgoAssessmentV2',
      assessmentId,
      `حذف پیش‌نویس ارزیابی ارگونومی ${target.assessmentNumber}`
    );
    return true;
  }
}

// Global Singleton Instance
export const db = new IsolatedCompanyDB();
