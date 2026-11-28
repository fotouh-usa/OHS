// ============================================================================
// MOD-HEALTH-CENTER: Company-Side Health Center Communication & Submission Hub
// ماژول «مرکز بهداشت» در پنل هر شرکت — دریافت و پاسخ‌دهی به نامه‌ها، اخطاریه‌ها و
// آموزش‌های بازرس بهداشت، پیگیری بازرسی‌ها و ارسال رسمی جلسات کمیته حفاظت فنی
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  Landmark,
  Mail,
  Send
} from 'lucide-react';
import { db } from '../../services/storage';
import {
  CountyInspectorNotice,
  loadCountyNotices,
  updateCountyNoticeStatus
} from '../../services/countyHealthEngine';
import {
  CompanyCommitteeSubmission,
  CountyInspectorInspection,
  CountyInspectorTrainingDirective,
  loadCommitteeSubmissions,
  loadInspectorInspections,
  loadInspectorTrainings,
  replyToInspectorInspection,
  replyToInspectorTraining,
  submitCommitteeMeetingToHealthCenter
} from '../../services/countyPortalDataEngine';
import { Company, UserProfile } from '../../types';
import { toPersianDigits } from '../../utils/persianDate';

interface CompanyHealthCenterViewProps {
  currentUser?: UserProfile;
  currentCompany?: Company;
  onDataChanged?: () => void;
}

type HealthCenterTab = 'notices' | 'trainings' | 'committee' | 'inspections';

function noticeSeverityLabel(sev: CountyInspectorNotice['severity']): {
  label: string;
  textClass: string;
} {
  if (sev === 'urgent_order') {
    return { label: 'اخطار مهلت‌دار (فوری)', textClass: 'text-rose-700' };
  }
  if (sev === 'warning') {
    return { label: 'اخطار رسمی بهداشتی', textClass: 'text-amber-800' };
  }
  return { label: 'نامه / توصیه اصلاحی', textClass: 'text-sky-800' };
}

