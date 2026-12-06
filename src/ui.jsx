import React, { useEffect } from 'react';
import { Minus, Plus, X } from 'lucide-react';

/** Round +/- stepper with big touch targets. */
export function Stepper({ value, onChange, min = 0, step = 1, display, label, compact = false }) {
  const dec = () => onChange(Math.max(min, Number((value - step).toFixed(2))));
  const inc = () => onChange(Number((value + step).toFixed(2)));
  const btn =
    'grid place-items-center rounded-full bg-white border border-ink-200 text-forest-800 shadow-sm active:scale-90 hover:border-forest-400 transition disabled:opacity-40';
  const size = compact ? 'w-9 h-9' : 'w-11 h-11';
  return (
    <div className="inline-flex items-center gap-2">
      <button type="button" aria-label={`Decrease ${label || ''}`} onClick={dec} disabled={value <= min} className={`${btn} ${size}`}>
        <Minus className="w-4 h-4" />
      </button>
      <span className={`text-center font-bold tabular-nums ${compact ? 'min-w-[4.75rem] text-sm' : 'min-w-[2rem] text-lg'}`}>
        {display ?? value}
      </span>
      <button type="button" aria-label={`Increase ${label || ''}`} onClick={inc} className={`${btn} ${size}`}>
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}

/** Numbered section heading used on every card. */
export function SectionTitle({ icon: Icon, step, title, hint, right }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <div className="shrink-0 grid place-items-center w-10 h-10 rounded-2xl bg-forest-50 text-forest-700">
          {step ? <span className="font-display font-bold text-lg leading-none">{step}</span> : <Icon className="w-5 h-5" />}
        </div>
        <div className="min-w-0 pt-0.5">
          <h2 className="font-display font-bold text-[19px] leading-tight text-ink-900">{title}</h2>
          {hint && <p className="text-[13px] text-ink-500 mt-0.5 leading-snug">{hint}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

const RISK_STYLES = {
  High: 'bg-tomato-50 text-tomato-700 border-tomato-200',
  Medium: 'bg-saffron-50 text-saffron-700 border-saffron-200',
  Low: 'bg-forest-50 text-forest-700 border-forest-200',
};
const RISK_DOT = { High: 'bg-tomato-500', Medium: 'bg-saffron-500', Low: 'bg-forest-400' };

export function RiskBadge({ risk = 'Medium', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${risk} waste risk. Tap for guide`}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[30px] px-2.5 rounded-full border text-xs font-semibold ${RISK_STYLES[risk] || RISK_STYLES.Medium}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${RISK_DOT[risk] || RISK_DOT.Medium}`} />
      {risk} risk
    </button>
  );
}

export function verdictStyle(verdict = '') {
  if (verdict.includes('Skip')) return 'bg-tomato-50 text-tomato-700 border-tomato-200';
  if (verdict.includes('Cut')) return 'bg-saffron-50 text-saffron-700 border-saffron-200';
  if (verdict.includes('Swap')) return 'bg-sky-50 text-sky-800 border-sky-200';
  return 'bg-forest-50 text-forest-700 border-forest-200';
}

/** Scrollable segmented control. */
export function Segmented({ options, value, onChange }) {
  return (
    <div className="scroll-x sm:mx-0 sm:px-0" role="tablist">
      {options.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className={`chip snap-start ${value === o.id ? 'chip-on' : 'chip-off'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Bottom sheet on phones, centered dialog on larger screens. */
export function Sheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-forest-900/55 backdrop-blur-sm animate-fadeIn" onClick={onClose} />
      <div className="relative w-full sm:max-w-lg max-h-[88vh] overflow-y-auto bg-cream-50 rounded-t-[28px] sm:rounded-3xl shadow-pop animate-slideUp pb-safe">
        <div className="sticky top-0 bg-cream-50/95 backdrop-blur px-5 pt-3 pb-3 z-10">
          <div className="mx-auto w-10 h-1.5 rounded-full bg-ink-300 sm:hidden mb-3" />
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display font-bold text-xl">{title}</h3>
            <button onClick={onClose} aria-label="Close" className="grid place-items-center w-10 h-10 rounded-full bg-ink-100 hover:bg-ink-200">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="px-5 pb-6">{children}</div>
      </div>
    </div>
  );
}

export function Callout({ tone = 'forest', title, icon: Icon, children }) {
  const tones = {
    forest: 'bg-forest-50 border-forest-100 text-forest-900',
    saffron: 'bg-saffron-50 border-saffron-100 text-saffron-700',
    tomato: 'bg-tomato-50 border-tomato-100 text-tomato-700',
    sky: 'bg-sky-50 border-sky-100 text-sky-900',
    cream: 'bg-cream-100 border-ink-200/60 text-ink-700',
  };
  return (
    <div className={`rounded-2xl border p-3.5 ${tones[tone]}`}>
      {title && (
        <div className="flex items-center gap-1.5 text-[13px] font-bold mb-1.5">
          {Icon && <Icon className="w-4 h-4" />} {title}
        </div>
      )}
      <div className="text-[13.5px] leading-relaxed">{children}</div>
    </div>
  );
}
