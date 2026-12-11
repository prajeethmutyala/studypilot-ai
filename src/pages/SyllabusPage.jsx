import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  Trash2,
  ArrowRight,
  Bot,
  Loader2,
  BookMarked,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { Card, PriorityBadge } from '../components/common/UI';
import { analyzeSyllabusFile, regenerateStudyPlan } from '../services/studyApi';

export function SyllabusPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const {
    syllabi,
    addSyllabus,
    removeSyllabus,
    energyCheckIn,
    planVariant,
    replacePlannerSessions,
    setActiveTutorSubject,
    showToast,
  } = useStudy();

  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzingFileName, setAnalyzingFileName] = useState('');
  const [selectedId, setSelectedId] = useState(syllabi[0]?.id || null);

  const activeSyllabus =
    syllabi.find((s) => s.id === selectedId) || syllabi[0] || null;

  const processFile = async (fileOrName) => {
    const fileName = typeof fileOrName === 'string' ? fileOrName : fileOrName.name;
    if (!fileName.toLowerCase().endsWith('.pdf')) {
      showToast('Please upload a .pdf syllabus file.');
      return;
    }

    setAnalyzingFileName(fileName);
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeSyllabusFile(fileOrName);
      addSyllabus(analysis);
      setSelectedId(analysis.id);
    } finally {
      setIsAnalyzing(false);
      setAnalyzingFileName('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handleGenerateFromSyllabus = async () => {
    const result = await regenerateStudyPlan({
      energyLevel: energyCheckIn.energy,
      mood: energyCheckIn.mood,
      currentVariant: planVariant,
    });
    replacePlannerSessions(
      result.sessions,
      result.variant,
      `Generated plan using ${activeSyllabus?.courseCode || 'syllabus'} priorities.`
    );
    navigate('/planner');
  };

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            My Syllabus
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Upload a course PDF to extract exam weights, unit breakdowns, and high-yield topics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => processFile('MATH240_Linear_Algebra_Syllabus.pdf')}
          disabled={isAnalyzing}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium transition-colors cursor-pointer self-start"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Load Sample PDF (MATH 240)
        </button>
      </div>

      {/* Drag & Drop Upload Zone */}
      <Card padding="p-0" className="overflow-hidden">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !isAnalyzing && fileInputRef.current?.click()}
          className={`p-8 sm:p-10 border-2 border-dashed rounded-2xl text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/70'
              : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          {isAnalyzing ? (
            <div className="max-w-sm mx-auto space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Analyzing {analyzingFileName}...
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Extracting exam schedule, topic hierarchy & prep hour estimates
                </p>
              </div>
            </div>
          ) : (
            <div className="max-w-md mx-auto space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Drag and drop your syllabus PDF here
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  or <span className="text-indigo-600 font-medium underline">browse files</span> from your computer (.PDF)
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Uploaded Files List & Analysis Results */}
      {syllabi.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Uploaded Syllabi List */}
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Uploaded Syllabi ({syllabi.length})
            </h2>

            {syllabi.map((item) => {
              const isSelected = activeSyllabus?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/50 border-indigo-300 shadow-2xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {item.fileName}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.courseCode} · {item.fileSize} · {item.uploadedAt}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSyllabus(item.id);
                      }}
                      aria-label={`Delete ${item.fileName}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Syllabus Analysis Results */}
          {activeSyllabus && (
            <div className="lg:col-span-8 space-y-4">
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Parsed ({activeSyllabus.confidence}% confidence)
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {activeSyllabus.fileName}
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900 mt-2">
                      {activeSyllabus.courseCode}: {activeSyllabus.courseTitle}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Next Exam: <span className="font-medium text-slate-700">{activeSyllabus.examDate}</span> · Estimated prep needed:{' '}
                      <span className="font-medium text-indigo-600">{activeSyllabus.estimatedHours} hrs</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTutorSubject(activeSyllabus.courseCode);
                        navigate('/tutor');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5 text-indigo-600" />
                      Quiz on Syllabus
                    </button>
                    <button
                      type="button"
                      onClick={handleGenerateFromSyllabus}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer"
                    >
                      Generate Study Plan
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Extracted Units */}
                <div className="mt-4 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Extracted Units & Exam Weightings
                  </h3>

                  {activeSyllabus.units.map((unit) => (
                    <div
                      key={unit.id}
                      className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <BookMarked className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="text-sm font-semibold text-slate-900">
                            {unit.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono font-medium text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                            Weight {unit.weight}
                          </span>
                          <PriorityBadge priority={unit.difficulty} />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {unit.topics.map((topic) => (
                          <span
                            key={topic}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 text-[11px] text-slate-700"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* AI Strategy Insights */}
                <div className="mt-4 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-700 mb-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Syllabus Analysis Insights
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {activeSyllabus.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
