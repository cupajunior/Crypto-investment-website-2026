import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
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
  SystemSettings,
  CmsPage,
  FaqItem,
  Testimonial,
  CurrencyType
} from '../src/types';

interface DatabaseSchema {
  users: User[];
  passwords: Record<string, string>; // userId -> hashedPassword
  wallets: Record<string, Wallet[]>; // userId -> Wallet[]
  ledger: LedgerTransaction[];
  plans: InvestmentPlan[];
  investments: Investment[];
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  bankAccounts: BankAccount[];
  kycSubmissions: KycSubmission[];
  activityLogs: ActivityLog[];
  auditLogs: AuditLog[];
  settings: SystemSettings;
  cms: CmsPage;
  faqs: FaqItem[];
  testimonials: Testimonial[];
  subscribers: string[];
  translations: Record<string, Record<string, string>>;
}

const DB_FILE = path.join(process.cwd(), 'data', 'database.json');

// Helper to hash password
export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

// Initial seed builder
function buildInitialData(): DatabaseSchema {
  const adminId = 'usr_admin_01';
  const investorId = 'usr_investor_01';

  const adminPassHash = hashPassword('admin123');
  const investorPassHash = hashPassword('password123');

  const now = new Date().toISOString();

  const users: User[] = [
    {
      id: adminId,
      fullName: 'CoinAstra Admin',
      username: 'admin',
      email: 'admin@coinastra.com',
      phone: '+1 (800) 555-0199',
      country: 'United States',
      role: 'admin',
      isVerified: true,
      kycStatus: 'verified',
      isTwoFactorEnabled: false,
      isSuspended: false,
      referralCode: 'ASTRA-ADMIN',
      createdAt: now,
    },
    {
      id: investorId,
      fullName: 'Alexander Vance',
      username: 'alexvance',
      email: 'investor@coinastra.com',
      phone: '+1 (415) 892-3011',
      country: 'United States',
      role: 'client',
      isVerified: true,
      kycStatus: 'verified',
      isTwoFactorEnabled: true,
      twoFactorSecret: 'JBSWY3DPEHPK3PXP',
      isSuspended: false,
      referralCode: 'ASTRA-VANCE',
      createdAt: now,
    }
  ];

  const passwords: Record<string, string> = {
    [adminId]: adminPassHash,
    [investorId]: investorPassHash
  };

  const currencies: CurrencyType[] = ['USD', 'BTC', 'ETH', 'USDT', 'USDC', 'BNB', 'SOL'];

  const wallets: Record<string, Wallet[]> = {
    [adminId]: currencies.map(c => ({ currency: c, balance: 1000000, onHold: 0 })),
    [investorId]: [
      { currency: 'USD', balance: 12500, onHold: 0 },
      { currency: 'USDT', balance: 25000, onHold: 0 },
      { currency: 'BTC', balance: 0.85, onHold: 0 },
      { currency: 'ETH', balance: 4.2, onHold: 0 },
      { currency: 'USDC', balance: 5000, onHold: 0 },
      { currency: 'BNB', balance: 12.5, onHold: 0 },
      { currency: 'SOL', balance: 85, onHold: 0 },
    ]
  };

  const ledger: LedgerTransaction[] = [
    {
      id: 'tx_init_01',
      userId: investorId,
      amount: 25000,
      currency: 'USDT',
      type: 'DEPOSIT',
      prevBalance: 0,
      newBalance: 25000,
      status: 'COMPLETED',
      reference: '0x8f2a...91bc',
      description: 'Initial verified USDT deposit from external Web3 wallet',
      timestamp: new Date(Date.now() - 7 * 86400000).toISOString()
    },
    {
      id: 'tx_init_02',
      userId: investorId,
      amount: 10000,
      currency: 'USD',
      type: 'DEPOSIT',
      prevBalance: 0,
      newBalance: 10000,
      status: 'COMPLETED',
      reference: 'BANK-WIRE-88190',
      description: 'Institutional wire deposit from JPMorgan Chase Account',
      timestamp: new Date(Date.now() - 5 * 86400000).toISOString()
    }
  ];

  const plans: InvestmentPlan[] = [
    {
      id: 'plan_starter',
      name: 'Starter Alpha Yield',
      description: 'Ideal for emerging investors seeking steady crypto compound returns.',
      minAmount: 100,
      maxAmount: 4999,
      durationDays: 15,
      dailyReturnPercent: 1.8,
      capitalBack: true,
      compoundAvailable: true,
      minCompoundAmount: 50,
      status: 'active',
      displayOrder: 1,
      isFeatured: false
    },
    {
      id: 'plan_pro',
      name: 'Pro Astra Quantum',
      description: 'Accelerated yield strategy powered by automated high-frequency arbitrage algorithms.',
      minAmount: 5000,
      maxAmount: 24999,
      durationDays: 30,
      dailyReturnPercent: 2.5,
      capitalBack: true,
      compoundAvailable: true,
      minCompoundAmount: 100,
      status: 'active',
      displayOrder: 2,
      isFeatured: true
    },
    {
      id: 'plan_apex',
      name: 'Institutional Apex',
      description: 'High-volume institutional vault offering maximum daily compounding interest.',
      minAmount: 25000,
      maxAmount: 249999,
      durationDays: 60,
      dailyReturnPercent: 3.2,
      capitalBack: true,
      compoundAvailable: true,
      minCompoundAmount: 250,
      status: 'active',
      displayOrder: 3,
      isFeatured: false
    },
    {
      id: 'plan_vip',
      name: 'Sovereign VIP Treasury',
      description: 'Bespoke high-net-worth portfolio management with dedicated yield optimization.',
      minAmount: 250000,
      maxAmount: 1000000,
      durationDays: 90,
      dailyReturnPercent: 4.0,
      capitalBack: true,
      compoundAvailable: true,
      minCompoundAmount: 1000,
      status: 'active',
      displayOrder: 4,
      isFeatured: false
    }
  ];

  const investments: Investment[] = [
    {
      id: 'inv_01',
      userId: investorId,
      planId: 'plan_pro',
      planName: 'Pro Astra Quantum',
      principalAmount: 10000,
      currency: 'USDT',
      dailyReturnPercent: 2.5,
      durationDays: 30,
      daysPassed: 6,
      totalEarned: 1500,
      compoundPreference: 'PAY_TO_WALLET',
      capitalBack: true,
      status: 'active',
      startDate: new Date(Date.now() - 6 * 86400000).toISOString(),
      maturityDate: new Date(Date.now() + 24 * 86400000).toISOString(),
      lastPayoutDate: new Date(Date.now() - 86400000).toISOString()
    }
  ];

  const deposits: Deposit[] = [
    {
      id: 'dep_01',
      userId: investorId,
      userName: 'Alexander Vance',
      userEmail: 'investor@coinastra.com',
      amount: 25000,
      currency: 'USDT',
      method: 'crypto',
      depositAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      txHash: '0x8f2a339418bc00192eabef119028a38190338109312893819238',
      status: 'approved',
      adminNotes: 'Verified on Etherscan block #1982310',
      createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 7 * 86400000).toISOString()
    }
  ];

  const withdrawals: Withdrawal[] = [];

  const bankAccounts: BankAccount[] = [
    {
      id: 'bank_01',
      bankName: 'JPMorgan Chase Bank, N.A.',
      accountName: 'CoinAstra Treasury Corp',
      accountNumber: '48810293812',
      routingOrSwift: 'CHASUS33XXX',
      currency: 'USD',
      instructions: 'Please include your Account ID as reference in the wire transfer memo field.',
      status: 'active',
      displayOrder: 1
    },
    {
      id: 'bank_02',
      bankName: 'Standard Chartered Bank',
      accountName: 'CoinAstra Financial Global Ltd',
      accountNumber: '992018239011',
      routingOrSwift: 'SCBLGB2L',
      currency: 'USDT',
      instructions: 'SWIFT wire transfer for international client deposits.',
      status: 'active',
      displayOrder: 2
    }
  ];

  const kycSubmissions: KycSubmission[] = [
    {
      id: 'kyc_01',
      userId: investorId,
      userName: 'Alexander Vance',
      userEmail: 'investor@coinastra.com',
      docType: 'passport',
      docNumber: 'P89210398',
      frontImageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80',
      selfieUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      proofOfAddressUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
      status: 'approved',
      submittedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
      reviewedAt: new Date(Date.now() - 10 * 86400000).toISOString()
    }
  ];

  const activityLogs: ActivityLog[] = [
    {
      id: 'act_01',
      userId: investorId,
      action: 'LOGIN',
      details: 'Successful user authentication from 192.168.1.45',
      ipAddress: '192.168.1.45',
      timestamp: new Date().toISOString()
    }
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'aud_01',
      adminId: adminId,
      adminEmail: 'admin@coinastra.com',
      action: 'SYSTEM_BOOT',
      targetType: 'cms',
      targetId: 'sys_01',
      details: 'Platform initialized with default institutional templates and crypto yield plans.',
      timestamp: new Date().toISOString()
    }
  ];

  const settings: SystemSettings = {
    siteName: 'CoinAstra',
    tagline: 'Institutional Cryptocurrency Investment Platform',
    activeTemplate: 'institutional',
    activeLoader: 'orbit',
    defaultCurrency: 'USDT',
    minDepositUsd: 100,
    minWithdrawalUsd: 50,
    withdrawalFeePercent: 1.0,
    referralBonusPercent: 5.0,
    allowRegistrations: true,
    requireKycForWithdrawal: true,
    maintenanceMode: false,
    contactEmail: 'support@coinastra.com',
    contactPhone: '+1 (800) 264-6278',
    officeAddress: '100 Financial Center Blvd, Suite 400, New York, NY 10005'
  };

  const cms: CmsPage = {
    heroTitle: 'Next-Generation Crypto Yield & Wealth Engine',
    heroSubtitle: 'Institutional-grade security, automated algorithmic yield strategies, and multi-asset wallet management for global crypto investors.',
    aboutText: 'CoinAstra is a premier quantitative crypto investment platform engineered to deliver algorithmic yield generation, capital preservation, and seamless liquidity across major digital assets.',
    missionText: 'To democratize access to institutional quantitative strategies while upholding uncompromising standards of transparency, security, and asset custody.',
    visionText: 'Empowering individual and institutional clients worldwide to compound digital wealth with algorithmic precision.',
    securityApproach: 'Multi-signature cold custody vaults, real-time automated ledger auditing, hardware security module (HSM) encryption, and strict regulatory compliance.',
    investmentPhilosophy: 'Risk-weighted asset allocation, market-neutral liquidity provision, and automated compounding with zero performance drift.',
    termsOfService: 'CoinAstra Terms of Service outline the legal agreement between client account holders and CoinAstra Global Treasury Ltd. All funds deposited are allocated to verified yield vaults according to selected plan parameters.',
    privacyPolicy: 'CoinAstra values client data confidentiality. All personal identity documents collected during KYC verification are encrypted at rest using AES-256 and stored in secure offline private vaults.',
    riskDisclosure: 'Cryptocurrency markets carry intrinsic price volatility. While CoinAstra employs risk-hedged quantitative strategies, past performance is not a guarantee of future returns.',
    cookiePolicy: 'We use essential cookies strictly required for session security, rate limiting, and 2FA authentication.',
    investmentDisclaimer: 'Content provided on the CoinAstra platform is for informational and account management purposes only and does not constitute financial advice.'
  };

  const faqs: FaqItem[] = [
    {
      id: 'faq_01',
      category: 'General',
      question: 'What is CoinAstra and how does it generate yield?',
      answer: 'CoinAstra is a automated cryptocurrency investment platform that deploys client capital into market-neutral arbitrage, cross-exchange liquidity pools, and algorithmic yield farming.',
      displayOrder: 1,
      isActive: true
    },
    {
      id: 'faq_02',
      category: 'Deposits & Withdrawals',
      question: 'How fast are crypto deposits and withdrawals processed?',
      answer: 'Crypto deposits are automatically recognized upon required blockchain network confirmations (12 blocks for BTC, 15 for ETH/ERC20). Withdrawal requests are processed within 1 to 12 hours following automated compliance verification.',
      displayOrder: 2,
      isActive: true
    },
    {
      id: 'faq_03',
      category: 'Investments',
      question: 'Can I choose how my profits are paid?',
      answer: 'Yes! CoinAstra supports three payout modes: Direct Wallet Payouts, Auto-Reinvestment, or Adding Earnings directly to your Principal for accelerated daily compounding.',
      displayOrder: 3,
      isActive: true
    },
    {
      id: 'faq_04',
      category: 'Security',
      question: 'Are my funds and documents secure?',
      answer: 'Yes. 98% of platform assets are secured in multi-signature cold storage vaults. KYC verification documents are encrypted and kept in isolated private storage.',
      displayOrder: 4,
      isActive: true
    }
  ];

  const testimonials: Testimonial[] = [
    {
      id: 'test_01',
      name: 'Marcus Thorne',
      role: 'Portfolio Manager',
      country: 'United Kingdom',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      rating: 5,
      comment: 'The Pro Astra Quantum plan delivered consistent 2.5% daily compounding yields right into my USDT balance. The ledger transparency is unmatched.',
      verifiedDeposit: '$50,000 USDT'
    },
    {
      id: 'test_02',
      name: 'Elena Rostova',
      role: 'Private Investor',
      country: 'Switzerland',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      rating: 5,
      comment: 'CoinAstra’s dark luxury UI and automated payouts make managing my crypto portfolio effortless. Withdrawals execute swiftly without hassle.',
      verifiedDeposit: '$120,000 USDC'
    },
    {
      id: 'test_03',
      name: 'David K. Chen',
      role: 'Fintech Founder',
      country: 'Singapore',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      rating: 5,
      comment: 'As a crypto engineer, I appreciate the double-entry ledger architecture and multi-asset wallet isolation. Exceptional platform quality.',
      verifiedDeposit: '3.5 BTC'
    }
  ];

  const subscribers = ['investor@coinastra.com', 'vip@client.io'];

  const translations: Record<string, Record<string, string>> = {
    en: {
      'nav.home': 'Home',
      'nav.about': 'About Us',
      'nav.plans': 'Investment Plans',
      'nav.markets': 'Live Markets',
      'nav.faq': 'FAQ',
      'nav.contact': 'Contact',
      'nav.login': 'Client Login',
      'nav.register': 'Get Started',
      'hero.badge': 'Institutional Grade Crypto Yield Platform',
      'btn.investNow': 'Start Investing',
      'btn.viewPlans': 'Explore Plans',
      'btn.calculator': 'Yield Calculator',
      'dash.overview': 'Dashboard Overview',
      'dash.totalBalance': 'Total Portfolio Value',
      'dash.activeInvestments': 'Active Capital',
      'dash.totalProfit': 'Total Profit Earned',
      'dash.pendingWithdrawals': 'Pending Payouts'
    },
    es: {
      'nav.home': 'Inicio',
      'nav.about': 'Nosotros',
      'nav.plans': 'Planes de Inversión',
      'nav.markets': 'Mercados en Vivo',
      'nav.faq': 'Preguntas',
      'nav.contact': 'Contacto',
      'nav.login': 'Ingresar',
      'nav.register': 'Registrarse',
      'hero.badge': 'Plataforma de Rendimiento Cripto Institucional',
      'btn.investNow': 'Empezar a Invertir',
      'btn.viewPlans': 'Ver Planes',
      'btn.calculator': 'Calculadora de Rendimiento',
      'dash.overview': 'Resumen del Panel',
      'dash.totalBalance': 'Valor Total del Portafolio',
      'dash.activeInvestments': 'Capital Activo',
      'dash.totalProfit': 'Ganancia Total Ganada',
      'dash.pendingWithdrawals': 'Pagos Pendientes'
    },
    fr: {
      'nav.home': 'Accueil',
      'nav.about': 'À propos',
      'nav.plans': 'Offres d\'Investissement',
      'nav.markets': 'Marchés en Direct',
      'nav.faq': 'FAQ',
      'nav.contact': 'Contact',
      'nav.login': 'Connexion',
      'nav.register': 'S\'inscrire',
      'hero.badge': 'Plateforme d\'Inversion Crypto Institutionnelle',
      'btn.investNow': 'Commencer à Investir',
      'btn.viewPlans': 'Voir les Offres',
      'btn.calculator': 'Calculateur de Rendement',
      'dash.overview': 'Aperçu du Tableau de Bord',
      'dash.totalBalance': 'Valeur Totale du Portefeuille',
      'dash.activeInvestments': 'Capital Actif',
      'dash.totalProfit': 'Bénéfice Total Gagné',
      'dash.pendingWithdrawals': 'Paiements en Attente'
    }
  };

  return {
    users,
    passwords,
    wallets,
    ledger,
    plans,
    investments,
    deposits,
    withdrawals,
    bankAccounts,
    kycSubmissions,
    activityLogs,
    auditLogs,
    settings,
    cms,
    faqs,
    testimonials,
    subscribers,
    translations
  };
}

