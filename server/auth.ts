import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import type { StaffAccount, StaffRole } from '../src/types';
import { readStore } from './store';

interface ActiveSession {
  token: string;
  staffId: string;
  username: string;
  displayName: string;
  role: StaffRole;
  expiresAt: number;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const sessions = new Map<string, ActiveSession>();

export function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function getMasterPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

export function isSetupNeeded(): boolean {
  const master = getMasterPasscode();
  if (master.length > 0) return false;
  const store = readStore();
  return !store.staff.some((s) => s.role === 'owner' && s.active);
}

export function createSession(account: Pick<StaffAccount, 'id' | 'username' | 'displayName' | 'role'>): ActiveSession {
  const token = crypto.randomBytes(32).toString('hex');
  const session: ActiveSession = {
    token,
    staffId: account.id,
    username: account.username,
    displayName: account.displayName,
    role: account.role,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  sessions.set(token, session);
  return session;
}

export function revokeSession(token: string): void {
  sessions.delete(token);
}

export function getSessionFromRequest(req: Request): ActiveSession | null {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return session;
}

export interface AuthenticatedRequest extends Request {
  staffSession?: ActiveSession;
}

export function requireStaff(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const session = getSessionFromRequest(req);
  if (!session) {
    res.status(401).json({ error: 'Staff sign-in required.' });
    return;
  }
  req.staffSession = session;
  next();
}

export function requireOwner(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const session = getSessionFromRequest(req);
  if (!session) {
    res.status(401).json({ error: 'Staff sign-in required.' });
    return;
  }
  if (session.role !== 'owner') {
    res.status(403).json({ error: 'Owner permissions required for this action.' });
    return;
  }
  req.staffSession = session;
  next();
}
