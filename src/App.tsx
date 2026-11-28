// ============================================================================
// IOHSE Master Enterprise Application Shell (Code-Split Lazy Architecture)
// سامانه جامع هوشمند مدیریت بهداشت حرفه‌ای، سلامت شغلی، ایمنی و محیط زیست
// ============================================================================

import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AlertOctagon, Lightbulb, X } from 'lucide-react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import {
  ModuleComplianceBanner,
  extractElementFieldMeta
} from './components/common/ModuleComplianceBanner';
import { db } from './services/storage';
import { getCompanyUnreadHealthCenterCount } from './services/countyPortalDataEngine';
import { evaluateLiveFieldInput, evaluateModuleCompliance } from './services/systemGuideEngine';
import { CAPANavIntent, Company, SystemComplianceViolation, UserProfile } from './types';

// On-demand lazy loading for all 24 enterprise modules so dev reloads, builds, and navigation stay fast
const DashboardView = lazy(() =>
  import('./components/modules/DashboardView').then(m => ({ default: m.DashboardView }))
);
const OccupationalHealthView = lazy(() =>
  import('./components/modules/OccupationalHealthView').then(m => ({
    default: m.OccupationalHealthView
  }))
);
const GISMapView = lazy(() =>
  import('./components/modules/GISMapView').then(m => ({ default: m.GISMapView }))
);
const ChemicalView = lazy(() =>
  import('./components/modules/ChemicalView').then(m => ({ default: m.ChemicalView }))
);
const ErgonomicsView = lazy(() =>
  import('./components/modules/ErgonomicsView').then(m => ({ default: m.ErgonomicsView }))
);
const OccupationalMedicineView = lazy(() =>
  import('./components/modules/OccupationalMedicineView').then(m => ({
    default: m.OccupationalMedicineView
  }))
);
const ClinicView = lazy(() =>
  import('./components/modules/ClinicView').then(m => ({ default: m.ClinicView }))
);
const PermitToWorkView = lazy(() =>
  import('./components/modules/PermitToWorkView').then(m => ({ default: m.PermitToWorkView }))
);
const IncidentView = lazy(() =>
  import('./components/modules/IncidentView').then(m => ({ default: m.IncidentView }))
);
const RiskManagementView = lazy(() =>
  import('./components/modules/RiskManagementView').then(m => ({ default: m.RiskManagementView }))
);
const CAPAView = lazy(() =>
  import('./components/modules/CAPAView').then(m => ({ default: m.CAPAView }))
);
const EmployeeView = lazy(() =>
  import('./components/modules/EmployeeView').then(m => ({ default: m.EmployeeView }))
);
const EquipmentSafetyView = lazy(() =>
  import('./components/modules/EquipmentSafetyView').then(m => ({ default: m.EquipmentSafetyView }))
);
const CountyPlatformView = lazy(() =>
  import('./components/modules/CountyPlatformView').then(m => ({ default: m.CountyPlatformView }))
);
const CompanyHealthCenterView = lazy(() =>
  import('./components/modules/CompanyHealthCenterView').then(m => ({
    default: m.CompanyHealthCenterView
  }))
);
const FeedbackSuggestionsView = lazy(() =>
  import('./components/modules/FeedbackSuggestionsView').then(m => ({
    default: m.FeedbackSuggestionsView
  }))
);
const InspectionsChecklistsView = lazy(() =>
  import('./components/modules/InspectionsChecklistsView').then(m => ({
    default: m.InspectionsChecklistsView
  }))
);
const CompanyOrgView = lazy(() =>
  import('./components/modules/CompanyOrgView').then(m => ({ default: m.CompanyOrgView }))
);
const HazardousJobsView = lazy(() =>
  import('./components/modules/HazardousJobsView').then(m => ({ default: m.HazardousJobsView }))
);
const DocumentsRepositoryView = lazy(() =>
  import('./components/modules/DocumentsRepositoryView').then(m => ({
    default: m.DocumentsRepositoryView
  }))
);
const CommitteeView = lazy(() =>
  import('./components/modules/CommitteeView').then(m => ({ default: m.CommitteeView }))
);
const EmergencyCrisisView = lazy(() =>
  import('./components/modules/EmergencyCrisisView').then(m => ({
    default: m.EmergencyCrisisView
  }))
);
const OtherModulesView = lazy(() =>
  import('./components/modules/OtherModulesView').then(m => ({ default: m.OtherModulesView }))
);

const ModuleLoadingFallback: React.FC = () => (
  <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
    <div className="h-6 w-56 bg-slate-200/70 rounded animate-pulse" />
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className="h-24 bg-slate-100 rounded-lg animate-pulse" />
      <div className="h-24 bg-slate-100 rounded-lg animate-pulse" />
      <div className="h-24 bg-slate-100 rounded-lg animate-pulse" />
    </div>
    <div className="h-44 bg-slate-100 rounded-lg animate-pulse" />
  </div>
);

