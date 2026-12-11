import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RefreshCw,
  Plus,
  Clock,
  Sparkles,
  Bot,
  X,
  CalendarDays,
  CheckCircle2,
} from 'lucide-react';
import { WEEK_DAYS } from '../data/mockData';
import { useStudy } from '../context/StudyContext';
import {
  Card,
  PriorityBadge,
  SubjectBadge,
  TaskCheckbox,
} from '../components/common/UI';
import { regenerateStudyPlan } from '../services/studyApi';

export function StudyPlannerPage() {
  const navigate = useNavigate();
  const {
    subjects,
    plannerSessions,
    planVariant,
    energyCheckIn,
    togglePlannerSession,
    addPlannerSession,
    replacePlannerSessions,
    setActiveTutorSubject,
    metrics,
  } = useStudy();

  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('ALL');
  const [selectedMobileDay, setSelectedMobileDay] = useState('Thu');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSession, setNewSession] = useState({
    day: 'Thu',
    time: '05:00 PM',
    subjectCode: 'CS 301',
    topic: '',
    durationMin: 45,
    priority: 'High',
    mode: 'Deep Focus',
  });

  const subjectMap = Object.fromEntries(subjects.map((s) => [s.code, s]));

  const filteredSessions =
    selectedSubjectFilter === 'ALL'
      ? plannerSessions
      : plannerSessions.filter((s) => s.subjectCode === selectedSubjectFilter);

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const result = await regenerateStudyPlan({
        energyLevel: energyCheckIn.energy,
        mood: energyCheckIn.mood,
        currentVariant: planVariant,
      });
      replacePlannerSessions(result.sessions, result.variant, result.summary);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleCreateSession = (e) => {
    e.preventDefault();
    if (!newSession.topic.trim()) return;
    addPlannerSession(newSession);
    setNewSession((prev) => ({ ...prev, topic: '' }));
    setShowAddModal(false);
  };

  const renderSessionCard = (session) => (
    <div
      key={session.id}
      className={`p-3 rounded-xl border transition-all duration-150 group ${
        session.completed
          ? 'bg-slate-50/70 border-slate-200/70 opacity-75'
          : 'bg-white border-slate-200/90 hover:border-indigo-300 hover:shadow-xs'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <SubjectBadge code={session.subjectCode} subjectMap={subjectMap} />
        <TaskCheckbox
          checked={session.completed}
          onChange={() => togglePlannerSession(session.id)}
          label={`Mark ${session.topic} complete`}
        />
      </div>

      <p
        onClick={() => togglePlannerSession(session.id)}
        className={`mt-2 text-xs font-semibold leading-snug cursor-pointer ${
          session.completed ? 'line-through text-slate-400' : 'text-slate-900'
        }`}
      >
        {session.topic}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={session.priority} />
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
          <Clock className="w-3 h-3 text-slate-400" />
          {session.duration}
        </span>
      </div>

      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span>
          {session.time} · {session.mode}
        </span>
        <button
          type="button"
          onClick={() => {
            setActiveTutorSubject(session.subjectCode);
            navigate('/tutor');
          }}
          className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer opacity-85 group-hover:opacity-100"
        >
          <Bot className="w-3 h-3" />
          Tutor
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-slide-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Study Planner
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
              <Sparkles className="w-3 h-3" />
              Energy-aware ({energyCheckIn.energy})
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Weekly schedule ·{' '}
            <span className="font-semibold text-slate-700">
              {metrics.completedSessions} of {metrics.totalSessions}
            </span>{' '}
            sessions completed this week
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-all cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Session
          </button>

          <button
            type="button"
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white text-xs font-medium transition-all cursor-pointer shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
            {isRegenerating ? 'Optimizing Plan...' : 'Regenerate Plan'}
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card padding="p-3.5" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSubjectFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedSubjectFilter === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            All Subjects
          </button>
          {subjects.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSelectedSubjectFilter(sub.code)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedSubjectFilter === sub.code
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {sub.code}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>Click any checkbox to mark completed</span>
        </div>
      </Card>

      {/* Mobile Day Picker */}
      <div className="flex lg:hidden gap-1.5 overflow-x-auto pb-1">
        {WEEK_DAYS.map((day) => {
          const count = filteredSessions.filter((s) => s.day === day).length;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedMobileDay(day)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium shrink-0 border transition-colors cursor-pointer ${
                selectedMobileDay === day
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {day} ({count})
            </button>
          );
        })}
      </div>

      {/* Mobile Single-Day View */}
      <div className="lg:hidden space-y-3">
        {filteredSessions.filter((s) => s.day === selectedMobileDay).length === 0 ? (
          <Card className="text-center py-8">
            <CalendarDays className="w-6 h-6 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500">
              No sessions scheduled for {selectedMobileDay}.
            </p>
          </Card>
        ) : (
          filteredSessions
            .filter((s) => s.day === selectedMobileDay)
            .map(renderSessionCard)
        )}
      </div>

      {/* Desktop 7-Day Weekly Calendar Grid */}
      <div className="hidden lg:grid grid-cols-7 gap-3 items-start">
        {WEEK_DAYS.map((day) => {
          const daySessions = filteredSessions.filter((s) => s.day === day);
          const totalMin = daySessions.reduce((acc, s) => acc + s.durationMin, 0);
          const isToday = day === 'Thu';

          return (
            <div
              key={day}
              className={`rounded-2xl border p-2.5 min-h-[360px] flex flex-col gap-2.5 transition-colors ${
                isToday
                  ? 'bg-indigo-50/35 border-indigo-200/80'
                  : 'bg-slate-50/60 border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between px-1 pt-0.5 pb-1.5 border-b border-slate-200/70">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-900">{day}</span>
                  {isToday && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-600 text-white">
                      Today
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {totalMin}m
                </span>
              </div>

              {daySessions.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center px-2 py-8">
                  <span className="text-[11px] text-slate-400">Rest / Light review</span>
                </div>
              ) : (
                <div className="space-y-2.5">{daySessions.map(renderSessionCard)}</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Session Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-5 animate-fade-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Schedule Study Session
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Topic / Focus
                </label>
                <input
                  type="text"
                  required
                  value={newSession.topic}
                  onChange={(e) =>
                    setNewSession((prev) => ({ ...prev, topic: e.target.value }))
                  }
                  placeholder="e.g. Bellman-Ford Negative Cycle Detection"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Subject
                  </label>
                  <select
                    value={newSession.subjectCode}
                    onChange={(e) =>
                      setNewSession((prev) => ({ ...prev, subjectCode: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.code}>
                        {s.code}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Day
                  </label>
                  <select
                    value={newSession.day}
                    onChange={(e) =>
                      setNewSession((prev) => ({ ...prev, day: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    {WEEK_DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={180}
                    step={5}
                    value={newSession.durationMin}
                    onChange={(e) =>
                      setNewSession((prev) => ({
                        ...prev,
                        durationMin: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={newSession.priority}
                    onChange={(e) =>
                      setNewSession((prev) => ({ ...prev, priority: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    value={newSession.time}
                    onChange={(e) =>
                      setNewSession((prev) => ({ ...prev, time: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  Add to Planner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
