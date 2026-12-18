import { NextRequest, NextResponse } from 'next/server';
import { findUserByCredentials, toSessionUser } from '@/lib/auth/users';
import { setSessionCookie } from '@/lib/auth/session';
import { ErrorCode } from '@/lib/error';

export async function POST(req: NextRequest) {
    let body: { username?: string; password?: string };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json(
            { error: 'Invalid JSON body', code: ErrorCode.VALIDATION },
            { status: 400 },
        );
    }

    const username = body.username?.trim();
    const password = body.password;

    if (!username || !password) {
        return NextResponse.json(
            { error: 'Username and password are required', code: ErrorCode.VALIDATION },
            { status: 400 },
        );
    }

    const user = findUserByCredentials(username, password);
    if (!user) {
        return NextResponse.json(
            { error: 'Invalid username or password', code: ErrorCode.UNAUTHORIZED },
            { status: 401 },
        );
    }

    const sessionUser = toSessionUser(user);
    await setSessionCookie(sessionUser);

    return NextResponse.json({ user: sessionUser });
}