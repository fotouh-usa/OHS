// ============================================================================
// MOD-COM: HSE Technical Protection & Occupational Health Committee Module
// ماژول جامع «کمیته حفاظت فنی و بهداشت کار» (موضوع ماده ۹۳ قانون کار)
// شامل صورت‌جلسات دیجیتال، پیگیری مستقل مصوبات، ممیزی تغییرات و خروجی چاپی/PDF رسمی
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Eye,
  History,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import {
  CAPANavIntent,
  CommitteeMeeting,
  CommitteeMeetingStatus,
  Company,
  UserProfile
} from '../../types';
import {
  MEETING_STATUS_META,
  computeEffectiveResolutionStatus,
  getCommitteePermissions,
  getTodayShamsiEn,
  normalizeDigitsToEn
} from '../../services/committeeEngine';
import {
  buildDefaultCommitteeRoster,
  buildWorkshopHeaderFromCompanyAndHR
} from '../../data/committeeSeeds';
import { db } from '../../services/storage';
import { toPersianDigits } from '../../utils/persianDate';
import { CommitteeMeetingForm } from './committee/CommitteeMeetingForm';
import { CommitteeResolutionTracker } from './committee/CommitteeResolutionTracker';
import { CommitteePrintView } from './committee/CommitteePrintView';

interface CommitteeViewProps {
  currentUser: UserProfile;
  currentCompany: Company;
  onNavigate?: (moduleKey: string) => void;
  onOpenCapa?: (intent: CAPANavIntent) => void;
  onDataChanged?: () => void;
}

type MainTabKey = 'meetings' | 'resolutions' | 'audit';

