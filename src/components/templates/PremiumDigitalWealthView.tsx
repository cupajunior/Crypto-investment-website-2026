import React from 'react';
import { InvestmentPlan, MarketCoin } from '../../types';
import { ProfitCalculator } from '../common/ProfitCalculator';
import { Crown, ShieldCheck, ArrowRight, Award, Lock, Sparkles, Gem, Landmark } from 'lucide-react';

interface TemplateProps {
  cms: any;
  plans: InvestmentPlan[];
  coins: MarketCoin[];
  testimonials: any[];
  faqs: any[];
  onNavigate: (page: string) => void;
  onSelectPlan: (planId: string, amount: number) => void;
}

export const PremiumDigitalWealthView: React.FC<TemplateProps> = ({
  cms,
  plans,
  coins,
  testimonials,
  faqs,
  onNavigate,
  onSelectPlan
}) => {
  return (
    <div className="space-y-24 pb-16 bg-[#090A0F] text-gray-200">
      
      {/* Luxury Hero */}
      <section className="relative pt-16 pb-24 overflow-hidden border-b border-amber-600/20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs tracking-widest uppercase">
                <Crown className="w-4 h-4 text-amber-400" /> Sovereign Digital Wealth Management
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif text-white tracking-tight leading-[1.1]">
                {cms?.heroTitle || 'Bespoke Digital Asset Treasury Management'}
              </h1>

              <p className="text-gray-300 text-base leading-relaxed max-w-2xl font-light">
                {cms?.heroSubtitle || 'Discreet, high-yield digital asset allocations crafted for high-net-worth investors seeking capital preservation and algorithmic compounding.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => onNavigate('register')}
                  className="px-8 py-4 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-black font-extrabold text-sm rounded-xl shadow-[0_0_25px_rgba(245,158,11,0.3)] transition-all flex items-center gap-2"
                >
                  Initiate Private Account <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onNavigate('plans')}
                  className="px-8 py-4 bg-white/[0.03] border border-amber-500/30 text-amber-300 font-bold text-sm rounded-xl hover:bg-amber-500/10 transition-all"
                >
                  Explore Private Vaults
                </button>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 text-xs text-gray-400">
                <div>
                  <span className="block text-2xl font-serif font-bold text-amber-400">$1.2B+</span>
                  <span className="text-[10px] uppercase tracking-wider">Treasury Custody</span>
                </div>
                <div>
                  <span className="block text-2xl font-serif font-bold text-white">1:1</span>
                  <span className="text-[10px] uppercase tracking-wider">Reserve Backed</span>
                </div>
                <div>
                  <span className="block text-2xl font-serif font-bold text-emerald-400">0%</span>
                  <span className="text-[10px] uppercase tracking-wider">Custodial Drift</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ProfitCalculator plans={plans} onSelectPlan={onSelectPlan} />
            </div>

          </div>
        </div>
      </section>

      {/* Private Portfolio Plans */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs text-amber-400 uppercase tracking-widest font-mono">Bespoke Strategies</span>
          <h2 className="text-3xl font-serif text-white tracking-tight mt-1">Private Wealth Compound Vaults</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`p-6 rounded-2xl border transition-all flex flex-col justify-between ${
                plan.isFeatured
                  ? 'bg-gradient-to-b from-[#1C1810] to-[#090A0F] border-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.2)]'
                  : 'bg-[#11131C]/90 border-white/10 hover:border-amber-500/30'
              }`}
            >
              <div>
                <h3 className="text-xl font-serif font-bold text-white">{plan.name}</h3>
                <p className="text-xs text-gray-400 mt-1 min-h-[36px] font-light">{plan.description}</p>

                <div className="my-6 p-4 bg-black/60 rounded-xl border border-amber-500/20 text-center">
                  <span className="text-3xl font-serif font-bold text-amber-300">{plan.dailyReturnPercent}%</span>
                  <span className="text-[10px] text-gray-400 block uppercase tracking-wider mt-1">Daily Yield Payout</span>
                </div>

                <div className="space-y-2 text-xs text-gray-300 mb-6 font-mono">
                  <div className="flex justify-between border-b border-white/5 pb-1">
                    <span className="text-gray-500">Term:</span>
                    <span>{plan.durationDays} Days</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-1">
                    <span className="text-gray-500">Minimum:</span>
                    <span className="text-amber-400">${plan.minAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-1">
                    <span className="text-gray-500">Maximum:</span>
                    <span>${plan.maxAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectPlan(plan.id, plan.minAmount)}
                className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-black font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
              >
                Access Vault <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
