// ============================================================================
// Digital Committee Minutes Form (Sections 1–6 + Workflow + Audit Trail)
// فرم جامع دیجیتال صورتجلسه کمیته حفاظت فنی و بهداشت کار با گردشکار و کنترل دسترسی
// ============================================================================

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  FileText,
  History,
  Link2,
  Lock,
  Paperclip,
  PenTool,
  Plus,
  Printer,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Unlock,
  UserPlus,
  Users
} from 'lucide-react';
import {
  CAPANavIntent,
  CommitteeActionCategory,
  CommitteeActionRow,
  CommitteeAgendaItem,
  CommitteeAgendaSourceType,
  CommitteeAttachment,
  CommitteeAttendanceStatus,
  CommitteeInvitee,
  CommitteeItemPriority,
  CommitteeLinkedRecordType,
  CommitteeMeeting,
  CommitteeMeetingStatus,
  CommitteeMemberAttendee,
  CommitteeMemberRole,
  CommitteeResolutionStatus,
  Company,
  UserProfile
} from '../../../types';
import {
  ACTION_CATEGORY_META,
  AGENDA_SOURCE_LABELS,
  ATTENDANCE_STATUS_LABELS,
  COMMITTEE_MEMBER_ROLE_LABELS,
  CommitteePermissions,
  LINKED_RECORD_TYPE_LABELS,
  MEETING_STATUS_FLOW,
  MEETING_STATUS_META,
  PRIORITY_LABELS,
  RESOLUTION_STATUS_META,
  buildCarryOverRowsFromPreviousMeetings,
  computeEffectiveResolutionStatus,
  generateNextResolutionCode,
  getAvailableSystemRecordsForLink,
  getTodayShamsiEn,
  validateCommitteeMeeting
} from '../../../services/committeeEngine';
import {
  buildDefaultCommitteeRoster,
  buildWorkshopHeaderFromCompanyAndHR
} from '../../../data/committeeSeeds';
import { db } from '../../../services/storage';
import { toPersianDigits } from '../../../utils/persianDate';
import { SourceCapaLinkBadge } from '../../common/SourceCapaLinkBadge';

interface CommitteeMeetingFormProps {
  initialMeeting: CommitteeMeeting;
  allCompanyMeetings: CommitteeMeeting[];
  company: Company;
  currentUser: UserProfile;
  perms: CommitteePermissions;
  onSave: (
    meeting: CommitteeMeeting,
    auditMeta: {
      actionType:
        | 'created'
        | 'updated'
        | 'status_changed'
        | 'member_changed'
        | 'post_approval_amended'
        | 'attendance_signed';
      summary: string;
      reason?: string;
    }
  ) => void;
  onBack: () => void;
  onPrint: (meeting: CommitteeMeeting) => void;
  onOpenCapa?: (intent: CAPANavIntent) => void;
  onNavigate?: (moduleKey: string) => void;
}

type FormSectionKey =
  | 'header'
  | 'agenda'
  | 'actions'
  | 'members'
  | 'invitees'
  | 'closing'
  | 'audit';

