import { Flame, CheckCircle2, Clock, Award, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { STREAK_DAYS } from '../data/mockData';
import { useStudy } from '../context/StudyContext';
import { Card, ProgressBar, ProgressRing, SubjectBadge } from '../components/common/UI';
import { WeeklyActivityChart } from '../components/common/WeeklyActivityChart';

export function ProgressPage() {
  const navigate = useNavigate();
  const { subjects, weeklyActivity, streakDaysCount, metrics, setActiveTutorSubject } =
    useStudy();

  const subjectMap = Object.fromEntries(subjects.map((s) => [s.code, s]));

  return (
    <div className="space-y-6 animate-fade-slide-up">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Progress & Readiness
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Real-time completion across your tasks, weekly planner sessions, and syllabus mastery.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="flex items-center gap-4">
          <ProgressRing value={metrics.overallCompletionPct} size={68} strokeWidth={7} />
          <div>
            <span className="text-xs text-slate-500">Overall Completion</span>
            <p className="text-lg font-semibold text-slate-900 mt-0.5 tabular-nums">
              {metrics.overallCompletionPct}%
            </p>
            <span className="text-[11px] text-indigo-600 font-medium">
              {metrics.completedTasks + metrics.completedSessions} of{' '}
              {metrics.totalTasks + metrics.totalSessions} items
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Active Study Streak</span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-semibold text-slate-900 mt-2">
            {streakDaysCount} Days
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Personal best: 16 days · Keep today’s goal alive
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Weekly Study Time</span>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-semibold text-slate-900 mt-2 tabular-nums">
            {metrics.weeklyTotalHours} hrs
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            +1.4 hrs vs weekly target (21.0 hrs)
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Sessions Completed</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-semibold text-slate-900 mt-2 tabular-nums">
            {metrics.completedSessions}/{metrics.totalSessions}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {metrics.completedTasks} today’s tasks checked off
          </p>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Subject-wise Progress Bars */}
        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Subject-Wise Readiness
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Updates dynamically as you complete planner sessions & daily tasks.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-1">
            {metrics.subjectBreakdown.map((sub) => (
              <div
                key={sub.id}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/40 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <SubjectBadge code={sub.code} subjectMap={subjectMap} />
                    <span className="text-xs font-semibold text-slate-900 truncate">
                      {sub.name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-800 tabular-nums">
                    {sub.progressPct}%
                  </span>
                </div>

                <ProgressBar value={sub.progressPct} barColor={sub.barColor} height="h-2" />

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    Exam {sub.examDate} ({sub.daysRemaining}d left) · {sub.pendingCount} pending
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTutorSubject(sub.code);
                      navigate('/tutor');
                    }}
                    className="inline-flex items-center gap-0.5 text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer"
                  >
                    Review
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Weekly Study Time Chart + Streak Heatmap */}
        <div className="lg:col-span-6 space-y-5">
          <Card>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Weekly Study Time
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Daily hours logged compared to your 3h/day baseline goal
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700">
                Avg 3.2h / day
              </span>
            </div>

            <WeeklyActivityChart data={weeklyActivity} height={195} />
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  14-Day Consistency Streak
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Consistent daily sessions beat last-minute cramming
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
                On track
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {STREAK_DAYS.map((day) => (
                <div
                  key={day.label}
                  title={`${day.label}: ${day.hours}h`}
                  className={`rounded-xl p-2 text-center border transition-all ${
                    day.hours >= 3.5
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : day.active
                      ? 'bg-indigo-100 border-indigo-200 text-indigo-900'
                      : 'bg-slate-100 border-slate-200 text-slate-400'
                  }`}
                >
                  <span className="block text-[10px] font-medium opacity-80">
                    {day.label}
                  </span>
                  <span className="block text-xs font-semibold mt-0.5 tabular-nums">
                    {day.hours}h
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
