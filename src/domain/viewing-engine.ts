export type ViewingStatus =
  | 'requested' | 'confirmed' | 'rescheduled'
  | 'completed' | 'cancelled' | 'declined';

export type ViewingType = 'in_person' | 'video_demo' | 'owner_arranged';

export interface ViewingInterval {
  id: string;
  propertyId: string;
  ownerId: string;
  tenantId: string;
  start: string;
  end: string;
  timezone: string;
  type: ViewingType;
  status: ViewingStatus;
  message?: string;
}

const BLOCKING = new Set<ViewingStatus>(['confirmed', 'rescheduled', 'completed']);

export function intervalsOverlap(aS: Date, aE: Date, bS: Date, bE: Date): boolean {
  return aS < bE && bS < aE;
}

function parseDate(s: string): Date {
  // ISO string with +05:00 offset is parsed correctly by Date
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) {
    throw new Error(`Invalid date: ${s}`);
  }
  return d;
}

export function findConflicts(
  candidate: ViewingInterval,
  existing: ViewingInterval[],
  _tz = 'Asia/Tashkent',
): ViewingInterval[] {
  const cs = parseDate(candidate.start);
  const ce = parseDate(candidate.end);
  return existing.filter(e => {
    if (e.id === candidate.id) return false;
    if (!BLOCKING.has(e.status)) return false;
    const sameProperty = e.propertyId === candidate.propertyId;
    const sameOwner = e.ownerId === candidate.ownerId;
    const sameTenant = e.tenantId === candidate.tenantId;
    if (!(sameProperty || sameOwner || sameTenant)) return false;
    const es = parseDate(e.start);
    const ee = parseDate(e.end);
    return intervalsOverlap(cs, ce, es, ee);
  });
}

const VALID_TRANSITIONS: Record<ViewingStatus, ViewingStatus[]> = {
  requested: ['confirmed', 'cancelled', 'declined', 'rescheduled'],
  confirmed: ['completed', 'cancelled', 'rescheduled'],
  rescheduled: ['confirmed', 'cancelled', 'completed'],
  completed: [],
  cancelled: [],
  declined: [],
};

export function canViewingTransition(from: ViewingStatus, to: ViewingStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}
