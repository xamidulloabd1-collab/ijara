import type { ListingStatus } from './property-schema';

const TRANSITIONS: Record<ListingStatus, ListingStatus[]> = {
  draft:     ['published','archived'],
  published: ['available','paused','archived'],
  available: ['reserved','paused','archived'],
  reserved:  ['rented','available','paused'],
  rented:    ['available','archived'],
  paused:    ['available','archived'],
  archived:  ['draft'],
};

export function canTransition(from: ListingStatus, to: ListingStatus): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(from: ListingStatus, to: ListingStatus) {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid listing transition: ${from} → ${to}`);
  }
}

export const isPubliclyVisible = (s: ListingStatus) =>
  s === 'published' || s === 'available' || s === 'reserved' || s === 'rented';
