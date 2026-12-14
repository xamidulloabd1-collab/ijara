import { describe, it, expect } from 'vitest';
import { calculateRentalCost } from '@/domain/pricing';

describe('Rental Calculator', () => {
  it('Scenario A — prompt §80', () => {
    const r = calculateRentalCost({
      monthlyRent: 4_000_000, durationMonths: 6,
      deposit: 4_000_000, commission: 2_000_000, monthlyUtilities: 500_000,
    });
    expect(r.totalRent.toNumber()).toBe(24_000_000);
    expect(r.totalUtilities.toNumber()).toBe(3_000_000);
    expect(r.oneTimeNonRefundable.toNumber()).toBe(2_000_000);
    expect(r.refundableDeposit.toNumber()).toBe(4_000_000);
    expect(r.initialMoveInCash.toNumber()).toBe(10_500_000);
    expect(r.totalCashOutflow.toNumber()).toBe(33_000_000);
    expect(r.netExpenseIfDepositReturned.toNumber()).toBe(29_000_000);
  });

  it('Scenario B', () => {
    const r = calculateRentalCost({ monthlyRent: 3_000_000, durationMonths: 12 });
    expect(r.totalCashOutflow.toNumber()).toBe(36_000_000);
  });
});
