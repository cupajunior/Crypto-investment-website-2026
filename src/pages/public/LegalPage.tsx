import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, FileText } from 'lucide-react';

interface LegalPageProps {
  type: 'terms' | 'privacy' | 'risk' | 'cookie' | 'disclaimer';
}

export const LegalPage: React.FC<LegalPageProps> = ({ type }) => {
  const { cms } = useApp();

  const titles: Record<string, string> = {
    terms: 'Terms of Service & Account Agreement',
    privacy: 'Privacy Policy & Data Protection',
    risk: 'Cryptocurrency Risk Disclosure',
    cookie: 'Cookie Policy & Session Security',
    disclaimer: 'Investment Disclaimer & Regulatory Notice'
  };

  const getContent = () => {
    switch (type) {
      case 'terms': return cms?.termsOfService;
      case 'privacy': return cms?.privacyPolicy;
      case 'risk': return cms?.riskDisclosure;
      case 'cookie': return cms?.cookiePolicy;
      case 'disclaimer': return cms?.investmentDisclaimer;
      default: return cms?.termsOfService;
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="p-8 bg-[#0B132B] border border-amber-500/20 rounded-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">Legal Document</span>
              <h1 className="text-2xl sm:text-3xl font-black text-white">{titles[type]}</h1>
            </div>
          </div>

          <p className="text-xs text-gray-400 border-t border-white/10 pt-4">
            Last modified: July 2026 • Governed by CoinAstra Global Compliance Framework
          </p>
        </div>

        <div className="p-8 bg-[#0B132B]/60 border border-white/10 rounded-2xl text-xs sm:text-sm text-gray-300 leading-relaxed space-y-4">
          {getContent() ? (
            <p className="whitespace-pre-line">{getContent()}</p>
          ) : (
            <p>Loading legal document details...</p>
          )}
        </div>

      </div>
    </div>
  );
};
