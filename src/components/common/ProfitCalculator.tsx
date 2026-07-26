import React, { useState } from 'react';
import { InvestmentPlan } from '../../types';
import { Calculator, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface ProfitCalculatorProps {
  plans: InvestmentPlan[];
  onSelectPlan?: (planId: string, amount: number) => void;
}

export const ProfitCalculator: React.FC<ProfitCalculatorProps> = ({ plans, onSelectPlan }) => {
  const activePlans = plans.filter(p => p.status === 'active');
  const [selectedPlanId, setSelectedPlanId] = useState<string>(activePlans[0]?.id || '');
  const selectedPlan = activePlans.find(p => p.id === selectedPlanId) || activePlans[0];

  const minAmt = selectedPlan?.minAmount || 100;
  const maxAmt = selectedPlan?.maxAmount || 50000;
  const [amount, setAmount] = useState<number>(minAmt > 5000 ? minAmt : 5000);

  const dailyReturnPercent = selectedPlan?.dailyReturnPercent || 2.0;
  const durationDays = selectedPlan?.durationDays || 30;

  const dailyProfit = Number((amount * (dailyReturnPercent / 100)).toFixed(2));
  const totalProfit = Number((dailyProfit * durationDays).toFixed(2));
  const totalReturn = Number((amount + totalProfit).toFixed(2));

  return (
    <div className="bg-[#0B132B]/90 border border-amber-500/20 rounded-2xl p-6 md:p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-md">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
          <Calculator className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white tracking-wide">Interactive Yield Calculator</h3>
          <p className="text-xs text-gray-400">Estimate your algorithmic compound return parameters</p>
        </div>
      </div>

      {/* Plan Selector Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-6">
        {activePlans.map(plan => (
          <button
            key={plan.id}
            onClick={() => {
              setSelectedPlanId(plan.id);
              setAmount(plan.minAmount);
            }}
            className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all text-left flex flex-col gap-1 ${
              selectedPlanId === plan.id
                ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                : 'bg-white/[0.03] border-white/10 text-gray-400 hover:border-white/20 hover:text-white'
            }`}
          >
            <span className="font-bold truncate">{plan.name}</span>
            <span className="text-[10px] text-amber-400">{plan.dailyReturnPercent}% / Day • {plan.durationDays} Days</span>
          </button>
        ))}
      </div>

      {/* Investment Amount Slider */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">Investment Capital</label>
          <div className="flex items-center bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 font-mono text-amber-400 font-bold text-sm">
            <span>$</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="bg-transparent border-none text-right outline-none w-28 text-amber-400 font-mono"
              min={minAmt}
              max={maxAmt}
            />
            <span className="text-xs text-gray-400 ml-1">USD</span>
          </div>
        </div>

        <input
          type="range"
          min={minAmt}
          max={maxAmt}
          step={50}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
        />
        <div className="flex justify-between text-[11px] font-mono text-gray-500 mt-1">
          <span>Min: ${minAmt.toLocaleString()}</span>
          <span>Max: ${maxAmt.toLocaleString()}</span>
        </div>
      </div>

      {/* Calculation Output Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-black/40 border border-white/10 rounded-xl mb-6">
        <div>
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Daily Yield</span>
          <p className="text-lg font-extrabold font-mono text-emerald-400 mt-0.5">${dailyProfit.toLocaleString()} USD</p>
          <span className="text-[10px] text-gray-500">+{dailyReturnPercent}% per day</span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Total Profit</span>
          <p className="text-lg font-extrabold font-mono text-cyan-400 mt-0.5">${totalProfit.toLocaleString()} USD</p>
          <span className="text-[10px] text-gray-500">Over {durationDays} days</span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Total Payout</span>
          <p className="text-lg font-extrabold font-mono text-amber-400 mt-0.5">${totalReturn.toLocaleString()} USD</p>
          <span className="text-[10px] text-gray-500">Capital Back: Yes</span>
        </div>
      </div>

      {/* Feature Badges & Action */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-amber-400" /> Capital Protected</span>
          <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-blue-400" /> Daily Auto-Payouts</span>
        </div>
        {onSelectPlan && (
          <button
            onClick={() => onSelectPlan(selectedPlan.id, amount)}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-sm rounded-xl transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] flex items-center justify-center gap-2"
          >
            Start Strategy <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
