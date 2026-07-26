import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Shield, Lock, User, Key, ArrowRight } from 'lucide-react';

interface LoginPageProps {
  onNavigate: (page: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login } = useAuth();
  const { showToast } = useApp();

  const [loginInput, setLoginInput] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login({ loginInput, password, twoFactorCode });
      if (res.requiresTwoFactor) {
        setRequiresTwoFactor(true);
        showToast('Please enter your 6-digit Authenticator code.', 'info');
      } else {
        showToast('Authenticated successfully. Welcome back!', 'success');
        if (res.user?.role === 'admin') {
          onNavigate('admin');
        } else {
          onNavigate('dashboard');
        }
      }
    } catch (err: any) {
      showToast(err.message || 'Login failed. Please check your credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#070B14] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-[#0B132B] border border-amber-500/20 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
        
        {/* Glow */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/10 blur-2xl rounded-full pointer-events-none" />

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Client Portal Authentication</h2>
          <p className="text-xs text-gray-400">Access your encrypted crypto investment portfolio</p>
        </div>

        {/* Demo Account Banner */}
        <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl text-[11px] text-gray-300 space-y-1">
          <span className="font-bold text-amber-400 uppercase tracking-wider block">Demo Login Credentials:</span>
          <div>Client: <code className="text-cyan-300 font-mono">investor@coinastra.com</code> / <code className="text-cyan-300 font-mono">password123</code></div>
          <div>Admin: <code className="text-rose-300 font-mono">admin@coinastra.com</code> / <code className="text-rose-300 font-mono">admin123</code></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-300 block mb-1">Username or Email</label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                required
                className="w-full pl-9 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500 font-mono"
                placeholder="investor@coinastra.com"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-gray-300">Account Password</label>
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-[11px] text-amber-400 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-9 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-amber-500 font-mono"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          {requiresTwoFactor && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2">
              <label className="text-xs font-bold text-amber-300 block">2FA Authenticator Code</label>
              <div className="relative">
                <Key className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  maxLength={6}
                  className="w-full pl-9 pr-4 py-2 bg-black/60 border border-amber-500/50 rounded-lg text-xs text-amber-300 font-mono font-bold tracking-widest text-center outline-none"
                  placeholder="123456"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'Verifying...' : 'Authenticate Account'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-gray-400">
          Don’t have a CoinAstra account yet?{' '}
          <button onClick={() => onNavigate('register')} className="text-amber-400 font-bold hover:underline">
            Register Now
          </button>
        </div>

      </div>
    </div>
  );
};
