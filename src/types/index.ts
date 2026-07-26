export type TemplateType = 'institutional' | 'web3' | 'wealth';

export type LoaderType = 'orbit' | 'nodes' | 'ring' | 'blockchain' | 'geometric' | 'minimal';

export type UserRole = 'client' | 'admin';

export type CurrencyType = 'USD' | 'BTC' | 'ETH' | 'USDT' | 'USDC' | 'BNB' | 'SOL';

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  country: string;
  role: UserRole;
  isVerified: boolean;
  kycStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  kycRejectionReason?: string;
  isTwoFactorEnabled: boolean;
  twoFactorSecret?: string;
  isSuspended: boolean;
  referralCode: string;
  referredBy?: string;
  internalNotes?: string;
  createdAt: string;
}

export interface Wallet {
  currency: CurrencyType;
  balance: number;
  onHold: number;
}

export interface LedgerTransaction {
  id: string;
  userId: string;
  amount: number;
  currency: CurrencyType;
  type: 'DEPOSIT' | 'WITHDRAWAL_HOLD' | 'WITHDRAWAL' | 'WITHDRAWAL_REFUND' | 'INVESTMENT_DEBIT' | 'PROFIT_CREDIT' | 'CAPITAL_RETURN' | 'COMPOUND_CREDIT';
  prevBalance: number;
  newBalance: number;
  status: 'COMPLETED' | 'PENDING' | 'REJECTED';
  reference: string;
  description: string;
  timestamp: string;
}

export interface InvestmentPlan {
  id: string;
  name: string;
  description: string;
  minAmount: number;
  maxAmount: number;
  durationDays: number;
  dailyReturnPercent: number;
  capitalBack: boolean;
  compoundAvailable: boolean;
  minCompoundAmount?: number;
  status: 'active' | 'inactive';
  displayOrder: number;
  isFeatured: boolean;
}

export interface Investment {
  id: string;
  userId: string;
  planId: string;
  planName: string;
  principalAmount: number;
  currency: CurrencyType;
  dailyReturnPercent: number;
  durationDays: number;
  daysPassed: number;
  totalEarned: number;
  compoundPreference: 'PAY_TO_WALLET' | 'AUTO_REINVEST' | 'ADD_TO_PRINCIPAL';
  capitalBack: boolean;
  status: 'active' | 'completed' | 'cancelled';
  startDate: string;
  maturityDate: string;
  lastPayoutDate: string;
}

export type DepositRequest = Deposit;
export type WithdrawalRequest = Withdrawal;

export interface SystemStats {
  totalUsers: number;
  totalInvested: number;
  totalProfitsPaid: number;
  pendingDeposits: number;
  pendingWithdrawals: number;
  solvencyRatio?: number;
}

export interface Deposit {
  id: string;

  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  currency: CurrencyType;
  method: 'crypto' | 'bank';
  depositAddress?: string;
  txHash?: string;
  bankAccountId?: string;
  bankAccountDetails?: string;
  proofImageUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Withdrawal {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  currency: CurrencyType;
  method: 'crypto' | 'bank';
  payoutAddressOrBank: string;
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'cancelled';
  txHash?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  routingOrSwift: string;
  currency: CurrencyType;
  instructions: string;
  status: 'active' | 'inactive';
  displayOrder: number;
}

export interface KycSubmission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  docType: 'passport' | 'id_card' | 'drivers_license';
  docNumber: string;
  frontImageUrl: string;
  backImageUrl?: string;
  selfieUrl: string;
  proofOfAddressUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  details: string;
  ipAddress: string;
  timestamp: string;
}

export interface AuditLog {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  targetType: 'user' | 'deposit' | 'withdrawal' | 'plan' | 'cms' | 'template' | 'loader';
  targetId: string;
  details: string;
  timestamp: string;
}

export interface MarketCoin {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap: number;
  sparkline: number[];
}

export interface SystemSettings {
  siteName: string;
  tagline: string;
  activeTemplate: TemplateType;
  activeLoader: LoaderType;
  defaultCurrency: CurrencyType;
  minDepositUsd: number;
  minWithdrawalUsd: number;
  withdrawalFeePercent: number;
  referralBonusPercent: number;
  allowRegistrations: boolean;
  requireKycForWithdrawal: boolean;
  maintenanceMode: boolean;
  contactEmail: string;
  contactPhone: string;
  officeAddress: string;
}

export interface CmsPage {
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  missionText: string;
  visionText: string;
  securityApproach: string;
  investmentPhilosophy: string;
  termsOfService: string;
  privacyPolicy: string;
  riskDisclosure: string;
  cookiePolicy: string;
  investmentDisclaimer: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  displayOrder: number;
  isActive: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  country: string;
  avatarUrl: string;
  rating: number;
  comment: string;
  verifiedDeposit: string;
}
