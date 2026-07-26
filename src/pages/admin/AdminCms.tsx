import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { FileText, Save } from 'lucide-react';

export const AdminCms: React.FC = () => {
  const { cms, refreshData, showToast } = useApp();

  const [form, setForm] = useState({
    heroTitle: cms?.heroTitle || '',
    heroSubtitle: cms?.heroSubtitle || '',
    aboutText: cms?.aboutText || '',
    missionText: cms?.missionText || '',
    visionText: cms?.visionText || '',
    securityApproach: cms?.securityApproach || '',
    investmentDisclaimer: cms?.investmentDisclaimer || '',
    termsOfService: cms?.termsOfService || '',
    privacyPolicy: cms?.privacyPolicy || '',
    riskDisclosure: cms?.riskDisclosure || '',
    cookiePolicy: cms?.cookiePolicy || ''
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.updateCmsContent(form);
      showToast(res.message, 'success');
      refreshData();
    } catch (err: any) {
      showToast(err.message || 'CMS update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 text-white max-w-4xl">
      
      <div className="border-b border-rose-500/20 pb-4">
        <h1 className="text-2xl font-black text-white">Website CMS Content Management</h1>
        <p className="text-xs text-gray-400">Dynamically update public marketing titles, hero banners, about statements, and legal documents</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Homepage Hero CMS */}
        <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4 text-xs">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" /> Homepage Hero Banner
          </h2>

          <div>
            <label className="font-bold text-gray-300 block mb-1">Hero Title Headline</label>
            <input
              type="text"
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div>
            <label className="font-bold text-gray-300 block mb-1">Hero Subtitle Paragraph</label>
            <textarea
              rows={3}
              value={form.heroSubtitle}
              onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* About & Mission CMS */}
        <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4 text-xs">
          <h2 className="text-lg font-bold text-white">About & Institutional Mission</h2>

          <div>
            <label className="font-bold text-gray-300 block mb-1">About Us Overview</label>
            <textarea
              rows={3}
              value={form.aboutText}
              onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-gray-300 block mb-1">Mission Statement</label>
              <textarea
                rows={3}
                value={form.missionText}
                onChange={(e) => setForm({ ...form, missionText: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="font-bold text-gray-300 block mb-1">Vision Statement</label>
              <textarea
                rows={3}
                value={form.visionText}
                onChange={(e) => setForm({ ...form, visionText: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Legal Agreements CMS */}
        <div className="p-6 bg-[#0B132B] border border-white/10 rounded-2xl space-y-4 text-xs">
          <h2 className="text-lg font-bold text-white">Legal Agreements & Regulatory Notices</h2>

          <div>
            <label className="font-bold text-gray-300 block mb-1">Terms of Service</label>
            <textarea
              rows={4}
              value={form.termsOfService}
              onChange={(e) => setForm({ ...form, termsOfService: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500 font-mono text-[11px]"
            />
          </div>

          <div>
            <label className="font-bold text-gray-300 block mb-1">Privacy Policy</label>
            <textarea
              rows={4}
              value={form.privacyPolicy}
              onChange={(e) => setForm({ ...form, privacyPolicy: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500 font-mono text-[11px]"
            />
          </div>

          <div>
            <label className="font-bold text-gray-300 block mb-1">Risk Disclosure Statement</label>
            <textarea
              rows={3}
              value={form.riskDisclosure}
              onChange={(e) => setForm({ ...form, riskDisclosure: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-white outline-none focus:border-amber-500 font-mono text-[11px]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-sm rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" /> {loading ? 'Saving CMS...' : 'Save CMS Content Changes'}
        </button>

      </form>

    </div>
  );
};
