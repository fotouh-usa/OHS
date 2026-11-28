// ============================================================================
// Section 3: Ergonomic Assessments Register (فهرست ارزیابی‌ها)
// فهرست کامل با نسخه‌بندی، وضعیت محاسبه، گردش‌کار، ایجاد نسخه جدید و خروجی اکسل
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  CopyPlus,
  Download,
  Eye,
  FileText,
  Lock,
  Plus,
  Search,
  Trash2
} from 'lucide-react';
import { ErgoAssessmentRecord, ErgoMethodDefinition } from '../../../types';
import {
  exportErgoAssessmentsToExcelCsv,
  RISK_TIER_LABELS,
  WORKFLOW_STAGES
} from '../../../services/ergonomicsEngine';
import { toPersianDigits } from '../../../utils/persianDate';

interface ErgoAssessmentsListTabProps {
  assessments: ErgoAssessmentRecord[];
  methods: ErgoMethodDefinition[];
  onStartNew: () => void;
  onOpenAssessment: (id: string) => void;
  onCreateRevision: (sourceId: string) => void;
  onDeleteDraft: (id: string) => void;
  onOpenReport: (record: ErgoAssessmentRecord) => void;
}

export const ErgoAssessmentsListTab: React.FC<ErgoAssessmentsListTabProps> = ({
  assessments,
  methods,
  onStartNew,
  onOpenAssessment,
  onCreateRevision,
  onDeleteDraft,
  onOpenReport
}) => {
  const [query, setQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assessments.filter(a => {
      if (methodFilter && a.methodCode !== methodFilter) return false;
      if (stateFilter && a.result.state !== stateFilter) return false;
      if (q) {
        const hay =
          `${a.assessmentNumber} ${a.title} ${a.jobTitle} ${a.activityName} ${a.departmentName} ${a.evaluatorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assessments, query, methodFilter, stateFilter]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="جستجو بر اساس شماره، عنوان، شغل، واحد یا ارزیاب..."
              className="w-full pr-9 pl-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
            />
          </div>

          <select
            value={methodFilter}
            onChange={e => setMethodFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
          >
            <option value="">همه روش‌ها</option>
            {methods.map(m => (
              <option key={m.code} value={m.code}>
                {m.shortName}
              </option>
            ))}
          </select>

          <select
            value={stateFilter}
            onChange={e => setStateFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50"
          >
            <option value="">همه وضعیت‌های محاسبه</option>
            <option value="valid">محاسبه معتبر</option>
            <option value="estimated">تخمینی</option>
            <option value="needs_data">نیازمند تکمیل اطلاعات</option>
            <option value="not_calculable">غیرقابل محاسبه</option>
            <option value="unconfigured">پیکربندی‌نشده</option>
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => exportErgoAssessmentsToExcelCsv(filtered)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی Excel</span>
          </button>
          <button
            type="button"
            onClick={onStartNew}
            className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ارزیابی جدید</span>
          </button>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="p-10 text-center text-xs text-slate-500">
          ارزیابی منطبق با فیلتر انتخاب‌شده یافت نشد.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-3 font-semibold">شماره / نسخه</th>
                <th className="py-3 px-3 font-semibold">عنوان، شغل و واحد</th>
                <th className="py-3 px-3 font-semibold">روش</th>
                <th className="py-3 px-3 font-semibold">نتیجه و وضعیت علمی</th>
                <th className="py-3 px-3 font-semibold">مرحله گردش‌کار</th>
                <th className="py-3 px-3 font-semibold">تاریخ / بازنگری</th>
                <th className="py-3 px-3 font-semibold text-left">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(item => {
                const riskMeta = RISK_TIER_LABELS[item.result.riskTier];
                const stageMeta = WORKFLOW_STAGES.find(w => w.key === item.workflowStage);
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900">{item.assessmentNumber}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 tabular-nums">
                        <span>v{toPersianDigits(item.versionNumber)}</span>
                        {item.isLockedApproved && <Lock className="w-3 h-3 text-emerald-700" />}
                        {item.isPostCorrectionReassessment && <span>· پس از اصلاح</span>}
                      </div>
                    </td>
                    <td className="py-3 px-3 max-w-xs">
                      <div className="font-semibold text-slate-900 truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.jobTitle} · {item.departmentName} · {item.workstationLocation}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono font-bold text-slate-800">
                      {item.methodCode}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5 font-mono font-bold text-slate-900 tabular-nums">
                        <span className={`w-2 h-2 rounded-full ${riskMeta.dotClass}`} />
                        <span>
                          {item.result.finalScore !== null && item.result.finalScore !== undefined
                            ? `${item.result.finalScore} ${item.result.scoreScaleLabel || ''}`
                            : 'بدون نمره عددی'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {item.result.stateLabelFa}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-slate-700">
                      {stageMeta ? `${toPersianDigits(stageMeta.stepNum)}. ${stageMeta.labelFa}` : item.workflowStage}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] text-slate-600 tabular-nums">
                      <div>{item.assessmentDate}</div>
                      <div className="text-slate-400">بازنگری: {item.nextReviewDate || '—'}</div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-left">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenAssessment(item.id)}
                          className="px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{item.isLockedApproved ? 'مشاهده' : 'ویرایش'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenReport(item)}
                          title="گزارش و چاپ PDF"
                          className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        {item.isLockedApproved ? (
                          <button
                            type="button"
                            onClick={() => onCreateRevision(item.id)}
                            title="ایجاد نسخه بازنگری جدید بدون بازنویسی نسخه تأییدشده"
                            className="p-1.5 rounded-md border border-emerald-200 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                          >
                            <CopyPlus className="w-3.5 h-3.5" />
                          </button>
                        ) : confirmDeleteId === item.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteDraft(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded-md bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            تأیید حذف
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            title="حذف پیش‌نویس"
                            className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
