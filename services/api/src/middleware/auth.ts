import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { AuthUser } from '@agency/types';
import { DEMO_USERS } from '../data/seedStore.js';

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  requestId?: string;
}

interface SessionRecord {
  user: AuthUser;
  expiresAt: number;
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const activeSessions = new Map<string, SessionRecord>();
const userActiveToken = new Map<string, string>(); // Enforces 1 ID = 1 active session
const passwordHashes = new Map<string, string>();

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function setUserPassword(userId: string, password: string): void {
  passwordHashes.set(userId, hashPassword(password));
}

export function checkUserPassword(userId: string, password: string): boolean {
  const hash = passwordHashes.get(userId);
  if (!hash) return false;
  return verifyPassword(password, hash);
}

// Pre-seed scrypt password hashes for initial accounts
const DEFAULT_SEED_PASSWORD = process.env.DEFAULT_SEED_PASSWORD || 'AgencyOS#2026';
DEMO_USERS.forEach((u) => {
  setUserPassword(u.id, DEFAULT_SEED_PASSWORD);
});

/**
 * Issues a cryptographically random 256-bit session token bound strictly to one user ID.
 * Revokes any prior session for that user ID (1 ID = 1 active login).
 */
export function issueSessionToken(user: AuthUser): string {
  const previousToken = userActiveToken.get(user.id);
  if (previousToken) {
    activeSessions.delete(previousToken);
  }

  const token = `agy_${crypto.randomBytes(32).toString('hex')}`;
  activeSessions.set(token, {
    user,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  userActiveToken.set(user.id, token);
  return token;
}

export function revokeSessionToken(token: string): void {
  const record = activeSessions.get(token);
  if (record) {
    if (userActiveToken.get(record.user.id) === token) {
      userActiveToken.delete(record.user.id);
    }
    activeSessions.delete(token);
  }
}

/**
 * Extracts tenant & client identity strictly from the authenticated session,
 * never trusting a tenant_id or client_id supplied in the request body or query.
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;

  if (!token) {
    res.status(401).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-unauth', api_version: 'v1' },
      error: { code: 'UNAUTHORIZED', message: 'Authentication required. Please sign in.' },
    });
    return;
  }

  const record = activeSessions.get(token);
  if (!record || record.expiresAt < Date.now()) {
    if (record) revokeSessionToken(token);
    res.status(401).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-invalid', api_version: 'v1' },
      error: { code: 'INVALID_SESSION', message: 'Session expired or superseded by another login.' },
    });
    return;
  }

  req.user = record.user;
  next();
}

export function requirePermission(permission: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user) {
      res.status(401).json({
        success: false,
        data: null,
        meta: { request_id: req.requestId || 'req-unauth', api_version: 'v1' },
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
      });
      return;
    }

    const allowed =
      user.permissions.includes('*') || user.permissions.includes(permission);
    if (!allowed) {
      res.status(403).json({
        success: false,
        data: null,
        meta: { request_id: req.requestId || 'req-forbidden', api_version: 'v1' },
        error: {
          code: 'FORBIDDEN',
          message: `Missing required permission: ${permission}`,
        },
      });
      return;
    }

    next();
  };
}

export function requireAnyPermission(permissions: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user) {
      res.status(401).json({
        success: false,
        data: null,
        meta: { request_id: req.requestId || 'req-unauth', api_version: 'v1' },
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
      });
      return;
    }

    const allowed =
      user.permissions.includes('*') ||
      permissions.some((p) => user.permissions.includes(p));
    if (!allowed) {
      res.status(403).json({
        success: false,
        data: null,
        meta: { request_id: req.requestId || 'req-forbidden', api_version: 'v1' },
        error: {
          code: 'FORBIDDEN',
          message: `Missing required permission (one of: ${permissions.join(', ')})`,
        },
      });
      return;
    }

    next();
  };
}
