// ============================================================================
// Section 7: Standalone Committee Resolution Tracking & Verification
// بخش هفتم: پیگیری مستقل مصوبات کمیته حفاظت فنی، ثبت شواهد اجرا و راستی‌آزمایی
// ============================================================================

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpLeft,
  CheckCircle2,
  ClipboardCheck,
  Link2,
  Paperclip,
  Search,
  Trash2,
  X
} from 'lucide-react';
import {
  CAPANavIntent,
  CommitteeActionCategory,
  CommitteeActionRow,
  CommitteeAttachment,
  CommitteeMeeting,
  CommitteeResolutionStatus,
  UserProfile
} from '../../../types';
import {
  ACTION_CATEGORY_META,
  CommitteePermissions,
  LINKED_RECORD_TYPE_LABELS,
  RESOLUTION_STATUS_META,
  computeEffectiveResolutionStatus,
  getTodayShamsiEn,
  normalizeDigitsToEn,
  validateResolutionClosure
} from '../../../services/committeeEngine';
import { db } from '../../../services/storage';
import { toPersianDigits } from '../../../utils/persianDate';
import { SourceCapaLinkBadge } from '../../common/SourceCapaLinkBadge';

interface CommitteeResolutionTrackerProps {
  meetings: CommitteeMeeting[];
  currentUser: UserProfile;
  perms: CommitteePermissions;
  onRefresh: () => void;
  onOpenMeeting: (meetingId: string) => void;
  onOpenCapa?: (intent: CAPANavIntent) => void;
  onNavigate?: (moduleKey: string) => void;
}

