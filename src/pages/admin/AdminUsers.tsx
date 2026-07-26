import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { User, CurrencyType } from '../../types';
import { Users, Search, ShieldCheck, DollarSign, Edit, CheckCircle2 } from 'lucide-react';

export const AdminUsers: React.FC = () => {
  const { showToast } = useApp();
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Adjustment Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [adjType, setAdjType] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [adjCurrency, setAdjCurrency] = useState<CurrencyType>('USD');
  const [adjAmount, setAdjAmount] = useState<number>(100);
  const [adjReason, setAdjReason] = useState<string>('Admin Manual Ledger Adjustment');
  const [loading, setLoading] = useState(false);

  const loadUsers = () => {
    api.getAdminUsers().then(setUsers).catch(() => {});
  };

  useEffect(() => { loadUsers(); }, []);

  const handleKycChange = async (userId: string, newKyc: string) => {
    try {
      const res = await api.updateUserKycStatus(userId, newKyc);
      showToast(res.message, 'success');
      loadUsers();
    } catch (err: any) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const handleAdjustBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setLoading(true);
    try {
      const res = await api.adjustUserBalance({
        userId: selectedUser.id,
        currency: adjCurrency,
        amount: adjAmount,
        type: adjType,
        reason: adjReason
      });
      showToast(res.message, 'success');
      setModalOpen(false);
      loadUsers();
    } catch (err: any) {
      showToast(err.message || 'Balance adjustment failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 text-white">
      
      <div className="border-b border-rose-500/20 pb-4">
        <h1 className="text-2xl font-black text-white">Client Portfolio Management</h1>
        <p className="text-xs text-gray-400">View registered client accounts, compliance status, and ledger adjustments</p>
      </div>

      <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-gray-400 font-mono">Registered Accounts ({filteredUsers.length})</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, email, username..."
            className="px-3.5 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-rose-500 font-mono"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-[11px]">
                <th className="py-3 px-3">Client ID / Name</th>
                <th className="py-3 px-3">Email</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">KYC Status</th>
                <th className="py-3 px-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-3">
                    <span className="font-bold text-white block">{u.fullName}</span>
                    <span className="text-[10px] text-gray-500">{u.id} (@{u.username})</span>
                  </td>
                  <td className="py-3 px-3 text-gray-300">{u.email}</td>
                  <td className="py-3 px-3 font-bold uppercase text-amber-400">{u.role}</td>
                  <td className="py-3 px-3">
                    <select
                      value={u.kycStatus}
                      onChange={(e) => handleKycChange(u.id, e.target.value)}
                      className="px-2 py-1 bg-black/60 border border-white/10 rounded text-[11px] font-bold text-emerald-400 outline-none"
                    >
                      <option value="unverified">UNVERIFIED</option>
                      <option value="pending">PENDING</option>
                      <option value="verified">VERIFIED</option>
                      <option value="rejected">REJECTED</option>
                    </select>
                  </td>
                  <td className="py-3 px-3">
                    <button
                      onClick={() => {
                        setSelectedUser(u);
                        setModalOpen(true);
                      }}
                      className="px-3 py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 rounded font-bold hover:bg-amber-500/30 transition-colors"
                    >
                      Adjust Ledger
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Ledger Adjustment Modal */}
      {modalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-rose-500/30 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">Ledger Credit/Debit: {selectedUser.fullName}</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400">✕</button>
            </div>

            <form onSubmit={handleAdjustBalance} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Adjustment Action</label>
                  <select
                    value={adjType}
                    onChange={(e) => setAdjType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white outline-none"
                  >
                    <option value="CREDIT">Manual CREDIT (Deposit)</option>
                    <option value="DEBIT">Manual DEBIT (Deduct)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-300 block mb-1">Currency</label>
                  <select
                    value={adjCurrency}
                    onChange={(e) => setAdjCurrency(e.target.value as any)}
                    className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white outline-none font-mono"
                  >
                    <option value="USD">USD</option>
                    <option value="USDT">USDT</option>
                    <option value="USDC">USDC</option>
                    <option value="BTC">BTC</option>
                    <option value="ETH">ETH</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-300 block mb-1">Amount</label>
                <input
                  type="number"
                  value={adjAmount}
                  onChange={(e) => setAdjAmount(Number(e.target.value))}
                  min={1}
                  required
                  className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white font-mono outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-gray-300 block mb-1">Audit Reason</label>
                <input
                  type="text"
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-rose-500 hover:bg-rose-400 text-white font-bold rounded-xl transition-all"
              >
                {loading ? 'Processing Ledger...' : 'Confirm Double-Entry Adjustment'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
