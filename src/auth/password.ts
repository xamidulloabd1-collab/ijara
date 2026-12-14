import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function validatePassword(password: string): { ok: boolean; error?: string } {
  if (password.length < 8) return { ok: false, error: 'Parol kamida 8 belgidan iborat bo‘lishi kerak' };
  if (!/[A-Z]/.test(password)) return { ok: false, error: 'Parolda kamida bitta katta harf bo‘lishi kerak' };
  if (!/[a-z]/.test(password)) return { ok: false, error: 'Parolda kamida bitta kichik harf bo‘lishi kerak' };
  if (!/[0-9]/.test(password)) return { ok: false, error: 'Parolda kamida bitta raqam bo‘lishi kerak' };
  return { ok: true };
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
