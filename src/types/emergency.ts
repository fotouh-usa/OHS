// ============================================================================
// MOD-EMG: Comprehensive Emergency Response, Crisis Management, ICS,
// Recovery Engine & Cyclical Drill Management Types
// ============================================================================

export type EmergencyLevelCode = 'level_1_local' | 'level_2_site' | 'level_3_catastrophic';

export type ScenarioCategory =
  | 'natural'
  | 'fire_explosion'
  | 'chemical_hazmat'
  | 'industrial_process'
  | 'utility_outage'
  | 'security_medical';

export interface EmergencyScenarioRecord {
  id: string;
  code: string;
  title: string;
  category: ScenarioCategory;
  severity: number; // 1-5
  probability: number; // 1-5
  emergencyLevel: EmergencyLevelCode;
  affectedUnit: string;
  initialEquipment: string[];
  evacuationRoutes: string;
  assemblyPoints: string[];
  status: 'active' | 'drilled' | 'under_review';
  lastReviewedDate: string;
  responseSummary: string;
}

export interface CrisisCommitteeMember {
  id: string;
  roleTitle: string;
  fullName: string;
  department: string;
  primaryPhone24h: string;
  backupPersonName: string;
  backupPhone24h: string;
  committeeTier: 'strategic_ecc' | 'tactical_ics';
  radioCallSign?: string;
}

export interface EmergencyContactEntry {
  id: string;
  name: string;
  contactType: 'internal' | 'external';
  serviceRole: string;
  phone24h: string;
  radioChannel?: string;
  estimatedResponseMin?: number;
  notes?: string;
}

export interface EmergencyResourceItem {
  id: string;
  name: string;
  category: 'firefighting' | 'medical' | 'hazmat_ppe' | 'communication' | 'utility_backup';
  location: string;
  quantityAvailable: number;
  quantityRequired: number;
  unitLabel: string;
  condition: 'operational' | 'needs_service' | 'depleted';
  lastInspectionDate: string;
}

export interface MusterHeadcountForm {
  id: string;
  eventTitle: string;
  date: string;
  time: string;
  assemblyPoint: string;
  unitName: string;
  totalExpected: number;
  accountedCount: number;
  injuredCount: number;
  missingNames: string[];
  musterLeadName: string;
  status: 'in_progress' | 'completed' | 'discrepancy_alert';
  notes: string;
}

export interface ECCConfiguration {
  primaryLocation: string;
  backupLocation: string;
  primaryRadioChannel: string;
  backupRadioChannel: string;
  eccStatus: 'standby' | 'activated';
  readinessChecklist: {
    id: string;
    label: string;
    ready: boolean;
  }[];
}

// ============================================================================
// Pillar 2: Incident Command System (ICS) & Tactical/Strategic Separation
// ============================================================================

export type ICSMilestoneType =
  | 'initial_alert'
  | 'ecc_activation'
  | 'team_dispatch'
  | 'external_aid_request'
  | 'initial_control'
  | 'command_transfer'
  | 'all_clear_ended'
  | 'field_update';

export interface ICSTimelineEntry {
  id: string;
  timestamp: string;
  milestoneType: ICSMilestoneType;
  title: string;
  recordedBy: string;
  details: string;
}

export interface ICSRoleAssignment {
  roleKey: string;
  roleTitleFa: string;
  roleTitleEn: string;
  staffGroup: 'command_staff' | 'general_staff';
  assignedPerson: string;
  phone: string;
  status: 'assigned' | 'standby' | 'on_scene';
  currentDirective: string;
}

export interface CommandTransferEntry {
  id: string;
  timestamp: string;
  fromCommander: string;
  toCommander: string;
  reason: string;
  briefingCompleted: boolean;
  activeUnitsSummary: string;
}

export interface StagingResourceEntry {
  id: string;
  unitOrTeamName: string;
  resourceType: 'fire_team' | 'rescue' | 'medical' | 'hazmat' | 'equipment' | 'external_agency';
  personnelCount: number;
  arrivalTime: string;
  status: 'staged_ready' | 'deployed' | 'released';
  assignedSector: string;
}

