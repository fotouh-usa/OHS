// ============================================================================
// MOD-ERG: Ergonomics & Musculoskeletal Disorders (MSDs) Module
// ماژول جامع ارگونومی و اختلالات اسکلتی-عضلانی (۷ بخش مستقل + ۹ روش استاندارد)
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckSquare,
  ClipboardList,
  FileBarChart,
  HeartPulse,
  LayoutDashboard,
  PlusCircle,
  Settings
} from 'lucide-react';
import {
  CAPANavIntent,
  Company,
  ErgoActivityCatalogItem,
  ErgoAssessmentRecord,
  ErgoMethodDefinition,
  UserProfile
} from '../../types';
import { db } from '../../services/storage';
import { ErgoDashboardTab } from './ergonomics/ErgoDashboardTab';
import { ErgoAssessmentWizard } from './ergonomics/ErgoAssessmentWizard';
import { ErgoAssessmentsListTab } from './ergonomics/ErgoAssessmentsListTab';
import { ErgoActivitiesTab } from './ergonomics/ErgoActivitiesTab';
import { ErgoActionsTab } from './ergonomics/ErgoActionsTab';
import { ErgoReportsTab } from './ergonomics/ErgoReportsTab';
import { ErgoMethodSettingsTab } from './ergonomics/ErgoMethodSettingsTab';
import { toPersianDigits } from '../../utils/persianDate';

interface ErgonomicsViewProps {
  currentUser?: UserProfile;
  currentCompany?: Company;
  onOpenCapa?: (intent: CAPANavIntent) => void;
  onDataChanged?: () => void;
}

type ErgoMenuTab =
  | 'dashboard'
  | 'new_assessment'
  | 'assessments_list'
  | 'activities'
  | 'actions'
  | 'reports'
  | 'settings';

