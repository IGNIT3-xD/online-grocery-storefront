// app/login/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { BrandLogo } from '@/components/layout/BrandLogo';

const DEMO_CREDENTIALS = {
  username: 'tanvir',
  password: 'tanvir123',
};

export default function LoginPage() {
  const router = useRouter();
  const { user, login, logout } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (creds: { username: string; password: string }) => {
    setError(null);
    try {
      await login.mutateAsync(creds);
      router.push('/orders');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter your username and password.');
      return;
    }
    void handleLogin({ username: username.trim(), password });
  };

  if (user) {
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <User className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-heading text-xl font-bold text-stone-900">
            You&apos;re signed in
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Welcome back, <strong>{user.firstName} {user.lastName}</strong>.
          </p>

          <div className="mt-6 flex flex-col gap-2">
            <Link
              href="/orders"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-orange-500 px-4 text-sm font-bold text-white hover:bg-orange-600"
            >
              View My Orders
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-stone-200 bg-white px-4 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              Continue shopping
            </Link>
            <button
              type="button"
              onClick={() => logout.mutate()}
              className="mt-1 text-xs font-semibold text-stone-500 hover:text-red-600"
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 pb-24 pt-4 sm:pt-6">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to shop
      </Link>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <BrandLogo className="h-10 w-auto" />
          <h1 className="mt-3 font-heading text-xl font-bold text-stone-900">
            Sign in to DhakaGrocery
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Access your saved address and order history.
          </p>
        </div>

        {/* One-tap demo login */}
        <button
          type="button"
          onClick={() => void handleLogin(DEMO_CREDENTIALS)}
          disabled={login.isPending}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-bold text-orange-800 transition-colors hover:bg-orange-100 disabled:opacity-60"
        >
          {login.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-orange-600" />
          )}
          One-tap demo login (Tanvir)
        </button>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-stone-200" />
          <span className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
            or sign in manually
          </span>
          <div className="h-px flex-1 bg-stone-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="username"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700"
            >
              <User className="h-3.5 w-3.5 text-stone-400" />
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="tanvir"
              className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700"
            >
              <Lock className="h-3.5 w-3.5 text-stone-400" />
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 pl-3 pr-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-stone-400 hover:text-stone-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={login.isPending}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {login.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign in
          </button>
        </form>

        <p className="mt-4 text-center text-[11px] text-stone-500">
          Just checking out?{' '}
          <Link href="/checkout" className="font-semibold text-orange-600 hover:underline">
            Guest checkout is always available
          </Link>
          .
        </p>

        <div className="mt-4 rounded-lg bg-stone-50 p-2.5 text-[11px] text-stone-500">
          <p className="font-semibold text-stone-600">Demo accounts</p>
          <ul className="mt-1 space-y-0.5">
            <li><code>tanvir</code> / <code>tanvir123</code></li>
            <li><code>nusrat</code> / <code>nusrat123</code></li>
            <li><code>sakib</code> / <code>sakib123</code></li>
            <li><code>farhana</code> / <code>farhana123</code></li>
          </ul>
        </div>
      </div>
    </main>
  );
}