export interface ICSIncidentRecord {
  id: string;
  code: string;
  title: string;
  scenarioId?: string;
  incidentType: string;
  location: string;
  reportedBy: string;
  reportedAt: string;
  emergencyLevel: EmergencyLevelCode;
  status: 'active_response' | 'contained' | 'emergency_ended' | 'in_recovery' | 'closed';
  // Tactical On-Scene Command
  incidentCommander: string;
  incidentCommanderPhone: string;
  commandPostLocation: string;
  stagingAreaLocation: string;
  stagingManager: string;
  // Corporate Strategic Management (ECC)
  strategicCrisisDirector: string;
  eccActivated: boolean;
  strategicDirectives: string[];
  // Command Staff & General Staff
  icsRoles: ICSRoleAssignment[];
  // Logs
  timelineLog: ICSTimelineEntry[];
  commandTransferLog: CommandTransferEntry[];
  stagingResources: StagingResourceEntry[];
  // End-of-Emergency Declaration (Gate to Recovery Engine)
  emergencyEndedConfirmedByIC: boolean;
  emergencyEndedAt?: string;
  emergencyEndedNote?: string;
}

// ============================================================================
// Pillar 3: Readiness Assessment, Weighted Decision Matrix & RACI
// ============================================================================

export interface CapabilityAssessmentItem {
  id: string;
  domain: 'personnel' | 'procedures' | 'communications' | 'medical' | 'fire_hazmat';
  criterion: string;
  score: number; // 1-5
  targetScore: number; // 1-5
  gapSummary: string;
  owner: string;
}

export interface EquipmentCompatibilityCheck {
  id: string;
  systemType: 'water_supply' | 'backup_power' | 'ppe_scba' | 'foam_agents' | 'gas_detection' | 'comms_radio';
  itemName: string;
  specRequirement: string;
  status: 'compatible' | 'partial_gap' | 'incompatible';
  lastVerifiedDate: string;
  notes: string;
}

export interface WeightedDecisionCriterion {
  id: string;
  criterionName: string;
  weight: number; // 1-5
  offensiveScore: number; // 1-5 (راهبرد تهاجمی / کنترل مستقیم)
  defensiveScore: number; // 1-5 (راهبرد دفاعی / مهار گسترش)
  evacuationScore: number; // 1-5 (تخلیه کامل و ایزولاسیون)
  rationale: string;
}

export type RACICode = 'R' | 'A' | 'C' | 'I';

export interface RACIMatrixRow {
  id: string;
  phase: 'preparedness' | 'response' | 'recovery';
  activity: string;
  incidentCommander: RACICode;
  eccDirector: RACICode;
  hseSafetyOfficer: RACICode;
  operationsChief: RACICode;
  securityLead: RACICode;
  hrMedicalLead: RACICode;
}

// ============================================================================
// Pillar 4: Recovery Engine (بازیابی و بازگشت به شرایط عادی)
// ============================================================================

export interface EvidenceChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  verifiedBy: string;
  verifiedAt?: string;
}

export interface AuthorizedSceneEntry {
  id: string;
  personName: string;
  unit: string;
  purpose: string;
  hseApprovedBy: string;
  entryTime: string;
  exitTime?: string;
  ppeVerified: boolean;
}

export interface PostIncidentHazardLog {
  id: string;
  hazardCategory: 'trapped_gas' | 'unstable_structure' | 'suspended_equipment' | 'residual_energy' | 'chemical_residue';
  location: string;
  measuredReading: string;
  safeLimit: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  status: 'active_hazard' | 'monitoring' | 'controlled';
  monitoredBy: string;
  timestamp: string;
  controlAction: string;
}

export interface MultiUnitDamageItem {
  id: string;
  unitName: string;
  discipline: 'mechanical' | 'electrical' | 'instrumentation' | 'civil_structural' | 'process' | 'environmental';
  assetName: string;
  severity: 'minor' | 'moderate' | 'severe' | 'total_loss';
  estimatedRepairDays: number;
  estimatedCostMillionToman: number;
  repairStatus: 'assessed' | 'in_repair' | 'restored';
  assessorName: string;
  notes: string;
}

export interface CriticalSafetySystemCheck {
  id: string;
  systemCode: 'ESD' | 'DELUGE' | 'SPRINKLER' | 'INTERLOCKS' | 'FIRE_PUMP' | 'GAS_DETECTORS' | 'EMERGENCY_POWER';
  systemNameFa: string;
  area: string;
  status: 'operational' | 'impaired' | 'under_test';
  inspectedBy: string;
  lastTestDate: string;
  notes: string;
}

export interface PSSRChecklistItem {
  id: string;
  category: string;
  requirement: string;
  mandatoryBeforeStartup: boolean;
  result: 'pass' | 'fail' | 'na';
  verifierName: string;
  remarks: string;
}

