import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Shield, User, Mail, Phone, Lock, Globe, ArrowRight, CheckCircle2 } from 'lucide-react';

interface RegisterPageProps {
  onNavigate: (page: string) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {
  const { register } = useAuth();
  const { showToast } = useApp();

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    country: 'United States',
    password: '',
    confirmPassword: '',
    referralCode: '',
    termsAccepted: false
  });

  const [loading, setLoading] = useState(false);

  const countries = ['United States', 'United Kingdom', 'Canada', 'Germany', 'France', 'Switzerland', 'Singapore', 'Australia', 'Japan', 'United Arab Emirates'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.termsAccepted) {
      return showToast('You must accept the Terms of Service to create an account.', 'error');
    }
    if (form.password !== form.confirmPassword) {
      return showToast('Passwords do not match. Please verify.', 'error');
    }
    if (form.password.length < 8) {
      return showToast('Password must be at least 8 characters long.', 'error');
    }

    setLoading(true);
    try {
      await register(form);
      showToast('Registration successful! Welcome to CoinAstra.', 'success');
      onNavigate('dashboard');
    } catch (err: any) {
      showToast(err.message || 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full space-y-8 bg-[#0B132B] border border-amber-500/20 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Create CoinAstra Account</h2>
          <p className="text-xs text-gray-400">Join over 140,000+ investors compounding digital crypto wealth</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Full Name *</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500"
                placeholder="Alexander Vance"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Username *</label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500 font-mono"
                placeholder="alexvance"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Email Address *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500 font-mono"
                placeholder="alex@example.com"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500 font-mono"
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Country</label>
              <select
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500"
              >
                {countries.map(c => <option key={c} value={c} className="bg-[#0B132B] text-white">{c}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Referral Code (Optional)</label>
              <input
                type="text"
                value={form.referralCode}
                onChange={(e) => setForm({ ...form, referralCode: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-amber-300 outline-none focus:border-amber-500 font-mono uppercase"
                placeholder="ASTRA-XXXX"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Password *</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500 font-mono"
                placeholder="••••••••••••"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Confirm Password *</label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500 font-mono"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <label className="flex items-start gap-2 pt-2 cursor-pointer text-xs text-gray-300">
            <input
              type="checkbox"
              checked={form.termsAccepted}
              onChange={(e) => setForm({ ...form, termsAccepted: e.target.checked })}
              className="mt-0.5 accent-amber-500"
            />
            <span>I accept the <button type="button" onClick={() => onNavigate('legal-terms')} className="text-amber-400 underline">Terms of Service</button> and <button type="button" onClick={() => onNavigate('legal-privacy')} className="text-amber-400 underline">Privacy Policy</button>.</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-gray-400">
          Already registered?{' '}
          <button onClick={() => onNavigate('login')} className="text-amber-400 font-bold hover:underline">
            Client Login
          </button>
        </div>

      </div>
    </div>
  );
};
