import React from 'react';
import { InvestmentPlan, MarketCoin } from '../../types';
import { ProfitCalculator } from '../common/ProfitCalculator';
import { Cpu, Terminal, Zap, Shield, ArrowUpRight, Activity, Database, Lock, CheckCircle } from 'lucide-react';

interface TemplateProps {
  cms: any;
  plans: InvestmentPlan[];
  coins: MarketCoin[];
  testimonials: any[];
  faqs: any[];
  onNavigate: (page: string) => void;
  onSelectPlan: (planId: string, amount: number) => void;
}

export const Web3TechnologyView: React.FC<TemplateProps> = ({
  cms,
  plans,
  coins,
  testimonials,
  faqs,
  onNavigate,
  onSelectPlan
}) => {
  return (
    <div className="space-y-24 pb-16 bg-[#030712] text-white">
      
      {/* Web3 Hero */}
      <section className="relative pt-12 pb-20 overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-[#030712] to-[#030712]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono uppercase tracking-wider">
                <Cpu className="w-4 h-4 text-cyan-400" /> Web3 Quantum Yield Protocol v4.2
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white font-mono tracking-tight leading-tight">
                {cms?.heroTitle || 'Algorithmic Web3 Yield Infrastructure'}
              </h1>

              <p className="text-gray-300 text-base leading-relaxed max-w-2xl font-sans">
                {cms?.heroSubtitle || 'Smart contract powered cross-chain arbitrage, automated compounding nodes, and non-custodial cryptographic verification.'}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => onNavigate('register')}
                  className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold text-sm rounded-xl shadow-[0_0_25px_rgba(6,182,212,0.4)] transition-all flex items-center gap-2 font-mono"
                >
                  Deploy Capital <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onNavigate('plans')}
                  className="px-8 py-4 bg-white/5 border border-cyan-500/30 hover:bg-cyan-500/10 text-cyan-300 font-mono text-sm rounded-xl transition-all"
                >
                  View Yield Nodes
                </button>
              </div>

              <div className="flex items-center gap-6 pt-4 text-xs font-mono text-gray-400 border-t border-white/10">
                <div className="flex items-center gap-2"><Activity className="w-4 h-4 text-cyan-400" /> Block Confirmations: Realtime</div>
                <div className="flex items-center gap-2"><Database className="w-4 h-4 text-emerald-400" /> Multi-Chain Vaults</div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ProfitCalculator plans={plans} onSelectPlan={onSelectPlan} />
            </div>

          </div>
        </div>
      </section>

      {/* Crypto Web3 Market Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">[MARKET_ORACLE_FEED]</span>
          <h2 className="text-2xl font-black text-white font-mono mt-1">Cross-Chain Asset Prices</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {coins.slice(0, 6).map((coin) => {
            const isPos = coin.change24h >= 0;
            return (
              <div key={coin.id} className="p-6 bg-[#090D1A]/90 border border-cyan-500/20 rounded-2xl hover:border-cyan-400/60 transition-all font-mono">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-bold text-cyan-300">{coin.symbol}/USDT</span>
                  <span className={`text-xs px-2 py-0.5 rounded ${isPos ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    {isPos ? '+' : ''}{coin.change24h}%
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-white mb-2">${coin.price.toLocaleString()}</div>
                <div className="text-[11px] text-gray-500 flex justify-between">
                  <span>Vol: ${(coin.volume24h / 1e6).toFixed(1)}M</span>
                  <span>Oracle Sync: Active</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Yield Node Plans */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-black text-white font-mono tracking-tight">Active Yield Vault Contracts</h2>
          <p className="text-xs text-gray-400 mt-2 font-mono">Automated smart allocation routines with instant ledger verification.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`p-6 rounded-2xl border transition-all flex flex-col justify-between ${
                plan.isFeatured
                  ? 'bg-gradient-to-b from-[#091528] to-[#030712] border-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.25)]'
                  : 'bg-[#090D1A] border-white/10 hover:border-cyan-500/30'
              }`}
            >
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">Vault ID: {plan.id}</span>
                <h3 className="text-lg font-bold text-white font-mono mt-1">{plan.name}</h3>

                <div className="my-5 p-4 bg-black/60 rounded-xl border border-cyan-500/20 text-center font-mono">
                  <span className="text-3xl font-extrabold text-cyan-300">{plan.dailyReturnPercent}%</span>
                  <span className="text-[10px] text-gray-400 block uppercase tracking-wider mt-1">Daily Compounding Rate</span>
                </div>

                <div className="space-y-2 text-xs font-mono text-gray-300 mb-6">
                  <div className="flex justify-between border-b border-white/5 pb-1">
                    <span className="text-gray-500">Duration:</span>
                    <span>{plan.durationDays} Days</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-1">
                    <span className="text-gray-500">Min Capital:</span>
                    <span className="text-emerald-400">${plan.minAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-1">
                    <span className="text-gray-500">Max Capital:</span>
                    <span>${plan.maxAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectPlan(plan.id, plan.minAmount)}
                className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs font-mono rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
              >
                Execute Contract <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
