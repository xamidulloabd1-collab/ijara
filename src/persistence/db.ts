import Dexie, { type Table } from 'dexie';
import type { Property } from '@/domain/property-schema';

export type UserRole = 'tenant' | 'owner' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  passwordHash: string; // bcrypt hash
  role: UserRole;
  avatar?: string;
  language: 'uz' | 'ru' | 'en';
  createdAt: string;
  updatedAt: string;
  emailVerified: boolean; // local-only, always false in demo
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
  createdAt: string;
  ip?: string;
  userAgent?: string;
}

export interface OwnerProfile {
  id: string; name: string; logo?: string;
  description?: string; contact?: string;
  lang: 'uz' | 'ru' | 'en'; createdAt: string;
  userId?: string; // linked to User
}

export interface TenantProfile {
  id: string; name: string;
  preferredLocations: string[];
  budgetMin?: number; budgetMax?: number;
  categories: string[]; amenities: string[];
  language: 'uz' | 'ru' | 'en';
  createdAt: string;
  userId?: string; // linked to User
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
  fromUserId?: string;
}
export interface Conversation {
  id: string; propertyId: string; tenantId: string; ownerId: string;
  archived: boolean; createdAt: string;
}
export interface Notification {
  id: string; type: string; title: string; body: string;
  at: string; read: boolean; userId?: string;
}
export interface RentalScenario {
  id: string; name: string; input: any; result: any; at: string; userId?: string;
}
export interface FavoriteCollection {
  id: string; name: string; propertyIds: string[];
}
export interface SavedSearch {
  id: string; name: string; query: string; filters: Record<string, any>; userId?: string;
}
export interface BotSession {
  id: string; state: string; context: Record<string, any>; at: string;
}
export interface MediaAsset {
  id: string; propertyId: string; blob: Blob;
  mime: string; size: number; isCover: boolean; order: number;
}
export interface Favorite {
  id: string; propertyId: string; collectionId?: string; userId?: string;
}

export class IjaraDB extends Dexie {
  users!: Table<User, string>;
  sessions!: Table<Session, string>;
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
      ownerProfiles:  'id, userId',
      tenantProfiles: 'id, userId',
      viewings:       'id, propertyId, ownerId, tenantId, start, status',
      conversations:  'id, propertyId, tenantId, ownerId',
      messages:       'id, conversationId, at, read',
      notifications:  'id, at, read, userId',
      favorites:      'id, propertyId, collectionId, userId',
      collections:    'id',
      savedSearches:  'id, userId',
      scenarios:      'id, userId',
      mediaAssets:    'id, propertyId',
      botSessions:    'id',
      users:          'id, email, role',
      sessions:       'id, userId, token, expiresAt',
    });
  }
}

export const db = new IjaraDB();
