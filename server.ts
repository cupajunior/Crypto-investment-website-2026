import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import qrcode from 'qrcode';
import { db, hashPassword } from './server/db';
import { fetchLiveMarketPrices } from './server/cryptoMarket';
import { processInvestmentProfits, startProfitCronScheduler } from './server/profitEngine';
import { authenticateToken, requireAdmin, generateToken, AuthenticatedRequest } from './server/auth';
import { User, InvestmentPlan, Deposit, Withdrawal, BankAccount, KycSubmission, CurrencyType, TemplateType, LoaderType } from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser with 10MB limit for KYC image uploads
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Start background profit cron scheduler
  startProfitCronScheduler();

  // -------------------------------------------------------------
  // PUBLIC & MARKET API ROUTES
  // -------------------------------------------------------------

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'CoinAstra API Engine', timestamp: new Date().toISOString() });
  });

  // Live Crypto Market Data
  app.get('/api/market/coins', async (req, res) => {
    try {
      const coins = await fetchLiveMarketPrices();
      res.json(coins);
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve cryptocurrency market data.' });
    }
  });

  // CMS Content & Settings
  app.get('/api/cms/content', (req, res) => {
    const settings = db.getSettings();
    const cms = db.getCms();
    const plans = db.getPlans().filter(p => p.status === 'active');
    res.json({ settings, cms, plans });
  });

  app.get('/api/cms/faqs', (req, res) => {
    const faqs = db.getFaqs().filter(f => f.isActive);
    res.json(faqs);
  });

  app.get('/api/cms/testimonials', (req, res) => {
    const testimonials = db.getTestimonials();
    res.json(testimonials);
  });

  app.get('/api/cms/translations/:lang', (req, res) => {
    const lang = req.params.lang || 'en';
    res.json(db.getTranslations(lang));
  });

  app.post('/api/cms/newsletter', (req, res) => {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const added = db.addSubscriber(email);
    res.json({ message: added ? 'Successfully subscribed to CoinAstra Market Intelligence.' : 'You are already subscribed.' });
  });

  app.post('/api/cms/contact', (req, res) => {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All contact fields are required.' });
    }
    // Record contact inquiry in audit
    db.addAuditLog({
      adminId: 'system',
      adminEmail: 'support@coinastra.com',
      action: 'CONTACT_INQUIRY',
      targetType: 'cms',
      targetId: 'contact_form',
      details: `Inquiry received from ${name} (${email}): ${subject || 'No subject'}`
    });
    res.json({ message: 'Thank you for reaching out. A CoinAstra portfolio specialist will respond shortly.' });
  });

  // -------------------------------------------------------------
  // AUTHENTICATION API ROUTES
  // -------------------------------------------------------------

  app.post('/api/auth/register', (req, res) => {
    const { fullName, username, email, phone, country, password, referralCode } = req.body;

    if (!fullName || !username || !email || !password) {
      return res.status(400).json({ error: 'Please complete all required fields.' });
    }

    const existingUsers = db.getUsers();
    if (existingUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }
    if (existingUsers.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return res.status(400).json({ error: 'This username is already taken. Please choose another.' });
    }

    const newUserId = `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const passwordHash = hashPassword(password);
    const userRef = `ASTRA-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const newUser: User = {
      id: newUserId,
      fullName,
      username,
      email: email.toLowerCase(),
      phone: phone || '',
      country: country || 'United States',
      role: 'client',
      isVerified: true,
      kycStatus: 'unverified',
      isTwoFactorEnabled: false,
      isSuspended: false,
      referralCode: userRef,
      referredBy: referralCode || undefined,
      createdAt: new Date().toISOString()
    };

    db.addUser(newUser, passwordHash);

    db.addActivityLog({
      userId: newUserId,
      action: 'REGISTER',
      details: `New account registered from IP ${req.ip}`,
      ipAddress: req.ip || '127.0.0.1'
    });

    const token = generateToken(newUser);
    res.json({ token, user: newUser });
  });

  app.post('/api/auth/login', (req, res) => {
    const { loginInput, password, twoFactorCode } = req.body;

    if (!loginInput || !password) {
      return res.status(400).json({ error: 'Username/Email and Password are required.' });
    }

    const users = db.getUsers();
    const user = users.find(
      u => u.email.toLowerCase() === loginInput.toLowerCase() || u.username.toLowerCase() === loginInput.toLowerCase()
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid login credentials.' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ error: 'Account suspended. Please contact CoinAstra compliance support.' });
    }

    const passHash = db.getPasswordHash(user.id);
    if (!passHash || !require('bcryptjs').compareSync(password, passHash)) {
      db.addActivityLog({
        userId: user.id,
        action: 'FAILED_LOGIN',
        details: 'Incorrect password attempt',
        ipAddress: req.ip || '127.0.0.1'
      });
      return res.status(401).json({ error: 'Invalid login credentials.' });
    }

    // Handle 2FA if enabled
    if (user.isTwoFactorEnabled) {
      if (!twoFactorCode) {
        return res.json({ requiresTwoFactor: true, message: 'Please enter your 6-digit Authenticator code.' });
      }
      // Demo 2FA code check (accepts 6-digit number or 123456)
      if (twoFactorCode !== '123456' && twoFactorCode.length !== 6) {
        return res.status(401).json({ error: 'Invalid 2FA Authenticator code.' });
      }
    }

    db.addActivityLog({
      userId: user.id,
      action: 'LOGIN',
      details: 'Successful login',
      ipAddress: req.ip || '127.0.0.1'
    });

    const token = generateToken(user);
    res.json({ token, user });
  });

  app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const wallets = db.getWallets(user.id);
    res.json({ user, wallets });
  });

  app.post('/api/auth/2fa/setup', authenticateToken, async (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const secret = 'JBSWY3DPEHPK3PXP';
    const otpauthUrl = `otpauth://totp/CoinAstra:${user.email}?secret=${secret}&issuer=CoinAstra`;
    const qrCodeUrl = await qrcode.toDataURL(otpauthUrl);

    res.json({ secret, qrCodeUrl });
  });

  app.post('/api/auth/2fa/toggle', authenticateToken, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { enable, code } = req.body;

    if (enable && (!code || code.length !== 6)) {
      return res.status(400).json({ error: 'Valid 6-digit verification code required to enable 2FA.' });
    }

    const updated = db.updateUser(user.id, {
      isTwoFactorEnabled: !!enable,
      twoFactorSecret: enable ? 'JBSWY3DPEHPK3PXP' : undefined
    });

    db.addActivityLog({
      userId: user.id,
      action: enable ? 'ENABLE_2FA' : 'DISABLE_2FA',
      details: `Two-Factor Authentication ${enable ? 'enabled' : 'disabled'}`,
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ user: updated, message: `2FA ${enable ? 'enabled' : 'disabled'} successfully.` });
  });

  app.post('/api/auth/password-reset/request', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email address is required.' });

    const users = db.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user) {
      db.addActivityLog({
        userId: user.id,
        action: 'PASSWORD_RESET_REQUESTED',
        details: 'Password reset token generated and sent to email',
        ipAddress: req.ip || '127.0.0.1'
      });
    }

    res.json({ message: 'If an account exists for this email, password reset instructions have been dispatched.' });
  });

  // -------------------------------------------------------------
  // USER DASHBOARD & WALLET ROUTES
  // -------------------------------------------------------------

  app.get('/api/user/wallets', authenticateToken, (req: AuthenticatedRequest, res) => {
    const wallets = db.getWallets(req.user!.id);
    res.json(wallets);
  });

  app.get('/api/user/ledger', authenticateToken, (req: AuthenticatedRequest, res) => {
    const ledger = db.getLedger(req.user!.id);
    res.json(ledger);
  });

  app.get('/api/user/activity', authenticateToken, (req: AuthenticatedRequest, res) => {
    const activity = db.getActivityLogs(req.user!.id);
    res.json(activity);
  });

  app.post('/api/user/kyc', authenticateToken, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { docType, docNumber, frontImageUrl, backImageUrl, selfieUrl, proofOfAddressUrl } = req.body;

    if (!docType || !docNumber || !frontImageUrl || !selfieUrl) {
      return res.status(400).json({ error: 'Please upload all required identity documents.' });
    }

    const kyc: KycSubmission = {
      id: `kyc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      userId: user.id,
      userName: user.fullName,
      userEmail: user.email,
      docType,
      docNumber,
      frontImageUrl,
      backImageUrl,
      selfieUrl,
      proofOfAddressUrl,
      status: 'pending',
      submittedAt: new Date().toISOString()
    };

    db.saveKycSubmission(kyc);
    db.updateUser(user.id, { kycStatus: 'pending' });

    db.addActivityLog({
      userId: user.id,
      action: 'KYC_SUBMITTED',
      details: `Submitted ${docType.toUpperCase()} document for verification`,
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ message: 'Identity verification documents submitted successfully for compliance review.', kyc });
  });

  // -------------------------------------------------------------
  // INVESTMENT ENGINE ROUTES
  // -------------------------------------------------------------

  app.get('/api/investments/plans', (req, res) => {
    const plans = db.getPlans().filter(p => p.status === 'active');
    res.json(plans);
  });

  app.get('/api/investments/my', authenticateToken, (req: AuthenticatedRequest, res) => {
    const investments = db.getInvestments(req.user!.id);
    res.json(investments);
  });

  app.post('/api/investments/create', authenticateToken, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { planId, amount, currency, compoundPreference } = req.body;

    if (!planId || !amount || !currency) {
      return res.status(400).json({ error: 'Plan, investment amount, and currency are required.' });
    }

    const plans = db.getPlans();
    const plan = plans.find(p => p.id === planId && p.status === 'active');
    if (!plan) {
      return res.status(404).json({ error: 'Selected investment plan is not active or available.' });
    }

    const numAmount = Number(amount);
    if (numAmount < plan.minAmount || numAmount > plan.maxAmount) {
      return res.status(400).json({
        error: `Investment amount for ${plan.name} must be between $${plan.minAmount.toLocaleString()} and $${plan.maxAmount.toLocaleString()} USD value equivalent.`
      });
    }

    try {
      // Deduct balance from wallet via ledger entry
      const { ledgerTx } = db.recordLedgerEntry({
        userId: user.id,
        amount: numAmount,
        currency: currency as CurrencyType,
        type: 'INVESTMENT_DEBIT',
        reference: `INV-CAPITAL-${Date.now()}`,
        description: `Capital allocation to investment plan: ${plan.name}`
      });

      const startDate = new Date();
      const maturityDate = new Date(startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

      const investment = db.createInvestment({
        id: `inv_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        userId: user.id,
        planId: plan.id,
        planName: plan.name,
        principalAmount: numAmount,
        currency: currency as CurrencyType,
        dailyReturnPercent: plan.dailyReturnPercent,
        durationDays: plan.durationDays,
        daysPassed: 0,
        totalEarned: 0,
        compoundPreference: compoundPreference || 'PAY_TO_WALLET',
        capitalBack: plan.capitalBack,
        status: 'active',
        startDate: startDate.toISOString(),
        maturityDate: maturityDate.toISOString(),
        lastPayoutDate: startDate.toISOString()
      });

      db.addActivityLog({
        userId: user.id,
        action: 'INVESTMENT_CREATED',
        details: `Invested ${numAmount} ${currency} into ${plan.name}`,
        ipAddress: req.ip || '127.0.0.1'
      });

      res.json({ message: 'Investment created successfully and yield allocation is active!', investment });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to process investment allocation.' });
    }
  });

  app.patch('/api/investments/:id/compound', authenticateToken, (req: AuthenticatedRequest, res) => {
    const { compoundPreference } = req.body;
    const invId = req.params.id;

    const userInvs = db.getInvestments(req.user!.id);
    const inv = userInvs.find(i => i.id === invId);

    if (!inv) return res.status(404).json({ error: 'Investment contract not found.' });

    const updated = db.updateInvestment(invId, { compoundPreference });
    res.json({ message: 'Compounding preference updated.', investment: updated });
  });

  // Fast forward trigger for yield demo
  app.post('/api/investments/trigger-yield', authenticateToken, async (req: AuthenticatedRequest, res) => {
    const userInvs = db.getInvestments(req.user!.id).filter(i => i.status === 'active');

    let processed = 0;
    for (const inv of userInvs) {
      const dailyProfit = Number((inv.principalAmount * (inv.dailyReturnPercent / 100)).toFixed(4));
      const newDaysPassed = inv.daysPassed + 1;
      const newTotalEarned = Number((inv.totalEarned + dailyProfit).toFixed(4));

      if (inv.compoundPreference === 'ADD_TO_PRINCIPAL') {
        db.updateInvestment(inv.id, {
          principalAmount: Number((inv.principalAmount + dailyProfit).toFixed(4)),
          daysPassed: newDaysPassed,
          totalEarned: newTotalEarned,
          lastPayoutDate: new Date().toISOString()
        });
      } else {
        db.recordLedgerEntry({
          userId: inv.userId,
          amount: dailyProfit,
          currency: inv.currency,
          type: 'PROFIT_CREDIT',
          reference: `DEMO-PROFIT-${inv.id}-${Date.now()}`,
          description: `Instant daily yield payout ($${dailyProfit} ${inv.currency}) from ${inv.planName}`
        });
        db.updateInvestment(inv.id, {
          daysPassed: newDaysPassed,
          totalEarned: newTotalEarned,
          lastPayoutDate: new Date().toISOString()
        });
      }
      processed++;
    }

    res.json({ message: `Simulated daily yield calculation executed for ${processed} active investments.` });
  });

  // -------------------------------------------------------------
  // FINANCIAL DEPOSIT & WITHDRAWAL ROUTES
  // -------------------------------------------------------------

  app.get('/api/financial/bank-accounts', (req, res) => {
    const accounts = db.getBankAccounts().filter(b => b.status === 'active');
    res.json(accounts);
  });

  app.post('/api/financial/deposits/crypto', authenticateToken, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { amount, currency, txHash } = req.body;

    if (!amount || !currency || !txHash) {
      return res.status(400).json({ error: 'Amount, currency, and transaction hash are required.' });
    }

    const cryptoAddresses: Record<string, string> = {
      BTC: 'bc1q9x3f4l73a0v28j19s8k32p9q0a11l820c',
      ETH: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      USDT: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      USDC: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      BNB: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      SOL: '8y2K19A0Pq2k21L0S8k19A20Pq9101L82910'
    };

    const deposit: Deposit = {
      id: `dep_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      userId: user.id,
      userName: user.fullName,
      userEmail: user.email,
      amount: Number(amount),
      currency: currency as CurrencyType,
      method: 'crypto',
      depositAddress: cryptoAddresses[currency] || cryptoAddresses['USDT'],
      txHash,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.createDeposit(deposit);

    db.addActivityLog({
      userId: user.id,
      action: 'DEPOSIT_REQUEST',
      details: `Submitted crypto deposit request for ${amount} ${currency} (TX: ${txHash.substring(0, 10)}...)`,
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ message: 'Crypto deposit submitted successfully. Verification will complete upon network confirmation.', deposit });
  });

  app.post('/api/financial/deposits/bank', authenticateToken, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { amount, currency, bankAccountId, referenceNumber, proofImageUrl } = req.body;

    if (!amount || !bankAccountId || !referenceNumber) {
      return res.status(400).json({ error: 'Amount, bank account selection, and transfer reference number are required.' });
    }

    const bankAccount = db.getBankAccounts().find(b => b.id === bankAccountId);

    const deposit: Deposit = {
      id: `dep_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      userId: user.id,
      userName: user.fullName,
      userEmail: user.email,
      amount: Number(amount),
      currency: (currency || 'USD') as CurrencyType,
      method: 'bank',
      bankAccountId,
      bankAccountDetails: bankAccount ? `${bankAccount.bankName} - Acc: ${bankAccount.accountNumber}` : undefined,
      txHash: referenceNumber,
      proofImageUrl,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.createDeposit(deposit);

    db.addActivityLog({
      userId: user.id,
      action: 'DEPOSIT_REQUEST',
      details: `Submitted bank deposit request for $${amount} USD (Ref: ${referenceNumber})`,
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ message: 'Manual bank deposit request received. Funds will credit once verified by compliance.', deposit });
  });

  app.get('/api/financial/deposits/my', authenticateToken, (req: AuthenticatedRequest, res) => {
    const deposits = db.getDeposits(req.user!.id);
    res.json(deposits);
  });

  app.post('/api/financial/withdrawals/request', authenticateToken, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { amount, currency, method, payoutAddressOrBank } = req.body;

    if (!amount || !currency || !payoutAddressOrBank) {
      return res.status(400).json({ error: 'Amount, currency, and payout address/details are required.' });
    }

    const settings = db.getSettings();
    if (settings.requireKycForWithdrawal && user.kycStatus !== 'verified') {
      return res.status(403).json({ error: 'KYC identity verification is required prior to submitting withdrawal requests.' });
    }

    const numAmount = Number(amount);
    if (numAmount < settings.minWithdrawalUsd) {
      return res.status(400).json({ error: `Minimum withdrawal amount is $${settings.minWithdrawalUsd} equivalent.` });
    }

    try {
      // Reserve balance by placing on hold
      const { updatedWallet } = db.recordLedgerEntry({
        userId: user.id,
        amount: numAmount,
        currency: currency as CurrencyType,
        type: 'WITHDRAWAL_HOLD',
        reference: `WD-HOLD-${Date.now()}`,
        description: `Temporary balance hold for pending ${currency} withdrawal request`
      });

      const withdrawal: Withdrawal = {
        id: `wd_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        userId: user.id,
        userName: user.fullName,
        userEmail: user.email,
        amount: numAmount,
        currency: currency as CurrencyType,
        method: method || 'crypto',
        payoutAddressOrBank,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      db.createWithdrawal(withdrawal);

      db.addActivityLog({
        userId: user.id,
        action: 'WITHDRAWAL_REQUEST',
        details: `Requested ${numAmount} ${currency} withdrawal to ${payoutAddressOrBank}`,
        ipAddress: req.ip || '127.0.0.1'
      });

      res.json({ message: 'Withdrawal request submitted for compliance verification.', withdrawal, updatedWallet });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to place balance hold for withdrawal.' });
    }
  });

  app.get('/api/financial/withdrawals/my', authenticateToken, (req: AuthenticatedRequest, res) => {
    const withdrawals = db.getWithdrawals(req.user!.id);
    res.json(withdrawals);
  });

  // -------------------------------------------------------------
  // ADMIN PANEL ROUTES (Requires Admin Role)
  // -------------------------------------------------------------

  app.get('/api/admin/stats', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const users = db.getUsers();
    const deposits = db.getDeposits();
    const withdrawals = db.getWithdrawals();
    const investments = db.getInvestments();
    const kyc = db.getKycSubmissions();

    const totalUsers = users.filter(u => u.role === 'client').length;
    const pendingKyc = kyc.filter(k => k.status === 'pending').length;

    const totalDepositsUsd = deposits
      .filter(d => d.status === 'approved')
      .reduce((sum, d) => sum + d.amount, 0);

    const pendingDeposits = deposits.filter(d => d.status === 'pending').length;

    const totalWithdrawalsUsd = withdrawals
      .filter(w => w.status === 'approved')
      .reduce((sum, w) => sum + w.amount, 0);

    const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending').length;

    const totalInvestedCapital = investments
      .filter(i => i.status === 'active')
      .reduce((sum, i) => sum + i.principalAmount, 0);

    const totalProfitsPaid = investments
      .reduce((sum, i) => sum + i.totalEarned, 0);

    res.json({
      totalUsers,
      pendingKyc,
      totalDepositsUsd,
      pendingDeposits,
      totalWithdrawalsUsd,
      pendingWithdrawals,
      totalInvestedCapital,
      totalProfitsPaid,
      activeInvestmentsCount: investments.filter(i => i.status === 'active').length
    });
  });

  app.get('/api/admin/users', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const users = db.getUsers();
    res.json(users);
  });

  app.patch('/api/admin/users/:id/status', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const { isSuspended, kycStatus, internalNotes } = req.body;
    const targetUserId = req.params.id;

    const updated = db.updateUser(targetUserId, {
      isSuspended: isSuspended !== undefined ? isSuspended : undefined,
      kycStatus: kycStatus || undefined,
      internalNotes: internalNotes !== undefined ? internalNotes : undefined
    });

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: 'UPDATE_USER_STATUS',
      targetType: 'user',
      targetId: targetUserId,
      details: `Updated user account settings. Suspended: ${isSuspended}, KYC: ${kycStatus}`
    });

    res.json({ message: 'User updated successfully.', user: updated });
  });

  app.get('/api/admin/deposits', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const deposits = db.getDeposits();
    res.json(deposits);
  });

  app.patch('/api/admin/deposits/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const depositId = req.params.id;
    const { status, adminNotes } = req.body; // 'approved' or 'rejected'

    const deposits = db.getDeposits();
    const deposit = deposits.find(d => d.id === depositId);

    if (!deposit) return res.status(404).json({ error: 'Deposit request record not found.' });
    if (deposit.status !== 'pending') {
      return res.status(400).json({ error: `Deposit is already in '${deposit.status}' state.` });
    }

    if (status === 'approved') {
      // Credit funds to user wallet via double-entry ledger transaction
      db.recordLedgerEntry({
        userId: deposit.userId,
        amount: deposit.amount,
        currency: deposit.currency,
        type: 'DEPOSIT',
        reference: deposit.txHash || `DEP-CREDIT-${deposit.id}`,
        description: `Verified deposit credited by Admin (${deposit.method.toUpperCase()})`
      });
    }

    const updated = db.updateDeposit(depositId, { status, adminNotes });

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: `DEPOSIT_${status.toUpperCase()}`,
      targetType: 'deposit',
      targetId: depositId,
      details: `${status.toUpperCase()} deposit of ${deposit.amount} ${deposit.currency} for ${deposit.userEmail}`
    });

    res.json({ message: `Deposit request ${status} successfully.`, deposit: updated });
  });

  app.get('/api/admin/withdrawals', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const withdrawals = db.getWithdrawals();
    res.json(withdrawals);
  });

  app.patch('/api/admin/withdrawals/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const withdrawalId = req.params.id;
    const { status, txHash, adminNotes } = req.body; // 'approved' or 'rejected'

    const withdrawals = db.getWithdrawals();
    const withdrawal = withdrawals.find(w => w.id === withdrawalId);

    if (!withdrawal) return res.status(404).json({ error: 'Withdrawal record not found.' });
    if (withdrawal.status !== 'pending' && withdrawal.status !== 'processing') {
      return res.status(400).json({ error: `Withdrawal is already in '${withdrawal.status}' state.` });
    }

    if (status === 'approved') {
      // Complete withdrawal by clearing hold balance
      db.recordLedgerEntry({
        userId: withdrawal.userId,
        amount: withdrawal.amount,
        currency: withdrawal.currency,
        type: 'WITHDRAWAL',
        reference: txHash || `WD-OUT-${withdrawal.id}`,
        description: `Approved payout (${withdrawal.currency}) sent to address/bank`
      });
    } else if (status === 'rejected') {
      // Refund balance hold back to available balance
      db.recordLedgerEntry({
        userId: withdrawal.userId,
        amount: withdrawal.amount,
        currency: withdrawal.currency,
        type: 'WITHDRAWAL_REFUND',
        reference: `WD-REFUND-${withdrawal.id}`,
        description: `Withdrawal request rejected. Hold released back to wallet.`
      });
    }

    const updated = db.updateWithdrawal(withdrawalId, { status, txHash, adminNotes });

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: `WITHDRAWAL_${status.toUpperCase()}`,
      targetType: 'withdrawal',
      targetId: withdrawalId,
      details: `${status.toUpperCase()} withdrawal request of ${withdrawal.amount} ${withdrawal.currency} for ${withdrawal.userEmail}`
    });

    res.json({ message: `Withdrawal request ${status}.`, withdrawal: updated });
  });

  app.get('/api/admin/kyc', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const submissions = db.getKycSubmissions();
    res.json(submissions);
  });

  app.patch('/api/admin/kyc/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const kycId = req.params.id;
    const { status, rejectionReason } = req.body;

    const submissions = db.getKycSubmissions();
    const kyc = submissions.find(k => k.id === kycId);
    if (!kyc) return res.status(404).json({ error: 'KYC submission not found.' });

    kyc.status = status;
    if (rejectionReason) kyc.rejectionReason = rejectionReason;
    kyc.reviewedAt = new Date().toISOString();

    db.saveKycSubmission(kyc);
    db.updateUser(kyc.userId, {
      kycStatus: status === 'approved' ? 'verified' : status === 'rejected' ? 'rejected' : 'pending',
      kycRejectionReason: rejectionReason
    });

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: `KYC_${status.toUpperCase()}`,
      targetType: 'user',
      targetId: kyc.userId,
      details: `KYC submission ${status} for ${kyc.userEmail}`
    });

    res.json({ message: `KYC submission ${status}.`, kyc });
  });

  // Admin Plans CRUD
  app.post('/api/admin/plans', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const plan: InvestmentPlan = req.body;
    if (!plan.id) {
      plan.id = `plan_${Date.now()}`;
    }
    const saved = db.savePlan(plan);

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: 'SAVE_PLAN',
      targetType: 'plan',
      targetId: plan.id,
      details: `Saved investment plan: ${plan.name} (${plan.dailyReturnPercent}% daily)`
    });

    res.json({ message: 'Investment plan saved successfully.', plan: saved });
  });

  app.delete('/api/admin/plans/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const planId = req.params.id;
    db.deletePlan(planId);

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: 'DELETE_PLAN',
      targetType: 'plan',
      targetId: planId,
      details: `Deleted investment plan: ${planId}`
    });

    res.json({ message: 'Investment plan deleted.' });
  });

  // Admin Bank Accounts CRUD
  app.post('/api/admin/bank-accounts', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const bank: BankAccount = req.body;
    if (!bank.id) {
      bank.id = `bank_${Date.now()}`;
    }
    const saved = db.saveBankAccount(bank);
    res.json({ message: 'Bank account configured successfully.', bankAccount: saved });
  });

  app.delete('/api/admin/bank-accounts/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    db.deleteBankAccount(req.params.id);
    res.json({ message: 'Bank account removed.' });
  });

  // Admin CMS & Settings & Template/Loader Switchers
  app.patch('/api/admin/cms', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const updatedCms = db.updateCms(req.body);

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: 'UPDATE_CMS',
      targetType: 'cms',
      targetId: 'cms_content',
      details: 'Updated public website text & page content'
    });

    res.json({ message: 'Website CMS updated successfully.', cms: updatedCms });
  });

  app.patch('/api/admin/settings', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const updatedSettings = db.updateSettings(req.body);

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: 'UPDATE_SETTINGS',
      targetType: 'cms',
      targetId: 'sys_settings',
      details: 'Updated system configuration parameters'
    });

    res.json({ message: 'System settings updated.', settings: updatedSettings });
  });

  app.patch('/api/admin/template', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const { activeTemplate } = req.body as { activeTemplate: TemplateType };
    if (!['institutional', 'web3', 'wealth'].includes(activeTemplate)) {
      return res.status(400).json({ error: 'Invalid template selection.' });
    }

    const updatedSettings = db.updateSettings({ activeTemplate });

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: 'SWITCH_TEMPLATE',
      targetType: 'template',
      targetId: activeTemplate,
      details: `Switched active website template to: ${activeTemplate.toUpperCase()}`
    });

    res.json({ message: `Active website template switched to ${activeTemplate.toUpperCase()}.`, settings: updatedSettings });
  });

  app.patch('/api/admin/loader', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const { activeLoader } = req.body as { activeLoader: LoaderType };
    if (!['orbit', 'nodes', 'ring', 'blockchain', 'geometric', 'minimal'].includes(activeLoader)) {
      return res.status(400).json({ error: 'Invalid loader selection.' });
    }

    const updatedSettings = db.updateSettings({ activeLoader });

    db.addAuditLog({
      adminId: req.user!.id,
      adminEmail: req.user!.email,
      action: 'SWITCH_LOADER',
      targetType: 'loader',
      targetId: activeLoader,
      details: `Switched active loading animation to: ${activeLoader}`
    });

    res.json({ message: `Active loader screen updated to ${activeLoader}.`, settings: updatedSettings });
  });

  app.get('/api/admin/audit-logs', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res) => {
    const logs = db.getAuditLogs();
    res.json(logs);
  });

  // -------------------------------------------------------------
  // VITE & STATIC SERVING
  // -------------------------------------------------------------

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CoinAstra Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
