import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  BookOpen,
  HelpCircle,
  FileSpreadsheet,
  RotateCcw,
  CheckCircle2,
  XCircle,
  User,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { Card } from '../components/common/UI';
import { generateTutorReply } from '../services/studyApi';

const SUGGESTED_PROMPTS = [
  {
    id: 'explain',
    label: 'Explain a topic',
    prompt: 'Explain a topic from this subject step-by-step with an intuitive example.',
    icon: BookOpen,
  },
  {
    id: 'summarize',
    label: 'Summarize a unit',
    prompt: 'Summarize a unit into high-yield exam formulas and common traps.',
    icon: FileSpreadsheet,
  },
  {
    id: 'quiz',
    label: 'Generate a quiz',
    prompt: 'Generate a quiz question to test my exam readiness.',
    icon: HelpCircle,
  },
];

function FormattedText({ content }) {
  const lines = content.split('\n');

  const renderInline = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={i} className="italic">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
  };

  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed text-slate-700">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-sm font-semibold text-slate-900 pt-1">
              {trimmed.replace('### ', '')}
            </h4>
          );
        }
        if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
              <span>{renderInline(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

export function AiTutorPage() {
  const {
    subjects,
    chatMessages,
    activeTutorSubject,
    setActiveTutorSubject,
    appendChatMessage,
    updateChatQuizSelection,
    resetChat,
  } = useStudy();

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  const sendPrompt = async (text) => {
    const clean = text.trim();
    if (!clean || isTyping) return;

    const userMsg = {
      id: `msg-${Date.now()}`,
      role: 'user',
      timestamp: new Date().toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      }),
      subjectTag: activeTutorSubject,
      content: clean,
    };

    appendChatMessage(userMsg);
    setInput('');
    setIsTyping(true);

    try {
      const reply = await generateTutorReply({
        prompt: clean,
        subjectCode: activeTutorSubject,
      });

      appendChatMessage({
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
        ...reply,
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <div className="h-[calc(100vh-7.5rem)] min-h-[560px] flex flex-col gap-4 animate-fade-slide-up">
      {/* Header & Subject Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              AI Tutor
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
              <Sparkles className="w-3 h-3" />
              Context: {activeTutorSubject}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Ask conceptual questions, condense syllabus units, or practice interactive quizzes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
            {subjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setActiveTutorSubject(sub.code)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  activeTutorSubject === sub.code
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {sub.code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetChat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Chat
          </button>
        </div>
      </div>

      {/* Chat Surface */}
      <Card padding="p-0" className="flex-1 flex flex-col overflow-hidden">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-gradient-to-b from-slate-50/40 to-white">
          {chatMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-2xl px-4 py-3 ${
                    isUser
                      ? 'bg-slate-900 text-white rounded-tr-sm'
                      : 'bg-white border border-slate-200/80 shadow-2xs rounded-tl-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <span
                      className={`text-[11px] font-semibold ${
                        isUser ? 'text-slate-300' : 'text-indigo-600'
                      }`}
                    >
                      {isUser ? 'You' : 'StudyPilot AI'} · {msg.subjectTag}
                    </span>
                    <span
                      className={`text-[10px] ${
                        isUser ? 'text-slate-400' : 'text-slate-400'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>

                  {isUser ? (
                    <p className="text-[13px] leading-relaxed text-slate-100">
                      {msg.content}
                    </p>
                  ) : (
                    <>
                      <FormattedText content={msg.content} />

                      {/* Interactive Quiz Block */}
                      {msg.quiz && (
                        <div className="mt-3 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-2.5">
                          <p className="text-xs font-semibold text-slate-900">
                            {msg.quiz.question}
                          </p>
                          <div className="space-y-1.5">
                            {msg.quiz.options.map((opt, idx) => {
                              const answered = msg.quiz.selectedOptionIndex !== undefined;
                              const isSelected = msg.quiz.selectedOptionIndex === idx;
                              const isCorrect = idx === msg.quiz.correctIndex;

                              let btnStyle =
                                'bg-white border-slate-200 text-slate-700 hover:border-indigo-300';
                              if (answered) {
                                if (isCorrect) {
                                  btnStyle =
                                    'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium';
                                } else if (isSelected) {
                                  btnStyle =
                                    'bg-rose-50 border-rose-300 text-rose-900';
                                } else {
                                  btnStyle = 'bg-white/60 border-slate-200 text-slate-400';
                                }
                              }

                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => updateChatQuizSelection(msg.id, idx)}
                                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 transition-all cursor-pointer ${btnStyle}`}
                                >
                                  <span>{opt}</span>
                                  {answered && isCorrect && (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                  )}
                                  {answered && isSelected && !isCorrect && (
                                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {msg.quiz.selectedOptionIndex !== undefined && (
                            <p className="text-[11px] text-slate-600 pt-1 leading-relaxed">
                              <span className="font-semibold text-slate-800">Explanation: </span>
                              {msg.quiz.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white border border-slate-200/80 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse-soft" />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse-soft"
                  style={{ animationDelay: '0.2s' }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse-soft"
                  style={{ animationDelay: '0.4s' }}
                />
                <span className="text-xs text-slate-400 ml-1">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested Prompts + Composer */}
        <div className="border-t border-slate-200/80 bg-white p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-slate-400 mr-1">
              Suggested:
            </span>
            {SUGGESTED_PROMPTS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => sendPrompt(item.prompt)}
                  disabled={isTyping}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask anything about ${activeTutorSubject}...`}
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
