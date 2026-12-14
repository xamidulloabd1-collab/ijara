'use client';
import { db } from '@/persistence/db';

export async function createBackup() {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    properties: await db.properties.toArray(),
    ownerProfiles: await db.ownerProfiles.toArray(),
    tenantProfiles: await db.tenantProfiles.toArray(),
    viewings: await db.viewings.toArray(),
    conversations: await db.conversations.toArray(),
    messages: await db.messages.toArray(),
    favorites: await db.favorites.toArray(),
    collections: await db.collections.toArray(),
    savedSearches: await db.savedSearches.toArray(),
    scenarios: await db.scenarios.toArray(),
    notifications: await db.notifications.toArray(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ijarabot-backup-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return data;
}

export async function restoreBackup(file: File, mode: 'merge' | 'replace' = 'merge') {
  const text = await file.text();
  const data = JSON.parse(text);
  if (!data.version || !Array.isArray(data.properties)) {
    throw new Error('Invalid backup format');
  }

  if (mode === 'replace') {
    await Promise.all([
      db.properties.clear(), db.ownerProfiles.clear(), db.tenantProfiles.clear(),
      db.viewings.clear(), db.conversations.clear(), db.messages.clear(),
      db.favorites.clear(), db.collections.clear(), db.savedSearches.clear(),
      db.scenarios.clear(), db.notifications.clear(),
    ]);
  }

  const summary = {
    properties: data.properties?.length ?? 0,
    ownerProfiles: data.ownerProfiles?.length ?? 0,
    viewings: data.viewings?.length ?? 0,
  };

  if (data.properties?.length) await db.properties.bulkPut(data.properties);
  if (data.ownerProfiles?.length) await db.ownerProfiles.bulkPut(data.ownerProfiles);
  if (data.tenantProfiles?.length) await db.tenantProfiles.bulkPut(data.tenantProfiles);
  if (data.viewings?.length) await db.viewings.bulkPut(data.viewings);
  if (data.conversations?.length) await db.conversations.bulkPut(data.conversations);
  if (data.messages?.length) await db.messages.bulkPut(data.messages);
  if (data.favorites?.length) await db.favorites.bulkPut(data.favorites);
  if (data.collections?.length) await db.collections.bulkPut(data.collections);
  if (data.savedSearches?.length) await db.savedSearches.bulkPut(data.savedSearches);
  if (data.scenarios?.length) await db.scenarios.bulkPut(data.scenarios);
  if (data.notifications?.length) await db.notifications.bulkPut(data.notifications);

  return summary;
}
