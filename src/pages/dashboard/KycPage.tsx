import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { ShieldCheck, Upload, FileCheck, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

export const KycPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useApp();

  const [docType, setDocType] = useState<'PASSPORT' | 'DRIVERS_LICENSE' | 'NATIONAL_ID'>('PASSPORT');
  const [docNumber, setDocNumber] = useState('');
  const [frontImage, setFrontImage] = useState('');
  const [backImage, setBackImage] = useState('');
  const [selfieImage, setSelfieImage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNumber) return;

    setLoading(true);
    try {
      const res = await api.submitKyc({
        documentType: docType,
        documentNumber: docNumber,
        frontImage: frontImage || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=60',
        backImage: backImage || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=60',
        selfieImage: selfieImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=60'
      });
      showToast(res.message, 'success');
      await refreshUser();
    } catch (err: any) {
      showToast(err.message || 'KYC submission failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 text-white max-w-4xl">
      
      <div className="border-b border-white/10 pb-4">
        <h1 className="text-2xl font-black text-white">Identity Verification (KYC)</h1>
        <p className="text-xs text-gray-400">Comply with international Anti-Money Laundering (AML) & Know Your Customer guidelines</p>
      </div>

      {/* Status Banner */}
      <div className={`p-6 rounded-2xl border flex items-center justify-between gap-4 ${
        user?.kycStatus === 'verified'
          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
          : user?.kycStatus === 'pending'
          ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
          : 'bg-rose-500/10 border-rose-500/40 text-rose-300'
      }`}>
        <div className="flex items-center gap-3">
          {user?.kycStatus === 'verified' && <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />}
          {user?.kycStatus === 'pending' && <Clock className="w-8 h-8 text-amber-400 shrink-0" />}
          {user?.kycStatus !== 'verified' && user?.kycStatus !== 'pending' && <AlertCircle className="w-8 h-8 text-rose-400 shrink-0" />}
          <div>
            <h2 className="text-lg font-bold text-white uppercase font-mono">Status: {user?.kycStatus || 'UNVERIFIED'}</h2>
            <p className="text-xs text-gray-300">
              {user?.kycStatus === 'verified' ? 'Your identity is fully verified. Unlimited withdrawals unlocked.' :
               user?.kycStatus === 'pending' ? 'Verification documents under compliance review.' :
               'Please submit your government-issued ID to unlock full platform features.'}
            </p>
          </div>
        </div>
      </div>

      {/* KYC Upload Form */}
      {user?.kycStatus !== 'verified' && (
        <form onSubmit={handleSubmit} className="p-8 bg-[#0B132B] border border-white/10 rounded-2xl space-y-6 text-xs">
          <h2 className="text-lg font-bold text-white">Document Submission</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-gray-300 block mb-1">Document Type *</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500"
              >
                <option value="PASSPORT">International Passport</option>
                <option value="DRIVERS_LICENSE">Driver’s License</option>
                <option value="NATIONAL_ID">National ID Card</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-gray-300 block mb-1">Document Number *</label>
              <input
                type="text"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                placeholder="e.g. A98234812"
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-black/40 border border-white/10 rounded-xl text-center space-y-2">
              <Upload className="w-6 h-6 text-amber-400 mx-auto" />
              <span className="font-bold block text-white text-xs">ID Front Copy</span>
              <input
                type="text"
                value={frontImage}
                onChange={(e) => setFrontImage(e.target.value)}
                placeholder="Image URL or upload"
                className="w-full px-2 py-1 bg-black/60 border border-white/10 rounded text-[10px] text-white font-mono"
              />
            </div>

            <div className="p-4 bg-black/40 border border-white/10 rounded-xl text-center space-y-2">
              <Upload className="w-6 h-6 text-amber-400 mx-auto" />
              <span className="font-bold block text-white text-xs">ID Back Copy</span>
              <input
                type="text"
                value={backImage}
                onChange={(e) => setBackImage(e.target.value)}
                placeholder="Image URL or upload"
                className="w-full px-2 py-1 bg-black/60 border border-white/10 rounded text-[10px] text-white font-mono"
              />
            </div>

            <div className="p-4 bg-black/40 border border-white/10 rounded-xl text-center space-y-2">
              <Upload className="w-6 h-6 text-amber-400 mx-auto" />
              <span className="font-bold block text-white text-xs">Holding ID Selfie</span>
              <input
                type="text"
                value={selfieImage}
                onChange={(e) => setSelfieImage(e.target.value)}
                placeholder="Image URL or upload"
                className="w-full px-2 py-1 bg-black/60 border border-white/10 rounded text-[10px] text-white font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all"
          >
            {loading ? 'Submitting Documents...' : 'Submit Verification Request'}
          </button>
        </form>
      )}

    </div>
  );
};
