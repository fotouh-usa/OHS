// ============================================================================
// SmartNumberInput Component
// ورودی هوشمند اعداد با پشتیبانی کامل از ارقام فارسی/عربی، اعشار، و پاک‌سازی بدون پرش به صفر
// ============================================================================

import React, { useEffect, useState } from 'react';

export function normalizeNumericText(raw: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const pIdx = persianDigits.indexOf(ch);
    if (pIdx !== -1) {
      out += String(pIdx);
      continue;
    }
    const aIdx = arabicDigits.indexOf(ch);
    if (aIdx !== -1) {
      out += String(aIdx);
      continue;
    }
    if (ch === '٫' || ch === '/') {
      out += '.';
      continue;
    }
    out += ch;
  }
  return out;
}

interface SmartNumberInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'value' | 'onChange' | 'min' | 'max' | 'step'
  > {
  value: number | string;
  onNumberChange?: (num: number) => void;
  onTextChange?: (text: string) => void;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  allowEmpty?: boolean;
  allowDecimal?: boolean;
  allowNegative?: boolean;
}

export const SmartNumberInput: React.FC<SmartNumberInputProps> = ({
  value,
  onNumberChange,
  onTextChange,
  min,
  max,
  step: _step,
  allowEmpty = true,
  allowDecimal = true,
  allowNegative = false,
  className = '',
  dir = 'ltr',
  onBlur,
  onFocus,
  ...rest
}) => {
  const formatPropValue = (v: number | string): string => {
    if (v === '' || v === null || v === undefined) return '';
    return String(v);
  };

  const [draft, setDraft] = useState<string>(() => formatPropValue(value));
  const [isFocused, setIsFocused] = useState(false);

  // Sync external updates only when not actively editing or when external value diverges from parsed draft
  useEffect(() => {
    if (!isFocused) {
      setDraft(formatPropValue(value));
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const normalized = normalizeNumericText(e.target.value);

    // Filter allowed numeric characters (digits, optional single dot, optional leading minus)
    let cleaned = '';
    let hasDot = false;
    for (let i = 0; i < normalized.length; i++) {
      const ch = normalized[i];
      if (ch >= '0' && ch <= '9') {
        cleaned += ch;
      } else if (allowDecimal && ch === '.' && !hasDot) {
        hasDot = true;
        cleaned += cleaned === '' ? '0.' : '.';
      } else if (allowNegative && ch === '-' && cleaned === '') {
        cleaned += '-';
      }
    }

    setDraft(cleaned);

    if (onTextChange) {
      onTextChange(cleaned);
    }

    if (onNumberChange) {
      if (cleaned === '' || cleaned === '-' || cleaned === '.') {
        if (allowEmpty) {
          // Wait for user to finish typing; don't force 0 into draft while focused
        }
        return;
      }
      const parsed = Number(cleaned);
      if (!Number.isNaN(parsed)) {
        onNumberChange(parsed);
      }
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    if (onFocus) onFocus(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    const trimmed = draft.trim();

    if (trimmed === '' || trimmed === '-' || trimmed === '.') {
      if (onTextChange) {
        onTextChange('');
      }
      if (onNumberChange) {
        const minNum = min !== undefined ? Number(min) : 0;
        const fallback = !Number.isNaN(minNum) && min !== undefined ? minNum : 0;
        setDraft(String(fallback));
        onNumberChange(fallback);
      }
    } else {
      let parsed = Number(trimmed);
      if (!Number.isNaN(parsed)) {
        if (min !== undefined && !Number.isNaN(Number(min)) && parsed < Number(min)) {
          parsed = Number(min);
        }
        if (max !== undefined && !Number.isNaN(Number(max)) && parsed > Number(max)) {
          parsed = Number(max);
        }
        if (onNumberChange) {
          setDraft(String(parsed));
          onNumberChange(parsed);
        } else if (onTextChange) {
          const finalStr = String(parsed);
          setDraft(finalStr);
          onTextChange(finalStr);
        }
      }
    }

    if (onBlur) onBlur(e);
  };

  return (
    <input
      {...rest}
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      dir={dir}
      value={draft}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={className}
    />
  );
};
