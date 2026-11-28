// ============================================================================
// MOD-CHEM: Chemical Safety, 16-Section GHS SDS, 9-Section MSDS,
// Worker Simple Card, Suggested Catalog & Dynamic NFPA 704 Diamond
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  BookmarkPlus,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  FlaskConical,
  Globe,
  HardHat,
  Info,
  Languages,
  Loader2,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
  Tag,
  Trash2,
  X
} from 'lucide-react';
import { db } from '../../services/storage';
import { ChemicalDocStandard, ChemicalItem, SuggestedChemicalTemplate } from '../../types';
import { toPersianDigits } from '../../utils/persianDate';
import { InlineFieldRuleAlert } from '../common/ModuleComplianceBanner';
import { SmartNumberInput } from '../common/SmartNumberInput';
import { NFPA704Diamond, NFPA704InterpretationPanel } from '../common/NFPA704Diamond';
import {
  buildStructuredDocsFromBasic,
  createChemicalFromTemplate,
  evaluateSdsFreshness,
  GHS_PICTOGRAM_META,
  SUGGESTED_CHEMICALS_CATALOG
} from '../../data/chemicalSeeds';
import {
  ChemicalMsds9Viewer,
  ChemicalSds16Viewer,
  ChemicalStandardsGuideTab,
  ChemicalWorkerCardViewer
} from './ChemicalStandardsPanels';

export { NFPA704Diamond };

type MainTab = 'inventory' | 'suggested' | 'guide';
type DossierSubTab = 'overview' | 'worker' | 'msds9' | 'sds16';
type InventoryFilter = 'all' | 'expired_or_due' | 'high_hazard';

const DOC_STANDARD_LABEL: Record<ChemicalDocStandard, string> = {
  SDS_16_GHS: 'SDS ۱۶ بخشی سازگار با GHS',
  MSDS_9: 'MSDS ۹ بخشی کلاسیک',
  MSDS_SIMPLE_WORKER: 'فرم ساده کارگری (۴–۵ بخشی)'
};

const CUSTOM_SUGGESTED_STORAGE_KEY = 'iohse_custom_suggested_chemicals_v1';

