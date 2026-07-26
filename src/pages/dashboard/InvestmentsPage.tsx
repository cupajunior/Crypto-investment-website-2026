import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Investment, InvestmentPlan, CurrencyType } from '../../types';
import { api } from '../../services/api';
import { TrendingUp, Plus, Zap, RefreshCw, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

interface InvestmentsPageProps {
  investments: Investment[];
  onRefresh: () => void;
}

export const InvestmentsPage: React.FC<InvestmentsPageProps> = ({ investments, onRefresh }) => {
  const { wallets, refreshUser } = useAuth();
  const { plans, showToast } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[0]?.id || '');
  const [amount, setAmount] = useState<number>(1000);
  const [currency, setCurrency] = useState<CurrencyType>('USDT');
  const [compoundPref, setCompoundPref] = useState<'PAY_TO_WALLET' | 'AUTO_REINVEST' | 'ADD_TO_PRINCIPAL'>('PAY_TO_WALLET');
  const [loading, setLoading] = useState(false);

  const selectedPlan = plans.find(p => p.id === selectedPlanId) || plans[0];

  const handleCreateInvestment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;

    setLoading(true);
    try {
      const res = await api.createInvestment({
        planId: selectedPlan.id,
        amount,
        currency,
        compoundPreference: compoundPref
      });
      showToast(res.message, 'success');
      setModalOpen(false);
      await refreshUser();
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to create investment', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCompound = async (invId: string, current: string) => {
    const nextPref = current === 'PAY_TO_WALLET' ? 'ADD_TO_PRINCIPAL' : 'PAY_TO_WALLET';
    try {
      const res = await api.updateCompoundPreference(invId, nextPref);
      showToast(res.message, 'success');
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to update compounding', 'error');
    }
  };

  const handleTriggerYieldDemo = async () => {
    try {
      const res = await api.triggerYieldDemo();
      showToast(res.message, 'success');
      await refreshUser();
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Yield calculation trigger failed', 'error');
    }
  };

  return (
    <div className="space-y-8 text-white">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white">Algorithmic Yield Contracts</h1>
          <p className="text-xs text-gray-400">Automated compound strategies backed by 1:1 crypto liquidity reserves</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleTriggerYieldDemo}
            className="px-3.5 py-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs rounded-xl hover:bg-emerald-500/30 transition-all flex items-center gap-1.5"
            title="Fast forward 24-hour daily yield calculation for testing"
          >
            <Zap className="w-4 h-4 text-emerald-400" /> Calculate Yield (Demo Fast-Forward)
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New Investment
          </button>
        </div>
      </div>

      {/* Active Contracts Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-amber-400" /> Active Yield Contracts ({investments.length})
        </h2>

        {investments.length === 0 ? (
          <div className="p-12 text-center bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
            <TrendingUp className="w-12 h-12 text-gray-600 mx-auto" />
            <p className="text-sm text-gray-400">You do not have any active investment strategies running yet.</p>
            <button
              onClick={() => setModalOpen(true)}
              className="px-6 py-2.5 bg-amber-500 text-black font-bold text-xs rounded-xl"
            >
              Launch First Strategy
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {investments.map((inv) => {
              const progress = Math.min(100, Math.round((inv.daysPassed / inv.durationDays) * 100));
              return (
                <div key={inv.id} className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono text-amber-400 font-bold uppercase">Contract: {inv.id}</span>
                      <h3 className="text-xl font-black text-white">{inv.planName}</h3>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase font-mono ${
                      inv.status === 'active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {inv.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-4 bg-black/40 border border-white/5 rounded-xl font-mono text-xs">
                    <div>
                      <span className="text-gray-500 block uppercase text-[10px]">Principal Capital</span>
                      <span className="text-base font-extrabold text-white">${inv.principalAmount.toLocaleString()} {inv.currency}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block uppercase text-[10px]">Earned Yield</span>
                      <span className="text-base font-extrabold text-emerald-400">+${inv.totalEarned.toLocaleString()} {inv.currency}</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-xs font-mono text-gray-400 mb-1">
                      <span>Progress ({inv.daysPassed} / {inv.durationDays} Days)</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-500 to-emerald-400" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  {/* Compounding Toggle */}
                  <div className="flex justify-between items-center pt-2 border-t border-white/5 text-xs">
                    <span className="text-gray-400">Compounding Mode:</span>
                    <button
                      onClick={() => handleToggleCompound(inv.id, inv.compoundPreference)}
                      className={`px-3 py-1 rounded-lg font-bold font-mono text-[11px] border transition-all ${
                        inv.compoundPreference === 'ADD_TO_PRINCIPAL'
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                          : 'bg-white/5 border-white/10 text-gray-300'
                      }`}
                    >
                      {inv.compoundPreference === 'ADD_TO_PRINCIPAL' ? 'Auto-Reinvest into Principal' : 'Pay to Wallet'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* New Investment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-amber-500/30 rounded-2xl max-w-lg w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-xl font-bold text-white">Allocate Capital to Strategy</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateInvestment} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-gray-300 block mb-1">Select Investment Plan</label>
                <select
                  value={selectedPlanId}
                  onChange={(e) => {
                    setSelectedPlanId(e.target.value);
                    const p = plans.find(plan => plan.id === e.target.value);
                    if (p) setAmount(p.minAmount);
                  }}
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/10 rounded-xl text-white outline-none"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.dailyReturnPercent}% / Day • {p.durationDays} Days)</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Investment Amount</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    min={selectedPlan?.minAmount || 100}
                    max={selectedPlan?.maxAmount || 50000}
                    required
                    className="w-full px-3.5 py-2.5 bg-black/60 border border-white/10 rounded-xl text-white font-mono outline-none"
                  />
                  <span className="text-[10px] text-gray-500 mt-1 block">Min: ${selectedPlan?.minAmount} USD</span>
                </div>

                <div>
                  <label className="font-bold text-gray-300 block mb-1">Wallet Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyType)}
                    className="w-full px-3.5 py-2.5 bg-black/60 border border-white/10 rounded-xl text-white font-mono outline-none"
                  >
                    {wallets.map((w) => (
                      <option key={w.currency} value={w.currency}>{w.currency} (Bal: {w.balance})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-300 block mb-1">Yield Payout Preference</label>
                <select
                  value={compoundPref}
                  onChange={(e) => setCompoundPref(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/10 rounded-xl text-white outline-none"
                >
                  <option value="PAY_TO_WALLET">Direct Daily Payout to Wallet</option>
                  <option value="ADD_TO_PRINCIPAL">Auto-Reinvest Daily Yield into Principal (Compounding)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-2"
              >
                {loading ? 'Processing...' : 'Confirm Strategy Allocation'} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
