// ============================================================================
// SourceCapaLinkBadge: Bi-directional CAPA linkage & live status inside any source module
// نمایش وضعیت زنده CAPA، نتیجه اثربخشی پس از بسته شدن و ایجاد مستقیم اقدام اصلاحی از ماژول مبدأ
// ============================================================================

import React from 'react';
import { ArrowUpLeft, CheckCircle2, Clock, Plus, ShieldAlert } from 'lucide-react';
import { db } from '../../services/storage';
import {
  getCapaPermissions,
  getEffectivenessLabelFa,
  getStageMeta,
  isCapaOverdue,
  resolveCapaWorkflowStage
} from '../../services/capaEngine';
import { CAPANavIntent, CAPASourceType } from '../../types';
import { toPersianDigits } from '../../utils/persianDate';

interface SourceCapaLinkBadgeProps {
  sourceType: CAPASourceType;
  sourceRecordId: string;
  sourceSubItemId?: string;
  onOpenCapa?: (intent: CAPANavIntent) => void;
  compact?: boolean;
  showClosedSummary?: boolean;
}

export const SourceCapaLinkBadge: React.FC<SourceCapaLinkBadgeProps> = ({
  sourceType,
  sourceRecordId,
  sourceSubItemId,
  onOpenCapa,
  compact = false,
  showClosedSummary = true
}) => {
  const currentUser = db.getCurrentUser();
  const perms = getCapaPermissions(currentUser);
  const linkedCapas = db.getCAPAsForSource(sourceType, sourceRecordId, sourceSubItemId);

  if (linkedCapas.length === 0) {
    if (!perms.canCreate || !onOpenCapa) {
      return (
        <span className="text-[11px] text-slate-400 whitespace-nowrap">
          بدون اقدام اصلاحی
        </span>
      );
    }

    return (
      <button
        type="button"
        onClick={e => {
          e.stopPropagation();
          onOpenCapa({
            mode: 'create_from_source',
            sourceType,
            sourceRecordId,
            sourceSubItemId
          });
        }}
        className={`inline-flex items-center gap-1 rounded-lg border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        }`}
      >
        <Plus className="w-3.5 h-3.5" />
        <span>ایجاد اقدام اصلاحی (CAPA)</span>
      </button>
    );
  }

  const primary = linkedCapas[0];
  const stage = resolveCapaWorkflowStage(primary);
  const stageMeta = getStageMeta(stage);
  const overdue = isCapaOverdue(primary);
  const isClosed = stage === 'closed';
  const evidenceCount = primary.implementationEvidences?.length || 0;

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <div className="inline-flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onOpenCapa?.({ mode: 'view_capa', capaId: primary.id });
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
          } ${
            overdue
              ? 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
              : isClosed
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
              : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
          }`}
          title="مشاهده پرونده اقدام اصلاحی در ماژول CAPA"
        >
          {isClosed ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          ) : overdue ? (
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          ) : (
            <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          )}
          <span className="font-mono">{primary.code}</span>
          <span aria-hidden="true">·</span>
          <span>{overdue ? 'سررسیدگذشته' : stageMeta.labelFa}</span>
          {linkedCapas.length > 1 && (
            <span className="text-[10px] opacity-80">
              (+{toPersianDigits(linkedCapas.length - 1)})
            </span>
          )}
          <ArrowUpLeft className="w-3 h-3 opacity-70 shrink-0" />
        </button>

        {perms.canCreateDuplicateForSameSource && onOpenCapa && !compact && (
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onOpenCapa({
                mode: 'create_from_source',
                sourceType,
                sourceRecordId,
                sourceSubItemId
              });
            }}
            className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer whitespace-nowrap"
          >
            اقدام تکمیلی
          </button>
        )}
      </div>

      {showClosedSummary && isClosed && (
        <div className="text-[11px] text-emerald-800 bg-emerald-50/70 border border-emerald-200 rounded-md px-2.5 py-1 leading-relaxed max-w-md">
          <span className="font-bold">نتیجه CAPA:</span>{' '}
          {getEffectivenessLabelFa(primary.effectivenessResult)}
          {primary.verificationNotes ? ` — ${primary.verificationNotes}` : ''}
          {evidenceCount > 0 && (
            <span className="text-slate-600">
              {' '}
              ({toPersianDigits(evidenceCount)} مدرک شواهد ثبت‌شده)
            </span>
          )}
        </div>
      )}
    </div>
  );
};
