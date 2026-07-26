import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Target, Eye, Lock, Cpu, Award } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { cms } = useApp();

  return (
    <div className="min-h-screen bg-[#070B14] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-16">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-amber-400 font-bold text-xs uppercase tracking-widest font-mono">Institutional Heritage</span>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">About CoinAstra Platform</h1>
          <p className="text-gray-300 text-base leading-relaxed">
            {cms?.aboutText || 'CoinAstra is a premier quantitative crypto investment platform engineered to deliver algorithmic yield generation, capital preservation, and seamless liquidity across major digital assets.'}
          </p>
        </div>

        {/* Mission & Vision Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 bg-[#0B132B]/80 border border-amber-500/20 rounded-2xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Our Platform Mission</h2>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              {cms?.missionText || 'To democratize access to institutional quantitative strategies while upholding uncompromising standards of transparency, security, and asset custody.'}
            </p>
          </div>

          <div className="p-8 bg-[#0B132B]/80 border border-cyan-500/20 rounded-2xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Our Long-Term Vision</h2>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              {cms?.visionText || 'Empowering individual and institutional clients worldwide to compound digital wealth with algorithmic precision and multi-asset liquidity.'}
            </p>
          </div>
        </div>

        {/* Security & Tech Pillar */}
        <div className="p-8 bg-gradient-to-r from-[#0F172A] to-[#1E293B] border border-white/10 rounded-3xl space-y-6">
          <h2 className="text-2xl font-black text-white flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-amber-400" /> Security & Custody Approach
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            {cms?.securityApproach || 'Multi-signature cold custody vaults, real-time automated ledger auditing, hardware security module (HSM) encryption, and strict regulatory compliance.'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs font-mono text-gray-300 border-t border-white/10">
            <div className="p-4 bg-black/40 rounded-xl border border-white/5">
              <Lock className="w-5 h-5 text-amber-400 mb-2" />
              <span className="font-bold block text-white">Multi-Sig Cold Storage</span>
              <span className="text-gray-400">98% offline air-gapped vaults</span>
            </div>
            <div className="p-4 bg-black/40 rounded-xl border border-white/5">
              <Cpu className="w-5 h-5 text-cyan-400 mb-2" />
              <span className="font-bold block text-white">Idempotent Ledger Engine</span>
              <span className="text-gray-400">Zero double-spending guarantee</span>
            </div>
            <div className="p-4 bg-black/40 rounded-xl border border-white/5">
              <Award className="w-5 h-5 text-emerald-400 mb-2" />
              <span className="font-bold block text-white">1:1 Reserve Auditing</span>
              <span className="text-gray-400">Real-time solvency verifications</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
