'use client';
import { db } from '@/persistence/db';

export async function notify(type: string, title: string, body: string) {
  await db.notifications.add({
    id: globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2),
    type, title, body, at: new Date().toISOString(), read: false,
  });
}

export async function notifyViewingRequested(propertyTitle: string, when: string) {
  await notify('viewing_requested', 'Viewing request', `Your viewing request for "${propertyTitle}" on ${when} has been submitted locally.`);
}

export async function notifyViewingConfirmed(propertyTitle: string, when: string) {
  await notify('viewing_confirmed', 'Viewing confirmed', `Your viewing of "${propertyTitle}" on ${when} is confirmed locally.`);
}

export async function notifySavedPriceChanged(propertyTitle: string, newPrice: string) {
  await notify('price_changed', 'Price changed', `A property you saved ("${propertyTitle}") now costs ${newPrice}.`);
}
