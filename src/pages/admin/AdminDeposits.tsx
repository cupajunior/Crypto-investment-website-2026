import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { DepositRequest } from '../../types';
import { ArrowDownLeft, CheckCircle2, XCircle } from 'lucide-react';

export const AdminDeposits: React.FC = () => {
  const { showToast } = useApp();
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);

  const loadDeposits = () => {
    api.getAdminDeposits().then(setDeposits).catch(() => {});
  };

  useEffect(() => { loadDeposits(); }, []);

  const handleAction = async (depositId: string, action: 'approved' | 'rejected') => {
    try {
      const res = await api.reviewDepositRequest(depositId, action);
      showToast(res.message, 'success');
      loadDeposits();
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    }
  };

  return (
    <div className="space-y-8 text-white">
      
      <div className="border-b border-rose-500/20 pb-4">
        <h1 className="text-2xl font-black text-white">Pending Capital Deposits Queue</h1>
        <p className="text-xs text-gray-400">Review blockchain TX hashes or bank wire references to approve double-entry wallet credits</p>
      </div>

      <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-[11px]">
                <th className="py-3 px-3">Deposit ID</th>
                <th className="py-3 px-3">Client ID</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">TX Hash / Ref</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {deposits.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500 font-sans">No deposit records found in queue.</td>
                </tr>
              ) : (
                deposits.map((d) => (
                  <tr key={d.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 text-amber-400 font-bold">{d.id}</td>
                    <td className="py-3 px-3 text-gray-300">{d.userId}</td>
                    <td className="py-3 px-3 font-bold text-white">${d.amount} {d.currency}</td>
                    <td className="py-3 px-3 text-gray-400 truncate max-w-[150px]" title={d.txHash || d.bankReference}>{d.txHash || d.bankReference || 'N/A'}</td>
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
                    <td className="py-3 px-3">
                      {d.status === 'pending' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAction(d.id, 'approved')}
                            className="px-2.5 py-1 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded hover:bg-emerald-500/30 font-bold flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => handleAction(d.id, 'rejected')}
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
