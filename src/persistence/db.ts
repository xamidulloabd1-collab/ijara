import Dexie, { type Table } from 'dexie';
import type { Property } from '@/domain/property-schema';

export interface OwnerProfile {
  id: string; name: string; logo?: string;
  description?: string; contact?: string;
  lang: 'uz' | 'ru' | 'en'; createdAt: string;
}

export interface TenantProfile {
  id: string; name: string;
  preferredLocations: string[];
  budgetMin?: number; budgetMax?: number;
  categories: string[]; amenities: string[];
  language: 'uz' | 'ru' | 'en';
  createdAt: string;
}

export interface ViewingRow {
  id: string; propertyId: string; ownerId: string; tenantId: string;
  start: string; end: string; timezone: string;
  type: 'in_person' | 'video_demo' | 'owner_arranged';
  status: 'requested' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled' | 'declined';
  message?: string;
}

export interface Message {
  id: string; conversationId: string; propertyId: string;
  from: 'tenant' | 'owner'; body: string; at: string; read: boolean;
}
export interface Conversation {
  id: string; propertyId: string; tenantId: string; ownerId: string;
  archived: boolean; createdAt: string;
}
export interface Notification {
  id: string; type: string; title: string; body: string;
  at: string; read: boolean;
}
export interface RentalScenario {
  id: string; name: string; input: any; result: any; at: string;
}
export interface FavoriteCollection {
  id: string; name: string; propertyIds: string[];
}
export interface SavedSearch {
  id: string; name: string; query: string; filters: Record<string, any>;
}
export interface BotSession {
  id: string; state: string; context: Record<string, any>; at: string;
}
export interface MediaAsset {
  id: string; propertyId: string; blob: Blob;
  mime: string; size: number; isCover: boolean; order: number;
}
export interface Favorite {
  id: string; propertyId: string; collectionId?: string;
}

export class IjaraDB extends Dexie {
  properties!: Table<Property, string>;
  ownerProfiles!: Table<OwnerProfile, string>;
  tenantProfiles!: Table<TenantProfile, string>;
  viewings!: Table<ViewingRow, string>;
  conversations!: Table<Conversation, string>;
  messages!: Table<Message, string>;
  notifications!: Table<Notification, string>;
  favorites!: Table<Favorite, string>;
  collections!: Table<FavoriteCollection, string>;
  savedSearches!: Table<SavedSearch, string>;
  scenarios!: Table<RentalScenario, string>;
  mediaAssets!: Table<MediaAsset, string>;
  botSessions!: Table<BotSession, string>;

  constructor() {
    super('ijarabot');
    this.version(1).stores({
      properties:     'id, ownerId, category, status, city, region, createdAt, *amenities',
      ownerProfiles:  'id',
      tenantProfiles: 'id',
      viewings:       'id, propertyId, ownerId, tenantId, start, status',
      conversations:  'id, propertyId, tenantId, ownerId',
      messages:       'id, conversationId, at, read',
      notifications:  'id, at, read',
      favorites:      'id, propertyId, collectionId',
      collections:    'id',
      savedSearches:  'id',
      scenarios:      'id',
      mediaAssets:    'id, propertyId',
      botSessions:    'id',
    });
  }
}

export const db = new IjaraDB();
