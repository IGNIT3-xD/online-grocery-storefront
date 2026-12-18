'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
    Clock,
    MapPin,
    Menu,
    Package,
    Search,
    ShoppingCart,
    Store,
    Truck,
    User,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/stores/cart';
import { BrandLogo } from './BrandLogo';

type SessionResponse = {
    user: {
        id: number;
        firstName: string;
        lastName: string;
    } | null;
};

const navItems = [
    { href: '/', label: 'Shop' },
    { href: '/orders', label: 'My Orders' },
];

type NavVariant = 'desktop' | 'mobile';

function isActivePath(pathname: string | null, href: string): boolean {
    if (!pathname) return false;
    return pathname === href || (href !== '/' && pathname.startsWith(href));
}

function NavItems({
    variant,
    activePath,
    onNavigate,
}: {
    variant: NavVariant;
    activePath: string | null;
    onNavigate?: () => void;
}) {
    return (
        <>
            {navItems.map((item) => {
                const active = isActivePath(activePath, item.href);
                const linkClass =
                    variant === 'desktop'
                        ? cn(
                              'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                              active
                                  ? 'bg-amber-50 text-amber-800'
                                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
                          )
                        : cn(
                              'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium',
                              active
                                  ? 'bg-amber-50 text-amber-800'
                                  : 'text-stone-700 hover:bg-stone-100',
                          );
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={linkClass}
                        aria-current={active ? 'page' : undefined}
                    >
                        {item.href === '/' && <Store className="h-4 w-4 text-amber-600" />}
                        {item.href === '/orders' && <Package className="h-4 w-4 text-amber-600" />}
                        {item.label}
                    </Link>
                );
            })}
        </>
    );
}

function ActiveNavItems({
    variant,
    onNavigate,
}: {
    variant: NavVariant;
    onNavigate?: () => void;
}) {
    const pathname = usePathname();
    return <NavItems variant={variant} activePath={pathname} onNavigate={onNavigate} />;
}

export function Header() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const hydrated = useCartStore((s) => s.hydrated);
    const count = useCartStore((s) =>
        s.lines.reduce((sum, line) => sum + line.quantity, 0),
    );

    const { data: sessionData } = useQuery<SessionResponse>({
        queryKey: ['auth', 'me'],
        queryFn: async () => {
            const res = await fetch('/api/auth/me');
            if (!res.ok) return { user: null };
            return res.json();
        },
        staleTime: 5 * 60 * 1000,
        retry: false,
    });

    const user = sessionData?.user ?? null;

    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMobileOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen]);

    return (
        <header className="sticky top-0 z-40">
            {/* Utility bar */}
            <div className="hidden bg-[#153C2B] text-emerald-50 sm:block">
                <div className="mx-auto flex h-8 max-w-6xl items-center justify-between gap-4 px-4 text-[11px] font-medium tracking-wide">
                    <div className="flex items-center gap-5">
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3 w-3 text-amber-400" />
                            Delivering across Dhaka · 10:00 AM – 10:00 PM
                        </span>
                        <span className="hidden items-center gap-1.5 md:inline-flex">
                            <Truck className="h-3 w-3 text-amber-400" />
                            Free delivery over ৳1,500
                        </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-amber-400" />
                        Minimum order ৳500
                    </span>
                </div>
            </div>

            {/* Main bar */}
            <div className="border-b border-stone-200 bg-white/95 backdrop-blur supports-backdrop-filter:bg-white/90">
                <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-5">
                    {/* Mobile menu toggle */}
                    <button
                        type="button"
                        onClick={() => setMobileOpen((v) => !v)}
                        className="-ml-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 md:hidden"
                        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-menu"
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>

                    {/* Brand */}
                    <Link
                        href="/"
                        onClick={() => setMobileOpen(false)}
                        className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
                        aria-label="DhakaGrocery home"
                    >
                        <BrandLogo className="h-8 w-auto sm:h-9" />
                        <span className="flex flex-col leading-none">
                            <span className="font-heading text-[17px] font-bold tracking-tight text-stone-900 sm:text-lg">
                                Dhaka<span className="text-amber-600">Grocery</span>
                            </span>
                            <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-stone-500 sm:block">
                                Fresh daily · Dhaka
                            </span>
                        </span>
                    </Link>

                    {/* Desktop search */}
                    <form
                        action="/"
                        method="GET"
                        role="search"
                        className="relative mx-auto hidden w-full max-w-md md:block"
                    >
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <input
                            type="search"
                            name="q"
                            placeholder="Search rice, milk, eggs…"
                            aria-label="Search products"
                            className="h-10 w-full rounded-lg border border-stone-200 bg-stone-50 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 transition-colors focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                        />
                    </form>

                    {/* Desktop nav */}
                    <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
                        <Suspense fallback={<NavItems variant="desktop" activePath={null} />}>
                            <ActiveNavItems variant="desktop" />
                        </Suspense>
                    </nav>

                    {/* Right actions */}
                    <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                        <Link
                            href={user ? '/orders' : '/login'}
                            className="hidden h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 sm:inline-flex"
                        >
                            <User className="h-4 w-4 text-amber-600" />
                            <span className="max-w-30 truncate">
                                {user ? user.firstName : 'Sign in'}
                            </span>
                        </Link>

                        <Link
                            href="/cart"
                            aria-label={`Cart${hydrated && count > 0 ? `, ${count} items` : ''}`}
                            className="relative inline-flex h-10 items-center gap-2 rounded-lg bg-orange-500 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F2D20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
                        >
                            <ShoppingCart className="h-4 w-4" />
                            <span className="hidden sm:inline">Cart</span>
                            {hydrated && count > 0 && (
                                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold leading-none text-stone-950 ring-2 ring-white">
                                    {count > 99 ? '99+' : count}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileOpen && (
                    <div
                        id="mobile-menu"
                        className="border-t border-stone-200 bg-white px-4 pb-4 pt-3 md:hidden"
                    >
                        <form action="/" method="GET" role="search" className="relative mb-3">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                            <input
                                type="search"
                                name="q"
                                placeholder="Search groceries…"
                                aria-label="Search products"
                                className="h-10 w-full rounded-lg border border-stone-200 bg-stone-50 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                            />
                        </form>

                        <nav className="flex flex-col gap-0.5" aria-label="Mobile">
                            <Suspense
                                fallback={
                                    <NavItems
                                        variant="mobile"
                                        activePath={null}
                                        onNavigate={() => setMobileOpen(false)}
                                    />
                                }
                            >
                                <ActiveNavItems
                                    variant="mobile"
                                    onNavigate={() => setMobileOpen(false)}
                                />
                            </Suspense>

                            <Link
                                href={user ? '/orders' : '/login'}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                            >
                                <User className="h-4 w-4 text-amber-600" />
                                {user ? `${user.firstName}'s account` : 'Sign in'}
                            </Link>
                        </nav>

                        <div className="mt-3 border-t border-stone-100 pt-3 text-[11px] font-medium text-stone-500">
                            <div className="flex items-center gap-1.5">
                                <Truck className="h-3.5 w-3.5 text-amber-600" />
                                Free delivery over ৳1,500 · Min. order ৳500
                            </div>
                            <div className="mt-1 flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5 text-amber-600" />
                                Delivery hours: 10:00 AM – 10:00 PM (Dhaka)
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}