class DatabaseEngine {
  private data: DatabaseSchema;

  constructor() {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
      } catch (err) {
        console.error('Error reading database file, re-building initial state:', err);
        this.data = buildInitialData();
        this.save();
      }
    } else {
      this.data = buildInitialData();
      this.save();
    }
  }

  public save(): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save database file:', err);
    }
  }

  // Getters
  public getUsers(): User[] { return this.data.users; }
  public getPasswordHash(userId: string): string | undefined { return this.data.passwords[userId]; }
  public setPasswordHash(userId: string, hash: string): void { this.data.passwords[userId] = hash; this.save(); }
  public getWallets(userId: string): Wallet[] {
    if (!this.data.wallets[userId]) {
      const currencies: CurrencyType[] = ['USD', 'BTC', 'ETH', 'USDT', 'USDC', 'BNB', 'SOL'];
      this.data.wallets[userId] = currencies.map(c => ({ currency: c, balance: 0, onHold: 0 }));
      this.save();
    }
    return this.data.wallets[userId];
  }

  public getWallet(userId: string, currency: CurrencyType): Wallet {
    const userWallets = this.getWallets(userId);
    let wallet = userWallets.find(w => w.currency === currency);
    if (!wallet) {
      wallet = { currency, balance: 0, onHold: 0 };
      userWallets.push(wallet);
      this.save();
    }
    return wallet;
  }

  public getLedger(userId?: string): LedgerTransaction[] {
    if (userId) {
      return this.data.ledger.filter(l => l.userId === userId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }
    return this.data.ledger.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public getPlans(): InvestmentPlan[] {
    return this.data.plans.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  public getInvestments(userId?: string): Investment[] {
    if (userId) {
      return this.data.investments.filter(i => i.userId === userId);
    }
    return this.data.investments;
  }

  public getDeposits(userId?: string): Deposit[] {
    if (userId) {
      return this.data.deposits.filter(d => d.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return this.data.deposits.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getWithdrawals(userId?: string): Withdrawal[] {
    if (userId) {
      return this.data.withdrawals.filter(w => w.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return this.data.withdrawals.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getBankAccounts(): BankAccount[] {
    return this.data.bankAccounts.sort((a, b) => a.displayOrder - b.displayOrder);
  }

  public getKycSubmissions(userId?: string): KycSubmission[] {
    if (userId) {
      return this.data.kycSubmissions.filter(k => k.userId === userId);
    }
    return this.data.kycSubmissions;
  }

  public getActivityLogs(userId?: string): ActivityLog[] {
    if (userId) {
      return this.data.activityLogs.filter(a => a.userId === userId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }
    return this.data.activityLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public getAuditLogs(): AuditLog[] {
    return this.data.auditLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public getSettings(): SystemSettings { return this.data.settings; }
  public getCms(): CmsPage { return this.data.cms; }
  public getFaqs(): FaqItem[] { return this.data.faqs.sort((a, b) => a.displayOrder - b.displayOrder); }
  public getTestimonials(): Testimonial[] { return this.data.testimonials; }
  public getSubscribers(): string[] { return this.data.subscribers; }
  public getTranslations(lang: string = 'en'): Record<string, string> { return this.data.translations[lang] || this.data.translations['en'] || {}; }

  // Setters & Mutators
  public updateSettings(updates: Partial<SystemSettings>): SystemSettings {
    this.data.settings = { ...this.data.settings, ...updates };
    this.save();
    return this.data.settings;
  }

  public updateCms(updates: Partial<CmsPage>): CmsPage {
    this.data.cms = { ...this.data.cms, ...updates };
    this.save();
    return this.data.cms;
  }

  public addSubscriber(email: string): boolean {
    if (!this.data.subscribers.includes(email)) {
      this.data.subscribers.push(email);
      this.save();
      return true;
    }
    return false;
  }

  public addUser(user: User, passwordHash: string): User {
    this.data.users.push(user);
    this.data.passwords[user.id] = passwordHash;
    // initialize wallets
    this.getWallets(user.id);
    this.save();
    return user;
  }

  public updateUser(userId: string, updates: Partial<User>): User | null {
    const idx = this.data.users.findIndex(u => u.id === userId);
    if (idx === -1) return null;
    this.data.users[idx] = { ...this.data.users[idx], ...updates };
    this.save();
    return this.data.users[idx];
  }

  public addActivityLog(log: Omit<ActivityLog, 'id' | 'timestamp'>): ActivityLog {
    const newLog: ActivityLog = {
      ...log,
      id: `act_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString()
    };
    this.data.activityLogs.push(newLog);
    this.save();
    return newLog;
  }

  public addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): AuditLog {
    const newLog: AuditLog = {
      ...log,
      id: `aud_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString()
    };
    this.data.auditLogs.push(newLog);
    this.save();
    return newLog;
  }

  // Double-Entry Ledger Transaction Mutation
  public recordLedgerEntry(params: {
    userId: string;
    amount: number;
    currency: CurrencyType;
    type: LedgerTransaction['type'];
    reference: string;
    description: string;
  }): { ledgerTx: LedgerTransaction; updatedWallet: Wallet } {
    const wallet = this.getWallet(params.userId, params.currency);
    const prevBalance = wallet.balance;
    let newBalance = prevBalance;

    if (params.type === 'DEPOSIT' || params.type === 'PROFIT_CREDIT' || params.type === 'CAPITAL_RETURN' || params.type === 'COMPOUND_CREDIT' || params.type === 'WITHDRAWAL_REFUND') {
      newBalance = prevBalance + params.amount;
    } else if (params.type === 'INVESTMENT_DEBIT' || params.type === 'WITHDRAWAL_HOLD') {
      if (prevBalance < params.amount) {
        throw new Error(`Insufficient ${params.currency} balance for this transaction.`);
      }
      newBalance = prevBalance - params.amount;
      if (params.type === 'WITHDRAWAL_HOLD') {
        wallet.onHold += params.amount;
      }
    } else if (params.type === 'WITHDRAWAL') {
      // Amount was already placed on hold during WITHDRAWAL_HOLD
      if (wallet.onHold < params.amount) {
        throw new Error(`Invalid hold balance state for withdrawal completion.`);
      }
      wallet.onHold -= params.amount;
      // Balance was already deducted during HOLD creation
    }

    wallet.balance = newBalance;

    const ledgerTx: LedgerTransaction = {
      id: `tx_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      userId: params.userId,
      amount: params.amount,
      currency: params.currency,
      type: params.type,
      prevBalance,
      newBalance,
      status: 'COMPLETED',
      reference: params.reference,
      description: params.description,
      timestamp: new Date().toISOString()
    };

    this.data.ledger.push(ledgerTx);
    this.save();
    return { ledgerTx, updatedWallet: wallet };
  }

  // Plans Management
  public savePlan(plan: InvestmentPlan): InvestmentPlan {
    const idx = this.data.plans.findIndex(p => p.id === plan.id);
    if (idx >= 0) {
      this.data.plans[idx] = plan;
    } else {
      this.data.plans.push(plan);
    }
    this.save();
    return plan;
  }

  public deletePlan(planId: string): boolean {
    const initial = this.data.plans.length;
    this.data.plans = this.data.plans.filter(p => p.id !== planId);
    this.save();
    return this.data.plans.length < initial;
  }

  // Investments Management
  public createInvestment(investment: Investment): Investment {
    this.data.investments.push(investment);
    this.save();
    return investment;
  }

  public updateInvestment(investmentId: string, updates: Partial<Investment>): Investment | null {
    const idx = this.data.investments.findIndex(i => i.id === investmentId);
    if (idx < 0) return null;
    this.data.investments[idx] = { ...this.data.investments[idx], ...updates };
    this.save();
    return this.data.investments[idx];
  }

  // Deposits & Withdrawals
  public createDeposit(deposit: Deposit): Deposit {
    this.data.deposits.push(deposit);
    this.save();
    return deposit;
  }

  public updateDeposit(depositId: string, updates: Partial<Deposit>): Deposit | null {
    const idx = this.data.deposits.findIndex(d => d.id === depositId);
    if (idx < 0) return null;
    this.data.deposits[idx] = { ...this.data.deposits[idx], ...updates, updatedAt: new Date().toISOString() };
    this.save();
    return this.data.deposits[idx];
  }

  public createWithdrawal(withdrawal: Withdrawal): Withdrawal {
    this.data.withdrawals.push(withdrawal);
    this.save();
    return withdrawal;
  }

  public updateWithdrawal(withdrawalId: string, updates: Partial<Withdrawal>): Withdrawal | null {
    const idx = this.data.withdrawals.findIndex(w => w.id === withdrawalId);
    if (idx < 0) return null;
    this.data.withdrawals[idx] = { ...this.data.withdrawals[idx], ...updates, updatedAt: new Date().toISOString() };
    this.save();
    return this.data.withdrawals[idx];
  }

  // Bank Accounts
  public saveBankAccount(account: BankAccount): BankAccount {
    const idx = this.data.bankAccounts.findIndex(b => b.id === account.id);
    if (idx >= 0) {
      this.data.bankAccounts[idx] = account;
    } else {
      this.data.bankAccounts.push(account);
    }
    this.save();
    return account;
  }

  public deleteBankAccount(id: string): boolean {
    const initial = this.data.bankAccounts.length;
    this.data.bankAccounts = this.data.bankAccounts.filter(b => b.id !== id);
    this.save();
    return this.data.bankAccounts.length < initial;
  }

  // KYC
  public saveKycSubmission(kyc: KycSubmission): KycSubmission {
    const idx = this.data.kycSubmissions.findIndex(k => k.id === kyc.id);
    if (idx >= 0) {
      this.data.kycSubmissions[idx] = kyc;
    } else {
      this.data.kycSubmissions.push(kyc);
    }
    this.save();
    return kyc;
  }

  // FAQs
  public saveFaq(faq: FaqItem): FaqItem {
    const idx = this.data.faqs.findIndex(f => f.id === faq.id);
    if (idx >= 0) {
      this.data.faqs[idx] = faq;
    } else {
      this.data.faqs.push(faq);
    }
    this.save();
    return faq;
  }

  public deleteFaq(id: string): boolean {
    const initial = this.data.faqs.length;
    this.data.faqs = this.data.faqs.filter(f => f.id !== id);
    this.save();
    return this.data.faqs.length < initial;
  }
}

export const db = new DatabaseEngine();
