import './env.js';
import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || RUNTIME_FALLBACK_SECRET;
}

export function getAdminEmail(): string {
  return (
    process.env.ADMIN_EMAIL?.trim() || 'admin@candyblushromas.com'
  ).toLowerCase();
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_PASSWORD_HASH?.trim() ||
      process.env.ADMIN_PASSWORD?.trim() ||
      process.env.VITE_ADMIN_KEY?.trim()
  );
}

export const ADMIN_COOKIE_NAME = 'cb_admin_session';
export const ORDER_COOKIE_NAME = 'cb_order_receipt';

export function verifyAdminCredentials(email: string, password: string): boolean {
  if (typeof email !== 'string' || typeof password !== 'string') return false;
  if (!password) return false;
  if (email.trim().toLowerCase() !== getAdminEmail()) return false;

  const configuredHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (configuredHash) {
    const parts = configuredHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, expectedHex] = parts;
    if (!salt || !/^[0-9a-fA-F]+$/.test(expectedHex)) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  const configuredPassword =
    process.env.ADMIN_PASSWORD?.trim() || process.env.VITE_ADMIN_KEY?.trim();
  if (!configuredPassword) return false;

  const salt = crypto
    .createHash('sha256')
    .update(getSessionSecret())
    .digest('hex')
    .slice(0, 16);
  const derivedInput = crypto.scryptSync(password, salt, 64);
  const derivedExpected = crypto.scryptSync(configuredPassword, salt, 64);
  return crypto.timingSafeEqual(derivedInput, derivedExpected);
}

interface SignedPayload {
  sub: string;
  role: 'admin' | 'order_receipt';
  orderCode?: string;
  exp: number;
}

export function signToken(payload: Omit<SignedPayload, 'exp'>, ttlSeconds: number): string {
  const fullPayload: SignedPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token: string | undefined): SignedPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SignedPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated(req: Request): boolean {
  const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME] as string | undefined;
  const parsed = verifyToken(cookieToken);
  return Boolean(parsed && parsed.role === 'admin');
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({
      error: 'No autorizado. Inicia sesión como administrador para acceder a este recurso.',
    });
    return;
  }
  next();
}

export function canAccessOrder(req: Request, orderCode: string): boolean {
  if (isAdminAuthenticated(req)) return true;

  const headerToken = req.header('x-order-token');
  const cookieToken = req.cookies?.[ORDER_COOKIE_NAME] as string | undefined;

  for (const candidate of [headerToken, cookieToken]) {
    const parsed = verifyToken(candidate);
    if (
      parsed &&
      parsed.role === 'order_receipt' &&
      parsed.orderCode?.toUpperCase() === orderCode.toUpperCase()
    ) {
      return true;
    }
  }
  return false;
}

// Sanitize strings to prevent XSS/HTML injection and strip control characters.
export function sanitizeText(value: unknown, maxLength = 300): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultilineText(value: unknown, maxLength = 2000): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeSlug(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 150;
}

export function isValidVenezuelanIdDoc(doc: string): boolean {
  const cleaned = doc.toUpperCase().replace(/\./g, '').replace(/\s+/g, '');
  return /^[VEJPG]-?\d{6,9}(-\d)?$/.test(cleaned);
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidImageUrl(url: string): boolean {
  if (!url) return false;
  // Enforce exclusive usage of local images inside /assets/ (or legacy /candyblush/public/assets/)
  return (
    (url.startsWith('/assets/') || url.startsWith('/candyblush/public/assets/')) &&
    !url.includes('..') &&
    !url.startsWith('//')
  );
}

// Simple in-memory sliding window rate limiter
const rateBuckets = new Map<string, number[]>();

export function rateLimit(keyPrefix: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const history = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);

    if (history.length >= maxRequests) {
      res.status(429).json({
        error: 'Demasiadas solicitudes. Por favor espera unos segundos e intenta de nuevo.',
      });
      return;
    }

    history.push(now);
    rateBuckets.set(key, history);
    next();
  };
}
