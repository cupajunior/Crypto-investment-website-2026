import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { WithdrawalRequest } from '../../types';
import { ArrowUpRight, CheckCircle2, XCircle } from 'lucide-react';

export const AdminWithdrawals: React.FC = () => {
  const { showToast } = useApp();
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);

  const loadWithdrawals = () => {
    api.getAdminWithdrawals().then(setWithdrawals).catch(() => {});
  };

  useEffect(() => { loadWithdrawals(); }, []);

  const handleAction = async (withdrawalId: string, action: 'approved' | 'rejected') => {
    try {
      const res = await api.reviewWithdrawalRequest(withdrawalId, action);
      showToast(res.message, 'success');
      loadWithdrawals();
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    }
  };

  return (
    <div className="space-y-8 text-white">
      
      <div className="border-b border-rose-500/20 pb-4">
        <h1 className="text-2xl font-black text-white">Pending Withdrawal Payouts Queue</h1>
        <p className="text-xs text-gray-400">Review payout requests, verify client destination addresses, and confirm ledger releases</p>
      </div>

      <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-[11px]">
                <th className="py-3 px-3">Payout ID</th>
                <th className="py-3 px-3">Client ID</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Destination Address</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500 font-sans">No withdrawal payout requests in queue.</td>
                </tr>
              ) : (
                withdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 text-amber-400 font-bold">{w.id}</td>
                    <td className="py-3 px-3 text-gray-300">{w.userId}</td>
                    <td className="py-3 px-3 font-bold text-white">${w.amount} {w.currency}</td>
                    <td className="py-3 px-3 text-gray-400 truncate max-w-[160px]" title={w.destinationAddress}>{w.destinationAddress}</td>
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
                    <td className="py-3 px-3">
                      {w.status === 'pending' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAction(w.id, 'approved')}
                            className="px-2.5 py-1 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded hover:bg-emerald-500/30 font-bold flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve Payout
                          </button>
                          <button
                            onClick={() => handleAction(w.id, 'rejected')}
                            className="px-2.5 py-1 bg-rose-500/20 border border-rose-500/40 text-rose-300 rounded hover:bg-rose-500/30 font-bold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-gray-500">Processed</span>
                      )}
                    </td>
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
