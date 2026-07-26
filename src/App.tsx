import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/Toast';
import { LoadingScreens } from './components/common/LoadingScreens';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { PlansPage } from './pages/public/PlansPage';
import { FaqPage } from './pages/public/FaqPage';
import { ContactPage } from './pages/public/ContactPage';
import { LegalPage } from './pages/public/LegalPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

// Client Dashboard Pages
import { DashboardLayout } from './pages/dashboard/DashboardLayout';
import { ClientOverviewPage } from './pages/dashboard/ClientOverviewPage';
import { WalletsPage } from './pages/dashboard/WalletsPage';
import { InvestmentsPage } from './pages/dashboard/InvestmentsPage';
import { DepositsPage } from './pages/dashboard/DepositsPage';
import { WithdrawalsPage } from './pages/dashboard/WithdrawalsPage';
import { KycPage } from './pages/dashboard/KycPage';
import { ActivityLogsPage } from './pages/dashboard/ActivityLogsPage';

// Admin Panel Pages
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminPlans } from './pages/admin/AdminPlans';
import { AdminDeposits } from './pages/admin/AdminDeposits';
import { AdminWithdrawals } from './pages/admin/AdminWithdrawals';
import { AdminCms } from './pages/admin/AdminCms';
import { AdminSettings } from './pages/admin/AdminSettings';

import { api } from './services/api';
import { Investment, LedgerTransaction, DepositRequest, WithdrawalRequest } from './types';

const MainApp: React.FC = () => {
  const { user, isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const { settings, loading: appLoading } = useApp();

  const [currentPage, setCurrentPage] = useState<string>('home');
  const [dashboardTab, setDashboardTab] = useState<string>('overview');
  const [adminSection, setAdminSection] = useState<string>('overview');

  // Client Data State
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [ledger, setLedger] = useState<LedgerTransaction[]>([]);
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);

  // Page Preloader Simulation on route shift
  const [showPreloader, setShowPreloader] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowPreloader(false), 800);
    return () => clearTimeout(timer);
  }, [currentPage, dashboardTab, adminSection]);

  const fetchClientData = async () => {
    if (!isAuthenticated) return;
    try {
      const [invs, ledg, deps, wths] = await Promise.all([
        api.getInvestments(),
        api.getLedgerTransactions(),
        api.getDepositRequests(),
        api.getWithdrawalRequests()
      ]);
      setInvestments(invs);
      setLedger(ledg);
      setDeposits(deps);
      setWithdrawals(wths);
    } catch (e) {
      // Handled silently
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchClientData();
    }
  }, [isAuthenticated, currentPage, dashboardTab]);

  const handleNavigate = (page: string) => {
    setShowPreloader(true);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPlanAndNavigate = (planId: string, amount: number) => {
    if (!isAuthenticated) {
      handleNavigate('login');
    } else {
      setDashboardTab('investments');
      handleNavigate('dashboard');
    }
  };

  if (authLoading || appLoading) {
    return <LoadingScreens type={settings?.activeLoader || 'quantum-spinner'} />;
  }

  // Render Dashboard
  if (currentPage === 'dashboard') {
    if (!isAuthenticated) {
      return <LoginPage onNavigate={handleNavigate} />;
    }

    return (
      <DashboardLayout
        activeTab={dashboardTab}
        onTabChange={(tab) => {
          if (tab === 'admin') {
            handleNavigate('admin');
          } else {
            setDashboardTab(tab);
          }
        }}
        onNavigateHome={() => handleNavigate('home')}
      >
        {dashboardTab === 'overview' && (
          <ClientOverviewPage
            investments={investments}
            ledger={ledger}
            onTabChange={setDashboardTab}
          />
        )}
        {dashboardTab === 'wallets' && (
          <WalletsPage ledger={ledger} onTabChange={setDashboardTab} />
        )}
        {dashboardTab === 'investments' && (
          <InvestmentsPage investments={investments} onRefresh={fetchClientData} />
        )}
        {dashboardTab === 'deposits' && (
          <DepositsPage deposits={deposits} onRefresh={fetchClientData} />
        )}
        {dashboardTab === 'withdrawals' && (
          <WithdrawalsPage withdrawals={withdrawals} onRefresh={fetchClientData} />
        )}
        {dashboardTab === 'kyc' && <KycPage />}
        {dashboardTab === 'activity' && <ActivityLogsPage />}
      </DashboardLayout>
    );
  }

  // Render Admin Panel
  if (currentPage === 'admin') {
    if (!isAuthenticated || !isAdmin) {
      return <LoginPage onNavigate={handleNavigate} />;
    }

    return (
      <AdminLayout
        activeSection={adminSection}
        onSectionChange={setAdminSection}
        onExitAdmin={() => handleNavigate('dashboard')}
      >
        {adminSection === 'overview' && <AdminOverview />}
        {adminSection === 'users' && <AdminUsers />}
        {adminSection === 'plans' && <AdminPlans />}
        {adminSection === 'deposits' && <AdminDeposits />}
        {adminSection === 'withdrawals' && <AdminWithdrawals />}
        {adminSection === 'cms' && <AdminCms />}
        {adminSection === 'settings' && <AdminSettings />}
      </AdminLayout>
    );
  }

  // Render Public Marketing Pages
  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] font-sans antialiased selection:bg-amber-500 selection:text-black">
      {showPreloader && <LoadingScreens type={settings?.activeLoader || 'quantum-spinner'} />}

      <Header currentPage={currentPage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onSelectPlan={handleSelectPlanAndNavigate}
          />
        )}
        {currentPage === 'about' && <AboutPage />}
        {currentPage === 'plans' && (
          <PlansPage onSelectPlan={handleSelectPlanAndNavigate} />
        )}
        {currentPage === 'faq' && <FaqPage />}
        {currentPage === 'contact' && <ContactPage />}

        {/* Legal Pages */}
        {currentPage === 'legal-terms' && <LegalPage type="terms" />}
        {currentPage === 'legal-privacy' && <LegalPage type="privacy" />}
        {currentPage === 'legal-risk' && <LegalPage type="risk" />}
        {currentPage === 'legal-cookie' && <LegalPage type="cookie" />}
        {currentPage === 'legal-disclaimer' && <LegalPage type="disclaimer" />}

        {/* Auth Pages */}
        {currentPage === 'login' && <LoginPage onNavigate={handleNavigate} />}
        {currentPage === 'register' && <RegisterPage onNavigate={handleNavigate} />}
        {currentPage === 'forgot-password' && <ForgotPasswordPage onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </AppProvider>
  );
}

export default App;
