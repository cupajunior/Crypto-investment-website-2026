import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { WithdrawalRequest, CurrencyType } from '../../types';
import { api } from '../../services/api';
import { ArrowUpRight, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';

interface WithdrawalsPageProps {
  withdrawals: WithdrawalRequest[];
  onRefresh: () => void;
}

export const WithdrawalsPage: React.FC<WithdrawalsPageProps> = ({ withdrawals, onRefresh }) => {
  const { user, wallets, refreshUser } = useAuth();
  const { showToast } = useApp();

  const [currency, setCurrency] = useState<CurrencyType>('USDT');
  const [amount, setAmount] = useState<number>(100);
  const [destinationAddress, setDestinationAddress] = useState<string>('');
  const [methodType, setMethodType] = useState<'CRYPTO' | 'BANK'>('CRYPTO');
  const [loading, setLoading] = useState(false);

  const selectedWallet = wallets.find(w => w.currency === currency) || wallets[0];
  const availableBalance = selectedWallet ? (selectedWallet.balance - selectedWallet.onHold) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount > availableBalance) {
      return showToast(`Insufficient available balance in ${currency}. Available: ${availableBalance}`, 'error');
    }
    if (!destinationAddress) {
      return showToast('Please enter your payout destination address or bank account.', 'error');
    }

    setLoading(true);
    try {
      const res = await api.createWithdrawalRequest({
        currency,
        amount,
        destinationAddress,
        methodType
      });
      showToast(res.message, 'success');
      setDestinationAddress('');
      await refreshUser();
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Withdrawal request failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 text-white">
      
      <div className="border-b border-white/10 pb-4">
        <h1 className="text-2xl font-black text-white">Request Withdrawal Payout</h1>
        <p className="text-xs text-gray-400">Withdraw available funds to your verified external crypto wallet or bank account</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Request Form */}
        <div className="lg:col-span-7 bg-[#0B132B] p-6 border border-white/10 rounded-2xl space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ArrowUpRight className="w-5 h-5 text-amber-400" /> Payout Form
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-gray-300 block mb-1">Select Wallet Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyType)}
                  className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-amber-500"
                >
                  {wallets.map((w) => (
                    <option key={w.currency} value={w.currency}>
                      {w.currency} (Avail: {w.balance - w.onHold})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-300 block mb-1">Payout Type</label>
                <select
                  value={methodType}
                  onChange={(e) => setMethodType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500"
                >
                  <option value="CRYPTO">Crypto Wallet Transfer</option>
                  <option value="BANK">Bank Wire Transfer</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-bold text-gray-300">Withdrawal Amount ({currency})</label>
                <span className="text-[10px] text-emerald-400 font-mono">Available: ${availableBalance}</span>
              </div>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min={10}
                max={availableBalance}
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="font-bold text-gray-300 block mb-1">
                {methodType === 'CRYPTO' ? 'Destination Crypto Wallet Address *' : 'Bank Account / IBAN / SWIFT Details *'}
              </label>
              <textarea
                rows={3}
                value={destinationAddress}
                onChange={(e) => setDestinationAddress(e.target.value)}
                placeholder={methodType === 'CRYPTO' ? 'Paste your external wallet address...' : 'Enter Bank Name, Account Number, SWIFT...'}
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading || availableBalance < amount}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'Dispatching...' : 'Submit Withdrawal Request'}
            </button>
          </form>
        </div>

        {/* Policy Box */}
        <div className="lg:col-span-5 bg-[#0B132B] p-6 border border-white/10 rounded-2xl space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" /> Security & Hold Rules
          </h2>

          <div className="space-y-3 text-xs text-gray-300">
            <div className="p-3 bg-black/40 rounded-xl border border-white/5 flex gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Requested withdrawal funds are temporarily placed on <strong>Hold</strong> until compliance verification completes.</span>
            </div>

            <ul className="space-y-2 list-disc list-inside text-gray-400">
              <li>Processing Time: 15 to 60 Minutes (Instant Automated Processing)</li>
              <li>Network Mining Fees: 0% Platform Withdrawal Surcharge</li>
              <li>KYC Requirement: Mandatory for cumulative withdrawals exceeding $50,000 USD.</li>
            </ul>
          </div>
        </div>

      </div>

      {/* Withdrawal History */}
      <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
        <h2 className="text-lg font-bold text-white">Withdrawal History</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-[11px]">
                <th className="py-3 px-3">Withdrawal ID</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Destination</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500 font-sans">No withdrawal requests found.</td>
                </tr>
              ) : (
                withdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 text-amber-400 font-bold">{w.id}</td>
                    <td className="py-3 px-3 font-bold text-white">${w.amount} {w.currency}</td>
                    <td className="py-3 px-3 text-gray-300">{w.methodType}</td>
                    <td className="py-3 px-3 text-gray-400 truncate max-w-[150px]">{w.destinationAddress}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        w.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300' :
                        w.status === 'rejected' ? 'bg-rose-500/20 text-rose-300' :
                        'bg-amber-500/20 text-amber-300'
                      }`}>
                        {w.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-gray-400">{new Date(w.createdAt).toLocaleString()}</td>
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
