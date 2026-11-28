// ============================================================================
// MOD-AI: HSE Intelligent Decision Support Assistant
// دستیار هوش مصنوعی و تحلیل پیش‌بینانه بهداشت حرفه‌ای، طب کار و ایمنی
// ============================================================================

import React, { useState } from 'react';
import {
  Bot,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  Send,
  CheckCircle2,
  FileText,
  Activity,
  Layers,
  Info
} from 'lucide-react';
import { runHseAIAnalysis, AIAnalysisResult } from '../../services/geminiHseAssistant';
import { db } from '../../services/storage';
import { toPersianDigits } from '../../utils/persianDate';

export const AIAssistantView: React.FC = () => {
  const [selectedTask, setSelectedTask] = useState<'analyze_incident' | 'propose_risk_controls' | 'summarize_hse_status'>('analyze_incident');
  const [promptInput, setPromptInput] = useState('بررسی علل پاشش سرباره مذاب در ایستگاه تخلیه پاتیل کوره شماره ۱ و پیشنهاد کنترل‌های مهندسی');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);

  const handleRunAnalysis = async (taskOverride?: 'analyze_incident' | 'propose_risk_controls' | 'summarize_hse_status') => {
    const task = taskOverride || selectedTask;
    setLoading(true);

    try {
      const res = await runHseAIAnalysis({
        task,
        contextData: {
          taskDescription: promptInput,
          company: db.getActiveCompany().nameFa,
          activeIncidents: db.getIncidents().length,
          exceededHazards: db.getHazards().filter(h => h.isExceeded).length,
          activePermits: db.getPermits().filter(p => p.status === 'active').length
        }
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 rounded-2xl p-6 border border-teal-800 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">دستیار هوشمند تصمیم‌یار HSE و طب کار</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              تحلیل ریشه‌ای حوادث، پیشنهاد کنترل‌های مهندسی بر مبنای استاندارد، و خلاصه‌سازی روندهای بهداشت شغلی
            </p>
          </div>
        </div>
      </div>

      {/* Strict Ethical & Legal Guardrails Banner */}
      <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-950 text-xs flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold">مرزهای قانونی و اخلاقی استفاده از هوش مصنوعی در سلامت و ایمنی: </span>
          این ماژول صرفاً به عنوان یک «دستیار مشورتی و تسریع‌کننده تصمیم‌گیری» عمل می‌کند. بر اساس ماده ۲۵ الزامات سامانه، هوش مصنوعی مجاز به صدور خودکار تشخیص‌های پزشکی، تأیید خودکار مجوزهای پرخطر، یا اعلام انطباق قانونی بدون بررسی کارشناس ذی‌صلاح نمی‌باشد.
        </div>
      </div>

      {/* Preset Tasks / Triggers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => {
            setSelectedTask('analyze_incident');
            setPromptInput('تحلیل رویداد سوختگی دست کارگر در پاشش سرباره مذاب کوره و ارائه اقدامات ریشه‌ای');
            handleRunAnalysis('analyze_incident');
          }}
          className={`p-4 rounded-xl border text-right transition-all ${
            selectedTask === 'analyze_incident'
              ? 'bg-emerald-50/70 border-emerald-500 shadow-xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-slate-900 text-xs mb-1">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            <span>تحلیل ریشه‌ای حادثه (5-Why)</span>
          </div>
          <div className="text-[11px] text-slate-500 leading-relaxed">
            استخراج الگوهای خطای انسانی، نقایص تجهیزاتی و تدوین درس‌آموخته‌ها
          </div>
        </button>

        <button
          onClick={() => {
            setSelectedTask('propose_risk_controls');
            setPromptInput('پیشنهاد اقدامات کنترلی سلسله‌مراتبی مهندسی جهت کاهش تراز صوت ۹۴ دسی‌بل در سالن ذوب');
            handleRunAnalysis('propose_risk_controls');
          }}
          className={`p-4 rounded-xl border text-right transition-all ${
            selectedTask === 'propose_risk_controls'
              ? 'bg-emerald-50/70 border-emerald-500 shadow-xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-slate-900 text-xs mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>پیشنهاد اقدامات کنترلی ریسک</span>
          </div>
          <div className="text-[11px] text-slate-500 leading-relaxed">
            ارائه راهکارهای سلسله‌مراتب مهار خطر (حذف، جایگزینی، مهندسی، مدیریتی)
          </div>
        </button>

        <button
          onClick={() => {
            setSelectedTask('summarize_hse_status');
            setPromptInput('تولید پیش‌نویس گزارش جامع فصلی بهداشت حرفه‌ای، ایمنی و انطباق معاینات طب کار برای مدیرعامل');
            handleRunAnalysis('summarize_hse_status');
          }}
          className={`p-4 rounded-xl border text-right transition-all ${
            selectedTask === 'summarize_hse_status'
              ? 'bg-emerald-50/70 border-emerald-500 shadow-xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-slate-900 text-xs mb-1">
            <FileText className="w-4 h-4 text-cyan-600" />
            <span>پیش‌نویس گزارش مدیریتی</span>
          </div>
          <div className="text-[11px] text-slate-500 leading-relaxed">
            خلاصه‌سازی روندهای آماری AFR، ASR و وضعیت انطباق شاخص‌ها
          </div>
        </button>
      </div>

      {/* Prompt Input Box */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <label className="block text-xs font-bold text-slate-700 mb-2">
          متن پرسش یا شرح مسئله جهت تحلیل هوشمند:
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={promptInput}
            onChange={e => setPromptInput(e.target.value)}
            placeholder="موضوع مورد نظر خود را بنویسید..."
            className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={() => handleRunAnalysis()}
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-400 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2 shadow-xs shrink-0"
          >
            <Bot className="w-4 h-4" />
            <span>{loading ? 'در حال تحلیل هوشمند...' : 'شروع تحلیل'}</span>
          </button>
        </div>
      </div>

      {/* AI Analysis Result Display */}
      {result && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <h3 className="text-base font-black text-slate-900">{result.title}</h3>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                تولیدشده توسط مدل هوش مصنوعی تصمیم‌یار HSE • منطبق با داده‌های شرکت {db.getActiveCompany().nameFa}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-slate-500">ضریب اطمینان مدل:</span>
              <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                ٪{toPersianDigits(result.confidenceScore)}
              </span>
            </div>
          </div>

          {/* AI Narrative Body */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
            {result.content}
          </div>

          {/* Actionable Recommendations */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>اقدامات اولویت‌دار پیشنهادی هوش مصنوعی:</span>
            </h4>
            <div className="space-y-1.5">
              {result.recommendations.map((rec, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 text-emerald-950 text-xs flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-900 font-bold flex items-center justify-center shrink-0 text-[10px]">
                    {toPersianDigits(idx + 1)}
                  </span>
                  <span className="leading-relaxed font-medium">{rec}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Standards References */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
            <span className="font-bold text-slate-700">مراجع قانونی و استانداردی تحلیل:</span>
            {result.regulatoryReferences.map((ref, idx) => (
              <span key={idx} className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-medium">
                {ref}
              </span>
            ))}
          </div>

          {/* Result Disclaimer */}
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-[10px] text-amber-900 leading-relaxed">
            {result.disclaimer}
          </div>
        </div>
      )}

    </div>
  );
};