export const CompanyHealthCenterView: React.FC<CompanyHealthCenterViewProps> = ({
  currentUser,
  currentCompany,
  onDataChanged
}) => {
  const user = currentUser || db.getCurrentUser();
  const company = currentCompany || db.getActiveCompany();

  const [activeTab, setActiveTab] = useState<HealthCenterTab>('notices');
  const [notices, setNotices] = useState<CountyInspectorNotice[]>(() => loadCountyNotices());
  const [trainings, setTrainings] = useState<CountyInspectorTrainingDirective[]>(() =>
    loadInspectorTrainings()
  );
  const [inspections, setInspections] = useState<CountyInspectorInspection[]>(() =>
    loadInspectorInspections()
  );
  const [submissions, setSubmissions] = useState<CompanyCommitteeSubmission[]>(() =>
    loadCommitteeSubmissions()
  );

  // Company reply draft states
  const [noticeReplyDrafts, setNoticeReplyDrafts] = useState<Record<string, string>>({});
  const [noticeStatusDrafts, setNoticeStatusDrafts] = useState<
    Record<string, CountyInspectorNotice['capaStatus']>
  >({});

  const [trainingReplyDrafts, setTrainingReplyDrafts] = useState<Record<string, string>>({});
  const [trainingCountDrafts, setTrainingCountDrafts] = useState<Record<string, string>>({});
  const [trainingStatusDrafts, setTrainingStatusDrafts] = useState<
    Record<string, 'in_progress' | 'completed'>
  >({});

  const [inspectionNoteDrafts, setInspectionNoteDrafts] = useState<Record<string, string>>({});

  // Manual Committee Meeting Submission Form
  const [meetingNumber, setMeetingNumber] = useState('۹/۱۴۰۵');
  const [meetingDateFa, setMeetingDateFa] = useState('۱۴۰۵/۰۸/۲۸');
  const [attendeesCount, setAttendeesCount] = useState('10');
  const [resolutionsTotal, setResolutionsTotal] = useState('5');
  const [resolutionsImplemented, setResolutionsImplemented] = useState('4');
  const [keyResolutionsFa, setKeyResolutionsFa] = useState('');

  const [toastMessage, setToastMessage] = useState('');

  const flashToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4500);
  };

  // Filtered strictly for THIS active company
  const companyNotices = useMemo(
    () => notices.filter(n => n.companyId === company.id),
    [notices, company.id]
  );
  const companyTrainings = useMemo(
    () => trainings.filter(t => t.companyId === company.id),
    [trainings, company.id]
  );
  const companyInspections = useMemo(
    () => inspections.filter(i => i.companyId === company.id),
    [inspections, company.id]
  );
  const companySubmissions = useMemo(
    () => submissions.filter(s => s.companyId === company.id),
    [submissions, company.id]
  );

  // Existing company Technical Protection Committee meetings ready for 1-click submission
  const localCommitteeMeetings = useMemo(
    () => db.getCommitteeMeetings(company.id),
    [company.id]
  );

  const openNoticesCount = companyNotices.filter(n => n.capaStatus !== 'verified_closed').length;
  const pendingTrainingsCount = companyTrainings.filter(t => t.status !== 'completed').length;

  // Handlers
  const handleReplyNotice = (notice: CountyInspectorNotice) => {
    const replyText = (noticeReplyDrafts[notice.id] ?? notice.companyResponse ?? '').trim();
    if (!replyText) return;
    const nextStatus = noticeStatusDrafts[notice.id] || 'in_progress';
    const updated = updateCountyNoticeStatus(notice.id, nextStatus, replyText);
    setNotices(updated);
    onDataChanged?.();
    flashToast(`پاسخ رسمی شرکت به نامه «${notice.code}» ثبت و برای بازرس مرکز بهداشت ارسال شد.`);
  };

  const handleReplyTraining = (tr: CountyInspectorTrainingDirective) => {
    const replyText = (trainingReplyDrafts[tr.id] ?? tr.companyReply ?? '').trim();
    if (!replyText) return;
    const countNum = parseInt(
      trainingCountDrafts[tr.id] ?? String(tr.trainedPersonnelCount || 0),
      10
    );
    const nextStatus = trainingStatusDrafts[tr.id] || 'completed';
    const updated = replyToInspectorTraining(tr.id, {
      companyReply: replyText,
      trainedPersonnelCount: Number.isFinite(countNum) && countNum > 0 ? countNum : undefined,
      status: nextStatus,
      companyReplyDate: '۱۴۰۵/۰۸/۲۸'
    });
    setTrainings(updated);
    onDataChanged?.();
    flashToast(`گزارش اجرای آموزش «${tr.code}» ثبت و در پرونده مرکز بهداشت به‌روزرسانی شد.`);
  };

  const handleReplyInspection = (insp: CountyInspectorInspection) => {
    const note = (inspectionNoteDrafts[insp.id] ?? insp.companyFollowupNote ?? '').trim();
    if (!note) return;
    const updated = replyToInspectorInspection(insp.id, note, '۱۴۰۵/۰۸/۲۸');
    setInspections(updated);
    flashToast(`پاسخ و پیگیری شرکت برای بازرسی «${insp.code}» ثبت شد.`);
  };

  const handleSubmitNewCommittee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingNumber.trim() || !keyResolutionsFa.trim()) return;
    const updated = submitCommitteeMeetingToHealthCenter({
      companyId: company.id,
      companyNameFa: company.nameFa,
      meetingNumber: meetingNumber.trim(),
      meetingDateFa: meetingDateFa.trim() || '۱۴۰۵/۰۸/۲۸',
      attendeesCount: Math.max(1, parseInt(attendeesCount, 10) || 8),
      resolutionsTotal: Math.max(1, parseInt(resolutionsTotal, 10) || 4),
      resolutionsImplemented: Math.max(0, parseInt(resolutionsImplemented, 10) || 0),
      keyResolutionsFa: keyResolutionsFa.trim(),
      senderName: user.name
    });
    setSubmissions(updated);
    setKeyResolutionsFa('');
    flashToast(`صورتجلسه کمیته حفاظت فنی شماره «${meetingNumber}» با موفقیت به مرکز بهداشت ارسال شد.`);
  };

  const handleQuickSendExistingCommittee = (meetingId: string) => {
    const m = localCommitteeMeetings.find(item => item.id === meetingId);
    if (!m) return;
    const resTotal = m.actionItems?.length || 4;
    const resDone = m.actionItems?.filter(r => r.followupStatus === 'completed').length || 2;
    const summary =
      m.generalNotes ||
      m.actionItems?.map(r => r.description).slice(0, 2).join(' | ') ||
      'صورتجلسه رسمی کمیته حفاظت فنی و بهداشت کار شرکت';
    const updated = submitCommitteeMeetingToHealthCenter({
      companyId: company.id,
      companyNameFa: company.nameFa,
      meetingNumber: m.meetingNumber,
      meetingDateFa: m.meetingDate,
      attendeesCount: m.members?.length || 9,
      resolutionsTotal: resTotal,
      resolutionsImplemented: resDone,
      keyResolutionsFa: summary,
      senderName: user.name
    });
    setSubmissions(updated);
    flashToast(`جلسه شماره «${m.meetingNumber}» از ماژول کمیته حفاظت فنی به مرکز بهداشت ارسال شد.`);
  };

  return (
    <div className="space-y-5">
      {/* Top Workspace Header */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-500/20 border border-teal-400/30 text-teal-300 flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-teal-300">
                ارتباط رسمی شرکت با شبکه بهداشت و درمان شهرستان
              </div>
              <h2 className="text-lg font-black text-white mt-0.5">
                مرکز بهداشت — {company.nameFa}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                مشاهده و پاسخ‌دهی به نامه‌ها، اخطاریه‌ها و آموزش‌های ارسالی بازرس مرکز بهداشت و ارسال رسمی جلسات کمیته حفاظت فنی
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-300 font-mono tabular-nums shrink-0">
            کد شبکه بهداشت شرکت: <strong className="text-teal-300">{company.countyHealthCode}</strong>
          </div>
        </div>

        {/* 4 Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200 bg-slate-50 text-xs font-mono tabular-nums">
          <div className="p-3.5">
            <div className="font-sans text-[11px] font-bold text-slate-500">
              نامه‌ها و اخطاریه‌های بازرس
            </div>
            <div className="text-xl font-black text-rose-700 mt-1">
              {toPersianDigits(companyNotices.length)}{' '}
              <span className="font-sans text-[11px] font-bold text-amber-700">
                ({toPersianDigits(openNoticesCount)} باز)
              </span>
            </div>
          </div>

          <div className="p-3.5">
            <div className="font-sans text-[11px] font-bold text-slate-500">
              آموزش‌های ارسالی بازرس
            </div>
            <div className="text-xl font-black text-emerald-700 mt-1">
              {toPersianDigits(companyTrainings.length)}{' '}
              <span className="font-sans text-[11px] font-bold text-sky-700">
                ({toPersianDigits(pendingTrainingsCount)} در انتظار تکمیل)
              </span>
            </div>
          </div>

          <div className="p-3.5">
            <div className="font-sans text-[11px] font-bold text-slate-500">
              صورتجلسات کمیته ارسال‌شده
            </div>
            <div className="text-xl font-black text-indigo-700 mt-1">
              {toPersianDigits(companySubmissions.length)} جلسه
            </div>
          </div>

          <div className="p-3.5">
            <div className="font-sans text-[11px] font-bold text-slate-500">
              بازرسی‌های انجام‌شده بازرس
            </div>
            <div className="text-xl font-black text-sky-700 mt-1">
              {toPersianDigits(companyInspections.length)} مورد
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center gap-1.5 text-xs font-bold">
          {(
            [
              {
                id: 'notices',
                label: `نامه‌ها و اخطاریه‌های بازرس (${toPersianDigits(companyNotices.length)})`,
                icon: Mail
              },
              {
                id: 'trainings',
                label: `آموزش‌های ارسالی بازرس (${toPersianDigits(companyTrainings.length)})`,
                icon: GraduationCap
              },
              {
                id: 'committee',
                label: `ارسال جلسات کمیته حفاظت فنی (${toPersianDigits(companySubmissions.length)})`,
                icon: CalendarCheck
              },
              {
                id: 'inspections',
                label: `بازرسی‌های مرکز بهداشت (${toPersianDigits(companyInspections.length)})`,
                icon: ClipboardCheck
              }
            ] as const
          ).map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-teal-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {toastMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 1: INSPECTOR LETTERS & WARNINGS + COMPANY REPLY                  */}
      {/* ==================================================================== */}
      {activeTab === 'notices' && (
        <div className="space-y-4">
          {companyNotices.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="text-sm font-black text-slate-900">
                هیچ نامه یا اخطاریه باز از بازرس مرکز بهداشت برای این شرکت ثبت نشده است.
              </div>
              <p className="text-xs text-slate-500">
                هر نامه یا اخطاریه‌ای که توسط بازرس در سامانه مرکزی شبکه بهداشت برای «{company.nameFa}» صادر شود بلافاصله در این بخش نمایش داده می‌شود.
              </p>
            </div>
          ) : (
            companyNotices.map(ntc => {
              const sev = noticeSeverityLabel(ntc.severity);
              const draftText = noticeReplyDrafts[ntc.id] ?? ntc.companyResponse ?? '';
              const draftStatus =
                noticeStatusDrafts[ntc.id] ||
                (ntc.capaStatus === 'verified_closed' ? 'verified_closed' : 'in_progress');

              return (
                <div
                  key={ntc.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-slate-700">{ntc.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-black ${sev.textClass}`}>{sev.label}</span>
                      </div>
                      <h3 className="text-sm font-black text-slate-900 mt-1">{ntc.title}</h3>
                      <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                        فرستنده: {ntc.inspectorName} · تاریخ صدور: {ntc.issuedDate} · مهلت پاسخ:{' '}
                        <strong className="text-rose-700">{ntc.dueDate}</strong>
                      </div>
                    </div>

                    <div
                      className={`text-xs font-black ${
                        ntc.capaStatus === 'verified_closed'
                          ? 'text-emerald-700'
                          : ntc.capaStatus === 'in_progress'
                          ? 'text-amber-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {ntc.capaStatus === 'verified_closed'
                        ? 'تأیید و مختومه‌شده توسط بازرس'
                        : ntc.capaStatus === 'in_progress'
                        ? 'پاسخ ارسال‌شده / در حال پیگیری'
                        : 'جدید — در انتظار پاسخ شرکت'}
                    </div>
                  </div>

                  <p className="text-slate-700 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                    {ntc.details}
                  </p>

                  {/* Company Official Reply Form */}
                  <div className="space-y-2 pt-1">
                    <label className="block font-black text-slate-800">
                      پاسخ رسمی و گزارش اقدامات شرکت به بازرس مرکز بهداشت:
                    </label>
                    <textarea
                      value={draftText}
                      onChange={e =>
                        setNoticeReplyDrafts(prev => ({ ...prev, [ntc.id]: e.target.value }))
                      }
                      rows={2}
                      placeholder="شرح دقیق اقدامات اصلاحی انجام‌شده، شماره مستندات و زمان‌بندی تکمیل جهت ارسال به بازرس..."
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-teal-600"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={draftStatus}
                        onChange={e =>
                          setNoticeStatusDrafts(prev => ({
                            ...prev,
                            [ntc.id]: e.target.value as CountyInspectorNotice['capaStatus']
                          }))
                        }
                        className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold text-slate-800"
                      >
                        <option value="in_progress">وضعیت شرکت: در حال اجرا و پیگیری</option>
                        <option value="open">نیازمند مهلت / بررسی مجدد</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleReplyNotice(ntc)}
                        className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>ثبت و ارسال پاسخ به بازرس</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: INSPECTOR TRAINING DIRECTIVES + COMPANY EXECUTION REPLY       */}
      {/* ==================================================================== */}
      {activeTab === 'trainings' && (
        <div className="space-y-4">
          {companyTrainings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <GraduationCap className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="text-sm font-black text-slate-900">
                هنوز بسته یا دستورالعمل آموزشی از طرف بازرس برای این شرکت ارسال نشده است.
              </div>
            </div>
          ) : (
            companyTrainings.map(tr => {
              const replyVal = trainingReplyDrafts[tr.id] ?? tr.companyReply ?? '';
              const countVal =
                trainingCountDrafts[tr.id] ?? String(tr.trainedPersonnelCount || '');
              const statusVal =
                trainingStatusDrafts[tr.id] ||
                (tr.status === 'completed' ? 'completed' : 'completed');

              return (
                <div
                  key={tr.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {tr.code} · ارسال: {tr.sentDateFa} · مهلت اجرا:{' '}
                        <strong className="text-amber-700">{tr.dueDateFa}</strong>
                      </div>
                      <h3 className="text-sm font-black text-slate-900 mt-1">{tr.topicFa}</h3>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        فرستنده: {tr.inspectorName} · گروه هدف: <strong>{tr.targetAudienceFa}</strong>
                      </div>
                    </div>

                    <span
                      className={`font-black ${
                        tr.status === 'completed'
                          ? 'text-emerald-700'
                          : tr.status === 'in_progress'
                          ? 'text-amber-700'
                          : 'text-sky-700'
                      }`}
                    >
                      {tr.status === 'completed'
                        ? 'برگزار و گزارش شده'
                        : tr.status === 'in_progress'
                        ? 'در حال برگزاری'
                        : 'جدید — در انتظار اجرا'}
                    </span>
                  </div>

                  <p className="text-slate-700 leading-relaxed bg-emerald-50/50 border border-emerald-200/70 rounded-xl p-3">
                    {tr.contentDetailsFa}
                  </p>

                  {/* Company Training Execution Response */}
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          تعداد نفرات آموزش‌دیده
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={countVal}
                          onChange={e =>
                            setTrainingCountDrafts(prev => ({ ...prev, [tr.id]: e.target.value }))
                          }
                          placeholder="مثلاً ۶۵"
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">وضعیت اجرا</label>
                        <select
                          value={statusVal}
                          onChange={e =>
                            setTrainingStatusDrafts(prev => ({
                              ...prev,
                              [tr.id]: e.target.value as 'in_progress' | 'completed'
                            }))
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                        >
                          <option value="in_progress">در حال برگزاری</option>
                          <option value="completed">برگزار و تکمیل شد</option>
                        </select>
                      </div>
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => handleReplyTraining(tr)}
                          className="w-full py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>ارسال گزارش آموزش به بازرس</span>
                        </button>
                      </div>
                    </div>
                    <textarea
                      value={replyVal}
                      onChange={e =>
                        setTrainingReplyDrafts(prev => ({ ...prev, [tr.id]: e.target.value }))
                      }
                      rows={2}
                      placeholder="گزارش برگزاری دوره، شیفت‌های پوشش‌داده‌شده و نتایج ارزیابی آموزش..."
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: SUBMIT TECHNICAL PROTECTION COMMITTEE MEETINGS                */}
      {/* ==================================================================== */}
      {activeTab === 'committee' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left: Form & 1-Click Send from Existing Committee Meetings */}
          <div className="xl:col-span-6 space-y-4">
            {/* Existing Committee Meetings in Company DB */}
            {localCommitteeMeetings.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
                <div className="pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-black text-slate-900">
                    ارسال سریع از جلسات ثبت‌شده در ماژول کمیته حفاظت فنی
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    با یک کلیک صورتجلسه رسمی را برای ثبت در پرونده شبکه بهداشت ارسال کنید
                  </p>
                </div>
                <div className="space-y-2">
                  {localCommitteeMeetings.slice(0, 4).map(m => {
                    const alreadySent = companySubmissions.some(
                      s => s.meetingNumber === m.meetingNumber
                    );
                    return (
                      <div
                        key={m.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-bold text-slate-900">
                            جلسه شماره {toPersianDigits(m.meetingNumber)} — تاریخ{' '}
                            {toPersianDigits(m.meetingDate)}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            حاضرین: {toPersianDigits(m.members?.length || 9)} نفر · مصوبات:{' '}
                            {toPersianDigits(m.actionItems?.length || 4)} بند
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={alreadySent}
                          onClick={() => handleQuickSendExistingCommittee(m.id)}
                          className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap inline-flex items-center gap-1 ${
                            alreadySent
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                          }`}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{alreadySent ? 'ارسال شده' : 'ارسال به مرکز بهداشت'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Direct New Committee Submission Form */}
            <form
              onSubmit={handleSubmitNewCommittee}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 text-xs"
            >
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-sm font-black text-slate-900">
                  ثبت و ارسال مستقیم صورتجلسه کمیته حفاظت فنی به مرکز بهداشت
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  صورتجلسه ارسالی بلافاصله در پرونده نظارتی «{company.nameFa}» در سامانه مرکزی شبکه بهداشت ثبت می‌شود
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">شماره جلسه</label>
                  <input
                    type="text"
                    value={meetingNumber}
                    onChange={e => setMeetingNumber(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تاریخ برگزاری</label>
                  <input
                    type="text"
                    value={meetingDateFa}
                    onChange={e => setMeetingDateFa(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تعداد حاضرین</label>
                  <input
                    type="number"
                    min={1}
                    value={attendeesCount}
                    onChange={e => setAttendeesCount(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تعداد کل مصوبات جلسه</label>
                  <input
                    type="number"
                    min={1}
                    value={resolutionsTotal}
                    onChange={e => setResolutionsTotal(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">مصوبات اجراشده</label>
                  <input
                    type="number"
                    min={0}
                    value={resolutionsImplemented}
                    onChange={e => setResolutionsImplemented(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  خلاصه مصوبات و تصمیمات کلیدی کمیته حفاظت فنی
                </label>
                <textarea
                  value={keyResolutionsFa}
                  onChange={e => setKeyResolutionsFa(e.target.value)}
                  rows={3}
                  required
                  placeholder="مصوبات ایمنی، بهداشت حرفه‌ای، پیگیری عوامل زیان‌آور و زمان‌بندی اجرا..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>ارسال رسمی صورتجلسه کمیته به مرکز بهداشت</span>
              </button>
            </form>
          </div>

          {/* Right: Sent Committee Minutes History & Inspector Review Feedback */}
          <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-indigo-600" />
                <span>تاریخچه صورتجلسات ارسال‌شده به مرکز بهداشت</span>
              </h3>
              <span className="font-mono tabular-nums text-xs font-bold text-slate-500">
                {toPersianDigits(companySubmissions.length)} جلسه
              </span>
            </div>

            {companySubmissions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                هنوز صورتجلسه‌ای از این شرکت به مرکز بهداشت ارسال نشده است.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {companySubmissions.map(sub => (
                  <div key={sub.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-slate-900">
                        جلسه شماره {toPersianDigits(sub.meetingNumber)} ({toPersianDigits(sub.meetingDateFa)})
                      </span>
                      <span
                        className={`font-black text-[11px] ${
                          sub.inspectorReviewStatus === 'approved'
                            ? 'text-emerald-700'
                            : sub.inspectorReviewStatus === 'needs_revision'
                            ? 'text-rose-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {sub.inspectorReviewStatus === 'approved'
                          ? 'تأیید و ثبت توسط بازرس'
                          : sub.inspectorReviewStatus === 'needs_revision'
                          ? 'نیازمند اصلاح / تکمیل'
                          : 'در انتظار بررسی بازرس'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                      تاریخ ارسال: {toPersianDigits(sub.sentDateFa)} · حاضرین:{' '}
                      {toPersianDigits(sub.attendeesCount)} · مصوبات:{' '}
                      {toPersianDigits(sub.resolutionsImplemented)}/{toPersianDigits(sub.resolutionsTotal)}
                    </div>
                    <p className="text-slate-700 leading-relaxed">{sub.keyResolutionsFa}</p>
                    {sub.inspectorNote && (
                      <div className="p-2.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-950 text-[11px]">
                        <strong>پاسخ / نظر بازرس مرکز بهداشت ({sub.inspectorReviewedAt}):</strong>{' '}
                        {sub.inspectorNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: INSPECTOR FIELD VISITS LOG & COMPANY FOLLOW-UP                */}
      {/* ==================================================================== */}
      {activeTab === 'inspections' && (
        <div className="space-y-4">
          {companyInspections.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              هنوز گزارش بازرسی میدانی از طرف بازرس مرکز بهداشت برای این شرکت ثبت نشده است.
            </div>
          ) : (
            companyInspections.map(ins => {
              const noteDraft = inspectionNoteDrafts[ins.id] ?? ins.companyFollowupNote ?? '';
              return (
                <div
                  key={ins.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div>
                      <span className="font-mono font-bold text-sky-700">{ins.code}</span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span className="font-black text-slate-900">{ins.inspectionTypeFa}</span>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        تاریخ: {toPersianDigits(ins.dateFa)} · {ins.inspectorName}
                      </div>
                    </div>
                    <span
                      className={`font-black ${
                        ins.resultStatus === 'compliant'
                          ? 'text-emerald-700'
                          : ins.resultStatus === 'minor_defects'
                          ? 'text-amber-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {ins.resultStatus === 'compliant'
                        ? 'مطلوب و منطبق'
                        : ins.resultStatus === 'minor_defects'
                        ? 'دارای نواقص جزئی'
                        : 'دارای نواقص بحرانی'}
                    </span>
                  </div>

                  <p className="text-slate-700 leading-relaxed">{ins.summaryFa}</p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={e =>
                        setInspectionNoteDrafts(prev => ({ ...prev, [ins.id]: e.target.value }))
                      }
                      placeholder="ثبت یادداشت پیگیری یا اقدامات انجام‌شده شرکت در پاسخ به این بازرسی..."
                      className="flex-1 min-w-[240px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleReplyInspection(ins)}
                      className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>ثبت پیگیری شرکت</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
