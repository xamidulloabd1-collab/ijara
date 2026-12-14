'use client';
import { db, type User, type UserRole, type Session } from '@/persistence/db';
import { hashPassword, verifyPassword, validatePassword, validateEmail } from './password';
import { createToken, verifyToken } from './tokens';

function uid() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const SESSION_KEY = 'ijarabot:session';
const SESSION_DAYS = 30;

export interface SignUpInput {
  email: string;
  name: string;
  password: string;
  role: UserRole;
  phone?: string;
  language?: 'uz' | 'ru' | 'en';
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: Omit<User, 'passwordHash'>;
  token?: string;
}

export async function signUp(input: SignUpInput): Promise<AuthResult> {
  // Validate
  const email = input.email.trim().toLowerCase();
  if (!validateEmail(email)) return { ok: false, error: 'Email noto‘g‘ri' };
  if (!input.name.trim() || input.name.trim().length < 2) return { ok: false, error: 'Ism kamida 2 belgi' };
  const pwCheck = validatePassword(input.password);
  if (!pwCheck.ok) return { ok: false, error: pwCheck.error };

  // Check duplicate
  const existing = await db.users.where('email').equals(email).first();
  if (existing) return { ok: false, error: 'Bu email allaqachon ro‘yxatdan o‘tgan' };

  // Create user
  const now = new Date().toISOString();
  const passwordHash = await hashPassword(input.password);
  const user: User = {
    id: uid(),
    email,
    name: input.name.trim(),
    phone: input.phone?.trim(),
    passwordHash,
    role: input.role,
    language: input.language ?? 'uz',
    createdAt: now,
    updatedAt: now,
    emailVerified: false,
  };
  await db.users.add(user);

  // Create linked profile
  if (input.role === 'owner') {
    await db.ownerProfiles.add({
      id: uid(),
      userId: user.id,
      name: user.name,
      description: '',
      lang: user.language,
      createdAt: now,
    });
  } else if (input.role === 'tenant') {
    await db.tenantProfiles.add({
      id: uid(),
      userId: user.id,
      name: user.name,
      preferredLocations: [],
      categories: [],
      amenities: [],
      language: user.language,
      createdAt: now,
    });
  }

  // Create session
  const token = await createToken({ userId: user.id, email: user.email, role: user.role }, SESSION_DAYS);
  const session: Session = {
    id: uid(),
    userId: user.id,
    token,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000).toISOString(),
    createdAt: now,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
  };
  await db.sessions.add(session);
  try { localStorage.setItem(SESSION_KEY, token); } catch {}

  const { passwordHash: _ph, ...safeUser } = user;
  return { ok: true, user: safeUser, token };
}

export async function signIn(input: SignInInput): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();
  const user = await db.users.where('email').equals(email).first();
  if (!user) return { ok: false, error: 'Email yoki parol noto‘g‘ri' };

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) return { ok: false, error: 'Email yoki parol noto‘g‘ri' };

  // Create session
  const token = await createToken({ userId: user.id, email: user.email, role: user.role }, SESSION_DAYS);
  await db.sessions.add({
    id: uid(),
    userId: user.id,
    token,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
  });
  try { localStorage.setItem(SESSION_KEY, token); } catch {}

  const { passwordHash: _ph, ...safeUser } = user;
  return { ok: true, user: safeUser, token };
}

export async function signOut(): Promise<void> {
  try {
    const token = localStorage.getItem(SESSION_KEY);
    if (token) {
      const sessions = await db.sessions.where('token').equals(token).toArray();
      for (const s of sessions) await db.sessions.delete(s.id);
    }
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}

export async function getCurrentUser(): Promise<Omit<User, 'passwordHash'> | null> {
  try {
    const token = localStorage.getItem(SESSION_KEY);
    if (!token) return null;
    const payload = await verifyToken(token);
    if (!payload) return null;

    // Check session not expired
    const session = await db.sessions.where('token').equals(token).first();
    if (!session || new Date(session.expiresAt) < new Date()) {
      try { localStorage.removeItem(SESSION_KEY); } catch {}
      return null;
    }

    const user = await db.users.get(payload.userId);
    if (!user) return null;
    const { passwordHash: _ph, ...safeUser } = user;
    return safeUser;
  } catch {
    return null;
  }
}

export async function changePassword(userId: string, oldPassword: string, newPassword: string): Promise<AuthResult> {
  const user = await db.users.get(userId);
  if (!user) return { ok: false, error: 'Foydalanuvchi topilmadi' };
  const valid = await verifyPassword(oldPassword, user.passwordHash);
  if (!valid) return { ok: false, error: 'Eski parol noto‘g‘ri' };
  const pwCheck = validatePassword(newPassword);
  if (!pwCheck.ok) return { ok: false, error: pwCheck.error };
  const passwordHash = await hashPassword(newPassword);
  await db.users.update(userId, { passwordHash, updatedAt: new Date().toISOString() });
  return { ok: true };
}

export async function updateProfile(userId: string, updates: { name?: string; phone?: string; language?: 'uz' | 'ru' | 'en'; avatar?: string }): Promise<AuthResult> {
  const user = await db.users.get(userId);
  if (!user) return { ok: false, error: 'Foydalanuvchi topilmadi' };
  await db.users.update(userId, { ...updates, updatedAt: new Date().toISOString() });
  const updated = await db.users.get(userId);
  if (!updated) return { ok: false, error: 'Xatolik' };
  const { passwordHash: _ph, ...safeUser } = updated;
  return { ok: true, user: safeUser };
}
