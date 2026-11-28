// ============================================================================
// IOHSE Enterprise Sidebar Component (32 Standard Modules)
// ============================================================================

import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building,
  Users,
  HeartPulse,
  Activity,
  Stethoscope,
  FlaskConical,
  Flame,
  FileCheck,
  ShieldAlert,
  AlertOctagon,
  CheckSquare,
  HardHat,
  GraduationCap,
  Briefcase,
  CalendarCheck,
  LifeBuoy,
  GitBranch,
  FileWarning,
  TreePine,
  MapPin,
  FileText,
  ChevronDown,
  ChevronLeft,
  Wrench,
  Search,
  Lightbulb,
  Landmark
} from 'lucide-react';

interface SidebarProps {
  activeModule: string;
  onSelectModule: (moduleKey: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  counts: {
    activePermits: number;
    openCapas: number;
    hazardAlerts: number;
    clinicVisitsToday: number;
    healthCenterAlerts?: number;
  };
}

interface NavGroup {
  title: string;
  items: {
    id: string;
    num: number;
    label: string;
    icon: React.ElementType;
    badge?: number;
    badgeColor?: string;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  isCollapsed,
  onToggleCollapse,
  counts
}) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    group1: true,
    group2: true,
    group3: true,
    group4: true,
    group5: true,
    group6: true,
  });

  const toggleGroup = (key: string) => {
    setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const navGroups: NavGroup[] = [
    {
      title: 'نمای کلان و فرماندهی',
      items: [
        { id: 'dashboard', num: 1, label: 'داشبورد مدیریتی و نمای کلان', icon: LayoutDashboard },
      ]
    },
    {
      title: 'Plan (برنامه‌ریزی و زیرساخت)',
      items: [
        { id: 'mod-org', num: 3, label: 'شرکت و ساختار سازمانی', icon: Building },
        { id: 'mod-emp', num: 4, label: 'کارکنان و شناسنامه شغلی', icon: Users },
        { id: 'mod-hard', num: 23, label: 'مشاغل سخت و زیان‌آور', icon: FileWarning },
        { id: 'mod-chem', num: 9, label: 'مواد شیمیایی، SDS و لوزی خطر', icon: FlaskConical },
        { id: 'mod-risk', num: 14, label: 'مدیریت و ماتریس ریسک', icon: ShieldAlert },
        { id: 'mod-doc', num: 28, label: 'مدیریت اسناد و مستندات', icon: FileText },
      ]
    },
    {
      title: 'Do (اجرا و عملیات)',
      items: [
        { id: 'mod-ptw', num: 13, label: 'مجوز کارهای پرخطر (PTW)', icon: Flame, badge: counts.activePermits, badgeColor: 'bg-amber-500' },
        { id: 'mod-ins', num: 11, label: 'بازرسی‌ها و چک‌لیست‌ها', icon: FileCheck },
        { id: 'mod-equip', num: 12, label: 'ایمنی تجهیزات و QR دارایی‌ها', icon: Wrench },
        { id: 'mod-ppe', num: 18, label: 'وسایل حفاظت فردی (PPE)', icon: HardHat },
        { id: 'mod-emg', num: 21, label: 'مدیریت شرایط اضطراری و مانور', icon: LifeBuoy },
        { id: 'mod-moc', num: 22, label: 'مدیریت تغییر (MOC)', icon: GitBranch },
        { id: 'mod-trn', num: 19, label: 'آموزش، صلاحیت و فرهنگ ایمنی', icon: GraduationCap },
        { id: 'mod-con', num: 17, label: 'مدیریت ایمنی پیمانکاران', icon: Briefcase },
        { id: 'mod-com', num: 20, label: 'کمیته حفاظت فنی و بهداشت کار', icon: CalendarCheck },
      ]
    },
    {
      title: 'Check (بررسی و ارزیابی)',
      items: [
        { id: 'mod-gis', num: 25, label: 'نقشه دو‌بعدی، GIS و حرارتی', icon: MapPin },
        { id: 'mod-oh', num: 5, label: 'عوامل زیان‌آور محیط کار', icon: Activity, badge: counts.hazardAlerts, badgeColor: 'bg-rose-500' },
        { id: 'mod-erg', num: 10, label: 'ارگونومی و اختلالات اسکلتی-عضلانی', icon: HeartPulse },
        { id: 'mod-env', num: 24, label: 'مدیریت محیط زیست و پسماند', icon: TreePine },
        { id: 'mod-ohm', num: 6, label: 'طب کار و پرونده الکترونیک سلامت', icon: HeartPulse },
        { id: 'mod-clinic', num: 7, label: 'بهداری و درمانگاه صنعتی', icon: Stethoscope, badge: counts.clinicVisitsToday, badgeColor: 'bg-cyan-500' },
      ]
    },
    {
      title: 'Act (اقدام و بهبود)',
      items: [
        { id: 'mod-inc', num: 15, label: 'حوادث، شبه‌حوادث و علل ریشه‌ای', icon: AlertOctagon },
        { id: 'mod-capa', num: 16, label: 'اقدامات اصلاحی و پیشگیرانه (CAPA)', icon: CheckSquare, badge: counts.openCapas, badgeColor: 'bg-amber-600' },
        { id: 'mod-feedback', num: 34, label: 'انتقادات و پیشنهادات بهبود کارایی', icon: Lightbulb },
      ]
    },
    {
      title: 'مرکز بهداشت (شبکه بهداشت)',
      items: [
        { id: 'mod-health-center', num: 35, label: 'مرکز بهداشت', icon: Landmark, badge: counts.healthCenterAlerts, badgeColor: 'bg-teal-600' },
      ]
    }
  ];

  return (
    <aside
      className={`bg-slate-900 border-l border-slate-800 transition-all duration-300 flex flex-col z-20 shrink-0 ${
        isCollapsed ? 'w-16' : 'w-72'
      }`}
    >
      {/* Sidebar Top Filter / Header */}
      <div className="p-3 border-b border-slate-800 flex items-center justify-between">
        {!isCollapsed ? (
          <div className="flex-1 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5" />
            <input
              type="text"
              value={filterQuery}
              onChange={e => setFilterQuery(e.target.value)}
              placeholder="فیلتر ماژول‌ها..."
              className="w-full bg-slate-800 border border-slate-700/80 rounded-lg pr-8 pl-2 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        ) : (
          <div className="mx-auto text-emerald-400 font-black text-xs tracking-wider">OHS</div>
        )}
        <button
          onClick={onToggleCollapse}
          className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 mr-1"
          title={isCollapsed ? 'گسترش منو' : 'جمع کردن منو'}
        >
          <ChevronLeft className={`w-4 h-4 transition-transform duration-200 ${isCollapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-3">
        {navGroups.map((group, gIdx) => {
          const groupKey = `group${gIdx + 1}`;
          const isOpen = openGroups[groupKey] ?? true;

          const filteredItems = group.items.filter(item =>
            !filterQuery || item.label.includes(filterQuery)
          );

          if (filteredItems.length === 0) return null;

          return (
            <div key={group.title} className="space-y-0.5">
              {!isCollapsed && (
                <button
                  onClick={() => toggleGroup(groupKey)}
                  className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-bold text-slate-400 hover:text-slate-200 tracking-wide transition-colors"
                >
                  <span>{group.title}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? '' : '-rotate-90'}`} />
                </button>
              )}

              {isOpen && (
                <div className="space-y-0.5">
                  {filteredItems.map(item => {
                    const Icon = item.icon;
                    const isActive = activeModule === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => onSelectModule(item.id)}
                        className={`w-full text-right flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-all relative group ${
                          isActive
                            ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-700/30'
                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-slate-100'
                        }`}
                        title={isCollapsed ? item.label : undefined}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-emerald-400'}`} />

                        {!isCollapsed && (
                          <div className="flex-1 flex items-center justify-between min-w-0">
                            <span className="truncate">{item.label}</span>
                            {item.badge !== undefined && item.badge > 0 && (
                              <span className={`text-[10px] text-white px-1.5 py-0.2 rounded-full font-bold ml-1 ${item.badgeColor || 'bg-slate-600'}`}>
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Collapsed Active Indicator Pip */}
                        {isCollapsed && isActive && (
                          <span className="absolute left-1 w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/90 text-center">
        {!isCollapsed ? (
          <div className="text-[10px] text-slate-400 leading-tight">
            <span className="text-emerald-400 font-semibold">پایگاه داده مستقل شرکت</span>
            <div className="text-slate-400 mt-0.5">اتصال ایمن با استاندارد TLS 1.3</div>
          </div>
        ) : (
          <div className="w-2 h-2 rounded-full bg-emerald-500 mx-auto" title="اتصال امن برقرار است"></div>
        )}
      </div>
    </aside>
  );
};