export const ErgonomicsView: React.FC<ErgonomicsViewProps> = ({
  currentUser: propUser,
  currentCompany: propCompany,
  onOpenCapa,
  onDataChanged
}) => {
  const currentUser = useMemo(() => propUser || db.getCurrentUser(), [propUser]);
  const currentCompany = useMemo(() => propCompany || db.getActiveCompany(), [propCompany]);

  const [activeTab, setActiveTab] = useState<ErgoMenuTab>('dashboard');
  const [assessments, setAssessments] = useState<ErgoAssessmentRecord[]>(() =>
    db.getErgoV2Assessments(currentCompany.id)
  );
  const [methods, setMethods] = useState<ErgoMethodDefinition[]>(() =>
    db.getErgoV2Methods(currentCompany.id)
  );
  const [activities, setActivities] = useState<ErgoActivityCatalogItem[]>(() =>
    db.getErgoV2Activities(currentCompany.id)
  );

  // Active selection contexts when jumping between tabs
  const [editingRecord, setEditingRecord] = useState<ErgoAssessmentRecord | null>(null);
  const [prefillActivity, setPrefillActivity] = useState<ErgoActivityCatalogItem | null>(null);
  const [wizardKey, setWizardKey] = useState<number>(0);
  const [selectedReportRecord, setSelectedReportRecord] = useState<ErgoAssessmentRecord | null>(null);
  const [selectedActionsAssessmentId, setSelectedActionsAssessmentId] = useState<string | undefined>(
    undefined
  );

  const reloadAll = () => {
    setAssessments([...db.getErgoV2Assessments(currentCompany.id)]);
    setMethods([...db.getErgoV2Methods(currentCompany.id)]);
    setActivities([...db.getErgoV2Activities(currentCompany.id)]);
    onDataChanged?.();
  };

  const handleStartNew = (activity?: ErgoActivityCatalogItem) => {
    setEditingRecord(null);
    setPrefillActivity(activity || null);
    setWizardKey(k => k + 1);
    setActiveTab('new_assessment');
  };

  const handleOpenAssessment = (id: string) => {
    const found = db.getErgoV2AssessmentById(id, currentCompany.id);
    if (!found) return;
    setEditingRecord(found);
    setPrefillActivity(null);
    setWizardKey(k => k + 1);
    setActiveTab('new_assessment');
  };

  const handleCreateRevision = (sourceId: string) => {
    const rev = db.createErgoV2Revision(sourceId);
    if (!rev) return;
    reloadAll();
    setEditingRecord(rev);
    setPrefillActivity(null);
    setWizardKey(k => k + 1);
    setActiveTab('new_assessment');
  };

  const handleDeleteDraft = (id: string) => {
    db.deleteErgoV2Assessment(id);
    reloadAll();
  };

  const handleSavedAssessment = (saved: ErgoAssessmentRecord) => {
    setEditingRecord(saved);
    reloadAll();
  };

  const handleOpenReport = (record: ErgoAssessmentRecord) => {
    setSelectedReportRecord(record);
    setActiveTab('reports');
  };

  const handleOpenActionsFor = (assessmentId: string) => {
    setSelectedActionsAssessmentId(assessmentId);
    setActiveTab('actions');
  };

  const handleSaveMethods = (next: ErgoMethodDefinition[]) => {
    db.saveErgoV2Methods(next, currentCompany.id);
    setMethods([...next]);
    onDataChanged?.();
  };

  const handleSaveActivity = (act: ErgoActivityCatalogItem) => {
    db.saveErgoV2Activity(act);
    setActivities([...db.getErgoV2Activities(currentCompany.id)]);
    onDataChanged?.();
  };

  const handleDeleteActivity = (id: string) => {
    db.deleteErgoV2Activity(id);
    setActivities([...db.getErgoV2Activities(currentCompany.id)]);
  };

  const openActionsCount = useMemo(
    () =>
      assessments.reduce(
        (sum, a) =>
          sum + a.correctiveActions.filter(ca => ca.status !== 'verified' && ca.status !== 'implemented').length,
        0
      ),
    [assessments]
  );

  const navItems: {
    id: ErgoMenuTab;
    label: string;
    icon: React.ElementType;
    count?: number;
  }[] = [
    { id: 'dashboard', label: 'داشبورد ارگونومی', icon: LayoutDashboard },
    { id: 'new_assessment', label: editingRecord ? 'پرونده ارزیابی فعال' : 'ارزیابی جدید', icon: PlusCircle },
    { id: 'assessments_list', label: 'فهرست ارزیابی‌ها', icon: ClipboardList, count: assessments.length },
    { id: 'activities', label: 'فعالیت‌ها و مشاغل', icon: Briefcase, count: activities.length },
    { id: 'actions', label: 'اقدامات اصلاحی', icon: CheckSquare, count: openActionsCount },
    { id: 'reports', label: 'گزارش‌ها', icon: FileBarChart },
    { id: 'settings', label: 'تنظیمات روش‌ها و معیارها', icon: Settings }
  ];

  return (
    <div className="space-y-5">
      {/* Unified Module Header & 7-Section Ergonomics Navigation (hidden in print) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900">
                ارگونومی و اختلالات اسکلتی-عضلانی
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                ارزیابی علمی فعالیت‌های کاری با روش‌های مستقل (RULA، REBA، WERA، OWAS و NIOSH)، ثبت فریم و پیگیری CAPA
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-2 shrink-0">
            <span>{currentCompany.nameFa}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{toPersianDigits(methods.filter(m => m.configStatus === 'validated_configured').length)} روش اعتبارسنجی‌شده</span>
          </div>
        </div>

        {/* 7-Section Responsive Menu Bar */}
        <nav
          aria-label="منوی ماژول ارگونومی"
          className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 overflow-x-auto"
        >
          {navItems.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'new_assessment' && activeTab !== 'new_assessment' && editingRecord) {
                    setActiveTab('new_assessment');
                  } else if (item.id === 'new_assessment' && !editingRecord) {
                    handleStartNew();
                  } else {
                    setActiveTab(item.id);
                  }
                }}
                className={`px-3 py-2 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-emerald-700' : 'text-slate-500'}`} />
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    ({toPersianDigits(item.count)})
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active Tab Content */}
      {activeTab === 'dashboard' && (
        <ErgoDashboardTab
          assessments={assessments}
          methods={methods}
          onStartNew={() => handleStartNew()}
          onOpenAssessment={handleOpenAssessment}
          onOpenActionsTab={() => setActiveTab('actions')}
        />
      )}

      {activeTab === 'new_assessment' && (
        <ErgoAssessmentWizard
          key={wizardKey}
          initialRecord={editingRecord}
          prefillActivity={prefillActivity}
          allAssessments={assessments}
          methods={methods}
          currentCompany={currentCompany}
          currentUser={currentUser}
          onSaved={handleSavedAssessment}
          onCreateRevision={handleCreateRevision}
          onOpenReport={handleOpenReport}
          onOpenActions={handleOpenActionsFor}
        />
      )}

      {activeTab === 'assessments_list' && (
        <ErgoAssessmentsListTab
          assessments={assessments}
          methods={methods}
          onStartNew={() => handleStartNew()}
          onOpenAssessment={handleOpenAssessment}
          onCreateRevision={handleCreateRevision}
          onDeleteDraft={handleDeleteDraft}
          onOpenReport={handleOpenReport}
        />
      )}

      {activeTab === 'activities' && (
        <ErgoActivitiesTab
          activities={activities}
          assessments={assessments}
          methods={methods}
          currentCompany={currentCompany}
          onSaveActivity={handleSaveActivity}
          onDeleteActivity={handleDeleteActivity}
          onStartAssessmentForActivity={act => handleStartNew(act)}
        />
      )}

      {activeTab === 'actions' && (
        <ErgoActionsTab
          assessments={assessments}
          initialAssessmentId={selectedActionsAssessmentId}
          currentUser={currentUser}
          onUpdatedAssessment={handleSavedAssessment}
          onOpenCapa={onOpenCapa}
          onDataChanged={onDataChanged}
        />
      )}

      {activeTab === 'reports' && (
        <ErgoReportsTab
          assessments={assessments}
          initialRecord={selectedReportRecord}
        />
      )}

      {activeTab === 'settings' && (
        <ErgoMethodSettingsTab
          methods={methods}
          currentUser={currentUser}
          onSaveMethods={handleSaveMethods}
        />
      )}
    </div>
  );
};
