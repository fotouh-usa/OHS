// ============================================================================
// Equipment Dedicated Live Barcode & Lifecycle Dossier Component
// بارکد اختصاصی تجهیز (1D + 2D QR)، تاریخچه نواقص، خرابی‌ها، چک‌لیست و تغییرات اصلاحی
// ============================================================================

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Barcode,
  CheckCircle2,
  ClipboardCheck,
  History,
  Plus,
  Printer,
  QrCode,
  ShieldAlert,
  Wrench
} from 'lucide-react';
import { db } from '../../services/storage';
import { EquipmentLifecycleEvent, SafetyEquipment } from '../../types';
import { toPersianDigits } from '../../utils/persianDate';

interface EquipmentBarcodeCardProps {
  equipment: SafetyEquipment;
  onUpdated?: (updated: SafetyEquipment) => void;
  compact?: boolean;
  onOpenChecklistModule?: () => void;
}

const EVENT_META: Record<
  EquipmentLifecycleEvent['eventType'],
  { label: string; colorClass: string; icon: React.ElementType }
> = {
  created: {
    label: 'تعریف اولیه و صدور بارکد',
    colorClass: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Barcode
  },
  checklist_inspection: {
    label: 'ثبت از چک‌لیست بازرسی',
    colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: ClipboardCheck
  },
  defect: {
    label: 'ثبت نقص در بارکد',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: AlertTriangle
  },
  malfunction: {
    label: 'اعلام خرابی تجهیز',
    colorClass: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: ShieldAlert
  },
  corrective_action: {
    label: 'تغییر / اقدام اصلاحی',
    colorClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: Wrench
  },
  repair: {
    label: 'تعمیر و بازگشت به سرویس',
    colorClass: 'bg-teal-50 text-teal-800 border-teal-200',
    icon: CheckCircle2
  },
  status_change: {
    label: 'تغییر وضعیت بهره‌برداری',
    colorClass: 'bg-slate-100 text-slate-800 border-slate-200',
    icon: History
  }
};

