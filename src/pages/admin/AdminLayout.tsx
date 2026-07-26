import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  Settings,
  ShieldAlert,
  LogOut,
  ArrowLeft
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
  activeSection: string;
  onSectionChange: (section: string) => void;
  onExitAdmin: () => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  activeSection,
  onSectionChange,
  onExitAdmin
}) => {
  const { user, logout } = useAuth();

  const sections = [
    { id: 'overview', label: 'System Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Client Management', icon: Users },
    { id: 'plans', label: 'Investment Plans', icon: TrendingUp },
    { id: 'deposits', label: 'Pending Deposits', icon: ArrowDownLeft },
    { id: 'withdrawals', label: 'Pending Withdrawals', icon: ArrowUpRight },
    { id: 'cms', label: 'CMS Content Editor', icon: FileText },
    { id: 'settings', label: 'Templates & Loaders', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-white flex flex-col lg:flex-row">
      
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-[#0B132B] border-r border-rose-500/20 p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          
          {/* Header Badge */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-rose-600 text-white flex items-center justify-center font-black">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-black font-mono tracking-wider text-white">ADMIN<span className="text-rose-400">DESK</span></span>
              <span className="text-[10px] font-mono text-rose-400 block uppercase">CoinAstra Core System</span>
            </div>
          </div>

          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs space-y-1">
            <span className="text-[10px] text-rose-400 font-bold uppercase block">Authenticated Officer:</span>
            <span className="font-bold text-white block">{user?.fullName}</span>
            <span className="text-[10px] text-gray-400 font-mono block">Role: SUPER_ADMIN</span>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {sections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => onSectionChange(sec.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    isActive
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.2)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-rose-400' : 'text-gray-400'}`} />
                  {sec.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10 space-y-2">
          <button
            onClick={onExitAdmin}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold rounded-xl hover:bg-amber-500/30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Exit To Client Dashboard
          </button>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-white/5 text-gray-400 hover:text-rose-400 text-xs font-bold rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" /> Log Out Admin
          </button>
        </div>
      </aside>

      {/* Admin Viewport */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {children}
      </main>

    </div>
  );
};
