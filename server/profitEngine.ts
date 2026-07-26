import { db } from './db';

let isProcessing = false;

export async function processInvestmentProfits(): Promise<{ processedCount: number; completedCount: number }> {
  if (isProcessing) {
    return { processedCount: 0, completedCount: 0 };
  }

  isProcessing = true;
  let processedCount = 0;
  let completedCount = 0;

  try {
    const investments = db.getInvestments();
    const activeInvestments = investments.filter(i => i.status === 'active');
    const now = new Date();

    for (const inv of activeInvestments) {
      const lastPayout = new Date(inv.lastPayoutDate);
      const diffMs = now.getTime() - lastPayout.getTime();
      // Require at least 24 hours in real time OR if simulated trigger
      // For demo smoothness, if 1 minute has passed in test mode, or if forced
      const ONE_DAY_MS = 24 * 60 * 60 * 1000;

      if (diffMs >= ONE_DAY_MS && inv.daysPassed < inv.durationDays) {
        // Idempotent profit computation
        const dailyProfit = Number((inv.principalAmount * (inv.dailyReturnPercent / 100)).toFixed(4));
        const newDaysPassed = inv.daysPassed + 1;
        const newTotalEarned = Number((inv.totalEarned + dailyProfit).toFixed(4));
        const nowIso = now.toISOString();

        if (inv.compoundPreference === 'ADD_TO_PRINCIPAL') {
          // Reinvest into principal
          const newPrincipal = Number((inv.principalAmount + dailyProfit).toFixed(4));
          db.updateInvestment(inv.id, {
            principalAmount: newPrincipal,
            daysPassed: newDaysPassed,
            totalEarned: newTotalEarned,
            lastPayoutDate: nowIso
          });

          db.addActivityLog({
            userId: inv.userId,
            action: 'COMPOUND_PROFIT',
            details: `Compounded $${dailyProfit} ${inv.currency} into principal for plan ${inv.planName}`,
            ipAddress: '127.0.0.1'
          });
        } else {
          // Credit profit to user wallet via ledger
          db.recordLedgerEntry({
            userId: inv.userId,
            amount: dailyProfit,
            currency: inv.currency,
            type: 'PROFIT_CREDIT',
            reference: `PROFIT-${inv.id}-DAY-${newDaysPassed}`,
            description: `Daily yield payout ($${dailyProfit} ${inv.currency}) from ${inv.planName}`
          });

          db.updateInvestment(inv.id, {
            daysPassed: newDaysPassed,
            totalEarned: newTotalEarned,
            lastPayoutDate: nowIso
          });
        }

        processedCount++;

        // Check for maturity
        if (newDaysPassed >= inv.durationDays) {
          db.updateInvestment(inv.id, { status: 'completed' });
          completedCount++;

          if (inv.capitalBack) {
            db.recordLedgerEntry({
              userId: inv.userId,
              amount: inv.principalAmount,
              currency: inv.currency,
              type: 'CAPITAL_RETURN',
              reference: `CAPITAL-${inv.id}`,
              description: `Maturity principal return ($${inv.principalAmount} ${inv.currency}) for ${inv.planName}`
            });
          }

          db.addActivityLog({
            userId: inv.userId,
            action: 'INVESTMENT_MATURED',
            details: `Investment ${inv.planName} matured after ${inv.durationDays} days. Principal returned: ${inv.capitalBack}`,
            ipAddress: '127.0.0.1'
          });
        }
      }
    }
  } catch (err) {
    console.error('Error in profitEngine execution:', err);
  } finally {
    isProcessing = false;
  }

  return { processedCount, completedCount };
}

// Start recurring profit evaluation queue
export function startProfitCronScheduler() {
  // Run profit evaluation every 30 seconds
  setInterval(() => {
    processInvestmentProfits().catch(err => console.error('Cron profit processor error:', err));
  }, 30000);
}
