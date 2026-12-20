import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { NextRequest, NextResponse } from 'next/server';
import { getStoredAdmin, saveStoredAdmin } from './db/repository';

export const SESSION_COOKIE_NAME = 'klik_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// Ephemeral fallback signing key when SESSION_SECRET isn't configured.
const globalForAuth = globalThis as unknown as {
  __klikSessionSecret?: string;
  __klikSessions?: Map<string, { username: string; expiresAt: number }>;
  __klikLoginAttempts?: Map<string, { count: number; resetAt: number }>;
};

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (!globalForAuth.__klikSessionSecret) {
    globalForAuth.__klikSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForAuth.__klikSessionSecret;
}

function getSessionsMap() {
  if (!globalForAuth.__klikSessions) {
    globalForAuth.__klikSessions = new Map();
  }
  return globalForAuth.__klikSessions;
}

function getLoginAttemptsMap() {
  if (!globalForAuth.__klikLoginAttempts) {
    globalForAuth.__klikLoginAttempts = new Map();
  }
  return globalForAuth.__klikLoginAttempts;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function safeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function getAdminSetupState(): Promise<{
  isConfigured: boolean;
  source: 'env' | 'database' | 'none';
}> {
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0) {
    return { isConfigured: true, source: 'env' };
  }
  const stored = await getStoredAdmin();
  if (stored && stored.passwordHash) {
    return { isConfigured: true, source: 'database' };
  }
  return { isConfigured: false, source: 'none' };
}

export async function verifyAdminCredentials(
  username: string,
  password: string
): Promise<{ ok: boolean; username?: string }> {
  const cleanUser = username.trim();
  if (!cleanUser || !password) return { ok: false };

  // Environment variable admin password always takes precedence if configured.
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0) {
    const envUser = (process.env.ADMIN_USERNAME || 'admin').trim();
    const userOk = safeCompareStrings(cleanUser.toLowerCase(), envUser.toLowerCase());
    const passOk = safeCompareStrings(password, process.env.ADMIN_PASSWORD);
    if (userOk && passOk) {
      return { ok: true, username: envUser };
    }
    return { ok: false };
  }

  const stored = await getStoredAdmin();
  if (!stored) return { ok: false };
  const userOk = safeCompareStrings(cleanUser.toLowerCase(), stored.username.toLowerCase());
  const passOk = verifyPassword(password, stored.passwordHash);
  if (userOk && passOk) {
    return { ok: true, username: stored.username };
  }
  return { ok: false };
}

export async function claimFirstAdmin(username: string, password: string): Promise<void> {
  const state = await getAdminSetupState();
  if (state.isConfigured) {
    throw new Error('Administrator account is already configured.');
  }
  await saveStoredAdmin({
    username: username.trim(),
    passwordHash: hashPassword(password),
    updatedAt: new Date().toISOString(),
  });
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
  username: string
): Promise<{ ok: boolean; error?: string }> {
  const setup = await getAdminSetupState();
  if (setup.source === 'env') {
    return {
      ok: false,
      error:
        'Password is managed by the ADMIN_PASSWORD environment variable. Update it in your Hostinger panel or Settings → Secrets.',
    };
  }
  const verify = await verifyAdminCredentials(username, currentPassword);
  if (!verify.ok) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  await saveStoredAdmin({
    username,
    passwordHash: hashPassword(newPassword),
    updatedAt: new Date().toISOString(),
  });
  return { ok: true };
}

function signToken(sessionId: string): string {
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(sessionId)
    .digest('base64url');
  return `${sessionId}.${sig}`;
}

function verifySignedToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [sessionId, sig] = parts;
  if (!sessionId || !sig) return null;
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(sessionId)
    .digest('base64url');
  if (!safeCompareStrings(sig, expected)) return null;
  return sessionId;
}

export function createAdminSession(username: string): string {
  const sessionId = crypto.randomBytes(24).toString('base64url');
  const sessions = getSessionsMap();
  sessions.set(sessionId, {
    username,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return signToken(sessionId);
}

export function revokeAdminSession(token: string | undefined): void {
  if (!token) return;
  const sessionId = verifySignedToken(token);
  if (sessionId) {
    getSessionsMap().delete(sessionId);
  }
}

export function getSessionFromToken(token: string | undefined): { username: string } | null {
  if (!token) return null;
  const sessionId = verifySignedToken(token);
  if (!sessionId) return null;
  const session = getSessionsMap().get(sessionId);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    getSessionsMap().delete(sessionId);
    return null;
  }
  return { username: session.username };
}

export async function getAuthenticatedAdmin(): Promise<{ username: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getSessionFromToken(token);
}

export async function requireAdmin(req: NextRequest): Promise<{ username: string } | null> {
  const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const fromCookie = getSessionFromToken(cookieToken);
  if (fromCookie) return fromCookie;

  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    return getSessionFromToken(bearer);
  }
  return null;
}

export function isRequestHttps(req: NextRequest): boolean {
  const forwardedProto = req.headers.get('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim() === 'https';
  }
  return req.url.startsWith('https://');
}

export function setSessionCookie(
  res: NextResponse,
  token: string,
  req: NextRequest
): void {
  const https = isRequestHttps(req);
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  if (https) {
    res.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${maxAge}`
    );
  } else {
    res.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`
    );
  }
}

export function clearSessionCookie(res: NextResponse, req: NextRequest): void {
  const https = isRequestHttps(req);
  if (https) {
    res.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`
    );
  } else {
    res.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
    );
  }
}

export function verifyCsrfRequest(req: NextRequest): boolean {
  // Custom header OR matching Origin against Host / X-Forwarded-Host
  const requestedWith = req.headers.get('x-requested-with');
  if (requestedWith === 'KlikCMS') return true;

  const origin = req.headers.get('origin');
  if (!origin) return true; // Non-browser clients or same-origin navigation
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export function checkLoginRateLimit(ip: string): { allowed: boolean; remaining: number; retryMinutes: number } {
  const map = getLoginAttemptsMap();
  const now = Date.now();
  const entry = map.get(ip);
  if (!entry || now > entry.resetAt) {
    return { allowed: true, remaining: MAX_ATTEMPTS, retryMinutes: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      remaining: 0,
      retryMinutes: Math.max(1, Math.ceil((entry.resetAt - now) / 60000)),
    };
  }
  return { allowed: true, remaining: MAX_ATTEMPTS - entry.count, retryMinutes: 0 };
}

export function recordFailedLogin(ip: string): void {
  const map = getLoginAttemptsMap();
  const now = Date.now();
  const entry = map.get(ip);
  if (!entry || now > entry.resetAt) {
    map.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
    map.set(ip, entry);
  }
}

export function resetLoginAttempts(ip: string): void {
  getLoginAttemptsMap().delete(ip);
}
