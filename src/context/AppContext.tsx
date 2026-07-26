import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SystemSettings,
  CmsPage,
  InvestmentPlan,
  MarketCoin,
  FaqItem,
  Testimonial,
  BankAccount,
  TemplateType,
  LoaderType
} from '../types';
import { api } from '../services/api';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextType {
  settings: SystemSettings | null;
  cms: CmsPage | null;
  plans: InvestmentPlan[];
  coins: MarketCoin[];
  faqs: FaqItem[];
  testimonials: Testimonial[];
  bankAccounts: BankAccount[];
  activeLang: string;
  translations: Record<string, string>;
  isLoading: boolean;
  toasts: Toast[];
  switchTemplate: (template: TemplateType) => Promise<void>;
  switchLoader: (loader: LoaderType) => Promise<void>;
  switchLanguage: (lang: string) => Promise<void>;
  refreshMarketData: () => Promise<void>;
  refreshCms: () => Promise<void>;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  t: (key: string, fallback?: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [cms, setCms] = useState<CmsPage | null>(null);
  const [plans, setPlans] = useState<InvestmentPlan[]>([]);
  const [coins, setCoins] = useState<MarketCoin[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [activeLang, setActiveLang] = useState<string>('en');
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const refreshCms = async () => {
    try {
      const data = await api.getCmsContent();
      setSettings(data.settings);
      setCms(data.cms);
      setPlans(data.plans);

      const [faqsData, testimonialsData, bankData] = await Promise.all([
        api.getFaqs(),
        api.getTestimonials(),
        api.getBankAccounts()
      ]);

      setFaqs(faqsData);
      setTestimonials(testimonialsData);
      setBankAccounts(bankData);
    } catch (err) {
      console.error('Failed to load CMS content:', err);
    }
  };

  const refreshMarketData = async () => {
    try {
      const marketCoins = await api.getMarketCoins();
      setCoins(marketCoins);
    } catch (err) {
      console.error('Failed to load live crypto market prices:', err);
    }
  };

  const switchLanguage = async (lang: string) => {
    try {
      const trans = await api.getTranslations(lang);
      setActiveLang(lang);
      setTranslations(trans);
    } catch (err) {
      console.error('Failed to load translations for:', lang);
    }
  };

  useEffect(() => {
    const initApp = async () => {
      setIsLoading(true);
      await Promise.all([refreshCms(), refreshMarketData(), switchLanguage('en')]);
      setIsLoading(false);
    };

    initApp();

    // Poll live market data every 15 seconds
    const interval = setInterval(() => {
      refreshMarketData();
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const switchTemplate = async (template: TemplateType) => {
    try {
      await api.switchAdminTemplate(template);
      setSettings(prev => (prev ? { ...prev, activeTemplate: template } : null));
      showToast(`Website Template switched to ${template.toUpperCase()}`, 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to switch template', 'error');
    }
  };

  const switchLoader = async (loader: LoaderType) => {
    try {
      await api.switchAdminLoader(loader);
      setSettings(prev => (prev ? { ...prev, activeLoader: loader } : null));
      showToast(`Loading Screen animation switched to ${loader}`, 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to switch loader', 'error');
    }
  };

  const t = (key: string, fallback?: string): string => {
    return translations[key] || fallback || key;
  };

  return (
    <AppContext.Provider
      value={{
        settings,
        cms,
        plans,
        coins,
        faqs,
        testimonials,
        bankAccounts,
        activeLang,
        translations,
        isLoading,
        toasts,
        switchTemplate,
        switchLoader,
        switchLanguage,
        refreshMarketData,
        refreshCms,
        showToast,
        removeToast,
        t
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
