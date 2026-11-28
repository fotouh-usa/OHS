// ============================================================================
// Official Persian RTL A4 Printable / PDF Minutes View
// نمای چاپی و PDF رسمی صورتجلسه کمیته حفاظت فنی و بهداشت کار (ماده ۹۳ قانون کار)
// ============================================================================

import React from 'react';
import { Printer, X, CheckCircle2, FileText } from 'lucide-react';
import { CommitteeMeeting } from '../../../types';
import {
  AGENDA_SOURCE_LABELS,
  ATTENDANCE_STATUS_LABELS,
  COMMITTEE_MEMBER_ROLE_LABELS,
  MEETING_STATUS_META,
  PRIORITY_LABELS,
  RESOLUTION_STATUS_META,
  computeEffectiveResolutionStatus
} from '../../../services/committeeEngine';
import { toPersianDigits } from '../../../utils/persianDate';

interface CommitteePrintViewProps {
  meeting: CommitteeMeeting;
  onClose: () => void;
  onAfterPrintLog?: () => void;
}

export const CommitteePrintView: React.FC<CommitteePrintViewProps> = ({
  meeting,
  onClose,
  onAfterPrintLog
}) => {
  const completedRows = meeting.actionItems.filter(a => a.category === 'completed');
  const inProgressRows = meeting.actionItems.filter(a => a.category === 'in_progress');
  const newResolutionRows = meeting.actionItems.filter(a => a.category === 'new_resolution');

  const handlePrint = () => {
    onAfterPrintLog?.();
    setTimeout(() => {
      window.print();
    }, 60);
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-slate-900/70 overflow-y-auto p-3 sm:p-6 print:static print:inset-auto print:bg-white print:p-0 print:overflow-visible"
      dir="rtl"
    >
      {/* Floating Toolbar (Hidden on Print) */}
      <div className="no-print max-w-[210mm] mx-auto mb-4 bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            پیش‌نمایش چاپ و خروجی PDF رسمی صورتجلسه شماره {toPersianDigits(meeting.meetingNumber)}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            تنظیم‌شده روی قطع A4 عمودی با تکرار خودکار سرتیتر جدول‌ها در صفحات بعدی و حفظ محل امضای اعضا
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>چاپ / ذخیره PDF رسمی</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <X className="w-4 h-4" />
            <span>بستن پیش‌نمایش</span>
          </button>
        </div>
      </div>

      {/* Official A4 Sheet Container */}
      <div className="max-w-[210mm] mx-auto bg-white text-black border border-slate-300 shadow-lg p-6 sm:p-8 print:shadow-none print:border-none print:p-0 print:max-w-none space-y-5 text-[11px] leading-relaxed">
        {/* Official Regulatory Form Header */}
        <div className="border-2 border-slate-900 rounded-sm overflow-hidden">
          <div className="bg-slate-100 border-b-2 border-slate-900 px-4 py-2.5 flex items-center justify-between gap-4">
            <div className="text-right space-y-0.5">
              <div className="text-[10px] font-semibold text-slate-700">بسمه تعالی</div>
              <h1 className="text-sm sm:text-base font-black text-slate-950">
                صورتجلسه کمیته حفاظت فنی و بهداشت کار
              </h1>
              <div className="text-[10px] text-slate-700">
                موضوع ماده ۹۳ قانون کار و آیین‌نامه تشکیل کمیته حفاظت فنی و بهداشت کار
              </div>
            </div>
            <div className="text-left text-[11px] space-y-1 shrink-0 border-r border-slate-400 pr-4 tabular-nums">
              <div>
                <span className="text-slate-600">شماره جلسه: </span>
                <strong className="font-bold text-slate-950">
                  {toPersianDigits(meeting.meetingNumber)}
                </strong>
              </div>
              <div>
                <span className="text-slate-600">تاریخ تشکیل: </span>
                <strong className="font-bold text-slate-950">
                  {toPersianDigits(meeting.meetingDate)}
                </strong>
              </div>
              <div>
                <span className="text-slate-600">ساعت: </span>
                <strong className="font-bold text-slate-950">
                  {toPersianDigits(meeting.startTime)} الی {toPersianDigits(meeting.endTime)}
                </strong>
              </div>
              <div>
                <span className="text-slate-600">وضعیت پرونده: </span>
                <strong className="font-bold text-slate-950">
                  {MEETING_STATUS_META[meeting.status].labelFa}
                </strong>
              </div>
            </div>
          </div>

          {/* Section 1: Workshop & Session Info Grid */}
          <table className="w-full border-collapse text-[11px]">
            <tbody>
              <tr className="border-b border-slate-400">
                <td className="p-2 bg-slate-50 font-bold border-l border-slate-400 w-[16%]">
                  نام کارگاه
                </td>
                <td className="p-2 border-l border-slate-400 w-[34%] font-semibold">
                  {meeting.workshopInfo.workshopName}
                </td>
                <td className="p-2 bg-slate-50 font-bold border-l border-slate-400 w-[18%]">
                  کد تأمین اجتماعی
                </td>
                <td className="p-2 w-[32%] font-mono tabular-nums">
                  {toPersianDigits(meeting.workshopInfo.socialSecurityCode || '—')}
                </td>
              </tr>
              <tr className="border-b border-slate-400">
                <td className="p-2 bg-slate-50 font-bold border-l border-slate-400">
                  نوع فعالیت کارگاه
                </td>
                <td className="p-2 border-l border-slate-400">
                  {meeting.workshopInfo.activityType || '—'}
                </td>
                <td className="p-2 bg-slate-50 font-bold border-l border-slate-400">
                  واحد اجرایی
                </td>
                <td className="p-2">{meeting.workshopInfo.executiveUnit || '—'}</td>
              </tr>
              <tr className="border-b border-slate-400">
                <td className="p-2 bg-slate-50 font-bold border-l border-slate-400">
                  آمار کارگران
                </td>
                <td className="p-2 border-l border-slate-400 tabular-nums">
                  تعداد کل: <strong>{toPersianDigits(meeting.workshopInfo.totalWorkers)}</strong> نفر
                  {' · '}مرد: <strong>{toPersianDigits(meeting.workshopInfo.maleWorkers)}</strong>
                  {' · '}زن: <strong>{toPersianDigits(meeting.workshopInfo.femaleWorkers)}</strong>
                </td>
                <td className="p-2 bg-slate-50 font-bold border-l border-slate-400">
                  مکان تشکیل جلسه
                </td>
                <td className="p-2">{meeting.location || '—'}</td>
              </tr>
              <tr className="border-b border-slate-400">
                <td className="p-2 bg-slate-50 font-bold border-l border-slate-400">نشانی کارگاه</td>
                <td className="p-2" colSpan={3}>
                  {meeting.workshopInfo.address || '—'}
                </td>
              </tr>
              <tr>
                <td className="p-2 bg-slate-50 font-bold border-l border-slate-400">
                  تلفن و فکس
                </td>
                <td className="p-2 border-l border-slate-400 tabular-nums">
                  تلفن: {toPersianDigits(meeting.workshopInfo.phone || '—')}
                  {' / '}فکس: {toPersianDigits(meeting.workshopInfo.fax || '—')}
                </td>
                <td className="p-2 bg-slate-50 font-bold border-l border-slate-400">آدرس ایمیل</td>
                <td className="p-2 font-mono text-[10px]">
                  {meeting.workshopInfo.email || '—'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 2: Agenda Topics */}
        <div>
          <div className="bg-slate-900 text-white px-3 py-1.5 font-bold text-xs">
            بخش دوم — دستور جلسه و موضوعات مطرح‌شده ({toPersianDigits(meeting.agendaItems.length)} موضوع)
          </div>
          <table className="committee-print-table border border-slate-500 text-[10.5px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-500">
                <th className="p-1.5 border-l border-slate-400 w-9 text-center">ردیف</th>
                <th className="p-1.5 border-l border-slate-400 w-[26%] text-right">عنوان / موضوع</th>
                <th className="p-1.5 border-l border-slate-400 text-right">شرح موضوع و مستندات مرتبط</th>
                <th className="p-1.5 border-l border-slate-400 w-[16%] text-right">منبع موضوع</th>
                <th className="p-1.5 w-[10%] text-center">اولویت</th>
              </tr>
            </thead>
            <tbody>
              {meeting.agendaItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-3 text-center text-slate-500">
                    موضوعی در دستور جلسه ثبت نشده است.
                  </td>
                </tr>
              ) : (
                meeting.agendaItems.map((ag, idx) => (
                  <tr key={ag.id} className="border-b border-slate-300 align-top">
                    <td className="p-1.5 border-l border-slate-300 text-center tabular-nums font-bold">
                      {toPersianDigits(idx + 1)}
                    </td>
                    <td className="p-1.5 border-l border-slate-300 font-bold">{ag.title}</td>
                    <td className="p-1.5 border-l border-slate-300">
                      <div>{ag.description || '—'}</div>
                      {ag.relatedDocuments && (
                        <div className="text-[9.5px] text-slate-600 mt-1">
                          مستندات مرتبط: {ag.relatedDocuments}
                        </div>
                      )}
                      {ag.linkedRecord && (
                        <div className="text-[9.5px] text-slate-700 mt-0.5 font-mono">
                          پیوند سیستمی: {ag.linkedRecord.recordCode} — {ag.linkedRecord.recordTitle}
                        </div>
                      )}
                    </td>
                    <td className="p-1.5 border-l border-slate-300">
                      {AGENDA_SOURCE_LABELS[ag.sourceType]}
                    </td>
                    <td className="p-1.5 text-center font-semibold">
                      {PRIORITY_LABELS[ag.priority].labelFa}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Section 3A: Completed Actions */}
        <div>
          <div className="bg-slate-800 text-white px-3 py-1.5 font-bold text-xs">
            بخش سوم (الف) — اقدامات انجام‌شده ({toPersianDigits(completedRows.length)} مورد)
          </div>
          <table className="committee-print-table border border-slate-500 text-[10.5px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-500">
                <th className="p-1.5 border-l border-slate-400 w-9 text-center">ردیف</th>
                <th className="p-1.5 border-l border-slate-400 w-[13%] text-right">شناسه</th>
                <th className="p-1.5 border-l border-slate-400 text-right">موضوع و شرح اقدام انجام‌شده</th>
                <th className="p-1.5 border-l border-slate-400 w-[16%] text-right">اقدام‌کننده</th>
                <th className="p-1.5 border-l border-slate-400 w-[14%] text-right">پیگیری‌کننده</th>
                <th className="p-1.5 w-[20%] text-right">نتیجه / شواهد و تأیید</th>
              </tr>
            </thead>
            <tbody>
              {completedRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-2.5 text-center text-slate-500">
                    موردی در بخش اقدامات انجام‌شده ثبت نشده است.
                  </td>
                </tr>
              ) : (
                completedRows.map((row, idx) => (
                  <tr key={row.id} className="border-b border-slate-300 align-top">
                    <td className="p-1.5 border-l border-slate-300 text-center tabular-nums font-bold">
                      {toPersianDigits(idx + 1)}
                    </td>
                    <td className="p-1.5 border-l border-slate-300 font-mono text-[9.5px]">
                      {row.resolutionCode}
                    </td>
                    <td className="p-1.5 border-l border-slate-300">
                      {row.topicTitle && <div className="font-bold">{row.topicTitle}</div>}
                      <div>{row.description}</div>
                    </td>
                    <td className="p-1.5 border-l border-slate-300">{row.executorUnitOrPerson || '—'}</td>
                    <td className="p-1.5 border-l border-slate-300">{row.followerUnitOrPerson || '—'}</td>
                    <td className="p-1.5">
                      <div>{row.followupResult || 'تکمیل‌شده'}</div>
                      {row.verifiedByName && (
                        <div className="text-[9.5px] text-slate-600 mt-0.5">
                          تأیید: {row.verifiedByName} ({toPersianDigits(row.verifiedAt || '')})
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Section 3B: In-Progress Items */}
        <div>
          <div className="bg-slate-800 text-white px-3 py-1.5 font-bold text-xs">
            بخش سوم (ب) — موارد در دست اقدام ({toPersianDigits(inProgressRows.length)} مورد)
          </div>
          <table className="committee-print-table border border-slate-500 text-[10.5px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-500">
                <th className="p-1.5 border-l border-slate-400 w-9 text-center">ردیف</th>
                <th className="p-1.5 border-l border-slate-400 w-[13%] text-right">شناسه</th>
                <th className="p-1.5 border-l border-slate-400 text-right">موضوع، شرح و وضعیت قبلی / مانع</th>
                <th className="p-1.5 border-l border-slate-400 w-[14%] text-right">اقدام‌کننده</th>
                <th className="p-1.5 border-l border-slate-400 w-[12%] text-right">پیگیری‌کننده</th>
                <th className="p-1.5 border-l border-slate-400 w-[10%] text-center">مهلت</th>
                <th className="p-1.5 w-[12%] text-center">پیشرفت / وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {inProgressRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-2.5 text-center text-slate-500">
                    موردی در بخش موارد در دست اقدام ثبت نشده است.
                  </td>
                </tr>
              ) : (
                inProgressRows.map((row, idx) => {
                  const effStatus = computeEffectiveResolutionStatus(row);
                  return (
                    <tr key={row.id} className="border-b border-slate-300 align-top">
                      <td className="p-1.5 border-l border-slate-300 text-center tabular-nums font-bold">
                        {toPersianDigits(idx + 1)}
                      </td>
                      <td className="p-1.5 border-l border-slate-300 font-mono text-[9.5px]">
                        {row.resolutionCode}
                      </td>
                      <td className="p-1.5 border-l border-slate-300">
                        {row.topicTitle && <div className="font-bold">{row.topicTitle}</div>}
                        <div>{row.description}</div>
                        {row.previousStatus && (
                          <div className="text-[9.5px] text-slate-600 mt-0.5">
                            وضعیت قبلی: {row.previousStatus}
                          </div>
                        )}
                        {row.blockerOrObstacle && (
                          <div className="text-[9.5px] text-slate-700 mt-0.5">
                            مانع احتمالی: {row.blockerOrObstacle}
                          </div>
                        )}
                      </td>
                      <td className="p-1.5 border-l border-slate-300">{row.executorUnitOrPerson || '—'}</td>
                      <td className="p-1.5 border-l border-slate-300">{row.followerUnitOrPerson || '—'}</td>
                      <td className="p-1.5 border-l border-slate-300 text-center tabular-nums">
                        {toPersianDigits(row.dueDate || '—')}
                      </td>
                      <td className="p-1.5 text-center tabular-nums">
                        <div className="font-bold">{RESOLUTION_STATUS_META[effStatus].labelFa}</div>
                        {typeof row.progressPercent === 'number' && (
                          <div className="text-[9.5px]">{toPersianDigits(row.progressPercent)}٪</div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Section 3C: New Resolutions */}
        <div>
          <div className="bg-slate-900 text-white px-3 py-1.5 font-bold text-xs">
            بخش سوم (ج) — مصوبات جدید جلسه ({toPersianDigits(newResolutionRows.length)} مصوبه)
          </div>
          <table className="committee-print-table border border-slate-500 text-[10.5px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-500">
                <th className="p-1.5 border-l border-slate-400 w-9 text-center">ردیف</th>
                <th className="p-1.5 border-l border-slate-400 w-[13%] text-right">کد مصوبه</th>
                <th className="p-1.5 border-l border-slate-400 text-right">موضوع و شرح مصوبه</th>
                <th className="p-1.5 border-l border-slate-400 w-[15%] text-right">اقدام‌کننده</th>
                <th className="p-1.5 border-l border-slate-400 w-[13%] text-right">پیگیری‌کننده</th>
                <th className="p-1.5 border-l border-slate-400 w-[10%] text-center">مهلت انجام</th>
                <th className="p-1.5 w-[14%] text-right">وضعیت / توضیحات</th>
              </tr>
            </thead>
            <tbody>
              {newResolutionRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-2.5 text-center text-slate-500">
                    مصوبه جدیدی در این جلسه ثبت نشده است.
                  </td>
                </tr>
              ) : (
                newResolutionRows.map((row, idx) => {
                  const effStatus = computeEffectiveResolutionStatus(row);
                  return (
                    <tr key={row.id} className="border-b border-slate-300 align-top">
                      <td className="p-1.5 border-l border-slate-300 text-center tabular-nums font-bold">
                        {toPersianDigits(idx + 1)}
                      </td>
                      <td className="p-1.5 border-l border-slate-300 font-mono text-[9.5px]">
                        {row.resolutionCode}
                      </td>
                      <td className="p-1.5 border-l border-slate-300">
                        {row.topicTitle && <div className="font-bold">{row.topicTitle}</div>}
                        <div>
                          {row.noActionRequired
                            ? `بدون اقدام — دلیل: ${row.noActionReason || 'ثبت‌نشده'}`
                            : row.description}
                        </div>
                        {row.linkedRecord && (
                          <div className="text-[9.5px] text-slate-600 mt-0.5 font-mono">
                            پیوند: {row.linkedRecord.recordCode}
                          </div>
                        )}
                      </td>
                      <td className="p-1.5 border-l border-slate-300">
                        {row.noActionRequired ? '—' : row.executorUnitOrPerson || '—'}
                      </td>
                      <td className="p-1.5 border-l border-slate-300">
                        {row.noActionRequired ? '—' : row.followerUnitOrPerson || '—'}
                      </td>
                      <td className="p-1.5 border-l border-slate-300 text-center tabular-nums">
                        {row.noActionRequired ? '—' : toPersianDigits(row.dueDate || '—')}
                      </td>
                      <td className="p-1.5">
                        <div className="font-semibold">
                          {row.noActionRequired
                            ? 'بدون اقدام'
                            : RESOLUTION_STATUS_META[effStatus].labelFa}
                        </div>
                        {row.followupResult && (
                          <div className="text-[9.5px] text-slate-600">{row.followupResult}</div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Section 4: Official Committee Members & Signatures */}
        <div className="committee-print-avoid-break">
          <div className="bg-slate-900 text-white px-3 py-1.5 font-bold text-xs">
            بخش چهارم — اعضای رسمی کمیته حفاظت فنی و بهداشت کار و امضای حاضران
          </div>
          <table className="committee-print-table border border-slate-500 text-[10.5px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-500">
                <th className="p-1.5 border-l border-slate-400 w-9 text-center">ردیف</th>
                <th className="p-1.5 border-l border-slate-400 w-[22%] text-right">نام و نام خانوادگی</th>
                <th className="p-1.5 border-l border-slate-400 w-[24%] text-right">سمت / نقش در کمیته</th>
                <th className="p-1.5 border-l border-slate-400 w-[20%] text-right">نمایندگی / واحد سازمانی</th>
                <th className="p-1.5 border-l border-slate-400 w-[12%] text-center">وضعیت حضور</th>
                <th className="p-1.5 text-center">امضا / تأیید حضور</th>
              </tr>
            </thead>
            <tbody>
              {meeting.members.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-3 text-center text-slate-500">
                    عضوی در جدول اعضای کمیته ثبت نشده است.
                  </td>
                </tr>
              ) : (
                meeting.members.map((m, idx) => (
                  <tr key={m.id} className="border-b border-slate-300">
                    <td className="p-2 border-l border-slate-300 text-center tabular-nums font-bold">
                      {toPersianDigits(idx + 1)}
                    </td>
                    <td className="p-2 border-l border-slate-300 font-bold">{m.fullName}</td>
                    <td className="p-2 border-l border-slate-300">
                      {m.committeeRole === 'other_official' && m.customRoleTitle
                        ? m.customRoleTitle
                        : COMMITTEE_MEMBER_ROLE_LABELS[m.committeeRole]}
                    </td>
                    <td className="p-2 border-l border-slate-300">{m.departmentOrRep || '—'}</td>
                    <td className="p-2 border-l border-slate-300 text-center font-semibold">
                      {ATTENDANCE_STATUS_LABELS[m.attendanceStatus].labelFa}
                    </td>
                    <td className="p-2 text-center min-h-[42px] h-11 align-middle">
                      {m.signedDigitally ? (
                        <div className="text-[9.5px] text-emerald-900 font-semibold leading-tight">
                          <span className="inline-flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            تأیید الکترونیکی
                          </span>
                          {m.signedAt && (
                            <div className="font-mono text-[8.5px] text-slate-600">
                              {toPersianDigits(m.signedAt)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-[9px] text-slate-400">محل امضا</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Section 5: Invitees */}
        <div className="committee-print-avoid-break">
          <div className="bg-slate-800 text-white px-3 py-1.5 font-bold text-xs">
            بخش پنجم — دعوت‌شدگان جلسه ({toPersianDigits(meeting.invitees.length)} نفر)
          </div>
          <table className="committee-print-table border border-slate-500 text-[10.5px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-500">
                <th className="p-1.5 border-l border-slate-400 w-9 text-center">ردیف</th>
                <th className="p-1.5 border-l border-slate-400 w-[20%] text-right">نام و نام خانوادگی</th>
                <th className="p-1.5 border-l border-slate-400 w-[18%] text-right">سمت / تخصص</th>
                <th className="p-1.5 border-l border-slate-400 w-[18%] text-right">واحد / سازمان</th>
                <th className="p-1.5 border-l border-slate-400 text-right">علت دعوت</th>
                <th className="p-1.5 border-l border-slate-400 w-[11%] text-center">حضور</th>
                <th className="p-1.5 w-[14%] text-center">امضا</th>
              </tr>
            </thead>
            <tbody>
              {meeting.invitees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-2.5 text-center text-slate-500">
                    مدعو خارج از اعضای رسمی در این جلسه ثبت نشده است.
                  </td>
                </tr>
              ) : (
                meeting.invitees.map((inv, idx) => (
                  <tr key={inv.id} className="border-b border-slate-300">
                    <td className="p-2 border-l border-slate-300 text-center tabular-nums font-bold">
                      {toPersianDigits(idx + 1)}
                    </td>
                    <td className="p-2 border-l border-slate-300 font-bold">{inv.fullName}</td>
                    <td className="p-2 border-l border-slate-300">{inv.titleOrSpecialty || '—'}</td>
                    <td className="p-2 border-l border-slate-300">{inv.unitOrOrganization || '—'}</td>
                    <td className="p-2 border-l border-slate-300">{inv.invitationReason || '—'}</td>
                    <td className="p-2 border-l border-slate-300 text-center">
                      {ATTENDANCE_STATUS_LABELS[inv.attendanceStatus].labelFa}
                    </td>
                    <td className="p-2 text-center h-10">
                      {inv.signedDigitally ? (
                        <div className="text-[9px] text-emerald-900 font-semibold">
                          تأیید دیجیتال
                          {inv.signedAt && (
                            <div className="font-mono text-[8px] text-slate-600">
                              {toPersianDigits(inv.signedAt)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-[9px] text-slate-400">محل امضا</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Section 6: Next Meeting, Notes, Attachments & Inspector Evaluation */}
        <div className="committee-print-avoid-break border border-slate-500">
          <div className="bg-slate-900 text-white px-3 py-1.5 font-bold text-xs">
            بخش ششم — تاریخ جلسه بعد، توضیحات، پیوست‌ها و ارزیابی بازرس / کارشناس بررسی‌کننده
          </div>
          <div className="p-3 space-y-2.5 text-[10.5px]">
            <div className="grid grid-cols-2 gap-4 border-b border-slate-300 pb-2">
              <div>
                <span className="font-bold text-slate-700">تاریخ پیشنهادی جلسه بعد: </span>
                <span className="font-bold tabular-nums">
                  {toPersianDigits(meeting.nextMeetingDate || 'تعیین نشده')}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-700">پیوست‌های جلسه: </span>
                <span>
                  {meeting.sessionAttachments.length > 0
                    ? meeting.sessionAttachments.map(a => a.name).join('، ')
                    : 'بدون پیوست فایل'}
                </span>
              </div>
            </div>

            <div className="border-b border-slate-300 pb-2">
              <div className="font-bold text-slate-700 mb-0.5">توضیحات تکمیلی صورتجلسه:</div>
              <div>{meeting.generalNotes || '—'}</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-300 pb-2.5">
              <div>
                <div className="font-bold text-slate-700 mb-0.5">
                  نام و نام خانوادگی بازرس / بازرسان یا کارشناس بررسی‌کننده:
                </div>
                <div>{meeting.inspectorNames || '—'}</div>
              </div>
              <div>
                <div className="font-bold text-slate-700 mb-0.5">
                  نتیجه ارزیابی یا بازدید:
                </div>
                <div>{meeting.inspectionOrEvaluationResult || '—'}</div>
              </div>
            </div>

            {/* Official Physical Stamp & Approval Signatures Box */}
            <div className="grid grid-cols-3 gap-4 pt-3 text-center">
              <div className="border border-slate-300 p-2.5 min-h-[72px] flex flex-col justify-between">
                <div className="font-bold text-slate-800">دبیر کمیته / مسئول حفاظت فنی و بهداشت</div>
                <div className="text-[9.5px] text-slate-600 mt-4">
                  {meeting.finalizedByName
                    ? `ثبت نهایی: ${meeting.finalizedByName} (${toPersianDigits(meeting.finalizedAt || '')})`
                    : 'نام، تاریخ و امضا'}
                </div>
              </div>
              <div className="border border-slate-300 p-2.5 min-h-[72px] flex flex-col justify-between">
                <div className="font-bold text-slate-800">رئیس کمیته / نماینده کارفرما</div>
                <div className="text-[9.5px] text-slate-600 mt-4">
                  {meeting.approvedByName
                    ? `تأیید رسمی: ${meeting.approvedByName} (${toPersianDigits(meeting.approvedAt || '')})`
                    : 'مهر کارگاه و امضا'}
                </div>
              </div>
              <div className="border border-slate-300 p-2.5 min-h-[72px] flex flex-col justify-between">
                <div className="font-bold text-slate-800">بازرس اداره کار / بهداشت حرفه‌ای</div>
                <div className="text-[9.5px] text-slate-600 mt-4">نام، تاریخ بررسی و امضا</div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-[9px] text-slate-500 border-t border-slate-200">
              <span className="inline-flex items-center gap-1">
                <FileText className="w-3 h-3" />
                نسخه چاپی رسمی سامانه جامع مدیریت HSE — صورتجلسه شماره {toPersianDigits(meeting.meetingNumber)}
              </span>
              <span className="tabular-nums">
                آخرین بروزرسانی: {toPersianDigits(meeting.updatedAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
