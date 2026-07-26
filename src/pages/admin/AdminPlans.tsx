import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { InvestmentPlan } from '../../types';
import { api } from '../../services/api';
import { TrendingUp, Plus, Edit, Trash2 } from 'lucide-react';

export const AdminPlans: React.FC = () => {
  const { plans, refreshData, showToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<InvestmentPlan | null>(null);

  const [form, setForm] = useState({
    name: '',
    minAmount: 500,
    maxAmount: 10000,
    dailyReturnPercent: 1.5,
    durationDays: 30,
    compoundAvailable: true,
    isFeatured: false,
    description: ''
  });

  const [loading, setLoading] = useState(false);

  const handleOpenCreate = () => {
    setEditingPlan(null);
    setForm({
      name: '',
      minAmount: 500,
      maxAmount: 10000,
      dailyReturnPercent: 1.5,
      durationDays: 30,
      compoundAvailable: true,
      isFeatured: false,
      description: ''
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (plan: InvestmentPlan) => {
    setEditingPlan(plan);
    setForm({
      name: plan.name,
      minAmount: plan.minAmount,
      maxAmount: plan.maxAmount,
      dailyReturnPercent: plan.dailyReturnPercent,
      durationDays: plan.durationDays,
      compoundAvailable: plan.compoundAvailable,
      isFeatured: plan.isFeatured,
      description: plan.description
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingPlan) {
        const res = await api.updatePlan(editingPlan.id, form);
        showToast(res.message, 'success');
      } else {
        const res = await api.createPlan(form);
        showToast(res.message, 'success');
      }
      setModalOpen(false);
      refreshData();
    } catch (err: any) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 text-white">
      
      <div className="flex justify-between items-center border-b border-rose-500/20 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white">Investment Strategy Management</h1>
          <p className="text-xs text-gray-400">Configure yield rates, contract durations, and min/max capital tiers</p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
        >
          <Plus className="w-4 h-4" /> Create Strategy Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((p) => (
          <div key={p.id} className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-black text-white">{p.name}</h3>
                {p.isFeatured && <span className="px-2 py-0.5 bg-amber-500 text-black text-[9px] font-extrabold uppercase rounded">Featured</span>}
              </div>
              <p className="text-xs text-gray-400 mt-1">{p.description}</p>

              <div className="my-4 p-3 bg-black/40 rounded-xl text-center border border-white/5 font-mono">
                <span className="text-2xl font-black text-amber-400">{p.dailyReturnPercent}%</span>
                <span className="text-[10px] text-gray-400 block uppercase">Daily Return</span>
              </div>

              <div className="space-y-1.5 text-xs font-mono text-gray-300">
                <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-gray-500">Duration:</span> <span>{p.durationDays} Days</span></div>
                <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-gray-500">Min Capital:</span> <span className="text-emerald-400">${p.minAmount}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Max Capital:</span> <span>${p.maxAmount}</span></div>
              </div>
            </div>

            <button
              onClick={() => handleOpenEdit(p)}
              className="w-full py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5"
            >
              <Edit className="w-3.5 h-3.5" /> Modify Strategy
            </button>
          </div>
        ))}
      </div>

      {/* Plan Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-rose-500/30 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">{editingPlan ? 'Edit Strategy Plan' : 'Create Strategy Plan'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-300 block mb-1">Plan Title</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white outline-none"
                  placeholder="e.g. Quantum Yield Strategy"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Daily Return %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.dailyReturnPercent}
                    onChange={(e) => setForm({ ...form, dailyReturnPercent: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-300 block mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    value={form.durationDays}
                    onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Min Capital ($)</label>
                  <input
                    type="number"
                    value={form.minAmount}
                    onChange={(e) => setForm({ ...form, minAmount: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-300 block mb-1">Max Capital ($)</label>
                  <input
                    type="number"
                    value={form.maxAmount}
                    onChange={(e) => setForm({ ...form, maxAmount: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-300 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded-xl text-white outline-none"
                />
              </div>

              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="accent-amber-500"
                  />
                  <span>Featured Strategy</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-amber-500 text-black font-extrabold rounded-xl transition-all"
              >
                {loading ? 'Saving Plan...' : 'Save Strategy Plan'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
