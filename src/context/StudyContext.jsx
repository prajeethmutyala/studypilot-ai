import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_PLANNER_SESSIONS,
  INITIAL_SYLLABI,
  INITIAL_TODAY_TASKS,
  SUBJECTS,
  WEEKLY_STUDY_ACTIVITY,
  getAdaptiveRecommendation,
} from '../data/mockData';

const STORAGE_KEY = 'studypilot_ai_state_v1';

const DEFAULT_PERSISTED_STATE = {
  tasks: INITIAL_TODAY_TASKS,
  plannerSessions: INITIAL_PLANNER_SESSIONS,
  planVariant: 0,
  energyCheckIn: {
    energy: 'medium',
    mood: 'focused',
    updatedAt: 'Today, 9:30 AM',
    history: [
      { energy: 'high', mood: 'motivated', timestamp: 'Yesterday' },
      { energy: 'medium', mood: 'focused', timestamp: 'Today, 9:30 AM' },
    ],
  },
  syllabi: INITIAL_SYLLABI,
  chatMessages: INITIAL_CHAT_MESSAGES,
  activeTutorSubject: 'CS 301',
  streakDaysCount: 12,
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PERSISTED_STATE,
      ...parsed,
      energyCheckIn: {
        ...DEFAULT_PERSISTED_STATE.energyCheckIn,
        ...(parsed.energyCheckIn || {}),
      },
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

const StudyContext = createContext(null);

export function StudyProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  }, [state]);

  const showToast = (message, tone = 'indigo') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  };

  const toggleTask = (taskId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const addTask = ({ title, subjectCode, durationMin = 30, priority = 'Medium' }) => {
    const subject = SUBJECTS.find((s) => s.code === subjectCode) || SUBJECTS[0];
    const newTask = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      subjectId: subject.id,
      subjectCode: subject.code,
      durationMin: Number(durationMin) || 30,
      priority,
      type: 'Custom Focus',
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    showToast(`Added "${newTask.title}" to today's plan.`);
  };

  const togglePlannerSession = (sessionId) => {
    setState((prev) => ({
      ...prev,
      plannerSessions: prev.plannerSessions.map((s) =>
        s.id === sessionId ? { ...s, completed: !s.completed } : s
      ),
    }));
  };

  const addPlannerSession = (session) => {
    const subject = SUBJECTS.find((s) => s.code === session.subjectCode) || SUBJECTS[0];
    const newSession = {
      id: `ses-${Date.now()}`,
      day: session.day,
      time: session.time || '04:00 PM',
      subjectId: subject.id,
      subjectCode: subject.code,
      topic: session.topic.trim(),
      duration: `${session.durationMin} min`,
      durationMin: Number(session.durationMin) || 45,
      priority: session.priority || 'Medium',
      mode: session.mode || 'Deep Focus',
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      plannerSessions: [...prev.plannerSessions, newSession],
    }));
    showToast(`Scheduled ${subject.code} session on ${session.day}.`);
  };

  const replacePlannerSessions = (sessions, variant, summaryMsg) => {
    setState((prev) => ({
      ...prev,
      plannerSessions: sessions,
      planVariant: variant,
    }));
    if (summaryMsg) showToast(summaryMsg);
  };

  const updateEnergyCheckIn = ({ energy, mood }) => {
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    setState((prev) => {
      const nextEnergy = energy ?? prev.energyCheckIn.energy;
      const nextMood = mood ?? prev.energyCheckIn.mood;
      const entry = {
        energy: nextEnergy,
        mood: nextMood,
        timestamp: `Today, ${nowLabel}`,
      };
      return {
        ...prev,
        energyCheckIn: {
          energy: nextEnergy,
          mood: nextMood,
          updatedAt: entry.timestamp,
          history: [entry, ...(prev.energyCheckIn.history || [])].slice(0, 6),
        },
      };
    });
  };

  const addSyllabus = (analysis) => {
    setState((prev) => ({
      ...prev,
      syllabi: [analysis, ...prev.syllabi.filter((s) => s.fileName !== analysis.fileName)],
    }));
    showToast(`Analyzed ${analysis.fileName} (${analysis.units.length} units extracted).`);
  };

  const removeSyllabus = (syllabusId) => {
    setState((prev) => ({
      ...prev,
      syllabi: prev.syllabi.filter((s) => s.id !== syllabusId),
    }));
    showToast('Removed syllabus from library.');
  };

  const appendChatMessage = (message) => {
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, message],
    }));
  };

  const updateChatQuizSelection = (messageId, selectedOptionIndex) => {
    setState((prev) => ({
      ...prev,
      chatMessages: prev.chatMessages.map((m) =>
        m.id === messageId && m.quiz
          ? { ...m, quiz: { ...m.quiz, selectedOptionIndex } }
          : m
      ),
    }));
  };

  const resetChat = () => {
    setState((prev) => ({
      ...prev,
      chatMessages: INITIAL_CHAT_MESSAGES,
    }));
    showToast('Started a fresh AI Tutor session.');
  };

  const setActiveTutorSubject = (subjectCode) => {
    setState((prev) => ({ ...prev, activeTutorSubject: subjectCode }));
  };

  const metrics = useMemo(() => {
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter((t) => t.completed).length;
    const todayTotalMin = state.tasks.reduce((acc, t) => acc + t.durationMin, 0);
    const todayCompletedMin = state.tasks
      .filter((t) => t.completed)
      .reduce((acc, t) => acc + t.durationMin, 0);
    const dailyProgressPct =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const totalSessions = state.plannerSessions.length;
    const completedSessions = state.plannerSessions.filter((s) => s.completed).length;

    const combinedDone = completedTasks + completedSessions;
    const combinedTotal = totalTasks + totalSessions;
    const overallCompletionPct =
      combinedTotal > 0 ? Math.round((combinedDone / combinedTotal) * 100) : 0;

    const subjectBreakdown = SUBJECTS.map((sub) => {
      const subTasks = state.tasks.filter((t) => t.subjectId === sub.id);
      const subSessions = state.plannerSessions.filter((s) => s.subjectId === sub.id);
      const doneExtra =
        subTasks.filter((t) => t.completed).length +
        subSessions.filter((s) => s.completed).length;
      const totalExtra = subTasks.length + subSessions.length;
      const dynamicBoost = totalExtra > 0 ? Math.round((doneExtra / totalExtra) * 20) : 0;
      const progressPct = Math.min(100, Math.round(sub.baseProgress * 0.8 + dynamicBoost));

      return {
        ...sub,
        progressPct,
        pendingCount:
          subTasks.filter((t) => !t.completed).length +
          subSessions.filter((s) => !s.completed).length,
      };
    });

    const weeklyTotalHours = Number(
      WEEKLY_STUDY_ACTIVITY.reduce((sum, d) => sum + d.hours, 0).toFixed(1)
    );

    const recommendation = getAdaptiveRecommendation(
      state.energyCheckIn.energy,
      state.energyCheckIn.mood
    );

    return {
      totalTasks,
      completedTasks,
      todayTotalMin,
      todayCompletedMin,
      dailyProgressPct,
      totalSessions,
      completedSessions,
      overallCompletionPct,
      subjectBreakdown,
      weeklyTotalHours,
      recommendation,
    };
  }, [state.tasks, state.plannerSessions, state.energyCheckIn]);

  const value = {
    ...state,
    subjects: SUBJECTS,
    weeklyActivity: WEEKLY_STUDY_ACTIVITY,
    metrics,
    toast,
    showToast,
    toggleTask,
    addTask,
    togglePlannerSession,
    addPlannerSession,
    replacePlannerSessions,
    updateEnergyCheckIn,
    addSyllabus,
    removeSyllabus,
    appendChatMessage,
    updateChatQuizSelection,
    resetChat,
    setActiveTutorSubject,
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within a StudyProvider');
  return ctx;
}
