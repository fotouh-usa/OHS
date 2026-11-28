// ============================================================================
// Reusable Searchable Multi-Select Picker (HR Units, HR Personnel, Documents)
// انتخابگر جستجوپذیر متصل به داده‌های زنده منابع انسانی و مدیریت اسناد
// ============================================================================

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { toPersianDigits } from '../../utils/persianDate';

export interface SearchableOption {
  id: string;
  label: string;
  sublabel?: string;
  meta?: string;
  searchKeywords?: string;
}

interface SearchableMultiSelectProps {
  label: string;
  sourceHint: string;
  placeholder: string;
  emptyText?: string;
  options: SearchableOption[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  icon?: React.ReactNode;
  quickActionLabel?: string;
  onQuickAction?: () => void;
  required?: boolean;
}

function normalizeFaSearch(value: string): string {
  return value
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .trim();
}

export const SearchableMultiSelect: React.FC<SearchableMultiSelectProps> = ({
  label,
  sourceHint,
  placeholder,
  emptyText = 'موردی با این عبارت جستجو یافت نشد.',
  options,
  selectedIds,
  onChange,
  icon,
  quickActionLabel,
  onQuickAction,
  required
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOptions = useMemo(() => {
    const map = new Map(options.map(o => [o.id, o]));
    return selectedIds.map(id => map.get(id)).filter((o): o is SearchableOption => Boolean(o));
  }, [options, selectedIds]);

  const filteredOptions = useMemo(() => {
    const q = normalizeFaSearch(query);
    if (!q) return options;
    return options.filter(opt => {
      const haystack = normalizeFaSearch(
        `${opt.label} ${opt.sublabel || ''} ${opt.meta || ''} ${opt.searchKeywords || ''}`
      );
      return haystack.includes(q);
    });
  }, [options, query]);

  const toggleId = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter(item => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const removeId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selectedIds.filter(item => item !== id));
  };

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="font-bold text-slate-700 flex items-center gap-1.5 text-xs">
          {icon}
          <span>
            {label}
            {required && <span className="text-rose-500 mr-0.5">*</span>}
          </span>
        </label>
        <span className="text-[10px] text-slate-500 tabular-nums">{sourceHint}</span>
      </div>

      {/* Trigger / Searchable Input Box */}
      <div
        onClick={() => {
          setOpen(true);
          setTimeout(() => inputRef.current?.focus(), 0);
        }}
        className={`w-full min-h-[40px] bg-slate-50 border rounded-xl px-2.5 py-1.5 transition-colors cursor-text flex flex-wrap items-center gap-1.5 ${
          open
            ? 'border-teal-500 bg-white ring-2 ring-teal-500/15'
            : 'border-slate-300 hover:border-slate-400'
        }`}
      >
        {selectedOptions.map(opt => (
          <span
            key={opt.id}
            className="inline-flex items-center gap-1 bg-teal-50 text-teal-900 border border-teal-200 rounded-lg px-2 py-0.5 text-[11px] font-bold max-w-full"
          >
            <span className="truncate max-w-[200px]">{opt.label}</span>
            <button
              type="button"
              onClick={e => removeId(opt.id, e)}
              className="text-teal-600 hover:text-rose-600 cursor-pointer shrink-0"
              title="حذف انتخاب"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}

        <div className="flex-1 min-w-[140px] flex items-center gap-1.5">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={e => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            placeholder={selectedOptions.length === 0 ? placeholder : 'جستجو و افزودن مورد دیگر...'}
            className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none py-0.5"
          />
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                onChange([]);
              }}
              className="text-[10px] text-slate-400 hover:text-rose-600 px-1 cursor-pointer"
              title="پاک کردن همه"
            >
              پاک
            </button>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180 text-teal-600' : ''}`}
          />
        </div>
      </div>

      {/* Dropdown Panel */}
      {open && (
        <div className="absolute z-40 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
          <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-500 tabular-nums">
              {toPersianDigits(filteredOptions.length)} مورد یافت شد · {toPersianDigits(selectedIds.length)} انتخاب‌شده
            </span>
            {quickActionLabel && onQuickAction && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onQuickAction();
                }}
                className="text-teal-700 hover:text-teal-900 font-bold hover:underline cursor-pointer"
              >
                {quickActionLabel}
              </button>
            )}
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">{emptyText}</div>
            ) : (
              filteredOptions.map(opt => {
                const isSelected = selectedIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleId(opt.id)}
                    className={`w-full text-right px-3 py-2.5 flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-xs font-bold text-slate-900 truncate">{opt.label}</div>
                      {(opt.sublabel || opt.meta) && (
                        <div className="text-[11px] text-slate-500 truncate">
                          {opt.sublabel}
                          {opt.sublabel && opt.meta ? ' · ' : ''}
                          {opt.meta}
                        </div>
                      )}
                    </div>
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-teal-600 border-teal-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
