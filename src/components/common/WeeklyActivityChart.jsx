import { useState } from 'react';

export function WeeklyActivityChart({ data, height = 176, showTargetLine = true }) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const maxHours = Math.max(5, ...data.map((d) => Math.max(d.hours, d.target || 0)));

  return (
    <div className="w-full">
      <div className="relative flex items-end justify-between gap-2 sm:gap-3 pt-6" style={{ height }}>
        {showTargetLine && (
          <div
            className="absolute inset-x-0 border-t border-dashed border-indigo-200 pointer-events-none flex justify-end"
            style={{ bottom: `${(3.0 / maxHours) * (height - 44) + 24}px` }}
          >
            <span className="-mt-4 text-[10px] font-medium text-indigo-500 bg-white/90 px-1.5 rounded">
              3h goal
            </span>
          </div>
        )}

        {data.map((item) => {
          const barHeightPct = Math.round((item.hours / maxHours) * 100);
          const metTarget = item.hours >= (item.target || 3.0);
          const isHovered = hoveredDay === item.day;

          return (
            <div
              key={item.day}
              onMouseEnter={() => setHoveredDay(item.day)}
              onMouseLeave={() => setHoveredDay(null)}
              className="relative flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
            >
              {isHovered && (
                <div className="absolute -top-2 z-10 px-2 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium whitespace-nowrap shadow-md animate-fade-slide-up">
                  {item.hours}h · {item.sessions} sessions
                </div>
              )}

              <div className="w-full max-w-[36px] flex-1 flex items-end pb-1">
                <div
                  className={`w-full rounded-t-lg transition-all duration-300 ${
                    metTarget
                      ? 'bg-indigo-500 group-hover:bg-indigo-600'
                      : 'bg-indigo-200/80 group-hover:bg-indigo-300'
                  }`}
                  style={{ height: `${Math.max(10, barHeightPct)}%` }}
                />
              </div>

              <span className="mt-1.5 text-[11px] font-medium text-slate-500 group-hover:text-slate-900">
                {item.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
