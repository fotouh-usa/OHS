// ============================================================================
// Photo & Video Evidence, Keyframe Extraction, Manual Annotation & Before/After Linker
// پیوست تصویر و ویدئو، استخراج دستی فریم کلیدی، علامت‌گذاری وضعیت و پیوند قبل/بعد اصلاح
// (صادقانه بدون ادعای استخراج خودکار زاویه/نیرو از ویدئو — آماده اتصال فاز ۳)
// ============================================================================

import React, { useRef, useState } from 'react';
import {
  Camera,
  Film,
  Flag,
  Info,
  Link2,
  MapPin,
  ShieldCheck,
  Trash2,
  Upload
} from 'lucide-react';
import {
  ErgoBodyRegionKey,
  ErgoFrameAnnotation,
  ErgoMediaItem,
  UserProfile
} from '../../../types';
import { BODY_REGIONS_ORDER } from '../../../services/ergonomicsEngine';

interface ErgoMediaAnnotatorProps {
  media: ErgoMediaItem[];
  onChange: (nextMedia: ErgoMediaItem[]) => void;
  currentUser: UserProfile;
  readOnly?: boolean;
}

export const ErgoMediaAnnotator: React.FC<ErgoMediaAnnotatorProps> = ({
  media,
  onChange,
  currentUser,
  readOnly = false
}) => {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const videoElementRef = useRef<HTMLVideoElement | null>(null);

  const [selectedId, setSelectedId] = useState<string>(media[0]?.id || '');
  const [uploadStage, setUploadStage] = useState<'before' | 'after' | 'general'>('before');
  const [annotationRegion, setAnnotationRegion] = useState<ErgoBodyRegionKey>('trunk_low_back');
  const [annotationNote, setAnnotationNote] = useState('');
  const [placingMarker, setPlacingMarker] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const selectedItem = media.find(m => m.id === selectedId) || media[0] || null;

  const canDeleteMedia =
    !readOnly &&
    ['system_admin', 'hse_manager', 'oh_expert', 'safety_officer'].includes(currentUser.role);

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>, kind: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);

    if (kind === 'video') {
      const objectUrl = URL.createObjectURL(file);
      const item: ErgoMediaItem = {
        id: `emed_${Date.now()}`,
        type: 'video',
        title: file.name.replace(/\.[^.]+$/, ''),
        fileName: file.name,
        dataUrl: objectUrl,
        stageTag: uploadStage,
        segmentStartSec: 0,
        segmentEndSec: 0,
        annotations: [],
        evaluatorNote: '',
        uploadedBy: currentUser.name,
        uploadedAt: new Date().toLocaleDateString('fa-IR'),
        cvReadiness: {
          status: 'not_connected',
          noteFa: 'سرویس بینایی ماشین (فاز ۳) متصل نیست؛ استخراج فریم و علامت‌گذاری به‌صورت دستی توسط ارزیاب انجام می‌شود.',
          is2DOnlyWarning: true
        }
      };
      const next = [item, ...media];
      onChange(next);
      setSelectedId(item.id);
      setNotice('ویدئو بارگذاری شد. می‌توانید بازه زمانی مورد بررسی را تنظیم و فریم‌های کلیدی را به‌صورت دستی ثبت کنید.');
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const item: ErgoMediaItem = {
          id: `emed_${Date.now()}`,
          type: 'image',
          title: file.name.replace(/\.[^.]+$/, ''),
          fileName: file.name,
          dataUrl: String(reader.result || ''),
          stageTag: uploadStage,
          annotations: [],
          evaluatorNote: '',
          uploadedBy: currentUser.name,
          uploadedAt: new Date().toLocaleDateString('fa-IR'),
          cvReadiness: {
            status: 'not_connected',
            noteFa: 'ثبت دستی تصویر بدون محاسبه خودکار زاویه یا امتیاز.',
            is2DOnlyWarning: true
          }
        };
        const next = [item, ...media];
        onChange(next);
        setSelectedId(item.id);
        setNotice('تصویر با موفقیت پیوست شد. برای علامت‌گذاری دستی عضو، گزینه «افزودن علامت روی تصویر» را بزنید.');
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleCaptureKeyframe = () => {
    if (!selectedItem || selectedItem.type !== 'video' || !videoElementRef.current) return;
    const vid = videoElementRef.current;
    if (vid.videoWidth === 0 || vid.videoHeight === 0) {
      setNotice('لطفاً ابتدا ویدئو را پخش یا روی لحظه دلخواه متوقف کنید تا فریم آماده برداشت شود.');
      return;
    }

    const canvas = document.createElement('canvas');
    const maxW = 960;
    const scale = Math.min(1, maxW / vid.videoWidth);
    canvas.width = Math.round(vid.videoWidth * scale);
    canvas.height = Math.round(vid.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
    const jpegUrl = canvas.toDataURL('image/jpeg', 0.85);
    const sec = Number(vid.currentTime.toFixed(1));

    const keyframe: ErgoMediaItem = {
      id: `ekf_${Date.now()}`,
      type: 'keyframe',
      title: `فریم کلیدی (${sec} ثانیه) — ${selectedItem.title}`,
      fileName: `keyframe_${sec}s.jpg`,
      dataUrl: jpegUrl,
      stageTag: selectedItem.stageTag,
      capturedTimestampSec: sec,
      parentVideoId: selectedItem.id,
      isWorstFrame: false,
      annotations: [],
      evaluatorNote: '',
      uploadedBy: currentUser.name,
      uploadedAt: new Date().toLocaleDateString('fa-IR'),
      cvReadiness: {
        status: 'not_connected',
        noteFa: 'فریم کلیدی به‌صورت دستی از ویدئو ذخیره شد؛ زاویه یا امتیاز استاندارد به‌طور خودکار از فریم استخراج نشده است.',
        is2DOnlyWarning: true
      }
    };

    const next = [keyframe, ...media];
    onChange(next);
    setSelectedId(keyframe.id);
    setNotice(`فریم کلیدی در ثانیه ${sec} ذخیره شد. اکنون می‌توانید نواحی بدن را به‌صورت دستی روی آن علامت‌گذاری کنید.`);
  };

  const updateItem = (id: string, patch: Partial<ErgoMediaItem>) => {
    onChange(media.map(m => (m.id === id ? { ...m, ...patch } : m)));
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (readOnly || !placingMarker || !selectedItem || selectedItem.type === 'video') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const yPercent = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
    const regionLabel =
      BODY_REGIONS_ORDER.find(r => r.key === annotationRegion)?.labelFa || annotationRegion;

    const ann: ErgoFrameAnnotation = {
      id: `eann_${Date.now()}`,
      xPercent,
      yPercent,
      bodyRegion: annotationRegion,
      labelFa: regionLabel,
      note: annotationNote.trim() || `علامت‌گذاری دستی ناحیه ${regionLabel}`,
      createdBy: currentUser.name,
      createdAt: new Date().toLocaleDateString('fa-IR')
    };

    updateItem(selectedItem.id, {
      annotations: [...selectedItem.annotations, ann]
    });
    setAnnotationNote('');
    setPlacingMarker(false);
  };

  const handleToggleWorstFrame = (id: string) => {
    onChange(
      media.map(m => ({
        ...m,
        isWorstFrame: m.id === id ? !m.isWorstFrame : false
      }))
    );
  };

  const handleLinkPair = (itemId: string, pairTargetId: string) => {
    onChange(
      media.map(m => {
        if (m.id === itemId) return { ...m, linkedPairId: pairTargetId || undefined };
        if (pairTargetId && m.id === pairTargetId) return { ...m, linkedPairId: itemId };
        return m;
      })
    );
  };

  const handleDeleteItem = (id: string) => {
    if (!canDeleteMedia) return;
    const next = media.filter(m => m.id !== id);
    onChange(next);
    if (selectedId === id) setSelectedId(next[0]?.id || '');
  };

  const beforeAfterCandidates = media.filter(
    m => m.type !== 'video' && selectedItem && m.id !== selectedItem.id
  );
  const linkedPairItem = selectedItem?.linkedPairId
    ? media.find(m => m.id === selectedItem.linkedPairId)
    : undefined;

  return (
    <div className="space-y-4">
      {/* Honest Scientific & Confidentiality Banner */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-start justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5 text-slate-700">
          <Info className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-slate-900">
              ثبت دستی تصویر، ویدئو و فریم‌های کلیدی (بدون ادعای محاسبه خودکار بینایی ماشین)
            </div>
            <p className="text-slate-600 leading-relaxed">
              این سامانه در حال حاضر به سرویس پردازش ویدئو یا بینایی ماشین سه‌بعدی متصل نیست؛ بنابراین هیچ زاویه، نیرو یا امتیاز استاندارد به‌طور خودکار از روی فیلم محاسبه نمی‌شود. تمام فریم‌ها، علامت‌گذاری‌ها و زوایا با مسئولیت و تأیید کارشناس ارزیاب ثبت می‌گردند.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-600 shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <span>مدیریت محرمانگی تصویر کارکنان طبق سیاست دسترسی سامانه</span>
        </div>
      </div>

      {/* Upload Controls */}
      {!readOnly && (
        <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-700">برچسب مرحله پیوست جدید:</span>
            {(['before', 'after', 'general'] as const).map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setUploadStage(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  uploadStage === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {st === 'before' ? 'قبل از اصلاح' : st === 'after' ? 'بعد از اصلاح' : 'عمومی / مستند'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => handleUploadFile(e, 'image')}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={e => handleUploadFile(e, 'video')}
            />
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              <span>بارگذاری عکس</span>
            </button>
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Film className="w-4 h-4" />
              <span>بارگذاری ویدئو</span>
            </button>
          </div>
        </div>
      )}

      {notice && (
        <div className="px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium">
          {notice}
        </div>
      )}

      {/* Main Media Workspace */}
      {media.length === 0 ? (
        <div className="p-10 rounded-xl border border-dashed border-slate-300 bg-white text-center space-y-2">
          <Upload className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="text-sm font-bold text-slate-800">هنوز عکس یا ویدئویی به این ارزیابی پیوست نشده است</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            فیلم یا تصویر فعالیت را بارگذاری کنید، بازه زمانی را مشخص نمایید، فریم‌های کلیدی را ذخیره کنید و وضعیت اعضا را به‌صورت دستی روی فریم علامت‌گذاری نمایید.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Media List Sidebar */}
          <div className="lg:col-span-4 border border-slate-200 rounded-xl bg-white divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
            {media.map(m => {
              const active = selectedItem?.id === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  className={`p-3 flex items-start gap-3 cursor-pointer transition-colors ${
                    active ? 'bg-emerald-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="w-16 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {m.type === 'video' ? (
                      <Film className="w-5 h-5 text-slate-500" />
                    ) : m.dataUrl ? (
                      <img
                        src={m.dataUrl}
                        alt={m.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Camera className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{m.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span>
                        {m.type === 'video'
                          ? 'ویدئو'
                          : m.type === 'keyframe'
                          ? `فریم (${m.capturedTimestampSec ?? 0}s)`
                          : 'تصویر'}
                      </span>
                      <span>·</span>
                      <span>
                        {m.stageTag === 'before'
                          ? 'قبل از اصلاح'
                          : m.stageTag === 'after'
                          ? 'بعد از اصلاح'
                          : 'عمومی'}
                      </span>
                      {m.isWorstFrame && (
                        <>
                          <span>·</span>
                          <span className="text-rose-700 font-semibold">بدترین فریم</span>
                        </>
                      )}
                    </div>
                    {m.annotations.length > 0 && (
                      <div className="text-[11px] text-emerald-700 mt-0.5 tabular-nums">
                        {m.annotations.length} علامت‌گذاری دستی
                      </div>
                    )}
                  </div>
                  {canDeleteMedia && (
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        handleDeleteItem(m.id);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="حذف پیوست"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Viewer & Annotator */}
          {selectedItem && (
            <div className="lg:col-span-8 border border-slate-200 rounded-xl bg-white p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{selectedItem.title}</h4>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    ثبت‌شده توسط {selectedItem.uploadedBy} · {selectedItem.uploadedAt}
                    {selectedItem.capturedTimestampSec !== undefined &&
                      ` · زمان فریم: ${selectedItem.capturedTimestampSec} ثانیه`}
                  </div>
                </div>

                {!readOnly && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={selectedItem.stageTag}
                      onChange={e =>
                        updateItem(selectedItem.id, {
                          stageTag: e.target.value as ErgoMediaItem['stageTag']
                        })
                      }
                      className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                    >
                      <option value="before">مرحله: قبل از اصلاح</option>
                      <option value="after">مرحله: بعد از اصلاح</option>
                      <option value="general">مرحله: عمومی</option>
                    </select>

                    {selectedItem.type !== 'video' && (
                      <button
                        type="button"
                        onClick={() => handleToggleWorstFrame(selectedItem.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 border cursor-pointer ${
                          selectedItem.isWorstFrame
                            ? 'bg-rose-50 border-rose-300 text-rose-800'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>{selectedItem.isWorstFrame ? 'بدترین فریم (انتخاب‌شده)' : 'ثبت به‌عنوان بدترین فریم'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* VIDEO PLAYER + SEGMENT + KEYFRAME CAPTURE */}
              {selectedItem.type === 'video' ? (
                <div className="space-y-3">
                  {selectedItem.dataUrl ? (
                    <video
                      ref={videoElementRef}
                      src={selectedItem.dataUrl}
                      controls
                      className="w-full max-h-80 rounded-lg bg-slate-950 border border-slate-200"
                    />
                  ) : (
                    <div className="p-6 rounded-lg bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                      فایل ویدئوی موقت در این نشست موجود نیست؛ برای پخش مجدد ویدئو را دوباره بارگذاری کنید (فریم‌های کلیدی ذخیره‌شده حفظ شده‌اند).
                    </div>
                  )}

                  {!readOnly && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-700 mb-1">
                          شروع بخش زمانی مورد بررسی (ثانیه)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={selectedItem.segmentStartSec ?? 0}
                          onChange={e =>
                            updateItem(selectedItem.id, { segmentStartSec: Number(e.target.value) || 0 })
                          }
                          className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-700 mb-1">
                          پایان بخش زمانی مورد بررسی (ثانیه)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={selectedItem.segmentEndSec ?? 0}
                          onChange={e =>
                            updateItem(selectedItem.id, { segmentEndSec: Number(e.target.value) || 0 })
                          }
                          className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono tabular-nums"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleCaptureKeyframe}
                        disabled={!selectedItem.dataUrl}
                        className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        <span>ذخیره فریم کلیدی از لحظه فعلی</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* IMAGE / KEYFRAME WITH MANUAL CLICKABLE MARKERS */
                <div className="space-y-3">
                  {!readOnly && (
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-end gap-2">
                      <div className="flex-1 min-w-[150px]">
                        <label className="block text-[11px] font-medium text-slate-700 mb-1">
                          ناحیه بدن جهت علامت‌گذاری دستی
                        </label>
                        <select
                          value={annotationRegion}
                          onChange={e => setAnnotationRegion(e.target.value as ErgoBodyRegionKey)}
                          className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                        >
                          {BODY_REGIONS_ORDER.map(r => (
                            <option key={r.key} value={r.key}>
                              {r.labelFa}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex-[2] min-w-[180px]">
                        <label className="block text-[11px] font-medium text-slate-700 mb-1">
                          توضیح وضعیت عضو (دستی)
                        </label>
                        <input
                          type="text"
                          value={annotationNote}
                          onChange={e => setAnnotationNote(e.target.value)}
                          placeholder="مثلاً خمش شدید کمر یا بالا بودن شانه..."
                          className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setPlacingMarker(v => !v)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          placingMarker
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{placingMarker ? 'اکنون روی تصویر کلیک کنید...' : 'افزودن علامت روی تصویر'}</span>
                      </button>
                    </div>
                  )}

                  <div
                    onClick={handleImageClick}
                    className={`relative rounded-lg overflow-hidden border border-slate-200 bg-slate-900/5 flex justify-center ${
                      placingMarker ? 'cursor-crosshair ring-2 ring-emerald-500' : ''
                    }`}
                  >
                    <img
                      src={selectedItem.dataUrl}
                      alt={selectedItem.title}
                      referrerPolicy="no-referrer"
                      className="max-h-96 object-contain select-none"
                    />
                    {selectedItem.annotations.map((ann, idx) => (
                      <div
                        key={ann.id}
                        style={{ left: `${ann.xPercent}%`, top: `${ann.yPercent}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 group"
                        title={`${ann.labelFa}: ${ann.note}`}
                      >
                        <span className="w-6 h-6 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow ring-2 ring-white tabular-nums">
                          {idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Annotation list */}
                  {selectedItem.annotations.length > 0 && (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs">
                      {selectedItem.annotations.map((ann, idx) => (
                        <div key={ann.id} className="px-3 py-2 flex items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-slate-900 tabular-nums">#{idx + 1} {ann.labelFa}: </span>
                            <span className="text-slate-700">{ann.note}</span>
                            <span className="text-slate-400 mr-2 text-[11px]">({ann.createdBy})</span>
                          </div>
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() =>
                                updateItem(selectedItem.id, {
                                  annotations: selectedItem.annotations.filter(a => a.id !== ann.id)
                                })
                              }
                              className="text-slate-400 hover:text-rose-600 text-[11px] cursor-pointer"
                            >
                              حذف
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Link Before & After Images */}
                  {!readOnly && beforeAfterCandidates.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                      <Link2 className="w-4 h-4 text-slate-500" />
                      <span className="font-medium text-slate-700">پیوند تصویر قبل و بعد از اصلاح:</span>
                      <select
                        value={selectedItem.linkedPairId || ''}
                        onChange={e => handleLinkPair(selectedItem.id, e.target.value)}
                        className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                      >
                        <option value="">بدون پیوند</option>
                        {beforeAfterCandidates.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.title} ({c.stageTag === 'before' ? 'قبل از اصلاح' : c.stageTag === 'after' ? 'بعد از اصلاح' : 'عمومی'})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Side-by-side Before / After Comparison if linked */}
                  {linkedPairItem && (
                    <div className="pt-3 border-t border-slate-200 space-y-2">
                      <div className="text-xs font-bold text-slate-800">مقایسه پیوندداده‌شده قبل و بعد از اصلاح</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="border border-slate-200 rounded-lg p-2 space-y-1">
                          <div className="text-[11px] font-semibold text-slate-700">
                            {selectedItem.stageTag === 'before' ? 'قبل از اصلاح' : 'بعد از اصلاح'} — {selectedItem.title}
                          </div>
                          <img
                            src={selectedItem.dataUrl}
                            alt={selectedItem.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-40 object-contain rounded bg-slate-50"
                          />
                        </div>
                        <div className="border border-slate-200 rounded-lg p-2 space-y-1">
                          <div className="text-[11px] font-semibold text-slate-700">
                            {linkedPairItem.stageTag === 'before' ? 'قبل از اصلاح' : 'بعد از اصلاح'} — {linkedPairItem.title}
                          </div>
                          <img
                            src={linkedPairItem.dataUrl}
                            alt={linkedPairItem.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-40 object-contain rounded bg-slate-50"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Evaluator Note */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  یادداشت کارشناس ارزیاب روی این پیوست:
                </label>
                <textarea
                  rows={2}
                  readOnly={readOnly}
                  value={selectedItem.evaluatorNote}
                  onChange={e => updateItem(selectedItem.id, { evaluatorNote: e.target.value })}
                  placeholder="توضیحات زاویه دید دوربین، شرایط انجام کار، پوشیدگی اندام‌ها یا مشاهدات ارزیاب..."
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
