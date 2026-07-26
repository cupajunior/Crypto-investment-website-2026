import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Wallet, Investment, LedgerTransaction } from '../../types';
import { Wallet as WalletIcon, TrendingUp, ArrowDownLeft, ArrowUpRight, Zap, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

interface OverviewProps {
  investments: Investment[];
  ledger: LedgerTransaction[];
  onTabChange: (tab: string) => void;
}

export const ClientOverviewPage: React.FC<OverviewProps> = ({ investments, ledger, onTabChange }) => {
  const { user, wallets } = useAuth();
  const { coins } = useApp();

  // Price map
  const priceMap: Record<string, number> = { USD: 1, USDT: 1, USDC: 1 };
  coins.forEach(c => { priceMap[c.symbol] = c.price; });

  // Calculate Total USD Portfolio
  const totalBalanceUsd = wallets.reduce((sum, w) => {
    const p = priceMap[w.currency] || 1;
    return sum + (w.balance * p);
  }, 0);

  const activeInvestments = investments.filter(i => i.status === 'active');
  const totalInvestedUsd = activeInvestments.reduce((sum, i) => sum + i.principalAmount, 0);
  const totalEarnedUsd = investments.reduce((sum, i) => sum + i.totalEarned, 0);

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="p-6 bg-gradient-to-r from-[#0B132B] via-[#0F172A] to-[#1E293B] border border-amber-500/30 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">Client Portfolio Overview</span>
          <h1 className="text-2xl font-black text-white mt-1">Welcome back, {user?.fullName}</h1>
          <p className="text-xs text-gray-400">Account ID: <span className="font-mono text-gray-300">{user?.id}</span> • Referral Code: <span className="font-mono text-amber-300">{user?.referralCode}</span></p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onTabChange('deposits')}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.3)] flex items-center gap-1.5 transition-all"
          >
            <ArrowDownLeft className="w-4 h-4" /> Deposit Capital
          </button>
          <button
            onClick={() => onTabChange('investments')}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
          >
            <TrendingUp className="w-4 h-4" /> Start Strategy
          </button>
        </div>
      </div>

      {/* Main Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        <div className="p-5 bg-[#0B132B] border border-white/10 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Total Portfolio Value</span>
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg"><WalletIcon className="w-4 h-4" /></div>
          </div>
          <p className="text-2xl font-black font-mono text-amber-400">${totalBalanceUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</p>
          <span className="text-[10px] text-gray-500 mt-1 block">Combined Across Liquid Wallets</span>
        </div>

        <div className="p-5 bg-[#0B132B] border border-white/10 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Active Capital</span>
            <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-lg"><TrendingUp className="w-4 h-4" /></div>
          </div>
          <p className="text-2xl font-black font-mono text-cyan-300">${totalInvestedUsd.toLocaleString()} USD</p>
          <span className="text-[10px] text-gray-500 mt-1 block">{activeInvestments.length} Active Yield Contracts</span>
        </div>

        <div className="p-5 bg-[#0B132B] border border-white/10 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Total Profit Earned</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg"><Zap className="w-4 h-4" /></div>
          </div>
          <p className="text-2xl font-black font-mono text-emerald-400">${totalEarnedUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD</p>
          <span className="text-[10px] text-gray-500 mt-1 block">Cumulative Algorithmic Yield</span>
        </div>

        <div className="p-5 bg-[#0B132B] border border-white/10 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">KYC Compliance</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg"><ShieldCheck className="w-4 h-4" /></div>
          </div>
          <p className="text-xl font-bold uppercase font-mono text-white mt-1">{user?.kycStatus || 'UNVERIFIED'}</p>
          <button onClick={() => onTabChange('kyc')} className="text-[10px] text-amber-400 hover:underline mt-1 block font-bold">
            Manage Verification Status →
          </button>
        </div>

      </div>

      {/* Multi-Asset Wallet Snapshot */}
      <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
        <div className="flex justify-between items-center border-b border-white/5 pb-4">
          <h2 className="text-lg font-bold text-white">Multi-Asset Wallet Balances</h2>
          <button onClick={() => onTabChange('wallets')} className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1">
            View Ledger <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {wallets.map((w) => (
            <div key={w.currency} className="p-3 bg-black/40 border border-white/5 rounded-xl font-mono text-center">
              <span className="text-xs font-bold text-amber-400 block">{w.currency}</span>
              <span className="text-sm font-extrabold text-white block mt-0.5">{w.balance.toLocaleString()}</span>
              {w.onHold > 0 && <span className="text-[9px] text-rose-400 block">On Hold: {w.onHold}</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity Ledger */}
      <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
        <div className="flex justify-between items-center border-b border-white/5 pb-4">
          <h2 className="text-lg font-bold text-white">Recent Ledger Transactions</h2>
          <button onClick={() => onTabChange('wallets')} className="text-xs font-bold text-amber-400 hover:underline">
            Full Transaction History →
          </button>
        </div>

        {ledger.length === 0 ? (
          <p className="text-xs text-gray-500 py-4 text-center">No ledger transactions recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {ledger.slice(0, 5).map((tx) => (
              <div key={tx.id} className="p-3 bg-black/30 border border-white/5 rounded-xl flex items-center justify-between text-xs font-mono">
                <div>
                  <span className={`font-bold px-2 py-0.5 rounded text-[10px] mr-2 ${
                    tx.type.includes('PROFIT') ? 'bg-emerald-500/20 text-emerald-300' :
                    tx.type.includes('DEPOSIT') ? 'bg-amber-500/20 text-amber-300' :
                    'bg-cyan-500/20 text-cyan-300'
                  }`}>
                    {tx.type}
                  </span>
                  <span className="text-gray-300">{tx.description}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-white block">${tx.amount} {tx.currency}</span>
                  <span className="text-[10px] text-gray-500">{new Date(tx.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