export function App() {
  const [currentCompany, setCurrentCompany] = useState<Company>(db.getActiveCompany());
  const [currentUser, setCurrentUser] = useState<UserProfile>(db.getCurrentUser());
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [lastWorkshopModule, setLastWorkshopModule] = useState<string>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [capaNavIntent, setCapaNavIntent] = useState<CAPANavIntent | null>(null);

  const isCountyPortal = activeModule === 'mod-county';

  const handleSelectModule = (moduleKey: string) => {
    if (moduleKey !== 'mod-county') {
      setLastWorkshopModule(moduleKey);
    }
    setActiveModule(moduleKey);
  };

  const handleSwitchPortal = (portal: 'workshop' | 'county') => {
    if (portal === 'county') {
      if (activeModule !== 'mod-county') {
        setLastWorkshopModule(activeModule);
      }
      setActiveModule('mod-county');
    } else {
      setActiveModule(lastWorkshopModule === 'mod-county' ? 'dashboard' : lastWorkshopModule);
    }
  };

  const handleOpenCapa = (intent: CAPANavIntent) => {
    setCapaNavIntent(intent);
    setLastWorkshopModule('mod-capa');
    setActiveModule('mod-capa');
  };

  // Reactive ticks for System Guide & universal compliance re-evaluation
  const [guideVersion, setGuideVersion] = useState(0);
  const [liveFieldViolations, setLiveFieldViolations] = useState<SystemComplianceViolation[]>([]);
  const inputDebounceRef = useRef<number | null>(null);

  // Refresh counts on company or data changes
  const [activePermitsCount, setActivePermitsCount] = useState(
    () => db.getPermits().filter(p => p.status === 'active').length
  );
  const [openCapasCount, setOpenCapasCount] = useState(
    () => db.getCAPAs().filter(c => c.status !== 'closed').length
  );
  const [hazardAlertsCount, setHazardAlertsCount] = useState(
    () => db.getHazards().filter(h => h.isExceeded).length
  );
  const [clinicVisitsCount, setClinicVisitsCount] = useState(() => db.getClinicVisits().length);
  const [healthCenterAlertsCount, setHealthCenterAlertsCount] = useState(() =>
    getCompanyUnreadHealthCenterCount(db.getActiveCompanyId())
  );

  const refreshCounts = () => {
    setActivePermitsCount(db.getPermits().filter(p => p.status === 'active').length);
    setOpenCapasCount(db.getCAPAs().filter(c => c.status !== 'closed').length);
    setHazardAlertsCount(db.getHazards().filter(h => h.isExceeded).length);
    setClinicVisitsCount(db.getClinicVisits().length);
    setHealthCenterAlertsCount(getCompanyUnreadHealthCenterCount(db.getActiveCompanyId()));
  };

  // Clear stale live field warnings when changing module or company
  useEffect(() => {
    setLiveFieldViolations([]);
    return () => {
      if (inputDebounceRef.current) {
        window.clearTimeout(inputDebounceRef.current);
      }
    };
  }, [activeModule, currentCompany.id]);

  // Evaluate approved regulations, issued instructions & record defects for the active module
  const complianceReport = useMemo(
    () => evaluateModuleCompliance(activeModule),
    [activeModule, currentCompany.id, guideVersion, activePermitsCount, openCapasCount, hazardAlertsCount]
  );

  const handleCompanyChange = (companyId: string) => {
    db.setActiveCompany(companyId);
    setCurrentCompany(db.getActiveCompany());
    refreshCounts();
    setGuideVersion(v => v + 1);
  };

  const handleUserChange = (user: UserProfile) => {
    db.setCurrentUser(user);
    setCurrentUser(user);
    setGuideVersion(v => v + 1);
  };

  const handleQuickAction = (actionType: 'incident' | 'permit' | 'hazard' | 'clinic') => {
    switch (actionType) {
      case 'incident':
        setActiveModule('mod-inc');
        break;
      case 'permit':
        setActiveModule('mod-ptw');
        break;
      case 'hazard':
        setActiveModule('mod-oh');
        break;
      case 'clinic':
        setActiveModule('mod-clinic');
        break;
    }
  };

  // Universal Live Field Compliance Monitor across ALL modules and fields
  const runFieldComplianceCheck = (target: HTMLElement | null) => {
    if (!target) return;
    try {
      const meta = extractElementFieldMeta(target);
      if (!meta) return;

      const fieldViolations = evaluateLiveFieldInput(activeModule, meta);

      // Highlight / unhighlight DOM field visually in red on violation
      if (fieldViolations.length > 0) {
        target.classList.add('!border-rose-500', '!ring-2', '!ring-rose-400/50', '!bg-rose-50/40');
      } else {
        target.classList.remove('!border-rose-500', '!ring-2', '!ring-rose-400/50', '!bg-rose-50/40');
      }

      setLiveFieldViolations(prev => {
        const key = `${meta.label}::${meta.name}`;
        const others = prev.filter(
          v => `${v.fieldLabelFa}::${v.fieldKey}` !== key && v.fieldLabelFa !== meta.label
        );
        const next =
          fieldViolations.length === 0 ? others : [...fieldViolations, ...others].slice(0, 6);

        if (
          prev.length === next.length &&
          prev.every(
            (item, idx) =>
              item.id === next[idx].id && item.detectedValue === next[idx].detectedValue
          )
        ) {
          return prev;
        }
        return next;
      });
    } catch {
      // Never block native typing if compliance inspection encounters an edge DOM element
    }
  };

  // Debounced input compliance check so rapid typing stays smooth across large forms
  const handleUniversalInputCapture = (e: React.SyntheticEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (inputDebounceRef.current) {
      window.clearTimeout(inputDebounceRef.current);
    }
    inputDebounceRef.current = window.setTimeout(() => {
      runFieldComplianceCheck(target);
    }, 180);
  };

  const handleUniversalChangeCapture = (e: React.SyntheticEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target instanceof HTMLSelectElement ||
      (target instanceof HTMLInputElement && (target.type === 'checkbox' || target.type === 'radio'))
    ) {
      runFieldComplianceCheck(target);
    }
  };

  const handleUniversalFormSubmit = () => {
    setTimeout(() => {
      refreshCounts();
      setGuideVersion(v => v + 1);
    }, 80);
  };

  // Render Content based on activeModule
  const renderModuleContent = () => {
    switch (activeModule) {
      case 'dashboard':
        return (
          <DashboardView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            currentCompany={currentCompany}
            onNavigate={setActiveModule}
            onQuickAction={handleQuickAction}
            onDataChanged={() => {
              refreshCounts();
              setGuideVersion(v => v + 1);
            }}
          />
        );
      case 'mod-oh':
        return (
          <OccupationalHealthView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            currentCompany={currentCompany}
            onNavigate={setActiveModule}
            onDataChanged={() => {
              refreshCounts();
              setGuideVersion(v => v + 1);
            }}
          />
        );
      case 'mod-gis':
        return <GISMapView key={currentCompany.id} onNavigate={setActiveModule} />;
      case 'mod-org':
        return <CompanyOrgView key={currentCompany.id} onNavigate={setActiveModule} />;
      case 'mod-chem':
        return <ChemicalView />;
      case 'mod-erg':
        return (
          <ErgonomicsView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            currentCompany={currentCompany}
            onOpenCapa={handleOpenCapa}
            onDataChanged={() => {
              refreshCounts();
              setGuideVersion(v => v + 1);
            }}
          />
        );
      case 'mod-ohm':
        return (
          <OccupationalMedicineView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            currentCompany={currentCompany}
          />
        );
      case 'mod-clinic':
        return <ClinicView key={`${currentCompany.id}_${currentUser.id}`} currentUser={currentUser} />;
      case 'mod-ptw':
        return (
          <PermitToWorkView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            onOpenCapa={handleOpenCapa}
          />
        );
      case 'mod-ins':
        return (
          <InspectionsChecklistsView
            key={currentCompany.id}
            onOpenCapa={handleOpenCapa}
          />
        );
      case 'mod-inc':
        return (
          <IncidentView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentCompany={currentCompany}
            onOpenCapa={handleOpenCapa}
            onDataChanged={() => {
              refreshCounts();
              setGuideVersion(v => v + 1);
            }}
          />
        );
      case 'mod-risk':
        return (
          <RiskManagementView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            currentCompany={currentCompany}
            onOpenCapa={handleOpenCapa}
            onNavigate={setActiveModule}
            onDataChanged={() => {
              refreshCounts();
              setGuideVersion(v => v + 1);
            }}
          />
        );
      case 'mod-capa':
        return (
          <CAPAView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            navIntent={capaNavIntent}
            onClearNavIntent={() => setCapaNavIntent(null)}
            onNavigate={setActiveModule}
            onDataChanged={() => {
              refreshCounts();
              setGuideVersion(v => v + 1);
            }}
          />
        );
      case 'mod-emp':
        return <EmployeeView key={currentCompany.id} onNavigate={setActiveModule} />;
      case 'mod-hard':
        return <HazardousJobsView key={currentCompany.id} onNavigate={setActiveModule} />;
      case 'mod-equip':
        return (
          <EquipmentSafetyView
            key={currentCompany.id}
            onNavigate={setActiveModule}
            onOpenCapa={handleOpenCapa}
          />
        );
      case 'mod-county':
        return (
          <CountyPlatformView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            currentCompany={currentCompany}
          />
        );
      case 'mod-health-center':
        return (
          <CompanyHealthCenterView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            currentCompany={currentCompany}
            onDataChanged={() => {
              refreshCounts();
              setGuideVersion(v => v + 1);
            }}
          />
        );
      case 'mod-doc':
        return (
          <DocumentsRepositoryView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            guideVersion={guideVersion}
            onGuideUpdated={() => setGuideVersion(v => v + 1)}
            onNavigate={setActiveModule}
          />
        );
      case 'mod-com':
        return (
          <CommitteeView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            currentCompany={currentCompany}
            onNavigate={setActiveModule}
            onOpenCapa={handleOpenCapa}
            onDataChanged={() => {
              refreshCounts();
              setGuideVersion(v => v + 1);
            }}
          />
        );
      case 'mod-emg':
        return (
          <EmergencyCrisisView
            key={`${currentCompany.id}_${currentUser.id}`}
            currentUser={currentUser}
            currentCompany={currentCompany}
            onNavigate={setActiveModule}
            onOpenCapa={handleOpenCapa}
            onDataChanged={() => {
              refreshCounts();
              setGuideVersion(v => v + 1);
            }}
          />
        );
      case 'mod-feedback':
        return (
          <FeedbackSuggestionsView
            currentUser={currentUser}
            currentCompany={currentCompany}
          />
        );
      default:
        return <OtherModulesView moduleKey={activeModule} guideVersion={guideVersion} />;
    }
  };

  return (
    <div
      className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col antialiased selection:bg-emerald-500 selection:text-white"
      dir="rtl"
    >
      {/* Global Enterprise Top Header */}
      <Header
        currentCompany={currentCompany}
        currentUser={currentUser}
        isCountyPortal={isCountyPortal}
        onSwitchPortal={handleSwitchPortal}
        onCompanyChange={handleCompanyChange}
        onUserChange={handleUserChange}
        onNavigate={handleSelectModule}
        onQuickAction={handleQuickAction}
      />

      {/* Main Workspace — Dedicated Full-Width Shell for Central County Health Portal vs Workshop Sidebar Shell */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-x-hidden">
        {/* Workshop Navigation Sidebar: Hidden completely when Central Occupational Health Network Portal is active */}
        {!isCountyPortal && (
          <Sidebar
            activeModule={activeModule}
            onSelectModule={handleSelectModule}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            counts={{
              activePermits: activePermitsCount,
              openCapas: openCapasCount,
              hazardAlerts: hazardAlertsCount,
              clinicVisitsToday: clinicVisitsCount,
              healthCenterAlerts: healthCenterAlertsCount
            }}
          />
        )}

        {/* Dynamic Main Workspace Container */}
        <main
          className={`flex-1 overflow-y-auto pb-16 min-w-0 ${
            isCountyPortal ? 'p-4 lg:p-7 bg-slate-100/90' : 'p-4 lg:p-6'
          }`}
          onInputCapture={handleUniversalInputCapture}
          onChangeCapture={handleUniversalChangeCapture}
          onSubmitCapture={handleUniversalFormSubmit}
        >
          <div className={isCountyPortal ? 'max-w-[1440px] mx-auto' : 'max-w-7xl mx-auto'}>
            <Suspense fallback={<ModuleLoadingFallback />}>{renderModuleContent()}</Suspense>

            {/* Workshop Compliance Banner (Workshop Mode Only) */}
            {!isCountyPortal && (
              <ModuleComplianceBanner
                moduleKey={activeModule}
                report={complianceReport}
                liveFieldViolations={[]}
                onNavigate={handleSelectModule}
                onDismissLiveViolation={id =>
                  setLiveFieldViolations(prev => prev.filter(v => v.id !== id))
                }
              />
            )}
          </div>
        </main>
      </div>

      {/* Floating Top-Layer RED Field Compliance Warning */}
      {liveFieldViolations.length > 0 && (
        <div className="fixed bottom-4 left-4 z-[70] max-w-md w-[calc(100%-2rem)] space-y-2 pointer-events-auto">
          {liveFieldViolations.slice(0, 2).map(v => (
            <div
              key={v.id}
              role="alert"
              className="rounded-2xl border-2 border-rose-600 bg-rose-50 shadow-2xl p-3.5 text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 font-black text-rose-800">
                  <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>هشدار تخلف از قانون سیستم در فیلد «{v.fieldLabelFa}»</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setLiveFieldViolations(prev => prev.filter(item => item.id !== v.id))
                  }
                  className="text-rose-500 hover:text-rose-800 p-0.5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="font-bold text-rose-700 leading-relaxed">{v.redWarningMessage}</div>
              <div className="p-2 rounded-xl bg-white border border-emerald-300 text-emerald-950 font-bold flex items-start gap-1.5">
                <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{v.correctReminder}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
