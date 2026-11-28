// ============================================================================
// Method-Specific Interactive Lookup Tables & Calculation Trace Viewers
// جداول محاسباتی اختصاصی و تعاملی برای RULA, REBA, WERA, OWAS و NIOSH
// ============================================================================

import React, { useState } from 'react';
import {
  ErgoCalculationResult,
  ErgoMethodCode,
  ErgoMethodInputs
} from '../../../types';
import {
  NIOSH_FM_TABLE,
  OWAS_ACTION_MATRIX,
  REBA_TABLE_A,
  REBA_TABLE_B,
  REBA_TABLE_C,
  RULA_TABLE_A,
  RULA_TABLE_B,
  RULA_TABLE_C,
  WERA_ACTION_LEVELS,
  WERA_MATRIX_3X3
} from '../../../services/ergonomicsEngine';
import { toPersianDigits } from '../../../utils/persianDate';

interface ErgoInteractiveTablesProps {
  methodCode: ErgoMethodCode;
  inputs: ErgoMethodInputs;
  result: ErgoCalculationResult;
  activeRulaSide?: 'right' | 'left';
  onSelectRulaSide?: (side: 'right' | 'left') => void;
}

function getRulaScoreCellTone(score: number, isActive: boolean): string {
  if (isActive) return 'bg-emerald-700 text-white font-bold ring-2 ring-emerald-900';
  if (score <= 2) return 'bg-emerald-50/70 text-emerald-900';
  if (score <= 4) return 'bg-amber-50/70 text-amber-900';
  if (score <= 6) return 'bg-orange-50/80 text-orange-900';
  return 'bg-rose-50 text-rose-900 font-semibold';
}

function getRebaScoreCellTone(score: number, isActive: boolean): string {
  if (isActive) return 'bg-emerald-700 text-white font-bold ring-2 ring-emerald-900';
  if (score <= 3) return 'bg-emerald-50/60 text-emerald-900';
  if (score <= 7) return 'bg-amber-50/60 text-amber-900';
  if (score <= 10) return 'bg-orange-50/70 text-orange-900';
  return 'bg-rose-50 text-rose-900 font-semibold';
}

function getOwasCellTone(ac: number, isActive: boolean): string {
  if (isActive) return 'bg-emerald-700 text-white font-bold ring-2 ring-emerald-900';
  if (ac === 1) return 'bg-emerald-50/70 text-emerald-900';
  if (ac === 2) return 'bg-amber-50/70 text-amber-900';
  if (ac === 3) return 'bg-orange-50/80 text-orange-900';
  return 'bg-rose-50 text-rose-900 font-semibold';
}