export const CommitteeMeetingForm: React.FC<CommitteeMeetingFormProps> = ({
  initialMeeting,
  allCompanyMeetings,
  company,
  currentUser,
  perms,
  onSave,
  onBack,
  onPrint,
  onOpenCapa,
  onNavigate
}) => {
  const [meeting, setMeeting] = useState<CommitteeMeeting>(initialMeeting);
  const [activeSection, setActiveSection] = useState<FormSectionKey>('header');
  const [activeActionCat, setActiveActionCat] = useState<CommitteeActionCategory>('new_resolution');
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(
    null
  );

  // Post-approval controlled amendment lock
  const isLockedByWorkflow = meeting.status === 'approved' || meeting.status === 'finalized';
  const [amendmentUnlocked, setAmendmentUnlocked] = useState(false);
  const [showAmendmentPrompt, setShowAmendmentPrompt] = useState(false);
  const [amendmentReason, setAmendmentReason] = useState('');

  const canEditFields = isLockedByWorkflow
    ? amendmentUnlocked && perms.canEditAfterApproval
    : perms.canEditDraft;

  const canEditWorkshop = canEditFields && perms.canEditWorkshopProfile;
  const canEditMemberList = canEditFields && perms.canEditMembers;

  // Live HR & Organizational Directory (zero duplication)
  const hrEmployees = useMemo(() => db.getEmployees(), [company.id]);
  const hrDepartments = useMemo(() => db.getDepartments(), [company.id]);
  const systemUsers = useMemo(() => db.getAllUsers(), [company.id]);

  // Quick HR selector helpers
  const [hrMemberPickId, setHrMemberPickId] = useState('');
  const [hrInviteePickId, setHrInviteePickId] = useState('');

  // Cross-module link picker state (for agenda or action row)
  const [linkTarget, setLinkTarget] = useState<{
    kind: 'agenda' | 'action';
    itemId: string;
  } | null>(null);
  const [linkRecordType, setLinkRecordType] = useState<CommitteeLinkedRecordType>('capa');
  const availableLinkRecords = useMemo(
    () => (linkTarget ? getAvailableSystemRecordsForLink(linkRecordType) : []),
    [linkTarget, linkRecordType]
  );

  const sessionFileRef = useRef<HTMLInputElement>(null);

  const showNotice = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback(null), 5000);
  };

  // Live validation snapshot for ready/finalization readiness
  const fullValidationIssues = useMemo(
    () => validateCommitteeMeeting(meeting, allCompanyMeetings, 'ready_or_finalize'),
    [meeting, allCompanyMeetings]
  );
  const draftValidationErrors = useMemo(
    () =>
      validateCommitteeMeeting(meeting, allCompanyMeetings, 'save_draft').filter(
        i => i.severity === 'error'
      ),
    [meeting, allCompanyMeetings]
  );
  const finalizeErrors = fullValidationIssues.filter(i => i.severity === 'error');

  const updateWorkshopField = <K extends keyof CommitteeMeeting['workshopInfo']>(
    field: K,
    value: CommitteeMeeting['workshopInfo'][K]
  ) => {
    setMeeting(prev => ({
      ...prev,
      workshopInfo: {
        ...prev.workshopInfo,
        [field]: value
      }
    }));
  };

  const handleSyncWorkshopFromSystem = () => {
    if (!canEditWorkshop) return;
    const fresh = buildWorkshopHeaderFromCompanyAndHR(company, hrEmployees);
    setMeeting(prev => ({ ...prev, workshopInfo: fresh }));
    showNotice('اطلاعات کارگاه و آمار کارگران با موفقیت از پروفایل شرکت و منابع انسانی بروزرسانی شد.', 'success');
  };

  const handleLoadDefaultRoster = () => {
    if (!canEditMemberList) return;
    const defaults = buildDefaultCommitteeRoster(company, systemUsers, hrEmployees);
    setMeeting(prev => ({ ...prev, members: defaults }));
    showNotice('فهرست اعضای رسمی کمیته از اطلاعات سازمانی و منابع انسانی فراخوانی شد.', 'success');
  };

  // File upload helper
  const readFilesAsAttachments = (
    files: FileList | null,
    onDone: (newItems: CommitteeAttachment[]) => void
  ) => {
    if (!files || files.length === 0) return;
    const collected: CommitteeAttachment[] = [];
    let remaining = files.length;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        collected.push({
          id: `catt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          size: file.size,
          mimeType: file.type || 'application/octet-stream',
          dataUrl: typeof reader.result === 'string' ? reader.result : '',
          uploadedAt: getTodayShamsiEn(),
          uploadedBy: currentUser.name
        });
        remaining -= 1;
        if (remaining === 0) onDone(collected);
      };
      reader.readAsDataURL(file);
    });
  };

  // Section 2: Agenda CRUD
  const addAgendaItem = () => {
    const nextIdx = meeting.agendaItems.length + 1;
    const item: CommitteeAgendaItem = {
      id: `ag_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      orderIndex: nextIdx,
      title: '',
      description: '',
      sourceType: 'inspection',
      priority: 'medium',
      relatedDocuments: '',
      attachments: []
    };
    setMeeting(prev => ({ ...prev, agendaItems: [...prev.agendaItems, item] }));
  };

  const updateAgendaItem = (id: string, patch: Partial<CommitteeAgendaItem>) => {
    setMeeting(prev => ({
      ...prev,
      agendaItems: prev.agendaItems.map(a => (a.id === id ? { ...a, ...patch } : a))
    }));
  };

  const removeAgendaItem = (id: string) => {
    setMeeting(prev => ({
      ...prev,
      agendaItems: prev.agendaItems
        .filter(a => a.id !== id)
        .map((a, i) => ({ ...a, orderIndex: i + 1 }))
    }));
  };

  // Section 3: Actions & Resolutions CRUD
  const addActionRow = (category: CommitteeActionCategory) => {
    const code = generateNextResolutionCode(meeting.meetingNumber, meeting.actionItems);
    const newRow: CommitteeActionRow = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      resolutionCode: code,
      meetingId: meeting.id,
      meetingNumber: meeting.meetingNumber,
      meetingDate: meeting.meetingDate,
      category,
      topicTitle: '',
      description: '',
      executorUnitOrPerson: '',
      followerUnitOrPerson: currentUser.name,
      dueDate: meeting.nextMeetingDate || '',
      followupStatus:
        category === 'completed'
          ? 'completed'
          : category === 'in_progress'
          ? 'in_progress'
          : 'new',
      followupResult: '',
      previousStatus: category === 'in_progress' ? '' : undefined,
      progressPercent: category === 'completed' ? 100 : category === 'in_progress' ? 30 : 0,
      blockerOrObstacle: category === 'in_progress' ? '' : undefined,
      notes: '',
      attachments: []
    };
    setMeeting(prev => ({ ...prev, actionItems: [...prev.actionItems, newRow] }));
  };

  const updateActionRow = (id: string, patch: Partial<CommitteeActionRow>) => {
    setMeeting(prev => ({
      ...prev,
      actionItems: prev.actionItems.map(r => (r.id === id ? { ...r, ...patch } : r))
    }));
  };

  const removeActionRow = (id: string) => {
    setMeeting(prev => ({
      ...prev,
      actionItems: prev.actionItems.filter(r => r.id !== id)
    }));
  };

  const handleCarryOverOpenResolutions = () => {
    const carried = buildCarryOverRowsFromPreviousMeetings(
      allCompanyMeetings,
      meeting.id,
      meeting.meetingNumber,
      meeting.meetingDate,
      meeting.actionItems
    );
    if (carried.length === 0) {
      showNotice('مصوبه باز و انتقال‌نیافته‌ای در جلسات قبلی این کارگاه یافت نشد.', 'info');
      return;
    }
    setMeeting(prev => ({
      ...prev,
      actionItems: [...prev.actionItems, ...carried]
    }));
    setActiveActionCat('in_progress');
    showNotice(
      `${toPersianDigits(carried.length)} مصوبه باز از جلسات قبل به بخش «موارد در دست اقدام» منتقل شد.`,
      'success'
    );
  };

  // Section 4: Members CRUD & Digital Signature
  const addMember = (fromEmployeeId?: string) => {
    const emp = fromEmployeeId ? hrEmployees.find(e => e.id === fromEmployeeId) : undefined;
    const newMem: CommitteeMemberAttendee = {
      id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      employeeId: emp?.id,
      fullName: emp ? `${emp.firstName} ${emp.lastName}` : '',
      committeeRole: 'other_official',
      departmentOrRep: emp ? `${emp.departmentName} — ${emp.jobTitle}` : '',
      attendanceStatus: 'present',
      signedDigitally: false
    };
    setMeeting(prev => ({ ...prev, members: [...prev.members, newMem] }));
    setHrMemberPickId('');
  };

  const updateMember = (id: string, patch: Partial<CommitteeMemberAttendee>) => {
    setMeeting(prev => ({
      ...prev,
      members: prev.members.map(m => (m.id === id ? { ...m, ...patch } : m))
    }));
  };

  const toggleMemberDigitalSign = (member: CommitteeMemberAttendee) => {
    if (!perms.canSignAttendance) return;
    const nowStr = `${getTodayShamsiEn()} ${new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}`;
    const nextSigned = !member.signedDigitally;
    const updated: CommitteeMeeting = {
      ...meeting,
      members: meeting.members.map(m =>
        m.id === member.id
          ? {
              ...m,
              signedDigitally: nextSigned,
              signedAt: nextSigned ? nowStr : undefined,
              signedByUserName: nextSigned ? currentUser.name : undefined
            }
          : m
      )
    };
    setMeeting(updated);
    onSave(updated, {
      actionType: 'attendance_signed',
      summary: `${nextSigned ? 'ثبت تأیید و امضای دیجیتال حضور' : 'لغو تأیید دیجیتال حضور'} برای ${member.fullName || 'عضو کمیته'}`
    });
  };

  // Section 5: Invitees CRUD
  const addInvitee = (fromEmployeeId?: string) => {
    const emp = fromEmployeeId ? hrEmployees.find(e => e.id === fromEmployeeId) : undefined;
    const newInv: CommitteeInvitee = {
      id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      employeeId: emp?.id,
      fullName: emp ? `${emp.firstName} ${emp.lastName}` : '',
      titleOrSpecialty: emp?.jobTitle || '',
      unitOrOrganization: emp?.departmentName || '',
      invitationReason: '',
      attendanceStatus: 'present',
      signedDigitally: false
    };
    setMeeting(prev => ({ ...prev, invitees: [...prev.invitees, newInv] }));
    setHrInviteePickId('');
  };

  const updateInvitee = (id: string, patch: Partial<CommitteeInvitee>) => {
    setMeeting(prev => ({
      ...prev,
      invitees: prev.invitees.map(i => (i.id === id ? { ...i, ...patch } : i))
    }));
  };

  // Save & Workflow Transition Handlers
  const handleSaveCurrent = () => {
    if (draftValidationErrors.length > 0) {
      showNotice(draftValidationErrors[0].message, 'error');
      return;
    }
    if (isLockedByWorkflow) {
      if (!amendmentReason.trim()) {
        showNotice('برای ذخیره تغییرات پس از تأیید، ذکر علت اصلاح الزامی است.', 'error');
        return;
      }
      onSave(meeting, {
        actionType: 'post_approval_amended',
        summary: `اصلاح کنترل‌شده صورت‌جلسه شماره ${meeting.meetingNumber} پس از تأیید`,
        reason: amendmentReason.trim()
      });
      setAmendmentUnlocked(false);
      setAmendmentReason('');
      showNotice('اصلاح کنترل‌شده با ثبت در تاریخچه ممیزی ذخیره شد.', 'success');
      return;
    }

    onSave(meeting, {
      actionType: 'updated',
      summary: `ذخیره تغییرات صورت‌جلسه شماره ${meeting.meetingNumber}`
    });
    showNotice('صورت‌جلسه با موفقیت ذخیره شد.', 'success');
  };

  const handleTransitionStatus = (nextStatus: CommitteeMeetingStatus) => {
    const requiresStrictCheck =
      nextStatus === 'ready_for_approval' ||
      nextStatus === 'approved' ||
      nextStatus === 'finalized';

    if (requiresStrictCheck && finalizeErrors.length > 0) {
      showNotice(
        `امکان تغییر وضعیت به «${MEETING_STATUS_META[nextStatus].labelFa}» وجود ندارد: ${finalizeErrors[0].message}`,
        'error'
      );
      return;
    }

    if (nextStatus === 'approved' && !perms.canApprove) {
      showNotice('نقش کاربری شما مجوز تأیید رسمی صورت‌جلسه را ندارد.', 'error');
      return;
    }
    if (nextStatus === 'finalized' && !perms.canFinalize) {
      showNotice('نقش کاربری شما مجوز ثبت نهایی صورت‌جلسه را ندارد.', 'error');
      return;
    }

    const today = getTodayShamsiEn();
    const updated: CommitteeMeeting = {
      ...meeting,
      status: nextStatus,
      approvedByName: nextStatus === 'approved' ? currentUser.name : meeting.approvedByName,
      approvedAt: nextStatus === 'approved' ? today : meeting.approvedAt,
      finalizedByName: nextStatus === 'finalized' ? currentUser.name : meeting.finalizedByName,
      finalizedAt: nextStatus === 'finalized' ? today : meeting.finalizedAt
    };

    setMeeting(updated);
    onSave(updated, {
      actionType: 'status_changed',
      summary: `تغییر وضعیت صورت‌جلسه شماره ${meeting.meetingNumber} به «${MEETING_STATUS_META[nextStatus].labelFa}»`
    });
    showNotice(
      `وضعیت صورت‌جلسه به «${MEETING_STATUS_META[nextStatus].labelFa}» تغییر یافت و در تاریخچه ممیزی ثبت شد.`,
      'success'
    );
  };

  const activeCategoryRows = meeting.actionItems.filter(a => a.category === activeActionCat);

  const sectionTabs: { key: FormSectionKey; label: string; count?: number }[] = [
    { key: 'header', label: '۱. کارگاه و جلسه' },
    { key: 'agenda', label: '۲. دستور جلسه', count: meeting.agendaItems.length },
    { key: 'actions', label: '۳. اقدامات و مصوبات', count: meeting.actionItems.length },
    { key: 'members', label: '۴. اعضای کمیته', count: meeting.members.length },
    { key: 'invitees', label: '۵. دعوت‌شدگان', count: meeting.invitees.length },
    { key: 'closing', label: '۶. جلسه بعد و ارزیابی' },
    { key: 'audit', label: 'تاریخچه ممیزی', count: meeting.auditHistory.length }
  ];

  // Quick executor/follower suggestions from HR departments & employees
  const unitAndPersonDatalistId = 'committee_hr_units_people';

  return (
    <div className="space-y-4">
      <datalist id={unitAndPersonDatalistId}>
        {hrDepartments.map(d => (
          <option key={`d_${d.id}`} value={`واحد ${d.name}`} />
        ))}
        {hrEmployees.map(e => (
          <option
            key={`e_${e.id}`}
            value={`${e.firstName} ${e.lastName} (${e.departmentName})`}
          />
        ))}
        {systemUsers.map(u => (
          <option key={`u_${u.id}`} value={`${u.name} (${u.roleTitleFa})`} />
        ))}
      </datalist>

      {/* Top Action & Breadcrumb Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت به فهرست جلسات</span>
            </button>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 truncate">
                صورت‌جلسه شماره {toPersianDigits(meeting.meetingNumber || 'جدید')}
              </h2>
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5 tabular-nums">
                <span>{meeting.workshopInfo.workshopName}</span>
                <span aria-hidden="true">·</span>
                <span>تاریخ: {toPersianDigits(meeting.meetingDate || 'ثبت‌نشده')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-slate-800">
                  {MEETING_STATUS_META[meeting.status].labelFa}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {perms.canPrint && (
              <button
                type="button"
                onClick={() => onPrint(meeting)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4 text-slate-600" />
                <span>پیش‌نمایش چاپ / PDF</span>
              </button>
            )}

            {isLockedByWorkflow && perms.canEditAfterApproval && !amendmentUnlocked && (
              <button
                type="button"
                onClick={() => setShowAmendmentPrompt(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Unlock className="w-4 h-4" />
                <span>اصلاح با مجوز پس از تأیید</span>
              </button>
            )}

            {canEditFields && (
              <button
                type="button"
                onClick={handleSaveCurrent}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                <span>{isLockedByWorkflow ? 'ذخیره اصلاح کنترل‌شده' : 'ذخیره صورت‌جلسه'}</span>
              </button>
            )}
          </div>
        </div>

        {/* 5-Stage Workflow Progress Bar */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {MEETING_STATUS_FLOW.map((st, idx) => {
              const currentIdx = MEETING_STATUS_META[meeting.status].stepIndex;
              const isDone = idx < currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <React.Fragment key={st}>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                      isCurrent
                        ? 'bg-slate-900 text-white border-slate-900'
                        : isDone
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}
                  >
                    {toPersianDigits(idx + 1)}. {MEETING_STATUS_META[st].labelFa}
                  </span>
                  {idx < MEETING_STATUS_FLOW.length - 1 && (
                    <span className="text-slate-300 font-bold" aria-hidden="true">
                      ←
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Workflow Transition Actions */}
          <div className="flex flex-wrap items-center gap-1.5">
            {meeting.status === 'draft' && perms.canEditDraft && (
              <button
                type="button"
                onClick={() => handleTransitionStatus('pending_completion')}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
              >
                ارسال به «در انتظار تکمیل»
              </button>
            )}
            {(meeting.status === 'draft' || meeting.status === 'pending_completion') &&
              perms.canEditDraft && (
                <button
                  type="button"
                  onClick={() => handleTransitionStatus('ready_for_approval')}
                  className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                >
                  ارسال به «آماده تأیید»
                </button>
              )}
            {meeting.status === 'ready_for_approval' && perms.canApprove && (
              <button
                type="button"
                onClick={() => handleTransitionStatus('approved')}
                className="px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
              >
                تأیید رسمی صورت‌جلسه
              </button>
            )}
            {meeting.status === 'approved' && perms.canFinalize && (
              <button
                type="button"
                onClick={() => handleTransitionStatus('finalized')}
                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
              >
                ثبت نهایی و ابلاغ مصوبات
              </button>
            )}
          </div>
        </div>

        {/* Locked / Amendment Status Banner */}
        {isLockedByWorkflow && !amendmentUnlocked && (
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
            <Lock className="w-4 h-4 text-slate-500 shrink-0" />
            <span>
              این صورت‌جلسه در وضعیت <strong>{MEETING_STATUS_META[meeting.status].labelFa}</strong> قرار دارد و به‌صورت فقط‌خواندنی قفل شده است.
              {perms.canEditAfterApproval
                ? ' در صورت نیاز به اصلاح، از دکمه «اصلاح با مجوز پس از تأیید» استفاده کنید تا علت تغییر در تاریخچه ممیزی ثبت شود.'
                : ' تغییر پس از تأیید صرفاً با مجوز مدیر HSE / مدیریت کارخانه امکان‌پذیر است.'}
            </span>
          </div>
        )}

        {amendmentUnlocked && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>حالت اصلاح کنترل‌شده پس از تأیید فعال است</strong> · علت ثبت‌شده: «{amendmentReason}»
            </div>
            <button
              type="button"
              onClick={() => {
                setAmendmentUnlocked(false);
                setAmendmentReason('');
              }}
              className="text-xs font-bold text-amber-900 underline cursor-pointer"
            >
              انصراف از ویرایش
            </button>
          </div>
        )}

        {feedback && (
          <div
            className={`p-3 rounded-lg border text-xs font-semibold flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : feedback.type === 'error'
                ? 'bg-rose-50 border-rose-300 text-rose-900'
                : 'bg-sky-50 border-sky-300 text-sky-900'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Validation Readiness Summary (Only when draft/pending/ready has unresolved items) */}
        {!isLockedByWorkflow && finalizeErrors.length > 0 && (
          <div className="p-3 rounded-lg bg-rose-50/70 border border-rose-200 text-xs text-rose-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                موارد الزامی پیش از ارسال به تأیید و ثبت نهایی ({toPersianDigits(finalizeErrors.length)} مورد):
              </span>
            </div>
            <ul className="list-disc pr-5 space-y-0.5 text-[11px]">
              {finalizeErrors.slice(0, 5).map((issue, idx) => (
                <li key={idx}>{issue.message}</li>
              ))}
              {finalizeErrors.length > 5 && (
                <li>و {toPersianDigits(finalizeErrors.length - 5)} مورد دیگر...</li>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Section Navigation Bar */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
        {sectionTabs.map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveSection(tab.key)}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeSection === tab.key
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                ({toPersianDigits(tab.count)})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ================================================================ */}
      {/* SECTION 1: Workshop & Session Header                             */}
      {/* ================================================================ */}
      {activeSection === 'header' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-700" />
                <span>بخش اول — مشخصات کارگاه و اطلاعات برگزاری جلسه</span>
              </h3>
              <p className="text-slate-500 mt-0.5">
                اطلاعات کارگاه و آمار کارگران به‌طور خودکار از پروفایل شرکت و منابع انسانی فراخوانی شده است (ویرایش صرفاً برای نقش‌های مجاز).
              </p>
            </div>
            {canEditWorkshop && (
              <button
                type="button"
                onClick={handleSyncWorkshopFromSystem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:border-emerald-600 bg-white text-slate-700 font-bold cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>بروزرسانی از پروفایل کارگاه و منابع انسانی</span>
              </button>
            )}
          </div>

          {/* Session Timing & Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                شماره جلسه (یکتا در کارگاه) <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                disabled={!canEditFields}
                value={meeting.meetingNumber}
                onChange={e => setMeeting(prev => ({ ...prev, meetingNumber: e.target.value }))}
                placeholder="مثلاً: ۱۴۰۵/۰۹"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                تاریخ جلسه <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                disabled={!canEditFields}
                value={meeting.meetingDate}
                onChange={e => setMeeting(prev => ({ ...prev, meetingDate: e.target.value }))}
                placeholder="1405/09/15"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                ساعت شروع <span className="text-rose-600">*</span>
              </label>
              <input
                type="time"
                disabled={!canEditFields}
                value={meeting.startTime}
                onChange={e => setMeeting(prev => ({ ...prev, startTime: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                ساعت پایان <span className="text-rose-600">*</span>
              </label>
              <input
                type="time"
                disabled={!canEditFields}
                value={meeting.endTime}
                onChange={e => setMeeting(prev => ({ ...prev, endTime: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                مکان تشکیل جلسه <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                disabled={!canEditFields}
                value={meeting.location}
                onChange={e => setMeeting(prev => ({ ...prev, location: e.target.value }))}
                placeholder="سالن جلسات مرکزی کارخانه"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Workshop Auto-Populated Profile */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">مشخصات کارگاه (فراخوانی خودکار)</span>
              {!perms.canEditWorkshopProfile && (
                <span className="text-[11px] text-slate-500">
                  ویرایش مشخصات پایه کارگاه صرفاً برای مدیریت و مدیر HSE فعال است
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">نام کارگاه</label>
                <input
                  type="text"
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.workshopName}
                  onChange={e => updateWorkshopField('workshopName', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">کد تأمین اجتماعی</label>
                <input
                  type="text"
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.socialSecurityCode}
                  onChange={e => updateWorkshopField('socialSecurityCode', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">نوع فعالیت کارگاه</label>
                <input
                  type="text"
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.activityType}
                  onChange={e => updateWorkshopField('activityType', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">تعداد کل کارگران</label>
                <input
                  type="number"
                  min={0}
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.totalWorkers}
                  onChange={e => updateWorkshopField('totalWorkers', Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">تعداد کارگران مرد</label>
                <input
                  type="number"
                  min={0}
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.maleWorkers}
                  onChange={e => updateWorkshopField('maleWorkers', Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">تعداد کارگران زن</label>
                <input
                  type="number"
                  min={0}
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.femaleWorkers}
                  onChange={e => updateWorkshopField('femaleWorkers', Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">واحد اجرایی</label>
                <input
                  type="text"
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.executiveUnit}
                  onChange={e => updateWorkshopField('executiveUnit', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block font-bold text-slate-700 mb-1">نشانی کامل کارگاه</label>
                <input
                  type="text"
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.address}
                  onChange={e => updateWorkshopField('address', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">تلفن</label>
                <input
                  type="text"
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.phone}
                  onChange={e => updateWorkshopField('phone', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">فکس</label>
                <input
                  type="text"
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.fax}
                  onChange={e => updateWorkshopField('fax', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">آدرس ایمیل</label>
                <input
                  type="email"
                  disabled={!canEditWorkshop}
                  value={meeting.workshopInfo.email}
                  onChange={e => updateWorkshopField('email', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SECTION 2: Agenda Topics                                         */}
      {/* ================================================================ */}
      {activeSection === 'agenda' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-emerald-700" />
                <span>بخش دوم — دستور جلسه و موضوعات مطرح‌شده</span>
              </h3>
              <p className="text-slate-500 mt-0.5">
                موضوعات قابل طرح با تعیین منبع، اولویت، مستندات مرتبط و پیوند مستقیم به سوابق سایر ماژول‌ها.
              </p>
            </div>
            {canEditFields && (
              <button
                type="button"
                onClick={addAgendaItem}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن موضوع جدید</span>
              </button>
            )}
          </div>

          {meeting.agendaItems.length === 0 ? (
            <div className="py-10 text-center text-slate-500 border border-dashed border-slate-300 rounded-xl">
              هنوز موضوعی برای دستور جلسه ثبت نشده است.
            </div>
          ) : (
            <div className="space-y-4 divide-y divide-slate-200">
              {meeting.agendaItems.map((ag, idx) => (
                <div key={ag.id} className={idx > 0 ? 'pt-4 space-y-3' : 'space-y-3'}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-800">
                      موضوع شماره {toPersianDigits(idx + 1)}
                    </div>
                    <div className="flex items-center gap-2">
                      {canEditFields && (
                        <button
                          type="button"
                          onClick={() => {
                            setLinkTarget({ kind: 'agenda', itemId: ag.id });
                            setLinkRecordType('inspection');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 hover:border-indigo-500 text-indigo-700 font-semibold cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>پیوند به رکورد سامانه</span>
                        </button>
                      )}
                      {canEditFields && (
                        <button
                          type="button"
                          onClick={() => removeAgendaItem(ag.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                          title="حذف موضوع"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">عنوان یا موضوع</label>
                      <input
                        type="text"
                        disabled={!canEditFields}
                        value={ag.title}
                        onChange={e => updateAgendaItem(ag.id, { title: e.target.value })}
                        placeholder="مثلاً: بررسی تراز صوتی سالن کوره قوس..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">منبع موضوع</label>
                      <select
                        disabled={!canEditFields}
                        value={ag.sourceType}
                        onChange={e =>
                          updateAgendaItem(ag.id, {
                            sourceType: e.target.value as CommitteeAgendaSourceType
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                      >
                        {Object.entries(AGENDA_SOURCE_LABELS).map(([k, lbl]) => (
                          <option key={k} value={k}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">اولویت / سطح اهمیت</label>
                      <select
                        disabled={!canEditFields}
                        value={ag.priority}
                        onChange={e =>
                          updateAgendaItem(ag.id, {
                            priority: e.target.value as CommitteeItemPriority
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                      >
                        {Object.entries(PRIORITY_LABELS).map(([k, meta]) => (
                          <option key={k} value={k}>
                            {meta.labelFa}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">شرح موضوع</label>
                      <textarea
                        rows={2}
                        disabled={!canEditFields}
                        value={ag.description}
                        onChange={e => updateAgendaItem(ag.id, { description: e.target.value })}
                        placeholder="جزئیات موضوع، علت طرح در کمیته و نتایج بررسی اولیه..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">مستندات مرتبط</label>
                      <textarea
                        rows={2}
                        disabled={!canEditFields}
                        value={ag.relatedDocuments || ''}
                        onChange={e => updateAgendaItem(ag.id, { relatedDocuments: e.target.value })}
                        placeholder="شماره گزارش پایش، استاندارد یا نامه بازرس..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                      />
                    </div>
                  </div>

                  {ag.linkedRecord && (
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-indigo-50/70 border border-indigo-200 text-[11px]">
                      <button
                        type="button"
                        onClick={() => onNavigate?.(ag.linkedRecord!.moduleKey)}
                        className="inline-flex items-center gap-1.5 text-indigo-800 font-bold hover:underline cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>
                          رکورد پیوندشده ({LINKED_RECORD_TYPE_LABELS[ag.linkedRecord.recordType]}):{' '}
                          {ag.linkedRecord.recordCode} — {ag.linkedRecord.recordTitle}
                        </span>
                      </button>
                      {canEditFields && (
                        <button
                          type="button"
                          onClick={() => updateAgendaItem(ag.id, { linkedRecord: undefined })}
                          className="text-rose-600 font-semibold cursor-pointer"
                        >
                          حذف پیوند
                        </button>
                      )}
                    </div>
                  )}

                  {/* Agenda Attachments */}
                  <div className="flex flex-wrap items-center gap-2">
                    {canEditFields && (
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 hover:border-emerald-600 text-slate-700 font-semibold cursor-pointer">
                        <Paperclip className="w-3.5 h-3.5" />
                        <span>پیوست شواهد موضوع</span>
                        <input
                          type="file"
                          multiple
                          className="hidden"
                          onChange={e =>
                            readFilesAsAttachments(e.target.files, items =>
                              updateAgendaItem(ag.id, {
                                attachments: [...ag.attachments, ...items]
                              })
                            )
                          }
                        />
                      </label>
                    )}
                    {ag.attachments.map(att => (
                      <span
                        key={att.id}
                        className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 bg-slate-100 px-2 py-1 rounded-md"
                      >
                        <FileText className="w-3 h-3 text-slate-500" />
                        <span>{att.name}</span>
                        {canEditFields && (
                          <button
                            type="button"
                            onClick={() =>
                              updateAgendaItem(ag.id, {
                                attachments: ag.attachments.filter(x => x.id !== att.id)
                              })
                            }
                            className="text-rose-500 cursor-pointer"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================ */}
      {/* SECTION 3: Completed, In-Progress & New Resolutions              */}
      {/* ================================================================ */}
      {activeSection === 'actions' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-700" />
                <span>بخش سوم — اقدامات انجام‌شده، موارد در دست اقدام و مصوبات جدید</span>
              </h3>
              <p className="text-slate-500 mt-0.5">
                هر ردیف با شناسه یکتای مصوبه ذخیره می‌شود و به‌صورت مستقل در تب «پیگیری مصوبات» و جلسات آتی قابل ردیابی است.
              </p>
            </div>

            {canEditFields && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCarryOverOpenResolutions}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-700" />
                  <span>فراخوانی مصوبات باز جلسات قبل</span>
                </button>
                <button
                  type="button"
                  onClick={() => addActionRow(activeActionCat)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>افزودن ردیف به «{ACTION_CATEGORY_META[activeActionCat].labelFa}»</span>
                </button>
              </div>
            )}
          </div>

          {/* 3-Category Segmented Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {(['completed', 'in_progress', 'new_resolution'] as CommitteeActionCategory[]).map(
              cat => {
                const count = meeting.actionItems.filter(a => a.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveActionCat(cat)}
                    className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      activeActionCat === cat
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ACTION_CATEGORY_META[cat].codePrefix}) {ACTION_CATEGORY_META[cat].labelFa} (
                    {toPersianDigits(count)})
                  </button>
                );
              }
            )}
          </div>

          <div className="text-[11px] text-slate-500">
            {ACTION_CATEGORY_META[activeActionCat].descriptionFa}
          </div>

          {activeCategoryRows.length === 0 ? (
            <div className="py-10 text-center text-slate-500 border border-dashed border-slate-300 rounded-xl">
              ردیفی در دسته «{ACTION_CATEGORY_META[activeActionCat].labelFa}» ثبت نشده است.
            </div>
          ) : (
            <div className="space-y-4 divide-y divide-slate-200">
              {activeCategoryRows.map((row, idx) => {
                const effStatus = computeEffectiveResolutionStatus(row);
                return (
                  <div key={row.id} className={idx > 0 ? 'pt-4 space-y-3' : 'space-y-3'}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">
                          {row.resolutionCode}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="font-semibold text-slate-700">
                          ردیف {toPersianDigits(idx + 1)}
                        </span>
                        {row.carriedOverFromResolutionCode && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="text-[11px] text-indigo-700 font-semibold">
                              انتقالی از کد {row.carriedOverFromResolutionCode}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!row.noActionRequired && (
                          <SourceCapaLinkBadge
                            sourceType="legal_committee"
                            sourceRecordId={meeting.id}
                            sourceSubItemId={row.id}
                            onOpenCapa={onOpenCapa}
                            compact
                            showClosedSummary={false}
                          />
                        )}
                        {canEditFields && (
                          <button
                            type="button"
                            onClick={() => {
                              setLinkTarget({ kind: 'action', itemId: row.id });
                              setLinkRecordType('capa');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 hover:border-indigo-500 text-indigo-700 font-semibold cursor-pointer"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>پیوند سیستمی</span>
                          </button>
                        )}
                        {canEditFields && (
                          <button
                            type="button"
                            onClick={() => removeActionRow(row.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="حذف ردیف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">موضوع</label>
                        <input
                          type="text"
                          disabled={!canEditFields}
                          value={row.topicTitle}
                          onChange={e => updateActionRow(row.id, { topicTitle: e.target.value })}
                          placeholder="عنوان کوتاه موضوع..."
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">نوع ردیف</label>
                        <select
                          disabled={!canEditFields}
                          value={row.category}
                          onChange={e =>
                            updateActionRow(row.id, {
                              category: e.target.value as CommitteeActionCategory
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        >
                          <option value="completed">الف) اقدامات انجام‌شده</option>
                          <option value="in_progress">ب) موارد در دست اقدام</option>
                          <option value="new_resolution">ج) مصوبات جدید</option>
                        </select>
                      </div>
                      <div className="flex items-end pb-1">
                        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-semibold">
                          <input
                            type="checkbox"
                            disabled={!canEditFields}
                            checked={Boolean(row.noActionRequired)}
                            onChange={e =>
                              updateActionRow(row.id, { noActionRequired: e.target.checked })
                            }
                            className="w-4 h-4 rounded accent-slate-800"
                          />
                          <span>ثبت به‌عنوان «بدون اقدام» (با ذکر دلیل)</span>
                        </label>
                      </div>
                    </div>

                    {row.noActionRequired ? (
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          دلیل «بدون اقدام» بودن این مورد <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          disabled={!canEditFields}
                          value={row.noActionReason || ''}
                          onChange={e => updateActionRow(row.id, { noActionReason: e.target.value })}
                          placeholder="توضیح شفاف دلیل عدم نیاز به تعریف اقدام اجرایی..."
                          className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-amber-50/40"
                        />
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            شرح اقدام یا مصوبه <span className="text-rose-600">*</span>
                          </label>
                          <textarea
                            rows={2}
                            disabled={!canEditFields}
                            value={row.description}
                            onChange={e => updateActionRow(row.id, { description: e.target.value })}
                            placeholder="شرح دقیق و قابل اندازه‌گیری مصوبه یا اقدام اجرایی..."
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              واحد یا شخص اقدام‌کننده{' '}
                              {row.category !== 'completed' && (
                                <span className="text-rose-600">*</span>
                              )}
                            </label>
                            <input
                              type="text"
                              list={unitAndPersonDatalistId}
                              disabled={!canEditFields}
                              value={row.executorUnitOrPerson}
                              onChange={e =>
                                updateActionRow(row.id, { executorUnitOrPerson: e.target.value })
                              }
                              placeholder="انتخاب از منابع انسانی یا تایپ..."
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              واحد یا شخص پیگیری‌کننده
                            </label>
                            <input
                              type="text"
                              list={unitAndPersonDatalistId}
                              disabled={!canEditFields}
                              value={row.followerUnitOrPerson}
                              onChange={e =>
                                updateActionRow(row.id, { followerUnitOrPerson: e.target.value })
                              }
                              placeholder="مسئول پیگیری..."
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              مهلت انجام{' '}
                              {row.category !== 'completed' && (
                                <span className="text-rose-600">*</span>
                              )}
                            </label>
                            <input
                              type="text"
                              disabled={!canEditFields}
                              value={row.dueDate}
                              onChange={e => updateActionRow(row.id, { dueDate: e.target.value })}
                              placeholder="1405/09/30"
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              وضعیت پیگیری ({RESOLUTION_STATUS_META[effStatus].labelFa})
                            </label>
                            <select
                              disabled={!canEditFields}
                              value={row.followupStatus}
                              onChange={e =>
                                updateActionRow(row.id, {
                                  followupStatus: e.target.value as CommitteeResolutionStatus
                                })
                              }
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                            >
                              <option value="new">جدید</option>
                              <option value="in_progress">در حال انجام</option>
                              <option value="completed">انجام‌شده</option>
                              <option value="overdue">سررسیدگذشته</option>
                              <option value="cancelled">لغوشده</option>
                            </select>
                          </div>
                        </div>

                        {/* Specialized In-Progress Fields */}
                        {row.category === 'in_progress' && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                وضعیت قبلی (گزارش جلسه گذشته)
                              </label>
                              <input
                                type="text"
                                disabled={!canEditFields}
                                value={row.previousStatus || ''}
                                onChange={e =>
                                  updateActionRow(row.id, { previousStatus: e.target.value })
                                }
                                placeholder="مثلاً: تأیید نقشه و خرید اقلام..."
                                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                              />
                            </div>
                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                میزان پیشرفت ({toPersianDigits(row.progressPercent ?? 0)}٪)
                              </label>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                disabled={!canEditFields}
                                value={row.progressPercent ?? 0}
                                onChange={e =>
                                  updateActionRow(row.id, {
                                    progressPercent: Number(e.target.value)
                                  })
                                }
                                className="w-full accent-emerald-600 mt-2"
                              />
                            </div>
                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                مانع احتمالی
                              </label>
                              <input
                                type="text"
                                disabled={!canEditFields}
                                value={row.blockerOrObstacle || ''}
                                onChange={e =>
                                  updateActionRow(row.id, { blockerOrObstacle: e.target.value })
                                }
                                placeholder="تأخیر تأمین‌کننده، محدودیت بودجه یا توقف خط..."
                                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                              />
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              نتیجه یا وضعیت پیگیری
                            </label>
                            <input
                              type="text"
                              disabled={!canEditFields}
                              value={row.followupResult}
                              onChange={e =>
                                updateActionRow(row.id, { followupResult: e.target.value })
                              }
                              placeholder="خلاصه آخرین وضعیت یا نتیجه..."
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              توضیحات و مستندات تکمیلی
                            </label>
                            <input
                              type="text"
                              disabled={!canEditFields}
                              value={row.notes || ''}
                              onChange={e => updateActionRow(row.id, { notes: e.target.value })}
                              placeholder="توضیحات، شماره نامه یا ارجاع مستندات..."
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                            />
                          </div>
                        </div>

                        {row.linkedRecord && (
                          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-indigo-50/70 border border-indigo-200 text-[11px]">
                            <button
                              type="button"
                              onClick={() => onNavigate?.(row.linkedRecord!.moduleKey)}
                              className="inline-flex items-center gap-1.5 text-indigo-800 font-bold hover:underline cursor-pointer"
                            >
                              <Link2 className="w-3.5 h-3.5" />
                              <span>
                                پیوند به {LINKED_RECORD_TYPE_LABELS[row.linkedRecord.recordType]}:{' '}
                                {row.linkedRecord.recordCode} — {row.linkedRecord.recordTitle}
                              </span>
                            </button>
                            {canEditFields && (
                              <button
                                type="button"
                                onClick={() => updateActionRow(row.id, { linkedRecord: undefined })}
                                className="text-rose-600 font-semibold cursor-pointer"
                              >
                                حذف پیوند
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================ */}
      {/* SECTION 4: Official Committee Members & Attendance               */}
      {/* ================================================================ */}
      {activeSection === 'members' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-700" />
                <span>بخش چهارم — اعضای رسمی کمیته و وضعیت حضور / امضا</span>
              </h3>
              <p className="text-slate-500 mt-0.5">
                انتخاب و ویرایش اعضا صرفاً برای نقش‌های مجاز فعال است؛ در نسخه چاپی محل امضای فیزیکی حفظ می‌شود.
              </p>
            </div>

            {canEditMemberList && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={hrMemberPickId}
                  onChange={e => setHrMemberPickId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                >
                  <option value="">انتخاب عضو از منابع انسانی...</option>
                  {hrEmployees.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.firstName} {e.lastName} — {e.jobTitle} ({e.departmentName})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => addMember(hrMemberPickId || undefined)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{hrMemberPickId ? 'افزودن از منابع انسانی' : 'افزودن عضو دستی'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLoadDefaultRoster}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>فراخوانی اعضای استاندارد سازمان</span>
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="px-2.5 py-2.5 font-bold">نام و نام خانوادگی</th>
                  <th className="px-2.5 py-2.5 font-bold">سمت / نقش در کمیته</th>
                  <th className="px-2.5 py-2.5 font-bold">نمایندگی یا واحد سازمانی</th>
                  <th className="px-2.5 py-2.5 font-bold">وضعیت حضور</th>
                  <th className="px-2.5 py-2.5 font-bold text-center">امضا / تأیید دیجیتال</th>
                  {canEditMemberList && <th className="px-2 py-2.5 w-10" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {meeting.members.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      عضوی ثبت نشده است. از دکمه «فراخوانی اعضای استاندارد سازمان» یا افزودن عضو استفاده کنید.
                    </td>
                  </tr>
                ) : (
                  meeting.members.map(m => (
                    <tr key={m.id} className="align-top">
                      <td className="px-2 py-2.5 min-w-[160px]">
                        <input
                          type="text"
                          disabled={!canEditMemberList}
                          value={m.fullName}
                          onChange={e => updateMember(m.id, { fullName: e.target.value })}
                          placeholder="نام و نام خانوادگی"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        />
                      </td>
                      <td className="px-2 py-2.5 min-w-[200px] space-y-1">
                        <select
                          disabled={!canEditMemberList}
                          value={m.committeeRole}
                          onChange={e =>
                            updateMember(m.id, {
                              committeeRole: e.target.value as CommitteeMemberRole
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        >
                          {Object.entries(COMMITTEE_MEMBER_ROLE_LABELS).map(([k, lbl]) => (
                            <option key={k} value={k}>
                              {lbl}
                            </option>
                          ))}
                        </select>
                        {m.committeeRole === 'other_official' && (
                          <input
                            type="text"
                            disabled={!canEditMemberList}
                            value={m.customRoleTitle || ''}
                            onChange={e =>
                              updateMember(m.id, { customRoleTitle: e.target.value })
                            }
                            placeholder="عنوان نقش رسمی در کمیته..."
                            className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px]"
                          />
                        )}
                      </td>
                      <td className="px-2 py-2.5 min-w-[180px]">
                        <input
                          type="text"
                          disabled={!canEditMemberList}
                          value={m.departmentOrRep}
                          onChange={e => updateMember(m.id, { departmentOrRep: e.target.value })}
                          placeholder="واحد سازمانی / نمایندگی"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        />
                      </td>
                      <td className="px-2 py-2.5 min-w-[130px]">
                        <select
                          disabled={!canEditMemberList}
                          value={m.attendanceStatus}
                          onChange={e =>
                            updateMember(m.id, {
                              attendanceStatus: e.target.value as CommitteeAttendanceStatus
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        >
                          <option value="present">حاضر</option>
                          <option value="absent">غایب</option>
                          <option value="mission_leave">مأموریت / مرخصی</option>
                        </select>
                      </td>
                      <td className="px-2 py-2.5 text-center whitespace-nowrap">
                        {m.attendanceStatus === 'present' ? (
                          <div className="space-y-1">
                            <button
                              type="button"
                              disabled={!perms.canSignAttendance}
                              onClick={() => toggleMemberDigitalSign(m)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                                m.signedDigitally
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-600'
                              }`}
                            >
                              {m.signedDigitally ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>تأیید و امضا شد</span>
                                </>
                              ) : (
                                <>
                                  <PenTool className="w-3.5 h-3.5" />
                                  <span>ثبت امضای دیجیتال</span>
                                </>
                              )}
                            </button>
                            {m.signedAt && (
                              <div className="text-[10px] text-slate-500 font-mono">
                                {toPersianDigits(m.signedAt)}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {ATTENDANCE_STATUS_LABELS[m.attendanceStatus].labelFa}
                          </span>
                        )}
                      </td>
                      {canEditMemberList && (
                        <td className="px-2 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setMeeting(prev => ({
                                ...prev,
                                members: prev.members.filter(x => x.id !== m.id)
                              }))
                            }
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                            title="حذف عضو"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SECTION 5: Invitees                                              */}
      {/* ================================================================ */}
      {activeSection === 'invitees' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-emerald-700" />
                <span>بخش پنجم — دعوت‌شدگان جلسه</span>
              </h3>
              <p className="text-slate-500 mt-0.5">
                کارشناسان مدعو، سرپرستان واحدها، پزشک طب کار، پیمانکاران یا نمایندگان برون‌سازمانی حاضر در جلسه.
              </p>
            </div>
            {canEditFields && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={hrInviteePickId}
                  onChange={e => setHrInviteePickId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                >
                  <option value="">انتخاب مدعو از پرسنل شرکت...</option>
                  {hrEmployees.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.firstName} {e.lastName} — {e.jobTitle}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => addInvitee(hrInviteePickId || undefined)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>{hrInviteePickId ? 'افزودن از پرسنل' : 'افزودن دعوت‌شده جدید'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="px-2.5 py-2.5 font-bold">نام و نام خانوادگی</th>
                  <th className="px-2.5 py-2.5 font-bold">سمت یا تخصص</th>
                  <th className="px-2.5 py-2.5 font-bold">واحد یا سازمان</th>
                  <th className="px-2.5 py-2.5 font-bold">علت دعوت</th>
                  <th className="px-2.5 py-2.5 font-bold">وضعیت حضور</th>
                  <th className="px-2.5 py-2.5 font-bold text-center">تأیید حضور</th>
                  {canEditFields && <th className="px-2 py-2.5 w-10" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {meeting.invitees.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      دعوت‌شده‌ای برای این جلسه ثبت نشده است.
                    </td>
                  </tr>
                ) : (
                  meeting.invitees.map(inv => (
                    <tr key={inv.id} className="align-top">
                      <td className="px-2 py-2.5 min-w-[140px]">
                        <input
                          type="text"
                          disabled={!canEditFields}
                          value={inv.fullName}
                          onChange={e => updateInvitee(inv.id, { fullName: e.target.value })}
                          placeholder="نام و نام خانوادگی"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        />
                      </td>
                      <td className="px-2 py-2.5 min-w-[140px]">
                        <input
                          type="text"
                          disabled={!canEditFields}
                          value={inv.titleOrSpecialty}
                          onChange={e =>
                            updateInvitee(inv.id, { titleOrSpecialty: e.target.value })
                          }
                          placeholder="سمت / تخصص"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        />
                      </td>
                      <td className="px-2 py-2.5 min-w-[140px]">
                        <input
                          type="text"
                          disabled={!canEditFields}
                          value={inv.unitOrOrganization}
                          onChange={e =>
                            updateInvitee(inv.id, { unitOrOrganization: e.target.value })
                          }
                          placeholder="واحد یا سازمان"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        />
                      </td>
                      <td className="px-2 py-2.5 min-w-[180px]">
                        <input
                          type="text"
                          disabled={!canEditFields}
                          value={inv.invitationReason}
                          onChange={e =>
                            updateInvitee(inv.id, { invitationReason: e.target.value })
                          }
                          placeholder="علت دعوت به جلسه"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        />
                      </td>
                      <td className="px-2 py-2.5 min-w-[120px]">
                        <select
                          disabled={!canEditFields}
                          value={inv.attendanceStatus}
                          onChange={e =>
                            updateInvitee(inv.id, {
                              attendanceStatus: e.target.value as CommitteeAttendanceStatus
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
                        >
                          <option value="present">حاضر</option>
                          <option value="absent">غایب</option>
                          <option value="mission_leave">مأموریت / مرخصی</option>
                        </select>
                      </td>
                      <td className="px-2 py-2.5 text-center whitespace-nowrap">
                        {inv.attendanceStatus === 'present' ? (
                          <button
                            type="button"
                            disabled={!perms.canSignAttendance}
                            onClick={() =>
                              updateInvitee(inv.id, {
                                signedDigitally: !inv.signedDigitally,
                                signedAt: !inv.signedDigitally
                                  ? `${getTodayShamsiEn()} ${new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}`
                                  : undefined
                              })
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              inv.signedDigitally
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-white border-slate-300 text-slate-700'
                            }`}
                          >
                            {inv.signedDigitally ? 'تأیید شد' : 'تأیید حضور'}
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {ATTENDANCE_STATUS_LABELS[inv.attendanceStatus].labelFa}
                          </span>
                        )}
                      </td>
                      {canEditFields && (
                        <td className="px-2 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setMeeting(prev => ({
                                ...prev,
                                invitees: prev.invitees.filter(x => x.id !== inv.id)
                              }))
                            }
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                            title="حذف دعوت‌شده"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SECTION 6: Next Meeting, Notes, Attachments & Inspector Review   */}
      {/* ================================================================ */}
      {activeSection === 'closing' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-700" />
              <span>بخش ششم — تاریخ جلسه بعد، توضیحات، پیوست‌ها و ارزیابی بازرس / کارشناس</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                تاریخ پیشنهادی جلسه بعد
              </label>
              <input
                type="text"
                disabled={!canEditFields}
                value={meeting.nextMeetingDate}
                onChange={e => setMeeting(prev => ({ ...prev, nextMeetingDate: e.target.value }))}
                placeholder="1405/09/18"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50 font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                نام و نام خانوادگی بازرس / بازرسان یا کارشناس بررسی‌کننده
              </label>
              <input
                type="text"
                disabled={!canEditFields && currentUser.role !== 'inspector' && currentUser.role !== 'county_officer'}
                value={meeting.inspectorNames}
                onChange={e => setMeeting(prev => ({ ...prev, inspectorNames: e.target.value }))}
                placeholder="نام بازرس اداره کار یا کارشناس بهداشت حرفه‌ای شهرستان..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">توضیحات کلی صورت‌جلسه</label>
            <textarea
              rows={3}
              disabled={!canEditFields}
              value={meeting.generalNotes}
              onChange={e => setMeeting(prev => ({ ...prev, generalNotes: e.target.value }))}
              placeholder="ملاحظات عمومی، جمع‌بندی نشست، موارد ارسال به مراجع قانونی..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              نتیجه ارزیابی یا بازدید بازرس / کارشناس (در صورت کاربرد)
            </label>
            <textarea
              rows={3}
              disabled={!canEditFields && currentUser.role !== 'inspector' && currentUser.role !== 'county_officer'}
              value={meeting.inspectionOrEvaluationResult}
              onChange={e =>
                setMeeting(prev => ({ ...prev, inspectionOrEvaluationResult: e.target.value }))
              }
              placeholder="ارزیابی انطباق تشکیل کمیته، کیفیت پیگیری مصوبات قبلی و تذکرات قانونی..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-50"
            />
          </div>

          {/* Session Attachments */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">
                پیوست‌های جلسه (فایل‌های مستند، لیست امضای اسکن‌شده، عکس، گزارش)
              </span>
              {canEditFields && (
                <>
                  <button
                    type="button"
                    onClick={() => sessionFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:border-emerald-600 text-slate-700 font-bold cursor-pointer"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>افزودن پیوست به جلسه</span>
                  </button>
                  <input
                    ref={sessionFileRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={e =>
                      readFilesAsAttachments(e.target.files, items =>
                        setMeeting(prev => ({
                          ...prev,
                          sessionAttachments: [...prev.sessionAttachments, ...items]
                        }))
                      )
                    }
                  />
                </>
              )}
            </div>

            {meeting.sessionAttachments.length === 0 ? (
              <div className="text-slate-400 text-[11px]">پیوستی برای این جلسه بارگذاری نشده است.</div>
            ) : (
              <div className="space-y-1.5">
                {meeting.sessionAttachments.map(att => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="truncate font-semibold text-slate-800">{att.name}</span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {att.uploadedBy} · {toPersianDigits(att.uploadedAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {att.dataUrl && (
                        <a
                          href={att.dataUrl}
                          download={att.name}
                          className="text-emerald-700 font-bold hover:underline"
                        >
                          دریافت
                        </a>
                      )}
                      {canEditFields && (
                        <button
                          type="button"
                          onClick={() =>
                            setMeeting(prev => ({
                              ...prev,
                              sessionAttachments: prev.sessionAttachments.filter(
                                x => x.id !== att.id
                              )
                            }))
                          }
                          className="text-rose-500 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* AUDIT HISTORY TAB                                                */}
      {/* ================================================================ */}
      {activeSection === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-700" />
              <span>تاریخچه ممیزی و تغییرات صورت‌جلسه شماره {toPersianDigits(meeting.meetingNumber)}</span>
            </h3>
            <p className="text-slate-500 mt-0.5">
              کلیه رویدادهای ایجاد، ویرایش، تغییر وضعیت، امضای حضور، پیگیری مصوبات و اصلاحات پس از تأیید به‌طور غیرقابل‌حذف ثبت می‌شوند.
            </p>
          </div>

          {meeting.auditHistory.length === 0 ? (
            <div className="py-8 text-center text-slate-500">رویدادی ثبت نشده است.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {meeting.auditHistory.map(log => (
                <div key={log.id} className="py-3 flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-900">{log.summary}</div>
                    {log.reason && (
                      <div className="text-amber-800 text-[11px]">علت تغییر: {log.reason}</div>
                    )}
                    <div className="text-[11px] text-slate-500">
                      اقدام‌کننده: {log.actorName} ({log.actorRoleTitleFa})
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

      {/* Post-Approval Controlled Amendment Modal */}
      {showAmendmentPrompt && (
        <div className="fixed inset-0 z-[80] bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 space-y-4 text-xs shadow-xl">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
              <ShieldCheck className="w-5 h-5" />
              <span>باز کردن قفل جهت اصلاح کنترل‌شده پس از تأیید</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              این صورت‌جلسه پیش‌تر به تأیید رسمی رسیده است. برای اعمال اصلاحات، وارد کردن علت دقیق تغییر الزامی است و این عملیات با نام و نقش شما در تاریخچه ممیزی ثبت خواهد شد.
            </p>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                علت اصلاح <span className="text-rose-600">*</span>
              </label>
              <textarea
                rows={3}
                value={amendmentReason}
                onChange={e => setAmendmentReason(e.target.value)}
                placeholder="مثلاً: اصلاح تاریخ مهلت مصوبه RES-1405-08-03 بنا به درخواست رسمی واحد نت..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAmendmentPrompt(false);
                  setAmendmentReason('');
                }}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={!amendmentReason.trim()}
                onClick={() => {
                  setAmendmentUnlocked(true);
                  setShowAmendmentPrompt(false);
                }}
                className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold cursor-pointer"
              >
                تأیید و فعال‌سازی ویرایش
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cross-Module Record Picker Modal (Zero Duplication) */}
      {linkTarget && (
        <div className="fixed inset-0 z-[80] bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[82vh] flex flex-col overflow-hidden shadow-xl text-xs">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  پیوند مستقیم به رکورد موجود در سامانه (بدون دوباره‌کاری)
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  رکورد مورد نظر را از سایر ماژول‌ها انتخاب کنید تا مستقیم پیوند داده شود.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLinkTarget(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="p-4 border-b border-slate-100 flex flex-wrap gap-1.5">
              {(Object.keys(LINKED_RECORD_TYPE_LABELS) as CommitteeLinkedRecordType[]).map(rt => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => setLinkRecordType(rt)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                    linkRecordType === rt
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {LINKED_RECORD_TYPE_LABELS[rt]}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 divide-y divide-slate-100">
              {availableLinkRecords.length === 0 ? (
                <div className="py-10 text-center text-slate-500">
                  رکوردی در این بخش ثبت نشده است.
                </div>
              ) : (
                availableLinkRecords.map(rec => (
                  <button
                    key={rec.recordId}
                    type="button"
                    onClick={() => {
                      if (linkTarget.kind === 'agenda') {
                        updateAgendaItem(linkTarget.itemId, { linkedRecord: rec });
                      } else {
                        updateActionRow(linkTarget.itemId, { linkedRecord: rec });
                      }
                      setLinkTarget(null);
                      showNotice(`پیوند مستقیم با رکورد ${rec.recordCode} برقرار شد.`, 'success');
                    }}
                    className="w-full py-2.5 px-2 text-right hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{rec.recordTitle}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{rec.recordCode}</div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                      انتخاب و پیوند
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
