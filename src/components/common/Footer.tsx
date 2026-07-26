import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Shield, Send, Lock, Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { settings, cms, subscribeNewsletter, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try {
      const res = await subscribeNewsletter(email);
      setSubscribed(true);
      showToast(res.message, 'success');
      setEmail('');
    } catch (err: any) {
      showToast(err.message || 'Subscription failed', 'error');
    }
  };

  return (
    <footer className="bg-[#030712] text-gray-400 text-xs border-t border-amber-500/20 pt-16 pb-12 relative overflow-hidden">
      {/* Background Subtle Gradient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-amber-500/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          
          {/* Col 1: Brand & Bio */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 text-black flex items-center justify-center font-black">
                <Shield className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="text-2xl font-black text-white font-mono tracking-wider">
                COIN<span className="text-amber-400">ASTRA</span>
              </span>
            </div>
            <p className="text-gray-400 leading-relaxed text-xs pr-4">
              {cms?.heroSubtitle || 'Institutional cryptocurrency investment platform deploying automated quantitative yield strategies, multi-asset cold storage custody, and real-time ledger verification.'}
            </p>

            <div className="flex items-center gap-4 text-gray-400 pt-2">
              <div className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-amber-400" /> AES-256 Vaults</div>
              <div className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-blue-400" /> Multi-Sig Custody</div>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Platform</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onNavigate('home')} className="hover:text-amber-400 transition-colors">Home Overview</button></li>
              <li><button onClick={() => onNavigate('about')} className="hover:text-amber-400 transition-colors">About CoinAstra</button></li>
              <li><button onClick={() => onNavigate('plans')} className="hover:text-amber-400 transition-colors">Yield Strategies</button></li>
              <li><button onClick={() => onNavigate('faq')} className="hover:text-amber-400 transition-colors">Help & FAQ</button></li>
              <li><button onClick={() => onNavigate('contact')} className="hover:text-amber-400 transition-colors">Contact Compliance</button></li>
            </ul>
          </div>

          {/* Col 3: Legal & Regulatory */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Compliance & Legal</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onNavigate('legal-terms')} className="hover:text-amber-400 transition-colors">Terms of Service</button></li>
              <li><button onClick={() => onNavigate('legal-privacy')} className="hover:text-amber-400 transition-colors">Privacy Policy</button></li>
              <li><button onClick={() => onNavigate('legal-risk')} className="hover:text-amber-400 transition-colors">Risk Disclosure</button></li>
              <li><button onClick={() => onNavigate('legal-cookie')} className="hover:text-amber-400 transition-colors">Cookie Policy</button></li>
              <li><button onClick={() => onNavigate('legal-disclaimer')} className="hover:text-amber-400 transition-colors">Investment Disclaimer</button></li>
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Market Intelligence</h4>
            <p className="text-gray-400 text-xs">Subscribe to weekly institutional yield reports & macro insights.</p>
            
            {subscribed ? (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Subscribed successfully!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-white outline-none focus:border-amber-500 text-xs"
                  required
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold rounded-xl hover:from-amber-400 hover:to-amber-500 flex items-center justify-center gap-1.5 transition-all shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                >
                  <Send className="w-3.5 h-3.5" /> Subscribe
                </button>
              </form>
            )}

            <div className="pt-2 text-[11px] text-gray-500 space-y-1">
              <div className="flex items-center gap-1.5"><Mail className="w-3 h-3 text-amber-400" /> {settings?.contactEmail || 'support@coinastra.com'}</div>
              <div className="flex items-center gap-1.5"><Phone className="w-3 h-3 text-amber-400" /> {settings?.contactPhone || '+1 (800) 264-6278'}</div>
            </div>
          </div>

        </div>

        {/* Regulatory Disclaimer & Copyright Bar */}
        <div className="pt-8 border-t border-white/10 text-center space-y-3">
          <p className="text-[11px] text-gray-500 max-w-5xl mx-auto leading-relaxed">
            {cms?.investmentDisclaimer || 'CoinAstra Global Treasury Ltd. Cryptocurrency investment products carry high market risk. Ensure you thoroughly evaluate your financial risk tolerance prior to initiating yield strategies.'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 gap-2">
            <span>© {new Date().getFullYear()} CoinAstra Platform Inc. All Rights Reserved.</span>
            <span className="font-mono text-amber-400/80">Platform Engine Version 4.2.0 • Double-Entry Ledger Active</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