const loadCustomSuggestedTemplates = (): SuggestedChemicalTemplate[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_SUGGESTED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const ChemicalView: React.FC = () => {
  const [chemicals, setChemicals] = useState<ChemicalItem[]>(db.getChemicals());
  const [mainTab, setMainTab] = useState<MainTab>('inventory');
  const [dossierTab, setDossierTab] = useState<DossierSubTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [inventoryFilter, setInventoryFilter] = useState<InventoryFilter>('all');
  const [selectedChemicalId, setSelectedChemicalId] = useState<string>(chemicals[0]?.id || '');

  // Modals & notifications
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingChemId, setEditingChemId] = useState<string | null>(null);
  const [showLabelModal, setShowLabelModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Suggested Catalog & Manufacturer Live SDS Search State
  const [customSuggestedTemplates, setCustomSuggestedTemplates] = useState<SuggestedChemicalTemplate[]>(
    loadCustomSuggestedTemplates
  );
  const [suggestedSearch, setSuggestedSearch] = useState('');
  const [suggestedCategory, setSuggestedCategory] = useState<string>('همه');
  const [previewTemplate, setPreviewTemplate] = useState<SuggestedChemicalTemplate | null>(null);
  const [previewDocTab, setPreviewDocTab] = useState<DossierSubTab>('sds16');

  const [mfgProductQuery, setMfgProductQuery] = useState('');
  const [mfgCompanyQuery, setMfgCompanyQuery] = useState('');
  const [mfgCasGradeQuery, setMfgCasGradeQuery] = useState('');
  const [mfgCompareCompany, setMfgCompareCompany] = useState('');
  const [mfgDocStandard, setMfgDocStandard] = useState<'SDS_16_GHS' | 'MSDS_9'>('SDS_16_GHS');
  const [mfgSearchLoading, setMfgSearchLoading] = useState(false);
  const [mfgSearchError, setMfgSearchError] = useState<string | null>(null);
  const [liveMfgResult, setLiveMfgResult] = useState<SuggestedChemicalTemplate | null>(null);

  // Form State (Add / Edit)
  const [formTrade, setFormTrade] = useState('');
  const [formChem, setFormChem] = useState('');
  const [formCas, setFormCas] = useState('');
  const [formUn, setFormUn] = useState('');
  const [formSupplier, setFormSupplier] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formQty, setFormQty] = useState('1000');
  const [formHazardClass, setFormHazardClass] = useState('کلاس استاندارد طبق SDS');
  const [formDocStandard, setFormDocStandard] = useState<ChemicalDocStandard>('SDS_16_GHS');
  const [formRevisionDate, setFormRevisionDate] = useState(new Date().toISOString().substring(0, 10));
  const [formPreparedBy, setFormPreparedBy] = useState('کارشناس ایمنی و بهداشت حرفه‌ای');
  const [formLabelSummary, setFormLabelSummary] = useState('');
  const [formHealth, setFormHealth] = useState<0 | 1 | 2 | 3 | 4>(2);
  const [formFlammability, setFormFlammability] = useState<0 | 1 | 2 | 3 | 4>(1);
  const [formInstability, setFormInstability] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [formSpecial, setFormSpecial] = useState<'' | 'W' | 'OX' | 'SA'>('');
  const [formPictograms, setFormPictograms] = useState<string[]>(['exclamation']);
  const [formIncomp, setFormIncomp] = useState('');
  const [formFirstAid, setFormFirstAid] = useState('');
  const [formWorkerSimpleFirstAid, setFormWorkerSimpleFirstAid] = useState('');
  const [formWorkerSimpleHazards, setFormWorkerSimpleHazards] = useState('');
  const [formPpeText, setFormPpeText] = useState('دستکش مقاوم شیمیایی، عینک ایمنی محافظ پاشش');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3800);
  };

  const refreshList = (selectId?: string) => {
    const next = [...db.getChemicals()];
    setChemicals(next);
    if (selectId) {
      setSelectedChemicalId(selectId);
    } else if (!next.some(c => c.id === selectedChemicalId)) {
      setSelectedChemicalId(next[0]?.id || '');
    }
  };

  const selectedChemical = useMemo(
    () => chemicals.find(c => c.id === selectedChemicalId) || chemicals[0] || null,
    [chemicals, selectedChemicalId]
  );

  // Statistics
  const stats = useMemo(() => {
    const total = chemicals.length;
    const sds16Count = chemicals.filter(c => (c.documentStandard || 'SDS_16_GHS') === 'SDS_16_GHS').length;
    const expiredOrDueCount = chemicals.filter(c => evaluateSdsFreshness(c.sdsRevisionDate).status !== 'valid').length;
    const specialCodeCount = chemicals.filter(c => Boolean(c.nfpa.special) || c.nfpa.health >= 3 || c.nfpa.flammability >= 3).length;
    return { total, sds16Count, expiredOrDueCount, specialCodeCount };
  }, [chemicals]);

  const filteredChemicals = useMemo(() => {
    return chemicals.filter(c => {
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        c.tradeName.toLowerCase().includes(q) ||
        c.chemicalName.toLowerCase().includes(q) ||
        c.casNumber.toLowerCase().includes(q) ||
        c.unNumber.toLowerCase().includes(q) ||
        c.storageLocation.toLowerCase().includes(q);
      if (!matchQuery) return false;
      if (inventoryFilter === 'expired_or_due') {
        return evaluateSdsFreshness(c.sdsRevisionDate).status !== 'valid';
      }
      if (inventoryFilter === 'high_hazard') {
        return c.nfpa.health >= 3 || c.nfpa.flammability >= 3 || c.nfpa.instability >= 2 || Boolean(c.nfpa.special);
      }
      return true;
    });
  }, [chemicals, searchQuery, inventoryFilter]);

  const allSuggestedTemplates = useMemo(
    () => [...customSuggestedTemplates, ...SUGGESTED_CHEMICALS_CATALOG],
    [customSuggestedTemplates]
  );

  const suggestedCategories = useMemo(
    () => ['همه', ...Array.from(new Set(allSuggestedTemplates.map(t => t.categoryFa)))],
    [allSuggestedTemplates]
  );

  const filteredSuggested = useMemo(() => {
    const q = suggestedSearch.trim().toLowerCase();
    return allSuggestedTemplates.filter(tpl => {
      const catOk = suggestedCategory === 'همه' || tpl.categoryFa === suggestedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        tpl.item.tradeName.toLowerCase().includes(q) ||
        tpl.item.chemicalName.toLowerCase().includes(q) ||
        tpl.item.casNumber.toLowerCase().includes(q) ||
        tpl.item.unNumber.toLowerCase().includes(q) ||
        tpl.item.supplier.toLowerCase().includes(q) ||
        (tpl.item.manufacturerName || '').toLowerCase().includes(q) ||
        (tpl.item.purityAndAdditiveNotes || '').toLowerCase().includes(q)
      );
    });
  }, [allSuggestedTemplates, suggestedCategory, suggestedSearch]);

  const openNewModal = () => {
    setEditingChemId(null);
    setFormTrade('');
    setFormChem('');
    setFormCas('');
    setFormUn('');
    setFormSupplier('');
    setFormLocation('');
    setFormQty('500');
    setFormHazardClass('کلاس استاندارد طبق SDS');
    setFormDocStandard('SDS_16_GHS');
    setFormRevisionDate(new Date().toISOString().substring(0, 10));
    setFormPreparedBy('کارشناس ایمنی و بهداشت حرفه‌ای');
    setFormLabelSummary('');
    setFormHealth(2);
    setFormFlammability(1);
    setFormInstability(0);
    setFormSpecial('');
    setFormPictograms(['exclamation']);
    setFormIncomp('');
    setFormFirstAid('');
    setFormWorkerSimpleFirstAid('');
    setFormWorkerSimpleHazards('');
    setFormPpeText('دستکش مقاوم شیمیایی، عینک ایمنی محافظ پاشش');
    setShowAddEditModal(true);
  };

  const openEditModal = (chem: ChemicalItem) => {
    setEditingChemId(chem.id);
    setFormTrade(chem.tradeName);
    setFormChem(chem.chemicalName);
    setFormCas(chem.casNumber);
    setFormUn(chem.unNumber);
    setFormSupplier(chem.supplier);
    setFormLocation(chem.storageLocation);
    setFormQty(String(chem.quantityKg));
    setFormHazardClass(chem.hazardClass);
    setFormDocStandard(chem.documentStandard || 'SDS_16_GHS');
    setFormRevisionDate(chem.sdsRevisionDate || new Date().toISOString().substring(0, 10));
    setFormPreparedBy(chem.preparedBy || 'کارشناس ایمنی و بهداشت حرفه‌ای');
    setFormLabelSummary(chem.productLabelSummary || '');
    setFormHealth(chem.nfpa.health);
    setFormFlammability(chem.nfpa.flammability);
    setFormInstability(chem.nfpa.instability);
    setFormSpecial(chem.nfpa.special || '');
    setFormPictograms(chem.ghsPictograms || ['exclamation']);
    setFormIncomp(chem.incompatibleWith.join('، '));
    setFormFirstAid(chem.firstAidMeasures);
    setFormWorkerSimpleFirstAid(chem.workerSimpleCard?.firstAidSimple || '');
    setFormWorkerSimpleHazards(chem.workerSimpleCard?.generalHazards || '');
    setFormPpeText(chem.ppeRequired.join('، '));
    setShowAddEditModal(true);
  };

  const applyTemplateToForm = (templateId: string) => {
    const tpl = allSuggestedTemplates.find(t => t.templateId === templateId);
    if (!tpl) return;
    const item = tpl.item;
    setFormTrade(item.tradeName);
    setFormChem(item.chemicalName);
    setFormCas(item.casNumber);
    setFormUn(item.unNumber);
    setFormSupplier(item.supplier);
    setFormLocation(item.storageLocation);
    setFormQty(String(item.quantityKg));
    setFormHazardClass(item.hazardClass);
    setFormDocStandard(item.documentStandard || 'SDS_16_GHS');
    setFormRevisionDate(new Date().toISOString().substring(0, 10));
    setFormPreparedBy(item.preparedBy || 'کارشناس ایمنی و بهداشت حرفه‌ای');
    setFormLabelSummary(item.productLabelSummary || '');
    setFormHealth(item.nfpa.health);
    setFormFlammability(item.nfpa.flammability);
    setFormInstability(item.nfpa.instability);
    setFormSpecial(item.nfpa.special || '');
    setFormPictograms([...item.ghsPictograms]);
    setFormIncomp(item.incompatibleWith.join('، '));
    setFormFirstAid(item.firstAidMeasures);
    setFormWorkerSimpleFirstAid(item.workerSimpleCard?.firstAidSimple || '');
    setFormWorkerSimpleHazards(item.workerSimpleCard?.generalHazards || '');
    setFormPpeText(item.ppeRequired.join('، '));
  };

  const toggleFormPictogram = (id: string) => {
    setFormPictograms(prev => (prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const revDate = formRevisionDate || new Date().toISOString().substring(0, 10);
    const expYear = Number(revDate.slice(0, 4)) + 3;
    const expirationDate = `${Number.isNaN(expYear) ? 2029 : expYear}${revDate.slice(4)}`;

    const baseCore: Omit<
      ChemicalItem,
      'id' | 'companyId' | 'workerSimpleCard' | 'msds9Sections' | 'sds16Sections'
    > = {
      tradeName: formTrade.trim(),
      chemicalName: formChem.trim(),
      casNumber: formCas.trim(),
      unNumber: formUn.trim() || 'UN Non-Regulated',
      supplier: formSupplier.trim() || 'تأمین‌کننده مجاز صنعتی',
      storageLocation: formLocation.trim() || 'انبار مرکزی مواد شیمیایی',
      quantityKg: Number(formQty) || 0,
      hazardClass: formHazardClass.trim() || 'کلاس استاندارد طبق SDS',
      nfpa: {
        health: formHealth,
        flammability: formFlammability,
        instability: formInstability,
        special: formSpecial
      },
      ghsPictograms: formPictograms.length ? formPictograms : ['exclamation'],
      documentStandard: formDocStandard,
      preparedBy: formPreparedBy.trim() || 'کارشناس ایمنی و بهداشت حرفه‌ای',
      employerAccessVerified: true,
      productLabelSummary:
        formLabelSummary.trim() ||
        `برچسب ایمنی ${formTrade.trim()} — لوزی خطر NFPA 704: (${formHealth}-${formFlammability}-${formInstability}${formSpecial ? `-${formSpecial}` : ''})`,
      sdsRevisionDate: revDate,
      incompatibleWith: formIncomp
        .split(/[،,]/)
        .map(s => s.trim())
        .filter(Boolean),
      firstAidMeasures: formFirstAid.trim(),
      ppeRequired: formPpeText
        .split(/[،,]/)
        .map(s => s.trim())
        .filter(Boolean),
      expirationDate
    };

    const existing = editingChemId ? chemicals.find(c => c.id === editingChemId) : undefined;
    const matchedTemplate = SUGGESTED_CHEMICALS_CATALOG.find(
      t => t.item.casNumber && baseCore.casNumber && t.item.casNumber === baseCore.casNumber
    );

    const docs = buildStructuredDocsFromBasic({
      ...baseCore,
      workerSimpleCard: {
        ...(existing?.workerSimpleCard || matchedTemplate?.item.workerSimpleCard),
        chemicalName: baseCore.tradeName,
        generalHazards:
          formWorkerSimpleHazards.trim() ||
          existing?.workerSimpleCard?.generalHazards ||
          matchedTemplate?.item.workerSimpleCard?.generalHazards,
        firstAidSimple:
          formWorkerSimpleFirstAid.trim() ||
          existing?.workerSimpleCard?.firstAidSimple ||
          matchedTemplate?.item.workerSimpleCard?.firstAidSimple ||
          baseCore.firstAidMeasures
      },
      msds9Sections: existing?.msds9Sections || matchedTemplate?.item.msds9Sections,
      sds16Sections: existing?.sds16Sections || matchedTemplate?.item.sds16Sections
    });

    if (editingChemId) {
      db.updateChemical(editingChemId, { ...baseCore, ...docs });
      refreshList(editingChemId);
      showToast(`پرونده و برگه ایمنی «${baseCore.tradeName}» با موفقیت به‌روزرسانی شد.`);
    } else {
      const created = db.addChemical({ ...baseCore, ...docs });
      refreshList(created.id);
      showToast(`ماده شیمیایی «${baseCore.tradeName}» به همراه برگه SDS/MSDS و لوزی NFPA ثبت شد.`);
    }
    setShowAddEditModal(false);
  };

  const handleImportSuggested = (tpl: SuggestedChemicalTemplate) => {
    const todayIso = new Date().toISOString().substring(0, 10);
    const created = db.addChemical(
      createChemicalFromTemplate(tpl, {
        sdsRevisionDate: todayIso,
        expirationDate: `${Number(todayIso.slice(0, 4)) + 3}${todayIso.slice(4)}`
      })
    );
    refreshList(created.id);
    setPreviewTemplate(null);
    setMainTab('inventory');
    setDossierTab('overview');
    showToast(`«${tpl.item.tradeName}» با برگه کامل ۱۶ بخشی SDS، ۹ بخشی MSDS، فرم کارگری و لوزی NFPA به انبار شرکت اضافه شد.`);
  };

  const persistCustomSuggested = (next: SuggestedChemicalTemplate[]) => {
    setCustomSuggestedTemplates(next);
    try {
      localStorage.setItem(CUSTOM_SUGGESTED_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues gracefully
    }
  };

  const handleSaveCustomTemplate = (tpl: SuggestedChemicalTemplate) => {
    const exists = customSuggestedTemplates.some(t => t.templateId === tpl.templateId);
    if (exists) {
      showToast(`برگه «${tpl.item.tradeName}» هم‌اکنون در کاتالوگ پیشنهادی ذخیره شده است.`);
      return;
    }
    persistCustomSuggested([tpl, ...customSuggestedTemplates]);
    showToast(`برگه اختصاصی تولیدکننده «${tpl.item.tradeName}» در کاتالوگ پیشنهادی ذخیره شد.`);
  };

  const handleRemoveCustomTemplate = (templateId: string) => {
    persistCustomSuggested(customSuggestedTemplates.filter(t => t.templateId !== templateId));
    showToast('برگه ذخیره‌شده از کاتالوگ پیشنهادی حذف شد.');
  };

  const handleManufacturerSdsSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const product = mfgProductQuery.trim();
    const company = mfgCompanyQuery.trim();
    const casGrade = mfgCasGradeQuery.trim();
    if (!product && !casGrade) {
      setMfgSearchError('لطفاً حداقل «نام ماده / محصول» یا «کد CAS» را وارد کنید. (نام شرکت تولیدکننده اختیاری است؛ در صورت خالی بودن از ۳ سایت معتبر بین‌المللی جستجو و به فارسی ترجمه می‌شود.)');
      return;
    }
    setMfgSearchLoading(true);
    setMfgSearchError(null);

    try {
      const response = await fetch('/api/chemicals/manufacturer-sds-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: product,
          manufacturer: company,
          casOrGrade: casGrade,
          docStandard: mfgDocStandard,
          compareManufacturer: mfgCompareCompany.trim()
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.template) {
        throw new Error(data?.error || 'خطا در دریافت یا پردازش برگه SDS/MSDS.');
      }
      setLiveMfgResult(data.template as SuggestedChemicalTemplate);
      showToast(
        company
          ? `برگه ایمنی «${data.template.item.tradeName}» از منابع تولیدکننده (${company}) استخراج و به فارسی ترجمه شد.`
          : `برگه ایمنی «${data.template.item.tradeName}» از ۳ سایت معتبر بین‌المللی استخراج و به فارسی ترجمه شد.`
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'خطای غیرمنتظره در جستجوی برگه ایمنی';
      setMfgSearchError(message);
    } finally {
      setMfgSearchLoading(false);
    }
  };

  const handleRenew3YearSds = (chem: ChemicalItem) => {
    const todayIso = new Date().toISOString().substring(0, 10);
    const expYear = Number(todayIso.slice(0, 4)) + 3;
    db.updateChemical(chem.id, {
      sdsRevisionDate: todayIso,
      expirationDate: `${expYear}${todayIso.slice(4)}`,
      employerAccessVerified: true
    });
    refreshList(chem.id);
    showToast(`بازنگری ۳ ساله برگه ماده «${chem.tradeName}» به تاریخ امروز (${todayIso}) ثبت و اعتبار آن تمدید شد.`);
  };

  const handleDeleteChemical = (id: string) => {
    db.deleteChemical(id);
    setConfirmDeleteId(null);
    refreshList();
    showToast('ماده شیمیایی از فهرست انبار حذف شد.');
  };

  const formFreshness = evaluateSdsFreshness(formRevisionDate);

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-3 rounded-xl bg-teal-900 text-white text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <button type="button" onClick={() => setToastMsg(null)} className="text-teal-200 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Workspace Header & Top Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                مدیریت مواد شیمیایی، برگه‌های SDS / MSDS و لوزی خطر NFPA 704
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                انبارش ایمن، استاندارد ۱۶ بخشی GHS SDS، فرم ۹ بخشی MSDS و برگه ساده ۴–۵ بخشی کارگری، پایش قانون به‌روزرسانی ۳ ساله WHMIS و کاتالوگ مواد پیشنهادی
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMainTab('suggested')}
              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 text-teal-700" />
              <span>کاتالوگ مواد و SDS/MSDS پیشنهادی</span>
            </button>
            <button
              type="button"
              onClick={openNewModal}
              className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>ثبت ماده شیمیایی جدید</span>
            </button>
          </div>
        </div>

        {/* Clean Single-Row Tab Navigation + Compact KPI Strip */}
        <div className="pt-3 border-t border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMainTab('inventory')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mainTab === 'inventory'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              کاردکس انبار و لوزی NFPA ({toPersianDigits(stats.total)})
            </button>
            <button
              type="button"
              onClick={() => setMainTab('suggested')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mainTab === 'suggested'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              لیست مواد شیمیایی، MSDS و SDS پیشنهادی ({toPersianDigits(SUGGESTED_CHEMICALS_CATALOG.length)})
            </button>
            <button
              type="button"
              onClick={() => setMainTab('guide')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mainTab === 'guide'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              اصول MSDS و SDS (۱۶ و ۹ بخش) و قانون ۳ ساله
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums">
            <span>
              کل اقلام: <strong className="text-slate-900">{toPersianDigits(stats.total)}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">|</span>
            <span>
              SDS ۱۶ بخشی GHS: <strong className="text-teal-700">{toPersianDigits(stats.sds16Count)}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">|</span>
            <span className={stats.expiredOrDueCount > 0 ? 'text-rose-700 font-bold' : 'text-slate-600'}>
              نیازمند بازنگری ۳ ساله: <strong>{toPersianDigits(stats.expiredOrDueCount)}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">|</span>
            <span>
              خطر بالا / کد خاص NFPA: <strong className="text-amber-700">{toPersianDigits(stats.specialCodeCount)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: INVENTORY, NFPA 704 & FULL MSDS/SDS DOSSIER                    */}
      {/* ===================================================================== */}
      {mainTab === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Chemicals Directory List (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 lg:sticky lg:top-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="جستجوی نام ماده، فرمول، CAS، UN..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-[11px]">
              <button
                type="button"
                onClick={() => setInventoryFilter('all')}
                className={`flex-1 py-1.5 px-2 rounded-md font-bold cursor-pointer whitespace-nowrap ${
                  inventoryFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                همه ({toPersianDigits(chemicals.length)})
              </button>
              <button
                type="button"
                onClick={() => setInventoryFilter('expired_or_due')}
                className={`flex-1 py-1.5 px-2 rounded-md font-bold cursor-pointer whitespace-nowrap ${
                  inventoryFilter === 'expired_or_due' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                انقضای ۳ ساله ({toPersianDigits(stats.expiredOrDueCount)})
              </button>
              <button
                type="button"
                onClick={() => setInventoryFilter('high_hazard')}
                className={`flex-1 py-1.5 px-2 rounded-md font-bold cursor-pointer whitespace-nowrap ${
                  inventoryFilter === 'high_hazard' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                پرخطر
              </button>
            </div>

            <div className="max-h-[620px] overflow-y-auto space-y-2 pr-0.5">
              {filteredChemicals.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500 space-y-2 border border-dashed border-slate-200 rounded-xl">
                  <div>ماده شیمیایی مطابق فیلتر یافت نشد.</div>
                  <button
                    type="button"
                    onClick={() => setMainTab('suggested')}
                    className="px-3 py-1.5 rounded-lg bg-teal-700 text-white font-bold cursor-pointer"
                  >
                    انتخاب از لیست مواد پیشنهادی
                  </button>
                </div>
              ) : (
                filteredChemicals.map(chem => {
                  const isSelected = selectedChemical?.id === chem.id;
                  const fresh = evaluateSdsFreshness(chem.sdsRevisionDate);
                  return (
                    <button
                      type="button"
                      key={chem.id}
                      onClick={() => {
                        setSelectedChemicalId(chem.id);
                        setConfirmDeleteId(null);
                      }}
                      className={`w-full text-right p-3 rounded-xl border transition-colors cursor-pointer flex items-center gap-3 ${
                        isSelected
                          ? 'bg-teal-50/70 border-teal-600'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <NFPA704Diamond
                        health={chem.nfpa.health}
                        flammability={chem.nfpa.flammability}
                        instability={chem.nfpa.instability}
                        special={chem.nfpa.special}
                        size={54}
                        showTitleTooltip={false}
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="font-bold text-slate-900 text-xs truncate">{chem.tradeName}</div>
                        <div className="text-[11px] text-slate-500 font-mono truncate tabular-nums">
                          {chem.chemicalName} · CAS {chem.casNumber || '-'}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-500 tabular-nums">
                          <span>{toPersianDigits(chem.quantityKg)} کیلوگرم</span>
                          <span aria-hidden="true">·</span>
                          <span>{chem.documentStandard === 'MSDS_9' ? 'MSDS ۹ بخشی' : 'SDS ۱۶ بخشی'}</span>
                          {fresh.status === 'expired' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-rose-700 font-bold">نیازمند بازنگری (&gt;۳ سال)</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chemical Dossier & NFPA/SDS/MSDS Workspace (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
            {selectedChemical ? (
              <>
                {/* Dossier Identity Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-black text-slate-900">{selectedChemical.tradeName}</h3>
                      <span className="text-xs font-mono text-teal-800 font-bold tabular-nums">
                        {selectedChemical.unNumber}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span className="font-mono text-slate-700">{selectedChemical.chemicalName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">CAS: {selectedChemical.casNumber || 'ثبت‌نشده'}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        استاندارد سند:{' '}
                        <strong className="text-slate-800">
                          {DOC_STANDARD_LABEL[selectedChemical.documentStandard || 'SDS_16_GHS']}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowLabelModal(true)}
                      className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <QrCode className="w-4 h-4 text-slate-700" />
                      <span>برچسب ایمنی روی محصول + QR</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(selectedChemical)}
                      className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>ویرایش / به‌روزرسانی برگه</span>
                    </button>
                    {confirmDeleteId === selectedChemical.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDeleteChemical(selectedChemical.id)}
                          className="px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          تایید حذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          لغو
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedChemical.id)}
                        title="حذف ماده از انبار"
                        className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 3-Year WHMIS Freshness Banner */}
                {(() => {
                  const freshness = evaluateSdsFreshness(selectedChemical.sdsRevisionDate);
                  const tone =
                    freshness.status === 'expired'
                      ? 'bg-rose-50 border-rose-200 text-rose-950'
                      : freshness.status === 'expiring_soon'
                      ? 'bg-amber-50 border-amber-200 text-amber-950'
                      : 'bg-emerald-50/70 border-emerald-200 text-emerald-950';
                  return (
                    <div className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${tone}`}>
                      <div className="flex items-start gap-2.5">
                        <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                        <div className="space-y-0.5">
                          <div className="font-extrabold">
                            وضعیت اعتبار ۳ ساله برگه (قانون WHMIS): {freshness.labelFa}
                          </div>
                          <div className="text-[11px] opacity-90 leading-relaxed tabular-nums">
                            تاریخ آخرین بازنگری: <span className="font-mono font-bold">{selectedChemical.sdsRevisionDate}</span> — {freshness.detailFa}
                          </div>
                        </div>
                      </div>
                      {freshness.status !== 'valid' && (
                        <button
                          type="button"
                          onClick={() => handleRenew3YearSds(selectedChemical)}
                          className="px-3 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>ثبت بازنگری و تمدید به امروز</span>
                        </button>
                      )}
                    </div>
                  );
                })()}

                {/* Sub-Navigation inside Dossier */}
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setDossierTab('overview')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      dossierTab === 'overview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                    <span>لوزی خطر NFPA 704 و نمای کلی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDossierTab('worker')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      dossierTab === 'worker' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <HardHat className="w-3.5 h-3.5 text-teal-700" />
                    <span>فرم ساده کارگری (۴–۵ بخشی)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDossierTab('msds9')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      dossierTab === 'msds9' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-amber-600" />
                    <span>برگه MSDS (۹ بخشی)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDossierTab('sds16')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      dossierTab === 'sds16' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <FileCheck2 className="w-3.5 h-3.5 text-teal-700" />
                    <span>برگه رسمی SDS (۱۶ بخشی GHS)</span>
                  </button>
                </div>

                {/* Dossier Sub-tab Content */}
                {dossierTab === 'overview' && (
                  <div className="space-y-5">
                    {/* NFPA 704 Hero Section */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                      <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex flex-col items-center justify-center p-3 bg-white rounded-2xl border border-slate-200 shrink-0">
                          <div className="text-xs font-extrabold text-slate-800 mb-2">
                            لوزی خطر استاندارد NFPA 704
                          </div>
                          <NFPA704Diamond
                            health={selectedChemical.nfpa.health}
                            flammability={selectedChemical.nfpa.flammability}
                            instability={selectedChemical.nfpa.instability}
                            special={selectedChemical.nfpa.special}
                            size={150}
                          />
                          <div className="text-[11px] font-mono text-slate-600 mt-2 tabular-nums">
                            کد لوزی: H:{selectedChemical.nfpa.health} · F:{selectedChemical.nfpa.flammability} · R:{selectedChemical.nfpa.instability}
                            {selectedChemical.nfpa.special ? ` · ${selectedChemical.nfpa.special}` : ''}
                          </div>
                        </div>

                        <div className="flex-1 w-full">
                          <NFPA704InterpretationPanel nfpa={selectedChemical.nfpa} />
                        </div>
                      </div>
                    </div>

                    {/* Storage, Supplier, Incompatibilities & GHS Pictograms */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
                        <div className="font-extrabold text-slate-900 text-sm">اطلاعات انبارش، مسئولیت و دسترس‌پذیری</div>
                        <div className="space-y-1.5 text-slate-700">
                          <div>
                            <span className="font-bold text-slate-500">کلاس خطر: </span>
                            <span className="text-slate-900">{selectedChemical.hazardClass}</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-500">محل نگهداری: </span>
                            <span className="text-slate-900">{selectedChemical.storageLocation}</span>
                          </div>
                          <div className="tabular-nums">
                            <span className="font-bold text-slate-500">موجودی فعلی: </span>
                            <span className="text-slate-900 font-bold">{toPersianDigits(selectedChemical.quantityKg)} کیلوگرم</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-500">تأمین‌کننده مجاز: </span>
                            <span className="text-slate-900">{selectedChemical.supplier}</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-500">تهیه و تایید فنی: </span>
                            <span className="text-slate-900">
                              {selectedChemical.preparedBy || 'کارشناس ایمنی و بهداشت حرفه‌ای'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 space-y-1.5">
                          <div className="font-extrabold flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>مواد ناسازگار و ممنوعه در مجاورت انبارش</span>
                          </div>
                          <p className="text-xs leading-relaxed">
                            {selectedChemical.incompatibleWith.length > 0
                              ? selectedChemical.incompatibleWith.join(' · ')
                              : 'ناسازگاری خاصی ثبت نشده است.'}
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                          <div className="font-extrabold text-slate-900">نمادهای هشدار GHS و برچسب محصول</div>
                          <div className="flex flex-wrap gap-2">
                            {selectedChemical.ghsPictograms.map(pic => {
                              const meta = GHS_PICTOGRAM_META[pic];
                              return (
                                <span
                                  key={pic}
                                  className={`px-2.5 py-1 rounded-md border text-[11px] font-bold ${
                                    meta?.toneClass || 'border-slate-300 bg-slate-50 text-slate-800'
                                  }`}
                                >
                                  {meta ? meta.labelFa : pic}
                                </span>
                              );
                            })}
                          </div>
                          {selectedChemical.productLabelSummary && (
                            <p className="text-[11px] text-slate-600 leading-relaxed pt-1 border-t border-slate-100">
                              <strong>متن روی برچسب ظرف:</strong> {selectedChemical.productLabelSummary}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* First Aid & Required PPE */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                        <div className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span>کمک‌های اولیه فوری (بخش ۴ SDS)</span>
                        </div>
                        <p className="text-emerald-950 leading-relaxed">{selectedChemical.firstAidMeasures}</p>
                      </div>

                      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                        <div className="font-extrabold text-slate-900">تجهیزات حفاظت فردی (PPE) الزامی:</div>
                        <ul className="list-disc list-inside space-y-1 text-slate-700">
                          {selectedChemical.ppeRequired.map((ppe, idx) => (
                            <li key={idx}>{ppe}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {dossierTab === 'worker' && <ChemicalWorkerCardViewer chemical={selectedChemical} />}
                {dossierTab === 'msds9' && <ChemicalMsds9Viewer chemical={selectedChemical} />}
                {dossierTab === 'sds16' && <ChemicalSds16Viewer chemical={selectedChemical} />}
              </>
            ) : (
              <div className="p-10 text-center text-slate-500 text-sm space-y-3">
                <div>ماده شیمیایی انتخاب نشده یا انبار فعلی خالی است.</div>
                <button
                  type="button"
                  onClick={() => setMainTab('suggested')}
                  className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  افزودن از لیست مواد شیمیایی، MSDS و SDS پیشنهادی
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: SUGGESTED CHEMICALS, MANUFACTURER SDS SEARCH & TRANSLATION     */}
      {/* ===================================================================== */}
      {mainTab === 'suggested' && (
        <div className="space-y-4">
          {/* Principle Callout: Manufacturer SDS vs Generic NIOSH/WHO/CCOHS */}
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 space-y-2.5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0 text-amber-800">
                <Scale className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 text-xs leading-relaxed text-amber-950">
                <div className="font-black text-sm text-amber-950">
                  اصل طلایی انتخاب SDS / MSDS: بهترین منبع، شرکت تولیدکننده همان ماده شیمیایی است (نه صرفاً برگه‌های عمومی NIOSH / WHO / CCOHS)
                </div>
                <p>
                  سازمان‌های معتبری مانند <strong className="font-bold">NIOSH، WHO و CCOHS</strong> برگه‌های معتبری منتشر می‌کنند، اما این برگه‌ها صرفاً در حد{' '}
                  <strong className="font-bold">راهنمای کلی</strong> هستند و ممکن است با ماده مصرفی صنعت شما تطابق دقیق نداشته باشند. حتی اگر دو شرکت مانند{' '}
                  <strong className="font-bold">Mobil</strong> و <strong className="font-bold">پرشین ساین</strong> یک محصول با کاربرد و فرآیند ظاهراً یکسان (مثلاً روغن چرخ‌دنده) تولید کنند، به دلیل تفاوت در{' '}
                  <strong className="font-bold">مواد اولیه، درصد خلوص، روغن پایه و افزودنی‌ها</strong>، خطرات، نقطه اشتعال و الزامات ایمنی آن‌ها یکسان نیست.
                </p>
              </div>
            </div>
          </div>

          {/* Live Manufacturer SDS/MSDS Search + English-to-Persian Auto-Translation */}
          <div className="bg-white rounded-2xl border border-teal-200 shadow-xs p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0 text-teal-700">
                  <Languages className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    جستجوی آنلاین برگه SDS / MSDS (تولیدکننده‌محور یا از ۳ سایت معتبر بین‌المللی) + ترجمه به فارسی
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    اگر شرکت تولیدکننده را می‌دانید وارد کنید تا برگه دقیق همان سازنده استخراج شود؛ و{' '}
                    <strong className="text-slate-800">در صورت ندانستن نام شرکت، بخش تولیدکننده را خالی بگذارید</strong> تا اطلاعات از{' '}
                    <strong className="text-teal-800">۳ پایگاه معتبر بین‌المللی (PubChem NIH، NIOSH / ILO ICSC و Sigma-Aldrich / ECHA)</strong> جستجو و به‌صورت کامل به فارسی ترجمه شود.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-bold shrink-0">
                <Globe className="w-3.5 h-3.5" />
                <span>جستجوی سازنده یا ۳ سایت خارجی + ترجمه فارسی</span>
              </span>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-bold text-slate-600">نمونه‌های آماده تست:</span>
              <button
                type="button"
                onClick={() => {
                  setMfgProductQuery('Sodium Hydroxide (سود سوزآور)');
                  setMfgCompanyQuery('');
                  setMfgCasGradeQuery('1310-73-2');
                  setMfgCompareCompany('');
                  setMfgDocStandard('SDS_16_GHS');
                }}
                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 font-bold cursor-pointer"
              >
                بدون نام شرکت: سود سوزآور NaOH (جستجو از ۳ سایت خارجی)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMfgProductQuery('Toluene (تولوئن)');
                  setMfgCompanyQuery('');
                  setMfgCasGradeQuery('108-88-3');
                  setMfgCompareCompany('');
                  setMfgDocStandard('SDS_16_GHS');
                }}
                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 font-bold cursor-pointer"
              >
                بدون نام شرکت: تولوئن CAS 108-88-3 (ترجمه از ۳ سایت خارجی)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMfgProductQuery('Mobilgear 600 XP 220');
                  setMfgCompanyQuery('ExxonMobil / Mobil');
                  setMfgCasGradeQuery('ISO VG 220 (64742-54-7)');
                  setMfgCompareCompany('پرشین ساین');
                  setMfgDocStandard('SDS_16_GHS');
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Mobilgear 600 XP 220 — شرکت Mobil (مقایسه با پرشین ساین)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMfgProductQuery('روغن چرخ‌دنده صنعتی ISO VG 220');
                  setMfgCompanyQuery('شرکت پرشین ساین');
                  setMfgCasGradeQuery('ISO VG 220');
                  setMfgCompareCompany('ExxonMobil');
                  setMfgDocStandard('SDS_16_GHS');
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                روغن دنده ISO VG 220 — شرکت پرشین ساین
              </button>
              <button
                type="button"
                onClick={() => {
                  setMfgProductQuery('Acetone EMSURE ACS, ISO');
                  setMfgCompanyQuery('Merck KGaA');
                  setMfgCasGradeQuery('67-64-1');
                  setMfgCompareCompany('');
                  setMfgDocStandard('MSDS_9');
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Acetone — شرکت Merck (قالب MSDS ۹ بخشی)
              </button>
            </div>

            <form onSubmit={handleManufacturerSdsSearch} className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
              <div className="md:col-span-3">
                <label className="block text-slate-700 font-bold mb-1">نام ماده یا محصول صنعتی *</label>
                <input
                  type="text"
                  value={mfgProductQuery}
                  onChange={e => setMfgProductQuery(e.target.value)}
                  placeholder="مثال: استون، سود سوزآور یا Mobilgear 600 XP"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-teal-600"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-slate-700 font-bold mb-1">
                  شرکت تولیدکننده <span className="text-teal-700 font-normal">(اختیاری)</span>
                </label>
                <input
                  type="text"
                  value={mfgCompanyQuery}
                  onChange={e => setMfgCompanyQuery(e.target.value)}
                  placeholder="خالی = جستجو از ۳ سایت خارجی | یا مثلاً Mobil، پرشین ساین"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-teal-600"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-slate-700 font-bold mb-1">کد CAS / گرید (اختیاری)</label>
                <input
                  type="text"
                  value={mfgCasGradeQuery}
                  onChange={e => setMfgCasGradeQuery(e.target.value)}
                  placeholder="1310-73-2 / VG 220"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-teal-600"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-slate-700 font-bold mb-1">مقایسه خلوص با شرکت (اختیاری)</label>
                <input
                  type="text"
                  value={mfgCompareCompany}
                  onChange={e => setMfgCompareCompany(e.target.value)}
                  placeholder="مثال: پرشین ساین یا Mobil"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-teal-600"
                />
              </div>
              <div className="md:col-span-2 flex flex-col justify-between">
                <label className="block text-slate-700 font-bold mb-1">استاندارد برگه</label>
                <select
                  value={mfgDocStandard}
                  onChange={e => setMfgDocStandard(e.target.value as 'SDS_16_GHS' | 'MSDS_9')}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-900 focus:outline-none focus:border-teal-600"
                >
                  <option value="SDS_16_GHS">SDS ۱۶ بخشی GHS</option>
                  <option value="MSDS_9">MSDS ۹ بخشی</option>
                </select>
              </div>

              <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-[11px] text-slate-500">
                  {mfgCompanyQuery.trim()
                    ? 'حالت انتخاب‌شده: جستجوی اختصاصی برگه همان شرکت تولیدکننده و ترجمه کامل بخش‌های انگلیسی به فارسی فنی.'
                    : 'حالت انتخاب‌شده (بدون نام شرکت): جستجوی هم‌زمان در ۳ سایت معتبر خارجی (PubChem NIH، NIOSH/ILO و Sigma-Aldrich/ECHA) و ترجمه کامل به فارسی.'}
                </div>
                <button
                  type="submit"
                  disabled={mfgSearchLoading}
                  className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {mfgSearchLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {mfgCompanyQuery.trim()
                          ? 'جستجو در منابع تولیدکننده و ترجمه به فارسی...'
                          : 'جستجو در ۳ سایت معتبر بین‌المللی و ترجمه به فارسی...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {mfgCompanyQuery.trim()
                          ? 'جستجوی دقیق SDS تولیدکننده و ترجمه فارسی'
                          : 'جستجو از ۳ سایت معتبر بین‌المللی و ترجمه به فارسی'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {mfgSearchError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>{mfgSearchError}</div>
              </div>
            )}

            {/* Live Manufacturer / 3-Site Search Result Preview Card */}
            {liveMfgResult && (
              <div className="rounded-2xl border-2 border-teal-400 bg-teal-50/40 p-4 sm:p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <NFPA704Diamond
                      health={liveMfgResult.item.nfpa.health}
                      flammability={liveMfgResult.item.nfpa.flammability}
                      instability={liveMfgResult.item.nfpa.instability}
                      special={liveMfgResult.item.nfpa.special}
                      size={78}
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 text-white text-[11px] font-bold">
                          <Building2 className="w-3 h-3" />
                          <span>
                            {liveMfgResult.item.sourceVerificationType === 'general_reference'
                              ? `منبع: ${liveMfgResult.item.manufacturerName || liveMfgResult.item.supplier}`
                              : `تولیدکننده: ${liveMfgResult.item.manufacturerName || liveMfgResult.item.supplier}`}
                          </span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            liveMfgResult.item.sourceVerificationType === 'manufacturer_official'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : liveMfgResult.item.sourceVerificationType === 'manufacturer_partial'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-sky-100 text-sky-900 border border-sky-300'
                          }`}
                        >
                          {liveMfgResult.item.sourceVerificationType === 'manufacturer_official'
                            ? 'منبع رسمی شرکت تولیدکننده'
                            : liveMfgResult.item.sourceVerificationType === 'manufacturer_partial'
                            ? 'تطبیق برند و مشخصات تولیدکننده'
                            : 'استخراج از ۳ سایت معتبر بین‌المللی (تولیدکننده نامشخص)'}
                        </span>
                        {liveMfgResult.item.translatedFromEnglish && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 border border-indigo-200 text-[11px] font-bold">
                            <Languages className="w-3 h-3" />
                            <span>
                              {liveMfgResult.item.sourceVerificationType === 'general_reference'
                                ? 'ترجمه‌شده از منابع انگلیسی به فارسی'
                                : 'ترجمه‌شده از SDS انگلیسی به فارسی'}
                            </span>
                          </span>
                        )}
                      </div>

                      <h4 className="text-base font-black text-slate-900">{liveMfgResult.item.tradeName}</h4>
                      <div className="text-xs font-mono text-slate-600 tabular-nums">
                        {liveMfgResult.item.chemicalName} · CAS: {liveMfgResult.item.casNumber} · {liveMfgResult.item.unNumber}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewTemplate(liveMfgResult);
                        setPreviewDocTab(mfgDocStandard === 'MSDS_9' ? 'msds9' : 'sds16');
                      }}
                      className="px-3 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>پیش‌نمایش کامل برگه فارسی</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveCustomTemplate(liveMfgResult)}
                      className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>ذخیره در کاتالوگ پیشنهادی</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleImportSuggested(liveMfgResult)}
                      className="px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>افزودن به انبار شرکت</span>
                    </button>
                  </div>
                </div>

                {liveMfgResult.item.purityAndAdditiveNotes && (
                  <div className="p-3 rounded-xl bg-white border border-teal-200 text-xs text-slate-700 leading-relaxed space-y-2">
                    <div className="font-bold text-teal-900">
                      تحلیل مواد اولیه، درجه خلوص و تفاوت فرمولاسیون این تولیدکننده با برگه‌های عمومی (NIOSH/WHO/CCOHS):
                    </div>
                    <p>{liveMfgResult.item.purityAndAdditiveNotes}</p>
                    {liveMfgResult.item.manufacturerVarianceHighlights &&
                      liveMfgResult.item.manufacturerVarianceHighlights.length > 0 && (
                        <ul className="list-disc pr-5 space-y-1 text-slate-700 pt-1">
                          {liveMfgResult.item.manufacturerVarianceHighlights.map((hl, idx) => (
                            <li key={idx}>{hl}</li>
                          ))}
                        </ul>
                      )}
                  </div>
                )}

                {liveMfgResult.item.sourceReferences && liveMfgResult.item.sourceReferences.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-bold text-slate-700">منابع مستند استخراج‌شده:</span>
                    {liveMfgResult.item.sourceReferences.map((ref, idx) => (
                      <a
                        key={`${ref.uri}_${idx}`}
                        href={ref.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-teal-400 text-teal-800 font-medium"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span className="truncate max-w-[240px]">{ref.title || ref.uri}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Local & Saved Catalog Filter Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  کاتالوگ برگه‌های آماده و ذخیره‌شده تولیدکنندگان (SDS ۱۶ بخشی، MSDS ۹ بخشی و فرم کارگری)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  شامل نمونه‌های مقایسه‌ای تولیدکنندگان مختلف (مانند Mobilgear از شرکت ExxonMobil در مقایسه با روغن دنده شرکت پرشین ساین) و برگه‌های ذخیره‌شده توسط شما با کد CAS/UN و لوزی NFPA 704.
                </p>
              </div>
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                <input
                  type="text"
                  value={suggestedSearch}
                  onChange={e => setSuggestedSearch(e.target.value)}
                  placeholder="جستجو بر اساس نام، شرکت تولیدکننده (Mobil / پرشین ساین)، CAS..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {suggestedCategories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSuggestedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                    suggestedCategory === cat
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredSuggested.map(tpl => {
              const item = tpl.item;
              const isCustomSaved = tpl.templateId.startsWith('tpl_ai_');
              const alreadyInInventory = chemicals.some(
                c => c.casNumber && c.casNumber === item.casNumber && c.tradeName === item.tradeName
              );
              return (
                <div
                  key={tpl.templateId}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-teal-700 font-bold">{tpl.categoryFa}</span>
                          {item.translatedFromEnglish && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold">
                              <Languages className="w-2.5 h-2.5" />
                              <span>ترجمه انگلیسی→فارسی</span>
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-black text-slate-900 leading-snug">{item.tradeName}</h4>
                        <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                          {item.chemicalName} · {item.casNumber} · {item.unNumber}
                        </div>
                        <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                          <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
                          <span>تولیدکننده: {item.manufacturerName || item.supplier}</span>
                        </div>
                      </div>
                      <NFPA704Diamond
                        health={item.nfpa.health}
                        flammability={item.nfpa.flammability}
                        instability={item.nfpa.instability}
                        special={item.nfpa.special}
                        size={74}
                      />
                    </div>

                    <div className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-2.5 space-y-1.5">
                      <div>
                        <strong className="text-slate-800">لوزی خطر NFPA 704:</strong>{' '}
                        <span className="font-mono tabular-nums">
                          سلامت {toPersianDigits(item.nfpa.health)} / اشتعال {toPersianDigits(item.nfpa.flammability)} / واکنش {toPersianDigits(item.nfpa.instability)}
                          {item.nfpa.special ? ` / خاص: ${item.nfpa.special}` : ''}
                        </span>
                      </div>
                      <div>
                        <strong className="text-slate-800">اسناد آماده:</strong> SDS ۱۶ بخشی GHS + MSDS ۹ بخشی + فرم ساده کارگری
                      </div>
                      {item.purityAndAdditiveNotes && (
                        <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2 line-clamp-3">
                          <strong className="text-slate-800">خلوص و ویژگی سازنده: </strong>
                          {item.purityAndAdditiveNotes}
                        </div>
                      )}
                      {alreadyInInventory && (
                        <div className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>هم‌اکنون در انبار شرکت موجود است</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewTemplate(tpl);
                        setPreviewDocTab('sds16');
                      }}
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>پیش‌نمایش برگه</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleImportSuggested(tpl)}
                      className="flex-1 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>افزودن به انبار</span>
                    </button>
                    {isCustomSaved && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomTemplate(tpl.templateId)}
                        title="حذف از برگه‌های ذخیره‌شده"
                        className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: REGULATORY GUIDE (MSDS, 16-SECTION SDS, WHMIS 3-YEAR, NFPA)    */}
      {/* ===================================================================== */}
      {mainTab === 'guide' && <ChemicalStandardsGuideTab />}

      {/* ===================================================================== */}
      {/* MODAL 1: PREVIEW SUGGESTED CHEMICAL SDS / MSDS / WORKER CARD          */}
      {/* ===================================================================== */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <NFPA704Diamond
                  health={previewTemplate.item.nfpa.health}
                  flammability={previewTemplate.item.nfpa.flammability}
                  instability={previewTemplate.item.nfpa.instability}
                  special={previewTemplate.item.nfpa.special}
                  size={64}
                />
                <div>
                  <h3 className="text-base font-black text-slate-900">{previewTemplate.item.tradeName}</h3>
                  <div className="text-xs font-mono text-slate-500 tabular-nums">
                    {previewTemplate.item.chemicalName} · CAS: {previewTemplate.item.casNumber} · {previewTemplate.item.unNumber}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setPreviewDocTab('sds16')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  previewDocTab === 'sds16' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                برگه SDS (۱۶ بخشی GHS)
              </button>
              <button
                type="button"
                onClick={() => setPreviewDocTab('msds9')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  previewDocTab === 'msds9' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                برگه MSDS (۹ بخشی)
              </button>
              <button
                type="button"
                onClick={() => setPreviewDocTab('worker')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  previewDocTab === 'worker' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                فرم ساده کارگری (۴–۵ بخشی)
              </button>
              <button
                type="button"
                onClick={() => setPreviewDocTab('overview')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  previewDocTab === 'overview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                تفسیر لوزی NFPA 704
              </button>
            </div>

            {(() => {
              const tempChem: ChemicalItem = {
                ...previewTemplate.item,
                id: previewTemplate.templateId,
                companyId: 'preview'
              };
              if (previewDocTab === 'sds16') return <ChemicalSds16Viewer chemical={tempChem} />;
              if (previewDocTab === 'msds9') return <ChemicalMsds9Viewer chemical={tempChem} />;
              if (previewDocTab === 'worker') return <ChemicalWorkerCardViewer chemical={tempChem} />;
              return <NFPA704InterpretationPanel nfpa={tempChem.nfpa} />;
            })()}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                بستن
              </button>
              <button
                type="button"
                onClick={() => handleImportSuggested(previewTemplate)}
                className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن به انبار شرکت با برگه کامل</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: ADD / EDIT CHEMICAL + LIVE INTERACTIVE NFPA 704 BUILDER      */}
      {/* ===================================================================== */}
      {showAddEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="text-base font-black text-slate-900">
                {editingChemId ? 'ویرایش و به‌روزرسانی برگه SDS / MSDS ماده شیمیایی' : 'ثبت ماده شیمیایی جدید و رسم لوزی خطر NFPA 704'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddEditModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {!editingChemId && (
                <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className="font-bold text-teal-950 whitespace-nowrap">پر کردن سریع از مواد پیشنهادی:</span>
                  <select
                    defaultValue=""
                    onChange={e => {
                      if (e.target.value) applyTemplateToForm(e.target.value);
                    }}
                    className="flex-1 bg-white border border-teal-300 rounded-lg px-3 py-1.5 text-slate-900"
                  >
                    <option value="">-- انتخاب ماده شیمیایی مرجع (اختیاری) --</option>
                    {allSuggestedTemplates.map(t => (
                      <option key={t.templateId} value={t.templateId}>
                        {t.item.tradeName} ({t.item.manufacturerName || t.item.supplier} · CAS: {t.item.casNumber})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">نام تجاری کالا *</label>
                  <input
                    type="text"
                    value={formTrade}
                    onChange={e => setFormTrade(e.target.value)}
                    required
                    placeholder="مثال: استون صنعتی ۹۹٪"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">نام علمی / شیمیایی *</label>
                  <input
                    type="text"
                    value={formChem}
                    onChange={e => setFormChem(e.target.value)}
                    required
                    placeholder="Acetone"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">شماره CAS</label>
                  <input
                    type="text"
                    value={formCas}
                    onChange={e => setFormCas(e.target.value)}
                    placeholder="67-64-1"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">شماره UN</label>
                  <input
                    type="text"
                    value={formUn}
                    onChange={e => setFormUn(e.target.value)}
                    placeholder="UN 1090"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">موجودی (کیلوگرم)</label>
                  <SmartNumberInput
                    min={0}
                    value={formQty}
                    onTextChange={setFormQty}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">تأمین‌کننده مجاز</label>
                  <input
                    type="text"
                    value={formSupplier}
                    onChange={e => setFormSupplier(e.target.value)}
                    placeholder="نام شرکت سازنده/تأمین‌کننده"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">محل نگهداری / انبار</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={e => setFormLocation(e.target.value)}
                    placeholder="مثال: انبار مواد شیمیایی - کابینت ضدحریق"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">طبقه‌بندی خطر (Hazard Class)</label>
                  <input
                    type="text"
                    value={formHazardClass}
                    onChange={e => setFormHazardClass(e.target.value)}
                    placeholder="مثال: کلاس ۳ - مایع قابل اشتعال"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
              </div>

              {/* Document Type & 3-Year Revision Tracking */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">استاندارد برگه اطلاعات ایمنی</label>
                    <select
                      value={formDocStandard}
                      onChange={e => setFormDocStandard(e.target.value as ChemicalDocStandard)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900"
                    >
                      <option value="SDS_16_GHS">SDS کامل (۱۶ بخشی سازگار با GHS)</option>
                      <option value="MSDS_9">MSDS کلاسیک (۹ بخشی الزامی)</option>
                      <option value="MSDS_SIMPLE_WORKER">فرم ساده کارگری (۴–۵ بخشی)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">تاریخ تهیه / آخرین بازنگری (میلادی) *</label>
                    <input
                      type="date"
                      value={formRevisionDate}
                      onChange={e => setFormRevisionDate(e.target.value)}
                      required
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">تهیه و تایید فنی توسط</label>
                    <input
                      type="text"
                      value={formPreparedBy}
                      onChange={e => setFormPreparedBy(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900"
                    />
                  </div>
                </div>
                <div
                  className={`text-[11px] font-bold flex items-center gap-1.5 ${
                    formFreshness.status === 'expired'
                      ? 'text-rose-700'
                      : formFreshness.status === 'expiring_soon'
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>پایش قانون ۳ ساله WHMIS: {formFreshness.labelFa} — {formFreshness.detailFa}</span>
                </div>
              </div>

              {/* Live NFPA 704 Diamond Builder */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center gap-5">
                <div className="flex flex-col items-center shrink-0">
                  <div className="text-[11px] font-bold text-slate-600 mb-1.5">پیش‌نمایش زنده NFPA 704</div>
                  <NFPA704Diamond
                    health={formHealth}
                    flammability={formFlammability}
                    instability={formInstability}
                    special={formSpecial}
                    size={104}
                  />
                </div>
                <div className="flex-1 w-full space-y-2.5">
                  <div className="font-extrabold text-slate-800">امتیازهای استاندارد لوزی خطر NFPA 704 (۰ تا ۴):</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-blue-700 font-bold mb-1">سلامت (آبی)</label>
                      <select
                        value={formHealth}
                        onChange={e => setFormHealth(Number(e.target.value) as 0 | 1 | 2 | 3 | 4)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-1.5 font-bold font-mono"
                      >
                        {[0, 1, 2, 3, 4].map(n => (
                          <option key={n} value={n}>{toPersianDigits(n)}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-red-700 font-bold mb-1">اشتعال (قرمز)</label>
                      <select
                        value={formFlammability}
                        onChange={e => setFormFlammability(Number(e.target.value) as 0 | 1 | 2 | 3 | 4)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-1.5 font-bold font-mono"
                      >
                        {[0, 1, 2, 3, 4].map(n => (
                          <option key={n} value={n}>{toPersianDigits(n)}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-amber-700 font-bold mb-1">واکنش‌پذیری (زرد)</label>
                      <select
                        value={formInstability}
                        onChange={e => setFormInstability(Number(e.target.value) as 0 | 1 | 2 | 3 | 4)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-1.5 font-bold font-mono"
                      >
                        {[0, 1, 2, 3, 4].map(n => (
                          <option key={n} value={n}>{toPersianDigits(n)}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-800 font-bold mb-1">خاص (سفید)</label>
                      <select
                        value={formSpecial}
                        onChange={e => setFormSpecial(e.target.value as '' | 'W' | 'OX' | 'SA')}
                        className="w-full bg-white border border-slate-300 rounded-lg p-1.5 font-bold font-mono"
                      >
                        <option value="">بدون کد (-)</option>
                        <option value="W">W (واکنش شدید با آب)</option>
                        <option value="OX">OX (اکسیدکننده)</option>
                        <option value="SA">SA (گاز خفه‌کننده ساده)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* GHS Pictograms Multi-Select */}
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">نمادهای خطر GHS روی برچسب و بخش ۲ SDS:</label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.values(GHS_PICTOGRAM_META).map(g => {
                    const active = formPictograms.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleFormPictogram(g.id)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                          active
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {g.shortFa}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">مواد ناسازگار (جداشده با کاما)</label>
                  <input
                    type="text"
                    value={formIncomp}
                    onChange={e => setFormIncomp(e.target.value)}
                    placeholder="آب، اکسیدکننده‌های قوی، اسیدها"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">تجهیزات حفاظت فردی PPE (جداشده با کاما)</label>
                  <input
                    type="text"
                    value={formPpeText}
                    onChange={e => setFormPpeText(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">متن خلاصه برچسب ایمنی روی محصول (Label)</label>
                <input
                  type="text"
                  value={formLabelSummary}
                  onChange={e => setFormLabelSummary(e.target.value)}
                  placeholder="هشدار سریع روی بشکه یا ظرف (متفاوت از برگه جامع SDS)"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">کمک‌های اولیه تخصصی (بخش ۴ SDS / بخش ۸ MSDS)</label>
                  <textarea
                    value={formFirstAid}
                    onChange={e => setFormFirstAid(e.target.value)}
                    rows={2}
                    placeholder="در صورت تماس چشمی حداقل ۲۰ دقیقه با چشم‌شوی اضطراری شستشو داده شود..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                  <InlineFieldRuleAlert moduleKey="mod-chem" fieldLabel="دستورالعمل کمک‌های اولیه فوری" value={formFirstAid} />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">کمک اولیه ساده کارگری (بدون اصطلاحات پیچیده)</label>
                  <textarea
                    value={formWorkerSimpleFirstAid}
                    onChange={e => setFormWorkerSimpleFirstAid(e.target.value)}
                    rows={2}
                    placeholder="مثال: فوری پوست را با آب زیاد بشویید؛ به جای اصطلاح ۲۰۰ سی‌سی از «یک لیوان آب» استفاده کنید..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">توضیح خطرات عمومی به زبان ساده برای کارگر (اختیاری)</label>
                <input
                  type="text"
                  value={formWorkerSimpleHazards}
                  onChange={e => setFormWorkerSimpleHazards(e.target.value)}
                  placeholder="اگر روی پوست بریزد می‌سوزاند یا بخار آن باعث سرگیجه و آتش‌سوزی می‌شود..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddEditModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold cursor-pointer"
                >
                  {editingChemId ? 'ذخیره تغییرات و به‌روزرسانی' : 'ثبت ماده و تولید برگه‌های SDS/MSDS'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: PRODUCT SAFETY LABEL + QR (تفاوت برچسب محصول با MSDS/SDS)   */}
      {/* ===================================================================== */}
      {showLabelModal && selectedChemical && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-teal-700" />
                <h4 className="font-black text-slate-900 text-sm">برچسب ایمنی روی محصول (Product Label) و QR دسترسی به SDS</h4>
              </div>
              <button type="button" onClick={() => setShowLabelModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Actual Printable Chemical Drum Label Card */}
            <div className="rounded-xl border-2 border-slate-900 p-4 space-y-3 bg-white">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
                <div className="space-y-1">
                  <div className="text-base font-black text-slate-900">{selectedChemical.tradeName}</div>
                  <div className="text-xs font-mono text-slate-600 tabular-nums">
                    {selectedChemical.chemicalName} · CAS: {selectedChemical.casNumber} · {selectedChemical.unNumber}
                  </div>
                  <div className="text-xs font-extrabold text-rose-700">
                    {selectedChemical.nfpa.health >= 3 || selectedChemical.nfpa.flammability >= 3 ? 'کلمه هشدار: خطر (DANGER)' : 'کلمه هشدار: احتیاط (WARNING)'}
                  </div>
                </div>
                <NFPA704Diamond
                  health={selectedChemical.nfpa.health}
                  flammability={selectedChemical.nfpa.flammability}
                  instability={selectedChemical.nfpa.instability}
                  special={selectedChemical.nfpa.special}
                  size={82}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1.5 text-[11px] text-slate-700 leading-relaxed flex-1">
                  <p>{selectedChemical.productLabelSummary || selectedChemical.hazardClass}</p>
                  <div>
                    <strong>PPE الزامی:</strong> {selectedChemical.ppeRequired.join('، ')}
                  </div>
                  <div className="font-mono text-[10px] text-slate-500">
                    اسکن جهت باز کردن فوری برگه ۱۶ بخشی SDS و فرم کارگری
                  </div>
                </div>
                <div className="w-24 h-24 rounded-xl bg-slate-900 p-2 flex flex-col items-center justify-center text-white shrink-0">
                  <QrCode className="w-16 h-16 text-teal-400" />
                  <div className="text-[8px] font-mono text-slate-300 mt-0.5 truncate max-w-full">
                    {selectedChemical.id}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-700 flex items-start gap-2 leading-relaxed">
              <Info className="w-4 h-4 text-slate-600 mt-0.5 shrink-0" />
              <span>
                <strong>تفاوت برچسب محصول با MSDS/SDS:</strong> این برچسب روی بشکه یا ظرف برای هشدار فوری نصب می‌شود، اما <strong>برگه SDS / MSDS</strong> رفرنس جامع تهیه این برچسب بوده و حاوی تمام جزئیات ایمنی، کمک‌های اولیه و دفع پسماند است.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>چاپ برچسب بشکه</span>
              </button>
              <button
                type="button"
                onClick={() => setShowLabelModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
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
