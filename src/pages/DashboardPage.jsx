import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  Upload,
  Sparkles,
  Plus,
  ArrowUpRight,
  Bot,
  Clock,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import {
  Card,
  PriorityBadge,
  ProgressBar,
  ProgressRing,
  SubjectBadge,
  TaskCheckbox,
} from '../components/common/UI';
import { WeeklyActivityChart } from '../components/common/WeeklyActivityChart';
import { EnergyCheckInCard } from '../components/energy/EnergyCheckInCard';
import { regenerateStudyPlan } from '../services/studyApi';

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    subjects,
    tasks,
    weeklyActivity,
    metrics,
    toggleTask,
    addTask,
    energyCheckIn,
    planVariant,
    replacePlannerSessions,
    setActiveTutorSubject,
  } = useStudy();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('CS 301');
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  const subjectMap = Object.fromEntries(subjects.map((s) => [s.code, s]));

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      title: newTaskTitle,
      subjectCode: newTaskSubject,
      durationMin: 30,
      priority: 'Medium',
    });
    setNewTaskTitle('');
  };

  const handleQuickGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const result = await regenerateStudyPlan({
        energyLevel: energyCheckIn.energy,
        mood: energyCheckIn.mood,
        currentVariant: planVariant,
      });
      replacePlannerSessions(result.sessions, result.variant, result.summary);
      navigate('/planner');
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleAskTutorForTask = (subjectCode) => {
    setActiveTutorSubject(subjectCode);
    navigate('/tutor');
  };

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Greeting & Quick Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Ready to ace your exams?
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Your next exam is <span className="font-medium text-slate-700">CS 301 Midterm II</span> in{' '}
            <span className="font-medium text-indigo-600">5 days</span>. Keep your momentum steady.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/syllabus')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-all cursor-pointer shadow-2xs"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            Upload Syllabus
          </button>

          <button
            type="button"
            onClick={handleQuickGeneratePlan}
            disabled={isGeneratingPlan}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white text-xs font-medium transition-all cursor-pointer shadow-xs"
          >
            {isGeneratingPlan ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {isGeneratingPlan ? 'Generating Plan...' : 'Generate Study Plan'}
          </button>
        </div>
      </div>

      {/* Upcoming Exams Strip */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Upcoming Exams & Countdown
          </h2>
          <button
            type="button"
            onClick={() => navigate('/progress')}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 cursor-pointer"
          >
            View readiness
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {metrics.subjectBreakdown.map((exam) => (
            <Card key={exam.id} padding="p-4" hover className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <SubjectBadge code={exam.code} subjectMap={subjectMap} />
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      exam.daysRemaining <= 6
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <CalendarClock className="w-3 h-3" />
                    {exam.daysRemaining}d left
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                  {exam.examTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {exam.examDate} · Weight {exam.weight}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="text-slate-500">Readiness</span>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    {exam.progressPct}%
                  </span>
                </div>
                <ProgressBar value={exam.progressPct} barColor={exam.barColor} height="h-1.5" />
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Main Grid: Daily Progress + Today's Tasks + Weekly Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (7 cols): Today's Tasks & Daily Progress */}
        <div className="lg:col-span-7 space-y-5">
          {/* Daily Study Progress Indicator */}
          <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-white via-white to-indigo-50/40">
            <div className="flex items-center gap-4">
              <ProgressRing value={metrics.dailyProgressPct} size={74} strokeWidth={7} />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Daily Study Progress
                  </h2>
                  {metrics.dailyProgressPct === 100 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                      <CheckCircle2 className="w-3 h-3" />
                      All done
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  <span className="font-semibold text-slate-800">
                    {metrics.completedTasks} of {metrics.totalTasks}
                  </span>{' '}
                  tasks completed ·{' '}
                  <span className="font-semibold text-indigo-600">
                    {metrics.todayCompletedMin} / {metrics.todayTotalMin} min
                  </span>{' '}
                  focused today
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/planner')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
            >
              Open Weekly Planner
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </Card>

          {/* Today's Study Tasks */}
          <Card>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Today’s Study Tasks</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Check off tasks as you finish—progress syncs automatically.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
                {metrics.completedTasks}/{metrics.totalTasks}
              </span>
            </div>

            {/* Quick Add Task Form */}
            <form onSubmit={handleAddTask} className="flex flex-wrap sm:flex-nowrap gap-2 mb-4">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a quick study task (e.g., Review BFS edge cases)..."
                className="flex-1 min-w-[180px] px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
              />
              <select
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value)}
                aria-label="Task subject"
                className="px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-indigo-400"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.code}>
                    {s.code}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </form>

            {/* Task List */}
            <div className="divide-y divide-slate-100">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="pt-0.5">
                      <TaskCheckbox
                        checked={task.completed}
                        onChange={() => toggleTask(task.id)}
                        label={`Mark ${task.title} complete`}
                      />
                    </div>
                    <div className="min-w-0">
                      <p
                        onClick={() => toggleTask(task.id)}
                        className={`text-sm font-medium leading-snug cursor-pointer transition-colors ${
                          task.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-800 hover:text-indigo-700'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <SubjectBadge code={task.subjectCode} subjectMap={subjectMap} />
                        <PriorityBadge priority={task.priority} />
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {task.durationMin} min
                        </span>
                        <span className="text-[11px] text-slate-400">· {task.type}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAskTutorForTask(task.subjectCode)}
                    title="Ask AI Tutor about this subject"
                    className="opacity-75 sm:opacity-0 sm:group-hover:opacity-100 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-indigo-600 bg-indigo-50/80 hover:bg-indigo-100 transition-all cursor-pointer shrink-0"
                  >
                    <Bot className="w-3 h-3" />
                    Tutor
                  </button>
                </div>
              ))}
            </div>
          </Card>

          {/* Weekly Study Activity Chart */}
          <Card>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Weekly Study Activity
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  <span className="font-semibold text-slate-800">
                    {metrics.weeklyTotalHours} hours
                  </span>{' '}
                  logged across 7 days
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/progress')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 cursor-pointer"
              >
                Full analytics
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <WeeklyActivityChart data={weeklyActivity} height={172} />
          </Card>
        </div>

        {/* Right Column (5 cols): Energy Check-In + Quick AI Tutor Card */}
        <div className="lg:col-span-5 space-y-5">
          <EnergyCheckInCard />

          <Card className="bg-slate-900 text-white border-slate-800">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-300 uppercase tracking-wider">
                  <Bot className="w-3.5 h-3.5" />
                  AI Tutor Ready
                </span>
                <h3 className="text-base font-semibold mt-1.5">
                  Stuck on a proof or concept?
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Get instant step-by-step explanations, unit summaries, or practice quizzes
                  tailored to your uploaded syllabi.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/tutor')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Open AI Tutor
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/syllabus')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
              >
                Manage Syllabi
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
