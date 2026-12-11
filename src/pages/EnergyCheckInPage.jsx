import { History, Zap } from 'lucide-react';
import { EnergyCheckInCard } from '../components/energy/EnergyCheckInCard';
import { Card } from '../components/common/UI';
import { useStudy } from '../context/StudyContext';

export function EnergyCheckInPage() {
  const { energyCheckIn } = useStudy();

  return (
    <div className="space-y-6 animate-fade-slide-up max-w-4xl">
      <div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600">
            <Zap className="w-4 h-4" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Energy Check-In
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-1.5">
          Match your study intensity and session length to how you feel right now.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <EnergyCheckInCard />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-900">Recent Check-Ins</h2>
            </div>

            <div className="space-y-2.5">
              {(energyCheckIn.history || []).map((item, idx) => (
                <div
                  key={`${item.timestamp}-${idx}`}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800 capitalize">
                      {item.energy} Energy
                    </span>
                    <span className="text-slate-400 mx-1.5">·</span>
                    <span className="text-slate-600 capitalize">{item.mood}</span>
                  </div>
                  <span className="text-[11px] text-slate-400">{item.timestamp}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
