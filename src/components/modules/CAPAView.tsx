// ============================================================================
// MOD-CAPA: Unified Enterprise Corrective & Preventive Action Hub (CAPA)
// مرکز یکپارچه اقدامات اصلاحی و پیشگیرانه + فهرست جامع نواقص مبدأ در کل سیستم
// ============================================================================

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  ArrowUpLeft,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Download,
  FilePlus2,
  Filter,
  Layers,
  Link2,
  Link2Off,
  Lock,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  SlidersHorizontal
} from 'lucide-react';
import { db } from '../../services/storage';
import {
  ALL_CAPA_STAGES,
  CAPA_SOURCE_REGISTRY,
  checkSourceRecordIntegrity,
  collectAllSourceDeficiencies,
  getCapaPermissions,
  getEffectivenessLabelFa,
  getRiskLabelFa,
  getSourceShortLabelFa,
  getStageMeta,
  isCapaOverdue,
  resolveCapaWorkflowStage
} from '../../services/capaEngine';
import {
  CAPAItem,
  CAPANavIntent,
  CAPASourceDeficiencyItem,
  CAPASourceType,
  CAPAWorkflowStage,
  UserProfile
} from '../../types';
import {
  formatAnyDateToJalali,
  parseFlexibleDateToIso,
  toPersianDigits
} from '../../utils/persianDate';
import { CapaCreateModal } from './capa/CapaCreateModal';
import { CapaDetailModal } from './capa/CapaDetailModal';

interface CAPAViewProps {
  currentUser?: UserProfile;
  navIntent?: CAPANavIntent | null;
  onClearNavIntent?: () => void;
  onNavigate?: (moduleKey: string) => void;
  onDataChanged?: () => void;
}

type ViewScope = 'unified' | 'capas_only' | 'deficiencies_all';
type QuickBucket = 'all' | 'open' | 'in_progress' | 'waiting_action' | 'overdue' | 'closed' | 'unlinked_defects';
type TimePreset = 'all' | '7d' | '30d' | '90d' | 'this_year' | 'overdue' | 'due_7d';
type RiskFilter = 'all' | 'critical' | 'high' | 'medium' | 'low';
type LinkageFilter = 'all' | 'linked' | 'unlinked';
type SortOption = 'date_desc' | 'date_asc' | 'risk_desc' | 'due_asc';

interface UnifiedRegistryRow {
  rowKey: string;
  kind: 'capa' | 'deficiency';
  sourceType: CAPASourceType;
  sourceModuleKey?: string;
  sourceModuleLabelFa: string;
  code: string;
  sourceRecordCode?: string;
  defectTypeLabelFa?: string;
  title: string;
  description: string;
  locationOrUnit: string;
  ownerOrReporter: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recordDateRaw: string;
  recordDateIso: string | null;
  dueDateRaw?: string;
  dueDateIso: string | null;
  isOverdue: boolean;
  isConfidentialMedical: boolean;
  workflowStage?: CAPAWorkflowStage;
  effectivenessResult?: string;
  completionPercentage?: number;
  hasLinkedCapa: boolean;
  linkedCapas: CAPAItem[];
  capa?: CAPAItem;
  deficiency?: CAPASourceDeficiencyItem;
}

const RISK_WEIGHT: Record<'critical' | 'high' | 'medium' | 'low', number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
};

function getRiskVisual(level: 'critical' | 'high' | 'medium' | 'low') {
  switch (level) {
    case 'critical':
      return {
        label: 'بحرانی',
        textClass: 'text-rose-700',
        dotClass: 'bg-rose-600',
        activeBtnClass: 'bg-rose-600 border-rose-600 text-white',
        idleBtnClass: 'bg-white border-slate-200 text-rose-700 hover:bg-rose-50'
      };
    case 'high':
      return {
        label: 'بالا',
        textClass: 'text-amber-700',
        dotClass: 'bg-amber-500',
        activeBtnClass: 'bg-amber-600 border-amber-600 text-white',
        idleBtnClass: 'bg-white border-slate-200 text-amber-800 hover:bg-amber-50'
      };
    case 'medium':
      return {
        label: 'متوسط',
        textClass: 'text-sky-700',
        dotClass: 'bg-sky-500',
        activeBtnClass: 'bg-sky-600 border-sky-600 text-white',
        idleBtnClass: 'bg-white border-slate-200 text-sky-800 hover:bg-sky-50'
      };
    default:
      return {
        label: 'پایین',
        textClass: 'text-emerald-700',
        dotClass: 'bg-emerald-500',
        activeBtnClass: 'bg-emerald-600 border-emerald-600 text-white',
        idleBtnClass: 'bg-white border-slate-200 text-emerald-800 hover:bg-emerald-50'
      };
  }
}