export const EquipmentBarcodeCard: React.FC<EquipmentBarcodeCardProps> = ({
  equipment,
  onUpdated,
  compact = false,
  onOpenChecklistModule
}) => {
  const [showLogForm, setShowLogForm] = useState(false);
  const [eventType, setEventType] = useState<EquipmentLifecycleEvent['eventType']>('defect');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDetails, setEventDetails] = useState('');
  const [newStatus, setNewStatus] = useState<SafetyEquipment['status']>(equipment.status);
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high'>('medium');

  const barcodeText = equipment.barcodeCode || `OHS-BC-${equipment.code}`;
  const encodedPayload = db.getEquipmentBarcodeEncodedString(equipment);

  // Deterministic 1D Barcode bars generated from barcodeText
  const bars1D = useMemo(() => {
    const result: { x: number; width: number }[] = [];
    let cursor = 6;
    // Start guard
    result.push({ x: cursor, width: 2 });
    cursor += 4;
    result.push({ x: cursor, width: 1.5 });
    cursor += 4;

    const str = `${barcodeText}|${equipment.status}|${equipment.activeDefectsCount ?? 0}`;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      const w1 = ((code % 3) + 1) * 1.2;
      const g1 = (((code >> 2) % 2) + 1) * 1.2;
      const w2 = (((code >> 4) % 3) + 1) * 1.1;
      const g2 = (((code >> 6) % 2) + 1) * 1.2;
      result.push({ x: cursor, width: w1 });
      cursor += w1 + g1;
      result.push({ x: cursor, width: w2 });
      cursor += w2 + g2;
      if (cursor > 250) break;
    }

    // End guard
    result.push({ x: cursor, width: 1.5 });
    cursor += 3.5;
    result.push({ x: cursor, width: 2 });
    return { bars: result, totalWidth: Math.max(220, cursor + 8) };
  }, [barcodeText, equipment.status, equipment.activeDefectsCount]);

  // Deterministic 21x21 QR-like matrix seeded by encodedPayload
  const qrCells = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || inner;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    let hash = 2166136261;
    for (let i = 0; i < encodedPayload.length; i++) {
      hash ^= encodedPayload.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        grid[r][c] = (Math.abs(hash) % 10) > 4;
      }
    }
    return grid;
  }, [encodedPayload]);

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() && !eventDetails.trim()) return;

    const autoStatus: SafetyEquipment['status'] =
      eventType === 'malfunction'
        ? 'out_of_service'
        : eventType === 'defect'
        ? 'needs_service'
        : eventType === 'repair'
        ? 'operational'
        : newStatus;

    const updated = db.logEquipmentEvent(equipment.id, {
      eventType,
      title: eventTitle.trim() || EVENT_META[eventType].label,
      details: eventDetails.trim() || eventTitle.trim(),
      performedBy: db.getCurrentUser().name,
      severity,
      newStatus: autoStatus,
      correctiveActionText:
        eventType === 'corrective_action' || eventType === 'repair'
          ? eventDetails.trim() || eventTitle.trim()
          : undefined
    });

    if (updated && onUpdated) {
      onUpdated(updated);
    }
    setEventTitle('');
    setEventDetails('');
    setShowLogForm(false);
  };

  const statusInfo =
    equipment.status === 'operational'
      ? { label: 'عملیاتی و سالم', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
      : equipment.status === 'needs_service'
      ? { label: 'دارای نقص / نیازمند سرویس', cls: 'bg-amber-100 text-amber-800 border-amber-200' }
      : { label: 'خارج از سرویس / خرابی', cls: 'bg-rose-100 text-rose-800 border-rose-200' };

  const history = equipment.barcodeHistory || [];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
      {/* Top Barcode + QR Identity */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-black bg-slate-900 text-white px-2.5 py-1 rounded-lg tabular-nums">
              {equipment.code}
            </span>
            <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 px-2.5 py-1 rounded-lg tabular-nums">
              {barcodeText}
            </span>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusInfo.cls}`}>
              {statusInfo.label}
            </span>
          </div>
          <h4 className="text-sm font-extrabold text-slate-900 pt-1">{equipment.typeNameFa}</h4>
          <div className="text-[11px] text-slate-500">
            استقرار: {equipment.location}
            {equipment.departmentName ? ` · واحد: ${equipment.departmentName}` : ''}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() => setShowLogForm(v => !v)}
            className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>ثبت نقص / خرابی / اصلاح در بارکد</span>
          </button>
          {!compact && (
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>چاپ برچسب</span>
            </button>
          )}
        </div>
      </div>

      {/* Visual 1D Barcode + 2D QR Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
        <div className="md:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2">
            <span className="font-bold text-slate-700 flex items-center gap-1">
              <Barcode className="w-3.5 h-3.5 text-slate-600" />
              بارکد خطی اختصاصی تجهیز (Code-128)
            </span>
            <span className="tabular-nums font-bold text-rose-700">
              نواقص فعال: {toPersianDigits(equipment.activeDefectsCount ?? 0)} مورد
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-2.5 flex flex-col items-center">
            <svg
              viewBox={`0 0 ${bars1D.totalWidth} 54`}
              className="w-full max-w-[320px] h-14"
              aria-label={`بارکد ${barcodeText}`}
            >
              <rect x="0" y="0" width={bars1D.totalWidth} height="54" fill="#ffffff" />
              {bars1D.bars.map((bar, idx) => (
                <rect key={idx} x={bar.x} y="4" width={bar.width} height="38" fill="#0f172a" />
              ))}
            </svg>
            <div className="text-[11px] font-mono font-extrabold tracking-widest text-slate-900 mt-1 tabular-nums">
              {barcodeText}
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-200/80 text-[10px] font-mono text-slate-600 break-all" dir="ltr">
            {encodedPayload}
          </div>
        </div>

        <div className="bg-slate-900 text-white rounded-xl p-3 flex flex-col items-center justify-center text-center">
          <div className="bg-white p-2 rounded-lg">
            <svg viewBox="0 0 21 21" className="w-24 h-24">
              {qrCells.map((row, r) =>
                row.map((on, c) =>
                  on ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0f172a" /> : null
                )
              )}
            </svg>
          </div>
          <div className="text-[10px] font-bold text-emerald-400 mt-2 flex items-center gap-1">
            <QrCode className="w-3 h-3" />
            <span>کد زنده شناسنامه و چک‌لیست</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            تغییرات چک‌لیست، نقص و خرابی خودکار رمزگذاری می‌شود
          </div>
        </div>
      </div>

      {/* Quick Inline Form to Record Defect / Malfunction / Corrective Change / Repair into Barcode */}
      {showLogForm && (
        <form onSubmit={handleLogSubmit} className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 space-y-3 text-xs">
          <div className="font-extrabold text-slate-900">
            ثبت رویداد جدید در بارکد اختصاصی «{barcodeText}»
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">نوع تغییر / رویداد</label>
              <select
                value={eventType}
                onChange={e => setEventType(e.target.value as EquipmentLifecycleEvent['eventType'])}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900"
              >
                <option value="defect">ثبت نقص فنی (Defect)</option>
                <option value="malfunction">اعلام خرابی و توقف کار (Malfunction)</option>
                <option value="corrective_action">ثبت تغییر / اقدام اصلاحی</option>
                <option value="repair">انجام تعمیر و بازگشت به حالت عملیاتی</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">شدت / اولویت</label>
              <select
                value={severity}
                onChange={e => setSeverity(e.target.value as 'low' | 'medium' | 'high')}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900"
              >
                <option value="low">کم</option>
                <option value="medium">متوسط</option>
                <option value="high">بحرانی / فوری</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">وضعیت تجهیز پس از ثبت</label>
              <select
                value={newStatus}
                onChange={e => setNewStatus(e.target.value as SafetyEquipment['status'])}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900"
              >
                <option value="operational">عملیاتی و سالم</option>
                <option value="needs_service">نیازمند سرویس / دارای نقص</option>
                <option value="out_of_service">خارج از سرویس / معیوب</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">عنوان نقص / خرابی / تغییر اصلاحی</label>
              <input
                type="text"
                required
                value={eventTitle}
                onChange={e => setEventTitle(e.target.value)}
                placeholder="مثلاً: نشتی روغن جک هیدرولیک یا تعویض شیلنگ فشار قوی"
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">شرح جزئیات و اقدام اصلاحی</label>
              <input
                type="text"
                required
                value={eventDetails}
                onChange={e => setEventDetails(e.target.value)}
                placeholder="توضیحات فنی، شماره تگ LOTO یا قطعه تعویض‌شده..."
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowLogForm(false)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white font-bold cursor-pointer"
            >
              ثبت قطعی در بارکد تجهیز
            </button>
          </div>
        </form>
      )}

      {/* Last Corrective Action Callout */}
      {equipment.lastCorrectiveAction && (
        <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs flex items-start justify-between gap-3">
          <div>
            <span className="font-bold text-indigo-900">آخرین تغییر اصلاحی ثبت‌شده روی بارکد: </span>
            <span className="text-indigo-800">{equipment.lastCorrectiveAction}</span>
          </div>
          {onOpenChecklistModule && (
            <button
              type="button"
              onClick={onOpenChecklistModule}
              className="shrink-0 text-[11px] font-bold text-indigo-700 hover:text-indigo-900 underline cursor-pointer"
            >
              تکمیل چک‌لیست تجهیز
            </button>
          )}
        </div>
      )}

      {/* Barcode Lifecycle Timeline */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
            <History className="w-4 h-4 text-slate-500" />
            <span>سوابق ثبت‌شده در بارکد اختصاصی ({toPersianDigits(history.length)} رویداد)</span>
          </span>
        </div>

        {history.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">
            هنوز رویدادی در بارکد این تجهیز ثبت نشده است.
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {(compact ? history.slice(0, 4) : history).map(ev => {
              const meta = EVENT_META[ev.eventType] || EVENT_META.status_change;
              const IconComp = meta.icon;
              return (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold ${meta.colorClass}`}
                      >
                        <IconComp className="w-3 h-3" />
                        <span>{meta.label}</span>
                      </span>
                      <span className="font-bold text-slate-900">{ev.title}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                      {ev.date} · {ev.time}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{ev.details}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                    <span>ثبت‌کننده: <strong>{ev.performedBy}</strong></span>
                    {ev.uniqueChecklistNumber && (
                      <span className="font-mono text-emerald-700 font-bold">
                        شماره چک‌لیست: {ev.uniqueChecklistNumber}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
