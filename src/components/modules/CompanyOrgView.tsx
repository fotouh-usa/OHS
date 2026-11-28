// ============================================================================
// MOD-ORG: Company & Organizational Structure Management
// شرکت و ساختار سازمانی: سایت‌ها، واحدها، نقشه‌های ۲بعدی، نوبت‌های کاری (+ پیشنهاد)، سمت‌ها و تجهیزات بارکددار
// ============================================================================

import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Barcode,
  Briefcase,
  Building,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  Layers,
  Map as MapIcon,
  MapPin,
  Navigation,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X
} from 'lucide-react';
import { db } from '../../services/storage';
import { SmartNumberInput } from '../common/SmartNumberInput';
import {
  SHIFT_SUGGESTION_TEMPLATES,
  ShiftSuggestionTemplate
} from '../../data/orgStructureSeeds';
import {
  CompanyMap2D,
  Department,
  JobPosition,
  MapPinCategory,
  MapPinPlacement,
  MapScopeType,
  SafetyEquipment,
  ShiftPatternType,
  Site,
  WorkShiftPattern
} from '../../types';
import { toPersianDigits } from '../../utils/persianDate';
import { EquipmentBarcodeCard } from '../common/EquipmentBarcodeCard';
import {
  MAP_SYMBOL_META,
  MapSymbolPin,
  mapEquipmentTypeToPinCategory,
  mapHazardTypeToPinCategory
} from '../common/MapSymbolBadge';

interface CompanyOrgViewProps {
  onNavigate?: (moduleKey: string) => void;
}

type OrgTab = 'sites_units' | 'maps_2d' | 'shifts' | 'positions' | 'equipment_barcodes';

const EQUIPMENT_TYPE_OPTIONS: { value: SafetyEquipment['type']; label: string }[] = [
  { value: 'industrial_machine', label: 'ماشین‌آلات و خطوط تولید صنعتی' },
  { value: 'crane', label: 'جرثقیل سقفی و بالابر صنعتی' },
  { value: 'fire_extinguisher', label: 'کپسول و تجهیزات اطفای حریق' },
  { value: 'electrical_panel', label: 'تابلو برق و پست فشار متوسط/ضعیف' },
  { value: 'boiler', label: 'دیگ بخار و مخزن تحت فشار' },
  { value: 'forklift', label: 'لیفتراک و تجهیزات حمل بار' },
  { value: 'earthing_well', label: 'چاه ارت و صاعقه‌گیر' },
  { value: 'emergency_shower', label: 'دوش و چشم‌شوی اضطراری' },
  { value: 'first_aid_box', label: 'جعبه کمک‌های اولیه' }
];