export const ErgoInteractiveTables: React.FC<ErgoInteractiveTablesProps> = ({
  methodCode,
  inputs,
  result,
  activeRulaSide = 'right',
  onSelectRulaSide
}) => {
  const [selectedRulaTable, setSelectedRulaTable] = useState<'A' | 'B' | 'C'>('C');
  const [selectedRebaTable, setSelectedRebaTable] = useState<'A' | 'B' | 'C'>('C');

  // --------------------------------------------------------------------------
  // 1. RULA Interactive Tables A, B, C + Step Equation Chain
  // --------------------------------------------------------------------------
  if (methodCode === 'RULA') {
    const rb = result.rulaBreakdown;
    const activeSideCalc =
      inputs.rulaSeparateSides && activeRulaSide === 'left'
        ? rb?.left
        : rb?.right || rb?.left;
    const groupB = rb?.groupB;

    const uaIdx = activeSideCalc ? Math.min(Math.max(activeSideCalc.upperArm, 1), 6) - 1 : -1;
    const laIdx = activeSideCalc ? Math.min(Math.max(activeSideCalc.lowerArm, 1), 3) - 1 : -1;
    const wColIdx = activeSideCalc
      ? (Math.min(Math.max(activeSideCalc.wrist, 1), 4) - 1) * 2 +
        (Math.min(Math.max(activeSideCalc.wristTwist, 1), 2) - 1)
      : -1;

    const neckIdx = groupB ? Math.min(Math.max(groupB.neck, 1), 6) - 1 : -1;
    const trunkLegsColIdx = groupB
      ? (Math.min(Math.max(groupB.trunk, 1), 6) - 1) * 2 +
        (Math.min(Math.max(groupB.legs, 1), 2) - 1)
      : -1;

    const scoreCRowIdx = activeSideCalc ? Math.min(Math.max(activeSideCalc.scoreC, 1), 8) - 1 : -1;
    const scoreDColIdx = groupB ? Math.min(Math.max(groupB.scoreD, 1), 7) - 1 : -1;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h5 className="text-sm font-bold text-slate-900">
              جداول محاسباتی رسمی RULA (Tables A, B & C — McAtamney & Corlett, 1993)
            </h5>
            <p className="text-[11px] text-slate-500 mt-0.5">
              سلول فعال بر اساس ورودی‌های ثبت‌شده شما به صورت زنده در جدول مشخص می‌شود.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {inputs.rulaSeparateSides && onSelectRulaSide && (
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => onSelectRulaSide('right')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    activeRulaSide === 'right' ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                >
                  سمت راست ({rb?.right?.complete ? rb.right.finalScore : '—'})
                </button>
                <button
                  type="button"
                  onClick={() => onSelectRulaSide('left')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    activeRulaSide === 'left' ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                >
                  سمت چپ ({rb?.left?.complete ? rb.left.finalScore : '—'})
                </button>
              </div>
            )}

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(['A', 'B', 'C'] as const).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedRulaTable(t)}
                  className={`px-3 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    selectedRulaTable === t ? 'bg-emerald-700 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  جدول {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live RULA Equation Strip (Steps 5–8, 12–15, Final) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[11px] font-bold text-slate-800">گام ۵ تا ۸ — گروه A (بازو و مچ)</div>
            <div className="font-mono tabular-nums text-xs text-slate-700">
              Table A ({activeSideCalc?.postureScoreA ?? '—'}) + عضله ({activeSideCalc?.muscleA ?? '—'}) + نیرو ({activeSideCalc?.forceA ?? '—'}) ={' '}
              <strong className="text-slate-950 text-sm">Score C: {activeSideCalc?.scoreC ?? '—'}</strong>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[11px] font-bold text-slate-800">گام ۱۲ تا ۱۵ — گروه B (گردن، تنه، پاها)</div>
            <div className="font-mono tabular-nums text-xs text-slate-700">
              Table B ({groupB?.postureScoreB ?? '—'}) + عضله ({groupB?.muscleB ?? '—'}) + نیرو ({groupB?.forceB ?? '—'}) ={' '}
              <strong className="text-slate-950 text-sm">Score D: {groupB?.scoreD ?? '—'}</strong>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-1">
            <div className="text-[11px] font-bold text-emerald-900">جدول C — امتیاز نهایی RULA</div>
            <div className="font-mono tabular-nums text-xs text-emerald-900">
              Row C ({activeSideCalc?.scoreC ?? '—'}) × Col D ({groupB?.scoreD ?? '—'}) ={' '}
              <strong className="text-base">{activeSideCalc?.finalScore ?? result.finalScore ?? '—'} / 7</strong>
            </div>
          </div>
        </div>

        {/* Table A */}
        {selectedRulaTable === 'A' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-200 text-center font-mono tabular-nums text-[11px]">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th rowSpan={2} className="border border-slate-200 p-1.5">بازو</th>
                  <th rowSpan={2} className="border border-slate-200 p-1.5">ساعد</th>
                  <th colSpan={2} className="border border-slate-200 p-1">مچ ۱</th>
                  <th colSpan={2} className="border border-slate-200 p-1">مچ ۲</th>
                  <th colSpan={2} className="border border-slate-200 p-1">مچ ۳</th>
                  <th colSpan={2} className="border border-slate-200 p-1">مچ ۴</th>
                </tr>
                <tr className="bg-slate-50 text-slate-500 text-[10px]">
                  {[1, 2, 1, 2, 1, 2, 1, 2].map((tw, idx) => (
                    <th key={idx} className="border border-slate-200 p-1">چ{toPersianDigits(tw)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RULA_TABLE_A.map((uaBlock, uIdx) =>
                  uaBlock.map((laRow, lIdx) => (
                    <tr key={`${uIdx}-${lIdx}`}>
                      {lIdx === 0 && (
                        <td
                          rowSpan={3}
                          className={`border border-slate-200 p-1 font-bold ${
                            uIdx === uaIdx ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-700'
                          }`}
                        >
                          {uIdx + 1}
                        </td>
                      )}
                      <td
                        className={`border border-slate-200 p-1 font-semibold ${
                          uIdx === uaIdx && lIdx === laIdx ? 'bg-slate-800 text-white' : 'bg-slate-50 text-slate-600'
                        }`}
                      >
                        {lIdx + 1}
                      </td>
                      {laRow.map((val, cIdx) => {
                        const isCell = uIdx === uaIdx && lIdx === laIdx && cIdx === wColIdx;
                        const isCross = (uIdx === uaIdx && lIdx === laIdx) || cIdx === wColIdx;
                        return (
                          <td
                            key={cIdx}
                            className={`border border-slate-200 p-1 ${
                              isCell
                                ? 'bg-emerald-700 text-white font-bold ring-2 ring-emerald-900'
                                : isCross
                                ? 'bg-emerald-50 text-emerald-900'
                                : 'text-slate-700'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Table B */}
        {selectedRulaTable === 'B' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-200 text-center font-mono tabular-nums text-[11px]">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th rowSpan={2} className="border border-slate-200 p-1.5">گردن</th>
                  {[1, 2, 3, 4, 5, 6].map(tr => (
                    <th key={tr} colSpan={2} className="border border-slate-200 p-1">
                      تنه {toPersianDigits(tr)}
                    </th>
                  ))}
                </tr>
                <tr className="bg-slate-50 text-slate-500 text-[10px]">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <th key={i} className="border border-slate-200 p-1">
                      پا{(i % 2) + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RULA_TABLE_B.map((row, nIdx) => (
                  <tr key={nIdx}>
                    <td
                      className={`border border-slate-200 p-1.5 font-bold ${
                        nIdx === neckIdx ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-700'
                      }`}
                    >
                      {nIdx + 1}
                    </td>
                    {row.map((val, cIdx) => {
                      const isCell = nIdx === neckIdx && cIdx === trunkLegsColIdx;
                      const isCross = nIdx === neckIdx || cIdx === trunkLegsColIdx;
                      return (
                        <td
                          key={cIdx}
                          className={`border border-slate-200 p-1.5 ${
                            isCell
                              ? 'bg-emerald-700 text-white font-bold ring-2 ring-emerald-900'
                              : isCross
                              ? 'bg-emerald-50 text-emerald-900'
                              : 'text-slate-700'
                          }`}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table C */}
        {selectedRulaTable === 'C' && (
          <div className="space-y-2">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-slate-200 text-center font-mono tabular-nums text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="border border-slate-200 p-2">Score C \ Score D</th>
                    {['1', '2', '3', '4', '5', '6', '7+'].map((lbl, cIdx) => (
                      <th
                        key={lbl}
                        className={`border border-slate-200 p-2 ${
                          cIdx === scoreDColIdx ? 'bg-slate-900 text-white' : ''
                        }`}
                      >
                        {lbl}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RULA_TABLE_C.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td
                        className={`border border-slate-200 p-2 font-bold ${
                          rIdx === scoreCRowIdx ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-700'
                        }`}
                      >
                        {rIdx === 7 ? '8+' : rIdx + 1}
                      </td>
                      {row.map((val, cIdx) => (
                        <td
                          key={cIdx}
                          className={`border border-slate-200 p-2 ${getRulaScoreCellTone(
                            val,
                            rIdx === scoreCRowIdx && cIdx === scoreDColIdx
                          )}`}
                        >
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1">
              <div className="p-2 rounded bg-emerald-50 border border-emerald-200 text-emerald-900">
                <strong>۱–۲:</strong> سطح ۱ — قابل قبول
              </div>
              <div className="p-2 rounded bg-amber-50 border border-amber-200 text-amber-900">
                <strong>۳–۴:</strong> سطح ۲ — بررسی بیشتر
              </div>
              <div className="p-2 rounded bg-orange-50 border border-orange-200 text-orange-900">
                <strong>۵–۶:</strong> سطح ۳ — بررسی و اصلاح به‌زودی
              </div>
              <div className="p-2 rounded bg-rose-50 border border-rose-200 text-rose-900">
                <strong>۷:</strong> سطح ۴ — بررسی و اصلاح فوری
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 2. REBA Interactive Tables A, B, C + Score Equation
  // --------------------------------------------------------------------------
  if (methodCode === 'REBA') {
    const rb = result.rebaBreakdown;
    const tIdx = rb ? Math.min(Math.max(rb.trunk, 1), 5) - 1 : -1;
    const nIdx = rb ? Math.min(Math.max(rb.neck, 1), 3) - 1 : -1;
    const lIdx = rb ? Math.min(Math.max(rb.legs, 1), 4) - 1 : -1;
    const uaIdx = rb ? Math.min(Math.max(rb.upperArm, 1), 6) - 1 : -1;
    const laIdx = rb ? Math.min(Math.max(rb.lowerArm, 1), 2) - 1 : -1;
    const wIdx = rb ? Math.min(Math.max(rb.wrist, 1), 3) - 1 : -1;
    const sAIdx = rb ? Math.min(Math.max(rb.scoreA, 1), 12) - 1 : -1;
    const sBIdx = rb ? Math.min(Math.max(rb.scoreB, 1), 12) - 1 : -1;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h5 className="text-sm font-bold text-slate-900">
              جداول محاسباتی رسمی REBA (Tables A, B & C — Hignett & McAtamney, 2000)
            </h5>
            <p className="text-[11px] text-slate-500 mt-0.5">
              تقاطع امتیازهای گروه A، گروه B و جدول C به‌صورت زنده نمایش داده می‌شود.
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(['A', 'B', 'C'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedRebaTable(t)}
                className={`px-3 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                  selectedRebaTable === t ? 'bg-emerald-700 text-white' : 'text-slate-600'
                }`}
              >
                جدول {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono tabular-nums">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-sans text-[11px] font-bold text-slate-800 mb-1">گروه A (تنه، گردن، پا + بار)</div>
            Table A ({rb?.postureScoreA ?? '—'}) + Load ({rb?.loadScore ?? '—'}) = <strong>Score A: {rb?.scoreA ?? '—'}</strong>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="font-sans text-[11px] font-bold text-slate-800 mb-1">گروه B (بازو، ساعد، مچ + چنگش)</div>
            Table B ({rb?.postureScoreB ?? '—'}) + Coupling ({rb?.couplingScore ?? '—'}) = <strong>Score B: {rb?.scoreB ?? '—'}</strong>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 text-emerald-950">
            <div className="font-sans text-[11px] font-bold mb-1">امتیاز نهایی REBA</div>
            Table C ({rb?.tableC ?? '—'}) + Activity ({rb?.activityScore ?? '—'}) = <strong className="text-base">{rb?.finalScore ?? '—'} / 15</strong>
          </div>
        </div>

        {selectedRebaTable === 'A' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-200 text-center font-mono tabular-nums text-[11px]">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th rowSpan={2} className="border border-slate-200 p-1.5">تنه</th>
                  {[1, 2, 3].map(nk => (
                    <th key={nk} colSpan={4} className="border border-slate-200 p-1">
                      گردن {toPersianDigits(nk)}
                    </th>
                  ))}
                </tr>
                <tr className="bg-slate-50 text-slate-500 text-[10px]">
                  {[1, 2, 3].flatMap(nk => [1, 2, 3, 4].map(lg => (
                    <th key={`${nk}-${lg}`} className="border border-slate-200 p-1">پا{lg}</th>
                  )))}
                </tr>
              </thead>
              <tbody>
                {REBA_TABLE_A.map((trunkMat, trIdx) => (
                  <tr key={trIdx}>
                    <td className={`border border-slate-200 p-1.5 font-bold ${trIdx === tIdx ? 'bg-slate-900 text-white' : 'bg-slate-50'}`}>
                      {trIdx + 1}
                    </td>
                    {trunkMat.flatMap((neckRow, nkIdx) =>
                      neckRow.map((val, lgIdx) => {
                        const isCell = trIdx === tIdx && nkIdx === nIdx && lgIdx === lIdx;
                        return (
                          <td
                            key={`${nkIdx}-${lgIdx}`}
                            className={`border border-slate-200 p-1.5 ${
                              isCell ? 'bg-emerald-700 text-white font-bold ring-2 ring-emerald-900' : 'text-slate-700'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedRebaTable === 'B' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-200 text-center font-mono tabular-nums text-[11px]">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th rowSpan={2} className="border border-slate-200 p-1.5">بازو</th>
                  <th colSpan={3} className="border border-slate-200 p-1">ساعد ۱</th>
                  <th colSpan={3} className="border border-slate-200 p-1">ساعد ۲</th>
                </tr>
                <tr className="bg-slate-50 text-slate-500 text-[10px]">
                  {[1, 2].flatMap(la => [1, 2, 3].map(w => (
                    <th key={`${la}-${w}`} className="border border-slate-200 p-1">مچ{w}</th>
                  )))}
                </tr>
              </thead>
              <tbody>
                {REBA_TABLE_B.map((uaMat, uIdx) => (
                  <tr key={uIdx}>
                    <td className={`border border-slate-200 p-1.5 font-bold ${uIdx === uaIdx ? 'bg-slate-900 text-white' : 'bg-slate-50'}`}>
                      {uIdx + 1}
                    </td>
                    {uaMat.flatMap((laRow, lIdx2) =>
                      laRow.map((val, wIdx2) => {
                        const isCell = uIdx === uaIdx && lIdx2 === laIdx && wIdx2 === wIdx;
                        return (
                          <td
                            key={`${lIdx2}-${wIdx2}`}
                            className={`border border-slate-200 p-1.5 ${
                              isCell ? 'bg-emerald-700 text-white font-bold ring-2 ring-emerald-900' : 'text-slate-700'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedRebaTable === 'C' && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-200 text-center font-mono tabular-nums text-[11px]">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="border border-slate-200 p-1.5">A \ B</th>
                  {Array.from({ length: 12 }).map((_, cIdx) => (
                    <th key={cIdx} className={`border border-slate-200 p-1.5 ${cIdx === sBIdx ? 'bg-slate-900 text-white' : ''}`}>
                      {cIdx + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {REBA_TABLE_C.map((row, rIdx) => (
                  <tr key={rIdx}>
                    <td className={`border border-slate-200 p-1.5 font-bold ${rIdx === sAIdx ? 'bg-slate-900 text-white' : 'bg-slate-50'}`}>
                      {rIdx + 1}
                    </td>
                    {row.map((val, cIdx) => (
                      <td
                        key={cIdx}
                        className={`border border-slate-200 p-1.5 ${getRebaScoreCellTone(
                          val,
                          rIdx === sAIdx && cIdx === sBIdx
                        )}`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 3. WERA Interactive 3×3 Matrix + 9-Item Scorecard + Action Levels
  // --------------------------------------------------------------------------
  if (methodCode === 'WERA') {
    const weraItems = [
      { label: '۱. شانه', r: inputs.weraShoulderPosture, c: inputs.weraShoulderRepetition },
      { label: '۲. مچ دست', r: inputs.weraWristPosture, c: inputs.weraWristRepetition },
      { label: '۳. کمر و تنه', r: inputs.weraBackPosture, c: inputs.weraBackRepetition },
      { label: '۴. گردن', r: inputs.weraNeckPosture, c: inputs.weraNeckRepetition },
      { label: '۵. پاها', r: inputs.weraLegPosture, c: inputs.weraLegDuration },
      { label: '۶. نیروی اعمالی', r: inputs.weraForceLoad, c: inputs.weraForcePosture },
      { label: '۷. ارتعاش ابزار', r: inputs.weraVibrationDuration, c: inputs.weraVibrationPosture },
      { label: '۸. فشار تماسی', r: inputs.weraContactStressLevel, c: inputs.weraContactStressPosture }
    ];
    const totalScore = typeof result.finalScore === 'number' ? result.finalScore : null;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 text-xs">
        <div className="border-b border-slate-200 pb-2">
          <h5 className="text-sm font-bold text-slate-900">
            ماتریس ۳×۳ و جدول امتیازدهی رسمی WERA (Rahman, Rani & Rohani, 2011)
          </h5>
          <p className="text-[11px] text-slate-500 mt-0.5">
            هر یک از ۸ فاکتور اول از تقاطع دو شاخص ۱ تا ۳ امتیاز ۲ تا ۶ می‌گیرد و همراه با مدت وظیفه (۲/۴/۶) امتیاز کل ۱۸ تا ۵۴ را می‌سازد.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 space-y-2">
            <div className="font-bold text-slate-800">ماتریس رسمی ۳×۳ (امتیاز هر آیتم)</div>
            <table className="w-full border-collapse border border-slate-200 text-center font-mono tabular-nums">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="border border-slate-200 p-1.5">عامل ۱ \ عامل ۲</th>
                  <th className="border border-slate-200 p-1.5">کم (۱)</th>
                  <th className="border border-slate-200 p-1.5">متوسط (۲)</th>
                  <th className="border border-slate-200 p-1.5">زیاد (۳)</th>
                </tr>
              </thead>
              <tbody>
                {WERA_MATRIX_3X3.map((row, rIdx) => (
                  <tr key={rIdx}>
                    <td className="border border-slate-200 p-1.5 bg-slate-50 font-sans font-semibold">
                      {rIdx === 0 ? 'کم (۱)' : rIdx === 1 ? 'متوسط (۲)' : 'زیاد (۳)'}
                    </td>
                    {row.map((val, cIdx) => (
                      <td
                        key={cIdx}
                        className={`border border-slate-200 p-2 font-bold ${
                          val <= 3
                            ? 'bg-emerald-50 text-emerald-900'
                            : val === 4
                            ? 'bg-amber-50 text-amber-900'
                            : 'bg-rose-50 text-rose-900'
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-8 space-y-2">
            <div className="font-bold text-slate-800">کارنامه زنده ۹ فاکتور فیزیکی WERA</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {weraItems.map(it => {
                const sc = it.r && it.c ? WERA_MATRIX_3X3[it.r - 1][it.c - 1] : null;
                return (
                  <div key={it.label} className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="text-slate-700">{it.label}</span>
                    <span className="font-mono font-bold tabular-nums text-slate-900">
                      {sc !== null ? `${sc} / 6` : '—'}
                    </span>
                  </div>
                );
              })}
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-700">۹. مدت وظیفه</span>
                <span className="font-mono font-bold tabular-nums text-slate-900">
                  {inputs.weraTaskDurationScore ? `${inputs.weraTaskDurationScore} / 6` : '—'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              {WERA_ACTION_LEVELS.map(lv => {
                const isAct =
                  totalScore !== null &&
                  ((lv.levelCode === 'Low' && totalScore <= 27) ||
                    (lv.levelCode === 'Medium' && totalScore >= 28 && totalScore <= 44) ||
                    (lv.levelCode === 'High' && totalScore >= 45));
                return (
                  <div
                    key={lv.levelCode}
                    className={`p-2 rounded-lg border text-[11px] ${
                      isAct ? 'bg-emerald-700 text-white border-emerald-900 font-semibold' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="font-mono font-bold">{lv.range}</div>
                    <div className="mt-0.5 leading-snug">{lv.labelFa}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 4. OWAS Interactive Action Category Matrix (Back × Arms × Legs × Load)
  // --------------------------------------------------------------------------
  if (methodCode === 'OWAS') {
    const bIdx = inputs.owasBackCode ? inputs.owasBackCode - 1 : 0;
    const aIdx = inputs.owasArmsCode ? inputs.owasArmsCode - 1 : -1;
    const lIdx = inputs.owasLegsCode ? inputs.owasLegsCode - 1 : -1;
    const ldIdx = inputs.owasLoadCode ? inputs.owasLoadCode - 1 : -1;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <div>
            <h5 className="text-sm font-bold text-slate-900">
              ماتریس طبقات اقدام OWAS (کد کمر {toPersianDigits(bIdx + 1)} فعال — Karhu et al., 1977 / FIOH 1992)
            </h5>
            <p className="text-[11px] text-slate-500">
              کد ۴ رقمی فعلی:{' '}
              <strong className="font-mono text-slate-900">
                {inputs.owasBackCode ?? '؟'}{inputs.owasArmsCode ?? '؟'}{inputs.owasLegsCode ?? '؟'}{inputs.owasLoadCode ?? '؟'}
              </strong>
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-slate-200 text-center font-mono tabular-nums text-[11px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th rowSpan={2} className="border border-slate-200 p-1.5">بازو (۱-۳)</th>
                {[1, 2, 3, 4, 5, 6, 7].map(lg => (
                  <th key={lg} colSpan={3} className="border border-slate-200 p-1">
                    پا {toPersianDigits(lg)}
                  </th>
                ))}
              </tr>
              <tr className="bg-slate-50 text-slate-500 text-[10px]">
                {[1, 2, 3, 4, 5, 6, 7].flatMap(lg => [1, 2, 3].map(ld => (
                  <th key={`${lg}-${ld}`} className="border border-slate-200 p-0.5">{ld}</th>
                )))}
              </tr>
            </thead>
            <tbody>
              {OWAS_ACTION_MATRIX[bIdx].map((armsMat, armI) => (
                <tr key={armI}>
                  <td className={`border border-slate-200 p-1.5 font-bold ${armI === aIdx ? 'bg-slate-900 text-white' : 'bg-slate-50'}`}>
                    {armI + 1}
                  </td>
                  {armsMat.flatMap((legRow, legI) =>
                    legRow.map((acVal, loadI) => {
                      const isCell =
                        Boolean(inputs.owasBackCode) && armI === aIdx && legI === lIdx && loadI === ldIdx;
                      return (
                        <td key={`${legI}-${loadI}`} className={`border border-slate-200 p-1 ${getOwasCellTone(acVal, isCell)}`}>
                          {acVal}
                        </td>
                      );
                    })
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 5. NIOSH Interactive RWL/LI Equation & Official FM Table
  // --------------------------------------------------------------------------
  if (methodCode === 'NIOSH') {
    const iv = result.intermediateValues || {};
    const freq = inputs.nioshFrequencyPerMin;
    const dur = inputs.nioshDurationCategory;
    const isHighV = typeof inputs.nioshVerticalOriginCm === 'number' && inputs.nioshVerticalOriginCm >= 75;
    const activeRowIdx =
      typeof freq === 'number' ? NIOSH_FM_TABLE.findIndex(r => freq <= r.maxFreq) : -1;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 text-xs">
        <div className="border-b border-slate-200 pb-2">
          <h5 className="text-sm font-bold text-slate-900">
            معادله بازنگری‌شده NIOSH (1993) و جدول رسمی ضریب تواتر (FM)
          </h5>
          <div className="font-mono text-[11px] text-slate-700 mt-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2" dir="ltr">
            RWL = 23 × HM({iv['HM'] ?? '—'}) × VM({iv['VM'] ?? '—'}) × DM({iv['DM'] ?? '—'}) × AM({iv['AM'] ?? '—'}) × FM({iv['FM'] ?? '—'}) × CM({iv['CM'] ?? '—'}) ={' '}
            <strong>{iv['RWL (kg)'] ?? '—'} kg</strong> &nbsp;|&nbsp; LI = L / RWL = <strong>{iv['LI (شاخص بلند کردن)'] ?? result.finalScore ?? '—'}</strong>
          </div>
        </div>

        <div className="overflow-x-auto max-h-64">
          <table className="w-full border-collapse border border-slate-200 text-center font-mono tabular-nums text-[11px]">
            <thead className="sticky top-0 bg-slate-100 text-slate-700">
              <tr>
                <th rowSpan={2} className="border border-slate-200 p-1.5">تواتر (بار/دقیقه)</th>
                <th colSpan={2} className="border border-slate-200 p-1">کوتاه (≤۱ ساعت)</th>
                <th colSpan={2} className="border border-slate-200 p-1">متوسط (۱ تا ۲ ساعت)</th>
                <th colSpan={2} className="border border-slate-200 p-1">طولانی (۲ تا ۸ ساعت)</th>
              </tr>
              <tr className="bg-slate-50 text-[10px] text-slate-500">
                <th className="border border-slate-200 p-1">V &lt; 75</th>
                <th className="border border-slate-200 p-1">V ≥ 75</th>
                <th className="border border-slate-200 p-1">V &lt; 75</th>
                <th className="border border-slate-200 p-1">V ≥ 75</th>
                <th className="border border-slate-200 p-1">V &lt; 75</th>
                <th className="border border-slate-200 p-1">V ≥ 75</th>
              </tr>
            </thead>
            <tbody>
              {NIOSH_FM_TABLE.map((row, idx) => {
                const isRow = idx === activeRowIdx;
                const cells = [
                  { val: row.shortLowV, active: isRow && dur === 'short_le_1h' && !isHighV },
                  { val: row.shortHighV, active: isRow && dur === 'short_le_1h' && isHighV },
                  { val: row.modLowV, active: isRow && dur === 'moderate_1_2h' && !isHighV },
                  { val: row.modHighV, active: isRow && dur === 'moderate_1_2h' && isHighV },
                  { val: row.longLowV, active: isRow && dur === 'long_2_8h' && !isHighV },
                  { val: row.longHighV, active: isRow && dur === 'long_2_8h' && isHighV }
                ];
                return (
                  <tr key={row.label}>
                    <td className={`border border-slate-200 p-1 font-bold ${isRow ? 'bg-slate-900 text-white' : 'bg-slate-50'}`}>
                      {row.label}
                    </td>
                    {cells.map((c, cIdx) => (
                      <td
                        key={cIdx}
                        className={`border border-slate-200 p-1 ${
                          c.active
                            ? 'bg-emerald-700 text-white font-bold ring-2 ring-emerald-900'
                            : isRow
                            ? 'bg-emerald-50 text-emerald-900'
                            : 'text-slate-700'
                        }`}
                      >
                        {c.val.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return null;
};