export interface AffectedPersonnelSupport {
  id: string;
  personName: string;
  unit: string;
  impactType: 'physical_injury' | 'gas_smoke_exposure' | 'psychological_stress' | 'near_miss_witness';
  medicalStatus: 'pending' | 'under_treatment' | 'cleared';
  psychologicalSupportStatus: 'scheduled' | 'ongoing' | 'completed' | 'not_required';
  supportPackage: string;
  caseCoordinator: string;
}

export interface RecoveryRootCauseItem {
  id: string;
  causeStatement: string;
  category: 'technical' | 'procedural' | 'human_organizational' | 'external';
  recommendedCapaTitle: string;
  assignedOwner: string;
  dueDate: string;
  linkedCapaId?: string;
  linkedCapaCode?: string;
}

export interface RecoveryCaseRecord {
  id: string;
  incidentId: string;
  incidentCode: string;
  incidentTitle: string;
  // Gate 1 & Gate 2
  icDeclaredEnd: boolean;
  icDeclaredEndAt?: string;
  icName: string;
  managerActivatedRecovery: boolean;
  activatedAt?: string;
  emergencyManagerName: string;
  recoveryTeamLead: string;
  recoveryTeamMembers: string[];
  // Security & Evidence
  perimeterSecuredBySecurity: boolean;
  perimeterDescription: string;
  evidenceChecklist: EvidenceChecklistItem[];
  authorizedEntryLog: AuthorizedSceneEntry[];
  // Secondary Hazards
  secondaryHazards: PostIncidentHazardLog[];
  // Multi-Unit Damage & Repairs
  damageAssessments: MultiUnitDamageItem[];
  // Critical Lines & Safety Systems
  safetySystemsChecks: CriticalSafetySystemCheck[];
  // PSSR
  pssrItems: PSSRChecklistItem[];
  pssrApprovedForStartup: boolean;
  pssrApprovedBy?: string;
  pssrApprovedAt?: string;
  // HR & Psychological Support
  affectedPersonnel: AffectedPersonnelSupport[];
  // RCA & CAPA
  rcaSummary: string;
  rootCauses: RecoveryRootCauseItem[];
}

// ============================================================================
// Pillar 5: Drill & Exercise Engine (مانورهای رومیزی ۳ماهه، محلی ۶ماهه، جامع ۱۲ماهه)
// ============================================================================

export type DrillTypeCode = 'tabletop' | 'functional' | 'full_scale';

export interface DrillAARActionItem {
  id: string;
  title: string;
  owner: string;
  dueDate: string;
  priority: 'medium' | 'high' | 'critical';
  linkedCapaId?: string;
  linkedCapaCode?: string;
}

export interface DrillAfterActionReport {
  executedDate: string;
  actualDurationMin: number;
  evacuationTimeMin: number;
  participantCount: number;
  icsActivated: boolean;
  eccActivated: boolean;
  recoveryPhaseTested: boolean;
  overallScorePct: number;
  strengths: string[];
  weakPoints: string[];
  correctiveActions: DrillAARActionItem[];
  evaluatorName: string;
  approved: boolean;
}

export interface DrillScheduleRecord {
  id: string;
  code: string;
  title: string;
  drillType: DrillTypeCode;
  intervalMonths: 3 | 6 | 12;
  scenarioId?: string;
  scenarioTitle: string;
  targetUnits: string[];
  focusSubsystem?: string; // e.g. ESD, Fire Pumps, SCBA, Unit Evacuation
  scheduledDate: string;
  nextDueDate: string;
  lastExecutedDate?: string;
  status: 'scheduled' | 'due_soon' | 'overdue' | 'completed';
  coordinatorName: string;
  objectives: string[];
  aar?: DrillAfterActionReport;
}

// ============================================================================
// Complete Persisted Module State Container
// ============================================================================

export interface EmergencyCrisisModuleState {
  version: '4.0';
  scenarios: EmergencyScenarioRecord[];
  crisisCommittee: CrisisCommitteeMember[];
  contactDirectory: EmergencyContactEntry[];
  resources: EmergencyResourceItem[];
  musterForms: MusterHeadcountForm[];
  eccConfig: ECCConfiguration;
  icsIncidents: ICSIncidentRecord[];
  capabilityItems: CapabilityAssessmentItem[];
  equipmentCompatibility: EquipmentCompatibilityCheck[];
  decisionCriteria: WeightedDecisionCriterion[];
  raciMatrix: RACIMatrixRow[];
  recoveryCases: RecoveryCaseRecord[];
  drills: DrillScheduleRecord[];
}
