import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { DepositRequest, CurrencyType } from '../../types';
import { api } from '../../services/api';
import { ArrowDownLeft, QrCode, Copy, Upload, CheckCircle2, ShieldCheck, Landmark } from 'lucide-react';

interface DepositsPageProps {
  deposits: DepositRequest[];
  onRefresh: () => void;
}

export const DepositsPage: React.FC<DepositsPageProps> = ({ deposits, onRefresh }) => {
  const { user, refreshUser } = useAuth();
  const { depositMethods, settings, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'crypto' | 'bank'>('crypto');
  const [selectedMethodId, setSelectedMethodId] = useState<string>(depositMethods[0]?.id || '');
  const [amount, setAmount] = useState<number>(1000);
  const [txHash, setTxHash] = useState<string>('');
  const [proofImage, setProofImage] = useState<string>('');
  const [bankReference, setBankReference] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const selectedMethod = depositMethods.find(m => m.id === selectedMethodId) || depositMethods[0];

  const handleCryptoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMethod || !txHash) return;

    setLoading(true);
    try {
      const res = await api.createDepositRequest({
        methodId: selectedMethod.id,
        amount,
        currency: selectedMethod.currency,
        txHash
      });
      showToast(res.message, 'success');
      setTxHash('');
      await refreshUser();
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Deposit submission failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBankSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankReference) return;

    setLoading(true);
    try {
      const res = await api.createDepositRequest({
        methodId: 'bank-wire-method',
        amount,
        currency: 'USD',
        bankReference,
        proofImage: proofImage || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=60'
      });
      showToast(res.message, 'success');
      setBankReference('');
      setProofImage('');
      await refreshUser();
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Bank deposit submission failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied deposit address to clipboard!', 'info');
  };

  return (
    <div className="space-y-8 text-white">
      
      <div className="border-b border-white/10 pb-4">
        <h1 className="text-2xl font-black text-white">Deposit Capital</h1>
        <p className="text-xs text-gray-400">Add funds via automated Crypto deposit networks or direct Bank Wire transfer</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-3">
        <button
          onClick={() => setActiveTab('crypto')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
            activeTab === 'crypto'
              ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]'
              : 'bg-white/5 text-gray-300 hover:text-white'
          }`}
        >
          <QrCode className="w-4 h-4" /> Crypto Deposit Address
        </button>

        <button
          onClick={() => setActiveTab('bank')}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
            activeTab === 'bank'
              ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]'
              : 'bg-white/5 text-gray-300 hover:text-white'
          }`}
        >
          <Landmark className="w-4 h-4" /> Bank Wire / Manual Deposit
        </button>
      </div>

      {/* Crypto Form */}
      {activeTab === 'crypto' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-6 space-y-6 bg-[#0B132B] p-6 border border-white/10 rounded-2xl">
            <h2 className="text-lg font-bold text-white">1. Select Asset & Network</h2>

            <div className="space-y-3">
              {depositMethods.map((m) => (
                <div
                  key={m.id}
                  onClick={() => setSelectedMethodId(m.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    selectedMethodId === m.id
                      ? 'bg-amber-500/10 border-amber-500 text-white'
                      : 'bg-black/40 border-white/5 text-gray-300 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="p-2 bg-black/60 rounded-lg text-amber-400 font-mono font-bold text-xs">{m.symbol}</span>
                    <div>
                      <span className="font-bold text-xs block">{m.name}</span>
                      <span className="text-[10px] text-gray-400 font-mono">Network: {m.network}</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400">Fee: {m.feePercent}%</span>
                </div>
              ))}
            </div>

            {selectedMethod && (
              <div className="p-4 bg-black/60 border border-amber-500/30 rounded-xl space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center text-amber-400 font-bold">
                  <span>{selectedMethod.currency} Deposit Address</span>
                  <button onClick={() => copyToClipboard(selectedMethod.walletAddress)} className="text-gray-300 hover:text-white flex items-center gap-1">
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
                <div className="p-3 bg-black rounded-lg text-white break-all text-[11px] border border-white/10">
                  {selectedMethod.walletAddress}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-[#0B132B] p-6 border border-white/10 rounded-2xl space-y-4">
            <h2 className="text-lg font-bold text-white">2. Submit Transaction Hash</h2>

            <form onSubmit={handleCryptoSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-gray-300 block mb-1">Deposit Amount ({selectedMethod?.currency})</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  min={10}
                  required
                  className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-gray-300 block mb-1">Blockchain Transaction TX Hash *</label>
                <input
                  type="text"
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  placeholder="e.g. 0x9f8e7d... or 3a2b1c..."
                  required
                  className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-2"
              >
                {loading ? 'Submitting...' : 'Submit Deposit Proof'}
              </button>
            </form>
          </div>

        </div>
      )}

      {/* Bank Wire Form */}
      {activeTab === 'bank' && (
        <div className="bg-[#0B132B] p-8 border border-white/10 rounded-2xl max-w-2xl space-y-6">
          <h2 className="text-lg font-bold text-white">Bank Wire Transfer Details</h2>

          <div className="p-4 bg-black/60 border border-white/10 rounded-xl font-mono text-xs space-y-2">
            <div className="flex justify-between"><span className="text-gray-400">Beneficiary Bank:</span> <span>{settings?.bankName || 'JPMorgan Chase Bank, N.A.'}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Account Name:</span> <span>CoinAstra Treasury Ltd</span></div>
            <div className="flex justify-between"><span className="text-gray-400">SWIFT / BIC Code:</span> <span>{settings?.bankSwift || 'CHASUS33XXX'}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Account / IBAN:</span> <span>{settings?.bankIban || 'US98 1200 0004 9912 3847'}</span></div>
          </div>

          <form onSubmit={handleBankSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-gray-300 block mb-1">Deposit Amount (USD)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="font-bold text-gray-300 block mb-1">Bank Transfer Reference *</label>
              <input
                type="text"
                value={bankReference}
                onChange={(e) => setBankReference(e.target.value)}
                placeholder="e.g. WIRE-8849-NY"
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all"
            >
              {loading ? 'Submitting...' : 'Submit Wire Transfer Notice'}
            </button>
          </form>
        </div>
      )}

      {/* Deposit Requests History Table */}
      <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
        <h2 className="text-lg font-bold text-white">Deposit Requests History</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-[11px]">
                <th className="py-3 px-3">Deposit ID</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Currency</th>
                <th className="py-3 px-3">TX Hash / Ref</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {deposits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500 font-sans">No deposit history found.</td>
                </tr>
              ) : (
                deposits.map((d) => (
                  <tr key={d.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 text-amber-400 font-bold">{d.id}</td>
                    <td className="py-3 px-3 font-bold text-white">${d.amount}</td>
                    <td className="py-3 px-3 text-gray-300">{d.currency}</td>
                    <td className="py-3 px-3 text-gray-400 truncate max-w-[150px]">{d.txHash || d.bankReference || 'N/A'}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        d.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300' :
                        d.status === 'rejected' ? 'bg-rose-500/20 text-rose-300' :
                        'bg-amber-500/20 text-amber-300'
                      }`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-gray-400">{new Date(d.createdAt).toLocaleString()}</td>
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
