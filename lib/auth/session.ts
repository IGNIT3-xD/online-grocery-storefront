import 'server-only';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'grocery_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionUser {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    phone?: string;
    address?: {
        area: string;
        street: string;
    };
}

interface SessionPayload {
    user: SessionUser;
    exp: number;
}

function getSecret(): string {
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 16) {
        throw new Error('SESSION_SECRET must be set (min 16 chars)');
    }
    return secret;
}

function sign(data: string): string {
    return crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');
}

export function createSessionToken(user: SessionUser): string {
    const payload: SessionPayload = {
        user,
        exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS,
    };
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sig = sign(body);
    return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionUser | null {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [body, sig] = parts;
    const expected = sign(body);

    // timing-safe compare
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    try {
        const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
        if (payload.exp < Math.floor(Date.now() / 1000)) return null;
        return payload.user;
    } catch {
        return null;
    }
}

export async function setSessionCookie(user: SessionUser) {
    const token = createSessionToken(user);
    const store = await cookies();
    store.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: MAX_AGE_SECONDS,
    });
}

export async function clearSessionCookie() {
    const store = await cookies();
    store.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
    const store = await cookies();
    return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}