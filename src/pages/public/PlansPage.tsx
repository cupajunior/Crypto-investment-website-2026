import React from 'react';
import { useApp } from '../../context/AppContext';
import { ProfitCalculator } from '../../components/common/ProfitCalculator';
import { ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface PlansPageProps {
  onSelectPlan: (planId: string, amount: number) => void;
}

export const PlansPage: React.FC<PlansPageProps> = ({ onSelectPlan }) => {
  const { plans } = useApp();

  return (
    <div className="min-h-screen bg-[#070B14] text-white py-16 px-4 sm:px-6 lg:px-8 space-y-16">
      <div className="max-w-7xl mx-auto space-y-12">
        
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-amber-400 font-bold text-xs uppercase tracking-widest font-mono">Algorithmic Strategies</span>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">Crypto Investment Plans</h1>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
            Select an automated quantitative yield strategy matched to your portfolio goals. All contracts feature daily compound options and guaranteed capital returns at maturity.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`p-6 rounded-2xl border transition-all flex flex-col justify-between ${
                plan.isFeatured
                  ? 'bg-gradient-to-b from-[#1E293B] to-[#0F172A] border-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.25)]'
                  : 'bg-[#0B132B]/80 border-white/10 hover:border-white/20'
              }`}
            >
              <div>
                <h3 className="text-xl font-black text-white">{plan.name}</h3>
                <p className="text-xs text-gray-400 mt-1 min-h-[36px]">{plan.description}</p>

                <div className="my-6 p-4 bg-black/40 rounded-xl border border-white/5 text-center">
                  <span className="text-3xl font-black text-amber-400 font-mono">{plan.dailyReturnPercent}%</span>
                  <span className="text-xs font-bold text-gray-300 block uppercase tracking-wider mt-0.5">Daily Return</span>
                </div>

                <ul className="space-y-3 text-xs text-gray-300 mb-6 font-mono">
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-gray-400">Duration:</span>
                    <span className="font-bold text-white">{plan.durationDays} Days</span>
                  </li>
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-gray-400">Min Capital:</span>
                    <span className="font-bold text-emerald-400">${plan.minAmount.toLocaleString()}</span>
                  </li>
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-gray-400">Max Capital:</span>
                    <span className="font-bold text-white">${plan.maxAmount.toLocaleString()}</span>
                  </li>
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-gray-400">Capital Return:</span>
                    <span className="font-bold text-amber-400">100% Back</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onSelectPlan(plan.id, plan.minAmount)}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
              >
                Select Plan <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Interactive Calculator */}
        <div className="max-w-4xl mx-auto pt-8">
          <ProfitCalculator plans={plans} onSelectPlan={onSelectPlan} />
        </div>

      </div>
    </div>
  );
};
