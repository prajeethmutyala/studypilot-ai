import {
  Battery,
  BatteryCharging,
  BatteryLow,
  Brain,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ENERGY_LEVELS, MOOD_OPTIONS } from '../../data/mockData';
import { useStudy } from '../../context/StudyContext';
import { Card } from '../common/UI';

const ENERGY_ICONS = {
  low: BatteryLow,
  medium: Battery,
  high: BatteryCharging,
};

export function EnergyCheckInCard({ compact = false }) {
  const navigate = useNavigate();
  const { energyCheckIn, updateEnergyCheckIn, metrics, showToast } = useStudy();
  const { energy, mood, updatedAt } = energyCheckIn;
  const recommendation = metrics.recommendation;

  const handleApplyRecommendation = () => {
    showToast(
      `Applied "${recommendation.actionLabel}" for ${energy} energy & ${mood} mood.`
    );
    navigate('/planner');
  };

  return (
    <Card className="relative overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-semibold text-slate-900">
              Adaptive Energy Check-In
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Last checked in: <span className="font-medium text-slate-700">{updatedAt}</span>
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Saved locally
        </span>
      </div>

      {/* Energy Level Selection */}
      <div className="space-y-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Current Energy Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {ENERGY_LEVELS.map((lvl) => {
              const Icon = ENERGY_ICONS[lvl.id];
              const isSelected = energy === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => updateEnergyCheckIn({ energy: lvl.id })}
                  className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-400 ring-2 ring-indigo-500/15'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isSelected ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    <span
                      className={`text-xs font-semibold ${
                        isSelected ? 'text-indigo-950' : 'text-slate-700'
                      }`}
                    >
                      {lvl.label}
                    </span>
                  </div>
                  {!compact && (
                    <span className="text-[11px] text-slate-500 mt-1 leading-tight">
                      {lvl.subtitle}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mood Selection */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Current Mood
          </label>
          <div className="flex flex-wrap gap-1.5">
            {MOOD_OPTIONS.map((m) => {
              const active = mood === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => updateEnergyCheckIn({ mood: m.id })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-150 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Adaptive Recommendation Box */}
        <div className="rounded-xl bg-gradient-to-br from-indigo-50/90 via-violet-50/50 to-white border border-indigo-100 p-4 transition-all duration-200">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-600 mb-1.5">
            <Brain className="w-3.5 h-3.5" />
            AI Adaptive Recommendation
          </div>
          <p className="text-sm font-semibold text-slate-900 leading-snug">
            {recommendation.headline}
          </p>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            {recommendation.strategy}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-indigo-100/80">
            <div className="flex items-center gap-2 text-xs text-slate-700">
              <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>{recommendation.sessionLength}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-700">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span className="truncate">{recommendation.focusArea}</span>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500">
              Cadence: {recommendation.cadence}
            </span>
            <button
              type="button"
              onClick={handleApplyRecommendation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
            >
              {recommendation.actionLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