export const CommitteeView: React.FC<CommitteeViewProps> = ({
  currentUser,
  currentCompany,
  onNavigate,
  onOpenCapa,
  onDataChanged
}) => {
  const [meetings, setMeetings] = useState<CommitteeMeeting[]>(() =>
    db.getCommitteeMeetings(currentCompany.id)
  );
  const [activeTab, setActiveTab] = useState<MainTabKey>('meetings');
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [printMeeting, setPrintMeeting] = useState<CommitteeMeeting | null>(null);

  // List filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CommitteeMeetingStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const perms = useMemo(() => getCommitteePermissions(currentUser), [currentUser]);

  const reloadMeetings = () => {
    setMeetings([...db.getCommitteeMeetings(currentCompany.id)]);
    onDataChanged?.();
  };

  // Summary metrics
  const metrics = useMemo(() => {
    const totalMeetings = meetings.length;
    const finalizedMeetings = meetings.filter(m => m.status === 'finalized').length;
    let openResolutions = 0;
    let overdueResolutions = 0;
    let completedResolutions = 0;

    meetings.forEach(m => {
      m.actionItems.forEach(r => {
        if (r.noActionRequired) return;
        const eff = computeEffectiveResolutionStatus(r);
        if (eff === 'completed') completedResolutions += 1;
        else if (eff === 'overdue') {
          overdueResolutions += 1;
          openResolutions += 1;
        } else if (eff !== 'cancelled') {
          openResolutions += 1;
        }
      });
    });

    return {
      totalMeetings,
      finalizedMeetings,
      openResolutions,
      overdueResolutions,
      completedResolutions
    };
  }, [meetings]);

  const filteredMeetings = useMemo(() => {
    const q = normalizeDigitsToEn(searchQuery).toLowerCase();
    return meetings.filter(m => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (q) {
        const hay = normalizeDigitsToEn(
          `${m.meetingNumber} ${m.meetingDate} ${m.location} ${m.workshopInfo.workshopName} ${m.agendaItems.map(a => a.title).join(' ')} ${m.members.map(x => x.fullName).join(' ')}`
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [meetings, statusFilter, searchQuery]);

  // Combined cross-meeting audit trail
  const combinedAuditTrail = useMemo(() => {
    return meetings
      .flatMap(m =>
        (m.auditHistory || []).map(a => ({
          ...a,
          meetingId: m.id,
          meetingNumber: m.meetingNumber
        }))
      )
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [meetings]);

  const handleCreateNewMeeting = () => {
    if (!perms.canCreate) return;
    const today = getTodayShamsiEn();
    const yearPart = today.slice(0, 4) || '1405';
    const nextSeq = String(meetings.length + 1).padStart(2, '0');
    let candidateNumber = `${yearPart}/${nextSeq}`;
    const existingSet = new Set(meetings.map(m => normalizeDigitsToEn(m.meetingNumber)));
    let bump = meetings.length + 1;
    while (existingSet.has(normalizeDigitsToEn(candidateNumber))) {
      bump += 1;
      candidateNumber = `${yearPart}/${String(bump).padStart(2, '0')}`;
    }

    const employees = db.getEmployees();
    const users = db.getAllUsers();
    const workshopInfo = buildWorkshopHeaderFromCompanyAndHR(currentCompany, employees);
    const defaultMembers = buildDefaultCommitteeRoster(currentCompany, users, employees);

    const newMeeting: CommitteeMeeting = {
      id: `com_${currentCompany.id}_${Date.now()}`,
      companyId: currentCompany.id,
      meetingNumber: toPersianDigits(candidateNumber),
      meetingDate: today,
      startTime: '09:00',
      endTime: '11:00',
      location: 'سالن جلسات مرکزی کارگاه',
      workshopInfo,
      agendaItems: [],
      actionItems: [],
      members: defaultMembers,
      invitees: [],
      nextMeetingDate: '',
      generalNotes: '',
      sessionAttachments: [],
      inspectorNames: '',
      inspectionOrEvaluationResult: '',
      status: 'draft',
      createdById: currentUser.id,
      createdByName: currentUser.name,
      createdAt: today,
      updatedAt: today,
      auditHistory: []
    };

    const saved = db.saveCommitteeMeeting(newMeeting, {
      actionType: 'created',
      summary: `تشکیل پیش‌نویس صورت‌جلسه شماره ${newMeeting.meetingNumber} با فراخوانی خودکار مشخصات کارگاه و اعضای استاندارد`
    });
    reloadMeetings();
    setSelectedMeetingId(saved.id);
  };

  const selectedMeeting = useMemo(
    () => meetings.find(m => m.id === selectedMeetingId) || null,
    [meetings, selectedMeetingId]
  );

  // If editing/viewing a specific meeting, render the full digital minutes form
  if (selectedMeeting) {
    return (
      <>
        <CommitteeMeetingForm
          key={selectedMeeting.id}
          initialMeeting={selectedMeeting}
          allCompanyMeetings={meetings}
          company={currentCompany}
          currentUser={currentUser}
          perms={perms}
          onSave={(updated, auditMeta) => {
            db.saveCommitteeMeeting(updated, auditMeta);
            reloadMeetings();
          }}
          onBack={() => setSelectedMeetingId(null)}
          onPrint={m => setPrintMeeting(m)}
          onOpenCapa={onOpenCapa}
          onNavigate={onNavigate}
        />

        {printMeeting && (
          <CommitteePrintView
            meeting={printMeeting}
            onClose={() => setPrintMeeting(null)}
            onAfterPrintLog={() => {
              db.saveCommitteeMeeting(printMeeting, {
                actionType: 'printed',
                summary: `دریافت خروجی چاپی / PDF رسمی از صورت‌جلسه شماره ${printMeeting.meetingNumber}`
              });
              reloadMeetings();
            }}
          />
        )}
      </>
    );
  }

  return (
    <div className="space-y-5">
      {/* Module Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                کمیته حفاظت فنی و بهداشت کار
              </h1>
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                <span>موضوع ماده ۹۳ قانون کار</span>
                <span aria-hidden="true">·</span>
                <span>{currentCompany.nameFa}</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-600">{perms.roleSummaryFa}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {perms.canCreate && (
            <button
              type="button"
              onClick={handleCreateNewMeeting}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>تشکیل جلسه جدید کمیته</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Module Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('meetings')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'meetings'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>صورت‌جلسات کمیته ({toPersianDigits(metrics.totalMeetings)})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('resolutions')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'resolutions'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>
              پیگیری مستقل مصوبات ({toPersianDigits(metrics.openResolutions)} باز)
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'audit'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-4 h-4" />
            <span>تاریخچه ممیزی و تغییرات</span>
          </button>
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>متصل به منابع انسانی، پروفایل کارگاه، اقدام اصلاحی (CAPA) و تاریخچه ممیزی</span>
        </div>
      </div>

      {/* ================================================================ */}
      {/* TAB 1: MEETINGS DIRECTORY                                        */}
      {/* ================================================================ */}
      {activeTab === 'meetings' && (
        <div className="space-y-4">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <div className="text-xs text-slate-500">کل صورت‌جلسات ثبت‌شده</div>
              <div className="text-xl font-bold text-slate-900 tabular-nums mt-1">
                {toPersianDigits(metrics.totalMeetings)}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <div className="text-xs text-slate-500">صورت‌جلسات ثبت نهایی‌شده</div>
              <div className="text-xl font-bold text-emerald-700 tabular-nums mt-1">
                {toPersianDigits(metrics.finalizedMeetings)}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <div className="text-xs text-slate-500">مصوبات باز / سررسیدگذشته</div>
              <div className="text-xl font-bold text-amber-700 tabular-nums mt-1">
                {toPersianDigits(metrics.openResolutions)}
                {metrics.overdueResolutions > 0 && (
                  <span className="text-xs text-rose-700 font-semibold mr-2">
                    ({toPersianDigits(metrics.overdueResolutions)} سررسیدگذشته)
                  </span>
                )}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <div className="text-xs text-slate-500">مصوبات انجام و راستی‌آزمایی‌شده</div>
              <div className="text-xl font-bold text-emerald-700 tabular-nums mt-1">
                {toPersianDigits(metrics.completedResolutions)}
              </div>
            </div>
          </div>

          {/* Search & Status Filter */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="جستجو بر اساس شماره جلسه، تاریخ، مکان، دستور جلسه یا نام اعضا..."
                className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  ['all', 'همه'],
                  ['draft', 'پیش‌نویس'],
                  ['pending_completion', 'در انتظار تکمیل'],
                  ['ready_for_approval', 'آماده تأیید'],
                  ['approved', 'تأییدشده'],
                  ['finalized', 'ثبت نهایی']
                ] as const
              ).map(([st, lbl]) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Meetings Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="px-4 py-3 font-bold whitespace-nowrap">شماره جلسه</th>
                    <th className="px-4 py-3 font-bold whitespace-nowrap">تاریخ و ساعت</th>
                    <th className="px-4 py-3 font-bold">مکان و خلاصه دستور جلسه</th>
                    <th className="px-4 py-3 font-bold whitespace-nowrap text-center">حاضران</th>
                    <th className="px-4 py-3 font-bold whitespace-nowrap text-center">مصوبات</th>
                    <th className="px-4 py-3 font-bold whitespace-nowrap">وضعیت گردشکار</th>
                    <th className="px-4 py-3 font-bold text-center whitespace-nowrap">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMeetings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                        صورت‌جلسه‌ای با فیلتر انتخاب‌شده یافت نشد.
                      </td>
                    </tr>
                  ) : (
                    filteredMeetings.map(m => {
                      const presentMembers =
                        m.members.filter(x => x.attendanceStatus === 'present').length +
                        m.invitees.filter(x => x.attendanceStatus === 'present').length;
                      const totalRes = m.actionItems.length;
                      const openRes = m.actionItems.filter(r => {
                        if (r.noActionRequired) return false;
                        const eff = computeEffectiveResolutionStatus(r);
                        return eff !== 'completed' && eff !== 'cancelled';
                      }).length;
                      const statusMeta = MEETING_STATUS_META[m.status];

                      return (
                        <tr key={m.id} className="hover:bg-slate-50/80 align-middle">
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="font-bold text-slate-900 font-mono tabular-nums">
                              جلسه {toPersianDigits(m.meetingNumber)}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              جلسه بعد: {toPersianDigits(m.nextMeetingDate || '—')}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap tabular-nums">
                            <div className="font-semibold text-slate-800">
                              {toPersianDigits(m.meetingDate)}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {toPersianDigits(m.startTime)} الی {toPersianDigits(m.endTime)}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 min-w-[240px]">
                            <div className="font-semibold text-slate-800">{m.location}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                              {m.agendaItems.length > 0
                                ? m.agendaItems.map(a => a.title).filter(Boolean).join(' · ')
                                : 'بدون دستور جلسه ثبت‌شده'}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 text-center whitespace-nowrap tabular-nums">
                            <span className="font-bold text-slate-800">
                              {toPersianDigits(presentMembers)}
                            </span>
                            <span className="text-slate-400">
                              {' '}
                              / {toPersianDigits(m.members.length + m.invitees.length)}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-center whitespace-nowrap tabular-nums">
                            <div className="font-bold text-slate-800">
                              {toPersianDigits(totalRes)} مورد
                            </div>
                            <div className="text-[11px] text-amber-700">
                              {openRes > 0
                                ? `${toPersianDigits(openRes)} باز`
                                : 'همه تکمیل‌شده'}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div
                              className={`text-xs font-bold inline-flex items-center gap-1 ${
                                m.status === 'finalized'
                                  ? 'text-emerald-700'
                                  : m.status === 'approved'
                                  ? 'text-indigo-700'
                                  : m.status === 'ready_for_approval'
                                  ? 'text-sky-700'
                                  : m.status === 'pending_completion'
                                  ? 'text-amber-700'
                                  : 'text-slate-600'
                              }`}
                            >
                              {m.status === 'finalized' && <CheckCircle2 className="w-3.5 h-3.5" />}
                              <span>{statusMeta.labelFa}</span>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedMeetingId(m.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>مشاهده / ویرایش</span>
                              </button>
                              {perms.canPrint && (
                                <button
                                  type="button"
                                  onClick={() => setPrintMeeting(m)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold cursor-pointer"
                                  title="چاپ / PDF رسمی"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                  <span>چاپ</span>
                                </button>
                              )}
                              {perms.canDeleteDraft && m.status === 'draft' && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(m.id)}
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                                  title="حذف پیش‌نویس"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 2: STANDALONE RESOLUTION TRACKER (SECTION 7)                 */}
      {/* ================================================================ */}
      {activeTab === 'resolutions' && (
        <CommitteeResolutionTracker
          meetings={meetings}
          currentUser={currentUser}
          perms={perms}
          onRefresh={reloadMeetings}
          onOpenMeeting={id => setSelectedMeetingId(id)}
          onOpenCapa={onOpenCapa}
          onNavigate={onNavigate}
        />
      )}

      {/* ================================================================ */}
      {/* TAB 3: FULL COMMITTEE AUDIT TRAIL                                */}
      {/* ================================================================ */}
      {activeTab === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">
              تاریخچه یکپارچه ممیزی و تغییرات کمیته حفاظت فنی و بهداشت کار
            </h2>
            <p className="text-slate-500 mt-0.5">
              گزارش کامل ایجاد، ویرایش، تغییر وضعیت، امضای حضور، پیگیری مصوبات، چاپ و اصلاحات پس از تأیید در تمامی جلسات کارگاه.
            </p>
          </div>

          {combinedAuditTrail.length === 0 ? (
            <div className="py-10 text-center text-slate-500">رویدادی ثبت نشده است.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {combinedAuditTrail.map(log => (
                <div
                  key={`${log.meetingId}_${log.id}`}
                  className="py-3 flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-900">
                      {log.summary}
                      <span className="text-slate-400 font-normal mr-2">
                        (جلسه {toPersianDigits(log.meetingNumber)})
                      </span>
                    </div>
                    {log.reason && (
                      <div className="text-amber-800 text-[11px]">علت تغییر: {log.reason}</div>
                    )}
                    <div className="text-[11px] text-slate-500">
                      کاربر: {log.actorName} · {log.actorRoleTitleFa}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 tabular-nums shrink-0">
                    {toPersianDigits(log.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delete Draft Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-[80] bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4 text-xs shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">حذف پیش‌نویس صورت‌جلسه</h3>
            <p className="text-slate-600 leading-relaxed">
              آیا از حذف این پیش‌نویس اطمینان دارید؟ این عملیات در تاریخچه ممیزی سامانه ثبت خواهد شد.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  db.deleteCommitteeMeeting(confirmDeleteId);
                  setConfirmDeleteId(null);
                  reloadMeetings();
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                تأیید و حذف پیش‌نویس
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print / PDF Official Preview Overlay */}
      {printMeeting && (
        <CommitteePrintView
          meeting={printMeeting}
          onClose={() => setPrintMeeting(null)}
          onAfterPrintLog={() => {
            db.saveCommitteeMeeting(printMeeting, {
              actionType: 'printed',
              summary: `دریافت خروجی چاپی / PDF رسمی از صورت‌جلسه شماره ${printMeeting.meetingNumber}`
            });
            reloadMeetings();
          }}
        />
      )}
    </div>
  );
};