export const CAPAView: React.FC<CAPAViewProps> = ({
  currentUser,
  navIntent,
  onClearNavIntent,
  onNavigate,
  onDataChanged
}) => {
  const activeUser = currentUser || db.getCurrentUser();
  const perms = useMemo(() => getCapaPermissions(activeUser), [activeUser]);

  const [capas, setCapas] = useState<CAPAItem[]>(() => db.getCAPAs());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createIntent, setCreateIntent] = useState<CAPANavIntent | null>(null);
  const [selectedCapaId, setSelectedCapaId] = useState<string | null>(null);

  // Scope & Quick Filters
  const [viewScope, setViewScope] = useState<ViewScope>('unified');
  const [quickBucket, setQuickBucket] = useState<QuickBucket>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [timePreset, setTimePreset] = useState<TimePreset>('all');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterRisk, setFilterRisk] = useState<RiskFilter>('all');
  const [filterSource, setFilterSource] = useState<CAPASourceType | 'all'>('all');
  const [filterLinkage, setFilterLinkage] = useState<LinkageFilter>('all');
  const [filterStage, setFilterStage] = useState<CAPAWorkflowStage | 'all'>('all');
  const [filterOwner, setFilterOwner] = useState<string>('all');
  const [filterUnit, setFilterUnit] = useState<string>('all');
  const [filterEffectiveness, setFilterEffectiveness] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('risk_desc');
  const [showExtraFilters, setShowExtraFilters] = useState(false);

  // Multi-selection state (گزینه انتخاب موارد)
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  const [onlyShowSelected, setOnlyShowSelected] = useState(false);

  const reloadCapas = () => {
    setCapas([...db.getCAPAs()]);
    onDataChanged?.();
  };

  // Consume cross-module navigation intent
  useEffect(() => {
    if (!navIntent) return;
    if (navIntent.mode === 'view_capa' && navIntent.capaId) {
      setCapas([...db.getCAPAs()]);
      setSelectedCapaId(navIntent.capaId);
      setShowCreateModal(false);
    } else if (navIntent.mode === 'create_from_source') {
      setCreateIntent(navIntent);
      setShowCreateModal(true);
    }
    onClearNavIntent?.();
  }, [navIntent, onClearNavIntent]);

  // Live extraction of ALL system deficiencies across all active modules
  const { all: allSourceDeficiencies } = useMemo(
    () => collectAllSourceDeficiencies(activeUser, capas),
    [activeUser, capas]
  );

  // Fast map of CAPA by ID
  const capaById = useMemo(() => {
    const map = new Map<string, CAPAItem>();
    capas.forEach(c => map.set(c.id, c));
    return map;
  }, [capas]);

  // Build normalized rows for CAPAs
  const capaRows = useMemo<UnifiedRegistryRow[]>(() => {
    return capas.map(c => {
      const stage = resolveCapaWorkflowStage(c);
      const overdue = isCapaOverdue(c);
      const createdIso = parseFlexibleDateToIso(c.createdDate || c.detectedDateTime);
      const dueIso = parseFlexibleDateToIso(c.dueDate);
      return {
        rowKey: `capa::${c.id}`,
        kind: 'capa',
        sourceType: c.origin,
        sourceModuleKey: c.sourceRef?.sourceModuleKey,
        sourceModuleLabelFa:
          c.sourceRef?.sourceModuleLabelFa || getSourceShortLabelFa(c.origin),
        code: c.code,
        sourceRecordCode: c.sourceRef?.sourceRecordCode,
        defectTypeLabelFa: c.sourceRef?.sourceRecordCode ? 'ناشی از نقص مبدأ در سیستم' : undefined,
        title: c.title,
        description: c.deficiencyDescription || c.description,
        locationOrUnit: c.locationOrUnit || c.assignedUnit || '—',
        ownerOrReporter: c.assignedToName || '—',
        riskLevel: c.riskLevel || c.priority || 'medium',
        recordDateRaw: c.createdDate || c.detectedDateTime || '',
        recordDateIso: createdIso,
        dueDateRaw: c.dueDate,
        dueDateIso: dueIso,
        isOverdue: overdue,
        isConfidentialMedical: Boolean(c.sourceRef?.isConfidentialMedical),
        workflowStage: stage,
        effectivenessResult: c.effectivenessResult || 'pending',
        completionPercentage: c.completionPercentage,
        hasLinkedCapa: true,
        linkedCapas: [c],
        capa: c
      };
    });
  }, [capas]);

  // Build normalized rows for ALL source deficiencies across the system
  const deficiencyRows = useMemo<UnifiedRegistryRow[]>(() => {
    return allSourceDeficiencies.map(d => {
      const linked = d.existingCapaIds
        .map(id => capaById.get(id))
        .filter(Boolean) as CAPAItem[];
      const detectedIso = parseFlexibleDateToIso(d.detectedDate);
      const primaryLinked = linked[0];
      const primaryStage = primaryLinked ? resolveCapaWorkflowStage(primaryLinked) : undefined;
      const primaryDueIso = primaryLinked ? parseFlexibleDateToIso(primaryLinked.dueDate) : null;
      return {
        rowKey: `def::${d.uniqueKey}`,
        kind: 'deficiency',
        sourceType: d.sourceType,
        sourceModuleKey: d.sourceModuleKey,
        sourceModuleLabelFa: d.sourceModuleLabelFa,
        code: d.recordCode,
        sourceRecordCode: d.recordCode,
        defectTypeLabelFa: d.defectTypeLabelFa,
        title: d.title,
        description: d.deficiencyDescription,
        locationOrUnit: d.locationOrUnit || '—',
        ownerOrReporter: primaryLinked?.assignedToName || d.reporterName || '—',
        riskLevel: d.riskLevel,
        recordDateRaw: d.detectedDate,
        recordDateIso: detectedIso,
        dueDateRaw: primaryLinked?.dueDate,
        dueDateIso: primaryDueIso,
        isOverdue: primaryLinked ? isCapaOverdue(primaryLinked) : false,
        isConfidentialMedical: Boolean(d.isConfidentialMedical),
        workflowStage: primaryStage,
        effectivenessResult: primaryLinked?.effectivenessResult,
        completionPercentage: primaryLinked?.completionPercentage,
        hasLinkedCapa: linked.length > 0,
        linkedCapas: linked,
        capa: primaryLinked,
        deficiency: d
      };
    });
  }, [allSourceDeficiencies, capaById]);

  // Scope base list
  const scopedRows = useMemo<UnifiedRegistryRow[]>(() => {
    if (viewScope === 'capas_only') {
      return capaRows;
    }
    if (viewScope === 'deficiencies_all') {
      return deficiencyRows;
    }
    // 'unified': All registered CAPAs + all unlinked source deficiencies (zero duplicate noise)
    const unlinkedDefs = deficiencyRows.filter(r => !r.hasLinkedCapa);
    return [...capaRows, ...unlinkedDefs];
  }, [viewScope, capaRows, deficiencyRows]);

  // Summary metrics across system
  const summaryStats = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let waitingAction = 0;
    let overdue = 0;
    let closed = 0;
    let closedEffective = 0;

    capas.forEach(c => {
      const st = resolveCapaWorkflowStage(c);
      if (isCapaOverdue(c)) overdue += 1;
      if (st === 'closed') {
        closed += 1;
        if (c.effectivenessResult === 'effective' || c.effectivenessResult === 'partially_effective') {
          closedEffective += 1;
        }
      } else if (st === 'in_progress') {
        inProgress += 1;
      } else if (st === 'pending_approval' || st === 'pending_verification') {
        waitingAction += 1;
      } else if (st !== 'rejected') {
        open += 1;
      }
    });

    const totalDeficiencies = deficiencyRows.length;
    const linkedDeficiencies = deficiencyRows.filter(d => d.hasLinkedCapa).length;
    const unlinkedDeficiencies = totalDeficiencies - linkedDeficiencies;
    const criticalOrHighUnified =
      capaRows.filter(r => r.riskLevel === 'critical' || r.riskLevel === 'high').length +
      deficiencyRows.filter(
        r => !r.hasLinkedCapa && (r.riskLevel === 'critical' || r.riskLevel === 'high')
      ).length;

    return {
      totalCapas: capas.length,
      totalDeficiencies,
      linkedDeficiencies,
      unlinkedDeficiencies,
      unifiedTotal: capas.length + unlinkedDeficiencies,
      open,
      inProgress,
      waitingAction,
      overdue,
      closed,
      closedEffective,
      criticalOrHighUnified
    };
  }, [capas, capaRows, deficiencyRows]);

  // Dynamic filter dropdown options from current scope
  const uniqueOwners = useMemo(
    () =>
      Array.from(
        new Set(
          [...capaRows, ...deficiencyRows]
            .map(r => r.ownerOrReporter)
            .filter(v => v && v !== '—')
        )
      ),
    [capaRows, deficiencyRows]
  );

  const uniqueUnits = useMemo(
    () =>
      Array.from(
        new Set(
          [...capaRows, ...deficiencyRows]
            .map(r => r.locationOrUnit)
            .filter(v => v && v !== '—')
        )
      ),
    [capaRows, deficiencyRows]
  );

  // Live counts per Risk Severity in current scope
  const riskCounts = useMemo(() => {
    const counts = { all: scopedRows.length, critical: 0, high: 0, medium: 0, low: 0 };
    scopedRows.forEach(r => {
      counts[r.riskLevel] += 1;
    });
    return counts;
  }, [scopedRows]);

  // Live counts per Topic / Source Type in current scope
  const topicCounts = useMemo(() => {
    const map: Record<string, number> = {};
    scopedRows.forEach(r => {
      map[r.sourceType] = (map[r.sourceType] || 0) + 1;
    });
    return map;
  }, [scopedRows]);

  // All topics list for dropdown & quick strip
  const allTopicOptions = useMemo(() => {
    const base: { key: CAPASourceType; label: string }[] = [
      ...CAPA_SOURCE_REGISTRY.map(s => ({ key: s.sourceType, label: s.shortLabelFa })),
      { key: 'audit', label: 'ممیزی‌ها و بازدیدها' },
      { key: 'manual', label: 'ثبت دستی' }
    ];
    return base.map(opt => ({
      ...opt,
      count: topicCounts[opt.key] || 0
    }));
  }, [topicCounts]);

  // Master Filter & Sort Pipeline
  const filteredRows = useMemo(() => {
    const todayIso = new Date().toISOString().substring(0, 10);
    const nowMs = new Date(`${todayIso}T23:59:59`).getTime();
    const currentYear = todayIso.substring(0, 4);

    const matched = scopedRows.filter(row => {
      // Only selected filter
      if (onlyShowSelected && !selectedRowKeys.includes(row.rowKey)) {
        return false;
      }

      // Quick bucket filter
      if (quickBucket !== 'all') {
        if (quickBucket === 'unlinked_defects') {
          if (row.hasLinkedCapa) return false;
        } else if (quickBucket === 'overdue') {
          if (!row.isOverdue) return false;
        } else {
          const st = row.workflowStage;
          if (!st) return false;
          if (
            quickBucket === 'open' &&
            !['new', 'under_review', 'root_cause_analysis', 'needs_revision', 'on_hold'].includes(st)
          ) {
            return false;
          }
          if (quickBucket === 'in_progress' && st !== 'in_progress') return false;
          if (
            quickBucket === 'waiting_action' &&
            st !== 'pending_approval' &&
            st !== 'pending_verification'
          ) {
            return false;
          }
          if (quickBucket === 'closed' && st !== 'closed') return false;
        }
      }

      // Risk severity filter (شدت خطر)
      if (filterRisk !== 'all' && row.riskLevel !== filterRisk) {
        return false;
      }

      // Topic / source module filter (موضوع)
      if (filterSource !== 'all' && row.sourceType !== filterSource) {
        return false;
      }

      // CAPA linkage filter
      if (filterLinkage === 'linked' && !row.hasLinkedCapa) return false;
      if (filterLinkage === 'unlinked' && row.hasLinkedCapa) return false;

      // Workflow stage filter
      if (filterStage !== 'all') {
        if (row.workflowStage !== filterStage) return false;
      }

      // Owner / reporter filter
      if (filterOwner !== 'all' && row.ownerOrReporter !== filterOwner) {
        return false;
      }

      // Unit / location filter
      if (filterUnit !== 'all' && row.locationOrUnit !== filterUnit) {
        return false;
      }

      // Effectiveness filter
      if (filterEffectiveness !== 'all') {
        if ((row.effectivenessResult || 'pending') !== filterEffectiveness) {
          return false;
        }
      }

      // Time Preset Filter (فیلتر زمان)
      if (timePreset !== 'all') {
        if (timePreset === 'overdue') {
          if (!row.isOverdue) return false;
        } else if (timePreset === 'due_7d') {
          if (!row.dueDateIso || row.workflowStage === 'closed') return false;
          const dueMs = new Date(`${row.dueDateIso}T12:00:00`).getTime();
          const diffDays = (dueMs - nowMs) / 86400000;
          if (diffDays < -1 || diffDays > 7) return false;
        } else if (timePreset === 'this_year') {
          const refIso = row.recordDateIso || row.dueDateIso;
          if (!refIso || !refIso.startsWith(currentYear)) return false;
        } else {
          const daysLimit = timePreset === '7d' ? 7 : timePreset === '30d' ? 30 : 90;
          const refIso = row.recordDateIso || row.dueDateIso;
          if (!refIso) return false;
          const refMs = new Date(`${refIso}T12:00:00`).getTime();
          const ageDays = (nowMs - refMs) / 86400000;
          if (ageDays > daysLimit) return false;
        }
      }

      // Explicit Date Range Filter (از تاریخ / تا تاریخ)
      if (filterDateFrom || filterDateTo) {
        const compareIso = row.recordDateIso || row.dueDateIso;
        if (!compareIso) return false;
        if (filterDateFrom && compareIso < filterDateFrom) return false;
        if (filterDateTo && compareIso > filterDateTo) return false;
      }

      // Free text search
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const linkedCodes = row.linkedCapas.map(c => c.code).join(' ');
        const hay = [
          row.code,
          row.sourceRecordCode || '',
          linkedCodes,
          row.title,
          row.description,
          row.sourceModuleLabelFa,
          row.defectTypeLabelFa || '',
          row.locationOrUnit,
          row.ownerOrReporter
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    // Sort results
    return [...matched].sort((a, b) => {
      if (sortBy === 'risk_desc') {
        const riskDiff = RISK_WEIGHT[b.riskLevel] - RISK_WEIGHT[a.riskLevel];
        if (riskDiff !== 0) return riskDiff;
        if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
        return (b.recordDateIso || '').localeCompare(a.recordDateIso || '');
      }
      if (sortBy === 'due_asc') {
        const ad = a.dueDateIso || '9999-12-31';
        const bd = b.dueDateIso || '9999-12-31';
        return ad.localeCompare(bd);
      }
      if (sortBy === 'date_asc') {
        return (a.recordDateIso || '9999-12-31').localeCompare(b.recordDateIso || '9999-12-31');
      }
      // date_desc
      return (b.recordDateIso || '').localeCompare(a.recordDateIso || '');
    });
  }, [
    scopedRows,
    onlyShowSelected,
    selectedRowKeys,
    quickBucket,
    filterRisk,
    filterSource,
    filterLinkage,
    filterStage,
    filterOwner,
    filterUnit,
    filterEffectiveness,
    timePreset,
    filterDateFrom,
    filterDateTo,
    searchQuery,
    sortBy
  ]);

  const selectedCapa = useMemo(
    () => capas.find(c => c.id === selectedCapaId) || null,
    [capas, selectedCapaId]
  );

  const hasActiveFilters = Boolean(
    quickBucket !== 'all' ||
      searchQuery.trim() ||
      timePreset !== 'all' ||
      filterDateFrom ||
      filterDateTo ||
      filterRisk !== 'all' ||
      filterSource !== 'all' ||
      filterLinkage !== 'all' ||
      filterStage !== 'all' ||
      filterOwner !== 'all' ||
      filterUnit !== 'all' ||
      filterEffectiveness !== 'all' ||
      onlyShowSelected
  );

  const resetAllFilters = () => {
    setQuickBucket('all');
    setSearchQuery('');
    setTimePreset('all');
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterRisk('all');
    setFilterSource('all');
    setFilterLinkage('all');
    setFilterStage('all');
    setFilterOwner('all');
    setFilterUnit('all');
    setFilterEffectiveness('all');
    setOnlyShowSelected(false);
  };

  // Selection helpers
  const allVisibleSelected =
    filteredRows.length > 0 && filteredRows.every(r => selectedRowKeys.includes(r.rowKey));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredRows.map(r => r.rowKey));
      setSelectedRowKeys(prev => prev.filter(k => !visibleSet.has(k)));
    } else {
      const merged = new Set([...selectedRowKeys, ...filteredRows.map(r => r.rowKey)]);
      setSelectedRowKeys(Array.from(merged));
    }
  };

  const toggleSelectRow = (rowKey: string) => {
    setSelectedRowKeys(prev =>
      prev.includes(rowKey) ? prev.filter(k => k !== rowKey) : [...prev, rowKey]
    );
  };

  // Open Create Modal directly pre-filled from a source deficiency
  const openCreateFromDeficiency = (def: CAPASourceDeficiencyItem) => {
    setCreateIntent({
      mode: 'create_from_source',
      sourceType: def.sourceType,
      sourceRecordId: def.sourceRecordId,
      sourceSubItemId: def.sourceSubItemId
    });
    setShowCreateModal(true);
  };

  // CSV Export (UTF-8 BOM for clean Persian Excel compatibility)
  const exportRowsToCsv = (rowsToExport: UnifiedRegistryRow[], fileLabel: string) => {
    const headers = [
      'نوع رکورد',
      'کد رکورد',
      'موضوع / منبع مبدأ',
      'کد مبدأ',
      'عنوان',
      'شرح نقص / اقدام',
      'واحد / محل',
      'مسئول / گزارش‌دهنده',
      'شدت خطر',
      'تاریخ ثبت / شناسایی',
      'مهلت اقدام',
      'وضعیت / مرحله',
      'کدهای CAPA مرتبط'
    ];
    const escapeCsv = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
    const lines = [
      headers.map(escapeCsv).join(','),
      ...rowsToExport.map(r => {
        const statusText = r.workflowStage
          ? getStageMeta(r.workflowStage).labelFa
          : r.hasLinkedCapa
          ? 'دارای CAPA متصل'
          : 'نقص بدون CAPA (در انتظار ثبت)';
        const linkedCodes = r.linkedCapas.map(c => c.code).join(' | ');
        return [
          r.kind === 'capa' ? 'اقدام اصلاحی (CAPA)' : 'نقص مبدأ در سیستم',
          r.code,
          r.sourceModuleLabelFa,
          r.sourceRecordCode || '—',
          r.title,
          r.description,
          r.locationOrUnit,
          r.ownerOrReporter,
          getRiskLabelFa(r.riskLevel),
          formatAnyDateToJalali(r.recordDateRaw),
          r.dueDateRaw ? formatAnyDateToJalali(r.dueDateRaw) : '—',
          statusText,
          linkedCodes || '—'
        ]
          .map(escapeCsv)
          .join(',');
      })
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CAPA_${fileLabel}_${new Date().toISOString().substring(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const selectedRowsObjects = useMemo(() => {
    const keySet = new Set(selectedRowKeys);
    const allMap = new Map<string, UnifiedRegistryRow>();
    [...capaRows, ...deficiencyRows].forEach(r => allMap.set(r.rowKey, r));
    return Array.from(keySet)
      .map(k => allMap.get(k))
      .filter(Boolean) as UnifiedRegistryRow[];
  }, [selectedRowKeys, capaRows, deficiencyRows]);

  return (
    <div className="space-y-4">
      {/* Top Workspace Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              مرکز جامع اقدامات اصلاحی، پیشگیرانه (CAPA) و نواقص مبدأ سیستم
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              فهرست یکپارچه تمامی اقدامات اصلاحی ثبت‌شده و کلیه نواقص و عدم‌انطباق‌های مبدأ در ماژول‌های سیستم با قابلیت انتخاب و فیلتر پیشرفته
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {summaryStats.unlinkedDeficiencies > 0 && (
            <button
              type="button"
              onClick={() => {
                setViewScope('deficiencies_all');
                setFilterLinkage('unlinked');
                setQuickBucket('all');
              }}
              className="px-3.5 py-2 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="font-mono tabular-nums">
                {toPersianDigits(summaryStats.unlinkedDeficiencies)}
              </span>
              <span>نقص در انتظار ثبت CAPA</span>
            </button>
          )}
          <button
            type="button"
            disabled={!perms.canCreate}
            onClick={() => {
              setCreateIntent(null);
              setShowCreateModal(true);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              perms.canCreate
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>ثبت اقدام اصلاحی جدید</span>
          </button>
        </div>
      </div>

      {/* Scope Switcher Tabs (3 Clear Views) */}
      <div className="bg-white rounded-xl border border-slate-200 p-1.5 grid grid-cols-1 md:grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => {
            setViewScope('unified');
            setQuickBucket('all');
            setFilterLinkage('all');
          }}
          className={`px-4 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
            viewScope === 'unified'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span className="flex items-center gap-2">
            <Layers className="w-4 h-4 shrink-0" />
            <span>نمای جامع (اقدامات + نواقص سیستم)</span>
          </span>
          <span
            className={`font-mono tabular-nums text-xs font-extrabold ${
              viewScope === 'unified' ? 'text-emerald-300' : 'text-slate-500'
            }`}
          >
            {toPersianDigits(summaryStats.unifiedTotal)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setViewScope('capas_only');
            setQuickBucket('all');
            setFilterLinkage('all');
          }}
          className={`px-4 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
            viewScope === 'capas_only'
              ? 'bg-emerald-700 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 shrink-0" />
            <span>اقدامات اصلاحی ثبت‌شده (CAPA)</span>
          </span>
          <span
            className={`font-mono tabular-nums text-xs font-extrabold ${
              viewScope === 'capas_only' ? 'text-emerald-200' : 'text-slate-500'
            }`}
          >
            {toPersianDigits(summaryStats.totalCapas)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setViewScope('deficiencies_all');
            setQuickBucket('all');
            setFilterLinkage('all');
          }}
          className={`px-4 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
            viewScope === 'deficiencies_all'
              ? 'bg-indigo-700 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>کلیه نواقص مبدأ در ماژول‌های سیستم</span>
          </span>
          <span
            className={`font-mono tabular-nums text-xs font-extrabold ${
              viewScope === 'deficiencies_all' ? 'text-indigo-200' : 'text-slate-500'
            }`}
          >
            {toPersianDigits(summaryStats.totalDeficiencies)}
          </span>
        </button>
      </div>

      {/* Executive KPI Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setViewScope('capas_only');
            setQuickBucket('all');
          }}
          className={`text-right p-3.5 rounded-xl border transition-colors cursor-pointer ${
            viewScope === 'capas_only' && quickBucket === 'all'
              ? 'bg-slate-900 border-slate-900 text-white'
              : 'bg-white border-slate-200 text-slate-900 hover:bg-slate-50'
          }`}
        >
          <div
            className={`text-[11px] font-semibold ${
              viewScope === 'capas_only' && quickBucket === 'all' ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            اقدامات ثبت‌شده (CAPA)
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums mt-1">
            {toPersianDigits(summaryStats.totalCapas)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setViewScope('deficiencies_all');
            setFilterLinkage('linked');
            setQuickBucket('all');
          }}
          className={`text-right p-3.5 rounded-xl border transition-colors cursor-pointer ${
            viewScope === 'deficiencies_all' && filterLinkage === 'linked'
              ? 'bg-indigo-700 border-indigo-700 text-white'
              : 'bg-white border-slate-200 text-indigo-900 hover:bg-indigo-50/60'
          }`}
        >
          <div
            className={`text-[11px] font-semibold ${
              viewScope === 'deficiencies_all' && filterLinkage === 'linked'
                ? 'text-indigo-100'
                : 'text-indigo-600'
            }`}
          >
            نواقص منجر به CAPA
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums mt-1">
            {toPersianDigits(summaryStats.linkedDeficiencies)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setViewScope('deficiencies_all');
            setFilterLinkage('unlinked');
            setQuickBucket('all');
          }}
          className={`text-right p-3.5 rounded-xl border transition-colors cursor-pointer ${
            viewScope === 'deficiencies_all' && filterLinkage === 'unlinked'
              ? 'bg-amber-600 border-amber-600 text-white'
              : 'bg-white border-slate-200 text-amber-800 hover:bg-amber-50/60'
          }`}
        >
          <div
            className={`text-[11px] font-semibold ${
              viewScope === 'deficiencies_all' && filterLinkage === 'unlinked'
                ? 'text-amber-100'
                : 'text-amber-700'
            }`}
          >
            نواقص بدون CAPA
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums mt-1">
            {toPersianDigits(summaryStats.unlinkedDeficiencies)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setQuickBucket(quickBucket === 'in_progress' ? 'all' : 'in_progress')}
          className={`text-right p-3.5 rounded-xl border transition-colors cursor-pointer ${
            quickBucket === 'in_progress'
              ? 'bg-teal-700 border-teal-700 text-white'
              : 'bg-white border-slate-200 text-slate-900 hover:bg-slate-50'
          }`}
        >
          <div
            className={`text-[11px] font-semibold ${
              quickBucket === 'in_progress' ? 'text-teal-100' : 'text-slate-500'
            }`}
          >
            در حال اجرا / پیگیری
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums mt-1">
            {toPersianDigits(summaryStats.inProgress + summaryStats.waitingAction)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setQuickBucket(quickBucket === 'overdue' ? 'all' : 'overdue')}
          className={`text-right p-3.5 rounded-xl border transition-colors cursor-pointer ${
            quickBucket === 'overdue'
              ? 'bg-rose-600 border-rose-600 text-white'
              : 'bg-white border-slate-200 text-rose-700 hover:bg-rose-50/60'
          }`}
        >
          <div
            className={`text-[11px] font-semibold ${
              quickBucket === 'overdue' ? 'text-rose-100' : 'text-rose-600'
            }`}
          >
            سررسیدگذشته (تاخیر)
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums mt-1">
            {toPersianDigits(summaryStats.overdue)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setQuickBucket(quickBucket === 'closed' ? 'all' : 'closed')}
          className={`text-right p-3.5 rounded-xl border transition-colors cursor-pointer ${
            quickBucket === 'closed'
              ? 'bg-emerald-700 border-emerald-700 text-white'
              : 'bg-white border-slate-200 text-emerald-800 hover:bg-emerald-50/60'
          }`}
        >
          <div
            className={`text-[11px] font-semibold ${
              quickBucket === 'closed' ? 'text-emerald-100' : 'text-emerald-700'
            }`}
          >
            بسته‌شده ({toPersianDigits(summaryStats.closedEffective)} اثربخش)
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums mt-1">
            {toPersianDigits(summaryStats.closed)}
          </div>
        </button>
      </div>

      {/* Multi-Facet Always-Accessible Filter & Selection Control Panel */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3.5 text-xs">
        {/* Primary Filter Row: Search + Time + Topic + Sort */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="relative md:col-span-4">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو در کد، عنوان، شرح نقص، رکورد مبدأ، واحد یا مسئول..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-500"
            />
          </div>

          {/* Time Preset Filter (فیلتر زمان) */}
          <div className="md:col-span-3 flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              aria-label="فیلتر زمان"
              value={timePreset}
              onChange={e => setTimePreset(e.target.value as TimePreset)}
              className="w-full bg-transparent py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="all">زمان: همه بازه‌ها</option>
              <option value="7d">۷ روز اخیر</option>
              <option value="30d">۳۰ روز اخیر</option>
              <option value="90d">۹۰ روز اخیر</option>
              <option value="this_year">امسال (سال جاری)</option>
              <option value="overdue">سررسیدگذشته (تاخیر)</option>
              <option value="due_7d">مهلت تا ۷ روز آینده</option>
            </select>
          </div>

          {/* Topic / Source Module Filter (فیلتر موضوع) */}
          <div className="md:col-span-3 flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5">
            <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              aria-label="فیلتر موضوع و منبع مبدأ"
              value={filterSource}
              onChange={e => setFilterSource(e.target.value as CAPASourceType | 'all')}
              className="w-full bg-transparent py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="all">
                موضوع: همه ماژول‌ها ({toPersianDigits(scopedRows.length)})
              </option>
              {allTopicOptions.map(opt => (
                <option key={opt.key} value={opt.key}>
                  {opt.label} ({toPersianDigits(opt.count)})
                </option>
              ))}
            </select>
          </div>

          {/* Sort Order (مرتب‌سازی) */}
          <div className="md:col-span-2 flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              aria-label="مرتب‌سازی"
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
              className="w-full bg-transparent py-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="risk_desc">شدیدترین خطر</option>
              <option value="date_desc">جدیدترین تاریخ</option>
              <option value="due_asc">نزدیک‌ترین مهلت</option>
              <option value="date_asc">قدیمی‌ترین تاریخ</option>
            </select>
          </div>
        </div>

        {/* Secondary Always-Visible Row: Risk Severity Segmented Filter + Exact Date Range + More Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100">
          {/* Risk Severity Interactive Filter (شدت خطر) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 ml-1">شدت خطر:</span>
            <button
              type="button"
              onClick={() => setFilterRisk('all')}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                filterRisk === 'all'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              همه ({toPersianDigits(riskCounts.all)})
            </button>
            {(['critical', 'high', 'medium', 'low'] as const).map(level => {
              const vis = getRiskVisual(level);
              const active = filterRisk === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFilterRisk(active ? 'all' : level)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    active ? vis.activeBtnClass : vis.idleBtnClass
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${active ? 'bg-white' : vis.dotClass}`}
                  />
                  <span>{vis.label}</span>
                  <span className="font-mono tabular-nums opacity-80">
                    ({toPersianDigits(riskCounts[level])})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Exact Date Range + Advanced Toggle + Reset */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
              <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">از تاریخ:</span>
              <input
                type="date"
                value={filterDateFrom}
                onChange={e => setFilterDateFrom(e.target.value)}
                className="bg-transparent text-[11px] font-mono text-slate-800 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
              <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">تا تاریخ:</span>
              <input
                type="date"
                value={filterDateTo}
                onChange={e => setFilterDateTo(e.target.value)}
                className="bg-transparent text-[11px] font-mono text-slate-800 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowExtraFilters(v => !v)}
              className={`px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                showExtraFilters
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>فیلترهای تکمیلی</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-2.5 py-1.5 rounded-lg text-rose-700 hover:bg-rose-50 font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>پاک‌سازی</span>
              </button>
            )}
          </div>
        </div>

        {/* Clickable Active Topic Strip (دسترسی سریع به موضوعات دارای رکورد) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 ml-1">تفکیک موضوعی:</span>
          <button
            type="button"
            onClick={() => setFilterSource('all')}
            className={`px-2.5 py-1 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
              filterSource === 'all'
                ? 'bg-slate-800 border-slate-800 text-white'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            همه موضوعات
          </button>
          {allTopicOptions
            .filter(t => t.count > 0)
            .map(topic => {
              const active = filterSource === topic.key;
              return (
                <button
                  key={topic.key}
                  type="button"
                  onClick={() => setFilterSource(active ? 'all' : topic.key)}
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-indigo-700 border-indigo-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{topic.label}</span>
                  <span
                    className={`font-mono tabular-nums font-bold ${
                      active ? 'text-indigo-200' : 'text-slate-500'
                    }`}
                  >
                    {toPersianDigits(topic.count)}
                  </span>
                </button>
              );
            })}
        </div>

        {/* Extra Filters Grid (Linkage, Stage, Unit, Owner, Effectiveness) */}
        {showExtraFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-3 border-t border-slate-100">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">
                وضعیت اتصال به CAPA
              </label>
              <select
                value={filterLinkage}
                onChange={e => setFilterLinkage(e.target.value as LinkageFilter)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
              >
                <option value="all">همه موارد</option>
                <option value="linked">دارای اقدام اصلاحی ثبت‌شده</option>
                <option value="unlinked">نقص بدون CAPA (در انتظار ثبت)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">
                مرحله گردش‌کار CAPA
              </label>
              <select
                value={filterStage}
                onChange={e => setFilterStage(e.target.value as CAPAWorkflowStage | 'all')}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
              >
                <option value="all">همه مراحل</option>
                {ALL_CAPA_STAGES.map(st => (
                  <option key={st.key} value={st.key}>
                    {st.labelFa}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">
                واحد / محل وقوع
              </label>
              <select
                value={filterUnit}
                onChange={e => setFilterUnit(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
              >
                <option value="all">همه واحدها و محل‌ها</option>
                {uniqueUnits.map(u => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">
                مسئول اجرا / گزارش‌دهنده
              </label>
              <select
                value={filterOwner}
                onChange={e => setFilterOwner(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
              >
                <option value="all">همه افراد</option>
                {uniqueOwners.map(o => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">
                نتیجه اثربخشی
              </label>
              <select
                value={filterEffectiveness}
                onChange={e => setFilterEffectiveness(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
              >
                <option value="all">همه نتایج</option>
                <option value="pending">در انتظار راستی‌آزمایی</option>
                <option value="effective">اثربخش</option>
                <option value="partially_effective">اثربخشی نسبی</option>
                <option value="ineffective">غیراثربخش</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Contextual Multi-Selection Action Bar */}
      {selectedRowKeys.length > 0 && (
        <div className="bg-slate-900 text-white rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-bold">
            <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-mono tabular-nums">{toPersianDigits(selectedRowKeys.length)}</span>
            <span>مورد برای بررسی یا گزارش‌گیری انتخاب شده است</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyShowSelected(v => !v)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                onlyShowSelected
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
            >
              {onlyShowSelected ? 'نمایش همه موارد فیلترشده' : 'نمایش فقط انتخاب‌شده‌ها'}
            </button>
            <button
              type="button"
              onClick={() => exportRowsToCsv(selectedRowsObjects, 'selected')}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>خروجی اکسل (CSV) انتخاب‌شده‌ها</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedRowKeys([]);
                setOnlyShowSelected(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors cursor-pointer"
            >
              لغو انتخاب
            </button>
          </div>
        </div>
      )}

      {/* High-Density Unified CAPA & System Deficiencies Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900">
              {viewScope === 'unified'
                ? 'فهرست جامع اقدامات اصلاحی و نواقص مبدأ سیستم'
                : viewScope === 'capas_only'
                ? 'فهرست اقدامات اصلاحی و پیشگیرانه ثبت‌شده (CAPA)'
                : 'فهرست کلیه نواقص و عدم‌انطباق‌های مبدأ در کل ماژول‌ها'}
            </span>
            <span className="text-slate-500 font-mono tabular-nums font-bold">
              ({toPersianDigits(filteredRows.length)} مورد)
            </span>
          </div>

          <div className="flex items-center gap-3">
            {filteredRows.length > 0 && (
              <button
                type="button"
                onClick={() => exportRowsToCsv(filteredRows, viewScope)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>خروجی CSV فهرست</span>
              </button>
            )}
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              نقش فعال: <strong className="text-slate-700">{activeUser.roleTitleFa}</strong>
            </span>
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="text-sm font-bold text-slate-700">
              هیچ اقدام اصلاحی یا نقصی با فیلترهای انتخاب‌شده یافت نشد.
            </div>
            <p className="text-xs text-slate-500">
              می‌توانید فیلترهای زمان، شدت خطر یا موضوع را تغییر دهید یا بازنشانی کنید.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  بازنشانی همه فیلترها
                </button>
              )}
              {perms.canCreate && (
                <button
                  type="button"
                  onClick={() => {
                    setCreateIntent(null);
                    setShowCreateModal(true);
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  ثبت اقدام اصلاحی جدید
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      aria-label="انتخاب همه ردیف‌ها"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAllVisible}
                      className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">کد و موضوع / منبع مبدأ</th>
                  <th className="py-3 px-3">عنوان و شرح نقص / اقدام</th>
                  <th className="py-3 px-3 whitespace-nowrap">واحد و مسئول</th>
                  <th className="py-3 px-3 whitespace-nowrap">شدت خطر و زمان</th>
                  <th className="py-3 px-3 whitespace-nowrap">وضعیت CAPA و پیشرفت</th>
                  <th className="py-3 px-3 whitespace-nowrap text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map(row => {
                  const isChecked = selectedRowKeys.includes(row.rowKey);
                  const riskVis = getRiskVisual(row.riskLevel);
                  const stageMeta = row.workflowStage ? getStageMeta(row.workflowStage) : null;
                  const integrity = row.capa ? checkSourceRecordIntegrity(row.capa) : null;

                  const handleRowPrimaryClick = () => {
                    if (row.capa) {
                      setSelectedCapaId(row.capa.id);
                    } else if (row.deficiency && perms.canCreate) {
                      openCreateFromDeficiency(row.deficiency);
                    }
                  };

                  return (
                    <tr
                      key={row.rowKey}
                      onClick={handleRowPrimaryClick}
                      className={`transition-colors cursor-pointer align-top ${
                        isChecked
                          ? 'bg-indigo-50/50'
                          : !row.hasLinkedCapa
                          ? 'bg-amber-50/25 hover:bg-amber-50/50'
                          : 'hover:bg-slate-50/80'
                      }`}
                    >
                      {/* Checkbox Selection */}
                      <td
                        className="py-3 px-3 text-center"
                        onClick={e => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          aria-label={`انتخاب ${row.code}`}
                          checked={isChecked}
                          onChange={() => toggleSelectRow(row.rowKey)}
                          className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer mt-0.5"
                        />
                      </td>

                      {/* Code + Topic / Source Module */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              row.kind === 'capa'
                                ? 'bg-emerald-600'
                                : row.hasLinkedCapa
                                ? 'bg-indigo-600'
                                : 'bg-amber-500'
                            }`}
                            title={
                              row.kind === 'capa'
                                ? 'اقدام اصلاحی ثبت‌شده'
                                : row.hasLinkedCapa
                                ? 'نقص مبدأ متصل به CAPA'
                                : 'نقص مبدأ بدون CAPA'
                            }
                          />
                          <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                            {row.code}
                          </span>
                          {row.isConfidentialMedical && (
                            <span title="ارجاع محرمانه طب کار" className="inline-flex">
                              <Lock className="w-3 h-3 text-amber-600 shrink-0" />
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-600 font-semibold mt-0.5">
                          {row.sourceModuleLabelFa}
                        </div>

                        {/* Originating record jump link */}
                        {row.sourceModuleKey && (
                          <div className="mt-1 flex items-center gap-1 text-[11px]">
                            {integrity && !integrity.isIntact ? (
                              <span
                                className="text-rose-700 font-semibold inline-flex items-center gap-1"
                                title={integrity.warningFa}
                              >
                                <Link2Off className="w-3 h-3" />
                                <span>مبدأ حذف‌شده</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  onNavigate?.(row.sourceModuleKey!);
                                }}
                                className="text-indigo-700 hover:underline font-mono inline-flex items-center gap-0.5 cursor-pointer"
                                title="مشاهده رکورد در ماژول مبدأ"
                              >
                                <span>{row.sourceRecordCode || 'رفتن به ماژول مبدأ'}</span>
                                <ArrowUpLeft className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Title & Deficiency Summary */}
                      <td className="py-3 px-3 max-w-md">
                        <div className="font-bold text-slate-900 leading-snug">{row.title}</div>
                        <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                          {row.description}
                        </p>
                        {row.defectTypeLabelFa && row.kind === 'deficiency' && (
                          <div className="text-[11px] text-slate-500 mt-1">
                            نوع یافته: <span className="font-semibold text-slate-700">{row.defectTypeLabelFa}</span>
                          </div>
                        )}
                        {row.workflowStage === 'closed' && row.capa && (
                          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                            اثربخشی: {getEffectivenessLabelFa(row.capa.effectivenessResult)}
                            {row.capa.implementationEvidences?.length
                              ? ` · ${toPersianDigits(row.capa.implementationEvidences.length)} مدرک شواهد`
                              : ''}
                          </div>
                        )}
                      </td>

                      {/* Unit & Owner */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-800 max-w-[170px] truncate">
                          {row.ownerOrReporter}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 max-w-[170px] truncate">
                          {row.locationOrUnit}
                        </div>
                      </td>

                      {/* Risk Severity & Dates */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className={`font-bold flex items-center gap-1.5 ${riskVis.textClass}`}>
                          <span className={`w-2 h-2 rounded-full shrink-0 ${riskVis.dotClass}`} />
                          <span>{riskVis.label}</span>
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-1">
                          ثبت: {formatAnyDateToJalali(row.recordDateRaw)}
                        </div>
                        {row.dueDateRaw && (
                          <div
                            className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                              row.isOverdue ? 'text-rose-700 font-bold' : 'text-slate-600'
                            }`}
                          >
                            مهلت: {formatAnyDateToJalali(row.dueDateRaw)}
                            {row.isOverdue ? ' · تاخیر' : ''}
                          </div>
                        )}
                      </td>

                      {/* CAPA Linkage / Workflow Stage & Progress */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        {row.hasLinkedCapa && stageMeta ? (
                          <div>
                            <div
                              className={`font-bold flex items-center gap-1 ${
                                row.workflowStage === 'closed'
                                  ? 'text-emerald-700'
                                  : row.isOverdue
                                  ? 'text-rose-700'
                                  : row.workflowStage === 'pending_verification' ||
                                    row.workflowStage === 'pending_approval'
                                  ? 'text-amber-700'
                                  : 'text-slate-800'
                              }`}
                            >
                              {row.workflowStage === 'closed' ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              ) : row.isOverdue ? (
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              ) : (
                                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              )}
                              <span>{stageMeta.labelFa}</span>
                            </div>

                            {row.kind === 'deficiency' && row.linkedCapas.length > 0 && (
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                                <Link2 className="w-3 h-3 text-emerald-600 shrink-0" />
                                {row.linkedCapas.map(lc => (
                                  <button
                                    key={lc.id}
                                    type="button"
                                    onClick={e => {
                                      e.stopPropagation();
                                      setSelectedCapaId(lc.id);
                                    }}
                                    className="font-mono font-bold text-emerald-700 hover:underline cursor-pointer"
                                  >
                                    {lc.code}
                                  </button>
                                ))}
                              </div>
                            )}

                            {typeof row.completionPercentage === 'number' && (
                              <div className="flex items-center gap-2 mt-1.5">
                                <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      row.completionPercentage >= 100
                                        ? 'bg-emerald-600'
                                        : 'bg-slate-800'
                                    }`}
                                    style={{
                                      width: `${Math.min(100, Math.max(0, row.completionPercentage))}%`
                                    }}
                                  />
                                </div>
                                <span className="font-mono text-[11px] tabular-nums text-slate-600">
                                  ٪{toPersianDigits(row.completionPercentage)}
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>
                            <div className="font-bold text-amber-800 flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span>بدون CAPA ثبت‌شده</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              نیازمند ایجاد اقدام اصلاحی
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Row Action Button */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {row.capa ? (
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              setSelectedCapaId(row.capa!.id);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-900 hover:text-white hover:border-slate-900 text-slate-800 font-bold transition-colors cursor-pointer"
                          >
                            بررسی و پیگیری
                          </button>
                        ) : row.deficiency ? (
                          <button
                            type="button"
                            disabled={!perms.canCreate}
                            onClick={e => {
                              e.stopPropagation();
                              openCreateFromDeficiency(row.deficiency!);
                            }}
                            className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 transition-colors ${
                              perms.canCreate
                                ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            <FilePlus2 className="w-3.5 h-3.5" />
                            <span>ثبت CAPA</span>
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal (supports pre-selected source deficiency via initialIntent) */}
      {showCreateModal && (
        <CapaCreateModal
          currentUser={activeUser}
          initialIntent={createIntent}
          onClose={() => {
            setShowCreateModal(false);
            setCreateIntent(null);
          }}
          onCreated={created => {
            reloadCapas();
            setShowCreateModal(false);
            setCreateIntent(null);
            setSelectedCapaId(created.id);
          }}
          onViewExistingCapa={capaId => {
            setShowCreateModal(false);
            setCreateIntent(null);
            setSelectedCapaId(capaId);
          }}
        />
      )}

      {/* Detail / Lifecycle Modal */}
      {selectedCapa && (
        <CapaDetailModal
          key={selectedCapa.id}
          capa={selectedCapa}
          currentUser={activeUser}
          onClose={() => setSelectedCapaId(null)}
          onUpdated={() => reloadCapas()}
          onNavigateToSource={moduleKey => {
            setSelectedCapaId(null);
            onNavigate?.(moduleKey);
          }}
        />
      )}
    </div>
  );
};
