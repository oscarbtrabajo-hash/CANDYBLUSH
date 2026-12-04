import crypto from 'node:crypto';
const SESSION_SECRET = process.env.SESSION_SECRET || 'cb_romas_dev_secret_change_in_production_2026';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@candyblushromas.com').toLowerCase();
// Password verification using scrypt + timingSafeEqual.
// In production, supply ADMIN_PASSWORD_HASH (format: salt:hash).
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'RomasAdmin2026!';
const DEFAULT_SALT = crypto.createHash('sha256').update(SESSION_SECRET).digest('hex').slice(0, 16);
const EFFECTIVE_ADMIN_HASH = process.env.ADMIN_PASSWORD_HASH ||
    `${DEFAULT_SALT}:${crypto.scryptSync(DEFAULT_ADMIN_PASSWORD, DEFAULT_SALT, 64).toString('hex')}`;
export const ADMIN_COOKIE_NAME = 'cb_admin_session';
export const ORDER_COOKIE_NAME = 'cb_order_receipt';
export function verifyAdminCredentials(email, password) {
    if (typeof email !== 'string' || typeof password !== 'string')
        return false;
    if (email.trim().toLowerCase() !== ADMIN_EMAIL)
        return false;
    const parts = EFFECTIVE_ADMIN_HASH.split(':');
    if (parts.length !== 2)
        return false;
    const [salt, expectedHex] = parts;
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length)
        return false;
    return crypto.timingSafeEqual(derived, expected);
}
export function signToken(payload, ttlSeconds) {
    const fullPayload = {
        ...payload,
        exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    };
    const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
    const sig = crypto
        .createHmac('sha256', SESSION_SECRET)
        .update(encoded)
        .digest('base64url');
    return `${encoded}.${sig}`;
}
export function verifyToken(token) {
    if (!token || typeof token !== 'string')
        return null;
    const parts = token.split('.');
    if (parts.length !== 2)
        return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
        .createHmac('sha256', SESSION_SECRET)
        .update(encoded)
        .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return null;
    }
    try {
        const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
        if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }
        return parsed;
    }
    catch {
        return null;
    }
}
export function isAdminAuthenticated(req) {
    const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME];
    const parsed = verifyToken(cookieToken);
    return Boolean(parsed && parsed.role === 'admin');
}
export function requireAdmin(req, res, next) {
    if (!isAdminAuthenticated(req)) {
        res.status(401).json({
            error: 'No autorizado. Inicia sesión como administrador para acceder a este recurso.',
        });
        return;
    }
    next();
}
export function canAccessOrder(req, orderCode) {
    if (isAdminAuthenticated(req))
        return true;
    const headerToken = req.header('x-order-token');
    const cookieToken = req.cookies?.[ORDER_COOKIE_NAME];
    for (const candidate of [headerToken, cookieToken]) {
        const parsed = verifyToken(candidate);
        if (parsed &&
            parsed.role === 'order_receipt' &&
            parsed.orderCode?.toUpperCase() === orderCode.toUpperCase()) {
            return true;
        }
    }
    return false;
}
// Sanitize strings to prevent XSS/HTML injection and strip control characters.
export function sanitizeText(value, maxLength = 300) {
    if (typeof value !== 'string')
        return '';
    return value
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/[<>]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLength);
}
export function sanitizeMultilineText(value, maxLength = 2000) {
    if (typeof value !== 'string')
        return '';
    return value
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .replace(/[<>]/g, '')
        .trim()
        .slice(0, maxLength);
}
export function sanitizeSlug(value) {
    if (typeof value !== 'string')
        return '';
    return value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100);
}
export function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 150;
}
export function isValidVenezuelanIdDoc(doc) {
    const cleaned = doc.toUpperCase().replace(/\./g, '').replace(/\s+/g, '');
    return /^[VEJPG]-?\d{6,9}(-\d)?$/.test(cleaned);
}
export function isValidPhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
}
export function isValidImageUrl(url) {
    if (!url)
        return false;
    // Enforce exclusive usage of local images inside /assets/ (or legacy /candyblush/public/assets/)
    return ((url.startsWith('/assets/') || url.startsWith('/candyblush/public/assets/')) &&
        !url.includes('..') &&
        !url.startsWith('//'));
}
// Simple in-memory sliding window rate limiter
const rateBuckets = new Map();
export function rateLimit(keyPrefix, maxRequests, windowMs) {
    return (req, res, next) => {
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
