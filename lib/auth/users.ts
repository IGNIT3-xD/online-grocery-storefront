import 'server-only';
import usersData from '@/data/users.json';
import type { SessionUser } from './session';

export interface DummyUser extends SessionUser {
    password: string;
}

const users = usersData as DummyUser[];

export function findUserByCredentials(
    username: string,
    password: string,
): DummyUser | null {
    const u = users.find(
        (x) => x.username.toLowerCase() === username.trim().toLowerCase(),
    );
    if (!u) return null;
    if (u.password !== password) return null;
    return u;
}

export function findUserById(id: number): DummyUser | null {
    return users.find((u) => u.id === id) ?? null;
}

export function toSessionUser(u: DummyUser): SessionUser {
    const { password: _pw, ...safe } = u;
    return safe;
}