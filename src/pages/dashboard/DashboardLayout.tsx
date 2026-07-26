import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Wallet,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
  History,
  LogOut,
  Menu,
  X,
  Zap,
  User,
  Lock
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onNavigateHome: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  activeTab,
  onTabChange,
  onNavigateHome
}) => {
  const { user, logout, isAdmin } = useAuth();
  const { showToast } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'overview', label: 'Portfolio Overview', icon: LayoutDashboard },
    { id: 'wallets', label: 'Wallets & Ledger', icon: Wallet },
    { id: 'investments', label: 'Active Strategies', icon: TrendingUp },
    { id: 'deposits', label: 'Add Capital (Deposit)', icon: ArrowDownLeft },
    { id: 'withdrawals', label: 'Payout (Withdrawal)', icon: ArrowUpRight },
    { id: 'kyc', label: 'Identity Verification (KYC)', icon: ShieldCheck },
    { id: 'activity', label: 'Activity Logs', icon: History },
  ];

  return (
    <div className="min-h-screen bg-[#070B14] text-white flex flex-col lg:flex-row">
      
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0B132B] border-r border-amber-500/20 p-5 justify-between shrink-0">
        <div className="space-y-6">
          
          {/* Logo Header */}
          <button onClick={onNavigateHome} className="flex items-center gap-3 group text-left w-full">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 text-black flex items-center justify-center font-black">
              <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xl font-black font-mono tracking-wider text-white">COIN<span className="text-amber-400">ASTRA</span></span>
              <span className="text-[10px] uppercase font-bold text-gray-400 block -mt-1">Client Portal</span>
            </div>
          </button>

          {/* User Brief */}
          <div className="p-3 bg-black/40 border border-white/10 rounded-xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-center font-mono">
              {user?.fullName.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <span className="text-xs font-bold text-white block truncate">{user?.fullName}</span>
              <span className="text-[10px] text-emerald-400 font-mono block">
                KYC: {user?.kycStatus?.toUpperCase() || 'UNVERIFIED'}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-gray-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          {isAdmin && (
            <button
              onClick={() => onTabChange('admin')}
              className="w-full flex items-center justify-center gap-2 py-2 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold rounded-xl hover:bg-rose-500/30 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" /> Admin Panel
            </button>
          )}

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-rose-500/10 text-gray-400 hover:text-rose-400 text-xs font-bold rounded-xl transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Log Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Navigation */}
      <div className="lg:hidden bg-[#0B132B] border-b border-amber-500/20 p-4 flex items-center justify-between">
        <button onClick={onNavigateHome} className="flex items-center gap-2 font-mono font-bold text-white text-lg">
          COIN<span className="text-amber-400">ASTRA</span>
        </button>

        <button onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)} className="p-2 text-gray-300">
          {mobileSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileSidebarOpen && (
        <div className="lg:hidden bg-[#0B132B] border-b border-amber-500/20 p-4 space-y-2 z-50">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setMobileSidebarOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold ${
                activeTab === item.id ? 'bg-amber-500/20 text-amber-300' : 'text-gray-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Content Viewport */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {children}
      </main>

    </div>
  );
};
