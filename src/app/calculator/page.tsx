'use client';
import { Suspense, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { calculateRentalCost, formatMoney } from '@/domain/pricing';
import { useT } from '@/i18n/I18nProvider';

export default function CalculatorPage() {
  const { t } = useT();
  return (
    <main style={{ padding: '24px 16px', maxWidth: 1200, margin: '0 auto' }}>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48 }}>{t('calculator.title')}</h1>
      <Suspense fallback={<div style={{ marginTop: 32, color: 'var(--muted)' }}>{t('actions.loading')}</div>}>
        <Inner />
      </Suspense>
    </main>
  );
}

function Inner() {
  const { t } = useT();
  const sp = useSearchParams();
  const [rent, setRent] = useState(Number(sp.get('price') ?? 4_000_000));
  const [months, setMonths] = useState(6);
  const [deposit, setDeposit] = useState(Number(sp.get('deposit') ?? 4_000_000));
  const [commission, setCommission] = useState(2_000_000);
  const [utils, setUtils] = useState(500_000);

  const r = useMemo(() => calculateRentalCost({
    monthlyRent: rent, durationMonths: months,
    deposit, commission, monthlyUtilities: utils,
  }), [rent, months, deposit, commission, utils]);

  return (
    <div className="animate-fade-up delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 32, marginTop: 32 }}>
      <div style={{ display: 'grid', gap: 16 }}>
        <Field label={t('calculator.monthlyRent')} value={rent} onChange={setRent} step={500_000} />
        <Field label={t('calculator.duration')} value={months} onChange={setMonths} step={1} />
        <Field label={t('calculator.deposit')} value={deposit} onChange={setDeposit} step={500_000} />
        <Field label={t('calculator.commission')} value={commission} onChange={setCommission} step={500_000} />
        <Field label={t('calculator.utilities')} value={utils} onChange={setUtils} step={100_000} />
      </div>

      <div style={{ padding: 24, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <h2 style={{ fontFamily: 'var(--font-editorial)', fontSize: 28, marginTop: 0 }}>{t('calculator.summary')}</h2>
        <Row label={t('calculator.totalRent')} value={formatMoney(r.totalRent.toNumber())} />
        <Row label={t('calculator.totalUtilities')} value={formatMoney(r.totalUtilities.toNumber())} />
        <Row label={t('calculator.oneTime')} value={formatMoney(r.oneTimeNonRefundable.toNumber())} />
        <Row label={t('calculator.refundable')} value={formatMoney(r.refundableDeposit.toNumber())} />
        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '16px 0' }} />
        <Row label={t('calculator.initialCash')} value={formatMoney(r.initialMoveInCash.toNumber())} bold />
        <Row label={t('calculator.totalCash')} value={formatMoney(r.totalCashOutflow.toNumber())} bold />
        <Row label={t('calculator.netExpense')} value={formatMoney(r.netExpenseIfDepositReturned.toNumber())} bold />
      </div>
    </div>
  );
}

function Field({ label, value, onChange, step }: any) {
  return (
    <label style={{ display: 'grid', gap: 6 }}>
      <span style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</span>
      <input type="number" value={value} step={step} min={0}
        onChange={e => onChange(Number(e.target.value))}
        style={{ padding: '12px 16px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--fg)', fontSize: 15 }} />
    </label>
  );
}

function Row({ label, value, bold }: any) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: bold ? 700 : 400 }}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
