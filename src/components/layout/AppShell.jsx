import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Bot,
  FileText,
  TrendingUp,
  Zap,
  Menu,
  X,
  Sparkles,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import { useStudy } from '../../context/StudyContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/planner', label: 'Study Planner', icon: CalendarDays },
  { to: '/tutor', label: 'AI Tutor', icon: Bot },
  { to: '/syllabus', label: 'My Syllabus', icon: FileText },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
];

export function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { energyCheckIn, streakDaysCount, metrics, toast } = useStudy();

  const energyLabel =
    energyCheckIn.energy.charAt(0).toUpperCase() + energyCheckIn.energy.slice(1);
  const moodLabel =
    energyCheckIn.mood.charAt(0).toUpperCase() + energyCheckIn.mood.slice(1);

  const SidebarContent = ({ onNavClick }) => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200/70">
        <button
          type="button"
          onClick={() => {
            navigate('/');
            onNavClick?.();
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-sm font-semibold tracking-tight text-slate-900">
              StudyPilot AI
            </span>
            <span className="block text-[10px] font-medium text-indigo-600 tracking-wide uppercase">
              Exam Co-Pilot
            </span>
          </div>
        </button>

        {onNavClick && (
          <button
            type="button"
            onClick={onNavClick}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <div className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavClick}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.18)]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    {item.label}
                  </span>
                  {item.to === '/planner' && (
                    <span className="text-[11px] font-mono text-slate-400">
                      {metrics.completedSessions}/{metrics.totalSessions}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Status Card */}
      <div className="p-3 border-t border-slate-200/70 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            navigate('/energy');
            onNavClick?.();
          }}
          className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-200/80 hover:border-indigo-200 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 group-hover:text-indigo-700">
              <Zap className="w-3.5 h-3.5 text-indigo-500" />
              Energy Check-In
            </span>
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
              {energyLabel}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Mood: <span className="text-slate-700 font-medium">{moodLabel}</span>
          </p>
        </button>

        <div className="flex items-center justify-between px-2.5 py-1.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            {streakDaysCount}-day streak
          </span>
          <span className="font-mono text-[11px] text-slate-400">Prototype</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAFAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200/80 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] bg-white h-full shadow-xl border-r border-slate-200 z-10">
            <SidebarContent onNavClick={() => setMobileMenuOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#FAFAFC]/85 backdrop-blur-md border-b border-slate-200/70 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
              <span>Finals Prep Mode</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-700 font-medium">
                {metrics.completedTasks} of {metrics.totalTasks} today’s tasks done
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/energy')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-slate-200/90 text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-all cursor-pointer shadow-2xs"
            >
              <Zap className="w-3.5 h-3.5 text-indigo-500" />
              <span>
                {energyLabel} · {moodLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/tutor')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer shadow-xs"
            >
              <Bot className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask AI Tutor</span>
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-fade-slide-up">
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-lg border border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
