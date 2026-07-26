import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Settings, Layout, Loader, AlertTriangle, Save } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const { settings, refreshData, showToast } = useApp();

  const [activeTemplate, setActiveTemplate] = useState(settings?.activeTemplate || 'institutional');
  const [activeLoader, setActiveLoader] = useState(settings?.activeLoader || 'quantum-spinner');
  const [siteName, setSiteName] = useState(settings?.siteName || 'CoinAstra');
  const [contactEmail, setContactEmail] = useState(settings?.contactEmail || 'support@coinastra.com');
  const [contactPhone, setContactPhone] = useState(settings?.contactPhone || '+1 (800) 264-6278');
  const [maintenanceMode, setMaintenanceMode] = useState(settings?.maintenanceMode || false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.updateSystemSettings({
        activeTemplate,
        activeLoader,
        siteName,
        contactEmail,
        contactPhone,
        maintenanceMode
      });
      showToast(res.message, 'success');
      refreshData();
    } catch (err: any) {
      showToast(err.message || 'Settings update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 text-white max-w-4xl">
      
      <div className="border-b border-rose-500/20 pb-4">
        <h1 className="text-2xl font-black text-white">Template, Loader & System Settings</h1>
        <p className="text-xs text-gray-400">Instantly switch public website design layouts, pre-loader animations, or toggle maintenance mode</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Template Selector */}
        <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layout className="w-5 h-5 text-amber-400" /> Website Layout Template
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div
              onClick={() => setActiveTemplate('institutional')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                activeTemplate === 'institutional'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                  : 'bg-black/40 border-white/10 text-gray-400 hover:border-white/20'
              }`}
            >
              <span className="font-bold text-white block text-sm">1. Crypto Institutional</span>
              <p className="text-[11px] text-gray-400">Deep navy canvas with gold highlights, corporate metrics, and quantitative vault cards.</p>
            </div>

            <div
              onClick={() => setActiveTemplate('web3')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                activeTemplate === 'web3'
                  ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'bg-black/40 border-white/10 text-gray-400 hover:border-white/20'
              }`}
            >
              <span className="font-bold text-white block text-sm">2. Web3 Cyber Protocol</span>
              <p className="text-[11px] text-gray-400">Futuristic cyber grid background, glowing cyan neon badges, and active node feeds.</p>
            </div>

            <div
              onClick={() => setActiveTemplate('wealth')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                activeTemplate === 'wealth'
                  ? 'bg-amber-600/20 border-amber-400 text-amber-200 shadow-[0_0_15px_rgba(217,119,6,0.2)]'
                  : 'bg-black/40 border-white/10 text-gray-400 hover:border-white/20'
              }`}
            >
              <span className="font-bold text-white block text-sm">3. Sovereign Digital Wealth</span>
              <p className="text-[11px] text-gray-400">Luxury obsidian aesthetic, serif titles, and high-end private wealth presentation.</p>
            </div>
          </div>
        </div>

        {/* Pre-Loader Selector */}
        <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Loader className="w-5 h-5 text-amber-400" /> Pre-Loader Animation Effect
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div
              onClick={() => setActiveLoader('quantum-spinner')}
              className={`p-4 rounded-xl border cursor-pointer ${
                activeLoader === 'quantum-spinner' ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-black/40 border-white/10 text-gray-400'
              }`}
            >
              <span className="font-bold text-white block">Quantum Pulse Ring</span>
              <span className="text-[10px] text-gray-400">Rotating dual-glow spinner with brand initials</span>
            </div>

            <div
              onClick={() => setActiveLoader('cyber-grid')}
              className={`p-4 rounded-xl border cursor-pointer ${
                activeLoader === 'cyber-grid' ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-black/40 border-white/10 text-gray-400'
              }`}
            >
              <span className="font-bold text-white block">Cyber Node Matrix</span>
              <span className="text-[10px] text-gray-400">High-speed matrix bar scanning animation</span>
            </div>

            <div
              onClick={() => setActiveLoader('minimal-gold')}
              className={`p-4 rounded-xl border cursor-pointer ${
                activeLoader === 'minimal-gold' ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-black/40 border-white/10 text-gray-400'
              }`}
            >
              <span className="font-bold text-white block">Obsidian Gold Shield</span>
              <span className="text-[10px] text-gray-400">Elegant gold shield pulse transition</span>
            </div>
          </div>
        </div>

        {/* Maintenance Toggle */}
        <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
            <div>
              <span className="font-bold text-white block text-sm">Site Maintenance Mode</span>
              <span className="text-xs text-gray-400">When enabled, public visitors see a maintenance notice while admins retain full access.</span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={maintenanceMode}
            onChange={(e) => setMaintenanceMode(e.target.checked)}
            className="w-5 h-5 accent-rose-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-sm rounded-xl shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" /> {loading ? 'Saving Settings...' : 'Save System Settings'}
        </button>

      </form>

    </div>
  );
};
