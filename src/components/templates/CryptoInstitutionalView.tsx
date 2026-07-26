import React from 'react';
import { InvestmentPlan, MarketCoin } from '../../types';
import { ProfitCalculator } from '../common/ProfitCalculator';
import { ShieldCheck, TrendingUp, Lock, Users, ArrowRight, Award, Zap, CheckCircle2, Globe2, BarChart2 } from 'lucide-react';

interface TemplateProps {
  cms: any;
  plans: InvestmentPlan[];
  coins: MarketCoin[];
  testimonials: any[];
  faqs: any[];
  onNavigate: (page: string) => void;
  onSelectPlan: (planId: string, amount: number) => void;
}

export const CryptoInstitutionalView: React.FC<TemplateProps> = ({
  cms,
  plans,
  coins,
  testimonials,
  faqs,
  onNavigate,
  onSelectPlan
}) => {
  return (
    <div className="space-y-24 pb-16 bg-[#070B14] text-white">
      
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-r from-amber-500/10 via-blue-500/10 to-amber-500/5 blur-[120px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
                <Award className="w-4 h-4" /> Institutional Quantitative Yield Platform
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
                {cms?.heroTitle || 'Next-Generation Crypto Yield & Wealth Engine'}
              </h1>

              <p className="text-gray-300 text-base sm:text-lg leading-relaxed max-w-2xl">
                {cms?.heroSubtitle || 'Deploy digital capital into automated, risk-hedged algorithmic vaults with daily compounding payouts and multi-signature cold storage custody.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => onNavigate('register')}
                  className="px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-sm rounded-xl shadow-[0_0_30px_rgba(245,158,11,0.4)] transition-all flex items-center gap-2"
                >
                  Start Investing <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onNavigate('plans')}
                  className="px-8 py-4 bg-white/[0.05] border border-white/10 hover:border-amber-500/40 text-white font-bold text-sm rounded-xl transition-all"
                >
                  Explore Strategies
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 text-xs text-gray-400 font-mono">
                <div>
                  <span className="block text-xl font-bold text-white font-sans">$485M+</span>
                  <span>Assets Managed</span>
                </div>
                <div>
                  <span className="block text-xl font-bold text-amber-400 font-sans">99.98%</span>
                  <span>Uptime Custody</span>
                </div>
                <div>
                  <span className="block text-xl font-bold text-emerald-400 font-sans">142,000+</span>
                  <span>Active Clients</span>
                </div>
              </div>
            </div>

            {/* Interactive Calculator Block */}
            <div className="lg:col-span-5">
              <ProfitCalculator plans={plans} onSelectPlan={onSelectPlan} />
            </div>

          </div>
        </div>
      </section>

      {/* Featured Market Coins */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">Institutional Crypto Vaults</h2>
            <p className="text-xs text-gray-400">Real-time market valuation across supported liquid digital assets</p>
          </div>
          <button onClick={() => onNavigate('plans')} className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1">
            View All Investment Plans <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {coins.slice(0, 6).map((coin) => {
            const isPos = coin.change24h >= 0;
            return (
              <div key={coin.id} className="p-5 bg-[#0B132B]/60 border border-white/10 rounded-2xl hover:border-amber-500/40 transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-xs font-bold text-gray-400 font-mono uppercase">{coin.symbol}</span>
                    <h3 className="text-lg font-extrabold text-white">{coin.name}</h3>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono ${isPos ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                    {isPos ? '+' : ''}{coin.change24h}%
                  </span>
                </div>

                <div className="flex justify-between items-baseline mb-3">
                  <span className="text-2xl font-black font-mono text-white">${coin.price.toLocaleString()}</span>
                  <span className="text-[10px] text-gray-500">24h Vol: ${(coin.volume24h / 1e6).toFixed(1)}M</span>
                </div>

                <div className="h-10 w-full flex items-end gap-1 pt-2 border-t border-white/5">
                  {coin.sparkline.map((pt, i) => {
                    const maxPt = Math.max(...coin.sparkline);
                    const minPt = Math.min(...coin.sparkline);
                    const hPercent = maxPt === minPt ? 50 : Math.max(10, ((pt - minPt) / (maxPt - minPt)) * 100);
                    return (
                      <div
                        key={i}
                        className={`flex-1 rounded-t transition-all ${isPos ? 'bg-emerald-500/40 group-hover:bg-emerald-400' : 'bg-rose-500/40 group-hover:bg-rose-400'}`}
                        style={{ height: `${hPercent}%` }}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Investment Plans Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-black text-white tracking-tight">Algorithmic Investment Plans</h2>
          <p className="text-sm text-gray-400 mt-2">Transparent, contract-guaranteed daily compounding yields tailored to every capital volume.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative p-6 rounded-2xl border transition-all flex flex-col justify-between ${
                plan.isFeatured
                  ? 'bg-gradient-to-b from-[#1E293B] to-[#0F172A] border-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.25)]'
                  : 'bg-[#0B132B]/80 border-white/10 hover:border-white/20'
              }`}
            >
              {plan.isFeatured && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-amber-500 text-black text-[10px] font-black uppercase tracking-wider rounded-full shadow-md">
                  Most Popular Strategy
                </span>
              )}

              <div>
                <h3 className="text-xl font-black text-white">{plan.name}</h3>
                <p className="text-xs text-gray-400 mt-1 min-h-[36px]">{plan.description}</p>

                <div className="my-6 p-4 bg-black/40 rounded-xl border border-white/5 text-center">
                  <span className="text-3xl font-black text-amber-400 font-mono">{plan.dailyReturnPercent}%</span>
                  <span className="text-xs font-bold text-gray-300 block uppercase tracking-wider mt-0.5">Daily Return</span>
                </div>

                <ul className="space-y-3 text-xs text-gray-300 mb-6">
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-gray-400">Duration:</span>
                    <span className="font-bold font-mono text-white">{plan.durationDays} Days</span>
                  </li>
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-gray-400">Min Deposit:</span>
                    <span className="font-bold font-mono text-emerald-400">${plan.minAmount.toLocaleString()} USD</span>
                  </li>
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-gray-400">Max Deposit:</span>
                    <span className="font-bold font-mono text-white">${plan.maxAmount.toLocaleString()} USD</span>
                  </li>
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-gray-400">Capital Return:</span>
                    <span className="font-bold text-amber-400">Guaranteed</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-gray-400">Compounding:</span>
                    <span className="font-bold text-cyan-400">{plan.compoundAvailable ? 'Available' : 'Standard'}</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => onSelectPlan(plan.id, plan.minAmount)}
                className={`w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                  plan.isFeatured
                    ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                Invest In Strategy <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Security & Compliance Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 bg-gradient-to-r from-[#0B132B] via-[#0F172A] to-[#1E293B] border border-amber-500/30 rounded-3xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-4">
              <span className="text-amber-400 font-bold text-xs uppercase tracking-widest font-mono">Uncompromising Security Architecture</span>
              <h2 className="text-3xl font-black text-white">Multi-Layer Cold Custody & Ledger Auditing</h2>
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                {cms?.securityApproach || 'CoinAstra protects client assets with hardware security modules (HSM), multi-signature offline vaults, and real-time double-entry ledger auditing.'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-xs font-semibold text-gray-200">
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> AES-256 Encryption</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> KYC Compliance</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Idempotent Ledger</span>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="p-8 rounded-2xl bg-black/40 border border-white/10 text-center space-y-3">
                <ShieldCheck className="w-16 h-16 text-amber-400 mx-auto" />
                <span className="block font-black text-lg text-white">100% Reserve Backed</span>
                <p className="text-[11px] text-gray-400">All client balances are held 1:1 in verified crypto liquidity reserves.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