export const CompanyOrgView: React.FC<CompanyOrgViewProps> = ({ onNavigate }) => {
  const activeCompany = db.getActiveCompany();
  const [activeTab, setActiveTab] = useState<OrgTab>('sites_units');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Core Lists backed by IsolatedCompanyDB
  const [sites, setSites] = useState<Site[]>(db.getSites());
  const [departments, setDepartments] = useState<Department[]>(db.getDepartments());
  const [maps2D, setMaps2D] = useState<CompanyMap2D[]>(db.getCompanyMaps2D());
  const [shifts, setShifts] = useState<WorkShiftPattern[]>(db.getWorkShifts());
  const [positions, setPositions] = useState<JobPosition[]>(db.getJobPositions());
  const [equipmentList, setEquipmentList] = useState<SafetyEquipment[]>(db.getEquipment());
  const hazardsList = db.getHazards();

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const refreshAll = () => {
    setSites([...db.getSites()]);
    setDepartments([...db.getDepartments()]);
    setMaps2D([...db.getCompanyMaps2D()]);
    setShifts([...db.getWorkShifts()]);
    setPositions([...db.getJobPositions()]);
    setEquipmentList([...db.getEquipment()]);
  };

  // ============================================================================
  // 1. SITES & DEPARTMENTS STATE
  // ============================================================================
  const [showSiteForm, setShowSiteForm] = useState(false);
  const [editingSiteId, setEditingSiteId] = useState<string | null>(null);
  const [siteName, setSiteName] = useState('');
  const [siteCode, setSiteCode] = useState('');
  const [siteType, setSiteType] = useState('تولیدی و صنعتی');
  const [siteArea, setSiteArea] = useState('15000');
  const [siteAddress, setSiteAddress] = useState('');
  const [siteDesc, setSiteDesc] = useState('');

  const [showDeptForm, setShowDeptForm] = useState(false);
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [deptSiteId, setDeptSiteId] = useState(sites[0]?.id || '');
  const [deptManager, setDeptManager] = useState('');
  const [deptRisk, setDeptRisk] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [deptEmployees, setDeptEmployees] = useState('45');
  const [deptDesc, setDeptDesc] = useState('');

  const openNewSite = () => {
    setEditingSiteId(null);
    setSiteName('');
    setSiteCode(`SITE-${String(sites.length + 1).padStart(2, '0')}`);
    setSiteType('تولیدی و عملیاتی');
    setSiteArea('12000');
    setSiteAddress('');
    setSiteDesc('');
    setShowSiteForm(true);
  };

  const openEditSite = (s: Site) => {
    setEditingSiteId(s.id);
    setSiteName(s.name);
    setSiteCode(s.code);
    setSiteType(s.siteType || '');
    setSiteArea(String(s.areaSqm || 0));
    setSiteAddress(s.address);
    setSiteDesc(s.description || '');
    setShowSiteForm(true);
  };

  const handleSaveSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteName.trim() || !siteCode.trim()) return;
    if (editingSiteId) {
      db.updateSite(editingSiteId, {
        name: siteName.trim(),
        code: siteCode.trim(),
        siteType: siteType.trim(),
        areaSqm: Number(siteArea) || 0,
        address: siteAddress.trim(),
        description: siteDesc.trim()
      });
      showToast(`مشخصات سایت «${siteName}» بروزرسانی شد.`);
    } else {
      db.addSite({
        name: siteName.trim(),
        code: siteCode.trim(),
        siteType: siteType.trim(),
        areaSqm: Number(siteArea) || 0,
        address: siteAddress.trim(),
        description: siteDesc.trim()
      });
      showToast(`سایت جدید «${siteName}» به ساختار شرکت اضافه شد.`);
    }
    refreshAll();
    setShowSiteForm(false);
  };

  const openNewDept = () => {
    setEditingDeptId(null);
    setDeptName('');
    setDeptCode(`UNIT-${String(departments.length + 1).padStart(2, '0')}`);
    setDeptSiteId(sites[0]?.id || '');
    setDeptManager('');
    setDeptRisk('medium');
    setDeptEmployees('30');
    setDeptDesc('');
    setShowDeptForm(true);
  };

  const openEditDept = (d: Department) => {
    setEditingDeptId(d.id);
    setDeptName(d.name);
    setDeptCode(d.code);
    setDeptSiteId(d.siteId);
    setDeptManager(d.managerName);
    setDeptRisk(d.riskLevel || 'medium');
    setDeptEmployees(String(d.employeeCount || 0));
    setDeptDesc(d.description || '');
    setShowDeptForm(true);
  };

  const handleSaveDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName.trim() || !deptCode.trim()) return;
    const siteObj = sites.find(s => s.id === deptSiteId);
    if (editingDeptId) {
      db.updateDepartment(editingDeptId, {
        name: deptName.trim(),
        code: deptCode.trim(),
        siteId: deptSiteId,
        siteName: siteObj?.name || '',
        managerName: deptManager.trim(),
        riskLevel: deptRisk,
        employeeCount: Number(deptEmployees) || 0,
        description: deptDesc.trim()
      });
      showToast(`اطلاعات واحد «${deptName}» ویرایش شد.`);
    } else {
      db.addDepartment({
        name: deptName.trim(),
        code: deptCode.trim(),
        siteId: deptSiteId,
        siteName: siteObj?.name || '',
        managerName: deptManager.trim() || 'تعیین‌نشده',
        riskLevel: deptRisk,
        employeeCount: Number(deptEmployees) || 0,
        description: deptDesc.trim()
      });
      showToast(`واحد جدید «${deptName}» در ساختار سازمانی ثبت شد.`);
    }
    refreshAll();
    setShowDeptForm(false);
  };

  // ============================================================================
  // 2. 2D MAPS & PIN PLACEMENT STATE (Shared directly with GISMapView)
  // ============================================================================
  const [selectedMapId, setSelectedMapId] = useState<string>(maps2D[0]?.id || '');
  const [mapPins, setMapPins] = useState<MapPinPlacement[]>(
    maps2D[0] ? db.getMapPins(maps2D[0].id) : []
  );
  const [showAddMapForm, setShowAddMapForm] = useState(false);
  const [mapTitle, setMapTitle] = useState('');
  const [mapScopeType, setMapScopeType] = useState<MapScopeType>('site');
  const [mapScopeName, setMapScopeName] = useState('');
  const [mapDimensions, setMapDimensions] = useState('۱۲۰ × ۸۰ متر');
  const [mapTheme, setMapTheme] = useState<'industrial_grid' | 'dark_cad' | 'clean_floorplan'>('dark_cad');
  const [mapImageDataUrl, setMapImageDataUrl] = useState<string>('');
  const [mapDesc, setMapDesc] = useState('');
  const mapFileInputRef = useRef<HTMLInputElement | null>(null);

  // Interactive click-to-place pin on 2D map
  const [placingMode, setPlacingMode] = useState(false);
  const [pinTargetType, setPinTargetType] = useState<'equipment' | 'hazard' | 'safety_point'>('equipment');
  const [pinRefId, setPinRefId] = useState<string>(equipmentList[0]?.id || '');
  const [pinCustomLabel, setPinCustomLabel] = useState('');
  const [pinCategory, setPinCategory] = useState<MapPinPlacement['category']>('machinery');

  const activeMap = maps2D.find(m => m.id === selectedMapId) || maps2D[0] || null;
  const activeMapPins = activeMap ? db.getMapPins(activeMap.id) : [];

  const handleSelectMap = (id: string) => {
    setSelectedMapId(id);
    setMapPins(db.getMapPins(id));
  };

  const handleMapImageUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = ev => {
      const result = ev.target?.result as string;
      if (result) setMapImageDataUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMap2D = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mapTitle.trim()) return;
    const created = db.addCompanyMap2D({
      title: mapTitle.trim(),
      scopeType: mapScopeType,
      scopeNameFa: mapScopeName.trim() || (mapScopeType === 'site' ? sites[0]?.name || 'سایت شرکت' : departments[0]?.name || 'واحد شرکت'),
      dimensionsLabel: mapDimensions.trim(),
      blueprintTheme: mapTheme,
      imageDataUrl: mapImageDataUrl || undefined,
      description: mapDesc.trim()
    });
    refreshAll();
    setSelectedMapId(created.id);
    setMapPins([]);
    setShowAddMapForm(false);
    setMapTitle('');
    setMapImageDataUrl('');
    setMapDesc('');
    showToast(`نقشه دو‌بعدی «${created.title}» ثبت شد و هم‌اکنون در ماژول نقشه ۲بعدی و GIS قابل استفاده است.`);
  };

  const handleMapCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!placingMode || !activeMap) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const y = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));

    let label = pinCustomLabel.trim();
    let details = '';
    let workshop = activeMap.scopeNameFa;
    let status: MapPinPlacement['status'] = 'ok';
    let category = pinCategory;

    if (pinTargetType === 'equipment') {
      const eq = equipmentList.find(item => item.id === pinRefId);
      if (eq) {
        label = label || `${eq.typeNameFa} (${eq.code})`;
        details = `کد: ${eq.code} · بارکد: ${eq.barcodeCode || '-'} · ${eq.lastCorrectiveAction || eq.location}`;
        workshop = eq.departmentName || eq.location;
        status = eq.status === 'out_of_service' ? 'critical' : eq.status === 'needs_service' ? 'warning' : 'ok';
        category = mapEquipmentTypeToPinCategory(eq.type, eq.typeNameFa);
      }
    } else if (pinTargetType === 'hazard') {
      const haz = hazardsList.find(h => h.id === pinRefId);
      if (haz) {
        label = label || `${haz.hazardNameFa} (${haz.samplePointCode})`;
        details = `مقدار اندازه‌گیری: ${haz.measuredValue} ${haz.unit} (حد مجاز OEL: ${haz.thresholdLimitValue} ${haz.unit})`;
        workshop = haz.workshopName;
        status = haz.complianceStatus === 'critical' ? 'critical' : haz.complianceStatus === 'warning' ? 'warning' : 'ok';
        category = mapHazardTypeToPinCategory(haz.hazardType);
      }
    } else {
      label = label || MAP_SYMBOL_META[category]?.labelFa || 'نقطه ایمنی';
      details = `${MAP_SYMBOL_META[category]?.labelFa || 'نقطه ایمنی'} جانمایی‌شده روی نقشه دو‌بعدی شرکت`;
    }

    db.addMapPin({
      mapId: activeMap.id,
      targetType: pinTargetType,
      refId: pinTargetType !== 'safety_point' ? pinRefId : undefined,
      label,
      category,
      x: Math.max(3, Math.min(97, x)),
      y: Math.max(4, Math.min(96, y)),
      status,
      details,
      workshop,
      lastChecked: new Date().toLocaleDateString('fa-IR')
    });

    setMapPins([...db.getMapPins(activeMap.id)]);
    setPinCustomLabel('');
    setPlacingMode(false);
    showToast(`«${label}» روی مختصات (${x}٪, ${y}٪) نقشه جانمایی و در GIS همگام شد.`);
  };

  // ============================================================================
  // 3. WORK SHIFTS & SHIFT SUGGESTION ENGINE STATE
  // ============================================================================
  const [showShiftForm, setShowShiftForm] = useState(false);
  const [editingShiftId, setEditingShiftId] = useState<string | null>(null);
  const [shiftTitle, setShiftTitle] = useState('');
  const [shiftType, setShiftType] = useState<ShiftPatternType>('three_shift_8h');
  const [shiftTypeLabel, setShiftTypeLabel] = useState('۳ شیفته ۸ ساعته');
  const [shiftStart, setShiftStart] = useState('۰۶:۰۰ / ۱۴:۰۰ / ۲۲:۰۰');
  const [shiftEnd, setShiftEnd] = useState('۱۴:۰۰ / ۲۲:۰۰ / ۰۶:۰۰');
  const [shiftBreak, setShiftBreak] = useState('45');
  const [shiftWeeklyHours, setShiftWeeklyHours] = useState('44');
  const [shiftCycleDays, setShiftCycleDays] = useState('7');
  const [shiftRestDays, setShiftRestDays] = useState('1');
  const [shiftUnits, setShiftUnits] = useState('');
  const [shiftNotes, setShiftNotes] = useState('');
  const [suggestionFilter, setSuggestionFilter] = useState<'all' | ShiftSuggestionTemplate['recommendedCategory']>('all');

  const openNewShift = () => {
    setEditingShiftId(null);
    setShiftTitle('');
    setShiftType('three_shift_8h');
    setShiftTypeLabel('۳ شیفته ۸ ساعته');
    setShiftStart('۰۷:۰۰ / ۱۵:۰۰ / ۲۳:۰۰');
    setShiftEnd('۱۵:۰۰ / ۲۳:۰۰ / ۰۷:۰۰');
    setShiftBreak('45');
    setShiftWeeklyHours('44');
    setShiftCycleDays('21');
    setShiftRestDays('1');
    setShiftUnits(departments[0]?.name || '');
    setShiftNotes('');
    setShowShiftForm(true);
  };

  const openEditShift = (sh: WorkShiftPattern) => {
    setEditingShiftId(sh.id);
    setShiftTitle(sh.title);
    setShiftType(sh.shiftType);
    setShiftTypeLabel(sh.shiftTypeLabelFa);
    setShiftStart(sh.startTime);
    setShiftEnd(sh.endTime);
    setShiftBreak(String(sh.breakMinutes));
    setShiftWeeklyHours(String(sh.weeklyHours));
    setShiftCycleDays(String(sh.rotationCycleDays));
    setShiftRestDays(String(sh.restDaysPerWeek));
    setShiftUnits(sh.applicableUnits);
    setShiftNotes(sh.notes || '');
    setShowShiftForm(true);
  };

  const applySuggestedShift = (tpl: ShiftSuggestionTemplate, immediateSave: boolean) => {
    if (immediateSave) {
      db.addWorkShift({
        title: tpl.title,
        shiftType: tpl.shiftType,
        shiftTypeLabelFa: tpl.shiftTypeLabelFa,
        startTime: tpl.startTime,
        endTime: tpl.endTime,
        breakMinutes: tpl.breakMinutes,
        weeklyHours: tpl.weeklyHours,
        rotationCycleDays: tpl.rotationCycleDays,
        restDaysPerWeek: tpl.restDaysPerWeek,
        applicableUnits: tpl.suitableFor,
        isActive: true,
        notes: tpl.ergonomicRationale
      });
      refreshAll();
      showToast(`الگوی پیشنهادی «${tpl.shiftTypeLabelFa}» به نوبت‌های کاری شرکت اضافه شد.`);
      return;
    }

    setEditingShiftId(null);
    setShiftTitle(tpl.title);
    setShiftType(tpl.shiftType);
    setShiftTypeLabel(tpl.shiftTypeLabelFa);
    setShiftStart(tpl.startTime);
    setShiftEnd(tpl.endTime);
    setShiftBreak(String(tpl.breakMinutes));
    setShiftWeeklyHours(String(tpl.weeklyHours));
    setShiftCycleDays(String(tpl.rotationCycleDays));
    setShiftRestDays(String(tpl.restDaysPerWeek));
    setShiftUnits(tpl.suitableFor);
    setShiftNotes(tpl.ergonomicRationale);
    setShowShiftForm(true);
  };

  const handleSaveShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftTitle.trim()) return;
    const payload = {
      title: shiftTitle.trim(),
      shiftType,
      shiftTypeLabelFa: shiftTypeLabel.trim(),
      startTime: shiftStart.trim(),
      endTime: shiftEnd.trim(),
      breakMinutes: Number(shiftBreak) || 30,
      weeklyHours: Number(shiftWeeklyHours) || 44,
      rotationCycleDays: Number(shiftCycleDays) || 7,
      restDaysPerWeek: Number(shiftRestDays) || 1,
      applicableUnits: shiftUnits.trim() || 'همه واحدها',
      isActive: true,
      notes: shiftNotes.trim()
    };

    if (editingShiftId) {
      db.updateWorkShift(editingShiftId, payload);
      showToast(`ساعات و الگوی نوبت کاری «${payload.title}» بروزرسانی شد.`);
    } else {
      db.addWorkShift(payload);
      showToast(`نوبت کاری جدید «${payload.title}» ثبت شد.`);
    }
    refreshAll();
    setShowShiftForm(false);
  };

  // ============================================================================
  // 4. JOB POSITIONS STATE
  // ============================================================================
  const [showPosForm, setShowPosForm] = useState(false);
  const [editingPosId, setEditingPosId] = useState<string | null>(null);
  const [posTitle, setPosTitle] = useState('');
  const [posCode, setPosCode] = useState('');
  const [posDeptId, setPosDeptId] = useState(departments[0]?.id || '');
  const [posIsHard, setPosIsHard] = useState(false);
  const [posPpe, setPosPpe] = useState('');
  const [posTrainings, setPosTrainings] = useState('');
  const [posExams, setPosExams] = useState('');
  const [posHazards, setPosHazards] = useState('');
  const [posDesc, setPosDesc] = useState('');

  const openNewPos = () => {
    setEditingPosId(null);
    setPosTitle('');
    setPosCode(`POS-${100 + positions.length + 1}`);
    setPosDeptId(departments[0]?.id || '');
    setPosIsHard(false);
    setPosPpe('کلاه ایمنی، کفش ایمنی، عینک ایمنی');
    setPosTrainings('ایمنی عمومی کارگاه، اطفاء حریق');
    setPosExams('معاینات دوره‌ای سالانه، ادیومتری');
    setPosHazards('');
    setPosDesc('');
    setShowPosForm(true);
  };

  const openEditPos = (p: JobPosition) => {
    setEditingPosId(p.id);
    setPosTitle(p.title);
    setPosCode(p.code);
    setPosDeptId(p.departmentId || '');
    setPosIsHard(p.isHardJob);
    setPosPpe(p.requiredPPE.join('، '));
    setPosTrainings(p.mandatoryTrainings.join('، '));
    setPosExams(p.requiredExams.join('، '));
    setPosHazards(p.hazardFactors.join('، '));
    setPosDesc(p.description || '');
    setShowPosForm(true);
  };

  const splitTags = (txt: string) =>
    txt
      .split(/[،,\n]/)
      .map(s => s.trim())
      .filter(Boolean);

  const handleSavePosition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posTitle.trim() || !posCode.trim()) return;
    const deptObj = departments.find(d => d.id === posDeptId);
    const payload = {
      title: posTitle.trim(),
      code: posCode.trim(),
      departmentId: posDeptId || undefined,
      departmentName: deptObj?.name || '',
      isHardJob: posIsHard,
      requiredPPE: splitTags(posPpe),
      mandatoryTrainings: splitTags(posTrainings),
      requiredExams: splitTags(posExams),
      hazardFactors: splitTags(posHazards),
      description: posDesc.trim()
    };
    if (editingPosId) {
      db.updateJobPosition(editingPosId, payload);
      showToast(`سمت سازمانی «${payload.title}» ویرایش شد.`);
    } else {
      db.addJobPosition(payload);
      showToast(`سمت جدید «${payload.title}» به ساختار شرکت اضافه شد.`);
    }
    refreshAll();
    setShowPosForm(false);
  };

  // ============================================================================
  // 5. COMPANY EQUIPMENT WITH DEDICATED CODE & BARCODE STATE
  // ============================================================================
  const [selectedEqId, setSelectedEqId] = useState<string>(equipmentList[0]?.id || '');
  const [eqSearch, setEqSearch] = useState('');
  const [showEqForm, setShowEqForm] = useState(false);
  const [eqCode, setEqCode] = useState('');
  const [eqBarcode, setEqBarcode] = useState('');
  const [eqType, setEqType] = useState<SafetyEquipment['type']>('industrial_machine');
  const [eqName, setEqName] = useState('');
  const [eqBrand, setEqBrand] = useState('');
  const [eqCapacity, setEqCapacity] = useState('');
  const [eqSiteId, setEqSiteId] = useState(sites[0]?.id || '');
  const [eqDeptId, setEqDeptId] = useState(departments[0]?.id || '');
  const [eqLocation, setEqLocation] = useState('');
  const [eqPerson, setEqPerson] = useState('');

  const selectedEquipment =
    equipmentList.find(e => e.id === selectedEqId) || equipmentList[0] || null;

  const filteredEqList = equipmentList.filter(eq => {
    if (!eqSearch.trim()) return true;
    const q = eqSearch.toLowerCase();
    return (
      eq.code.toLowerCase().includes(q) ||
      (eq.barcodeCode || '').toLowerCase().includes(q) ||
      eq.typeNameFa.toLowerCase().includes(q) ||
      eq.location.toLowerCase().includes(q)
    );
  });

  const openNewEquipment = () => {
    const nextCode = `EQ-${String(101 + equipmentList.length)}`;
    setEqCode(nextCode);
    setEqBarcode(`OHS-BC-${nextCode}`);
    setEqType('industrial_machine');
    setEqName('');
    setEqBrand('');
    setEqCapacity('');
    setEqSiteId(sites[0]?.id || '');
    setEqDeptId(departments[0]?.id || '');
    setEqLocation('');
    setEqPerson(departments[0]?.managerName || '');
    setShowEqForm(true);
  };

  const handleSaveEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqCode.trim() || !eqName.trim()) return;
    const siteObj = sites.find(s => s.id === eqSiteId);
    const deptObj = departments.find(d => d.id === eqDeptId);

    const created = db.addEquipment({
      code: eqCode.trim(),
      barcodeCode: eqBarcode.trim() || `OHS-BC-${eqCode.trim()}`,
      type: eqType,
      typeNameFa: eqName.trim(),
      brand: eqBrand.trim() || 'صنعتی استاندارد',
      capacity: eqCapacity.trim() || undefined,
      location: eqLocation.trim() || deptObj?.name || 'سالن تولید',
      workshopId: deptObj?.id || 'ws_general',
      siteId: siteObj?.id,
      siteName: siteObj?.name,
      departmentId: deptObj?.id,
      departmentName: deptObj?.name,
      installationDate: new Date().toLocaleDateString('fa-IR'),
      lastInspectionDate: new Date().toLocaleDateString('fa-IR'),
      nextInspectionDue: '۱۴۰۵/۱۰/۰۱',
      certificateExpiryDate: '۱۴۰۶/۰۸/۰۱',
      status: 'operational',
      assignedPerson: eqPerson.trim() || 'مسئول فنی واحد'
    });

    refreshAll();
    setSelectedEqId(created.id);
    setShowEqForm(false);
    showToast(`تجهیز «${created.typeNameFa}» با کد ${created.code} و بارکد ${created.barcodeCode} ثبت شد.`);
  };

  const riskBadge = (level?: Department['riskLevel']) => {
    if (level === 'critical') return 'bg-rose-100 text-rose-800 border-rose-200';
    if (level === 'high') return 'bg-amber-100 text-amber-800 border-amber-200';
    if (level === 'medium') return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  };

  const riskLabel = (level?: Department['riskLevel']) => {
    if (level === 'critical') return 'ریسک بحرانی';
    if (level === 'high') return 'ریسک بالا';
    if (level === 'medium') return 'ریسک متوسط';
    return 'ریسک پایین';
  };

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed bottom-6 left-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-emerald-500/40 flex items-center gap-2 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Module Header & KPI Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 border border-teal-200 flex items-center justify-center shrink-0">
              <Building className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg lg:text-xl font-extrabold text-slate-900">
                شرکت و ساختار سازمانی جامع
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeCompany.nameFa} · مدیریت سایت‌ها، واحدها، نقشه‌های دو‌بعدی، نوبت‌های کاری (+ پیشنهاد شیفت)، سمت‌ها و تجهیزات بارکددار
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold">
              {toPersianDigits(sites.length)} سایت
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold">
              {toPersianDigits(departments.length)} واحد
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold">
              {toPersianDigits(maps2D.length)} نقشه ۲بعدی
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold">
              {toPersianDigits(shifts.length)} نوبت کاری
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold">
              {toPersianDigits(positions.length)} سمت
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold">
              {toPersianDigits(equipmentList.length)} تجهیز بارکددار
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('sites_units')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'sites_units' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-teal-600" />
            <span>سایت‌ها و واحدهای شرکت</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('maps_2d')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'maps_2d' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5 text-emerald-600" />
            <span>نقشه‌های دو‌بعدی و جانمایی</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('shifts')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'shifts' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>نوبت‌ها، ساعات کاری و پیشنهاد شیفت</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('positions')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'positions' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
            <span>سمت‌های شرکت</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('equipment_barcodes')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'equipment_barcodes' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Barcode className="w-3.5 h-3.5 text-rose-600" />
            <span>تجهیزات شرکت، کد و بارکد اختصاصی</span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: SITES & DEPARTMENTS (UNITS)                                   */}
      {/* ==================================================================== */}
      {activeTab === 'sites_units' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sites Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">سایت‌ها و کارخانه‌های شرکت</h2>
                <p className="text-xs text-slate-500">تعریف سایت‌های جغرافیایی و محوطه‌های عملیاتی مستقل</p>
              </div>
              <button
                type="button"
                onClick={openNewSite}
                className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن سایت</span>
              </button>
            </div>

            {showSiteForm && (
              <form onSubmit={handleSaveSite} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                <div className="font-extrabold text-slate-900">
                  {editingSiteId ? 'ویرایش مشخصات سایت' : 'ثبت سایت جدید در ساختار شرکت'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">نام سایت *</label>
                    <input
                      type="text"
                      required
                      value={siteName}
                      onChange={e => setSiteName(e.target.value)}
                      placeholder="مثلاً: سایت شماره ۲ توسعه فولاد"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">کد اختصاصی سایت *</label>
                    <input
                      type="text"
                      required
                      value={siteCode}
                      onChange={e => setSiteCode(e.target.value)}
                      placeholder="SITE-ALB-03"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">کاربری / نوع سایت</label>
                    <input
                      type="text"
                      value={siteType}
                      onChange={e => setSiteType(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">مساحت (مترمربع)</label>
                    <SmartNumberInput
                      min={0}
                      allowDecimal={false}
                      value={siteArea}
                      onTextChange={setSiteArea}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">آدرس / موقعیت</label>
                  <input
                    type="text"
                    value={siteAddress}
                    onChange={e => setSiteAddress(e.target.value)}
                    placeholder="نشانی دقیق یا مختصات منطقه صنعتی"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">توضیحات</label>
                  <input
                    type="text"
                    value={siteDesc}
                    onChange={e => setSiteDesc(e.target.value)}
                    placeholder="سالن‌ها و تاسیسات مستقر در سایت"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSiteForm(false)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-teal-600 text-white font-bold cursor-pointer"
                  >
                    ذخیره سایت
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {sites.map(s => (
                <div key={s.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold bg-slate-900 text-white px-2 py-0.5 rounded text-[11px]">
                          {s.code}
                        </span>
                        {s.siteType && <span className="text-teal-700 font-bold">{s.siteType}</span>}
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">{s.name}</h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditSite(s)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 cursor-pointer"
                        title="ویرایش"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          db.deleteSite(s.id);
                          refreshAll();
                          showToast(`سایت «${s.name}» حذف شد.`);
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-600">{s.address}</p>
                  {s.description && <p className="text-slate-500 leading-relaxed">{s.description}</p>}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-[11px] text-slate-500 tabular-nums">
                    <span>مساحت: {s.areaSqm ? `${toPersianDigits(s.areaSqm.toLocaleString())} مترمربع` : 'نامشخص'}</span>
                    <span>تعداد واحدها: {toPersianDigits(departments.filter(d => d.siteId === s.id).length)} واحد</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Departments / Units Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">واحدهای عملیاتی و بخش‌های شرکت</h2>
                <p className="text-xs text-slate-500">افزودن واحد جدید، تخصیص به سایت، مسئول واحد و سطح ریسک</p>
              </div>
              <button
                type="button"
                onClick={openNewDept}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن واحد</span>
              </button>
            </div>

            {showDeptForm && (
              <form onSubmit={handleSaveDept} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                <div className="font-extrabold text-slate-900">
                  {editingDeptId ? 'ویرایش مشخصات واحد' : 'افزودن واحد جدید به شرکت'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">نام واحد *</label>
                    <input
                      type="text"
                      required
                      value={deptName}
                      onChange={e => setDeptName(e.target.value)}
                      placeholder="مثلاً: واحد گالوانیزه و پوشش‌دهی"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">کد واحد *</label>
                    <input
                      type="text"
                      required
                      value={deptCode}
                      onChange={e => setDeptCode(e.target.value)}
                      placeholder="UNIT-GAL-06"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">سایت مستقر</label>
                    <select
                      value={deptSiteId}
                      onChange={e => setDeptSiteId(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    >
                      {sites.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">مسئول / سرپرست واحد</label>
                    <input
                      type="text"
                      value={deptManager}
                      onChange={e => setDeptManager(e.target.value)}
                      placeholder="نام مسئول واحد"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">سطح ریسک HSE</label>
                    <select
                      value={deptRisk}
                      onChange={e => setDeptRisk(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    >
                      <option value="low">پایین</option>
                      <option value="medium">متوسط</option>
                      <option value="high">بالا</option>
                      <option value="critical">بحرانی</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">تعداد کارکنان</label>
                    <SmartNumberInput
                      min={0}
                      allowDecimal={false}
                      value={deptEmployees}
                      onTextChange={setDeptEmployees}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">شرح فرآیند و فعالیت‌های واحد</label>
                  <input
                    type="text"
                    value={deptDesc}
                    onChange={e => setDeptDesc(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDeptForm(false)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                  >
                    ذخیره واحد
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {departments.map(d => (
                <div key={d.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px]">
                          {d.code}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${riskBadge(d.riskLevel)}`}>
                          {riskLabel(d.riskLevel)}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">{d.name}</h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditDept(d)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 cursor-pointer"
                        title="ویرایش"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          db.deleteDepartment(d.id);
                          refreshAll();
                          showToast(`واحد «${d.name}» حذف شد.`);
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {d.description && <p className="text-slate-600 leading-relaxed">{d.description}</p>}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500">
                    <span>سایت: <strong className="text-slate-800">{d.siteName || 'سایت اصلی'}</strong></span>
                    <span>مسئول واحد: <strong className="text-slate-800">{d.managerName}</strong></span>
                    <span className="tabular-nums">پرسنل: <strong>{toPersianDigits(d.employeeCount || 0)} نفر</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: 2D MAPS FOR SITES / UNITS / SECTIONS & PIN PLACEMENT          */}
      {/* ==================================================================== */}
      {activeTab === 'maps_2d' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                مدیریت نقشه‌های دو‌بعدی سایت‌ها، واحدها و بخش‌های شرکت
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                کلیه نقشه‌های ثبت‌شده و نقاط جانمایی تجهیز/عوامل زیان‌آور در این بخش، مستقیماً در ماژول «نقشه دو‌بعدی، GIS و حرارتی» خوانده و اجرا می‌شوند.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('mod-gis')}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                  <span>اجرا در ماژول نقشه ۲بعدی و GIS</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowAddMapForm(v => !v)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن نقشه دو‌بعدی جدید</span>
              </button>
            </div>
          </div>

          {showAddMapForm && (
            <form onSubmit={handleSaveMap2D} className="bg-white rounded-2xl border border-emerald-300 p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-extrabold text-slate-900">تعریف یا بارگذاری نقشه دو‌بعدی جدید (سایت / واحد / بخش)</h3>
                <button type="button" onClick={() => setShowAddMapForm(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">عنوان نقشه دو‌بعدی *</label>
                  <input
                    type="text"
                    required
                    value={mapTitle}
                    onChange={e => setMapTitle(e.target.value)}
                    placeholder="مثلاً: نقشه دو‌بعدی سالن نورد گرم و خطوط انتقال"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">سطح / محدوده نقشه</label>
                  <select
                    value={mapScopeType}
                    onChange={e => setMapScopeType(e.target.value as MapScopeType)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  >
                    <option value="site">سایت شرکت</option>
                    <option value="department">واحد عملیاتی</option>
                    <option value="section">بخش / سالن / انبار</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نام سایت / واحد / بخش مرتبط</label>
                  <input
                    type="text"
                    value={mapScopeName}
                    onChange={e => setMapScopeName(e.target.value)}
                    placeholder="مثلاً: واحد نورد گرم مقاطع فولادی"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ابعاد و مقیاس نقشه</label>
                  <input
                    type="text"
                    value={mapDimensions}
                    onChange={e => setMapDimensions(e.target.value)}
                    placeholder="۱۲۰ × ۸۰ متر (۱:۲۰۰)"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">قالب پایه در صورت عدم بارگذاری تصویر</label>
                  <select
                    value={mapTheme}
                    onChange={e => setMapTheme(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  >
                    <option value="dark_cad">نقشه مهندسی CAD تیره</option>
                    <option value="industrial_grid">گرید صنعتی استاندارد</option>
                    <option value="clean_floorplan">پلان معماری روشن</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">بارگذاری فایل تصویر نقشه ۲بعدی (PNG / JPG / SVG)</label>
                  <input
                    ref={mapFileInputRef}
                    type="file"
                    accept="image/*,.svg"
                    className="hidden"
                    onChange={e => handleMapImageUpload(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => mapFileInputRef.current?.click()}
                    className="w-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 rounded-xl px-3 py-2 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{mapImageDataUrl ? 'تصویر نقشه بارگذاری شد (تغییر)' : 'انتخاب فایل نقشه دو‌بعدی'}</span>
                  </button>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">توضیحات فنی نقشه</label>
                <input
                  type="text"
                  value={mapDesc}
                  onChange={e => setMapDesc(e.target.value)}
                  placeholder="محدوده‌های پرخطر، مسیرهای تردد لیفتراک و خروجی‌های اضطراری..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddMapForm(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  ذخیره نقشه دو‌بعدی و انتشار در سیستم
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Maps List */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-xs font-extrabold text-slate-800 pb-2 border-b border-slate-100">
                فهرست نقشه‌های ثبت‌شده ({toPersianDigits(maps2D.length)})
              </div>
              {maps2D.map(m => {
                const isActive = activeMap?.id === m.id;
                const count = db.getMapPins(m.id).length;
                return (
                  <div
                    key={m.id}
                    onClick={() => handleSelectMap(m.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1.5 text-xs ${
                      isActive ? 'bg-emerald-50/70 border-emerald-500' : 'bg-slate-50/60 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-800">
                        {m.scopeType === 'site' ? 'نقشه سایت' : m.scopeType === 'department' ? 'نقشه واحد' : 'نقشه بخش'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500 tabular-nums">{toPersianDigits(count)} نقطه</span>
                        <button
                          type="button"
                          onClick={ev => {
                            ev.stopPropagation();
                            db.deleteCompanyMap2D(m.id);
                            refreshAll();
                            showToast(`نقشه «${m.title}» حذف شد.`);
                          }}
                          className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          title="حذف نقشه"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="font-extrabold text-slate-900">{m.title}</div>
                    <div className="text-[11px] text-slate-500">{m.scopeNameFa} · {m.dimensionsLabel}</div>
                  </div>
                );
              })}
            </div>

            {/* Interactive 2D Canvas + Pin Placer */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
              {activeMap ? (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">{activeMap.title}</h3>
                      <p className="text-[11px] text-slate-500">{activeMap.scopeNameFa} · {activeMap.dimensionsLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPlacingMode(v => !v)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        placingMode
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-900 hover:bg-emerald-600 text-white'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{placingMode ? 'لغو حالت کلیک روی نقشه' : 'جانمایی تجهیز / عامل زیان‌آور روی نقشه'}</span>
                    </button>
                  </div>

                  {/* Pin Configurator when placingMode is active */}
                  {placingMode && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-3 text-xs">
                      <div className="font-extrabold text-amber-950">
                        تنظیم مورد جهت جانمایی، سپس روی محل مورد نظر در نقشه پایین کلیک کنید:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">نوع نقطه</label>
                          <select
                            value={pinTargetType}
                            onChange={e => {
                              const nextType = e.target.value as 'equipment' | 'hazard' | 'safety_point';
                              setPinTargetType(nextType);
                              if (nextType === 'equipment') setPinRefId(equipmentList[0]?.id || '');
                              if (nextType === 'hazard') setPinRefId(hazardsList[0]?.id || '');
                              if (nextType === 'safety_point') setPinCategory('extinguisher');
                            }}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                          >
                            <option value="equipment">تجهیز شرکت (بارکددار)</option>
                            <option value="hazard">عامل زیان‌آور بهداشت حرفه‌ای</option>
                            <option value="safety_point">نقطه ایمنی / علائم اختصاصی</option>
                          </select>
                        </div>

                        {pinTargetType === 'equipment' && (
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">انتخاب تجهیز</label>
                            <select
                              value={pinRefId}
                              onChange={e => setPinRefId(e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                            >
                              {equipmentList.map(eq => (
                                <option key={eq.id} value={eq.id}>
                                  {eq.code} - {eq.typeNameFa}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {pinTargetType === 'hazard' && (
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">انتخاب عامل زیان‌آور</label>
                            <select
                              value={pinRefId}
                              onChange={e => setPinRefId(e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                            >
                              {hazardsList.map(h => (
                                <option key={h.id} value={h.id}>
                                  {h.hazardNameFa} ({h.samplePointCode})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {pinTargetType === 'safety_point' && (
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">موضوع علامت روی نقشه</label>
                            <select
                              value={pinCategory}
                              onChange={e => setPinCategory(e.target.value as MapPinCategory)}
                              className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                            >
                              <option value="extinguisher">کپسول و تجهیزات اطفای حریق</option>
                              <option value="first_aid">جعبه کمک‌های اولیه و بهداری</option>
                              <option value="shower">دوش و چشم‌شوی ایمنی اضطراری</option>
                              <option value="assembly_point">نقطه تجمع ایمن و خروج اضطراری</option>
                              <option value="electrical_panel">تابلو برق و پست فشار متوسط/ضعیف</option>
                              <option value="earthing_well">چاه ارت و سیستم اتصال زمین</option>
                              <option value="gas_detector">دتکتور ثابت گاز و آشکارساز نشتی</option>
                              <option value="crane">جرثقیل سقفی و بالابر صنعتی</option>
                              <option value="boiler">دیگ بخار و مخزن تحت فشار</option>
                              <option value="forklift">لیفتراک و مسیر حمل‌ونقل</option>
                              <option value="noise_point">ایستگاه پایش صوت و صدا</option>
                              <option value="heat_stress">ایستگاه پایش تنش حرارتی (WBGT)</option>
                              <option value="lighting_lux">ایستگاه سنجش روشنایی (Lux)</option>
                              <option value="chemical_hazard">محل مواد شیمیایی و اسید</option>
                              <option value="ergonomic_point">ایستگاه ارزیابی ارگونومی</option>
                            </select>
                          </div>
                        )}

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">برچسب اختیاری روی نقشه</label>
                          <input
                            type="text"
                            value={pinCustomLabel}
                            onChange={e => setPinCustomLabel(e.target.value)}
                            placeholder="پیش‌فرض از نام تجهیز/عامل..."
                            className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Map Viewport */}
                  <div
                    onClick={handleMapCanvasClick}
                    className={`relative rounded-xl overflow-hidden border min-h-[340px] ${
                      placingMode ? 'cursor-crosshair ring-2 ring-amber-400' : ''
                    } ${
                      activeMap.blueprintTheme === 'clean_floorplan'
                        ? 'bg-slate-100 border-slate-300'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    {activeMap.imageDataUrl ? (
                      <img
                        src={activeMap.imageDataUrl}
                        alt={activeMap.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-[360px] object-contain bg-slate-900 select-none"
                      />
                    ) : (
                      <svg viewBox="0 0 1000 540" className="w-full h-[360px] select-none">
                        <defs>
                          <pattern id="orgGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                            <path
                              d="M 40 0 L 0 0 0 40"
                              fill="none"
                              stroke={activeMap.blueprintTheme === 'clean_floorplan' ? '#cbd5e1' : '#1e293b'}
                              strokeWidth="1"
                            />
                          </pattern>
                        </defs>
                        <rect width="1000" height="540" fill="url(#orgGrid)" />
                        <rect
                          x="45"
                          y="45"
                          width="420"
                          height="240"
                          rx="10"
                          fill={activeMap.blueprintTheme === 'clean_floorplan' ? '#ffffff' : '#0f172a'}
                          stroke="#334155"
                          strokeWidth="2"
                        />
                        <text x="65" y="80" fill="#64748b" fontSize="14" fontWeight="bold">
                          زون عملیاتی الف — {activeMap.scopeNameFa}
                        </text>
                        <rect
                          x="500"
                          y="45"
                          width="455"
                          height="240"
                          rx="10"
                          fill={activeMap.blueprintTheme === 'clean_floorplan' ? '#ffffff' : '#0f172a'}
                          stroke="#334155"
                          strokeWidth="2"
                        />
                        <text x="520" y="80" fill="#64748b" fontSize="14" fontWeight="bold">
                          زون عملیاتی ب — خطوط پشتیبانی و انبار
                        </text>
                        <rect
                          x="45"
                          y="315"
                          width="910"
                          height="180"
                          rx="10"
                          fill={activeMap.blueprintTheme === 'clean_floorplan' ? '#f8fafc' : '#0f172a'}
                          stroke="#10b981"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                        />
                        <text x="65" y="350" fill="#10b981" fontSize="14" fontWeight="bold">
                          کریدور ایمن دسترسی، مسیر تخلیه و ایستگاه‌های ایمنی
                        </text>
                      </svg>
                    )}

                    {/* Placed Topic-Specific Pins */}
                    {activeMapPins.map(pin => {
                      const symMeta = MAP_SYMBOL_META[pin.category];
                      return (
                        <div
                          key={pin.id}
                          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 group"
                        >
                          <MapSymbolPin pin={pin} compact />
                          <div className="hidden group-hover:flex items-center gap-2 absolute bottom-full right-1/2 translate-x-1/2 mb-1.5 bg-slate-900 border border-slate-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg whitespace-nowrap shadow-xl z-30">
                            <span>{pin.label}</span>
                            {symMeta && (
                              <span className="text-[9px] text-slate-300 font-normal">
                                ({symMeta.shortTagFa})
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={ev => {
                                ev.stopPropagation();
                                db.deleteMapPin(pin.id);
                                setMapPins([...db.getMapPins(activeMap.id)]);
                              }}
                              className="text-rose-400 hover:text-rose-300 cursor-pointer"
                              title="حذف نقطه"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Dynamic Topic Symbol Legend for This Map */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-slate-800">
                        راهنمای علائم موضوعی روی این نقشه (مربع‌گرد: تجهیزات و نقاط ایمنی · دایره: عوامل زیان‌آور):
                      </span>
                      <div className="flex items-center gap-3 text-[10px] text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                          نیاز به سرویس / احتیاط
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                          بحرانی / تجاوز از حد مجاز
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(activeMapPins.length > 0
                        ? Array.from(new Set(activeMapPins.map(p => p.category)))
                        : (['extinguisher', 'first_aid', 'shower', 'assembly_point', 'crane', 'earthing_well', 'noise_point', 'heat_stress'] as MapPinCategory[])
                      ).map(cat => {
                        const meta = MAP_SYMBOL_META[cat];
                        if (!meta) return null;
                        const IconComp = meta.icon;
                        return (
                          <span
                            key={cat}
                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-700 whitespace-nowrap"
                          >
                            <span
                              className={`w-4 h-4 ${
                                meta.shape === 'rounded_square' ? 'rounded-md' : 'rounded-full'
                              } ${meta.bgClass} text-white flex items-center justify-center shrink-0`}
                            >
                              <IconComp className="w-2.5 h-2.5" />
                            </span>
                            <span>{meta.labelFa}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Placed Pins Summary Table */}
                  {activeMapPins.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-700">
                        نقاط جانمایی‌شده روی این نقشه ({toPersianDigits(activeMapPins.length)} مورد):
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {activeMapPins.map(pin => {
                          const meta = MAP_SYMBOL_META[pin.category];
                          const IconComp = meta?.icon;
                          return (
                            <div
                              key={pin.id}
                              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {meta && IconComp && (
                                  <span
                                    className={`w-7 h-7 shrink-0 ${
                                      meta.shape === 'rounded_square' ? 'rounded-lg' : 'rounded-full'
                                    } ${meta.bgClass} text-white flex items-center justify-center shadow-xs`}
                                    title={meta.labelFa}
                                  >
                                    <IconComp className="w-3.5 h-3.5" />
                                  </span>
                                )}
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-900 truncate flex items-center gap-1.5">
                                    <span className="truncate">{pin.label}</span>
                                    {meta && (
                                      <span className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 text-[9px] font-bold whitespace-nowrap shrink-0">
                                        {meta.shortTagFa}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-500 truncate">{pin.details}</div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  db.deleteMapPin(pin.id);
                                  setMapPins([...db.getMapPins(activeMap.id)]);
                                }}
                                className="p-1 text-rose-500 hover:text-rose-700 shrink-0 cursor-pointer"
                                title="حذف از نقشه"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-10 text-center text-xs text-slate-500">
                  نقشه‌ای انتخاب نشده است. از دکمه «افزودن نقشه دو‌بعدی جدید» استفاده کنید.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: WORK SHIFTS, WORKING HOURS & SHIFT SUGGESTION ENGINE          */}
      {/* ==================================================================== */}
      {activeTab === 'shifts' && (
        <div className="space-y-6">
          {/* Active Shifts Management */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  نوبت‌های کاری و ساعات کار فعال شرکت
                </h2>
                <p className="text-xs text-slate-500">
                  امکان تغییر ساعات شروع و پایان، زمان استراحت، الگوی چرخش و فعال‌سازی متناسب با تغییرات تولیدی شرکت
                </p>
              </div>
              <button
                type="button"
                onClick={openNewShift}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>تعریف نوبت کاری جدید</span>
              </button>
            </div>

            {showShiftForm && (
              <form onSubmit={handleSaveShift} className="bg-slate-50 border border-amber-300 rounded-xl p-4 space-y-3 text-xs">
                <div className="font-extrabold text-slate-900">
                  {editingShiftId ? 'تغییر برنامه نوبت کاری و ساعات کار' : 'افزودن نوبت کاری جدید به شرکت'}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">عنوان برنامه شیفت *</label>
                    <input
                      type="text"
                      required
                      value={shiftTitle}
                      onChange={e => setShiftTitle(e.target.value)}
                      placeholder="مثلاً: شیفت ۳ نوبته خط نورد"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">نوع شیفت‌بندی</label>
                    <select
                      value={shiftType}
                      onChange={e => {
                        const val = e.target.value as ShiftPatternType;
                        setShiftType(val);
                        const found = SHIFT_SUGGESTION_TEMPLATES.find(t => t.shiftType === val);
                        if (found) setShiftTypeLabel(found.shiftTypeLabelFa);
                      }}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                    >
                      <option value="four_shift_abcd">۴ نوبته مداوم ۲۴/۷ (A, B, C, D)</option>
                      <option value="three_shift_8h">۳ شیفته ۸ ساعته هفتگی</option>
                      <option value="two_shift_12h">۲ نوبته ۱۲ ساعته (۲-۲)</option>
                      <option value="heat_stress_rotational">شیفت چرخشی تنش حرارتی (WBGT)</option>
                      <option value="single_fixed">تک‌شیفت ثابت اداری</option>
                      <option value="custom">الگوی اختصاصی شرکت</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">واحدهای مشمول</label>
                    <input
                      type="text"
                      value={shiftUnits}
                      onChange={e => setShiftUnits(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ساعات شروع نوبت‌ها</label>
                    <input
                      type="text"
                      value={shiftStart}
                      onChange={e => setShiftStart(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ساعات پایان نوبت‌ها</label>
                    <input
                      type="text"
                      value={shiftEnd}
                      onChange={e => setShiftEnd(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">ساعت/هفته</label>
                      <SmartNumberInput
                        min={0}
                        value={shiftWeeklyHours}
                        onTextChange={setShiftWeeklyHours}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">استراحت(د)</label>
                      <SmartNumberInput
                        min={0}
                        allowDecimal={false}
                        value={shiftBreak}
                        onTextChange={setShiftBreak}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">استراحت/هفته</label>
                      <SmartNumberInput
                        min={0}
                        value={shiftRestDays}
                        onTextChange={setShiftRestDays}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 tabular-nums"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ملاحظات ایمنی، ارگونومی و نحوه چرخش</label>
                  <input
                    type="text"
                    value={shiftNotes}
                    onChange={e => setShiftNotes(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowShiftForm(false)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-amber-600 text-white font-bold cursor-pointer"
                  >
                    ذخیره نوبت کاری
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shifts.map(sh => (
                <div
                  key={sh.id}
                  className={`p-4 rounded-xl border space-y-2.5 text-xs ${
                    sh.isActive ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-200 opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          {sh.shiftTypeLabelFa}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            db.updateWorkShift(sh.id, { isActive: !sh.isActive });
                            refreshAll();
                          }}
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer ${
                            sh.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {sh.isActive ? 'فعال' : 'غیرفعال'}
                        </button>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">{sh.title}</h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditShift(sh)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                        title="تغییر ساعات شیفت"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          db.deleteWorkShift(sh.id);
                          refreshAll();
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100 tabular-nums">
                    <div>
                      <div className="text-[10px] text-slate-500">ساعت شروع</div>
                      <div className="font-bold text-slate-900">{sh.startTime}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">ساعت پایان</div>
                      <div className="font-bold text-slate-900">{sh.endTime}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">ساعت کار هفتگی</div>
                      <div className="font-bold text-slate-900">{toPersianDigits(sh.weeklyHours)} ساعت</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">استراحت میان‌شیفت</div>
                      <div className="font-bold text-slate-900">{toPersianDigits(sh.breakMinutes)} دقیقه</div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-600">
                    <strong>واحدهای مشمول:</strong> {sh.applicableUnits}
                  </div>
                  {sh.notes && <div className="text-[11px] text-slate-500 leading-relaxed">{sh.notes}</div>}
                </div>
              ))}
            </div>
          </div>

          {/* Shift Pattern Suggestion Engine (گزینه پیشنهاد طبق انواع شیفت‌بندی‌ها) */}
          <div className="bg-white rounded-2xl border border-indigo-200 p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    موتور پیشنهاد شیفت‌بندی هوشمند (بر اساس انواع الگوهای کار و بهداشت کار)
                  </h3>
                  <p className="text-xs text-slate-500">
                    پیشنهاد استانداردترین ساختار نوبت‌کاری مطابق قانون کار و ارگونومی شبانه‌روزی؛ قابل اعمال با یک کلیک یا سفارشی‌سازی
                  </p>
                </div>
              </div>

              <select
                value={suggestionFilter}
                onChange={e => setSuggestionFilter(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
              >
                <option value="all">همه انواع شیفت‌بندی پیشنهادی</option>
                <option value="continuous_24_7">صنایع پیوسته ۲۴ ساعته (ذوب / پتروشیمی)</option>
                <option value="semi_continuous">خطوط تولید صنعتی ۳ نوبته</option>
                <option value="heat_stress">شرایط استرس گرمایی (WBGT بالا)</option>
                <option value="maintenance">نگهبانی، بهداری و خدمات ۱۲ ساعته</option>
                <option value="day_office">واحدهای اداری، آزمایشگاه و ستاد</option>
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {SHIFT_SUGGESTION_TEMPLATES.filter(
                t => suggestionFilter === 'all' || t.recommendedCategory === suggestionFilter
              ).map(tpl => (
                <div
                  key={tpl.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between space-y-3 text-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-md">
                        {tpl.badgeLabel}
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {toPersianDigits(tpl.weeklyHours)} ساعت/هفته · چرخش {toPersianDigits(tpl.rotationCycleDays)} روزه
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900">{tpl.title}</h4>
                    <div className="text-slate-700">
                      <strong>مناسب برای:</strong> {tpl.suitableFor}
                    </div>
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 leading-relaxed">
                      <strong>تحلیل ارگونومیک و قانونی:</strong> {tpl.ergonomicRationale}
                    </div>
                    <div className="text-[11px] text-slate-600 tabular-nums">
                      ساعات پیشنهادی: <strong>{tpl.startTime}</strong> تا <strong>{tpl.endTime}</strong> · استراحت میان‌شیفت:{' '}
                      <strong>{toPersianDigits(tpl.breakMinutes)} دقیقه</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => applySuggestedShift(tpl, false)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold cursor-pointer"
                    >
                      ویرایش قبل از اعمال
                    </button>
                    <button
                      type="button"
                      onClick={() => applySuggestedShift(tpl, true)}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                    >
                      اعمال و افزودن به شرکت
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: JOB POSITIONS (سمت‌های شرکت)                                   */}
      {/* ==================================================================== */}
      {activeTab === 'positions' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                فهرست سمت‌ها و مشاغل سازمانی شرکت
              </h2>
              <p className="text-xs text-slate-500">
                تعریف سمت جدید همراه با کد شغلی، وضعیت شغل سخت و زیان‌آور، PPE الزامی، آموزش‌ها و معاینات طب کار
              </p>
            </div>
            <button
              type="button"
              onClick={openNewPos}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن سمت جدید</span>
            </button>
          </div>

          {showPosForm && (
            <form onSubmit={handleSavePosition} className="bg-slate-50 border border-indigo-200 rounded-xl p-4 space-y-3 text-xs">
              <div className="font-extrabold text-slate-900">
                {editingPosId ? 'ویرایش سمت سازمانی' : 'ثبت سمت جدید در شرکت'}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">عنوان سمت *</label>
                  <input
                    type="text"
                    required
                    value={posTitle}
                    onChange={e => setPosTitle(e.target.value)}
                    placeholder="مثلاً: اپراتور لیفتراک ۵ تن"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">کد سمت *</label>
                  <input
                    type="text"
                    required
                    value={posCode}
                    onChange={e => setPosCode(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">واحد سازمانی مرتبط</label>
                  <select
                    value={posDeptId}
                    onChange={e => setPosDeptId(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="">عمومی / ستادی</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">وسایل حفاظت فردی الزامی (با کاما جدا کنید)</label>
                  <input
                    type="text"
                    value={posPpe}
                    onChange={e => setPosPpe(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">دوره‌های آموزشی اجباری</label>
                  <input
                    type="text"
                    value={posTrainings}
                    onChange={e => setPosTrainings(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">معاینات طب کار مورد نیاز</label>
                  <input
                    type="text"
                    value={posExams}
                    onChange={e => setPosExams(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">عوامل زیان‌آور محیط کار</label>
                  <input
                    type="text"
                    value={posHazards}
                    onChange={e => setPosHazards(e.target.value)}
                    placeholder="صدا، ارتعاش، گرما، گردوغبار..."
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 font-bold text-rose-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={posIsHard}
                    onChange={e => setPosIsHard(e.target.checked)}
                    className="rounded border-slate-300 text-rose-600"
                  />
                  <span>مشمول مشاغل سخت و زیان‌آور (ماده ۷۶)</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPosForm(false)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"
                  >
                    ذخیره سمت
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {positions.map(pos => (
              <div key={pos.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold bg-slate-900 text-white px-2 py-0.5 rounded text-[11px]">
                        {pos.code}
                      </span>
                      {pos.isHardJob && (
                        <span className="bg-rose-100 text-rose-800 border border-rose-200 px-2 py-0.5 rounded-full text-[11px] font-bold">
                          شغل سخت و زیان‌آور
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 mt-1">{pos.title}</h3>
                    {pos.departmentName && (
                      <div className="text-[11px] text-slate-500">واحد: {pos.departmentName}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditPos(pos)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        db.deleteJobPosition(pos.id);
                        refreshAll();
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1 text-[11px] text-slate-700">
                  <div><strong>PPE الزامی:</strong> {pos.requiredPPE.join(' · ') || '—'}</div>
                  <div><strong>آموزش‌های اجباری:</strong> {pos.mandatoryTrainings.join(' · ') || '—'}</div>
                  <div><strong>معاینات طب کار:</strong> {pos.requiredExams.join(' · ') || '—'}</div>
                  {pos.hazardFactors.length > 0 && (
                    <div className="text-rose-700"><strong>عوامل زیان‌آور:</strong> {pos.hazardFactors.join(' · ')}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: COMPANY EQUIPMENT WITH DEDICATED CODE & LIVE BARCODE          */}
      {/* ==================================================================== */}
      {activeTab === 'equipment_barcodes' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                تجهیزات شرکت، کد اختصاصی و بارکد زنده شناسنامه
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                کلیه تغییرات زمان تکمیل چک‌لیست تجهیزات، اقدامات اصلاحی، نواقص و خرابی‌ها به صورت اختصاصی در بارکد همان تجهیز ثبت و کدگذاری می‌شود.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('mod-ins')}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  تکمیل چک‌لیست تجهیزات
                </button>
              )}
              <button
                type="button"
                onClick={openNewEquipment}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن تجهیز با کد و بارکد اختصاصی</span>
              </button>
            </div>
          </div>

          {showEqForm && (
            <form onSubmit={handleSaveEquipment} className="bg-white rounded-2xl border border-emerald-300 p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-extrabold text-slate-900">ثبت تجهیز جدید در ساختار شرکت و صدور بارکد اختصاصی</h3>
                <button type="button" onClick={() => setShowEqForm(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">کد اختصاصی تجهیز *</label>
                  <input
                    type="text"
                    required
                    value={eqCode}
                    onChange={e => {
                      setEqCode(e.target.value);
                      if (!eqBarcode || eqBarcode.startsWith('OHS-BC-')) {
                        setEqBarcode(`OHS-BC-${e.target.value}`);
                      }
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">کد بارکد اختصاصی (Code-128) *</label>
                  <input
                    type="text"
                    required
                    value={eqBarcode}
                    onChange={e => setEqBarcode(e.target.value)}
                    className="w-full bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2 font-mono font-bold text-indigo-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نوع تجهیز</label>
                  <select
                    value={eqType}
                    onChange={e => setEqType(e.target.value as SafetyEquipment['type'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  >
                    {EQUIPMENT_TYPE_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نام کامل و مشخصات تجهیز *</label>
                  <input
                    type="text"
                    required
                    value={eqName}
                    onChange={e => setEqName(e.target.value)}
                    placeholder="مثلاً: پرس هیدرولیک ۲۵۰ تن خط شکل‌دهی"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">سایت مستقر</label>
                  <select
                    value={eqSiteId}
                    onChange={e => setEqSiteId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  >
                    {sites.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">واحد بهره‌بردار</label>
                  <select
                    value={eqDeptId}
                    onChange={e => setEqDeptId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">محل دقیق استقرار</label>
                  <input
                    type="text"
                    value={eqLocation}
                    onChange={e => setEqLocation(e.target.value)}
                    placeholder="ستون C4 سالن نورد"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">سازنده / برند و ظرفیت</label>
                  <input
                    type="text"
                    value={eqBrand}
                    onChange={e => setEqBrand(e.target.value)}
                    placeholder="زیمنس / ۲۵۰ تن"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">مسئول فنی تجهیز</label>
                  <input
                    type="text"
                    value={eqPerson}
                    onChange={e => setEqPerson(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEqForm(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  ثبت تجهیز و صدور بارکد اختصاصی
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Equipment List */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                <input
                  type="text"
                  value={eqSearch}
                  onChange={e => setEqSearch(e.target.value)}
                  placeholder="جستجو بر اساس کد، بارکد، نام تجهیز..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {filteredEqList.map(eq => {
                  const isSel = selectedEquipment?.id === eq.id;
                  return (
                    <div
                      key={eq.id}
                      onClick={() => setSelectedEqId(eq.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1 text-xs ${
                        isSel ? 'bg-indigo-50/70 border-indigo-500' : 'bg-slate-50/60 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-900">{eq.code}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            eq.status === 'operational'
                              ? 'bg-emerald-100 text-emerald-800'
                              : eq.status === 'needs_service'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {eq.status === 'operational'
                            ? 'عملیاتی'
                            : eq.status === 'needs_service'
                            ? 'دارای نقص'
                            : 'خارج از سرویس'}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900 truncate">{eq.typeNameFa}</div>
                      <div className="font-mono text-[11px] text-indigo-700">{eq.barcodeCode || `OHS-BC-${eq.code}`}</div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span className="truncate">{eq.departmentName || eq.location}</span>
                        <span className="tabular-nums text-rose-600 font-bold">
                          {toPersianDigits(eq.activeDefectsCount ?? 0)} نقص
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Equipment Live Barcode Card */}
            <div className="lg:col-span-2">
              {selectedEquipment ? (
                <EquipmentBarcodeCard
                  equipment={selectedEquipment}
                  onUpdated={updated => {
                    refreshAll();
                    setSelectedEqId(updated.id);
                    showToast(`اطلاعات بارکد ${updated.barcodeCode} بروزرسانی شد.`);
                  }}
                  onOpenChecklistModule={onNavigate ? () => onNavigate('mod-ins') : undefined}
                />
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
                  تجهیزی جهت مشاهده بارکد اختصاصی انتخاب کنید.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
