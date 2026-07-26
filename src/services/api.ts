import {
  User,
  Wallet,
  LedgerTransaction,
  InvestmentPlan,
  Investment,
  Deposit,
  Withdrawal,
  BankAccount,
  KycSubmission,
  ActivityLog,
  AuditLog,
  MarketCoin,
  SystemSettings,
  CmsPage,
  FaqItem,
  Testimonial,
  TemplateType,
  LoaderType
} from '../types';

const TOKEN_KEY = 'coinastra_auth_token';

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(endpoint, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Network request failed');
  }

  return data as T;
}

export const api = {
  // Public Market & CMS
  getMarketCoins: () => request<MarketCoin[]>('/api/market/coins'),
  getCmsContent: () => request<{ settings: SystemSettings; cms: CmsPage; plans: InvestmentPlan[] }>('/api/cms/content'),
  getFaqs: () => request<FaqItem[]>('/api/cms/faqs'),
  getTestimonials: () => request<Testimonial[]>('/api/cms/testimonials'),
  getTranslations: (lang: string) => request<Record<string, string>>(`/api/cms/translations/${lang}`),
  subscribeNewsletter: (email: string) => request<{ message: string }>('/api/cms/newsletter', { method: 'POST', body: JSON.stringify({ email }) }),
  submitContact: (data: { name: string; email: string; subject?: string; message: string }) => request<{ message: string }>('/api/cms/contact', { method: 'POST', body: JSON.stringify(data) }),

  // Authentication
  register: (data: Record<string, any>) => request<{ token: string; user: User }>('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: Record<string, any>) => request<{ token?: string; user?: User; requiresTwoFactor?: boolean; message?: string }>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request<{ user: User; wallets: Wallet[] }>('/api/auth/me'),
  setupTwoFactor: () => request<{ secret: string; qrCodeUrl: string }>('/api/auth/2fa/setup', { method: 'POST' }),
  toggleTwoFactor: (enable: boolean, code?: string) => request<{ user: User; message: string }>('/api/auth/2fa/toggle', { method: 'POST', body: JSON.stringify({ enable, code }) }),
  requestPasswordReset: (email: string) => request<{ message: string }>('/api/auth/password-reset/request', { method: 'POST', body: JSON.stringify({ email }) }),

  // User Dashboard & Wallets
  getWallets: () => request<Wallet[]>('/api/user/wallets'),
  getLedger: () => request<LedgerTransaction[]>('/api/user/ledger'),
  getLedgerTransactions: () => request<LedgerTransaction[]>('/api/user/ledger'),
  getActivityLogs: () => request<ActivityLog[]>('/api/user/activity'),
  submitKyc: (data: Record<string, any>) => request<{ message: string; kyc: KycSubmission }>('/api/user/kyc', { method: 'POST', body: JSON.stringify(data) }),

  // Investments
  getPlans: () => request<InvestmentPlan[]>('/api/investments/plans'),
  getMyInvestments: () => request<Investment[]>('/api/investments/my'),
  getInvestments: () => request<Investment[]>('/api/investments/my'),
  createInvestment: (data: { planId: string; amount: number; currency: string; compoundPreference: string }) => request<{ message: string; investment: Investment }>('/api/investments/create', { method: 'POST', body: JSON.stringify(data) }),
  updateCompoundPreference: (id: string, compoundPreference: string) => request<{ message: string; investment: Investment }>(`/api/investments/${id}/compound`, { method: 'PATCH', body: JSON.stringify({ compoundPreference }) }),
  triggerYieldDemo: () => request<{ message: string }>('/api/investments/trigger-yield', { method: 'POST' }),

  // Financial Deposits & Withdrawals
  getBankAccounts: () => request<BankAccount[]>('/api/financial/bank-accounts'),
  submitCryptoDeposit: (data: { amount: number; currency: string; txHash: string }) => request<{ message: string; deposit: Deposit }>('/api/financial/deposits/crypto', { method: 'POST', body: JSON.stringify(data) }),
  submitBankDeposit: (data: { amount: number; currency: string; bankAccountId: string; referenceNumber: string; proofImageUrl?: string }) => request<{ message: string; deposit: Deposit }>('/api/financial/deposits/bank', { method: 'POST', body: JSON.stringify(data) }),
  createDepositRequest: (data: any) => {
    if (data.txHash) {
      return request<{ message: string; deposit: Deposit }>('/api/financial/deposits/crypto', { method: 'POST', body: JSON.stringify(data) });
    }
    return request<{ message: string; deposit: Deposit }>('/api/financial/deposits/bank', { method: 'POST', body: JSON.stringify({ amount: data.amount, currency: data.currency, bankAccountId: 'bank-1', referenceNumber: data.bankReference || 'REF', proofImageUrl: data.proofImage }) });
  },
  getMyDeposits: () => request<Deposit[]>('/api/financial/deposits/my'),
  getDepositRequests: () => request<Deposit[]>('/api/financial/deposits/my'),
  requestWithdrawal: (data: { amount: number; currency: string; method: string; payoutAddressOrBank: string }) => request<{ message: string; withdrawal: Withdrawal; updatedWallet: Wallet }>('/api/financial/withdrawals/request', { method: 'POST', body: JSON.stringify(data) }),
  createWithdrawalRequest: (data: any) => request<{ message: string; withdrawal: Withdrawal; updatedWallet: Wallet }>('/api/financial/withdrawals/request', { method: 'POST', body: JSON.stringify({ amount: data.amount, currency: data.currency, method: data.methodType?.toLowerCase() || 'crypto', payoutAddressOrBank: data.destinationAddress }) }),
  getMyWithdrawals: () => request<Withdrawal[]>('/api/financial/withdrawals/my'),
  getWithdrawalRequests: () => request<Withdrawal[]>('/api/financial/withdrawals/my'),

  // Admin Panel
  getAdminStats: () => request<{
    totalUsers: number;
    pendingKyc: number;
    totalDepositsUsd: number;
    pendingDeposits: number;
    totalWithdrawalsUsd: number;
    pendingWithdrawals: number;
    totalInvestedCapital: number;
    totalProfitsPaid: number;
    activeInvestmentsCount: number;
  }>('/api/admin/stats'),
  getAdminUsers: () => request<User[]>('/api/admin/users'),
  updateAdminUserStatus: (id: string, data: { isSuspended?: boolean; kycStatus?: string; internalNotes?: string }) => request<{ message: string; user: User }>(`/api/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),
  updateUserKycStatus: (userId: string, kycStatus: string) => request<{ message: string; user: User }>(`/api/admin/users/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ kycStatus }) }),
  adjustUserBalance: (data: { userId: string; currency: string; amount: number; type: 'CREDIT' | 'DEBIT'; reason: string }) => request<{ message: string }>(`/api/admin/users/${data.userId}/status`, { method: 'PATCH', body: JSON.stringify({ internalNotes: `Adjusted ${data.type} ${data.amount} ${data.currency}: ${data.reason}` }) }),
  getAdminDeposits: () => request<Deposit[]>('/api/admin/deposits'),
  updateAdminDeposit: (id: string, data: { status: 'approved' | 'rejected'; adminNotes?: string }) => request<{ message: string; deposit: Deposit }>(`/api/admin/deposits/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  reviewDepositRequest: (depositId: string, status: 'approved' | 'rejected') => request<{ message: string; deposit: Deposit }>(`/api/admin/deposits/${depositId}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  getAdminWithdrawals: () => request<Withdrawal[]>('/api/admin/withdrawals'),
  updateAdminWithdrawal: (id: string, data: { status: 'approved' | 'rejected'; txHash?: string; adminNotes?: string }) => request<{ message: string; withdrawal: Withdrawal }>(`/api/admin/withdrawals/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  reviewWithdrawalRequest: (withdrawalId: string, status: 'approved' | 'rejected') => request<{ message: string; withdrawal: Withdrawal }>(`/api/admin/withdrawals/${withdrawalId}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  getAdminKyc: () => request<KycSubmission[]>('/api/admin/kyc'),
  updateAdminKyc: (id: string, data: { status: 'approved' | 'rejected'; rejectionReason?: string }) => request<{ message: string; kyc: KycSubmission }>(`/api/admin/kyc/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  saveAdminPlan: (plan: Partial<InvestmentPlan>) => request<{ message: string; plan: InvestmentPlan }>('/api/admin/plans', { method: 'POST', body: JSON.stringify(plan) }),
  createPlan: (plan: Partial<InvestmentPlan>) => request<{ message: string; plan: InvestmentPlan }>('/api/admin/plans', { method: 'POST', body: JSON.stringify(plan) }),
  updatePlan: (id: string, plan: Partial<InvestmentPlan>) => request<{ message: string; plan: InvestmentPlan }>('/api/admin/plans', { method: 'POST', body: JSON.stringify({ id, ...plan }) }),
  deleteAdminPlan: (id: string) => request<{ message: string }>(`/api/admin/plans/${id}`, { method: 'DELETE' }),
  saveAdminBankAccount: (bank: Partial<BankAccount>) => request<{ message: string; bankAccount: BankAccount }>('/api/admin/bank-accounts', { method: 'POST', body: JSON.stringify(bank) }),
  deleteAdminBankAccount: (id: string) => request<{ message: string }>(`/api/admin/bank-accounts/${id}`, { method: 'DELETE' }),
  updateAdminCms: (cms: Partial<CmsPage>) => request<{ message: string; cms: CmsPage }>('/api/admin/cms', { method: 'PATCH', body: JSON.stringify(cms) }),
  updateCmsContent: (cms: Partial<CmsPage>) => request<{ message: string; cms: CmsPage }>('/api/admin/cms', { method: 'PATCH', body: JSON.stringify(cms) }),
  updateAdminSettings: (settings: Partial<SystemSettings>) => request<{ message: string; settings: SystemSettings }>('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(settings) }),
  updateSystemSettings: (settings: Partial<SystemSettings>) => request<{ message: string; settings: SystemSettings }>('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(settings) }),
  switchAdminTemplate: (activeTemplate: TemplateType) => request<{ message: string; settings: SystemSettings }>('/api/admin/template', { method: 'PATCH', body: JSON.stringify({ activeTemplate }) }),
  switchAdminLoader: (activeLoader: LoaderType) => request<{ message: string; settings: SystemSettings }>('/api/admin/loader', { method: 'PATCH', body: JSON.stringify({ activeLoader }) }),
  getAdminAuditLogs: () => request<AuditLog[]>('/api/admin/audit-logs'),

};
