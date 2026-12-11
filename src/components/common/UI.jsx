import { Check } from 'lucide-react';

export function Card({ children, className = '', padding = 'p-5', hover = false }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
        hover ? 'transition-all duration-200 hover:border-indigo-200 hover:shadow-sm' : ''
      } ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export function PriorityBadge({ priority }) {
  const styles = {
    High: 'bg-rose-50 text-rose-700 border-rose-200/80',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200/80',
    Low: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${
        styles[priority] || styles.Medium
      }`}
    >
      {priority}
    </span>
  );
}

export function SubjectBadge({ code, subjectMap }) {
  const palette = subjectMap?.[code] || {
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    accentBorder: 'border-indigo-200/80',
    dotColor: 'bg-indigo-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border whitespace-nowrap shrink-0 ${palette.accentBg} ${palette.accentText} ${palette.accentBorder}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${palette.dotColor}`} />
      {code}
    </span>
  );
}

export function ProgressBar({ value = 0, barColor = 'bg-indigo-500', height = 'h-2' }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={`w-full ${height} bg-slate-100 rounded-full overflow-hidden`}>
      <div
        className={`${height} ${barColor} rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function ProgressRing({ value = 0, size = 76, strokeWidth = 7 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EEF2FF"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#6366F1"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <span className="absolute text-sm font-semibold text-slate-900 tabular-nums">
        {clamped}%
      </span>
    </div>
  );
}

export function TaskCheckbox({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-label={label || 'Toggle completion'}
      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all duration-150 cursor-pointer ${
        checked
          ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
          : 'bg-white border-slate-300 hover:border-indigo-400 text-transparent'
      }`}
    >
      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
    </button>
  );
}