export const CommitteeResolutionTracker: React.FC<CommitteeResolutionTrackerProps> = ({
  meetings,
  currentUser,
  perms,
  onRefresh,
  onOpenMeeting,
  onOpenCapa,
  onNavigate
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CommitteeResolutionStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CommitteeActionCategory>('all');
  const [meetingFilter, setMeetingFilter] = useState<string>('all');

  // Edit / Verification modal state
  const [activeRow, setActiveRow] = useState<CommitteeActionRow | null>(null);
  const [editStatus, setEditStatus] = useState<CommitteeResolutionStatus>('in_progress');
  const [editProgress, setEditProgress] = useState<number>(0);
  const [editResult, setEditResult] = useState('');
  const [editBlocker, setEditBlocker] = useState('');
  const [editEvidence, setEditEvidence] = useState('');
  const [editVerification, setEditVerification] = useState('');
  const [editVerifierName, setEditVerifierName] = useState('');
  const [editVerifiedAt, setEditVerifiedAt] = useState('');
  const [editAttachments, setEditAttachments] = useState<CommitteeAttachment[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const evidenceFileRef = useRef<HTMLInputElement>(null);

  const allResolutions = useMemo(() => {
    return meetings.flatMap(m =>
      m.actionItems.map(item => ({
        ...item,
        meetingId: m.id,
        meetingNumber: m.meetingNumber,
        meetingDate: m.meetingDate
      }))
    );
  }, [meetings]);

  const counts = useMemo(() => {
    let total = 0;
    let open = 0;
    let overdue = 0;
    let completed = 0;
    let cancelled = 0;
    allResolutions.forEach(r => {
      if (r.noActionRequired) return;
      total += 1;
      const eff = computeEffectiveResolutionStatus(r);
      if (eff === 'completed') completed += 1;
      else if (eff === 'cancelled') cancelled += 1;
      else if (eff === 'overdue') {
        overdue += 1;
        open += 1;
      } else {
        open += 1;
      }
    });
    return { total, open, overdue, completed, cancelled };
  }, [allResolutions]);

  const filtered = useMemo(() => {
    const q = normalizeDigitsToEn(searchQuery).toLowerCase();
    return allResolutions.filter(row => {
      const eff = computeEffectiveResolutionStatus(row);
      if (statusFilter !== 'all' && eff !== statusFilter) return false;
      if (categoryFilter !== 'all' && row.category !== categoryFilter) return false;
      if (meetingFilter !== 'all' && row.meetingId !== meetingFilter) return false;
      if (q) {
        const hay = normalizeDigitsToEn(
          `${row.resolutionCode} ${row.topicTitle} ${row.description} ${row.executorUnitOrPerson} ${row.followerUnitOrPerson} ${row.meetingNumber} ${row.followupResult}`
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allResolutions, statusFilter, categoryFilter, meetingFilter, searchQuery]);

  const openModal = (row: CommitteeActionRow) => {
    const eff = computeEffectiveResolutionStatus(row);
    setActiveRow(row);
    setEditStatus(eff === 'overdue' ? 'in_progress' : eff);
    setEditProgress(row.progressPercent ?? (eff === 'completed' ? 100 : 0));
    setEditResult(row.followupResult || '');
    setEditBlocker(row.blockerOrObstacle || '');
    setEditEvidence(row.executionEvidenceText || '');
    setEditVerification(row.verificationResult || '');
    setEditVerifierName(row.verifiedByName || currentUser.name);
    setEditVerifiedAt(row.verifiedAt || getTodayShamsiEn());
    setEditAttachments(row.attachments || []);
    setValidationErrors([]);
  };

  const handleUploadEvidence = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        setEditAttachments(prev => [
          ...prev,
          {
            id: `att_res_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            size: file.size,
            mimeType: file.type || 'application/octet-stream',
            dataUrl,
            uploadedAt: getTodayShamsiEn(),
            uploadedBy: currentUser.name
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSaveTracking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRow) return;

    if (editStatus === 'completed' && !perms.canVerifyAndCloseResolution) {
      setValidationErrors([
        'نقش کاربری شما مجاز به راستی‌آزمایی و بستن نهایی مصوبه نیست. لطفاً وضعیت را «در حال انجام» ثبت کنید تا مسئول مجاز تأیید نماید.'
      ]);
      return;
    }

    const candidate: CommitteeActionRow = {
      ...activeRow,
      followupStatus: editStatus,
      progressPercent: editStatus === 'completed' ? 100 : editProgress,
      followupResult: editResult.trim(),
      blockerOrObstacle: editBlocker.trim() || undefined,
      executionEvidenceText: editEvidence.trim() || undefined,
      verificationResult: editVerification.trim() || undefined,
      verifiedByName: editStatus === 'completed' ? editVerifierName.trim() : activeRow.verifiedByName,
      verifiedAt: editStatus === 'completed' ? editVerifiedAt.trim() : activeRow.verifiedAt,
      attachments: editAttachments
    };

    if (editStatus === 'completed') {
      const closureErrors = validateResolutionClosure(candidate);
      if (closureErrors.length > 0) {
        setValidationErrors(closureErrors);
        return;
      }
    }

    db.updateCommitteeResolution(
      activeRow.meetingId,
      activeRow.id,
      {
        followupStatus: candidate.followupStatus,
        progressPercent: candidate.progressPercent,
        followupResult: candidate.followupResult,
        blockerOrObstacle: candidate.blockerOrObstacle,
        executionEvidenceText: candidate.executionEvidenceText,
        verificationResult: candidate.verificationResult,
        verifiedByName: candidate.verifiedByName,
        verifiedAt: candidate.verifiedAt,
        attachments: candidate.attachments
      },
      editStatus === 'completed'
        ? `راستی‌آزمایی و بستن مصوبه ${activeRow.resolutionCode} توسط ${candidate.verifiedByName}`
        : `به‌روزرسانی پیگیری مصوبه ${activeRow.resolutionCode} (${RESOLUTION_STATUS_META[editStatus].labelFa} — پیشرفت ${toPersianDigits(candidate.progressPercent ?? 0)}٪)`,
      editStatus === 'completed' ? 'resolution_verified' : 'resolution_updated'
    );

    setActiveRow(null);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      {/* Compact Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-xs text-slate-500">کل مصوبات قابل پیگیری</div>
          <div className="text-xl font-bold text-slate-900 tabular-nums mt-1">
            {toPersianDigits(counts.total)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-xs text-slate-500">مصوبات باز / در حال انجام</div>
          <div className="text-xl font-bold text-amber-700 tabular-nums mt-1">
            {toPersianDigits(counts.open)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-xs text-slate-500">سررسیدگذشته (نیاز به پیگیری فوری)</div>
          <div className="text-xl font-bold text-rose-700 tabular-nums mt-1">
            {toPersianDigits(counts.overdue)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-xs text-slate-500">انجام‌شده و راستی‌آزمایی‌شده</div>
          <div className="text-xl font-bold text-emerald-700 tabular-nums mt-1">
            {toPersianDigits(counts.completed)}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو بر اساس کد مصوبه، شرح، مسئول اجرا، پیگیری‌کننده یا شماره جلسه..."
              className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-emerald-600"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value as 'all' | CommitteeActionCategory)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-emerald-600"
          >
            <option value="all">همه دسته‌ها</option>
            <option value="new_resolution">مصوبات جدید</option>
            <option value="in_progress">موارد در دست اقدام</option>
            <option value="completed">اقدامات انجام‌شده</option>
          </select>

          <select
            value={meetingFilter}
            onChange={e => setMeetingFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-emerald-600"
          >
            <option value="all">همه جلسات کمیته</option>
            {meetings.map(m => (
              <option key={m.id} value={m.id}>
                جلسه {toPersianDigits(m.meetingNumber)} ({toPersianDigits(m.meetingDate)})
              </option>
            ))}
          </select>
        </div>

        {/* Interactive Status Segmented Control */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {(
            [
              ['all', 'همه وضعیت‌ها'],
              ['new', 'جدید'],
              ['in_progress', 'در حال انجام'],
              ['overdue', 'سررسیدگذشته'],
              ['completed', 'انجام‌شده'],
              ['cancelled', 'لغوشده']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Resolutions Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="px-3 py-3 font-bold whitespace-nowrap">شناسه مصوبه / جلسه</th>
                <th className="px-3 py-3 font-bold">شرح مصوبه و پیوند سیستمی</th>
                <th className="px-3 py-3 font-bold whitespace-nowrap">مسئول اجرا / پیگیری</th>
                <th className="px-3 py-3 font-bold whitespace-nowrap">مهلت و وضعیت</th>
                <th className="px-3 py-3 font-bold whitespace-nowrap">اقدام اصلاحی (CAPA)</th>
                <th className="px-3 py-3 font-bold text-center whitespace-nowrap">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    مصوبه‌ای با فیلتر انتخاب‌شده یافت نشد.
                  </td>
                </tr>
              ) : (
                filtered.map(row => {
                  const effStatus = computeEffectiveResolutionStatus(row);
                  const statusMeta = RESOLUTION_STATUS_META[effStatus];
                  return (
                    <tr key={`${row.meetingId}_${row.id}`} className="hover:bg-slate-50/80 align-top">
                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="font-mono font-bold text-slate-900">{row.resolutionCode}</div>
                        <button
                          type="button"
                          onClick={() => onOpenMeeting(row.meetingId)}
                          className="text-[11px] text-emerald-700 hover:text-emerald-900 font-semibold mt-1 inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>جلسه {toPersianDigits(row.meetingNumber)}</span>
                          <ArrowUpLeft className="w-3 h-3" />
                        </button>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {ACTION_CATEGORY_META[row.category].labelFa}
                        </div>
                      </td>

                      <td className="px-3 py-3 min-w-[260px] max-w-md space-y-1">
                        {row.topicTitle && (
                          <div className="font-bold text-slate-900">{row.topicTitle}</div>
                        )}
                        <div className="text-slate-700 leading-relaxed">
                          {row.noActionRequired
                            ? `بدون اقدام — ${row.noActionReason || ''}`
                            : row.description}
                        </div>
                        {row.followupResult && (
                          <div className="text-[11px] text-slate-500">
                            نتیجه پیگیری: {row.followupResult}
                          </div>
                        )}
                        {row.verifiedByName && effStatus === 'completed' && (
                          <div className="text-[11px] text-emerald-700 font-semibold">
                            راستی‌آزمایی: {row.verifiedByName} · {toPersianDigits(row.verifiedAt || '')}
                          </div>
                        )}
                        {row.linkedRecord && (
                          <div className="pt-0.5">
                            <button
                              type="button"
                              onClick={() => onNavigate?.(row.linkedRecord!.moduleKey)}
                              className="inline-flex items-center gap-1 text-[11px] text-indigo-700 hover:underline font-semibold cursor-pointer"
                            >
                              <Link2 className="w-3 h-3" />
                              <span>
                                پیوند به {LINKED_RECORD_TYPE_LABELS[row.linkedRecord.recordType]}:{' '}
                                {row.linkedRecord.recordCode}
                              </span>
                            </button>
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap space-y-1">
                        <div>
                          <span className="text-slate-400 text-[11px]">اجرا: </span>
                          <span className="font-semibold text-slate-800">
                            {row.executorUnitOrPerson || '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[11px]">پیگیری: </span>
                          <span className="text-slate-700">{row.followerUnitOrPerson || '—'}</span>
                        </div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap space-y-1.5">
                        <div className="tabular-nums font-semibold text-slate-800">
                          مهلت: {toPersianDigits(row.dueDate || '—')}
                        </div>
                        <div className={`text-[11px] font-bold ${
                          effStatus === 'overdue'
                            ? 'text-rose-700'
                            : effStatus === 'completed'
                            ? 'text-emerald-700'
                            : effStatus === 'in_progress'
                            ? 'text-amber-700'
                            : 'text-slate-700'
                        }`}>
                          {row.noActionRequired ? 'بدون اقدام' : statusMeta.labelFa}
                          {typeof row.progressPercent === 'number' && !row.noActionRequired && (
                            <span className="text-slate-500 font-normal mr-1.5 tabular-nums">
                              · {toPersianDigits(row.progressPercent)}٪
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        {!row.noActionRequired && (
                          <SourceCapaLinkBadge
                            sourceType="legal_committee"
                            sourceRecordId={row.meetingId}
                            sourceSubItemId={row.id}
                            onOpenCapa={onOpenCapa}
                            compact
                            showClosedSummary={false}
                          />
                        )}
                      </td>

                      <td className="px-3 py-3 text-center whitespace-nowrap">
                        {perms.canUpdateResolutionProgress && !row.noActionRequired ? (
                          <button
                            type="button"
                            onClick={() => openModal(row)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-900 hover:text-white hover:border-slate-900 text-slate-800 text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5" />
                            <span>پیگیری / راستی‌آزمایی</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">مشاهده</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resolution Update & Verification Modal */}
      {activeRow && (
        <div className="fixed inset-0 z-[80] bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  پیگیری و راستی‌آزمایی مصوبه {activeRow.resolutionCode}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  مربوط به صورتجلسه {toPersianDigits(activeRow.meetingNumber)} ({toPersianDigits(activeRow.meetingDate)})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRow(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTracking} className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900">
                  {activeRow.topicTitle || 'شرح مصوبه'}
                </div>
                <div className="text-slate-700 leading-relaxed">{activeRow.description}</div>
                <div className="text-[11px] text-slate-500 pt-1">
                  مسئول اجرا: {activeRow.executorUnitOrPerson} · پیگیری‌کننده: {activeRow.followerUnitOrPerson || '—'} · مهلت: {toPersianDigits(activeRow.dueDate)}
                </div>
              </div>

              {validationErrors.length > 0 && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>پیش‌نیازهای بستن مصوبه تکمیل نشده است:</span>
                  </div>
                  <ul className="list-disc pr-5 space-y-0.5">
                    {validationErrors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">وضعیت مصوبه</label>
                  <select
                    value={editStatus}
                    onChange={e => setEditStatus(e.target.value as CommitteeResolutionStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="new">جدید</option>
                    <option value="in_progress">در حال انجام</option>
                    <option value="completed" disabled={!perms.canVerifyAndCloseResolution}>
                      انجام‌شده (نیازمند شواهد و راستی‌آزمایی)
                    </option>
                    <option value="cancelled">لغوشده</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    میزان پیشرفت اجرایی ({toPersianDigits(editProgress)}٪)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={editStatus === 'completed' ? 100 : editProgress}
                    onChange={e => setEditProgress(Number(e.target.value))}
                    className="w-full accent-emerald-600 mt-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  گزارش و نتیجه پیگیری
                </label>
                <textarea
                  rows={2}
                  value={editResult}
                  onChange={e => setEditResult(e.target.value)}
                  placeholder="خلاصه آخرین اقدامات انجام‌شده و وضعیت فعلی..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  مانع احتمالی یا دلیل تأخیر (در صورت وجود)
                </label>
                <input
                  type="text"
                  value={editBlocker}
                  onChange={e => setEditBlocker(e.target.value)}
                  placeholder="مثلاً: در انتظار تحویل قطعه یا مجوز توقف خط..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div className="border-t border-slate-200 pt-3 space-y-3">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>شواهد اجرا و راستی‌آزمایی (الزامی برای بستن مصوبه)</span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    شرح شواهد اجرا {editStatus === 'completed' && <span className="text-rose-600">*</span>}
                  </label>
                  <textarea
                    rows={2}
                    value={editEvidence}
                    onChange={e => setEditEvidence(e.target.value)}
                    placeholder="شماره فاکتور، گزارش تست، رسید تحویل، گزارش اندازه‌گیری یا مستندات اجرا..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  />
                </div>

                {/* Evidence File Upload */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700">پیوست شواهد (فایل / تصویر / PDF)</span>
                    <button
                      type="button"
                      onClick={() => evidenceFileRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 hover:border-emerald-600 text-slate-700 font-semibold cursor-pointer"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>افزودن فایل شواهد</span>
                    </button>
                    <input
                      ref={evidenceFileRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={e => handleUploadEvidence(e.target.files)}
                    />
                  </div>
                  {editAttachments.length > 0 && (
                    <div className="space-y-1">
                      {editAttachments.map(att => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200"
                        >
                          <span className="truncate font-medium text-slate-700">{att.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditAttachments(prev => prev.filter(x => x.id !== att.id))
                            }
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    نتیجه راستی‌آزمایی {editStatus === 'completed' && <span className="text-rose-600">*</span>}
                  </label>
                  <textarea
                    rows={2}
                    value={editVerification}
                    onChange={e => setEditVerification(e.target.value)}
                    placeholder="توضیح بررسی میدانی و تأیید اثربخشی اقدام انجام‌شده..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">نام تأییدکننده</label>
                    <input
                      type="text"
                      value={editVerifierName}
                      onChange={e => setEditVerifierName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">تاریخ تأیید</label>
                    <input
                      type="text"
                      value={editVerifiedAt}
                      onChange={e => setEditVerifiedAt(e.target.value)}
                      placeholder="1405/08/30"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setActiveRow(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                >
                  ذخیره وضعیت و ثبت در تاریخچه ممیزی
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
