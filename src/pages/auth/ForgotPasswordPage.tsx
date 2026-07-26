import React, { useState } from 'react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { Shield, Mail, ArrowRight } from 'lucide-react';

interface ForgotPasswordPageProps {
  onNavigate: (page: string) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
  const { showToast } = useApp();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const res = await api.requestPasswordReset(email);
      showToast(res.message, 'info');
      setSent(true);
    } catch (err: any) {
      showToast(err.message || 'Request failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#070B14] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-[#0B132B] border border-amber-500/20 p-8 rounded-2xl shadow-2xl text-white">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h2 className="text-2xl font-black text-white">Password Recovery</h2>
          <p className="text-xs text-gray-400">Enter your registered email address to receive reset instructions.</p>
        </div>

        {sent ? (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs text-center space-y-3">
            <p>Password reset token dispatched to <strong>{email}</strong>.</p>
            <button
              onClick={() => onNavigate('login')}
              className="w-full py-2 bg-emerald-500 text-black font-bold rounded-lg"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">Registered Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-9 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500 font-mono"
                  placeholder="investor@coinastra.com"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all"
            >
              {loading ? 'Dispatching...' : 'Dispatch Reset Email'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="text-center text-xs text-gray-400 pt-2">
          Remembered password?{' '}
          <button onClick={() => onNavigate('login')} className="text-amber-400 font-bold hover:underline">
            Back to Login
          </button>
        </div>

      </div>
    </div>
  );
};
