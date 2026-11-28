// ============================================================================
// IOHSE Enterprise Header Component
// ============================================================================

import React, { useMemo, useRef, useState } from 'react';
import {
  Building2,
  Bell,
  Search,
  AlertTriangle,
  Layers,
  CheckCircle2,
  Info,
  X
} from 'lucide-react';
import { db, INITIAL_COMPANIES } from '../../services/storage';
import { UserProfile, Company } from '../../types';
import { getFullJalaliDate, toPersianDigits } from '../../utils/persianDate';

interface HeaderProps {
  currentCompany: Company;
  currentUser: UserProfile;
  isCountyPortal: boolean;
  onSwitchPortal: (portal: 'workshop' | 'county') => void;
  onCompanyChange: (companyId: string) => void;
  onUserChange: (user: UserProfile) => void;
  onNavigate: (moduleKey: string) => void;
  onQuickAction: (actionType: 'incident' | 'permit' | 'hazard' | 'clinic') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCompany,
  currentUser,
  isCountyPortal,
  onSwitchPortal,
  onCompanyChange,
  onUserChange,
  onNavigate,
  onQuickAction
}) => {
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || isCountyPortal) return [];
    const items: { id: string; title: string; subtitle: string; badge: string; moduleKey: string }[] = [];

    db.getEmployees().forEach(emp => {
      const full = `${emp.firstName} ${emp.lastName}`;
      if (
        full.toLowerCase().includes(q) ||
        emp.personalCode.toLowerCase().includes(q) ||
        emp.jobTitle.toLowerCase().includes(q) ||
        emp.departmentName.toLowerCase().includes(q)
      ) {
        items.push({
          id: `emp_${emp.id}`,
          title: full,
          subtitle: `${emp.jobTitle} · ${emp.departmentName}`,
          badge: 'پرسنل',
          moduleKey: 'mod-emp'
        });
      }
    });

    db.getPermits().forEach(p => {
      if (
        p.title.toLowerCase().includes(q) ||
        p.permitNumber.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      ) {
        items.push({
          id: `ptw_${p.id}`,
          title: p.title,
          subtitle: `${p.permitNumber} · ${p.location}`,
          badge: 'مجوز کار',
          moduleKey: 'mod-ptw'
        });
      }
    });

    db.getChemicals().forEach(ch => {
      if (
        ch.tradeName.toLowerCase().includes(q) ||
        ch.chemicalName.toLowerCase().includes(q) ||
        ch.casNumber.toLowerCase().includes(q)
      ) {
        items.push({
          id: `chem_${ch.id}`,
          title: ch.tradeName,
          subtitle: `${ch.chemicalName} · CAS: ${ch.casNumber}`,
          badge: 'ماده شیمیایی',
          moduleKey: 'mod-chem'
        });
      }
    });

    db.getEquipment().forEach(eq => {
      if (
        eq.typeNameFa.toLowerCase().includes(q) ||
        eq.code.toLowerCase().includes(q) ||
        (eq.barcodeCode || '').toLowerCase().includes(q) ||
        eq.location.toLowerCase().includes(q)
      ) {
        items.push({
          id: `eq_${eq.id}`,
          title: `${eq.code} - ${eq.typeNameFa}`,
          subtitle: `${eq.location} · بارکد: ${eq.barcodeCode || eq.code}`,
          badge: 'تجهیز',
          moduleKey: 'mod-equip'
        });
      }
    });

    db.getHazards().forEach(h => {
      if (
        h.hazardNameFa.toLowerCase().includes(q) ||
        h.workshopName.toLowerCase().includes(q) ||
        h.samplePointCode.toLowerCase().includes(q)
      ) {
        items.push({
          id: `haz_${h.id}`,
          title: h.hazardNameFa,
          subtitle: `${h.workshopName} · ایستگاه ${h.samplePointCode}`,
          badge: 'عامل زیان‌آور',
          moduleKey: 'mod-oh'
        });
      }
    });

    db.getHardJobs().forEach(hj => {
      if (hj.jobTitle.toLowerCase().includes(q) || hj.workshopName.toLowerCase().includes(q)) {
        items.push({
          id: `hj_${hj.id}`,
          title: hj.jobTitle,
          subtitle: `${hj.workshopName} · پرونده ${hj.dossierNumber}`,
          badge: 'شغل سخت',
          moduleKey: 'mod-hard'
        });
      }
    });

    return items.slice(0, 10);
  }, [searchQuery, currentCompany.id, isCountyPortal]);

  const notifications = [
    { id: '1', title: 'تجاوز تراز صوتی در سالن ذوب', text: 'تراز صوتی ۹۴.۲ دسی‌بل بالاتر از حد مجاز ۸۵ دسی‌بل ثبت شد.', time: '۱۰ دقیقه پیش', type: 'danger' },
    { id: '2', title: 'مجوز کار در فضای بسته صادر شد', text: 'مجوز PTW-1405-08-112 برای میکسر ذوب تأیید گردید.', time: '۲۵ دقیقه پیش', type: 'info' },
    { id: '3', title: 'موعد بازرسی کپسول‌های آتش‌نشانی', text: 'بازرسی ماهانه ۳ کپسول در سالن نورد سررسید شده است.', time: '۱ ساعت پیش', type: 'warning' },
  ];

  return (
    <header
      className={`sticky top-0 z-30 text-white border-b shadow-sm transition-colors ${
        isCountyPortal
          ? 'bg-slate-950 border-teal-900/70'
          : 'bg-slate-950/95 backdrop-blur-xs border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-4 lg:px-6 min-h-[72px] py-2">
        {/* Brand Logo & Official Identity */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm tracking-tight shrink-0 ${
              isCountyPortal
                ? 'bg-gradient-to-br from-teal-600 to-emerald-800 ring-1 ring-teal-400/40'
                : 'bg-gradient-to-br from-emerald-500 to-teal-700 ring-1 ring-emerald-400/30 shadow-md shadow-emerald-600/20'
            }`}
          >
            {isCountyPortal ? <Layers className="w-5 h-5" /> : 'OHS'}
          </div>
          <div className="hidden sm:flex flex-col justify-center">
            {isCountyPortal ? (
              <>
                <span className="font-black text-sm lg:text-base text-white leading-tight whitespace-nowrap">
                  سامانه مرکزی شبکه بهداشت کار شهرستان
                </span>
                <span className="text-[11px] font-semibold text-teal-300 mt-0.5 leading-tight whitespace-nowrap">
                  معاونت بهداشت · مرکز جامع نظارت و پایش سلامت شغلی صنایع
                </span>
              </>
            ) : (
              <>
                <div className="flex items-baseline gap-1.5 leading-none" dir="ltr">
                  <span className="font-black text-xl lg:text-2xl text-white tracking-tight font-sans">
                    OHS
                  </span>
                  <span className="font-semibold text-[11px] lg:text-xs text-slate-300 tracking-wide font-sans">
                    Management System
                  </span>
                </div>
                <p className="text-[11px] font-bold text-emerald-400 mt-1 leading-tight whitespace-nowrap">
                  سامانه جامع مدیریت هوشمند بهداشت حرفه‌ای و ایمنی کار
                </p>
              </>
            )}
          </div>
        </div>

        {/* Dedicated Top Portal Switcher (Workshop OHS Portal <-> Central County Health Network) */}
        <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-xl p-1 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onSwitchPortal('workshop')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              !isCountyPortal
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span>سامانه OHS کارگاه‌ها</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchPortal('county')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              isCountyPortal
                ? 'bg-teal-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>سامانه مرکزی شبکه بهداشت کار</span>
          </button>
        </div>

        {/* Right/End Controls: Workshop controls hidden in Central County Health Portal */}
        <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
          {/* Global Search Bar — Workshop Mode Only */}
          {!isCountyPortal && (
            <div className="hidden xl:flex items-center relative w-44 2xl:w-56 shrink">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onKeyDown={e => {
                  if (e.key === 'Escape') {
                    setSearchQuery('');
                    setSearchFocused(false);
                    searchInputRef.current?.blur();
                  } else if (e.key === 'Enter' && searchResults.length > 0) {
                    e.preventDefault();
                    onNavigate(searchResults[0].moduleKey);
                    setSearchFocused(false);
                  }
                }}
                placeholder="جستجوی پرسنل، مجوز، تجهیز..."
                className="w-full h-8 bg-slate-900 border border-slate-700/80 rounded-lg pr-8 pl-6 text-[11px] text-slate-200 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => setSearchQuery('')}
                  className="absolute left-2 text-slate-400 hover:text-white p-0.5 cursor-pointer"
                  title="پاک کردن جستجو"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute top-full right-0 left-0 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 max-h-80 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <div className="p-3 text-xs text-slate-400 text-center">
                      موردی با عبارت «{searchQuery}» یافت نشد.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-700/60">
                      {searchResults.map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onMouseDown={e => {
                            e.preventDefault();
                            onNavigate(item.moduleKey);
                            setSearchFocused(false);
                          }}
                          className="w-full text-right px-3 py-2.5 hover:bg-slate-700/70 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{item.title}</div>
                            <div className="text-[11px] text-slate-400 truncate mt-0.5">{item.subtitle}</div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0 whitespace-nowrap">
                            {item.badge}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Company Instance Switcher — Workshop Mode Only */}
          {!isCountyPortal && (
            <div className="relative">
              <button
                onClick={() => {
                  setShowCompanyMenu(!showCompanyMenu);
                }}
                className="h-8 flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-2 rounded-lg text-[11px] transition-colors cursor-pointer"
                title="تغییر پایگاه داده و محیط کاری مستقل شرکت"
              >
                <Building2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <div className="text-right hidden sm:block leading-tight">
                  <div className="font-semibold text-slate-200 truncate max-w-[115px] lg:max-w-[140px]">
                    {currentCompany.nameFa}
                  </div>
                </div>
              </button>

              {showCompanyMenu && (
                <div className="absolute left-0 mt-2 w-72 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-2 z-50">
                  <div className="px-2 py-1 text-[11px] font-bold text-slate-400 border-b border-slate-700 mb-1 flex items-center justify-between">
                    <span>نمونه‌های مستقل سازمانی</span>
                    <span className="text-[9px] text-teal-300">داده‌های ایزوله</span>
                  </div>
                  {INITIAL_COMPANIES.map(comp => (
                    <button
                      key={comp.id}
                      onClick={() => {
                        onCompanyChange(comp.id);
                        setShowCompanyMenu(false);
                      }}
                      className={`w-full text-right p-2 rounded-lg text-xs transition-all mb-1 flex items-start gap-2 ${
                        currentCompany.id === comp.id
                          ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-200'
                          : 'hover:bg-slate-700/50 text-slate-300'
                      }`}
                    >
                      <Building2 className="w-4 h-4 mt-0.5 text-teal-400 shrink-0" />
                      <div>
                        <div className="font-bold">{comp.nameFa}</div>
                        <div className="text-[10px] text-slate-400">
                          {comp.industry} · {toPersianDigits(comp.employeeCount)} پرسنل
                        </div>
                        <div className="text-[9px] text-slate-500 font-mono">DB: {comp.databaseId}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Notifications Button — Workshop Mode Only */}
          {!isCountyPortal && (
            <div className="relative">
              <button
                onClick={() => setShowNotificationMenu(!showNotificationMenu)}
                className="relative w-8 h-8 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="اعلان‌ها و هشدارهای آنی"
              >
                <Bell className="w-3.5 h-3.5" />
              </button>

              {showNotificationMenu && (
                <div className="absolute left-0 mt-2 w-80 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-2 z-50">
                  <div className="px-2 py-1 text-xs font-bold text-slate-300 border-b border-slate-700 mb-1 flex items-center justify-between">
                    <span>اعلان‌ها و هشدارهای آنی</span>
                  </div>
                  <div className="space-y-1">
                    {notifications.map(n => (
                      <div key={n.id} className="p-2 rounded-lg hover:bg-slate-700/50 text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-slate-200">
                          {n.type === 'danger' && <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                          {n.type === 'info' && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                          {n.type === 'warning' && <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          <span>{n.title}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{n.text}</div>
                        <div className="text-[9px] text-slate-500 mt-1">{n.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Jalali Date Display */}
          <div className="hidden 2xl:block text-left border-r border-slate-800 pr-3 mr-1 text-[11px] text-slate-400">
            <div className="text-slate-300 font-medium">{getFullJalaliDate()}</div>
            <div className="text-[9px] text-emerald-400">سامانه برخط و عملیاتی</div>
          </div>

        </div>

      </div>
    </header>
  );
};
