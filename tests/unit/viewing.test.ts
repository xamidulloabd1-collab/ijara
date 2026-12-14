import { describe, it, expect } from 'vitest';
import { findConflicts, type ViewingInterval } from '@/domain/viewing-engine';

describe('Viewing Conflict Detection', () => {
  const base: ViewingInterval = {
    id: 'v1', propertyId: 'p1', ownerId: 'o1', tenantId: 't1',
    start: '2026-01-01T10:00:00+05:00', end: '2026-01-01T11:00:00+05:00',
    timezone: 'Asia/Tashkent', type: 'in_person', status: 'confirmed',
  };

  it('10:30–11:30 conflicts with 10:00–11:00', () => {
    const cand = { ...base, id: 'v2', start: '2026-01-01T10:30:00+05:00', end: '2026-01-01T11:30:00+05:00', status: 'requested' as const };
    expect(findConflicts(cand, [base]).length).toBe(1);
  });

  it('11:00–12:00 allowed (adjacent)', () => {
    const cand = { ...base, id: 'v3', start: '2026-01-01T11:00:00+05:00', end: '2026-01-01T12:00:00+05:00', status: 'requested' as const };
    expect(findConflicts(cand, [base]).length).toBe(0);
  });

  it('cancelled does not block', () => {
    const cancelled = { ...base, status: 'cancelled' as const };
    const cand = { ...base, id: 'v4', start: '2026-01-01T10:30:00+05:00', end: '2026-01-01T11:30:00+05:00', status: 'requested' as const };
    expect(findConflicts(cand, [cancelled]).length).toBe(0);
  });
});
