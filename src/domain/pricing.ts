import Decimal from 'decimal.js';

export interface CalcInput {
  monthlyRent: number;
  durationMonths: number;
  deposit?: number;
  commission?: number;
  monthlyUtilities?: number;
  maintenance?: number;
  otherOneTime?: number;
}

export interface CalcResult {
  totalRent: Decimal;
  totalUtilities: Decimal;
  totalMaintenance: Decimal;
  oneTimeNonRefundable: Decimal;
  refundableDeposit: Decimal;
  initialMoveInCash: Decimal;
  totalCashOutflow: Decimal;
  netExpenseIfDepositReturned: Decimal;
  assumptions: string[];
}

export function calculateRentalCost(input: CalcInput): CalcResult {
  const rent = new Decimal(input.monthlyRent);
  const dur = new Decimal(input.durationMonths);
  const deposit = new Decimal(input.deposit ?? 0);
  const commission = new Decimal(input.commission ?? 0);
  const utilMonthly = new Decimal(input.monthlyUtilities ?? 0);
  const maintMonthly = new Decimal(input.maintenance ?? 0);
  const other = new Decimal(input.otherOneTime ?? 0);

  const totalRent = rent.times(dur);
  const totalUtilities = utilMonthly.times(dur);
  const totalMaintenance = maintMonthly.times(dur);
  const oneTimeNonRefundable = commission.plus(other);
  const refundableDeposit = deposit;
  const initialMoveInCash = rent.plus(utilMonthly).plus(deposit).plus(commission).plus(other);
  const totalCashOutflow = totalRent.plus(totalUtilities).plus(totalMaintenance)
    .plus(oneTimeNonRefundable).plus(refundableDeposit);
  const netExpense = totalCashOutflow.minus(refundableDeposit);

  return {
    totalRent, totalUtilities, totalMaintenance, oneTimeNonRefundable,
    refundableDeposit, initialMoveInCash, totalCashOutflow,
    netExpenseIfDepositReturned: netExpense,
    assumptions: [
      'Refundable deposit counted in cash outflow but removed from net expense if fully returned.',
      'Initial move-in cash assumes first month rent + utilities + deposit + commission.',
      'Estimates only; actual costs may vary.',
    ],
  };
}

export function formatMoney(amount: number | Decimal, currency = 'UZS'): string {
  const n = typeof amount === 'number' ? amount : amount.toNumber();
  try {
    return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);
  } catch {
    return `${n.toLocaleString('uz-UZ')} ${currency}`;
  }
}
