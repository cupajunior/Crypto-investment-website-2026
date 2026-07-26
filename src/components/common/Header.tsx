import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Shield, Layout, Globe, User, LogOut, Lock, ChevronDown, Menu, X, Cpu } from 'lucide-react';
import { TemplateType } from '../../types';

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate, currentPage }) => {
  const { settings, activeLang, switchLanguage, switchTemplate, t } = useApp();
  const { isAuthenticated, user, logout, isAdmin } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [templateDropdownOpen, setTemplateDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const activeTemplate = settings?.activeTemplate || 'institutional';

  const navLinks = [
    { id: 'home', label: t('nav.home', 'Home') },
    { id: 'about', label: t('nav.about', 'About Us') },
    { id: 'plans', label: t('nav.plans', 'Investment Plans') },
    { id: 'faq', label: t('nav.faq', 'FAQ') },
    { id: 'contact', label: t('nav.contact', 'Contact') },
  ];

  const templatesList: { id: TemplateType; name: string; tag: string }[] = [
    { id: 'institutional', name: 'Crypto Institutional', tag: 'Corporate & Multi-Asset' },
    { id: 'web3', name: 'Web3 Technology', tag: 'Futuristic Cyber Grid' },
    { id: 'wealth', name: 'Premium Digital Wealth', tag: 'Luxury Obsidian & Gold' },
  ];

  const languages = [
    { code: 'en', label: 'English (US)' },
    { code: 'es', label: 'Español' },
    { code: 'fr', label: 'Français' },
  ];

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 backdrop-blur-xl border-b ${
      activeTemplate === 'institutional'
        ? 'bg-[#070B14]/90 border-amber-500/20 shadow-[0_4px_30px_rgba(0,0,0,0.8)]'
        : activeTemplate === 'web3'
        ? 'bg-[#030712]/80 border-cyan-500/30 shadow-[0_0_25px_rgba(6,182,212,0.15)]'
        : 'bg-[#090A0F]/95 border-amber-600/30 shadow-2xl'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <button onClick={() => onNavigate('home')} className="flex items-center gap-3 group text-left outline-none">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
              activeTemplate === 'web3'
                ? 'bg-gradient-to-tr from-cyan-600 to-blue-500 text-black shadow-[0_0_20px_rgba(6,182,212,0.5)]'
                : 'bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-600 text-black shadow-[0_0_20px_rgba(245,158,11,0.4)]'
            }`}>
              {activeTemplate === 'web3' ? <Cpu className="w-6 h-6 stroke-[2.5]" /> : <Shield className="w-6 h-6 stroke-[2.5]" />}
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-white font-mono flex items-center gap-1">
                COIN<span className={activeTemplate === 'web3' ? 'text-cyan-400' : 'text-amber-400'}>ASTRA</span>
              </span>
              <span className="text-[10px] font-bold tracking-widest text-gray-400 block -mt-1 uppercase">
                {activeTemplate === 'institutional' ? 'Institutional Crypto' : activeTemplate === 'web3' ? 'Web3 Quantum Yield' : 'Sovereign Wealth Vault'}
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                className={`text-sm font-semibold transition-all hover:text-amber-400 ${
                  currentPage === link.id ? 'text-amber-400 border-b-2 border-amber-400 pb-1' : 'text-gray-300'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Top Right Action Tools (Template Switcher, Language, Auth) */}
          <div className="hidden lg:flex items-center gap-3">
            
            {/* Template Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setTemplateDropdownOpen(!templateDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-xs text-gray-300 hover:border-amber-500/40 hover:text-white transition-all"
                title="Switch Website Template Layout"
              >
                <Layout className="w-3.5 h-3.5 text-amber-400" />
                <span className="capitalize">{activeTemplate}</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>

              {templateDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[#0F172A] border border-amber-500/30 rounded-xl shadow-2xl p-2 z-50">
                  <span className="text-[10px] font-bold uppercase text-gray-400 px-3 py-1.5 block border-b border-white/5">Select Website Layout</span>
                  {templatesList.map((tmpl) => (
                    <button
                      key={tmpl.id}
                      onClick={() => {
                        switchTemplate(tmpl.id);
                        setTemplateDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex flex-col ${
                        activeTemplate === tmpl.id ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-gray-300 hover:bg-white/5'
                      }`}
                    >
                      <span className="font-semibold">{tmpl.name}</span>
                      <span className="text-[10px] text-gray-400">{tmpl.tag}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-xs text-gray-300 hover:border-amber-500/40 hover:text-white transition-all"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                <span className="uppercase font-mono">{activeLang}</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-[#0F172A] border border-white/10 rounded-xl shadow-2xl p-1 z-50">
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        switchLanguage(l.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs ${
                        activeLang === l.code ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-gray-300 hover:bg-white/5'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Auth Action Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.3)] flex items-center gap-2"
                >
                  <User className="w-4 h-4" /> Client Dashboard
                </button>
                {isAdmin && (
                  <button
                    onClick={() => onNavigate('admin')}
                    className="px-3 py-2 bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500/30 font-bold text-xs rounded-xl flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" /> Admin Panel
                  </button>
                )}
                <button
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-rose-400 transition-colors"
                  title="Log Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('login')}
                  className="px-4 py-2 border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 font-bold text-xs rounded-xl transition-all"
                >
                  {t('nav.login', 'Client Login')}
                </button>
                <button
                  onClick={() => onNavigate('register')}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all"
                >
                  {t('nav.register', 'Get Started')}
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-gray-300 hover:text-amber-400 focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#070B14] border-b border-amber-500/20 px-4 pt-2 pb-6 space-y-3">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  onNavigate(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-semibold ${
                  currentPage === link.id ? 'bg-amber-500/20 text-amber-300' : 'text-gray-300 hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => {
                    onNavigate('dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 bg-amber-500 text-black font-bold rounded-xl text-xs text-center"
                >
                  Client Dashboard
                </button>
                {isAdmin && (
                  <button
                    onClick={() => {
                      onNavigate('admin');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-2.5 bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold rounded-xl text-xs text-center"
                  >
                    Admin Control Panel
                  </button>
                )}
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 bg-white/5 text-gray-300 text-xs rounded-xl"
                >
                  Log Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    onNavigate('login');
                    setMobileMenuOpen(false);
                  }}
                  className="py-2.5 border border-amber-500/40 text-amber-300 font-bold text-xs rounded-xl text-center"
                >
                  Client Login
                </button>
                <button
                  onClick={() => {
                    onNavigate('register');
                    setMobileMenuOpen(false);
                  }}
                  className="py-2.5 bg-amber-500 text-black font-bold text-xs rounded-xl text-center"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
