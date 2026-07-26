import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { LedgerTransaction, CurrencyType } from '../../types';
import { Wallet as WalletIcon, ArrowDownLeft, ArrowUpRight, History, Search } from 'lucide-react';

interface WalletsPageProps {
  ledger: LedgerTransaction[];
  onTabChange: (tab: string) => void;
}

export const WalletsPage: React.FC<WalletsPageProps> = ({ ledger, onTabChange }) => {
  const { wallets } = useAuth();
  const [filterCurrency, setFilterCurrency] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredLedger = ledger.filter(tx => {
    const matchCurr = filterCurrency === 'ALL' || tx.currency === filterCurrency;
    const matchType = filterType === 'ALL' || tx.type === filterType;
    const matchSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) || tx.reference.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCurr && matchType && matchSearch;
  });

  return (
    <div className="space-y-8 text-white">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white">Multi-Asset Wallets & Double-Entry Ledger</h1>
          <p className="text-xs text-gray-400">Real-time immutable ledger accounting for all digital asset movements</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onTabChange('deposits')}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl flex items-center gap-1.5"
          >
            <ArrowDownLeft className="w-4 h-4" /> Deposit
          </button>
          <button
            onClick={() => onTabChange('withdrawals')}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
          >
            <ArrowUpRight className="w-4 h-4" /> Withdraw
          </button>
        </div>
      </div>

      {/* Wallet Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {wallets.map((w) => (
          <div key={w.currency} className="p-4 bg-[#0B132B] border border-white/10 rounded-2xl font-mono text-center">
            <span className="text-xs font-bold text-amber-400 block uppercase">{w.currency}</span>
            <span className="text-lg font-black text-white block mt-1">{w.balance.toLocaleString()}</span>
            {w.onHold > 0 && <span className="text-[10px] text-rose-400 block mt-0.5">Hold: {w.onHold}</span>}
          </div>
        ))}
      </div>

      {/* Ledger Filter Tools */}
      <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <History className="w-4 h-4 text-amber-400" /> Immutable Ledger Records ({filteredLedger.length})
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search reference or description..."
                className="w-full sm:w-48 pl-8 pr-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={filterCurrency}
              onChange={(e) => setFilterCurrency(e.target.value)}
              className="px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none"
            >
              <option value="ALL">All Currencies</option>
              <option value="USD">USD</option>
              <option value="USDT">USDT</option>
              <option value="USDC">USDC</option>
              <option value="BTC">BTC</option>
              <option value="ETH">ETH</option>
              <option value="SOL">SOL</option>
            </select>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none"
            >
              <option value="ALL">All Transaction Types</option>
              <option value="DEPOSIT">DEPOSIT</option>
              <option value="PROFIT_CREDIT">PROFIT_CREDIT</option>
              <option value="INVESTMENT_DEBIT">INVESTMENT_DEBIT</option>
              <option value="CAPITAL_RETURN">CAPITAL_RETURN</option>
              <option value="WITHDRAWAL_HOLD">WITHDRAWAL_HOLD</option>
              <option value="WITHDRAWAL">WITHDRAWAL</option>
            </select>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-[11px] uppercase">
                <th className="py-3 px-3">Transaction ID / Ref</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Previous Bal</th>
                <th className="py-3 px-3">New Bal</th>
                <th className="py-3 px-3">Timestamp</th>
                <th className="py-3 px-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500 font-sans">No matching ledger records.</td>
                </tr>
              ) : (
                filteredLedger.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 font-bold text-amber-400 truncate max-w-[120px]" title={tx.reference}>{tx.reference}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        tx.type.includes('PROFIT') ? 'bg-emerald-500/20 text-emerald-300' :
                        tx.type.includes('DEPOSIT') ? 'bg-amber-500/20 text-amber-300' :
                        tx.type.includes('WITHDRAWAL') ? 'bg-rose-500/20 text-rose-300' :
                        'bg-blue-500/20 text-blue-300'
                      }`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-white">${tx.amount} {tx.currency}</td>
                    <td className="py-3 px-3 text-gray-400">${tx.prevBalance}</td>
                    <td className="py-3 px-3 font-bold text-emerald-400">${tx.newBalance}</td>
                    <td className="py-3 px-3 text-gray-400">{new Date(tx.timestamp).toLocaleString()}</td>
                    <td className="py-3 px-3 text-gray-300 font-sans">{tx.description}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
