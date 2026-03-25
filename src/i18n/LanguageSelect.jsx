import React, { useState, useRef, useEffect, useCallback, useId } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../utils/cn';
import { useLanguage } from './LanguageContext';

const OPTIONS = [
  { value: 'en', labelKey: 'lang.english' },
  { value: 'es', labelKey: 'lang.spanish' },
];

export default function LanguageSelect({
  className = '',
  selectClassName = '',
  menuClassName = '',
  labelClassName = '',
  variant = 'default',
}) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef(null);
  const baseId = useId();
  const btnId = `${baseId}-lang-btn`;
  const listId = `${baseId}-lang-list`;
  const isOnDark = variant === 'onDark';

  const idx = Math.max(0, OPTIONS.findIndex((o) => o.value === language));

  useEffect(() => {
    const handler = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const choose = useCallback(
    (value) => {
      setLanguage(value);
      setOpen(false);
    },
    [setLanguage]
  );

  const onKeyDown = (e) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlight(idx);
        setOpen(true);
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => (h + 1) % OPTIONS.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => (h - 1 + OPTIONS.length) % OPTIONS.length);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(OPTIONS[highlight].value);
    }
  };

  const current = OPTIONS[idx] ?? OPTIONS[0];

  return (
    <div ref={rootRef} className={cn('relative flex items-center gap-2', className)}>
      <span
        className={cn(
          'hidden text-xs font-semibold whitespace-nowrap sm:inline',
          labelClassName || 'text-muted'
        )}
      >
        {t('lang.label')}
      </span>

      <button
        type="button"
        id={btnId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={t('lang.label')}
        onClick={() =>
          setOpen((o) => {
            const next = !o;
            if (next) setHighlight(idx);
            return next;
          })
        }
        onKeyDown={onKeyDown}
        className={cn(
          'inline-flex min-w-[90px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-bold transition-colors',
          'border-border bg-surface text-text hover:bg-surface/80',
          'focus:outline-none focus:ring-2 focus:ring-primary/40',
          selectClassName
        )}
      >
        <span className="truncate">{t(current.labelKey)}</span>
        <ChevronDown
          className={cn('h-4 w-4 shrink-0 opacity-70 transition-transform duration-200', open && 'rotate-180')}
          aria-hidden
        />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={btnId}
          className={cn(
            'absolute right-0 top-[calc(100%+6px)] z-[200] w-fit min-w-[110px] overflow-hidden rounded-xl border py-1 shadow-xl',
            isOnDark
              ? 'border-white/25 bg-[#1a4f8a]/95 text-white backdrop-blur-sm'
              : 'border-border bg-white',
            menuClassName
          )}
        >
          {OPTIONS.map((opt, i) => {
            const selected = language === opt.value;
            const isHi = i === highlight;
            return (
              <li key={opt.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm font-semibold transition-colors focus:outline-none',
                    isOnDark
                      ? 'text-white hover:bg-white/15 focus:bg-white/15'
                      : 'hover:bg-surface focus:bg-surface text-text',
                    isOnDark && isHi && 'bg-white/15',
                    !isOnDark && isHi && 'bg-surface',
                    !isOnDark && selected && 'text-primary',
                    isOnDark && selected && 'bg-white/10 font-bold'
                  )}
                  onMouseEnter={() => setHighlight(i)}
                  onClick={() => choose(opt.value)}
                >
                  <span>{t(opt.labelKey)}</span>
                  {selected && (
                    <Check
                      className={cn('h-4 w-4 shrink-0', isOnDark ? 'text-success' : 'text-primary')}
                      strokeWidth={2.5}
                      aria-hidden
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
